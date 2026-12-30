function storageErrorCode(error: unknown): string | undefined {
  const value = error as { name?: string; code?: string; Code?: string }
  return value.name ?? value.code ?? value.Code
}

function storageErrorStatus(error: unknown): number | undefined {
  return (error as { $metadata?: { httpStatusCode?: number } }).$metadata?.httpStatusCode
}

export function isMissingBucketError(error: unknown): boolean {
  const code = storageErrorCode(error)
  return storageErrorStatus(error) === 404 || code === 'NotFound' || code === 'NoSuchBucket'
}

export function isMissingPolicyError(error: unknown): boolean {
  const code = storageErrorCode(error)
  return (
    storageErrorStatus(error) === 404 ||
    code === 'NoSuchBucketPolicy' ||
    code === 'NoSuchLifecycleConfiguration' ||
    code === 'NoSuchPolicy' ||
    code === 'NotFound'
  )
}

export function isNotImplementedError(error: unknown): boolean {
  return storageErrorStatus(error) === 501 || storageErrorCode(error) === 'NotImplemented'
}
