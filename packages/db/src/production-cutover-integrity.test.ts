import { readFileSync, readdirSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { readProductionCutoverSection } from './test/read-production-cutover-section'

const drizzleFolder = new URL('../drizzle/', import.meta.url)
const metaFolder = new URL('../drizzle/meta/', import.meta.url)
const cutoverSql = readFileSync(new URL('0005_production_cutover.sql', drizzleFolder), 'utf8')
const finalSection = readProductionCutoverSection('0023_flaky_squirrel_girl.sql')
const languageSection = readFileSync(
  new URL('0006_tenant_language_policy.sql', drizzleFolder),
  'utf8',
)
const assessmentReviewSql = readFileSync(new URL('0017_wakeful_jackal.sql', drizzleFolder), 'utf8')
const assessmentHistorySql = readFileSync(
  new URL('0021_training_assessment_history.sql', drizzleFolder),
  'utf8',
)
const assessmentChoiceSnapshotSql = readFileSync(
  new URL('0023_gorgeous_sheva_callister.sql', drizzleFolder),
  'utf8',
)
const reportCutoverSql = readFileSync(new URL('0024_flawless_la_nuit.sql', drizzleFolder), 'utf8')
const monitoredSessionCutoverSql = readFileSync(
  new URL('0028_generalize_monitored_sessions.sql', drizzleFolder),
  'utf8',
)
const complianceAudienceReportSql = readFileSync(
  new URL('0034_compliance_group_audience_ppe_report.sql', drizzleFolder),
  'utf8',
)
const journalAnalysisSql = readFileSync(
  new URL('0035_journal_analysis_runs.sql', drizzleFolder),
  'utf8',
)
const trainingReportWalletSql = readFileSync(
  new URL('0036_training_report_wallet_cutover.sql', drizzleFolder),
  'utf8',
)

function position(fragment: string): number {
  const value = finalSection.indexOf(fragment)
  expect(value, fragment).toBeGreaterThan(-1)
  return value
}

describe('production cutover migration integrity', () => {
  it('keeps a linear post-baseline migration and snapshot chain', () => {
    const migrations = readdirSync(drizzleFolder)
      .filter((name) => name.endsWith('.sql'))
      .sort()
    expect(migrations).toEqual([
      '0000_init.sql',
      '0001_migration_cutover.sql',
      '0002_drop_retired_plugin_tables.sql',
      '0003_converge_dev_schema.sql',
      '0004_flawless_boomer.sql',
      '0005_production_cutover.sql',
      '0006_tenant_language_policy.sql',
      '0007_compliance_scan_toggle.sql',
      '0008_hazid_review_conditions_signatures.sql',
      '0009_early_longshot.sql',
      '0010_lush_sue_storm.sql',
      '0011_calm_talkback.sql',
      '0012_orange_violations.sql',
      '0013_remarkable_mimic.sql',
      '0014_military_major_mapleleaf.sql',
      '0015_deep_scalphunter.sql',
      '0016_smiling_thunderbolts.sql',
      '0017_wakeful_jackal.sql',
      '0018_training_report_parity.sql',
      '0019_report_parity_cutover.sql',
      '0020_inspection_location_storage.sql',
      '0021_training_assessment_history.sql',
      '0022_hazid_submit_trigger_cutover.sql',
      '0023_gorgeous_sheva_callister.sql',
      '0024_flawless_la_nuit.sql',
      '0025_unify_builder_photo_fields.sql',
      '0026_order_frontline_photos.sql',
      '0027_report_portrait_cutover.sql',
      '0028_generalize_monitored_sessions.sql',
      '0029_faulty_thunderball.sql',
      '0030_unify_hazid_app_locations.sql',
      '0031_hazid_optional_risk_ratings.sql',
      '0032_ppe_status_lifecycle.sql',
      '0034_compliance_group_audience_ppe_report.sql',
      '0035_journal_analysis_runs.sql',
      '0036_training_report_wallet_cutover.sql',
      '0037_document_book_print_settings.sql',
      '0038_document_book_sections.sql',
      '0039_document_book_chapters.sql',

      '0040_platform_feedback.sql',
      '0041_document_book_cover_template.sql',
      '0042_wopi_editor_locks.sql',
      '0043_document_control_header.sql',
      '0044_equipment_departments.sql',
      '0045_equipment_log_amount.sql',
      '0046_attachment_reference_indexes.sql',
      '0047_tenant_membership_removal.sql',
      '0048_vehicle_log_own_edit_permission.sql',
      '0049_remove_vehicle_log_hours_crew.sql',
      '0050_frontline_record_permissions.sql',
      '0051_assessment_question_order.sql',
      '0052_backfill_assessment_order_with_tenant_context.sql',
      '0053_inspection_resolution_pdf.sql',
      '0054_training_class_location_print.sql',
      '0055_document_header_details.sql',
      '0056_deleted_person_employee_number.sql',
      '0057_manual_class_emails.sql',
      '0058_training_missing_booked_coverage.sql',
      '0059_training_missing_include_bookings.sql',
      '0060_hazard_assessment_signing.sql',
      '0061_hazard_signing_inline.sql',
      '0062_skill_ticket_lifecycle.sql',
      '0063_equipment_lifecycle.sql',
      '0064_skill_reports.sql',
      '0065_equipment_custody_movements.sql',
      '0066_compliance_skill_requirements.sql',
      '0067_equipment_telemetry.sql',
      '0068_telemetry_retention_indexes.sql',
      '0069_ppe_other_inspections.sql',
      '0070_ai_briefs.sql',
      '0071_people_location.sql',
      '0072_pdf_narrative_flow.sql',
      '0073_hazid_pdf_controls.sql',
      '0074_compliance_audience_and_validity.sql',
      '0075_journal_calendar_deadlines.sql',
      '0076_compliance_period_snapshots.sql',
      '0077_compliance_worker_type.sql',
      '0078_equipment_compliance_boundary.sql',
      '0079_equipment_unknown_inspection_dates.sql',
      '0080_compliance_work_days.sql',
      '0081_flow_recipient_audiences.sql',
      '0082_domain_event_cancellation.sql',
      '0083_equipment_service_plans.sql',
      '0084_hazard_signing_usability.sql',
      '0085_journal_pdf_rich_body.sql',
      '0086_training_class_legacy_timezone.sql',
      '0087_clear_legacy_azure_provenance.sql',
      '0088_ca_assignment_cutover.sql',
      '0089_compliance_obligation_cutover.sql',
      '0090_hazid_plan_template_fixes.sql',
      '0091_builder_external_capture_and_delete_own.sql',
      '0092_email_subject_linkage_and_individual_class_emails.sql',
      '0093_training_class_days_customer.sql',
      '0094_document_signoffs_and_odometer_carry.sql',
      '0095_vehicle_log_month_pdf.sql',
      '0096_incident_reporting_metrics.sql',
      '0097_training_skill_type_files.sql',
      '0098_incident_create_shortcuts.sql',
      '0099_equipment_custody_permission.sql',
      '0100_document_book_cover_and_report_sorts.sql',
      '0101_update_own_permission_denials.sql',
      '0102_compliance_audience_joins.sql',
      '0103_incident_submit_trigger_cutover.sql',
      '0104_vehicle_log_template_rows.sql',
      '0105_vehicle_log_template_rows_editor_saved.sql',
      '0106_service_plan_usage_baselines.sql',
      '0107_equipment_inspection_report_scope.sql',
    ])

    const journal = JSON.parse(readFileSync(new URL('_journal.json', metaFolder), 'utf8')) as {
      entries: Array<{ idx: number; tag: string; when: number }>
    }
    expect(journal.entries.map(({ idx, tag }) => ({ idx, tag }))).toEqual([
      { idx: 0, tag: '0000_init' },
      { idx: 1, tag: '0001_migration_cutover' },
      { idx: 2, tag: '0002_drop_retired_plugin_tables' },
      { idx: 3, tag: '0003_converge_dev_schema' },
      { idx: 4, tag: '0004_flawless_boomer' },
      { idx: 5, tag: '0005_production_cutover' },
      { idx: 6, tag: '0006_tenant_language_policy' },
      { idx: 7, tag: '0007_compliance_scan_toggle' },
      { idx: 8, tag: '0008_hazid_review_conditions_signatures' },
      { idx: 9, tag: '0009_early_longshot' },
      { idx: 10, tag: '0010_lush_sue_storm' },
      { idx: 11, tag: '0011_calm_talkback' },
      { idx: 12, tag: '0012_orange_violations' },
      { idx: 13, tag: '0013_remarkable_mimic' },
      { idx: 14, tag: '0014_military_major_mapleleaf' },
      { idx: 15, tag: '0015_deep_scalphunter' },
      { idx: 16, tag: '0016_smiling_thunderbolts' },
      { idx: 17, tag: '0017_wakeful_jackal' },
      { idx: 18, tag: '0018_training_report_parity' },
      { idx: 19, tag: '0019_report_parity_cutover' },
      { idx: 20, tag: '0020_inspection_location_storage' },
      { idx: 21, tag: '0021_training_assessment_history' },
      { idx: 22, tag: '0022_hazid_submit_trigger_cutover' },
      { idx: 23, tag: '0023_gorgeous_sheva_callister' },
      { idx: 24, tag: '0024_flawless_la_nuit' },
      { idx: 25, tag: '0025_unify_builder_photo_fields' },
      { idx: 26, tag: '0026_order_frontline_photos' },
      { idx: 27, tag: '0027_report_portrait_cutover' },
      { idx: 28, tag: '0028_generalize_monitored_sessions' },
      { idx: 29, tag: '0029_faulty_thunderball' },
      { idx: 30, tag: '0030_unify_hazid_app_locations' },
      { idx: 31, tag: '0031_hazid_optional_risk_ratings' },
      { idx: 32, tag: '0032_ppe_status_lifecycle' },
      { idx: 33, tag: '0034_compliance_group_audience_ppe_report' },
      { idx: 34, tag: '0035_journal_analysis_runs' },
      { idx: 35, tag: '0036_training_report_wallet_cutover' },
      { idx: 36, tag: '0037_document_book_print_settings' },
      { idx: 37, tag: '0038_document_book_sections' },
      { idx: 38, tag: '0039_document_book_chapters' },
      { idx: 39, tag: '0040_platform_feedback' },
      { idx: 40, tag: '0041_document_book_cover_template' },
      { idx: 41, tag: '0042_wopi_editor_locks' },
      { idx: 42, tag: '0043_document_control_header' },
      { idx: 43, tag: '0044_equipment_departments' },
      { idx: 44, tag: '0045_equipment_log_amount' },
      { idx: 45, tag: '0046_attachment_reference_indexes' },
      { idx: 46, tag: '0047_tenant_membership_removal' },
      { idx: 47, tag: '0048_vehicle_log_own_edit_permission' },
      { idx: 48, tag: '0049_remove_vehicle_log_hours_crew' },
      { idx: 49, tag: '0050_frontline_record_permissions' },
      { idx: 50, tag: '0051_assessment_question_order' },
      { idx: 51, tag: '0052_backfill_assessment_order_with_tenant_context' },
      { idx: 52, tag: '0053_inspection_resolution_pdf' },
      { idx: 53, tag: '0054_training_class_location_print' },
      { idx: 54, tag: '0055_document_header_details' },
      { idx: 55, tag: '0056_deleted_person_employee_number' },
      { idx: 56, tag: '0057_manual_class_emails' },
      { idx: 57, tag: '0058_training_missing_booked_coverage' },
      { idx: 58, tag: '0059_training_missing_include_bookings' },
      { idx: 59, tag: '0060_hazard_assessment_signing' },
      { idx: 60, tag: '0061_hazard_signing_inline' },
      { idx: 61, tag: '0062_skill_ticket_lifecycle' },
      { idx: 62, tag: '0063_equipment_lifecycle' },
      { idx: 63, tag: '0064_skill_reports' },
      { idx: 64, tag: '0065_equipment_custody_movements' },
      { idx: 65, tag: '0066_compliance_skill_requirements' },
      { idx: 66, tag: '0067_equipment_telemetry' },
      { idx: 67, tag: '0068_telemetry_retention_indexes' },
      { idx: 68, tag: '0069_ppe_other_inspections' },
      { idx: 69, tag: '0070_ai_briefs' },
      { idx: 70, tag: '0071_people_location' },
      { idx: 71, tag: '0072_pdf_narrative_flow' },
      { idx: 72, tag: '0073_hazid_pdf_controls' },
      { idx: 73, tag: '0074_compliance_audience_and_validity' },
      { idx: 74, tag: '0075_journal_calendar_deadlines' },
      { idx: 75, tag: '0076_compliance_period_snapshots' },
      { idx: 76, tag: '0077_compliance_worker_type' },
      { idx: 77, tag: '0078_equipment_compliance_boundary' },
      { idx: 78, tag: '0079_equipment_unknown_inspection_dates' },
      { idx: 79, tag: '0080_compliance_work_days' },
      { idx: 80, tag: '0081_flow_recipient_audiences' },
      { idx: 81, tag: '0082_domain_event_cancellation' },
      { idx: 82, tag: '0083_equipment_service_plans' },
      { idx: 83, tag: '0084_hazard_signing_usability' },
      { idx: 84, tag: '0085_journal_pdf_rich_body' },
      { idx: 85, tag: '0086_training_class_legacy_timezone' },
      { idx: 86, tag: '0087_clear_legacy_azure_provenance' },
      { idx: 87, tag: '0088_ca_assignment_cutover' },
      { idx: 88, tag: '0089_compliance_obligation_cutover' },
      { idx: 89, tag: '0090_hazid_plan_template_fixes' },
      { idx: 90, tag: '0091_builder_external_capture_and_delete_own' },
      { idx: 91, tag: '0092_email_subject_linkage_and_individual_class_emails' },
      { idx: 92, tag: '0093_training_class_days_customer' },
      { idx: 93, tag: '0094_document_signoffs_and_odometer_carry' },
      { idx: 94, tag: '0095_vehicle_log_month_pdf' },
      { idx: 95, tag: '0096_incident_reporting_metrics' },
      { idx: 96, tag: '0097_training_skill_type_files' },
      { idx: 97, tag: '0098_incident_create_shortcuts' },
      { idx: 98, tag: '0099_equipment_custody_permission' },
      { idx: 99, tag: '0100_document_book_cover_and_report_sorts' },
      { idx: 100, tag: '0101_update_own_permission_denials' },
      { idx: 101, tag: '0102_compliance_audience_joins' },
      { idx: 102, tag: '0103_incident_submit_trigger_cutover' },
      { idx: 103, tag: '0104_vehicle_log_template_rows' },
      { idx: 104, tag: '0105_vehicle_log_template_rows_editor_saved' },
      { idx: 105, tag: '0106_service_plan_usage_baselines' },
      { idx: 106, tag: '0107_equipment_inspection_report_scope' },
    ])
    for (let index = 1; index < journal.entries.length; index++) {
      expect(journal.entries[index]!.when).toBeGreaterThan(journal.entries[index - 1]!.when)
    }

    const snapshots = [
      4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 29,
    ].map(
      (index) =>
        JSON.parse(
          readFileSync(
            new URL(`${String(index).padStart(4, '0')}_snapshot.json`, metaFolder),
            'utf8',
          ),
        ) as { id: string; prevId: string },
    )
    for (let index = 1; index < snapshots.length; index++) {
      expect(snapshots[index]!.prevId).toBe(snapshots[index - 1]!.id)
      expect(snapshots[index]!.id).not.toBe(snapshots[index]!.prevId)
    }
    expect([...cutoverSql.matchAll(/^-- Squashed source:/gm)]).toHaveLength(30)
  })

  it('normalizes completion-only assessment history during the review cutover', () => {
    expect(assessmentReviewSql).toContain('AND assessment."graded" = false')
    expect(assessmentReviewSql).toContain("'Assessment completion'")
    expect(assessmentReviewSql).toContain('SET "training_record_id" = record."id"')
    expect(assessmentReviewSql).toContain('SET "score" = NULL')
    expect(assessmentReviewSql).toContain('"passed" = true')
  })

  it('repairs imported assessment lifecycle timestamps without inventing completions', () => {
    expect(assessmentHistorySql).toContain(
      'ALTER TABLE "training_assessments" NO FORCE ROW LEVEL SECURITY',
    )
    expect(assessmentHistorySql).toContain(`WHERE "status" = 'cancelled'`)
    expect(assessmentHistorySql).toContain('SET "completed_at" = NULL')
    expect(assessmentHistorySql).toContain('SET "completed_at" = GREATEST')
    expect(assessmentHistorySql).toContain(`"notes" LIKE 'Migrated legacy quiz attempt.%'`)
    expect(assessmentHistorySql).toContain(
      'ALTER TABLE "training_assessments" FORCE ROW LEVEL SECURITY',
    )
  })

  it('repairs and enforces complete choice snapshots for assessment attempts', () => {
    expect(assessmentChoiceSnapshotSql).toContain('UPDATE "training_assessment_results" AS result')
    expect(assessmentChoiceSnapshotSql).toContain('THEN question."options"')
    expect(assessmentChoiceSnapshotSql).toContain(
      "'assessment choice snapshot cutover blocked: % invalid template(s), % invalid snapshot(s)'",
    )
    expect(assessmentChoiceSnapshotSql).toContain(
      'ADD CONSTRAINT "training_assessment_results_choice_options_snapshot_ck"',
    )
    expect(assessmentChoiceSnapshotSql).toContain(
      'VALIDATE CONSTRAINT "training_assessment_results_choice_options_snapshot_ck"',
    )
    expect(assessmentChoiceSnapshotSql).toContain(
      'ALTER TABLE "training_assessment_results" FORCE ROW LEVEL SECURITY',
    )
  })

  it('clearcuts split report definitions into tenant-owned AppKit definitions', () => {
    expect(reportCutoverSql).toContain(
      'ALTER TABLE "report_definitions" RENAME COLUMN "custom_query" TO "query"',
    )
    expect(reportCutoverSql).toContain('CROSS JOIN seeds AS seed')
    expect(reportCutoverSql).toContain('\'built_in\'::"report_definition_kind"')
    expect(reportCutoverSql).toContain("'appkit',")
    expect(reportCutoverSql).toContain(
      'AppKit report cutover blocked: % schedule(s) still reference a global definition',
    )
    expect(reportCutoverSql).toContain('SET "filters" = \'{}\'::jsonb')
    expect(reportCutoverSql).toContain('ALTER TABLE "report_definitions" DROP COLUMN "kind"')
    expect(reportCutoverSql).toContain('ALTER TABLE "report_definitions" DROP COLUMN "query_kind"')
    expect(reportCutoverSql).toContain('ADD CONSTRAINT "report_schedules_tenant_definition_fk"')
    expect(reportCutoverSql).toContain('ALTER TABLE "report_definitions" FORCE ROW LEVEL SECURITY')
    expect(reportCutoverSql).toContain('ALTER TABLE "report_schedules" FORCE ROW LEVEL SECURITY')
  })

  it('generalizes monitored-session data and repairs managed app-response cards', () => {
    expect(monitoredSessionCutoverSql).toContain("to_jsonb('app_responses'::text)")
    expect(monitoredSessionCutoverSql).toContain(
      `"query" #>> '{stages,0,source}' = 'form_responses'`,
    )
    expect(monitoredSessionCutoverSql).toContain(`"seed_key" = 'monitored_sessions_weekly'`)
    expect(monitoredSessionCutoverSql).toContain(`"category" = 'monitored_session'`)
    expect(monitoredSessionCutoverSql).toContain('"op-monitored-sessions-active"')
    expect(monitoredSessionCutoverSql).toContain('"kpi-monitored-sessions-active"')
  })

  it('installs group/crew compliance audiences and live report seed cutover', () => {
    expect(complianceAudienceReportSql).toContain(
      `ALTER TYPE "compliance_audience_kind" ADD VALUE IF NOT EXISTS 'person_group'`,
    )
    expect(complianceAudienceReportSql).toContain(
      `ALTER TYPE "compliance_audience_kind" ADD VALUE IF NOT EXISTS 'crew'`,
    )
    expect(complianceAudienceReportSql).toContain('holder.status AS holder_status')
    expect(complianceAudienceReportSql.indexOf('item.deleted_at')).toBeLessThan(
      complianceAudienceReportSql.indexOf('item.is_draft'),
    )
    expect(complianceAudienceReportSql).toContain(
      `ALTER TABLE "report_definitions" NO FORCE ROW LEVEL SECURITY`,
    )
    expect(complianceAudienceReportSql).toContain(`"seed_key" = 'training_wallet_cards'`)
    expect(complianceAudienceReportSql).toContain(`"seed_key" = 'ppe_expired_upcoming'`)
    expect(complianceAudienceReportSql).toContain(`rule->>'field' = 'current_holder_person_id'`)
    expect(complianceAudienceReportSql).toContain(
      `ALTER TABLE "report_definitions" FORCE ROW LEVEL SECURITY`,
    )
  })

  it('cuts over wallet-card PDF export and employment-status filters', () => {
    expect(trainingReportWalletSql).toContain(`"seed_key" = 'training_wallet_cards'`)
    expect(trainingReportWalletSql).toContain("'{exportMode}'")
    expect(trainingReportWalletSql).toContain('"credential-fronts"')
    expect(trainingReportWalletSql).toContain(`"query" ->> 'entity' = 'training_matrix'`)
    expect(trainingReportWalletSql).toContain("'person_status'")
  })

  it('adds stored journal analysis runs with a bounded lookback check', () => {
    expect(journalAnalysisSql).toContain('CREATE TABLE "journal_analysis_runs"')
    expect(journalAnalysisSql).toContain('CREATE TYPE "journal_analysis_run_status"')
    expect(journalAnalysisSql).toContain(`CHECK ("days" IN (7, 30, 90))`)
    expect(journalAnalysisSql).toContain('journal_analysis_runs_tenant_days_created_idx')
    expect(journalAnalysisSql).toContain('journal_analysis_runs_tenant_created_by_fk')
    expect(journalAnalysisSql).toContain('journal_analysis_runs_created_by_idx')
  })

  it('preflights and backfills training owners before removing legacy columns', () => {
    const relax = position('ALTER TABLE "corrective_actions" NO FORCE ROW LEVEL SECURITY')
    const orphanPreflight = position('training additional-field cutover blocked: % row(s)')
    const duplicatePreflight = position(
      'training additional-field cutover blocked: % owner/key group(s)',
    )
    const restore = position('ALTER TABLE "corrective_actions" FORCE ROW LEVEL SECURITY')
    const addColumn = position(
      'ALTER TABLE "training_extra_fields" ADD COLUMN "skill_assignment_id" uuid',
    )
    const backfill = position('SET "skill_assignment_id" = "owner_id"')
    const addForeignKey = position(
      'ADD CONSTRAINT "training_extra_fields_tenant_skill_assignment_fk"',
    )
    const validateForeignKey = position(
      'VALIDATE CONSTRAINT "training_extra_fields_tenant_skill_assignment_fk"',
    )
    const addCheck = position('ADD CONSTRAINT "training_extra_fields_exactly_one_owner_ck"')
    const validateCheck = position(
      'VALIDATE CONSTRAINT "training_extra_fields_exactly_one_owner_ck"',
    )
    const dropOwnerType = position('ALTER TABLE "training_extra_fields" DROP COLUMN "owner_type"')

    const orderedPositions = [
      relax,
      orphanPreflight,
      duplicatePreflight,
      addColumn,
      backfill,
      addForeignKey,
      validateForeignKey,
      addCheck,
      validateCheck,
      dropOwnerType,
      restore,
    ]
    expect(orderedPositions).toEqual([...orderedPositions].sort((left, right) => left - right))
  })

  it('fails closed on relational and business-key conflicts before adding constraints', () => {
    const relax = position('ALTER TABLE "corrective_actions" NO FORCE ROW LEVEL SECURITY')
    const correctivePreflight = position('corrective_actions source response cutover blocked')
    const restore = position('ALTER TABLE "corrective_actions" FORCE ROW LEVEL SECURITY')
    const correctiveForeignKey = position(
      'ADD CONSTRAINT "corrective_actions_tenant_source_response_fk"',
    )
    const documentPreflight = position('document key cutover blocked')
    const documentUniqueIndex = position('CREATE UNIQUE INDEX "documents_tenant_key_live_ux"')

    expect(relax).toBeLessThan(correctivePreflight)
    expect(correctivePreflight).toBeLessThan(correctiveForeignKey)
    expect(correctiveForeignKey).toBeLessThan(restore)
    expect(relax).toBeLessThan(documentPreflight)
    expect(documentPreflight).toBeLessThan(documentUniqueIndex)
    expect(documentUniqueIndex).toBeLessThan(restore)
  })

  it('keeps every final preflight table visible through owner-role backfills, then restores FORCE RLS', () => {
    const expectedTables = [
      'corrective_actions',
      'documents',
      'form_responses',
      'training_extra_fields',
      'training_skill_assignments',
      'training_skill_authorities',
      'training_skill_types',
    ]
    const relaxed = [
      ...finalSection.matchAll(/^ALTER TABLE "([^"]+)" NO FORCE ROW LEVEL SECURITY;/gm),
    ]
      .map((match) => match[1]!)
      .sort()
    const restored = [
      ...finalSection.matchAll(/^ALTER TABLE "([^"]+)" FORCE ROW LEVEL SECURITY;/gm),
    ]
      .map((match) => match[1]!)
      .sort()

    expect(relaxed).toEqual(expectedTables)
    expect(restored).toEqual(expectedTables)
    const firstRestore = finalSection.indexOf(
      'ALTER TABLE "corrective_actions" FORCE ROW LEVEL SECURITY',
    )
    expect(firstRestore).toBeGreaterThan(
      finalSection.indexOf('training additional-field cutover blocked'),
    )
    expect(firstRestore).toBeGreaterThan(
      finalSection.indexOf('SET "skill_assignment_id" = "owner_id"'),
    )
    expect(firstRestore).toBeGreaterThan(
      finalSection.indexOf('ALTER TABLE "training_extra_fields" DROP COLUMN "owner_id"'),
    )
    expect(firstRestore).toBeGreaterThan(finalSection.indexOf('DROP INDEX "documents_key_idx"'))
  })

  it('moves language preferences to tenant memberships without bypassing forced RLS', () => {
    function localePosition(fragment: string): number {
      const value = languageSection.indexOf(fragment)
      expect(value, fragment).toBeGreaterThan(-1)
      return value
    }

    const addOverride = localePosition(
      'ALTER TABLE "tenant_users" ADD COLUMN "locale_override" text',
    )
    const relaxMemberships = localePosition(
      'ALTER TABLE "tenant_users" NO FORCE ROW LEVEL SECURITY',
    )
    const relaxTenants = localePosition('ALTER TABLE "tenants" NO FORCE ROW LEVEL SECURITY')
    const normalizePolicy = localePosition('SET "enabled_languages" = COALESCE')
    const backfillOverride = localePosition('SET "locale_override" = identity."locale"')
    const dropGlobalLocale = localePosition('ALTER TABLE "user" DROP COLUMN "locale"')
    const restoreMemberships = localePosition('ALTER TABLE "tenant_users" FORCE ROW LEVEL SECURITY')
    const restoreTenants = localePosition('ALTER TABLE "tenants" FORCE ROW LEVEL SECURITY')
    const addMembershipConstraint = localePosition(
      'ADD CONSTRAINT "tenant_users_locale_override_supported_check"',
    )
    const addTenantConstraint = localePosition(
      'ADD CONSTRAINT "tenants_enabled_languages_valid_check"',
    )

    const orderedPositions = [
      addOverride,
      relaxMemberships,
      relaxTenants,
      normalizePolicy,
      backfillOverride,
      dropGlobalLocale,
      restoreMemberships,
      restoreTenants,
      addMembershipConstraint,
      addTenantConstraint,
    ]
    expect(orderedPositions).toEqual([...orderedPositions].sort((left, right) => left - right))
  })
})
