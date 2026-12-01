import { randomUUID } from 'node:crypto'
import { eq } from 'drizzle-orm'
import { expect, it } from 'vitest'
import { createClient, withTenant } from '@beaconhs/db'
import {
  equipmentInspectionSchedules,
  equipmentInspectionTypes,
  equipmentItems,
  tenants,
} from '@beaconhs/db/schema'
import { BEACON_REPORT_SEEDS } from '@beaconhs/db/seed/report-definitions'
import { BEACON_REPORT_CATALOG } from '@beaconhs/reports/entities'
import { runBeaconReport } from '@beaconhs/reports/server'

it('reports the earliest due active scheduled inspection per in-service unit', async () => {
  const url = process.env.DATABASE_URL
  const adminUrl = process.env.SUPERADMIN_DATABASE_URL
  for (const value of [url, adminUrl]) {
    if (!value || !['localhost', '127.0.0.1', '::1', '[::1]'].includes(new URL(value).hostname)) {
      throw new Error('Equipment inspection report tests require an isolated localhost database')
    }
  }
  const app = createClient({ url })
  const admin = createClient({ url: adminUrl })
  const tenantId = randomUUID()
  try {
    await admin.db
      .insert(tenants)
      .values({ id: tenantId, slug: tenantId, name: 'Inspection report' })
    await withTenant(app.db, tenantId, async (tx) => {
      const [preUse] = await tx
        .insert(equipmentInspectionTypes)
        .values({ tenantId, name: 'Pre-use checklist', isPreUse: true })
        .returning({ id: equipmentInspectionTypes.id })
      const units = [
        { assetTag: 'scheduled', status: 'in_service' },
        { assetTag: 'pre-use-only', status: 'in_service' },
        { assetTag: 'needs-date', status: 'in_service' },
        { assetTag: 'out-of-service', status: 'out_of_service' },
        { assetTag: 'in-repair', status: 'in_repair' },
        { assetTag: 'lost', status: 'lost' },
        { assetTag: 'retired', status: 'retired' },
      ] as const
      const saved = await tx
        .insert(equipmentItems)
        .values(
          units.map((unit) => ({ ...unit, name: unit.assetTag, tenantId, qrToken: randomUUID() })),
        )
        .returning({ id: equipmentItems.id, assetTag: equipmentItems.assetTag })
      const unitId = (tag: string) => saved.find(({ assetTag }) => assetTag === tag)!.id

      await tx.insert(equipmentInspectionSchedules).values(
        [
          {
            equipmentItemId: unitId('scheduled'),
            lastCompletedOn: '2020-09-14',
            nextDueOn: '2021-09-14',
          },
          {
            equipmentItemId: unitId('scheduled'),
            lastCompletedOn: '2021-10-01',
            nextDueOn: '2022-10-01',
          },
          { equipmentItemId: unitId('scheduled'), nextDueOn: '2020-01-01', isActive: false },
          {
            equipmentItemId: unitId('scheduled'),
            nextDueOn: '2020-02-01',
            inspectionTypeId: preUse!.id,
          },
          {
            equipmentItemId: unitId('pre-use-only'),
            nextDueOn: '2020-03-01',
            inspectionTypeId: preUse!.id,
          },
          { equipmentItemId: unitId('needs-date'), nextDueOn: null },
          ...units
            .filter(({ status }) => status !== 'in_service')
            .map(({ assetTag }) => ({
              equipmentItemId: unitId(assetTag),
              nextDueOn: '2020-04-01',
            })),
        ].map((schedule) => ({
          tenantId,
          intervalUnit: 'year' as const,
          intervalValue: 1,
          ...schedule,
        })),
      )

      const definition = BEACON_REPORT_SEEDS.find(
        ({ seedKey }) => seedKey === 'equipment_inspections',
      )!
      const report = await runBeaconReport(tx, tenantId, definition.query, BEACON_REPORT_CATALOG)
      expect(report.groups.flatMap(({ rows }) => rows)).toEqual([
        expect.objectContaining({
          asset_tag: 'scheduled',
          last_inspection_on: '2020-09-14',
          next_inspection_due: '2021-09-14',
        }),
      ])
    })
  } finally {
    try {
      await admin.db.delete(tenants).where(eq(tenants.id, tenantId))
    } finally {
      await Promise.all([app.sql.end(), admin.sql.end()])
    }
  }
})
