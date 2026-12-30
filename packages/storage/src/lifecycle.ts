import {
  GetBucketLifecycleConfigurationCommand,
  PutBucketLifecycleConfigurationCommand,
  type LifecycleRule,
  type S3Client,
} from '@aws-sdk/client-s3'
import { isMissingPolicyError, isNotImplementedError } from './errors'

const PENDING_RULE_ID = 'expire-unfinalized-uploads'
const TRANSIENT_RULE_ID = 'expire-transient-artifacts'
const STATE_TAG_KEY = 'beaconhs-state'

export type StorageObjectLifecycle = 'durable' | 'transient'

export function storageObjectTagging(
  lifecycle: StorageObjectLifecycle | undefined,
): string | undefined {
  return lifecycle === 'transient' ? `${STATE_TAG_KEY}=transient` : undefined
}

export function withManagedStorageLifecycleRules(
  existingRules: readonly LifecycleRule[],
): LifecycleRule[] {
  return [
    ...existingRules.filter((rule) => rule.ID !== PENDING_RULE_ID && rule.ID !== TRANSIENT_RULE_ID),
    {
      ID: PENDING_RULE_ID,
      Status: 'Enabled',
      Filter: { Tag: { Key: STATE_TAG_KEY, Value: 'pending' } },
      Expiration: { Days: 1 },
      AbortIncompleteMultipartUpload: { DaysAfterInitiation: 1 },
    },
    {
      ID: TRANSIENT_RULE_ID,
      Status: 'Enabled',
      Filter: { Tag: { Key: STATE_TAG_KEY, Value: 'transient' } },
      Expiration: { Days: 1 },
    },
  ]
}

/**
 * Install the managed expiry rules. Some S3 servers (Versity S3 Gateway, for
 * example) have no bucket lifecycle API. Their operator has to remove objects
 * tagged `beaconhs-state=pending|transient` and unfinished multipart uploads
 * after a day. Returns whether the server took the rules.
 */
export async function configureManagedExpiry(
  client: Pick<S3Client, 'send'>,
  bucket: string,
): Promise<boolean> {
  let existingRules: LifecycleRule[] = []
  try {
    const lifecycle = await client.send(
      new GetBucketLifecycleConfigurationCommand({ Bucket: bucket }),
    )
    existingRules = lifecycle.Rules ?? []
  } catch (error) {
    if (isNotImplementedError(error)) return false
    if (!isMissingPolicyError(error)) throw error
  }

  await client.send(
    new PutBucketLifecycleConfigurationCommand({
      Bucket: bucket,
      LifecycleConfiguration: { Rules: withManagedStorageLifecycleRules(existingRules) },
    }),
  )
  return true
}
