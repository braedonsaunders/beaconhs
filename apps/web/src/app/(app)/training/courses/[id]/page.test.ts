import { beforeEach, expect, it, vi } from 'vitest'
import type { RequestContext } from '@beaconhs/tenant'

vi.mock('@/lib/auth', () => ({ requireRequestContext: vi.fn() }))
vi.mock('./_course-overview', () => ({ CourseOverview: () => null }))
vi.mock('./_workspace', () => ({ CourseWorkspace: () => null }))
vi.mock('./_lib/presentation', () => ({ loadCoursePresentation: vi.fn() }))
vi.mock('@/i18n/generated.server', () => ({ getGeneratedTranslations: vi.fn() }))

import { requireRequestContext } from '@/lib/auth'
import { CourseOverview } from './_course-overview'
import CoursePage from './page'

const id = '11111111-1111-4111-8111-111111111111'
const db = vi.fn(async () => null)

function signInWith(permissions: string[]) {
  vi.mocked(requireRequestContext).mockResolvedValue({
    isSuperAdmin: false,
    permissions: new Set(permissions),
    db,
  } as unknown as RequestContext)
}

const open = () =>
  CoursePage({ params: Promise.resolve({ id }), searchParams: Promise.resolve({}) })

beforeEach(() => db.mockClear())

it('shows people without course management the read-only course, not a redirect', async () => {
  signInWith(['training.read.all'])
  const element = await open()
  expect(element.type).toBe(CourseOverview)
  expect(element.props.courseId).toBe(id)
  expect(db).not.toHaveBeenCalled()
})

it('loads the builder for course managers', async () => {
  signInWith(['training.course.manage'])
  // The builder query finds no course, so the page ends in Next's not-found.
  await expect(open()).rejects.toThrow('NEXT_HTTP_ERROR_FALLBACK;404')
  expect(db).toHaveBeenCalledOnce()
})
