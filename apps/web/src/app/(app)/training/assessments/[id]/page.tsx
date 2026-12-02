import { RecordActionMenu } from '@/components/record-action-menu'
import { validChoiceOptions, formatAssessmentAnswer } from '../../_lib/assessment-display'
import { getGeneratedValueTranslations } from '@/i18n/generated.server'

import { GeneratedText, GeneratedValue } from '@/i18n/generated'
import { getGeneratedTranslations } from '@/i18n/generated.server'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { and, asc, eq } from 'drizzle-orm'
import { Award, Check, FileText, RotateCcw, Trash2, X } from 'lucide-react'
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  DetailHeader,
  Input,
  Textarea,
} from '@beaconhs/ui'
import {
  people,
  trainingAssessmentResults,
  trainingAssessmentTypes,
  trainingAssessments,
  trainingCourses,
  trainingLessonProgress,
} from '@beaconhs/db/schema'
import { can } from '@beaconhs/tenant'
import { requireRequestContext } from '@/lib/auth'
import { formatDate, formatDateTime } from '@/lib/datetime'
import { canSeeRecord } from '@beaconhs/tenant/visibility'
import { PageContainer } from '@/components/page-layout'
import { DetailGrid } from '@/components/detail-grid'
import { DownloadLink } from '@/components/download-link'
import { isUuid } from '@/lib/list-params'
import {
  OfflineRecordProvider,
  RecordSyncBanner,
  RecordSyncStatus,
} from '@/lib/offline-drafts/offline-record'
import { changeAssessmentLifecycle, reviewAssessmentAttempt } from '../../_actions/assessments'
import { ConfirmButton } from '@/components/confirm-button'
import { draftAnswerWire, type QuestionKind } from '../../_lib/grading'
import { AssessmentAnswerInput } from './_answer-input'
import { SubmitAttemptButton } from './_submit-attempt-button'

export const dynamic = 'force-dynamic'

export default async function AssessmentAttemptDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const tGeneratedValue = await getGeneratedValueTranslations()
  const tGenerated = await getGeneratedTranslations()
  const { id } = await params
  if (!isUuid(id)) notFound()

  const ctx = await requireRequestContext()
  // Proctors (training.record.create / training.class.manage) run attempts for
  // other people, so either staff permission sees (and can grade) any attempt.
  const isProctor = can(ctx, 'training.record.create') || can(ctx, 'training.class.manage')

  const data = await ctx.db(async (tx) => {
    const [attempt] = await tx
      .select()
      .from(trainingAssessments)
      .where(eq(trainingAssessments.id, id))
      .limit(1)
    if (!attempt || (attempt.deletedAt && !isProctor)) return null
    // Per-record visibility (mirrors /training/records/[id]): read.all and
    // proctors see any attempt; everyone else only their own. Closes the
    // read-by-URL gap that exposed colleagues' scores and answers.
    if (
      !isProctor &&
      !(await canSeeRecord(ctx, tx, { prefix: 'training', personId: attempt.personId }))
    )
      return null
    const [me] = await tx
      .select({ id: people.id })
      .from(people)
      .where(eq(people.userId, ctx.userId))
      .limit(1)
    const isMine = me != null && me.id === attempt.personId
    const [type] = await tx
      .select()
      .from(trainingAssessmentTypes)
      .where(eq(trainingAssessmentTypes.id, attempt.typeId))
      .limit(1)
    const [person] = await tx.select().from(people).where(eq(people.id, attempt.personId)).limit(1)
    const [course] = attempt.courseId
      ? await tx
          .select()
          .from(trainingCourses)
          .where(eq(trainingCourses.id, attempt.courseId))
          .limit(1)
      : [null]
    const results = await tx
      .select()
      .from(trainingAssessmentResults)
      .where(eq(trainingAssessmentResults.assessmentId, id))
      .orderBy(asc(trainingAssessmentResults.positionSnapshot), asc(trainingAssessmentResults.id))
    const [creditedLesson] =
      isProctor && !attempt.deletedAt
        ? await tx
            .select({ id: trainingLessonProgress.id })
            .from(trainingLessonProgress)
            .where(
              and(
                eq(trainingLessonProgress.assessmentId, attempt.id),
                eq(trainingLessonProgress.status, 'completed'),
              ),
            )
            .limit(1)
        : []
    return { attempt, type, person, course, results, isMine, creditedLesson }
  })

  if (!data) notFound()
  const { attempt, type, person, course, results, isMine, creditedLesson } = data
  const isMigratedLegacy = attempt.notes?.startsWith('Migrated legacy quiz attempt.') ?? false

  const isDeleted = attempt.deletedAt !== null
  const isInProgress = attempt.status === 'in_progress' && !isDeleted
  const isAwaitingReview = isInProgress && attempt.reviewStatus === 'pending'
  const isAnswering = isInProgress && !isAwaitingReview
  // Only the candidate (or a proctor) may record answers / submit / cancel —
  // mirrors the ownership checks in the server actions, so a read.all viewer
  // gets a read-only sheet instead of controls that would be rejected on POST.
  const canAct = isAnswering && (isMine || isProctor)
  const reviewAction = reviewAssessmentAttempt.bind(null, attempt.id)
  const canManage = isProctor && !creditedLesson
  const canCancel =
    !isDeleted &&
    !creditedLesson &&
    ((isInProgress && (isMine || isProctor)) || (attempt.status === 'submitted' && isProctor))
  const canReopen = canManage && !isDeleted && !isAnswering
  const cancelAction = changeAssessmentLifecycle.bind(null, attempt.id, 'cancel')
  const reopenAction = changeAssessmentLifecycle.bind(null, attempt.id, 'reopen')
  const deleteAction = changeAssessmentLifecycle.bind(null, attempt.id, 'delete')
  const restoreAction = changeAssessmentLifecycle.bind(null, attempt.id, 'restore')

  return (
    <OfflineRecordProvider module="training-assessments" recordId={attempt.id} editable={canAct}>
      <PageContainer>
        <div className="space-y-6">
          <DetailHeader
            back={{ href: '/training/assessments', label: 'Back to assessments' }}
            title={tGeneratedValue(type?.name ?? tGenerated('m_1df1ba1205cf9e'))}
            subtitle={tGeneratedValue(
              person ? `${person.firstName} ${person.lastName}` : tGenerated('m_03029599bbfa85'),
            )}
            badge={
              <div className="flex flex-wrap items-center gap-2">
                <GeneratedValue
                  value={
                    isDeleted ? (
                      <Badge variant="outline">
                        <GeneratedValue value="Deleted" />
                      </Badge>
                    ) : isAwaitingReview ? (
                      <Badge variant="warning">
                        <GeneratedValue value="Awaiting review" />
                      </Badge>
                    ) : attempt.status === 'in_progress' ? (
                      <Badge variant="secondary">
                        <GeneratedText id="m_1a03b06872ffd9" />
                      </Badge>
                    ) : attempt.status === 'cancelled' ? (
                      <Badge variant="outline">
                        <GeneratedText id="m_1a7e1cf2be443e" />
                      </Badge>
                    ) : !attempt.graded ? (
                      <Badge variant="success">
                        <GeneratedValue value="Completed" />
                      </Badge>
                    ) : attempt.passed ? (
                      <Badge variant="success">
                        <GeneratedText id="m_0e4b19568a01bf" />
                      </Badge>
                    ) : (
                      <Badge variant="destructive">
                        <GeneratedText id="m_169669494a86f8" />
                      </Badge>
                    )
                  }
                />
                <GeneratedValue value={isAnswering ? <RecordSyncStatus /> : null} />
              </div>
            }
            actions={
              <RecordActionMenu
                destructive={
                  <>
                    {canCancel ? (
                      <form action={cancelAction}>
                        <ConfirmButton
                          tone="danger"
                          message={tGeneratedValue(
                            attempt.status === 'submitted'
                              ? 'Void this assessment and revoke any training record or certificate it issued?'
                              : 'Cancel this assessment attempt? The answers will stay in its history.',
                          )}
                        >
                          <X size={14} />{' '}
                          <GeneratedValue
                            value={
                              attempt.status === 'submitted' ? 'Void assessment' : 'Cancel attempt'
                            }
                          />
                        </ConfirmButton>
                      </form>
                    ) : null}
                    {canManage && !isDeleted ? (
                      <form action={deleteAction}>
                        <ConfirmButton
                          tone="danger"
                          message={tGeneratedValue(
                            'Delete this assessment and revoke any training record or certificate it issued? Training staff can restore the attempt to history.',
                          )}
                        >
                          <Trash2 size={14} /> <GeneratedValue value="Delete assessment" />
                        </ConfirmButton>
                      </form>
                    ) : null}
                  </>
                }
              >
                {!isDeleted ? (
                  <DownloadLink href={`/training/assessments/${attempt.id}/pdf`}>
                    <FileText size={14} /> <GeneratedText id="m_016088be0b1e51" />
                  </DownloadLink>
                ) : null}
                {canReopen ? (
                  <form action={reopenAction}>
                    <ConfirmButton
                      message={tGeneratedValue(
                        'Reopen this assessment for edits? This clears its result and revokes any training record or certificate it issued.',
                      )}
                    >
                      <RotateCcw size={14} /> <GeneratedValue value="Reopen for edits" />
                    </ConfirmButton>
                  </form>
                ) : null}
                {isDeleted && isProctor ? (
                  <form action={restoreAction}>
                    <ConfirmButton
                      message={tGeneratedValue(
                        'Restore this assessment to history? Any revoked credentials stay revoked.',
                      )}
                    >
                      <RotateCcw size={14} /> <GeneratedValue value="Restore assessment" />
                    </ConfirmButton>
                  </form>
                ) : null}
                <GeneratedValue
                  value={
                    !isDeleted && attempt.status === 'submitted' && attempt.passed ? (
                      <Link href={`/training/assessments/${attempt.id}/certificate`}>
                        <Award size={14} /> <GeneratedText id="m_12069317ccd53b" />
                      </Link>
                    ) : null
                  }
                />
              </RecordActionMenu>
            }
          />

          <RecordSyncBanner />
          {creditedLesson ? (
            <p className="text-sm text-slate-600 dark:text-slate-300">
              <GeneratedValue value="Assessment used as evidence for a completed course lesson." />
            </p>
          ) : null}

          <DetailGrid
            rows={[
              { label: 'Person', value: person ? `${person.firstName} ${person.lastName}` : '—' },
              { label: 'Type', value: type?.name ?? '—' },
              { label: 'Course', value: course?.name ?? '—' },
              ...(attempt.graded
                ? [
                    { label: 'Passing score', value: `${attempt.passingScore}%` },
                    {
                      label: 'Score',
                      value: attempt.score != null ? `${attempt.score}%` : '—',
                    },
                    {
                      label: 'Points',
                      value:
                        attempt.pointsAwarded != null && attempt.pointsPossible != null
                          ? `${attempt.pointsAwarded} / ${attempt.pointsPossible}`
                          : '—',
                    },
                  ]
                : [{ label: 'Assessment mode', value: 'Completion only' }]),
              {
                label: 'Started',
                value: attempt.startedAt
                  ? formatDateTime(new Date(attempt.startedAt), ctx.timezone, ctx.locale)
                  : '—',
              },
              {
                label: 'Completed',
                value: attempt.completedAt
                  ? isMigratedLegacy
                    ? formatDate(new Date(attempt.completedAt), ctx.timezone, ctx.locale)
                    : formatDateTime(new Date(attempt.completedAt), ctx.timezone, ctx.locale)
                  : '—',
              },
            ]}
          />

          <GeneratedValue
            value={
              type?.preAssessmentMessage && isAnswering ? (
                <Card>
                  <CardHeader>
                    <CardTitle>
                      <GeneratedText id="m_146cd84bfd9be5" />
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm whitespace-pre-wrap text-slate-700 dark:text-slate-300">
                      <GeneratedValue value={type.preAssessmentMessage} />
                    </p>
                  </CardContent>
                </Card>
              ) : null
            }
          />

          <GeneratedValue
            value={
              type?.postAssessmentMessage && attempt.status === 'submitted' ? (
                <Card>
                  <CardHeader>
                    <CardTitle>
                      <GeneratedText id="m_1e17c7577f99c4" />
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm whitespace-pre-wrap text-slate-700 dark:text-slate-300">
                      <GeneratedValue value={type.postAssessmentMessage} />
                    </p>
                  </CardContent>
                </Card>
              ) : null
            }
          />

          <Card>
            <CardHeader>
              <CardTitle>
                <GeneratedText id="m_0bb649d5a9f63f" />
                <GeneratedValue value={results.length} />)
              </CardTitle>
            </CardHeader>
            <CardContent>
              <GeneratedValue
                value={
                  results.length === 0 ? (
                    <p className="text-sm text-slate-500 dark:text-slate-400">
                      <GeneratedText id="m_0f1106220ddd16" />
                    </p>
                  ) : (
                    <div className="space-y-4">
                      <ol className="space-y-4">
                        <GeneratedValue
                          value={results.map((r, i) => {
                            return (
                              <li
                                key={r.id}
                                className="rounded-lg border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900"
                              >
                                <div className="flex items-start justify-between gap-3">
                                  <div className="min-w-0 flex-1">
                                    <div className="text-xs tracking-wide text-slate-500 uppercase dark:text-slate-400">
                                      <GeneratedText id="m_1543089e390910" />
                                      <GeneratedValue value={i + 1} /> ·{' '}
                                      <GeneratedValue value={r.kindSnapshot.replace('_', ' ')} /> ·{' '}
                                      <GeneratedValue value={r.pointsPossible} />
                                      <GeneratedText id="m_07fd31c97533c2" />
                                    </div>
                                    <p className="mt-1 text-sm font-medium text-slate-900 dark:text-slate-100">
                                      <GeneratedValue value={r.promptSnapshot} />
                                    </p>
                                    <GeneratedValue
                                      value={
                                        r.helpTextSnapshot ? (
                                          <p className="mt-1 text-xs whitespace-pre-wrap text-slate-500 dark:text-slate-400">
                                            <GeneratedValue value={r.helpTextSnapshot} />
                                          </p>
                                        ) : null
                                      }
                                    />
                                  </div>
                                  <GeneratedValue
                                    value={
                                      attempt.status === 'submitted' ? (
                                        !attempt.graded ? (
                                          <Badge variant="outline">
                                            <GeneratedValue value="Recorded" />
                                          </Badge>
                                        ) : r.kindSnapshot === 'text' ? (
                                          <Badge variant="secondary">
                                            <GeneratedValue value={r.pointsAwarded} /> /{' '}
                                            <GeneratedValue value={r.pointsPossible} />{' '}
                                            <GeneratedValue value="points" />
                                          </Badge>
                                        ) : r.correct === true ? (
                                          <Badge variant="success">
                                            <Check size={12} />{' '}
                                            <GeneratedText id="m_0b8e912869ae1c" />
                                          </Badge>
                                        ) : r.correct === false ? (
                                          <Badge variant="destructive">
                                            <X size={12} /> <GeneratedText id="m_0daff82e544a72" />
                                          </Badge>
                                        ) : (
                                          <Badge variant="outline">
                                            <GeneratedText id="m_1b859977f25898" />
                                          </Badge>
                                        )
                                      ) : isAwaitingReview ? (
                                        <Badge variant="warning">
                                          <GeneratedValue value="Awaiting review" />
                                        </Badge>
                                      ) : null
                                    }
                                  />
                                </div>
                                <div className="mt-3">
                                  <AssessmentAnswerInput
                                    resultId={r.id}
                                    kind={r.kindSnapshot}
                                    choices={validChoiceOptions(r.optionsSnapshot)}
                                    initialValue={draftAnswerWire(
                                      r.kindSnapshot as QuestionKind,
                                      r.answer,
                                    )}
                                    mandatory={r.mandatorySnapshot}
                                    disabled={!canAct}
                                  />
                                </div>
                                {/* The answer key is proctor-only: candidates can retake
                            assessments, so revealing it would let a failed
                            attempt harvest every correct answer. */}
                                <GeneratedValue
                                  value={
                                    attempt.status === 'submitted' &&
                                    attempt.graded &&
                                    r.kindSnapshot !== 'text' &&
                                    isProctor &&
                                    r.correctAnswerSnapshot ? (
                                      <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
                                        <GeneratedText id="m_08f8d29ea3c01e" />
                                        <GeneratedValue value={' '} />
                                        <span className="font-mono">
                                          <GeneratedValue
                                            value={formatAssessmentAnswer(
                                              r.correctAnswerSnapshot,
                                              r.kindSnapshot,
                                              r.optionsSnapshot,
                                            )}
                                          />
                                        </span>
                                      </p>
                                    ) : null
                                  }
                                />
                                <GeneratedValue
                                  value={
                                    r.reviewNotes ? (
                                      <div className="mt-3 rounded-md bg-slate-50 px-3 py-2 text-sm dark:bg-slate-800/60">
                                        <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
                                          <GeneratedValue value="Reviewer notes" />
                                        </div>
                                        <p className="mt-1 whitespace-pre-wrap text-slate-700 dark:text-slate-200">
                                          <GeneratedValue value={r.reviewNotes} />
                                        </p>
                                      </div>
                                    ) : null
                                  }
                                />
                              </li>
                            )
                          })}
                        />
                      </ol>
                      <GeneratedValue
                        value={
                          canAct ? (
                            <div className="flex justify-end pt-2">
                              <SubmitAttemptButton attemptId={attempt.id} graded={attempt.graded} />
                            </div>
                          ) : isAwaitingReview ? (
                            <div className="text-xs text-amber-700 dark:text-amber-300">
                              <GeneratedValue value="Answers are locked and awaiting review by training staff." />
                            </div>
                          ) : isInProgress ? (
                            <div className="text-xs text-slate-500 dark:text-slate-400">
                              <GeneratedText id="m_1f90bbbaef60bc" />
                            </div>
                          ) : (
                            <div className="text-xs text-slate-500 dark:text-slate-400">
                              <GeneratedText id="m_1c5092a996f3c7" />
                              <GeneratedValue value={' '} />
                              <GeneratedValue
                                value={
                                  attempt.completedAt
                                    ? isMigratedLegacy
                                      ? formatDate(
                                          new Date(attempt.completedAt),
                                          ctx.timezone,
                                          ctx.locale,
                                        )
                                      : formatDateTime(
                                          new Date(attempt.completedAt),
                                          ctx.timezone,
                                          ctx.locale,
                                        )
                                    : '—'
                                }
                              />
                              .
                            </div>
                          )
                        }
                      />
                    </div>
                  )
                }
              />
            </CardContent>
          </Card>

          <GeneratedValue
            value={
              isAwaitingReview && isProctor ? (
                <Card>
                  <CardHeader>
                    <CardTitle>
                      <GeneratedValue value="Manual review" />
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <form action={reviewAction} className="space-y-5">
                      <p className="text-sm text-slate-600 dark:text-slate-300">
                        <GeneratedValue value="Award whole-number points for each submitted free-text answer. The final score and pass or fail result are calculated when you complete the review." />
                      </p>
                      <GeneratedValue
                        value={results
                          .filter(
                            (result) => result.kindSnapshot === 'text' && result.answer !== null,
                          )
                          .map((result) => (
                            <div
                              key={result.id}
                              className="space-y-3 rounded-lg border border-slate-200 p-4 dark:border-slate-800"
                            >
                              <div>
                                <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
                                  <GeneratedValue value={result.promptSnapshot} />
                                </p>
                                <p className="mt-2 rounded-md bg-slate-50 p-3 text-sm whitespace-pre-wrap text-slate-700 dark:bg-slate-900 dark:text-slate-200">
                                  <GeneratedValue value={result.answer} />
                                </p>
                              </div>
                              <label className="block space-y-1 text-sm font-medium text-slate-700 dark:text-slate-200">
                                <span>
                                  <GeneratedValue value="Points awarded" /> ({'0–'}
                                  <GeneratedValue value={result.pointsPossible} />)
                                </span>
                                <Input
                                  name={`points_${result.id}`}
                                  type="number"
                                  min={0}
                                  max={result.pointsPossible}
                                  step={1}
                                  defaultValue={result.pointsAwarded}
                                  required
                                />
                              </label>
                              <label className="block space-y-1 text-sm font-medium text-slate-700 dark:text-slate-200">
                                <span>
                                  <GeneratedValue value="Review notes (optional)" />
                                </span>
                                <Textarea
                                  name={`reviewNotes_${result.id}`}
                                  rows={3}
                                  maxLength={2000}
                                  defaultValue={result.reviewNotes ?? ''}
                                />
                              </label>
                            </div>
                          ))}
                      />
                      <div className="flex justify-end">
                        <Button type="submit">
                          <GeneratedValue value="Complete review" />
                        </Button>
                      </div>
                    </form>
                  </CardContent>
                </Card>
              ) : null
            }
          />
        </div>
      </PageContainer>
    </OfflineRecordProvider>
  )
}
