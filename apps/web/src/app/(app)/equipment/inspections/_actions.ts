'use server'

// Runtime actions for performing an equipment inspection. Every mutation
// locks the tenant-scoped parent record first, then validates and writes its
// child rows in that same transaction. This makes field sync (_record-edits.ts),
// photos, submit, and reopen serialize on one lifecycle lock instead of racing
// across separate requests.

import { and, asc, eq, inArray, isNull, notInArray } from 'drizzle-orm'
import { redirect, unstable_rethrow } from 'next/navigation'
import { revalidatePath } from 'next/cache'
import {
  attachments,
  equipmentInspectionRecordAttachments,
  equipmentInspectionRecordCriteria,
  equipmentInspectionRecords,
  equipmentInspectionSchedules,
  equipmentInspectionTypes,
  equipmentItems,
  orgUnits,
} from '@beaconhs/db/schema'
import { assertCan, type RequestContext } from '@beaconhs/tenant'
import { pgError } from '@beaconhs/db'
import { requireRequestContext } from '@/lib/auth'
import { assertCanManageModule } from '@/lib/module-admin/guard'
import { finalizeUpload, requestUpload } from '@/lib/uploads'
import { getGeneratedValueTranslations } from '@/i18n/generated.server'
import { recordAuditInTransaction } from '@/lib/audit'
import { validateTenantImageAttachmentIdsInTx } from '@/lib/attachment-validation'
import { isDailyOrPreUseInspection, formatInterval } from '@/lib/equipment/intervals'
import { isUuid } from '@/lib/list-params'
import { sanitizeFrom } from '@/lib/back-nav'
import { parsePhotoEdits } from '@/lib/photo-edits'
import { canSeeRecord } from '@beaconhs/tenant/visibility'
import {
  equipmentInspectionPdfAttachmentJoin,
  finaliseEquipmentInspection,
  reconcileEquipmentInspectionDatesInTx,
  lockEquipmentInspectionCriterionForMutation,
  lockVisibleEquipmentInspectionForMutation,
  markEquipmentInspectionInProgressIfDraft,
  materialiseEquipmentCriteriaInTx,
  nextEquipmentInspectionReferenceInTx,
  type EquipmentInspectionTx,
} from './_lib'

function revalidateRecord(id: string) {
  revalidatePath(`/equipment/inspections/${id}`)
  revalidatePath('/equipment/inspections')
  revalidatePath('/equipment/maintenance')
  revalidatePath('/equipment/[id]', 'page')
}

function recordPhotoAttachmentIds(tx: EquipmentInspectionTx, tenantId: string) {
  return tx
    .select({ id: attachments.id })
    .from(attachments)
    .where(and(eq(attachments.tenantId, tenantId), eq(attachments.kind, 'image')))
}

async function withLockedCriterionMutation(
  ctx: RequestContext,
  recordId: string,
  rowId: string,
  mutate: (
    tx: EquipmentInspectionTx,
    record: typeof equipmentInspectionRecords.$inferSelect,
    criterion: typeof equipmentInspectionRecordCriteria.$inferSelect,
  ) => Promise<boolean>,
): Promise<boolean> {
  if (!isUuid(recordId) || !isUuid(rowId)) {
    throw new Error('Equipment inspection item not found')
  }
  return ctx.db(async (tx) => {
    const record = await lockVisibleEquipmentInspectionForMutation(tx, ctx, recordId)
    const criterion = await lockEquipmentInspectionCriterionForMutation(
      tx,
      ctx.tenantId,
      recordId,
      rowId,
    )
    if (!criterion) throw new Error('Equipment inspection item not found')
    const changed = await mutate(tx, record, criterion)
    if (changed) await markEquipmentInspectionInProgressIfDraft(tx, ctx, record)
    return changed
  })
}

async function withLockedRecordMutation(
  ctx: RequestContext,
  recordId: string,
  mutate: (
    tx: EquipmentInspectionTx,
    record: typeof equipmentInspectionRecords.$inferSelect,
  ) => Promise<boolean>,
): Promise<boolean> {
  if (!isUuid(recordId)) throw new Error('Equipment inspection not found')
  return ctx.db(async (tx) => {
    const record = await lockVisibleEquipmentInspectionForMutation(tx, ctx, recordId)
    const changed = await mutate(tx, record)
    if (changed) await markEquipmentInspectionInProgressIfDraft(tx, ctx, record)
    return changed
  })
}

/**
 * Create the record, criteria snapshot, and audit as one atomic unit, then
 * redirect to it. When it cannot start, the reason is returned rather than
 * thrown: production hides the message of an error thrown from a server
 * action, so the crew would see a generic React error instead of why.
 */
export async function startEquipmentInspection(
  formData: FormData,
): Promise<{ ok: false; error: string }> {
  const ctx = await requireRequestContext()
  assertCan(ctx, 'equipment.inspect')
  try {
    return await createEquipmentInspection(ctx, formData)
  } catch (error) {
    unstable_rethrow(error)
    return {
      ok: false,
      error:
        !pgError(error) && error instanceof Error
          ? error.message
          : 'Could not start the inspection. Try again.',
    }
  }
}

async function createEquipmentInspection(ctx: RequestContext, formData: FormData): Promise<never> {
  const typeId = String(formData.get('typeId') ?? '').trim()
  const targetMode = formData.get('targetMode') === 'rental' ? 'rental' : 'registered'
  const equipmentItemIdRaw = String(formData.get('equipmentItemId') ?? '').trim()
  const rentalName = String(formData.get('rentalName') ?? '').trim()
  const rentalSerial = String(formData.get('rentalSerial') ?? '').trim()
  const rentalProvider = String(formData.get('rentalProvider') ?? '').trim()
  const siteOrgUnitIdRaw = String(formData.get('siteOrgUnitId') ?? '').trim()
  if (!isUuid(typeId)) throw new Error('Inspection type is invalid')
  if (targetMode === 'registered' && !isUuid(equipmentItemIdRaw)) {
    throw new Error('Equipment item is invalid')
  }
  if (targetMode === 'rental' && !rentalName) throw new Error('Equipment name is required')
  if (rentalName.length > 200 || rentalSerial.length > 200 || rentalProvider.length > 200) {
    throw new Error('Rental equipment details are too long')
  }
  if (siteOrgUnitIdRaw && !isUuid(siteOrgUnitIdRaw)) throw new Error('Inspection site is invalid')

  const occurredAt = new Date()
  const row = await ctx.db(async (tx) => {
    const [type] = await tx
      .select()
      .from(equipmentInspectionTypes)
      .where(
        and(
          eq(equipmentInspectionTypes.tenantId, ctx.tenantId),
          eq(equipmentInspectionTypes.id, typeId),
          eq(equipmentInspectionTypes.isActive, true),
        ),
      )
      .limit(1)
      .for('share')
    if (!type) throw new Error('Active inspection type not found')
    if (targetMode === 'rental' && !isDailyOrPreUseInspection(type)) {
      throw new Error('Rented equipment can only have pre-use inspections')
    }

    const [item] =
      targetMode === 'registered'
        ? await tx
            .select()
            .from(equipmentItems)
            .where(
              and(
                eq(equipmentItems.tenantId, ctx.tenantId),
                eq(equipmentItems.id, equipmentItemIdRaw),
                eq(equipmentItems.isDraft, false),
                notInArray(equipmentItems.status, ['retired', 'lost']),
                isNull(equipmentItems.deletedAt),
              ),
            )
            .limit(1)
            .for('share')
        : []
    if (targetMode === 'registered' && !item) throw new Error('Equipment item not found')
    if (item) {
      const visible = await canSeeRecord(ctx, tx, {
        prefix: 'equipment',
        siteId: item.currentSiteOrgUnitId,
        personId: item.currentHolderPersonId,
      })
      if (!visible) throw new Error('Equipment item not found')
      // Rented gear is only ever checked before use — we do not own its
      // periodic certification programme, the rental company does.
      if (item.ownership === 'rented' && !isDailyOrPreUseInspection(type)) {
        throw new Error('Rented equipment can only have pre-use inspections')
      }
      // A registered unit inherits its inspection from what is set up ON the
      // unit: its pre-use checklist or one of its schedules. Anything else is
      // someone hand-picking a type that nobody scheduled.
      const offered = new Set<string>()
      if (item.preUseInspectionTypeId) offered.add(item.preUseInspectionTypeId)
      for (const row of await tx
        .select({ typeId: equipmentInspectionSchedules.inspectionTypeId })
        .from(equipmentInspectionSchedules)
        .where(
          and(
            eq(equipmentInspectionSchedules.tenantId, ctx.tenantId),
            eq(equipmentInspectionSchedules.equipmentItemId, item.id),
            eq(equipmentInspectionSchedules.isActive, true),
          ),
        )) {
        if (row.typeId) offered.add(row.typeId)
      }
      // A unit with nothing set up yet stays open, so the first inspection on
      // a freshly registered unit is still possible.
      if (offered.size > 0 && !offered.has(typeId)) {
        throw new Error('That inspection is not set up on this equipment item')
      }
      // What is set up on the unit is the decision of record, even when its
      // form is bound to another equipment type (the unit page flags that
      // mismatch to managers). Only a hand-picked type must fit the unit —
      // never block a crew from the checklist the unit hands them.
      if (!offered.has(typeId) && type.appliesToTypeId && item.typeId !== type.appliesToTypeId) {
        throw new Error('This inspection type does not apply to the selected equipment item')
      }
    }
    if (siteOrgUnitIdRaw) {
      const [site] = await tx
        .select({ id: orgUnits.id })
        .from(orgUnits)
        .where(
          and(
            eq(orgUnits.tenantId, ctx.tenantId),
            eq(orgUnits.id, siteOrgUnitIdRaw),
            isNull(orgUnits.deletedAt),
          ),
        )
        .limit(1)
      if (!site) throw new Error('Location was not found')
    }

    const isPreUse =
      type.isPreUse ||
      targetMode === 'rental' ||
      item?.ownership === 'rented' ||
      item?.preUseInspectionTypeId === type.id
    const reference = await nextEquipmentInspectionReferenceInTx(tx, ctx.tenantId, occurredAt)
    const [created] = await tx
      .insert(equipmentInspectionRecords)
      .values({
        tenantId: ctx.tenantId,
        reference,
        inspectionTypeId: typeId,
        equipmentItemId: item?.id ?? null,
        equipmentNameSnapshot: item?.name ?? rentalName,
        rentalProvider: targetMode === 'rental' ? rentalProvider || null : null,
        isRental: targetMode === 'rental',
        status: 'draft',
        occurredAt,
        intervalLabel: formatInterval(type.intervalValue, type.intervalUnit, {
          preUse: isPreUse,
        }),
        intervalValue: type.intervalValue,
        intervalUnit: type.intervalUnit,
        isPreUse,
        allowPassAll: type.allowPassAll,
        failsSpawnWorkOrders: targetMode === 'registered' && type.failsSpawnWorkOrders,
        siteOrgUnitId: siteOrgUnitIdRaw || item?.currentSiteOrgUnitId || null,
        inspectorTenantUserId: ctx.membership?.id ?? null,
        serial: (item?.serialNumber ?? rentalSerial) || null,
        foremanPersonIds: [],
      })
      .returning()
    if (!created) throw new Error('Failed to create equipment inspection')

    const materialised = await materialiseEquipmentCriteriaInTx(
      tx,
      ctx.tenantId,
      created.id,
      typeId,
      type.allowNA,
    )
    if (materialised === 0) {
      throw new Error('This inspection type has no checklist items')
    }
    await recordAuditInTransaction(tx, ctx, {
      entityType: 'equipment_inspection_record',
      entityId: created.id,
      action: 'create',
      summary: `Started ${created.reference} (${type.name}) on ${item?.name ?? rentalName} — ${materialised} criteria`,
      after: {
        reference: created.reference,
        inspectionTypeId: typeId,
        equipmentItemId: item?.id ?? null,
        isRental: targetMode === 'rental',
        equipmentNameSnapshot: item?.name ?? rentalName,
        occurredAt,
        criteriaCount: materialised,
      },
    })
    return created
  })

  revalidatePath('/equipment/inspections')
  // Start where you stood. Launched from a unit's own page, the inspection
  // opens in a flyout over that page rather than bouncing the crew to the
  // register and losing their place.
  const returnTo = sanitizeFrom(String(formData.get('returnTo') ?? '')) ?? '/equipment/inspections'
  if (returnTo !== '/equipment/inspections') revalidatePath(returnTo.split('?')[0] ?? returnTo)
  const [path, search] = returnTo.split('?')
  const params = new URLSearchParams(search ?? '')
  params.set('drawer', 'inspection')
  params.set('inspectionId', row.id)
  redirect(`${path}?${params.toString()}`)
}

// --- per-criterion photos ---------------------------------------------------
// Answers, findings, and record details are edited on the device and synced
// by the record saver (_record-edits.ts); photos need signal.

export async function addCriterionPhotos(formData: FormData) {
  const ctx = await requireRequestContext()
  assertCan(ctx, 'equipment.inspect')
  const recordId = String(formData.get('recordId') ?? '')
  const rowId = String(formData.get('rowId') ?? '')
  const ids = String(formData.get('attachmentIds') ?? '')
    .split(',')
    .map((id) => id.trim())
    .filter(Boolean)
  if (ids.length === 0) return

  const changed = await withLockedCriterionMutation(
    ctx,
    recordId,
    rowId,
    async (tx, _record, criterion) => {
      const validIds = await validateTenantImageAttachmentIdsInTx(tx, ctx.tenantId, ids)
      const previousIds = criterion.photoAttachmentIds ?? []
      const nextIds = [...new Set([...previousIds, ...validIds])]
      if (nextIds.length === previousIds.length) return false
      const [updated] = await tx
        .update(equipmentInspectionRecordCriteria)
        .set({
          photoAttachmentIds: nextIds,
          ...(criterion.kind === 'photo'
            ? {
                answeredAt: new Date(),
                answeredByTenantUserId: ctx.membership?.id ?? null,
              }
            : {}),
        })
        .where(
          and(
            eq(equipmentInspectionRecordCriteria.tenantId, ctx.tenantId),
            eq(equipmentInspectionRecordCriteria.recordId, recordId),
            eq(equipmentInspectionRecordCriteria.id, rowId),
          ),
        )
        .returning({ id: equipmentInspectionRecordCriteria.id })
      if (!updated) throw new Error('Inspection item changed before photos could be attached')
      const added = nextIds.length - previousIds.length
      await recordAuditInTransaction(tx, ctx, {
        entityType: 'equipment_inspection_record',
        entityId: recordId,
        action: 'update',
        summary: `Attached ${added} photo${added === 1 ? '' : 's'} to an inspection item`,
        before: { rowId, photoAttachmentIds: previousIds },
        after: { rowId, photoAttachmentIds: nextIds },
      })
      return true
    },
  )
  if (changed) revalidateRecord(recordId)
}

export async function updateCriterionPhoto(
  recordId: string,
  rowId: string,
  attachmentId: string,
  input: unknown,
): Promise<{ ok: boolean; error?: string }> {
  const ctx = await requireRequestContext()
  assertCan(ctx, 'equipment.inspect')
  if (!isUuid(attachmentId)) return { ok: false, error: 'Photo not found.' }
  const edits = parsePhotoEdits(input)
  const changed = await withLockedCriterionMutation(
    ctx,
    recordId,
    rowId,
    async (tx, _record, criterion) => {
      if (!(criterion.photoAttachmentIds ?? []).includes(attachmentId)) return false
      const [updated] = await tx
        .update(attachments)
        .set({ caption: edits.caption, annotations: edits.annotations })
        .where(
          and(
            eq(attachments.tenantId, ctx.tenantId),
            eq(attachments.id, attachmentId),
            eq(attachments.kind, 'image'),
          ),
        )
        .returning({ id: attachments.id })
      if (!updated) return false
      await recordAuditInTransaction(tx, ctx, {
        entityType: 'equipment_inspection_record',
        entityId: recordId,
        action: 'update',
        summary: 'Updated criterion photo caption and markup',
        metadata: { rowId, attachmentId, annotationCount: edits.annotations?.length ?? 0 },
      })
      return true
    },
  )
  if (!changed) return { ok: false, error: 'Photo not found.' }
  revalidateRecord(recordId)
  return { ok: true }
}

export async function removeCriterionPhoto(
  recordId: string,
  rowId: string,
  attachmentId: string,
): Promise<{ ok: boolean; error?: string }> {
  const ctx = await requireRequestContext()
  assertCan(ctx, 'equipment.inspect')
  if (!isUuid(attachmentId)) return { ok: false, error: 'Photo not found.' }
  const changed = await withLockedCriterionMutation(
    ctx,
    recordId,
    rowId,
    async (tx, _record, criterion) => {
      const previousIds = criterion.photoAttachmentIds ?? []
      if (!previousIds.includes(attachmentId)) return false
      const nextIds = previousIds.filter((id) => id !== attachmentId)
      const [updated] = await tx
        .update(equipmentInspectionRecordCriteria)
        .set({ photoAttachmentIds: nextIds })
        .where(
          and(
            eq(equipmentInspectionRecordCriteria.tenantId, ctx.tenantId),
            eq(equipmentInspectionRecordCriteria.recordId, recordId),
            eq(equipmentInspectionRecordCriteria.id, rowId),
          ),
        )
        .returning({ id: equipmentInspectionRecordCriteria.id })
      if (!updated) return false
      await recordAuditInTransaction(tx, ctx, {
        entityType: 'equipment_inspection_record',
        entityId: recordId,
        action: 'update',
        summary: 'Removed photo from an inspection item',
        before: { rowId, photoAttachmentIds: previousIds },
        after: { rowId, photoAttachmentIds: nextIds },
      })
      return true
    },
  )
  if (!changed) return { ok: false, error: 'Photo not found.' }
  revalidateRecord(recordId)
  return { ok: true }
}

export async function reorderCriterionPhotos(
  recordId: string,
  rowId: string,
  attachmentIds: string[],
): Promise<{ ok: boolean; error?: string }> {
  const ctx = await requireRequestContext()
  assertCan(ctx, 'equipment.inspect')
  if (
    attachmentIds.some((attachmentId) => !isUuid(attachmentId)) ||
    new Set(attachmentIds).size !== attachmentIds.length
  ) {
    return { ok: false, error: 'Photo order is invalid.' }
  }
  const changed = await withLockedCriterionMutation(
    ctx,
    recordId,
    rowId,
    async (tx, _record, criterion) => {
      const previousIds = criterion.photoAttachmentIds ?? []
      if (
        previousIds.length !== attachmentIds.length ||
        previousIds.some((attachmentId) => !attachmentIds.includes(attachmentId))
      ) {
        return false
      }
      if (previousIds.every((attachmentId, index) => attachmentId === attachmentIds[index])) {
        return true
      }
      const [updated] = await tx
        .update(equipmentInspectionRecordCriteria)
        .set({ photoAttachmentIds: attachmentIds })
        .where(
          and(
            eq(equipmentInspectionRecordCriteria.tenantId, ctx.tenantId),
            eq(equipmentInspectionRecordCriteria.recordId, recordId),
            eq(equipmentInspectionRecordCriteria.id, rowId),
          ),
        )
        .returning({ id: equipmentInspectionRecordCriteria.id })
      if (!updated) throw new Error('Inspection item changed before photos could be reordered')
      await recordAuditInTransaction(tx, ctx, {
        entityType: 'equipment_inspection_record',
        entityId: recordId,
        action: 'update',
        summary: 'Reordered inspection item photos',
        before: { rowId, photoAttachmentIds: previousIds },
        after: { rowId, photoAttachmentIds: attachmentIds },
      })
      return true
    },
  )
  if (!changed) return { ok: false, error: 'Photos changed before they could be reordered.' }
  revalidateRecord(recordId)
  return { ok: true }
}

export async function updateRecordPhoto(
  recordId: string,
  photoId: string,
  input: unknown,
): Promise<{ ok: boolean; error?: string }> {
  const ctx = await requireRequestContext()
  assertCan(ctx, 'equipment.inspect')
  if (!isUuid(photoId)) return { ok: false, error: 'Photo not found.' }
  const edits = parsePhotoEdits(input)
  const changed = await withLockedRecordMutation(ctx, recordId, async (tx) => {
    const [photo] = await tx
      .select({ attachmentId: equipmentInspectionRecordAttachments.attachmentId })
      .from(equipmentInspectionRecordAttachments)
      .where(
        and(
          eq(equipmentInspectionRecordAttachments.tenantId, ctx.tenantId),
          eq(equipmentInspectionRecordAttachments.recordId, recordId),
          eq(equipmentInspectionRecordAttachments.id, photoId),
          inArray(
            equipmentInspectionRecordAttachments.attachmentId,
            recordPhotoAttachmentIds(tx, ctx.tenantId),
          ),
        ),
      )
      .limit(1)
      .for('update')
    if (!photo) return false
    await tx
      .update(equipmentInspectionRecordAttachments)
      .set({ caption: edits.caption })
      .where(
        and(
          eq(equipmentInspectionRecordAttachments.tenantId, ctx.tenantId),
          eq(equipmentInspectionRecordAttachments.recordId, recordId),
          eq(equipmentInspectionRecordAttachments.id, photoId),
          inArray(
            equipmentInspectionRecordAttachments.attachmentId,
            recordPhotoAttachmentIds(tx, ctx.tenantId),
          ),
        ),
      )
    await tx
      .update(attachments)
      .set({ annotations: edits.annotations })
      .where(
        and(
          eq(attachments.tenantId, ctx.tenantId),
          eq(attachments.id, photo.attachmentId),
          eq(attachments.kind, 'image'),
        ),
      )
    await recordAuditInTransaction(tx, ctx, {
      entityType: 'equipment_inspection_record',
      entityId: recordId,
      action: 'update',
      summary: 'Updated photo caption and markup',
      metadata: { photoId, annotationCount: edits.annotations?.length ?? 0 },
    })
    return true
  })
  if (!changed) return { ok: false, error: 'Photo not found.' }
  revalidateRecord(recordId)
  return { ok: true }
}

export async function removeRecordPhoto(
  recordId: string,
  photoId: string,
): Promise<{ ok: boolean; error?: string }> {
  const ctx = await requireRequestContext()
  assertCan(ctx, 'equipment.inspect')
  if (!isUuid(photoId)) return { ok: false, error: 'Photo not found.' }
  const changed = await withLockedRecordMutation(ctx, recordId, async (tx) => {
    const removed = await tx
      .delete(equipmentInspectionRecordAttachments)
      .where(
        and(
          eq(equipmentInspectionRecordAttachments.tenantId, ctx.tenantId),
          eq(equipmentInspectionRecordAttachments.recordId, recordId),
          eq(equipmentInspectionRecordAttachments.id, photoId),
          inArray(
            equipmentInspectionRecordAttachments.attachmentId,
            recordPhotoAttachmentIds(tx, ctx.tenantId),
          ),
        ),
      )
      .returning({ id: equipmentInspectionRecordAttachments.id })
    if (!removed[0]) return false
    await recordAuditInTransaction(tx, ctx, {
      entityType: 'equipment_inspection_record',
      entityId: recordId,
      action: 'update',
      summary: 'Removed photo',
      metadata: { photoId },
    })
    return true
  })
  if (!changed) return { ok: false, error: 'Photo not found.' }
  revalidateRecord(recordId)
  return { ok: true }
}

export async function reorderRecordPhotos(
  recordId: string,
  photoIds: string[],
): Promise<{ ok: boolean; error?: string }> {
  const ctx = await requireRequestContext()
  assertCan(ctx, 'equipment.inspect')
  if (photoIds.some((photoId) => !isUuid(photoId)) || new Set(photoIds).size !== photoIds.length) {
    return { ok: false, error: 'Photo order is invalid.' }
  }
  const changed = await withLockedRecordMutation(ctx, recordId, async (tx) => {
    const current = await tx
      .select({ id: equipmentInspectionRecordAttachments.id })
      .from(equipmentInspectionRecordAttachments)
      .where(
        and(
          eq(equipmentInspectionRecordAttachments.tenantId, ctx.tenantId),
          eq(equipmentInspectionRecordAttachments.recordId, recordId),
          inArray(
            equipmentInspectionRecordAttachments.attachmentId,
            recordPhotoAttachmentIds(tx, ctx.tenantId),
          ),
        ),
      )
      .orderBy(
        asc(equipmentInspectionRecordAttachments.sortOrder),
        asc(equipmentInspectionRecordAttachments.createdAt),
        asc(equipmentInspectionRecordAttachments.id),
      )
      .for('update')
    const previousIds = current.map((photo) => photo.id)
    if (
      previousIds.length !== photoIds.length ||
      previousIds.some((photoId) => !photoIds.includes(photoId))
    ) {
      return false
    }
    if (previousIds.every((photoId, index) => photoId === photoIds[index])) return true
    for (const [sortOrder, photoId] of photoIds.entries()) {
      await tx
        .update(equipmentInspectionRecordAttachments)
        .set({ sortOrder })
        .where(
          and(
            eq(equipmentInspectionRecordAttachments.tenantId, ctx.tenantId),
            eq(equipmentInspectionRecordAttachments.recordId, recordId),
            eq(equipmentInspectionRecordAttachments.id, photoId),
          ),
        )
    }
    await recordAuditInTransaction(tx, ctx, {
      entityType: 'equipment_inspection_record',
      entityId: recordId,
      action: 'update',
      summary: 'Reordered photos',
      before: { photoIds: previousIds },
      after: { photoIds },
    })
    return true
  })
  if (!changed) return { ok: false, error: 'Photos changed before they could be reordered.' }
  revalidateRecord(recordId)
  return { ok: true }
}

export async function requestInspectionPdfUpload(input: Parameters<typeof requestUpload>[0]) {
  const ctx = await requireRequestContext()
  assertCanManageModule(ctx, 'equipment')
  assertCan(ctx, 'equipment.read.self')
  if (input?.contentType !== 'application/pdf' || input.kind !== 'document') {
    const translate = await getGeneratedValueTranslations()
    return { ok: false as const, error: translate('Choose a PDF file.') }
  }
  return requestUpload(input)
}

export async function finalizeInspectionPdfUpload(
  recordId: string,
  input: Parameters<typeof finalizeUpload>[0],
): ReturnType<typeof finalizeUpload> {
  const ctx = await requireRequestContext()
  assertCanManageModule(ctx, 'equipment')
  assertCan(ctx, 'equipment.read.self')
  if (!isUuid(recordId)) throw new Error('Equipment inspection not found')

  const uploaded = await finalizeUpload(input)
  if (!uploaded.ok) return uploaded

  const attached = await ctx.db(async (tx) => {
    await lockVisibleEquipmentInspectionForMutation(tx, ctx, recordId, { allowFinalized: true })
    const [pdf] = await tx
      .select({ id: attachments.id, filename: attachments.filename })
      .from(attachments)
      .where(
        and(
          eq(attachments.tenantId, ctx.tenantId),
          eq(attachments.id, uploaded.attachmentId),
          eq(attachments.uploadedBy, ctx.userId),
          eq(attachments.kind, 'document'),
          eq(attachments.contentType, 'application/pdf'),
        ),
      )
      .for('share')
      .limit(1)
    if (!pdf) return false

    const [existing] = await tx
      .select({ id: equipmentInspectionRecordAttachments.id })
      .from(equipmentInspectionRecordAttachments)
      .where(
        and(
          eq(equipmentInspectionRecordAttachments.tenantId, ctx.tenantId),
          eq(equipmentInspectionRecordAttachments.recordId, recordId),
          eq(equipmentInspectionRecordAttachments.attachmentId, pdf.id),
        ),
      )
      .limit(1)
    if (existing) return true

    await tx.insert(equipmentInspectionRecordAttachments).values({
      tenantId: ctx.tenantId,
      recordId,
      attachmentId: pdf.id,
    })
    await recordAuditInTransaction(tx, ctx, {
      entityType: 'equipment_inspection_record',
      entityId: recordId,
      action: 'update',
      summary: 'Attached PDF to inspection',
      metadata: { attachmentId: pdf.id, filename: pdf.filename },
    })
    return true
  })
  if (!attached) {
    const translate = await getGeneratedValueTranslations()
    return { ok: false, error: translate('Choose a PDF file.') }
  }
  revalidateRecord(recordId)
  return uploaded
}

export async function removeInspectionPdf(recordId: string, linkId: string) {
  const ctx = await requireRequestContext()
  assertCanManageModule(ctx, 'equipment')
  assertCan(ctx, 'equipment.read.self')
  if (!isUuid(recordId) || !isUuid(linkId)) throw new Error('Equipment inspection not found')

  await ctx.db(async (tx) => {
    await lockVisibleEquipmentInspectionForMutation(tx, ctx, recordId, { allowFinalized: true })
    const match = and(
      eq(equipmentInspectionRecordAttachments.tenantId, ctx.tenantId),
      eq(equipmentInspectionRecordAttachments.recordId, recordId),
      eq(equipmentInspectionRecordAttachments.id, linkId),
    )
    const [pdf] = await tx
      .select({ id: attachments.id, filename: attachments.filename })
      .from(equipmentInspectionRecordAttachments)
      .innerJoin(attachments, equipmentInspectionPdfAttachmentJoin())
      .where(match)
      .limit(1)
    if (!pdf) return

    await tx.delete(equipmentInspectionRecordAttachments).where(match)
    await recordAuditInTransaction(tx, ctx, {
      entityType: 'equipment_inspection_record',
      entityId: recordId,
      action: 'update',
      summary: 'Removed PDF from inspection',
      metadata: { attachmentId: pdf.id, filename: pdf.filename },
    })
  })
  revalidateRecord(recordId)
}

export async function passAllEquipmentInspection(formData: FormData) {
  const ctx = await requireRequestContext()
  assertCan(ctx, 'equipment.inspect')
  const recordId = String(formData.get('recordId') ?? '')
  if (!isUuid(recordId)) throw new Error('Equipment inspection not found')

  const flipped = await ctx.db(async (tx) => {
    const record = await lockVisibleEquipmentInspectionForMutation(tx, ctx, recordId)
    if (!record.allowPassAll) throw new Error('Pass all is not enabled for this inspection')

    const rows = await tx
      .select({ id: equipmentInspectionRecordCriteria.id })
      .from(equipmentInspectionRecordCriteria)
      .where(
        and(
          eq(equipmentInspectionRecordCriteria.tenantId, ctx.tenantId),
          eq(equipmentInspectionRecordCriteria.recordId, recordId),
          isNull(equipmentInspectionRecordCriteria.answer),
          inArray(equipmentInspectionRecordCriteria.kind, ['pass_fail', 'pass_fail_na']),
        ),
      )
    if (rows.length === 0) return 0
    const updated = await tx
      .update(equipmentInspectionRecordCriteria)
      .set({
        answer: 'pass',
        answeredAt: new Date(),
        answeredByTenantUserId: ctx.membership?.id ?? null,
      })
      .where(
        and(
          eq(equipmentInspectionRecordCriteria.tenantId, ctx.tenantId),
          eq(equipmentInspectionRecordCriteria.recordId, recordId),
          isNull(equipmentInspectionRecordCriteria.answer),
          inArray(equipmentInspectionRecordCriteria.kind, ['pass_fail', 'pass_fail_na']),
        ),
      )
      .returning({ id: equipmentInspectionRecordCriteria.id })
    if (updated.length !== rows.length) {
      throw new Error('Inspection items changed before they could all be marked pass')
    }
    await markEquipmentInspectionInProgressIfDraft(tx, ctx, record)
    await recordAuditInTransaction(tx, ctx, {
      entityType: 'equipment_inspection_record',
      entityId: recordId,
      action: 'update',
      summary: `Marked all as pass (${updated.length} item${updated.length === 1 ? '' : 's'})`,
      metadata: { flipped: updated.length },
    })
    return updated.length
  })
  if (flipped > 0) revalidateRecord(recordId)
}

// --- submit / reopen --------------------------------------------------------

export async function submitEquipmentInspection(formData: FormData) {
  const ctx = await requireRequestContext()
  assertCan(ctx, 'equipment.inspect')
  const recordId = String(formData.get('recordId') ?? '')
  if (!isUuid(recordId)) throw new Error('Equipment inspection not found')
  const outcome = await finaliseEquipmentInspection(ctx, recordId)
  if (!outcome.ok) {
    revalidateRecord(recordId)
    // Report the blocker on the page the inspector is actually looking at.
    const back = sanitizeFrom(String(formData.get('returnTo') ?? ''))
    const [path, search] = (back ?? `/equipment/inspections?inspectionId=${recordId}`).split('?')
    const params = new URLSearchParams(search ?? '')
    params.set('drawer', 'inspection')
    params.set('inspectionId', recordId)
    params.set('issue', outcome.error)
    redirect(`${path}?${params.toString()}`)
  }
  revalidateRecord(recordId)
}

export async function reopenEquipmentInspection(formData: FormData) {
  const ctx = await requireRequestContext()
  assertCan(ctx, 'equipment.inspect')
  const recordId = String(formData.get('recordId') ?? '')
  if (!isUuid(recordId)) throw new Error('Equipment inspection not found')

  const reopened = await ctx.db(async (tx) => {
    const record = await lockVisibleEquipmentInspectionForMutation(tx, ctx, recordId, {
      allowFinalized: true,
    })
    if (record.status !== 'submitted' && record.status !== 'closed') return false
    const [item] = record.equipmentItemId
      ? await tx
          .select({ typeId: equipmentItems.typeId })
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
    if (!item && !record.isRental) throw new Error('Equipment item not found')

    const [updated] = await tx
      .update(equipmentInspectionRecords)
      .set({
        status: 'in_progress',
        result: null,
        submittedAt: null,
        submittedByTenantUserId: null,
        closedAt: null,
        closedByTenantUserId: null,
        locked: false,
      })
      .where(
        and(
          eq(equipmentInspectionRecords.tenantId, ctx.tenantId),
          eq(equipmentInspectionRecords.id, recordId),
          inArray(equipmentInspectionRecords.status, ['submitted', 'closed']),
          isNull(equipmentInspectionRecords.deletedAt),
        ),
      )
      .returning({
        status: equipmentInspectionRecords.status,
        locked: equipmentInspectionRecords.locked,
      })
    if (!updated) throw new Error('Equipment inspection changed before it could be reopened')
    await reconcileEquipmentInspectionDatesInTx(tx, ctx.tenantId, record, 'remove')
    await recordAuditInTransaction(tx, ctx, {
      entityType: 'equipment_inspection_record',
      entityId: recordId,
      action: 'update',
      summary: 'Reopened for editing',
      before: {
        status: record.status,
        result: record.result,
        locked: record.locked,
        submittedAt: record.submittedAt,
        submittedByTenantUserId: record.submittedByTenantUserId,
        closedAt: record.closedAt,
        closedByTenantUserId: record.closedByTenantUserId,
      },
      after: { status: updated.status, result: null, locked: updated.locked },
    })
    return true
  })
  if (reopened) revalidateRecord(recordId)
}
