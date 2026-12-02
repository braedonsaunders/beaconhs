// Shared helpers for the equipment inspections runtime — reference generation,
// criteria materialisation, result computation, and work-order spawning on a
// failed inspection (the legacy "fail = WO" rule).

import { and, desc, eq, inArray, isNull, sql } from 'drizzle-orm'
import { randomUUID } from 'node:crypto'
import type { Database } from '@beaconhs/db'
import type { RequestContext } from '@beaconhs/tenant'
import { recordModuleFlowEvent } from '@beaconhs/events'
import {
  correctiveActions,
  attachments,
  equipmentInspectionCriteria,
  equipmentInspectionGroups,
  equipmentInspectionRecordCriteria,
  equipmentInspectionRecordAttachments,
  equipmentInspectionRecords,
  equipmentInspectionSchedules,
  equipmentItems,
  equipmentWorkOrders,
} from '@beaconhs/db/schema'
import { nextReference } from '@/lib/reference'
import { addInterval } from '@/lib/equipment/intervals'
import { recordAuditInTransaction } from '@/lib/audit'
import { canSeeRecord } from '@beaconhs/tenant/visibility'

type EqAnswer = 'pass' | 'fail' | 'n_a'
type EqSeverity = 'low' | 'medium' | 'high' | 'critical'

const ANSWERS = ['pass', 'fail', 'n_a'] as const
const SEVERITIES = ['low', 'medium', 'high', 'critical'] as const

export type EquipmentInspectionTx = Database

export function canSeeEquipmentInspection(
  ctx: RequestContext,
  tx: EquipmentInspectionTx,
  record: Pick<
    typeof equipmentInspectionRecords.$inferSelect,
    'inspectorTenantUserId' | 'submittedByTenantUserId' | 'siteOrgUnitId' | 'inspectorPersonId'
  >,
  item:
    | Pick<typeof equipmentItems.$inferSelect, 'currentSiteOrgUnitId' | 'currentHolderPersonId'>
    | null
    | undefined,
) {
  return canSeeRecord(ctx, tx, {
    prefix: 'equipment',
    ownerIds: [record.inspectorTenantUserId, record.submittedByTenantUserId],
    siteId: record.siteOrgUnitId ?? item?.currentSiteOrgUnitId,
    personId: record.inspectorPersonId ?? item?.currentHolderPersonId,
  })
}

export function equipmentInspectionPdfAttachmentJoin() {
  return and(
    eq(attachments.tenantId, equipmentInspectionRecordAttachments.tenantId),
    eq(attachments.id, equipmentInspectionRecordAttachments.attachmentId),
    eq(attachments.kind, 'document'),
    eq(attachments.contentType, 'application/pdf'),
  )
}

async function lockEquipmentInspectionRecordForMutation(
  tx: EquipmentInspectionTx,
  tenantId: string,
  recordId: string,
): Promise<typeof equipmentInspectionRecords.$inferSelect | null> {
  const [record] = await tx
    .select()
    .from(equipmentInspectionRecords)
    .where(
      and(
        eq(equipmentInspectionRecords.tenantId, tenantId),
        eq(equipmentInspectionRecords.id, recordId),
        isNull(equipmentInspectionRecords.deletedAt),
      ),
    )
    .limit(1)
    .for('update')
  return record ?? null
}

/**
 * Lock a live tenant record and check the caller can see it. Null when it is
 * missing, archived, its registered item is gone, or it is outside the
 * caller's read tier. Finalized records are returned — callers decide.
 */
export async function lockVisibleEquipmentInspection(
  tx: EquipmentInspectionTx,
  ctx: RequestContext,
  recordId: string,
): Promise<typeof equipmentInspectionRecords.$inferSelect | null> {
  const record = await lockEquipmentInspectionRecordForMutation(tx, ctx.tenantId, recordId)
  if (!record) return null
  const [item] = record.equipmentItemId
    ? await tx
        .select({
          currentSiteOrgUnitId: equipmentItems.currentSiteOrgUnitId,
          currentHolderPersonId: equipmentItems.currentHolderPersonId,
        })
        .from(equipmentItems)
        .where(
          and(
            eq(equipmentItems.tenantId, ctx.tenantId),
            eq(equipmentItems.id, record.equipmentItemId),
            isNull(equipmentItems.deletedAt),
          ),
        )
        .limit(1)
    : []
  if (!item && !record.isRental) return null
  const visible = await canSeeEquipmentInspection(ctx, tx, record, item)
  return visible ? record : null
}

/** Submitted, closed, or locked: read-only until it is reopened. */
export function equipmentInspectionIsFinalized(
  record: Pick<typeof equipmentInspectionRecords.$inferSelect, 'locked' | 'status'>,
): boolean {
  return record.locked || record.status === 'submitted' || record.status === 'closed'
}

export const EQUIPMENT_INSPECTION_FINALIZED_MESSAGE =
  'This equipment inspection is submitted or locked'

export async function lockVisibleEquipmentInspectionForMutation(
  tx: EquipmentInspectionTx,
  ctx: RequestContext,
  recordId: string,
  opts?: { allowFinalized?: boolean },
): Promise<typeof equipmentInspectionRecords.$inferSelect> {
  const record = await lockVisibleEquipmentInspection(tx, ctx, recordId)
  if (!record) throw new Error('Equipment inspection not found')
  if (!opts?.allowFinalized && equipmentInspectionIsFinalized(record)) {
    throw new Error(EQUIPMENT_INSPECTION_FINALIZED_MESSAGE)
  }
  return record
}

/** One checklist row of a parent the caller has already locked, locked too. */
export async function lockEquipmentInspectionCriterionForMutation(
  tx: EquipmentInspectionTx,
  tenantId: string,
  recordId: string,
  rowId: string,
): Promise<typeof equipmentInspectionRecordCriteria.$inferSelect | null> {
  const [criterion] = await tx
    .select()
    .from(equipmentInspectionRecordCriteria)
    .where(
      and(
        eq(equipmentInspectionRecordCriteria.tenantId, tenantId),
        eq(equipmentInspectionRecordCriteria.recordId, recordId),
        eq(equipmentInspectionRecordCriteria.id, rowId),
      ),
    )
    .limit(1)
    .for('update')
  return criterion ?? null
}

/** Any change to a draft starts the work. Caller must hold the parent row lock. */
export async function markEquipmentInspectionInProgressIfDraft(
  tx: EquipmentInspectionTx,
  ctx: RequestContext,
  record: typeof equipmentInspectionRecords.$inferSelect,
): Promise<boolean> {
  if (record.status !== 'draft') return false
  const [updated] = await tx
    .update(equipmentInspectionRecords)
    .set({ status: 'in_progress' })
    .where(
      and(
        eq(equipmentInspectionRecords.tenantId, ctx.tenantId),
        eq(equipmentInspectionRecords.id, record.id),
        eq(equipmentInspectionRecords.status, 'draft'),
        isNull(equipmentInspectionRecords.deletedAt),
      ),
    )
    .returning({ id: equipmentInspectionRecords.id })
  if (!updated) throw new Error('Equipment inspection changed before work could begin')
  await recordAuditInTransaction(tx, ctx, {
    entityType: 'equipment_inspection_record',
    entityId: record.id,
    action: 'update',
    summary: 'Started inspection work',
    before: { status: 'draft' },
    after: { status: 'in_progress' },
  })
  return true
}

export function parseEqAnswer(raw: unknown): EqAnswer | null {
  return typeof raw === 'string' && (ANSWERS as readonly string[]).includes(raw)
    ? (raw as EqAnswer)
    : null
}
export function parseEqSeverity(raw: unknown): EqSeverity | null {
  return typeof raw === 'string' && (SEVERITIES as readonly string[]).includes(raw)
    ? (raw as EqSeverity)
    : null
}

/** Next sequential reference EQI-YYYY-NNNN, keyed to the occurred-at year. */
export async function nextEquipmentInspectionReferenceInTx(
  tx: EquipmentInspectionTx,
  tenantId: string,
  occurredAt: Date,
): Promise<string> {
  return nextReference(tx, tenantId, 'equipment_inspection', occurredAt.getFullYear())
}

/**
 * Materialise equipment_inspection_record_criteria for a new record by walking
 * the type's criteria — group order (ungrouped last), then criterion order —
 * snapshotting the question, group label, kind, default severity, and flags so
 * the fill view renders without joining the live type.
 */
export async function materialiseEquipmentCriteriaInTx(
  tx: EquipmentInspectionTx,
  tenantId: string,
  recordId: string,
  typeId: string,
  allowNA: boolean,
): Promise<number> {
  const rows = await tx
    .select({
      criterion: equipmentInspectionCriteria,
      groupLabel: equipmentInspectionGroups.label,
    })
    .from(equipmentInspectionCriteria)
    .leftJoin(
      equipmentInspectionGroups,
      and(
        eq(equipmentInspectionGroups.tenantId, equipmentInspectionCriteria.tenantId),
        eq(equipmentInspectionGroups.id, equipmentInspectionCriteria.groupId),
      ),
    )
    .where(
      and(
        eq(equipmentInspectionCriteria.tenantId, tenantId),
        eq(equipmentInspectionCriteria.inspectionTypeId, typeId),
      ),
    )
    .orderBy(
      sql`coalesce(${equipmentInspectionGroups.sequence}, 2147483647)`,
      equipmentInspectionCriteria.sequence,
      equipmentInspectionCriteria.id,
    )
  if (rows.length === 0) return 0
  await tx.insert(equipmentInspectionRecordCriteria).values(
    rows.map((r, i) => ({
      tenantId,
      recordId,
      criterionId: r.criterion.id,
      questionTextSnapshot: r.criterion.question,
      groupLabelSnapshot: r.groupLabel ?? null,
      kind:
        r.criterion.kind === 'pass_fail' || r.criterion.kind === 'pass_fail_na'
          ? allowNA
            ? ('pass_fail_na' as const)
            : ('pass_fail' as const)
          : r.criterion.kind,
      isRequired: r.criterion.isRequired,
      // Carry the template's severity as the default a fail inherits.
      severity: r.criterion.severity,
      requiresPhoto: r.criterion.requiresPhoto,
      requiresComment: r.criterion.requiresComment,
      isCritical: r.criterion.isCritical,
      sequence: i,
    })),
  )
  return rows.length
}

type SubmitOutcome =
  | {
      ok: true
      result: 'pass' | 'fail'
      failed: number
      workOrdersSpawned: number
    }
  | { ok: false; error: string }

/** Next-due date (YYYY-MM-DD) for a value+unit cadence (null = no cadence). */
function nextDueFromInterval(
  intervalValue: number | null,
  intervalUnit: 'day' | 'week' | 'month' | 'year' | null,
  occurredAt: Date,
): string | null {
  if (!intervalValue || !intervalUnit) return null
  return addInterval(occurredAt, intervalValue, intervalUnit)
}

/**
 * Compute a record's result from its answers and, when the type spawns work
 * orders, open one per failed criterion (critical fails always spawn). Blocks
 * submission when a failed criterion is missing evidence its template demands
 * (requiresComment / requiresPhoto). On success it stamps the record's
 * last/next inspection dates AND the equipment item's pre-use / annual
 * inspection columns so overdue tracking reflects performed inspections.
 * Idempotent on work orders via the per-criterion work_order_id pointer.
 */
export async function finaliseEquipmentInspection(
  ctx: RequestContext,
  recordId: string,
): Promise<SubmitOutcome> {
  return ctx.db(async (tx): Promise<SubmitOutcome> => {
    const record = await lockVisibleEquipmentInspectionForMutation(tx, ctx, recordId)

    // The item lock serializes schedule advancement with schedule editing and
    // type/status changes, so the next due date uses one consistent snapshot.
    const [item] = record.equipmentItemId
      ? await tx
          .select({ id: equipmentItems.id, typeId: equipmentItems.typeId })
          .from(equipmentItems)
          .where(
            and(
              eq(equipmentItems.tenantId, ctx.tenantId),
              eq(equipmentItems.id, record.equipmentItemId),
              isNull(equipmentItems.deletedAt),
            ),
          )
          .limit(1)
          .for('update')
      : []
    if (!item && !record.isRental) return { ok: false, error: 'Equipment item not found.' }

    const rows = await tx
      .select()
      .from(equipmentInspectionRecordCriteria)
      .where(
        and(
          eq(equipmentInspectionRecordCriteria.tenantId, ctx.tenantId),
          eq(equipmentInspectionRecordCriteria.recordId, recordId),
        ),
      )

    if (rows.length === 0) {
      return { ok: false, error: 'Cannot submit an inspection with no checklist items.' }
    }

    const hasValue = (row: (typeof rows)[number]) => {
      if (row.kind === 'pass_fail' || row.kind === 'pass_fail_na') return row.answer != null
      if (row.kind === 'text') return (row.textValue ?? '').trim() !== ''
      if (row.kind === 'numeric') return row.numericValue != null
      return Array.isArray(row.photoAttachmentIds) && row.photoAttachmentIds.length > 0
    }
    const missingRequired = rows.filter((row) => row.isRequired && !hasValue(row))
    if (missingRequired.length > 0) {
      return {
        ok: false,
        error: `Cannot submit yet: ${missingRequired.length} required item${missingRequired.length === 1 ? '' : 's'} ${missingRequired.length === 1 ? 'is' : 'are'} unanswered.`,
      }
    }

    const fails: typeof rows = []
    for (const r of rows) {
      if (r.answer === 'fail') fails.push(r)
    }

    // Failed criteria must carry the evidence their template demands.
    const missingComment = fails.filter((f) => f.requiresComment && !(f.comment ?? '').trim())
    const missingPhoto = fails.filter(
      (f) => f.requiresPhoto && (f.photoAttachmentIds?.length ?? 0) === 0,
    )
    if (missingComment.length > 0 || missingPhoto.length > 0) {
      const parts: string[] = []
      if (missingComment.length > 0) {
        parts.push(
          `${missingComment.length} failed item${missingComment.length === 1 ? '' : 's'} need${missingComment.length === 1 ? 's' : ''} a comment`,
        )
      }
      if (missingPhoto.length > 0) {
        parts.push(
          `${missingPhoto.length} failed item${missingPhoto.length === 1 ? '' : 's'} need${missingPhoto.length === 1 ? 's' : ''} a photo`,
        )
      }
      return { ok: false, error: `Cannot submit yet: ${parts.join(' and ')}.` }
    }

    const result: 'pass' | 'fail' = fails.length > 0 ? 'fail' : 'pass'

    // Spawn work orders for failed criteria (legacy fail = WO). A critical
    // criterion always spawns; otherwise the type-level flag gates it.
    let spawned = 0
    const typeAllowsWo = Boolean(item) && !record.isRental && record.failsSpawnWorkOrders

    for (const f of fails) {
      if (!item || record.isRental) continue
      if (f.workOrderId) continue
      if (!typeAllowsWo && !f.isCritical) continue
      const yr = record.occurredAt.getFullYear()
      const woRef = await nextReference(tx, ctx.tenantId, 'work_order', yr)
      const [wo] = await tx
        .insert(equipmentWorkOrders)
        .values({
          tenantId: ctx.tenantId,
          itemId: item.id,
          reference: woRef,
          summary: `Inspection fail: ${f.questionTextSnapshot.slice(0, 80)}`,
          description: f.comment ?? f.questionTextSnapshot,
          priority:
            f.severity === 'critical' || f.severity === 'high' || f.isCritical ? 'high' : 'med',
          status: 'open',
          openedByTenantUserId: ctx.membership?.id ?? null,
        })
        .returning({ id: equipmentWorkOrders.id, reference: equipmentWorkOrders.reference })
      if (wo?.id) {
        const [linked] = await tx
          .update(equipmentInspectionRecordCriteria)
          .set({ workOrderId: wo.id })
          .where(
            and(
              eq(equipmentInspectionRecordCriteria.tenantId, ctx.tenantId),
              eq(equipmentInspectionRecordCriteria.recordId, recordId),
              eq(equipmentInspectionRecordCriteria.id, f.id),
            ),
          )
          .returning({ id: equipmentInspectionRecordCriteria.id })
        if (!linked) throw new Error('Failed to link the inspection work order')
        await recordModuleFlowEvent(tx, ctx, {
          subjectId: wo.id,
          moduleKey: 'equipment',
          event: 'on_create',
          occurrenceKey: wo.id,
        })
        await recordAuditInTransaction(tx, ctx, {
          entityType: 'equipment_work_order',
          entityId: wo.id,
          action: 'create',
          summary: `Auto-opened ${wo.reference} from failed equipment inspection ${record.reference}`,
          after: {
            equipmentItemId: item.id,
            inspectionRecordId: record.id,
            criterionRowId: f.id,
            priority:
              f.severity === 'critical' || f.severity === 'high' || f.isCritical ? 'high' : 'med',
          },
        })
        spawned++
      }
    }

    if (record.isRental && fails.length > 0) {
      const [existing] = await tx
        .select({ id: correctiveActions.id })
        .from(correctiveActions)
        .where(
          and(
            eq(correctiveActions.tenantId, ctx.tenantId),
            eq(correctiveActions.sourceEntityType, 'equipment_inspection_record'),
            eq(correctiveActions.sourceEntityId, record.id),
            isNull(correctiveActions.deletedAt),
          ),
        )
        .limit(1)
      if (!existing) {
        const caReference = await nextReference(
          tx,
          ctx.tenantId,
          'corrective_action',
          record.occurredAt.getFullYear(),
        )
        const severity = fails.some(
          (failure) => failure.isCritical || failure.severity === 'critical',
        )
          ? 'critical'
          : fails.some((failure) => failure.severity === 'high')
            ? 'high'
            : 'medium'
        const [ca] = await tx
          .insert(correctiveActions)
          .values({
            tenantId: ctx.tenantId,
            reference: caReference,
            title: `Rental inspection findings: ${record.equipmentNameSnapshot ?? record.reference}`,
            description: fails
              .map(
                (failure) =>
                  `${failure.questionTextSnapshot}${failure.comment ? ` — ${failure.comment}` : ''}`,
              )
              .join('\n'),
            severity,
            status: 'open',
            source: 'inspection',
            sourceEntityType: 'equipment_inspection_record',
            sourceEntityId: record.id,
            siteOrgUnitId: record.siteOrgUnitId,
            assignedByTenantUserId: ctx.membership?.id ?? null,
            ownerTenantUserId: ctx.membership?.id ?? null,
            assignedOn: record.occurredAt.toISOString().slice(0, 10),
          })
          .returning({ id: correctiveActions.id, reference: correctiveActions.reference })
        if (!ca) throw new Error('Corrective action could not be created for rental findings')
        await recordAuditInTransaction(tx, ctx, {
          entityType: 'corrective_action',
          entityId: ca.id,
          action: 'create',
          summary: `Opened ${ca.reference} from failed rental inspection ${record.reference}`,
          after: { inspectionRecordId: record.id, failedCriteria: fails.length },
        })
      }
    }

    await syncInspectionHoursInTx(tx, ctx, record)

    const occurredOn = record.occurredAt.toISOString().slice(0, 10)
    const nextDueOn = nextDueFromInterval(
      record.intervalValue,
      record.intervalUnit,
      record.occurredAt,
    )

    const [submitted] = await tx
      .update(equipmentInspectionRecords)
      .set({
        result,
        status: 'submitted',
        submittedAt: new Date(),
        submittedByTenantUserId: ctx.membership?.id ?? null,
        // Snapshot this record's own inspection date + computed next-due so the
        // upcoming report and maintenance views can read the row directly.
        lastInspectionOn: occurredOn,
        nextDueOn,
      })
      .where(
        and(
          eq(equipmentInspectionRecords.tenantId, ctx.tenantId),
          eq(equipmentInspectionRecords.id, recordId),
          isNull(equipmentInspectionRecords.deletedAt),
        ),
      )
      .returning({ id: equipmentInspectionRecords.id })
    if (!submitted) throw new Error('Equipment inspection changed before it could be submitted')

    await reconcileEquipmentInspectionDatesInTx(tx, ctx.tenantId, record, 'add')

    await recordModuleFlowEvent(tx, ctx, {
      subjectId: recordId,
      moduleKey: 'equipment-inspections',
      event: 'on_submit',
      occurrenceKey: randomUUID(),
    })

    await recordAuditInTransaction(tx, ctx, {
      entityType: 'equipment_inspection_record',
      entityId: recordId,
      action: 'update',
      summary: `Submitted — ${result}${spawned ? `, ${spawned} work order(s) opened` : ''}`,
      before: { status: record.status, result: record.result },
      after: { status: 'submitted', result, workOrdersSpawned: spawned },
    })

    return { ok: true, result, failed: fails.length, workOrdersSpawned: spawned }
  })
}
/** Backdated checks retain their own reading without replacing a newer meter. */
export async function syncInspectionHoursInTx(
  tx: EquipmentInspectionTx,
  ctx: RequestContext,
  record: typeof equipmentInspectionRecords.$inferSelect,
  hours: string | null = record.hours,
  occurredAt = record.occurredAt,
): Promise<void> {
  if (!record.equipmentItemId || hours === null) return
  const [item] = await tx
    .select()
    .from(equipmentItems)
    .where(and(eq(equipmentItems.id, record.equipmentItemId), isNull(equipmentItems.deletedAt)))
    .for('update')
    .limit(1)
  if (!item || (item.metersUpdatedAt && item.metersUpdatedAt > occurredAt)) return
  if (item.currentHours === hours && item.metersUpdatedAt?.getTime() === occurredAt.getTime())
    return
  await tx
    .update(equipmentItems)
    .set({ currentHours: hours, metersUpdatedAt: occurredAt })
    .where(eq(equipmentItems.id, item.id))
  await recordAuditInTransaction(tx, ctx, {
    entityType: 'equipment',
    entityId: item.id,
    action: 'update',
    summary: 'Updated hour meter from inspection',
    before: { currentHours: item.currentHours, metersUpdatedAt: item.metersUpdatedAt },
    after: { currentHours: hours, metersUpdatedAt: occurredAt },
    metadata: { inspectionId: record.id },
  })
}

/** Update the pre-use stamp or the schedules affected by a completion change. */
export async function reconcileEquipmentInspectionDatesInTx(
  tx: EquipmentInspectionTx,
  tenantId: string,
  record: Pick<
    typeof equipmentInspectionRecords.$inferSelect,
    'equipmentItemId' | 'inspectionTypeId' | 'isPreUse' | 'occurredAt'
  >,
  change: 'add' | 'remove',
): Promise<void> {
  const itemId = record.equipmentItemId
  if (!itemId) return

  const [item] = await tx
    .select({ id: equipmentItems.id })
    .from(equipmentItems)
    .where(and(eq(equipmentItems.tenantId, tenantId), eq(equipmentItems.id, itemId)))
    .limit(1)
    .for('update')
  if (!item) return
  const completed = and(
    eq(equipmentInspectionRecords.tenantId, tenantId),
    eq(equipmentInspectionRecords.equipmentItemId, itemId),
    isNull(equipmentInspectionRecords.deletedAt),
    inArray(equipmentInspectionRecords.status, ['submitted', 'closed']),
    eq(equipmentInspectionRecords.isPreUse, record.isPreUse),
  )
  if (record.isPreUse) {
    const [latest] = await tx
      .select({ occurredAt: equipmentInspectionRecords.occurredAt })
      .from(equipmentInspectionRecords)
      .where(completed)
      .orderBy(desc(equipmentInspectionRecords.occurredAt))
      .limit(1)
    await tx
      .update(equipmentItems)
      .set({ lastPreUseInspectionAt: latest?.occurredAt ?? null })
      .where(eq(equipmentItems.id, itemId))
    return
  }

  if (!record.inspectionTypeId) return
  const [latest] = await tx
    .select({ occurredAt: equipmentInspectionRecords.occurredAt })
    .from(equipmentInspectionRecords)
    .where(and(completed, eq(equipmentInspectionRecords.inspectionTypeId, record.inspectionTypeId)))
    .orderBy(desc(equipmentInspectionRecords.occurredAt))
    .limit(1)
  const lastCompletedOn = latest?.occurredAt.toISOString().slice(0, 10) ?? null
  const changedOn = record.occurredAt.toISOString().slice(0, 10)
  const schedules = await tx
    .select()
    .from(equipmentInspectionSchedules)
    .where(
      and(
        eq(equipmentInspectionSchedules.tenantId, tenantId),
        eq(equipmentInspectionSchedules.equipmentItemId, itemId),
        eq(equipmentInspectionSchedules.inspectionTypeId, record.inspectionTypeId),
        eq(equipmentInspectionSchedules.isActive, true),
      ),
    )
  for (const schedule of schedules) {
    if (schedule.lastCompletedOn === lastCompletedOn) continue
    // Backdated records and removal of uncredited checks leave the schedule's
    // recorded completion intact, including dates imported from another system.
    if (change === 'add' && schedule.lastCompletedOn && changedOn <= schedule.lastCompletedOn) {
      continue
    }
    if (change === 'remove' && schedule.lastCompletedOn !== changedOn) continue
    const nextDueOn = latest
      ? addInterval(latest.occurredAt, schedule.intervalValue, schedule.intervalUnit)
      : (schedule.lastCompletedOn ?? schedule.nextDueOn)
    await tx
      .update(equipmentInspectionSchedules)
      .set({ lastCompletedOn, nextDueOn, updatedAt: new Date() })
      .where(eq(equipmentInspectionSchedules.id, schedule.id))
  }
}
