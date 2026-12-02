import { randomUUID } from 'node:crypto'
import { eq } from 'drizzle-orm'
import { expect, it, vi } from 'vitest'
import { createClient, withTenant } from '@beaconhs/db'
import {
  domainEventOutbox,
  people,
  tenants,
  trainingAssessmentTypeQuestions,
  trainingAssessmentTypes,
  trainingAssessments,
  trainingCertificates,
  trainingCourses,
  trainingRecords,
  users,
} from '@beaconhs/db/schema'
import type { RequestContext } from '@beaconhs/tenant'
import {
  changeAssessmentLifecycle,
  startAssessmentAttempt,
  submitAssessmentAttempt,
} from './assessments'

vi.mock('server-only', () => ({}))
vi.mock('next/cache', () => ({ revalidatePath: vi.fn() }))
vi.mock('@/lib/auth', () => ({ requireRequestContext: async () => ctx }))

let ctx: RequestContext

it('keeps attempt lifecycle, credentials, and submission events consistent', async () => {
  const url = process.env.DATABASE_URL
  const adminUrl = process.env.SUPERADMIN_DATABASE_URL
  for (const value of [url, adminUrl]) {
    if (!value || !['localhost', '127.0.0.1', '::1', '[::1]'].includes(new URL(value).hostname)) {
      throw new Error('Assessment lifecycle tests require an isolated localhost database')
    }
  }
  const app = createClient({ url })
  const admin = createClient({ url: adminUrl })
  const tenantId = randomUUID()
  const userId = randomUUID()
  const personId = randomUUID()
  const courseId = randomUUID()
  const typeId = randomUUID()
  ctx = {
    tenantId,
    userId,
    personId,
    membership: null,
    isSuperAdmin: false,
    permissions: new Set(['training.record.create']),
    scopes: [],
    timezone: 'America/Toronto',
    locale: 'en',
    defaultLocale: 'en',
    enabledLocales: ['en'],
    localeOverride: null,
    db: (run) => withTenant(app.db, tenantId, run),
  }
  try {
    await admin.db.insert(tenants).values({ id: tenantId, slug: tenantId, name: 'Assessment test' })
    await admin.db
      .insert(users)
      .values({ id: userId, name: 'Candidate', email: userId + '@example.com' })
    await ctx.db(async (tx) => {
      await tx
        .insert(people)
        .values({ id: personId, tenantId, userId, firstName: 'Candidate', lastName: 'Verifier' })
      await tx.insert(trainingCourses).values({
        id: courseId,
        tenantId,
        code: 'TEST',
        name: 'Assessment evidence',
        deliveryType: 'self_paced',
      })
      await tx
        .insert(trainingAssessmentTypes)
        .values({ id: typeId, tenantId, name: 'Completion test', courseId, graded: false })
      await tx.insert(trainingAssessmentTypeQuestions).values({
        tenantId,
        typeId,
        prompt: 'Optional comment',
        kind: 'text',
        entityOrder: 1,
        mandatory: false,
      })
    })
    const readAttempt = async () =>
      (await ctx.db((tx) => tx.select().from(trainingAssessments)))[0]!
    const outbox = () => ctx.db((tx) => tx.select().from(domainEventOutbox))
    const form = new FormData()
    form.set('personId', personId)
    form.set('typeId', typeId)
    await expect(startAssessmentAttempt(form)).rejects.toThrow('NEXT_REDIRECT')
    const attempt = await readAttempt()
    expect(attempt.status).toBe('in_progress')
    expect(await outbox()).toHaveLength(0)
    expect(await submitAssessmentAttempt(attempt.id)).toEqual({ ok: true })
    const first = await readAttempt()
    expect(first.status).toBe('submitted')
    expect(first.trainingRecordId).toBeTruthy()
    expect(await outbox()).toEqual([
      expect.objectContaining({
        subjectId: attempt.id,
        payload: {
          web: expect.objectContaining({
            event: 'on_submit',
            expectedCompletedAt: first.completedAt!.toISOString(),
          }),
        },
      }),
    ])
    const firstRecord = first.trainingRecordId!
    await ctx.db((tx) =>
      tx
        .insert(trainingCertificates)
        .values({ tenantId, recordId: firstRecord, verifyToken: randomUUID() }),
    )

    const proctor = ctx
    ctx = { ...ctx, permissions: new Set(['training.read.self']) }
    await expect(changeAssessmentLifecycle(attempt.id, 'delete')).rejects.toThrow(
      'Only training staff',
    )
    ctx = proctor
    await changeAssessmentLifecycle(attempt.id, 'reopen')
    expect(await readAttempt()).toMatchObject({
      status: 'in_progress',
      passed: null,
      completedAt: null,
      trainingRecordId: null,
    })
    expect(await submitAssessmentAttempt(attempt.id)).toEqual({ ok: true })
    const second = await readAttempt()
    expect(second.trainingRecordId).not.toBe(firstRecord)
    expect(await outbox()).toHaveLength(2)
    await expect(changeAssessmentLifecycle(attempt.id, 'delete')).rejects.toThrow('NEXT_REDIRECT')
    expect(await readAttempt()).toMatchObject({ status: 'cancelled', deletedAt: expect.any(Date) })
    expect(await submitAssessmentAttempt(attempt.id)).toEqual({
      ok: false,
      error: 'Attempt not found',
    })
    await changeAssessmentLifecycle(attempt.id, 'restore')
    expect(await readAttempt()).toMatchObject({ status: 'cancelled', deletedAt: null })
    expect(await outbox()).toHaveLength(2)
    const records = await ctx.db((tx) => tx.select().from(trainingRecords))
    expect(records).toHaveLength(2)
    expect(records.every((record) => record.deletedAt instanceof Date)).toBe(true)
    const [cert] = await ctx.db((tx) => tx.select().from(trainingCertificates))
    expect(cert?.revokedAt).toBeInstanceOf(Date)
  } finally {
    await admin.db.delete(tenants).where(eq(tenants.id, tenantId))
    await admin.db.delete(users).where(eq(users.id, userId))
    await Promise.all([app.sql.end(), admin.sql.end()])
  }
})
