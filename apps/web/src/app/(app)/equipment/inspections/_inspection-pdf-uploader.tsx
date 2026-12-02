'use client'

import { useMemo } from 'react'
import { FileUploader } from '@beaconhs/ui'
import { useGeneratedValueTranslations } from '@/i18n/generated'
import { toast } from '@/lib/toast'
import { finalizeInspectionPdfUpload, requestInspectionPdfUpload } from './_actions'

export function InspectionPdfUploader({ recordId }: { recordId: string }) {
  const translate = useGeneratedValueTranslations()
  const finalize = useMemo(() => finalizeInspectionPdfUpload.bind(null, recordId), [recordId])
  return (
    <FileUploader
      kind="document"
      accept=".pdf,application/pdf"
      label={translate('Attach PDF')}
      compact
      requestUploadAction={requestInspectionPdfUpload}
      finalizeUploadAction={finalize}
      onUploaded={() => toast.success(translate('PDF attached.'))}
    />
  )
}
