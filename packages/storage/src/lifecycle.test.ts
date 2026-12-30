import { describe, expect, it } from 'vitest'
import type { LifecycleRule, S3Client } from '@aws-sdk/client-s3'
import {
  configureManagedExpiry,
  storageObjectTagging,
  withManagedStorageLifecycleRules,
} from './lifecycle'

describe('storage lifecycle policy', () => {
  it('preserves operator rules and idempotently replaces BeaconHS-managed rules', () => {
    const existing: LifecycleRule[] = [
      { ID: 'operator-archive', Status: 'Enabled', Expiration: { Days: 365 } },
      { ID: 'expire-unfinalized-uploads', Status: 'Disabled', Expiration: { Days: 7 } },
      { ID: 'expire-transient-artifacts', Status: 'Disabled', Expiration: { Days: 7 } },
    ]

    const rules = withManagedStorageLifecycleRules(existing)
    expect(rules.map((rule) => rule.ID)).toEqual([
      'operator-archive',
      'expire-unfinalized-uploads',
      'expire-transient-artifacts',
    ])
    expect(rules[1]).toMatchObject({
      Status: 'Enabled',
      Filter: { Tag: { Key: 'beaconhs-state', Value: 'pending' } },
      Expiration: { Days: 1 },
    })
    expect(rules[2]).toMatchObject({
      Status: 'Enabled',
      Filter: { Tag: { Key: 'beaconhs-state', Value: 'transient' } },
      Expiration: { Days: 1 },
    })
  })

  it('tags only explicitly transient objects and leaves durable objects untagged', () => {
    expect(storageObjectTagging('transient')).toBe('beaconhs-state=transient')
    expect(storageObjectTagging('durable')).toBeUndefined()
    expect(storageObjectTagging(undefined)).toBeUndefined()
  })
})

describe('managed expiry setup', () => {
  function clientAnswering(answer: (command: string) => unknown) {
    const commands: string[] = []
    const send = async (command: object) => {
      commands.push(command.constructor.name)
      const result = answer(command.constructor.name)
      if (result instanceof Error) throw result
      return result
    }
    return { client: { send } as unknown as Pick<S3Client, 'send'>, commands }
  }
  const failure = (name: string, httpStatusCode: number) =>
    Object.assign(new Error(name), { name, $metadata: { httpStatusCode } })

  it('installs the rules when the bucket has none yet', async () => {
    const { client, commands } = clientAnswering((command) =>
      command.startsWith('Get') ? failure('NoSuchLifecycleConfiguration', 404) : {},
    )
    await expect(configureManagedExpiry(client, 'files')).resolves.toBe(true)
    expect(commands).toEqual([
      'GetBucketLifecycleConfigurationCommand',
      'PutBucketLifecycleConfigurationCommand',
    ])
  })

  it('leaves expiry to the storage server when it has no lifecycle API', async () => {
    const { client, commands } = clientAnswering(() => failure('NotImplemented', 501))
    await expect(configureManagedExpiry(client, 'files')).resolves.toBe(false)
    expect(commands).toEqual(['GetBucketLifecycleConfigurationCommand'])
  })

  it('still fails when the server refuses the rules', async () => {
    const { client } = clientAnswering((command) =>
      command.startsWith('Get') ? { Rules: [] } : failure('AccessDenied', 403),
    )
    await expect(configureManagedExpiry(client, 'files')).rejects.toThrow('AccessDenied')
  })
})
