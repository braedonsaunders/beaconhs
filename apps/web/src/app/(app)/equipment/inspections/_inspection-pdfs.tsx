import { and, asc, count, desc, eq, ilike } from 'drizzle-orm'
import { FileText } from 'lucide-react'
import { attachments, equipmentInspectionRecordAttachments } from '@beaconhs/db/schema'
import type { RequestContext } from '@beaconhs/tenant'
import { ConfirmButton } from '@/components/confirm-button'
import { DownloadLink } from '@/components/download-link'
import { Pagination } from '@/components/pagination'
import { SearchInput } from '@/components/search-input'
import { GeneratedValue } from '@/i18n/generated'
import { getGeneratedValueTranslations } from '@/i18n/generated.server'
import { parseListParams } from '@/lib/list-params'
import { removeInspectionPdf } from './_actions'
import { InspectionPdfUploader } from './_inspection-pdf-uploader'
import { equipmentInspectionPdfAttachmentJoin } from './_lib'

export async function InspectionPdfs({
  ctx,
  recordId,
  canEdit,
  basePath,
  sp,
}: {
  ctx: RequestContext
  recordId: string
  canEdit: boolean
  basePath: string
  sp: Record<string, string | string[] | undefined>
}) {
  const translate = await getGeneratedValueTranslations()
  const { q, page, perPage } = parseListParams(
    { q: sp.inspectionPdfSearch, page: sp.inspectionPdfPage },
    { perPage: 10, sort: 'added', allowedSorts: ['added'] },
  )
  const [rows, [total]] = await ctx.db((tx) => {
    const where = and(
      eq(equipmentInspectionRecordAttachments.tenantId, ctx.tenantId),
      eq(equipmentInspectionRecordAttachments.recordId, recordId),
      q ? ilike(attachments.filename, `%${q}%`) : undefined,
    )
    return Promise.all([
      tx
        .select({
          id: equipmentInspectionRecordAttachments.id,
          filename: attachments.filename,
        })
        .from(equipmentInspectionRecordAttachments)
        .innerJoin(attachments, equipmentInspectionPdfAttachmentJoin())
        .where(where)
        .orderBy(
          desc(equipmentInspectionRecordAttachments.createdAt),
          asc(equipmentInspectionRecordAttachments.id),
        )
        .limit(perPage)
        .offset((page - 1) * perPage),
      tx
        .select({ count: count() })
        .from(equipmentInspectionRecordAttachments)
        .innerJoin(attachments, equipmentInspectionPdfAttachmentJoin())
        .where(where),
    ])
  })
  const totalCount = total?.count ?? 0
  if (!canEdit && totalCount === 0 && !q) return null

  return (
    <section className="space-y-3 rounded-lg border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
      <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
        <GeneratedValue value="PDF attachments" />
      </h2>
      <GeneratedValue value={canEdit ? <InspectionPdfUploader recordId={recordId} /> : null} />
      <GeneratedValue
        value={
          totalCount > 0 || q ? (
            <>
              <SearchInput
                placeholder={translate('Search files…')}
                paramKey="inspectionPdfSearch"
                pageParamKey="inspectionPdfPage"
              />
              <ul className="divide-y divide-slate-200 dark:divide-slate-800">
                {rows.map((pdf) => (
                  <li key={pdf.id} className="flex items-center justify-between gap-3 py-2">
                    <DownloadLink
                      href={`/equipment/inspections/${recordId}/attachments/${pdf.id}`}
                      target="_blank"
                      rel="noreferrer"
                      className="flex min-w-0 items-center gap-2 text-sm text-teal-700 hover:underline dark:text-teal-300"
                    >
                      <FileText size={16} className="shrink-0" aria-hidden />
                      <span className="break-all">
                        <GeneratedValue value={pdf.filename} />
                      </span>
                    </DownloadLink>
                    <GeneratedValue
                      value={
                        canEdit ? (
                          <form action={removeInspectionPdf.bind(null, recordId, pdf.id)}>
                            <ConfirmButton
                              size="sm"
                              message={translate('Remove this PDF from the inspection?')}
                            >
                              <GeneratedValue value="Remove PDF" />
                            </ConfirmButton>
                          </form>
                        ) : null
                      }
                    />
                  </li>
                ))}
              </ul>
              <Pagination
                basePath={basePath}
                currentParams={sp}
                pageParamKey="inspectionPdfPage"
                page={page}
                perPage={perPage}
                total={totalCount}
              />
            </>
          ) : null
        }
      />
    </section>
  )
}
