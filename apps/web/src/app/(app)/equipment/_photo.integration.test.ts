import { randomUUID } from 'node:crypto'
import { afterAll, beforeAll, expect, it, vi } from 'vitest'
vi.mock('server-only', () => ({}))
vi.mock('next/cache', () => ({ revalidatePath: vi.fn() }))
vi.mock('@/lib/auth', () => ({
  getRequestContext: async () => ctx,
  requireRequestContext: async () => ctx,
  requireExportContext: async () => ctx,
}))
vi.mock('@/i18n/generated.server', () => ({
  getGeneratedValueTranslations: async () => (value: string) => value,
}))
const uploads = vi.hoisted(() => ({ finalizeUpload: vi.fn(), requestUpload: vi.fn() }))
vi.mock('@/lib/uploads', () => uploads)
vi.mock('@beaconhs/storage', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@beaconhs/storage')>()),
  presignGet: vi.fn(async () => 'https://files.example.com/certificate.pdf'),
}))
import { and, eq } from 'drizzle-orm'
import { createClient, withTenant } from '@beaconhs/db'
import {
  attachments,
  auditLog,
  equipmentInspectionRecordAttachments,
  equipmentInspectionRecords,
  equipmentItems,
  storageObjectDeletionOutbox,
  tenants,
  users,
} from '@beaconhs/db/schema'
import { newTenantObjectKey } from '@beaconhs/storage'
import type { RequestContext } from '@beaconhs/tenant'
import { setEquipmentPhoto } from './_actions'
import { GET as openInspectionPdf } from './inspections/[id]/attachments/[linkId]/route'
import {
  finalizeInspectionPdfUpload,
  removeInspectionPdf,
  removeRecordPhoto,
  reorderRecordPhotos,
  requestInspectionPdfUpload,
} from './inspections/_actions'

const url = process.env.DATABASE_URL,
  adminUrl = process.env.SUPERADMIN_DATABASE_URL
for (const value of [url, adminUrl])
  if (!value || !['127.0.0.1', 'localhost', '::1', '[::1]'].includes(new URL(value).hostname))
    throw new Error('Equipment photo tests require an isolated localhost database')
const app = createClient({ url, max: 2 }),
  admin = createClient({ url: adminUrl, max: 1 })
const tenantId = randomUUID(),
  otherId = randomUUID(),
  userId = randomUUID(),
  itemId = randomUUID(),
  photoId = randomUUID(),
  documentId = randomUUID(),
  foreignPhotoId = randomUUID(),
  recordId = randomUUID(),
  recordPhotoId = randomUUID()
const manager: RequestContext = {
  tenantId,
  userId,
  membership: null,
  personId: null,
  isSuperAdmin: false,
  permissions: new Set(['equipment.manage', 'equipment.read.all']),
  scopes: [],
  timezone: 'America/Toronto',
  locale: 'en',
  defaultLocale: 'en',
  enabledLocales: ['en'],
  localeOverride: null,
  db: (run) => withTenant(app.db, tenantId, run),
}
let ctx: RequestContext = manager

const attachment = (id: string, tenant: string, kind: 'image' | 'document') => ({
  id,
  tenantId: tenant,
  kind,
  r2Key: newTenantObjectKey({ tenantId: tenant, scope: 'equipment/photos', filename: 'unit.jpg' }),
  contentType: kind === 'image' ? 'image/jpeg' : 'application/pdf',
  sizeBytes: 1024,
  filename: kind === 'image' ? 'unit.jpg' : 'manual.pdf',
  uploadedBy: userId,
})

beforeAll(async () => {
  await admin.db.insert(tenants).values([
    { id: tenantId, slug: tenantId, name: 'Equipment photo tests' },
    { id: otherId, slug: otherId, name: 'Other tenant' },
  ])
  await admin.db
    .insert(users)
    .values({ id: userId, email: `${userId}@example.com`, name: 'Photo tester' })
  await admin.db
    .insert(attachments)
    .values([
      attachment(photoId, tenantId, 'image'),
      attachment(documentId, tenantId, 'document'),
      attachment(foreignPhotoId, otherId, 'image'),
    ])
  await manager.db(async (tx) => {
    await tx.insert(equipmentItems).values({
      id: itemId,
      tenantId,
      name: 'Telehandler',
      assetTag: 'TH-1',
      qrToken: randomUUID(),
    })
    await tx.insert(equipmentInspectionRecords).values({
      id: recordId,
      tenantId,
      reference: 'EQI-PDF',
      equipmentItemId: itemId,
      status: 'submitted',
      result: 'pass',
      locked: true,
      occurredAt: new Date('2026-03-12T14:00:00Z'),
      submittedAt: new Date('2026-03-12T15:00:00Z'),
    })
    await tx.insert(equipmentInspectionRecordAttachments).values({
      id: recordPhotoId,
      tenantId,
      recordId,
      attachmentId: photoId,
    })
  })
})

afterAll(async () => {
  // Production blocks tenant deletion until storage cleanup drains; these
  // fixtures never reached an object store, so drain only their intents.
  for (const tenant of [tenantId, otherId])
    await withTenant(app.db, tenant, async (tx) => {
      await tx.delete(equipmentInspectionRecords)
      await tx.delete(equipmentItems)
      await tx.delete(attachments)
      await tx.delete(storageObjectDeletionOutbox)
    })
  await admin.db.delete(tenants).where(eq(tenants.id, tenantId))
  await admin.db.delete(tenants).where(eq(tenants.id, otherId))
  await admin.db.delete(users).where(eq(users.id, userId))
  await app.sql.end()
  await admin.sql.end()
})

const photoOf = async () =>
  (
    await manager.db((tx) =>
      tx
        .select({ photo: equipmentItems.photoAttachmentId })
        .from(equipmentItems)
        .where(eq(equipmentItems.id, itemId)),
    )
  )[0]?.photo

it('sets, refuses non-images and foreign files, removes, and audits a unit photo', async () => {
  await setEquipmentPhoto(itemId, photoId)
  expect(await photoOf()).toBe(photoId)

  await expect(setEquipmentPhoto(itemId, documentId)).rejects.toThrow()
  await expect(setEquipmentPhoto(itemId, foreignPhotoId)).rejects.toThrow()
  expect(await photoOf()).toBe(photoId)

  await setEquipmentPhoto(itemId, null)
  expect(await photoOf()).toBeNull()

  const audit = await manager.db((tx) =>
    tx
      .select({ summary: auditLog.summary })
      .from(auditLog)
      .where(and(eq(auditLog.entityType, 'equipment'), eq(auditLog.entityId, itemId))),
  )
  expect(audit.map((row) => row.summary).sort()).toEqual(['Changed photo', 'Removed photo'])
})

it('requires the equipment manage permission', async () => {
  ctx = { ...manager, permissions: new Set(['equipment.read.all']) }
  try {
    await expect(setEquipmentPhoto(itemId, photoId)).rejects.toThrow()
    expect(await photoOf()).toBeNull()
  } finally {
    ctx = manager
  }
})

it('attaches PDF evidence to a submitted inspection and scopes reads, retries, and removal', async () => {
  const input = { uploadId: randomUUID() }
  const links = () =>
    manager.db((tx) =>
      tx
        .select()
        .from(equipmentInspectionRecordAttachments)
        .where(eq(equipmentInspectionRecordAttachments.recordId, recordId)),
    )
  const open = (linkId: string) =>
    openInspectionPdf(new Request('http://localhost'), {
      params: Promise.resolve({ id: recordId, linkId }),
    })

  await expect(
    requestInspectionPdfUpload({
      kind: 'document',
      contentType: 'text/plain',
      filename: 'certificate.txt',
      sizeBytes: 100,
    }),
  ).resolves.toMatchObject({ ok: false })
  expect(uploads.requestUpload).not.toHaveBeenCalled()
  uploads.finalizeUpload.mockResolvedValue({ ok: true, attachmentId: photoId })
  expect(await finalizeInspectionPdfUpload(recordId, input)).toMatchObject({ ok: false })
  uploads.finalizeUpload.mockResolvedValue({ ok: true, attachmentId: foreignPhotoId })
  expect(await finalizeInspectionPdfUpload(recordId, input)).toMatchObject({ ok: false })

  uploads.finalizeUpload.mockResolvedValue({ ok: true, attachmentId: documentId })
  expect(await finalizeInspectionPdfUpload(recordId, input)).toMatchObject({ ok: true })
  expect(await finalizeInspectionPdfUpload(recordId, input)).toMatchObject({ ok: true })
  const pdfs = (await links()).filter((row) => row.attachmentId === documentId)
  expect(pdfs).toHaveLength(1)
  const linkId = pdfs[0]!.id
  expect((await open(linkId)).status).toBe(307)
  expect((await open(recordPhotoId)).status).toBe(404)

  try {
    ctx = { ...manager, permissions: new Set(['equipment.read.self']) }
    expect((await open(linkId)).status).toBe(404)
    ctx = { ...manager, permissions: new Set(['equipment.read.all']) }
    expect((await open(linkId)).status).toBe(307)
    await expect(finalizeInspectionPdfUpload(recordId, input)).rejects.toThrow()
    await expect(removeInspectionPdf(recordId, linkId)).rejects.toThrow()
    ctx = {
      ...manager,
      tenantId: otherId,
      db: (run) => withTenant(app.db, otherId, run),
    }
    expect((await open(linkId)).status).toBe(404)
  } finally {
    ctx = manager
  }

  const [record] = await manager.db((tx) =>
    tx.select().from(equipmentInspectionRecords).where(eq(equipmentInspectionRecords.id, recordId)),
  )
  expect(record).toMatchObject({
    status: 'submitted',
    result: 'pass',
    locked: true,
    occurredAt: new Date('2026-03-12T14:00:00Z'),
    submittedAt: new Date('2026-03-12T15:00:00Z'),
  })

  // Allow the photo actions to run and check they still see only image links.
  await manager.db((tx) =>
    tx
      .update(equipmentInspectionRecords)
      .set({ status: 'in_progress', locked: false })
      .where(eq(equipmentInspectionRecords.id, recordId)),
  )
  try {
    ctx = { ...manager, permissions: new Set(['equipment.read.all', 'equipment.inspect']) }
    expect(await reorderRecordPhotos(recordId, [recordPhotoId])).toMatchObject({ ok: true })
    expect(await removeRecordPhoto(recordId, linkId)).toMatchObject({ ok: false })
  } finally {
    ctx = manager
  }
  await removeInspectionPdf(recordId, recordPhotoId)
  await removeInspectionPdf(recordId, linkId)
  expect((await open(linkId)).status).toBe(404)
  expect((await links()).map((row) => row.id)).toEqual([recordPhotoId])
  const actions = await manager.db((tx) =>
    tx.select({ summary: auditLog.summary }).from(auditLog).where(eq(auditLog.entityId, recordId)),
  )
  expect(actions.filter((row) => row.summary === 'Attached PDF to inspection')).toHaveLength(1)
  expect(actions.filter((row) => row.summary === 'Removed PDF from inspection')).toHaveLength(1)
})
