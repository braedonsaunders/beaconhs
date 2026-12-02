import { and, eq, isNull } from 'drizzle-orm'
import { NextResponse } from 'next/server'
import {
  attachments,
  equipmentInspectionRecordAttachments,
  equipmentInspectionRecords,
  equipmentItems,
} from '@beaconhs/db/schema'
import { presignGet } from '@beaconhs/storage'
import { can } from '@beaconhs/tenant'
import { recordAudit } from '@/lib/audit'
import { getRequestContext } from '@/lib/auth'
import { isUuid } from '@/lib/list-params'
import { canManageModule } from '@/lib/module-admin/guard'
import { isRouterPrefetch } from '@/lib/router-prefetch'
import { canSeeEquipmentInspection, equipmentInspectionPdfAttachmentJoin } from '../../../_lib'

export const dynamic = 'force-dynamic'

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string; linkId: string }> },
): Promise<Response> {
  if (isRouterPrefetch(request)) return new Response(null, { status: 204 })

  const { id, linkId } = await params
  if (!isUuid(id) || !isUuid(linkId)) return new Response('Not found', { status: 404 })

  const ctx = await getRequestContext()
  if (!ctx) return new Response('Unauthorized', { status: 401 })
  if (!can(ctx, 'equipment.read.self')) return new Response('Not found', { status: 404 })

  const attachment = await ctx.db(async (tx) => {
    const [row] = await tx
      .select({ pdf: attachments, record: equipmentInspectionRecords, item: equipmentItems })
      .from(equipmentInspectionRecordAttachments)
      .innerJoin(attachments, equipmentInspectionPdfAttachmentJoin())
      .innerJoin(
        equipmentInspectionRecords,
        and(
          eq(equipmentInspectionRecords.tenantId, equipmentInspectionRecordAttachments.tenantId),
          eq(equipmentInspectionRecords.id, equipmentInspectionRecordAttachments.recordId),
        ),
      )
      .leftJoin(
        equipmentItems,
        and(
          eq(equipmentItems.tenantId, equipmentInspectionRecords.tenantId),
          eq(equipmentItems.id, equipmentInspectionRecords.equipmentItemId),
        ),
      )
      .where(
        and(
          eq(equipmentInspectionRecordAttachments.tenantId, ctx.tenantId),
          eq(equipmentInspectionRecordAttachments.recordId, id),
          eq(equipmentInspectionRecordAttachments.id, linkId),
          canManageModule(ctx, 'equipment')
            ? undefined
            : isNull(equipmentInspectionRecords.deletedAt),
        ),
      )
      .limit(1)
    if (!row || !(await canSeeEquipmentInspection(ctx, tx, row.record, row.item))) return null
    return row.pdf
  })
  if (!attachment) return new Response('Not found', { status: 404 })

  const url = await presignGet({ key: attachment.r2Key, expiresInSeconds: 60 })
  await recordAudit(ctx, {
    entityType: 'equipment_inspection_record',
    entityId: id,
    action: 'export',
    summary: 'Opened inspection attachment',
    metadata: { attachmentId: attachment.id, filename: attachment.filename },
  })
  const response = NextResponse.redirect(url, 307)
  response.headers.set('Cache-Control', 'private, no-store')
  response.headers.set('Referrer-Policy', 'no-referrer')
  return response
}
