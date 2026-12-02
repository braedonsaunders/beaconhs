'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { and, eq, inArray, isNull } from 'drizzle-orm'
import type { Database } from '@beaconhs/db'
import {
  complianceObligations,
  complianceStatus,
  people,
  trainingAssessmentResults,
  trainingAssessments,
  trainingCertificates,
  trainingCourses,
  trainingLessonProgress,
  trainingRecords,
} from '@beaconhs/db/schema'
import { can, type RequestContext } from '@beaconhs/tenant'
import { recordModuleFlowEvent } from '@beaconhs/events'
import {
  materializeEvidenceTargetsObligations,
  type ComplianceEvidenceTarget,
} from '@beaconhs/compliance'
import { requireRequestContext } from '@/lib/auth'
import { recordAuditInTransaction } from '@/lib/audit'
import { isUuid } from '@/lib/list-params'
import { createAssessmentAttempt } from '../_lib/assessment-attempts'
import { dateIsoInTimeZone } from '@/lib/datetime'
import { addMonthsIso } from '../_lib/dates'
import {
  gradeAnswer,
  normalizeSubmittedAnswer,
  parseManualReviewNotes,
  parseManualReviewPoints,
  storedAnswerValues,
  type QuestionKind,
} from '../_lib/grading'

/**
 * Resolve the signed-in user's People record id, or null when no People row is
 * linked to their login (e.g. an admin with no worker profile). Mirrors
 * resolvePersonId() in learn/_actions.ts but returns null instead of throwing,
 * so proctors without a People row fall through to the permission check below.
 */
async function resolveMyPersonId(ctx: RequestContext): Promise<string | null> {
  return ctx.db(async (tx) => {
    const [p] = await tx
      .select({ id: people.id })
      .from(people)
      .where(eq(people.userId, ctx.userId))
      .limit(1)
    return p?.id ?? null
  })
}

/**
 * A proctor/manager may start, answer, submit, or cancel an attempt on behalf of
 * another candidate; ordinary candidates may only act on their own attempt.
 * Either training-staff permission qualifies (recording training or running
 * classes) — the admin roles grant them together.
 */
function canProctorAssessments(ctx: RequestContext): boolean {
  return can(ctx, 'training.record.create') || can(ctx, 'training.class.manage')
}

/**
 * Begin a new assessment attempt. Creates the parent row + one
 * `training_assessment_results` shell per question (so the candidate view
 * can render directly off those rows).
 */
export async function startAssessmentAttempt(formData: FormData) {
  const ctx = await requireRequestContext()
  if (!ctx.tenantId) throw new Error('No active tenant')
  const tenantId: string = ctx.tenantId

  const typeId = String(formData.get('typeId') ?? '').trim()
  const personId = String(formData.get('personId') ?? '').trim()
  const complianceObligationId = String(formData.get('complianceObligationId') ?? '').trim() || null
  if (!typeId || !personId) throw new Error('Type and person are required')
  if (complianceObligationId && !isUuid(complianceObligationId)) {
    throw new Error('The compliance requirement is invalid')
  }

  // Starting an attempt for another person is a proctor/manager action (it can
  // ultimately mint a training record for them). A learner may only start their
  // own; anyone else needs an explicit training-write permission.
  const myPersonId = await resolveMyPersonId(ctx)
  if (personId !== myPersonId && !canProctorAssessments(ctx)) {
    throw new Error('You can only start an assessment attempt for yourself')
  }

  // Shared creation path (also used by lesson quizzes). Standalone attempts
  // must come from the live catalogue: soft-deleted or deactivated types are
  // rejected server-side — the New-attempt page only filters options in the UI.
  const result = await ctx.db(async (tx) => {
    if (complianceObligationId) {
      const [requirement] = await tx
        .select()
        .from(complianceObligations)
        .where(
          and(
            eq(complianceObligations.tenantId, tenantId),
            eq(complianceObligations.id, complianceObligationId),
            eq(complianceObligations.status, 'active'),
            inArray(complianceObligations.sourceModule, ['training', 'cert_requirement']),
            isNull(complianceObligations.deletedAt),
          ),
        )
        .limit(1)
      if (!requirement || requirement.targetRef?.assessmentTypeId !== typeId) {
        throw new Error('That assessment does not match the active compliance requirement')
      }

      const [outstanding] = await tx
        .select({ id: complianceStatus.id })
        .from(complianceStatus)
        .where(
          and(
            eq(complianceStatus.tenantId, tenantId),
            eq(complianceStatus.obligationId, complianceObligationId),
            eq(complianceStatus.personId, personId),
            inArray(complianceStatus.status, ['pending', 'in_progress', 'overdue', 'expiring']),
          ),
        )
        .limit(1)
      if (!outstanding) {
        throw new Error('That person does not have this outstanding compliance requirement')
      }
    }

    const attempt = await createAssessmentAttempt(tx, {
      tenantId,
      typeId,
      personId,
      complianceObligationId,
      requireActive: true,
    })
    if (attempt.created) {
      await recordAuditInTransaction(tx, ctx, {
        entityType: 'training_assessment',
        entityId: attempt.attempt.id,
        action: 'create',
        summary: `Started assessment ${attempt.attempt.id}`,
        after: { typeId, personId, complianceObligationId },
      })
    }
    await materializeEvidenceTargetsObligations(tx, tenantId, [
      { sourceModule: 'training', targetRef: { assessmentTypeId: typeId } },
    ])
    return attempt
  })
  redirect(`/training/assessments/${result.attempt.id}`)
}

type AssessmentAttempt = typeof trainingAssessments.$inferSelect

async function finalizeAssessmentAttempt(
  tx: Database,
  ctx: RequestContext,
  attempt: AssessmentAttempt,
  outcome: {
    score: number | null
    pointsAwarded: number | null
    pointsPossible: number | null
    passed: boolean
    reviewStatus: 'not_required' | 'completed'
  },
) {
  const completedAt = new Date()
  let trainingRecordId: string | null = null
  if (outcome.passed && attempt.courseId) {
    const [course] = await tx
      .select()
      .from(trainingCourses)
      .where(eq(trainingCourses.id, attempt.courseId))
      .limit(1)
    const completedOn = dateIsoInTimeZone(completedAt, ctx.timezone)
    const expiresOn = course?.validForMonths
      ? addMonthsIso(completedOn, course.validForMonths)
      : null
    const [record] = await tx
      .insert(trainingRecords)
      .values({
        tenantId: ctx.tenantId,
        personId: attempt.personId,
        courseId: attempt.courseId,
        source: 'self_paced',
        completedOn,
        expiresOn,
        score: outcome.score,
        grade: outcome.score,
        instructor: attempt.graded ? 'Assessment' : 'Assessment completion',
        certificateType: 'auto',
      })
      .returning()
    if (!record) throw new Error('Could not issue the course training record')
    trainingRecordId = record.id
  }

  await tx
    .update(trainingAssessments)
    .set({
      status: 'submitted',
      reviewStatus: outcome.reviewStatus,
      score: outcome.score,
      pointsAwarded: outcome.pointsAwarded,
      pointsPossible: outcome.pointsPossible,
      passed: outcome.passed,
      submittedAt: attempt.submittedAt ?? completedAt,
      submittedByTenantUserId: attempt.submittedByTenantUserId ?? ctx.membership?.id ?? null,
      reviewedAt: outcome.reviewStatus === 'completed' ? completedAt : null,
      reviewedByTenantUserId:
        outcome.reviewStatus === 'completed' ? (ctx.membership?.id ?? null) : null,
      completedAt,
      trainingRecordId,
    })
    .where(eq(trainingAssessments.id, attempt.id))

  await recordModuleFlowEvent(tx, ctx, {
    subjectId: attempt.id,
    moduleKey: 'training',
    event: 'on_submit',
    expectedCompletedAt: completedAt.toISOString(),
    occurrenceKey: completedAt.toISOString(),
  })

  const targets: ComplianceEvidenceTarget[] = [
    { sourceModule: 'training', targetRef: { assessmentTypeId: attempt.typeId } },
  ]
  if (trainingRecordId && attempt.courseId) {
    targets.push({
      sourceModule: 'training',
      targetRef: { courseId: attempt.courseId },
    })
  }
  await materializeEvidenceTargetsObligations(tx, ctx.tenantId, targets)

  await recordAuditInTransaction(tx, ctx, {
    entityType: 'training_assessment',
    entityId: attempt.id,
    action: 'sign',
    summary: attempt.graded
      ? `${outcome.reviewStatus === 'completed' ? 'Reviewed' : 'Submitted'} assessment ${attempt.id} (${outcome.score}%, ${outcome.passed ? 'pass' : 'fail'})`
      : `Completed assessment ${attempt.id}`,
    after: { ...outcome, trainingRecordId },
  })

  return { ...outcome, trainingRecordId }
}

/** A submission the candidate can fix (shown to them as is). */
class AttemptSubmitError extends Error {}

type AttemptSubmitResult = { ok: true } | { ok: false; error: string }

/**
 * Grade the answers saved on the attempt. The attempt page saves each answer
 * as it is given (local-first: `answer:<resultId>` edits through the record
 * saver, see ../assessments/_record-edits.ts) and pushes any still queued on
 * the device before calling this, so the stored answers are the submission.
 * Auto-gradable attempts finalize immediately; graded attempts with free-text
 * answers are locked and sent for manual review. Completion-only attempts
 * record answers without manufacturing a score.
 */
export async function submitAssessmentAttempt(attemptId: string): Promise<AttemptSubmitResult> {
  const ctx = await requireRequestContext()
  if (!ctx.tenantId) throw new Error('No active tenant')
  const tenantId: string = ctx.tenantId
  const myPersonId = await resolveMyPersonId(ctx)

  try {
    await ctx.db(async (tx) => {
      const [attempt] = await tx
        .select()
        .from(trainingAssessments)
        .where(and(eq(trainingAssessments.id, attemptId), isNull(trainingAssessments.deletedAt)))
        .for('update')
        .limit(1)
      if (!attempt) throw new AttemptSubmitError('Attempt not found')
      // Ownership: only the candidate (or a proctor/manager) may grade an attempt.
      // A server action is a POST endpoint, so without this any tenant user could
      // finalize someone else's in-progress attempt and mint a training record
      // for that other person.
      if (attempt.personId !== myPersonId && !canProctorAssessments(ctx)) {
        throw new AttemptSubmitError('That assessment attempt is not yours')
      }
      if (attempt.status !== 'in_progress' || attempt.reviewStatus === 'pending') {
        throw new AttemptSubmitError('Attempt is no longer editable')
      }

      const results = await tx
        .select()
        .from(trainingAssessmentResults)
        .where(eq(trainingAssessmentResults.assessmentId, attemptId))
        .for('update')

      let pointsAwarded = 0
      let pointsPossible = 0
      let requiresManualReview = false
      for (const r of results) {
        const kind = r.kindSnapshot as QuestionKind
        let answer: string | null
        try {
          answer = normalizeSubmittedAnswer(
            kind,
            storedAnswerValues(kind, r.answer),
            r.optionsSnapshot,
            r.mandatorySnapshot,
          )
        } catch (error) {
          throw new AttemptSubmitError(error instanceof Error ? error.message : 'Invalid answer')
        }
        const correct = attempt.graded ? gradeAnswer(kind, r.correctAnswerSnapshot, answer) : null
        const awarded = attempt.graded && correct === true ? (r.pointsPossible ?? 1) : 0
        if (attempt.graded) {
          pointsAwarded += awarded
          pointsPossible += r.pointsPossible ?? 1
          if (kind === 'text' && answer !== null) requiresManualReview = true
        }
        await tx
          .update(trainingAssessmentResults)
          .set({ answer, correct, pointsAwarded: awarded, reviewNotes: null })
          .where(eq(trainingAssessmentResults.id, r.id))
      }
      if (requiresManualReview) {
        const submittedAt = new Date()
        await tx
          .update(trainingAssessments)
          .set({
            reviewStatus: 'pending',
            score: null,
            pointsAwarded,
            pointsPossible,
            passed: null,
            submittedAt,
            submittedByTenantUserId: ctx.membership?.id ?? null,
          })
          .where(eq(trainingAssessments.id, attemptId))
        await materializeEvidenceTargetsObligations(tx, tenantId, [
          { sourceModule: 'training', targetRef: { assessmentTypeId: attempt.typeId } },
        ])
        await recordAuditInTransaction(tx, ctx, {
          entityType: 'training_assessment',
          entityId: attemptId,
          action: 'sign',
          summary: `Submitted assessment ${attemptId} for manual review`,
          after: { reviewStatus: 'pending', pointsAwarded, pointsPossible },
        })
        return { reviewStatus: 'pending' as const }
      }

      if (!attempt.graded) {
        return finalizeAssessmentAttempt(tx, ctx, attempt, {
          score: null,
          pointsAwarded: null,
          pointsPossible: null,
          passed: true,
          reviewStatus: 'not_required',
        })
      }

      const score = pointsPossible > 0 ? Math.round((pointsAwarded / pointsPossible) * 100) : 0
      return finalizeAssessmentAttempt(tx, ctx, attempt, {
        score,
        pointsAwarded,
        pointsPossible,
        passed: score >= attempt.passingScore,
        reviewStatus: 'not_required',
      })
    })
  } catch (error) {
    if (error instanceof AttemptSubmitError) return { ok: false, error: error.message }
    throw error
  }
  revalidatePath(`/training/assessments/${attemptId}`)
  revalidatePath('/training/assessments')
  return { ok: true }
}

/** Complete a pending free-text review and finalize the graded result. */
export async function reviewAssessmentAttempt(attemptId: string, formData: FormData) {
  const ctx = await requireRequestContext()
  if (!ctx.tenantId) throw new Error('No active tenant')
  if (!canProctorAssessments(ctx)) throw new Error('You cannot review assessment answers')

  await ctx.db(async (tx) => {
    const [attempt] = await tx
      .select()
      .from(trainingAssessments)
      .where(and(eq(trainingAssessments.id, attemptId), isNull(trainingAssessments.deletedAt)))
      .for('update')
      .limit(1)
    if (!attempt) throw new Error('Attempt not found')
    if (attempt.status !== 'in_progress' || attempt.reviewStatus !== 'pending' || !attempt.graded) {
      throw new Error('This assessment is not awaiting review')
    }

    const results = await tx
      .select()
      .from(trainingAssessmentResults)
      .where(eq(trainingAssessmentResults.assessmentId, attemptId))

    let pointsAwarded = 0
    let pointsPossible = 0
    for (const result of results) {
      const maximum = result.pointsPossible ?? 1
      pointsPossible += maximum
      if (result.kindSnapshot !== 'text') {
        pointsAwarded += result.pointsAwarded
        continue
      }

      const awarded =
        result.answer === null
          ? 0
          : parseManualReviewPoints(formData.get(`points_${result.id}`), maximum)
      const reviewNotes =
        result.answer === null
          ? null
          : parseManualReviewNotes(formData.get(`reviewNotes_${result.id}`))
      pointsAwarded += awarded
      await tx
        .update(trainingAssessmentResults)
        .set({
          pointsAwarded: awarded,
          correct: awarded === maximum,
          reviewNotes,
        })
        .where(eq(trainingAssessmentResults.id, result.id))
    }

    const score = pointsPossible > 0 ? Math.round((pointsAwarded / pointsPossible) * 100) : 0
    return finalizeAssessmentAttempt(tx, ctx, attempt, {
      score,
      pointsAwarded,
      pointsPossible,
      passed: score >= attempt.passingScore,
      reviewStatus: 'completed',
    })
  })
  revalidatePath(`/training/assessments/${attemptId}`)
  revalidatePath('/training/assessments')
  revalidatePath('/training')
}

export async function changeAssessmentLifecycle(
  attemptId: string,
  action: 'cancel' | 'reopen' | 'delete' | 'restore',
) {
  const ctx = await requireRequestContext()
  if (!ctx.tenantId || !isUuid(attemptId)) throw new Error('Attempt not found')
  const isProctor = canProctorAssessments(ctx)
  if (!['cancel', 'reopen', 'delete', 'restore'].includes(action)) {
    throw new Error('Unknown assessment action')
  }
  if (action !== 'cancel' && !isProctor) throw new Error('Only training staff can manage attempts')
  const myPersonId = isProctor ? null : await resolveMyPersonId(ctx)

  await ctx.db(async (tx) => {
    const [attempt] = await tx
      .select()
      .from(trainingAssessments)
      .where(eq(trainingAssessments.id, attemptId))
      .for('update')
      .limit(1)
    if (!attempt || (!isProctor && attempt.personId !== myPersonId)) {
      throw new Error('Attempt not found')
    }
    if (action === 'restore' ? !attempt.deletedAt : attempt.deletedAt) {
      if (action === 'delete' || action === 'restore') return
      throw new Error('Attempt is deleted')
    }
    const wasSubmitted = attempt.status === 'submitted'
    if (action === 'cancel' && wasSubmitted && !isProctor) {
      throw new Error('Only training staff can void a submitted attempt')
    }
    if (action === 'cancel' && attempt.status === 'cancelled') return
    if (
      action === 'reopen' &&
      attempt.status === 'in_progress' &&
      attempt.reviewStatus !== 'pending'
    )
      return

    if (action !== 'restore') {
      const [creditedLesson] = await tx
        .select({ id: trainingLessonProgress.id })
        .from(trainingLessonProgress)
        .where(
          and(
            eq(trainingLessonProgress.tenantId, ctx.tenantId),
            eq(trainingLessonProgress.assessmentId, attempt.id),
            eq(trainingLessonProgress.status, 'completed'),
          ),
        )
        .limit(1)
      if (creditedLesson) throw new Error('This quiz is evidence for a completed course lesson.')
    }

    const now = new Date()
    const targets: ComplianceEvidenceTarget[] = [
      { sourceModule: 'training', targetRef: { assessmentTypeId: attempt.typeId } },
    ]
    let revokedRecordId: string | null = null
    if (action !== 'restore' && wasSubmitted && attempt.trainingRecordId) {
      const reason =
        'Assessment attempt ' +
        (action === 'reopen' ? 'reopened' : action === 'delete' ? 'deleted' : 'voided')
      const [revokedRecord] = await tx
        .update(trainingRecords)
        .set({ deletedAt: now })
        .where(
          and(eq(trainingRecords.id, attempt.trainingRecordId), isNull(trainingRecords.deletedAt)),
        )
        .returning({ id: trainingRecords.id, courseId: trainingRecords.courseId })
      await tx
        .update(trainingCertificates)
        .set({ revokedAt: now, revokedReason: reason })
        .where(
          and(
            eq(trainingCertificates.recordId, attempt.trainingRecordId),
            isNull(trainingCertificates.revokedAt),
          ),
        )
      if (revokedRecord) {
        revokedRecordId = revokedRecord.id
        if (revokedRecord.courseId) {
          targets.push({
            sourceModule: 'training',
            targetRef: { courseId: revokedRecord.courseId },
          })
        }
      }
    }

    let previousGrades: unknown
    let updates: Partial<typeof trainingAssessments.$inferInsert>
    let summary: string
    if (action === 'reopen') {
      if (attempt.complianceObligationId) {
        const [other] = await tx
          .select({ id: trainingAssessments.id })
          .from(trainingAssessments)
          .where(
            and(
              eq(trainingAssessments.complianceObligationId, attempt.complianceObligationId),
              eq(trainingAssessments.personId, attempt.personId),
              eq(trainingAssessments.status, 'in_progress'),
              isNull(trainingAssessments.deletedAt),
            ),
          )
          .limit(1)
        if (other && other.id !== attemptId) {
          throw new Error('An active attempt already exists for this requirement.')
        }
      }
      previousGrades = await tx
        .select({
          id: trainingAssessmentResults.id,
          correct: trainingAssessmentResults.correct,
          pointsAwarded: trainingAssessmentResults.pointsAwarded,
          reviewNotes: trainingAssessmentResults.reviewNotes,
        })
        .from(trainingAssessmentResults)
        .where(eq(trainingAssessmentResults.assessmentId, attempt.id))
      await tx
        .update(trainingAssessmentResults)
        .set({ correct: null, pointsAwarded: 0, reviewNotes: null })
        .where(eq(trainingAssessmentResults.assessmentId, attempt.id))
      updates = {
        status: 'in_progress',
        reviewStatus: 'not_required',
        score: null,
        pointsAwarded: null,
        passed: null,
        submittedAt: null,
        completedAt: null,
        submittedByTenantUserId: null,
        reviewedAt: null,
        reviewedByTenantUserId: null,
        trainingRecordId: null,
      }
      summary = 'Reopened assessment for edits'
    } else if (action === 'restore') {
      updates = { deletedAt: null }
      summary = 'Restored deleted assessment to history'
    } else {
      updates = {
        status: 'cancelled',
        completedAt: attempt.completedAt ?? now,
        ...(action === 'delete' ? { deletedAt: now } : {}),
      }
      summary =
        action === 'delete'
          ? 'Deleted assessment and retained its history'
          : wasSubmitted
            ? 'Voided submitted assessment'
            : 'Cancelled assessment'
    }

    await tx
      .update(trainingAssessments)
      .set({ ...updates, updatedAt: now })
      .where(eq(trainingAssessments.id, attemptId))
    await materializeEvidenceTargetsObligations(tx, ctx.tenantId, targets)
    await recordAuditInTransaction(tx, ctx, {
      entityType: 'training_assessment',
      entityId: attemptId,
      action: action === 'delete' ? 'delete' : 'update',
      summary,
      before: {
        status: attempt.status,
        reviewStatus: attempt.reviewStatus,
        score: attempt.score,
        passed: attempt.passed,
        pointsAwarded: attempt.pointsAwarded,
        submittedAt: attempt.submittedAt,
        completedAt: attempt.completedAt,
        reviewedAt: attempt.reviewedAt,
        submittedByTenantUserId: attempt.submittedByTenantUserId,
        reviewedByTenantUserId: attempt.reviewedByTenantUserId,
        trainingRecordId: attempt.trainingRecordId,
        deletedAt: attempt.deletedAt,
      },
      after: updates,
      metadata: { revokedTrainingRecordId: revokedRecordId, previousGrades },
    })
  })
  revalidatePath(`/training/assessments/${attemptId}`)
  revalidatePath('/training/assessments')
  revalidatePath('/training')
  if (action === 'delete') redirect('/training/assessments?status=deleted')
}
