// Read-only course page for people who can browse courses but not manage them.
// Managers get the builder (_workspace.tsx) at the same URL. Lesson content is
// not loaded here: it is only served through the learner player.

import Link from 'next/link'
import { notFound } from 'next/navigation'
import { and, asc, eq, isNull } from 'drizzle-orm'
import { Badge, Button, Card, CardContent, CardHeader, CardTitle, DetailHeader } from '@beaconhs/ui'
import {
  people,
  trainingContentItems,
  trainingCourseModules,
  trainingCourses,
  trainingEnrollments,
  trainingLessons,
} from '@beaconhs/db/schema'
import type { RequestContext } from '@beaconhs/tenant'
import { GeneratedText, GeneratedValue } from '@/i18n/generated'
import { getGeneratedValueTranslations } from '@/i18n/generated.server'
import { DetailGrid } from '@/components/detail-grid'
import { DetailPageLayout } from '@/components/page-layout'
import { SanitizedRichContent } from '@/components/sanitized-rich-content'
import { lessonProseCss } from '../../_editor/prose'
import { deliveryLabel, deliveryMeta } from '../../_lib/delivery'
import { LESSON_KIND_META } from './_lib/lesson-kind'

export async function CourseOverview({ ctx, courseId }: { ctx: RequestContext; courseId: string }) {
  const tGeneratedValue = await getGeneratedValueTranslations()

  const data = await ctx.db(async (tx) => {
    const [course] = await tx
      .select({
        name: trainingCourses.name,
        code: trainingCourses.code,
        description: trainingCourses.description,
        courseType: trainingCourses.courseType,
        deliveryType: trainingCourses.deliveryType,
        durationMinutes: trainingCourses.durationMinutes,
        validForMonths: trainingCourses.validForMonths,
      })
      .from(trainingCourses)
      .where(and(eq(trainingCourses.id, courseId), isNull(trainingCourses.deletedAt)))
      .limit(1)
    if (!course) return null

    const modules = await tx
      .select({ id: trainingCourseModules.id, title: trainingCourseModules.title })
      .from(trainingCourseModules)
      .where(
        and(eq(trainingCourseModules.courseId, courseId), isNull(trainingCourseModules.deletedAt)),
      )
      .orderBy(asc(trainingCourseModules.sortOrder), asc(trainingCourseModules.createdAt))

    const lessons = await tx
      .select({
        id: trainingLessons.id,
        moduleId: trainingLessons.moduleId,
        title: trainingLessons.title,
        kind: trainingLessons.kind,
        itemKind: trainingContentItems.kind,
        isRequired: trainingLessons.isRequired,
        durationMinutes: trainingLessons.durationMinutes,
      })
      .from(trainingLessons)
      .leftJoin(trainingContentItems, eq(trainingContentItems.id, trainingLessons.contentItemId))
      .where(and(eq(trainingLessons.courseId, courseId), isNull(trainingLessons.deletedAt)))
      .orderBy(asc(trainingLessons.sortOrder), asc(trainingLessons.createdAt))

    const [person] = await tx
      .select({ id: people.id })
      .from(people)
      .where(and(eq(people.userId, ctx.userId), isNull(people.deletedAt)))
      .limit(1)
    const [enrollment] = person
      ? await tx
          .select({ status: trainingEnrollments.status })
          .from(trainingEnrollments)
          .where(
            and(
              eq(trainingEnrollments.courseId, courseId),
              eq(trainingEnrollments.personId, person.id),
              isNull(trainingEnrollments.deletedAt),
            ),
          )
          .limit(1)
      : []

    return { course, modules, lessons, linked: !!person, enrollment }
  })

  if (!data) notFound()
  const { course, modules, lessons, linked, enrollment } = data
  const delivery = deliveryMeta(course.deliveryType)
  const showContent = delivery.hasContent && modules.length > 0
  // Same rule as the learner catalogue: an empty self-paced course has nothing to start.
  const canOpen =
    linked && (!!enrollment || (delivery.selfLaunch && (!delivery.hasContent || showContent)))

  return (
    <DetailPageLayout
      header={
        <DetailHeader
          back={{ href: '/training/courses', label: 'Courses' }}
          title={tGeneratedValue(course.name)}
          subtitle={course.code}
          actions={
            canOpen ? (
              <Link href={`/training/learn/${courseId}`}>
                <Button>
                  {enrollment?.status === 'completed' ? (
                    <GeneratedText id="m_0e315ebf127b18" />
                  ) : enrollment ? (
                    <GeneratedText id="m_0f3baa7dcc6267" />
                  ) : (
                    <GeneratedText id="m_144de7fabb13dc" />
                  )}
                </Button>
              </Link>
            ) : delivery.selfLaunch ? undefined : (
              <span className="text-sm text-slate-500 dark:text-slate-400">
                {delivery.catalog === 'never' ? (
                  <GeneratedText id="m_1cea9679d2c1fb" />
                ) : (
                  <GeneratedText id="m_125b2b9e014797" />
                )}
              </span>
            )
          }
        />
      }
    >
      <style dangerouslySetInnerHTML={{ __html: lessonProseCss('.lesson-prose') }} />
      <div className="space-y-5">
        <DetailGrid
          rows={[
            { label: 'Delivery', value: deliveryLabel(course.deliveryType) },
            { label: 'Course type', value: course.courseType || '—' },
            {
              label: 'Validity',
              value: course.validForMonths ? (
                <GeneratedText id="m_1fa77753c09829" values={{ value0: course.validForMonths }} />
              ) : (
                <GeneratedText id="m_1bbc44c1ce26a7" />
              ),
            },
            {
              label: 'Duration',
              value: course.durationMinutes ? (
                <GeneratedText id="m_190be45ec6aa0b" values={{ value0: course.durationMinutes }} />
              ) : (
                '—'
              ),
            },
          ]}
        />

        {course.description ? (
          <Card>
            <CardHeader>
              <CardTitle>
                <GeneratedText id="m_14d923495cf14c" />
              </CardTitle>
            </CardHeader>
            <CardContent>
              <SanitizedRichContent html={course.description} className="lesson-prose" />
            </CardContent>
          </Card>
        ) : null}

        {showContent ? (
          <Card>
            <CardHeader>
              <CardTitle>
                <GeneratedText id="m_1059e76b02489d" />
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-5">
              {modules.map((module) => (
                <section key={module.id}>
                  <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    <GeneratedValue value={module.title} />
                  </h3>
                  <ul className="mt-2 divide-y divide-slate-100 dark:divide-slate-800">
                    {lessons
                      .filter((lesson) => lesson.moduleId === module.id)
                      .map((lesson) => {
                        const kind = LESSON_KIND_META[lesson.itemKind ?? lesson.kind]
                        return (
                          <li key={lesson.id} className="flex items-center gap-3 py-2 text-sm">
                            <span className="text-slate-400 dark:text-slate-500">{kind.icon}</span>
                            <span className="min-w-0 flex-1 text-slate-700 dark:text-slate-300">
                              <GeneratedValue value={lesson.title} />
                            </span>
                            {lesson.isRequired ? null : (
                              <Badge variant="outline">
                                <GeneratedText id="m_0cadbe8ae1ae4e" />
                              </Badge>
                            )}
                            <span className="shrink-0 text-xs text-slate-500 dark:text-slate-400">
                              <GeneratedValue value={kind.label} />
                              {lesson.durationMinutes ? (
                                <>
                                  {' · '}
                                  <GeneratedText
                                    id="m_190be45ec6aa0b"
                                    values={{ value0: lesson.durationMinutes }}
                                  />
                                </>
                              ) : null}
                            </span>
                          </li>
                        )
                      })}
                  </ul>
                </section>
              ))}
            </CardContent>
          </Card>
        ) : null}
      </div>
    </DetailPageLayout>
  )
}
