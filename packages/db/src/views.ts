// Reporting views — flat, join-baked projections that the custom report
// builder's single-table executor can query directly (CUSTOM_ENTITY_TABLE maps
// an entity to one of these). Applied idempotently after migrations, like the
// RLS policies. RLS still applies: the views read the FORCE-RLS base tables,
// so rows are tenant-scoped by the app.tenant_id GUC exactly as usual.

/** Resolve the same type/authority defaults and employee answers as the ticket UI. */
function skillAdditionalFields(
  tenant: string,
  type: string,
  authority: string,
  assignment: string,
): string {
  return `(SELECT coalesce(jsonb_object_agg(field_key, field_value), '{}'::jsonb) FROM (
    SELECT DISTINCT ON (field_key) field_key, field_value FROM (
      SELECT lower(definition.field_key) AS field_key,
        CASE WHEN definition.value_mode = 'type' THEN definition.field_value ELSE answer.field_value END AS field_value,
        CASE WHEN definition.skill_type_id IS NOT NULL THEN 0 ELSE 1 END AS priority, definition.id
      FROM training_extra_fields definition
      LEFT JOIN training_extra_fields answer ON answer.tenant_id = definition.tenant_id
        AND answer.skill_assignment_id = ${assignment} AND lower(answer.field_key) = lower(definition.field_key)
      WHERE definition.tenant_id = ${tenant}
        AND (definition.skill_type_id = ${type} OR definition.authority_id = ${authority})
      UNION ALL
      SELECT lower(answer.field_key), answer.field_value, 2, answer.id FROM training_extra_fields answer
      WHERE answer.tenant_id = ${tenant} AND answer.skill_assignment_id = ${assignment}
    ) candidates ORDER BY field_key, priority, id
  ) fields)`
}

export const REPORT_VIEWS_SQL: string[] = [
  // report_equipment_fleet shed its financial columns and report_equipment_charges
  // was removed entirely (equipment financials moved to a separate financial system).
  // CREATE OR REPLACE can neither shrink a view's column set nor drop a removed
  // view. Drop changed projections in dependency order, then recreate them below.
  // Skills now expose generic additional-field JSON instead of industry columns.
  `DROP VIEW IF EXISTS report_skill_coverage;
   DROP VIEW IF EXISTS report_skill_assignments;
   DROP VIEW IF EXISTS report_equipment_charges;
   DROP VIEW IF EXISTS report_vehicle_log_monthly;
   DROP VIEW IF EXISTS report_vehicle_log_entries;
   DROP VIEW IF EXISTS report_equipment_fleet`,

  // One current externally-issued qualification per employee and skill type.
  // Tenant additional fields are discovered by the report catalogue, never
  // promoted to industry-specific columns in this shared projection.
  `CREATE OR REPLACE VIEW report_skill_assignments AS
   SELECT
     a.id,
     a.tenant_id,
     p.employee_no,
     p.last_name,
     p.first_name,
     tr.name AS trade,
     au.name AS authority,
     t.code  AS certification_code,
     t.name  AS certification_name,
     a.granted_on,
     a.expires_on,
     CASE
       WHEN a.status = 'expired' THEN 'expired'
       WHEN a.status <> 'complete' THEN a.status
       WHEN a.expires_on IS NULL THEN 'valid'
       WHEN a.expires_on < CURRENT_DATE THEN 'expired'
       WHEN a.expires_on <= CURRENT_DATE + 90 THEN 'expiring'
       ELSE 'valid'
     END AS status
     ,p.id AS person_id
     ,p.department_id AS department_id
     ,coalesce(
       ARRAY(
         SELECT gm.group_id
         FROM person_group_memberships gm
         WHERE gm.tenant_id = p.tenant_id AND gm.person_id = p.id
         ORDER BY gm.group_id
       ),
       ARRAY[]::uuid[]
     ) AS group_ids
     ,t.id AS skill_type_id
     ,au.id AS authority_id
     ,array_to_string(
       ARRAY(
         SELECT gm.group_id::text
         FROM person_group_memberships gm
         WHERE gm.tenant_id = p.tenant_id AND gm.person_id = p.id
         ORDER BY gm.group_id
       ),
       ','
     ) AS group_id_list
     ,(SELECT d.name FROM departments d WHERE d.id = p.department_id) AS department_name
     ,a.status AS outcome
     ,au.code AS authority_code
     ,p.status AS person_status
     ,(p.first_name || ' ' || p.last_name) AS person_name
     ,(SELECT d.code FROM departments d WHERE d.id = p.department_id AND d.tenant_id = p.tenant_id) AS department_code
     ,${skillAdditionalFields('a.tenant_id', 't.id', 'au.id', 'a.id')} AS additional_fields
     ,p.location_org_unit_id AS location_id
     ,(SELECT l.name FROM org_units l WHERE l.id = p.location_org_unit_id AND l.tenant_id = p.tenant_id) AS location_name
   FROM (
     SELECT DISTINCT ON (tenant_id, person_id, skill_type_id) *
     FROM training_skill_assignments
     WHERE deleted_at IS NULL AND person_id IS NOT NULL AND skill_type_id IS NOT NULL
     ORDER BY tenant_id, person_id, skill_type_id,
       CASE status WHEN 'complete' THEN 0 WHEN 'expired' THEN 1 ELSE 2 END,
       CASE WHEN status = 'complete' THEN coalesce(expires_on, DATE '9999-12-31') END DESC NULLS LAST,
       granted_on DESC, created_at DESC, id DESC
   ) a
   JOIN training_skill_types t ON t.id = a.skill_type_id AND t.tenant_id = a.tenant_id
   JOIN training_skill_authorities au ON au.id = t.authority_id AND au.tenant_id = t.tenant_id
   JOIN people p ON p.id = a.person_id AND p.tenant_id = a.tenant_id
   LEFT JOIN trades tr ON tr.id = p.trade_id
   WHERE a.deleted_at IS NULL
     AND p.deleted_at IS NULL AND t.deleted_at IS NULL`,

  `CREATE OR REPLACE VIEW report_skill_coverage AS
   SELECT (p.id::text || ':' || t.id::text) AS id, p.tenant_id, p.id AS person_id,
     p.employee_no, (p.last_name || ', ' || p.first_name) AS person_name,
     p.status AS person_status, p.department_id,
     (SELECT d.name FROM departments d WHERE d.id = p.department_id) AS department_name,
     array_to_string(ARRAY(SELECT gm.group_id::text FROM person_group_memberships gm
       WHERE gm.tenant_id = p.tenant_id AND gm.person_id = p.id ORDER BY gm.group_id), ',') AS group_id_list,
     t.id AS skill_type_id, t.name AS skill_name, t.code AS skill_code,
     t.authority_id, au.name AS authority,
     a.id AS assignment_id, a.granted_on, a.expires_on,
     CASE WHEN a.status IN ('valid','expiring','expired') THEN a.status ELSE 'missing' END AS coverage_status,
     EXISTS (SELECT 1 FROM compliance_status cs JOIN compliance_obligations co
       ON co.id = cs.obligation_id AND co.tenant_id = cs.tenant_id
       WHERE cs.tenant_id = p.tenant_id AND cs.person_id = p.id
         AND co.source_module = 'skill_requirement' AND co.target_ref->>'skillTypeId' = t.id::text
         AND co.status = 'active' AND co.deleted_at IS NULL) AS is_required,
     ${skillAdditionalFields('p.tenant_id', 't.id', 'au.id', 'a.id')} AS additional_fields
   FROM people p JOIN training_skill_types t ON t.tenant_id = p.tenant_id
   JOIN training_skill_authorities au ON au.id = t.authority_id AND au.tenant_id = t.tenant_id
   LEFT JOIN report_skill_assignments a ON a.person_id = p.id AND a.skill_type_id = t.id AND a.tenant_id = p.tenant_id
   WHERE p.deleted_at IS NULL AND t.deleted_at IS NULL AND t.is_active`,

  // Person × course training coverage. The cross product of people and
  // courses (so "never trained" cells exist) LEFT JOINed to each person's
  // latest record per course, with a derived coverage status. Employment
  // status is a report filter (`person_status`), not a view predicate.
  // All three base tables are FORCE-RLS, so every branch is tenant-scoped
  // by app.tenant_id; the explicit tenant equality keeps the cross join
  // within a tenant too.
  `CREATE OR REPLACE VIEW report_training_matrix AS
   WITH latest AS (
     SELECT DISTINCT ON (r.tenant_id, r.person_id, r.course_id)
            r.tenant_id, r.person_id, r.course_id, r.completed_on, r.expires_on
     FROM training_records r
     WHERE r.deleted_at IS NULL
     ORDER BY r.tenant_id, r.person_id, r.course_id,
              r.completed_on DESC, r.created_at DESC, r.id DESC
   )
   SELECT
     (p.id::text || ':' || c.id::text) AS id,
     p.tenant_id                       AS tenant_id,
     p.id                              AS person_id,
     p.employee_no                     AS employee_no,
     p.last_name                       AS last_name,
     p.first_name                      AS first_name,
     (p.last_name || ', ' || p.first_name) AS person_name,
     c.id                              AS course_id,
     c.code                            AS course_code,
     c.name                            AS course_name,
     l.completed_on                    AS completed_on,
     l.expires_on                      AS expires_on,
     CASE
       WHEN l.person_id IS NULL              THEN 'missing'
       WHEN l.expires_on IS NULL             THEN 'valid'
       WHEN l.expires_on < CURRENT_DATE      THEN 'expired'
       WHEN l.expires_on <= CURRENT_DATE + 90 THEN 'expiring'
       ELSE 'valid'
     END                               AS coverage_status,
     -- Appended runtime-filter fields used by the canonical training reports.
     p.department_id                   AS department_id,
     (SELECT d.name FROM departments d WHERE d.id = p.department_id) AS department_name,
     c.delivery_type                   AS delivery_type,
     coalesce(
       ARRAY(
         SELECT gm.group_id
         FROM person_group_memberships gm
         WHERE gm.tenant_id = p.tenant_id AND gm.person_id = p.id
         ORDER BY gm.group_id
       ),
       ARRAY[]::uuid[]
     )                                 AS group_ids,
     EXISTS (
       SELECT 1
       FROM compliance_status cs
       JOIN compliance_obligations co ON co.id = cs.obligation_id
       WHERE cs.tenant_id = p.tenant_id
         AND cs.person_id = p.id
         AND co.tenant_id = p.tenant_id
         AND co.source_module IN ('training', 'cert_requirement')
         AND co.status = 'active'
         AND co.deleted_at IS NULL
         AND co.target_ref->>'courseId' = c.id::text
     )                                 AS is_required,
     -- Keep new fields at the end so CREATE OR REPLACE remains compatible
     -- with the column order of the installed production view.
     c.course_type                     AS course_type,
     array_to_string(
       ARRAY(
         SELECT gm.group_id::text
         FROM person_group_memberships gm
         WHERE gm.tenant_id = p.tenant_id AND gm.person_id = p.id
         ORDER BY gm.group_id
       ),
       ','
     )                                 AS group_id_list,
     p.status                          AS person_status,
     -- The class this person is booked onto for this course. A booking holds
     -- from registration while the class is upcoming, in progress, or ended
     -- within the last 7 days and not yet marked complete (completion is often
     -- recorded a day or two later). Raw certificate coverage remains expired
     -- or missing until completion; the missing-training report derives its
     -- booked scheduling status from this date without changing qualification
     -- or compliance eligibility.
     (SELECT MIN(cl.starts_at)
        FROM training_class_attendees ta
        JOIN training_classes cl
          ON cl.id = ta.class_id AND cl.tenant_id = ta.tenant_id
       WHERE ta.tenant_id = p.tenant_id
         AND ta.person_id = p.id
         AND ta.status IN ('registered', 'attended')
         AND cl.course_id = c.id
         AND cl.cancelled_at IS NULL
         AND cl.completed_at IS NULL
         AND cl.ends_at >= now() - interval '7 days'
     )                                 AS booked_starts_at
   FROM people p
   CROSS JOIN training_courses c
   LEFT JOIN latest l
     ON l.person_id = p.id AND l.course_id = c.id AND l.tenant_id = p.tenant_id
   WHERE p.tenant_id = c.tenant_id
     AND p.deleted_at IS NULL
     AND c.deleted_at IS NULL`,

  // Per-month safety-rate components: recordable + DART incident counts (OSHA
  // definitions) and hours worked, so TRIR/DART are buildable as a calculated
  // rate (sum(recordable)/sum(hours)×200000). Both base tables are FORCE-RLS.
  `CREATE OR REPLACE VIEW report_incident_rates AS
   WITH months AS (
     SELECT tenant_id, date_trunc('month', occurred_at)::date AS month
     FROM incidents WHERE deleted_at IS NULL
     UNION
     SELECT tenant_id, date_trunc('month', period_start)::date AS month
     FROM incident_hours_periods WHERE deleted_at IS NULL
   ),
   inc AS (
     SELECT tenant_id, date_trunc('month', occurred_at)::date AS month,
       COUNT(*) FILTER (WHERE severity IN ('medical_aid', 'lost_time', 'fatality')) AS recordable_count,
       COUNT(*) FILTER (WHERE lost_time IS TRUE) AS dart_count
     FROM incidents WHERE deleted_at IS NULL
     GROUP BY 1, 2
   ),
   hrs AS (
     SELECT tenant_id, date_trunc('month', period_start)::date AS month,
       SUM(total_hours) AS hours_worked
     FROM incident_hours_periods WHERE deleted_at IS NULL
     GROUP BY 1, 2
   )
   SELECT
     (m.tenant_id::text || ':' || m.month::text) AS id,
     m.tenant_id                          AS tenant_id,
     m.month                              AS month,
     COALESCE(inc.recordable_count, 0)::int     AS recordable_count,
     COALESCE(inc.dart_count, 0)::int           AS dart_count,
     COALESCE(hrs.hours_worked, 0)::numeric     AS hours_worked
   FROM months m
   LEFT JOIN inc ON inc.tenant_id = m.tenant_id AND inc.month = m.month
   LEFT JOIN hrs ON hrs.tenant_id = m.tenant_id AND hrs.month = m.month`,

  // Daily vehicle-log detail with driver, vehicle, site and source metadata
  // baked in for the native report engine. Totals use persisted km when
  // present, otherwise derive from business/personal or odometer fields.
  `CREATE OR REPLACE VIEW report_vehicle_log_entries AS
   SELECT
     tl.id                                  AS id,
     tl.tenant_id                           AS tenant_id,
     tl.entry_date                          AS entry_date,
     date_trunc('month', tl.entry_date)::date AS month,
     tl.equipment_item_id                   AS equipment_item_id,
     e.asset_tag                            AS asset_tag,
     e.name                                 AS vehicle_name,
     tl.driver_person_id                    AS driver_person_id,
     p.employee_no                          AS employee_no,
     CASE WHEN p.id IS NULL THEN NULL
          ELSE p.first_name || ' ' || p.last_name END AS driver_name,
     tl.entry_mode                          AS entry_mode,
     tl.start_odometer                      AS start_odometer,
     tl.end_odometer                        AS end_odometer,
     tl.business_km                         AS business_km,
     tl.personal_km                         AS personal_km,
     tl.km_driven                           AS km_driven,
     CASE
       WHEN tl.km_driven IS NOT NULL THEN tl.km_driven
       WHEN tl.business_km IS NOT NULL OR tl.personal_km IS NOT NULL
         THEN COALESCE(tl.business_km, 0) + COALESCE(tl.personal_km, 0)
       WHEN tl.start_odometer IS NOT NULL AND tl.end_odometer IS NOT NULL
         THEN GREATEST(tl.end_odometer - tl.start_odometer, 0)
       ELSE NULL
     END                                    AS total_km,
     tl.site_org_unit_id                    AS site_org_unit_id,
     site.code                              AS site_code,
     site.name                              AS site_name,
     COALESCE(site.name, tl.other_destination) AS destination,
     tl.other_destination                   AS other_destination,
     tl.import_status                       AS import_status,
     sc.connector_key                       AS source_system,
     sc.name                                AS source_name,
     tl.import_meta->>'sourceLabel'         AS source_label,
     tl.source_external_id                  AS source_external_id,
     tl.imported_at                         AS imported_at,
     tl.created_at                          AS created_at,
     tl.updated_at                          AS updated_at
   FROM truck_log_entries tl
   JOIN equipment_items e ON e.id = tl.equipment_item_id AND e.tenant_id = tl.tenant_id
   LEFT JOIN people p ON p.id = tl.driver_person_id AND p.tenant_id = tl.tenant_id
   LEFT JOIN org_units site ON site.id = tl.site_org_unit_id AND site.tenant_id = tl.tenant_id
   LEFT JOIN sync_connections sc ON sc.id = tl.source_connection_id AND sc.tenant_id = tl.tenant_id
   WHERE e.deleted_at IS NULL`,

  // Monthly driver × vehicle rollup for summaries, exports and dashboard
  // diagnostics. This keeps the old annual/monthly truck-log summary shape
  // available through the native report engine instead of bespoke SQL.
  `CREATE OR REPLACE VIEW report_vehicle_log_monthly AS
   SELECT
     (tenant_id::text || ':' || equipment_item_id::text || ':' ||
      COALESCE(driver_person_id::text, 'none') || ':' || month::text) AS id,
     tenant_id,
     month,
     equipment_item_id,
     asset_tag,
     vehicle_name,
     driver_person_id,
     employee_no,
     driver_name,
     COUNT(DISTINCT entry_date)::int          AS logged_days,
     COUNT(*) FILTER (WHERE total_km IS NOT NULL)::int AS km_days,
     COALESCE(SUM(business_km), 0)::int       AS business_km,
     COALESCE(SUM(personal_km), 0)::int       AS personal_km,
     COALESCE(SUM(total_km), 0)::int          AS total_km,
     COUNT(*) FILTER (WHERE import_status = 'imported')::int AS imported_days,
     COUNT(*) FILTER (WHERE import_status = 'manual')::int   AS manual_days,
     MIN(start_odometer)                      AS first_odometer,
     MAX(end_odometer)                        AS last_odometer,
     COUNT(DISTINCT site_org_unit_id) FILTER (WHERE site_org_unit_id IS NOT NULL)::int AS site_count
   FROM report_vehicle_log_entries
   GROUP BY
     tenant_id,
     month,
     equipment_item_id,
     asset_tag,
     vehicle_name,
     driver_person_id,
     employee_no,
     driver_name`,

  // Fleet register — one row per (non-deleted) asset with type/site/holder names
  // baked in plus YTD distance (km). OPERATIONAL ONLY: equipment
  // financials (rates, expenses, purchase price, ROI, project charges) are owned by
  // a separate financial system, not this app. Drives the Fleet, Upcoming-inspection
  // and Upcoming-oil-change reports. All base tables are FORCE-RLS, so every row is
  // tenant-scoped by app.tenant_id; the explicit tenant equality on each join keeps
  // the projection within a tenant.
  `CREATE OR REPLACE VIEW report_equipment_fleet AS
   SELECT
     e.id                                 AS id,
     e.tenant_id                          AS tenant_id,
     e.asset_tag                          AS asset_tag,
     e.name                               AS name,
     e.serial_number                      AS serial_number,
     e.status                             AS status,
     t.name                               AS equipment_type,
     type_category.name                   AS type_category,
     e.current_site_org_unit_id           AS current_site_org_unit_id,
     site.name                            AS site_name,
     CASE WHEN holder.id IS NULL THEN NULL
          ELSE holder.first_name || ' ' || holder.last_name END AS holder_name,
     e.is_missing                         AS is_missing,
     e.manufacturer                       AS manufacturer,
     e.model                              AS model,
     e.purchase_price                     AS purchase_price,
     e.ownership                          AS ownership,
     sched.last_inspection_on             AS last_inspection_on,
     sched.next_inspection_due            AS next_inspection_due,
     coalesce(oil.requires_oil_change,false) AS requires_oil_change,
     oil.last_oil_change_on               AS last_oil_change_on,
     oil.next_oil_change_due              AS next_oil_change_due,
     oil.oil_change_interval_months       AS oil_change_interval_months,
     e.purchase_date                      AS purchase_date,
     usage.km_ytd                         AS km_ytd
   FROM equipment_items e
   LEFT JOIN LATERAL (
     SELECT bool_or(p.is_active) AS requires_oil_change,
       max(p.last_completed_on) AS last_oil_change_on,
       min((r.value->>'dueOn')::date) FILTER (WHERE p.is_active AND r.value->>'kind'='calendar') AS next_oil_change_due,
       min((r.value->>'every')::integer) FILTER (WHERE p.is_active AND r.value->>'kind'='calendar' AND r.value->>'unit'='month') AS oil_change_interval_months
     FROM equipment_service_plans p
     CROSS JOIN LATERAL jsonb_array_elements(p.rules) r(value)
     WHERE p.tenant_id=e.tenant_id AND p.equipment_item_id=e.id AND p.category='oil_change'
   ) oil ON true
   LEFT JOIN equipment_types t ON t.id = e.type_id AND t.tenant_id = e.tenant_id
   LEFT JOIN equipment_categories type_category
     ON type_category.id = e.category_id AND type_category.tenant_id = e.tenant_id
   LEFT JOIN org_units site ON site.id = e.current_site_org_unit_id AND site.tenant_id = e.tenant_id
   LEFT JOIN people holder ON holder.id = e.current_holder_person_id AND holder.tenant_id = e.tenant_id
   LEFT JOIN LATERAL (
     SELECT s.next_due_on AS next_inspection_due, s.last_completed_on AS last_inspection_on
     FROM equipment_inspection_schedules s
     LEFT JOIN equipment_inspection_types inspection_type
       ON inspection_type.id = s.inspection_type_id AND inspection_type.tenant_id = s.tenant_id
     WHERE s.equipment_item_id = e.id AND s.tenant_id = e.tenant_id AND s.is_active
       AND inspection_type.is_pre_use IS NOT TRUE
     ORDER BY s.next_due_on ASC NULLS LAST, s.last_completed_on DESC NULLS LAST, s.id
     LIMIT 1
   ) sched ON true
   LEFT JOIN LATERAL (
     SELECT
       COALESCE(SUM(tl.km_driven)     FILTER (WHERE tl.entry_date >= date_trunc('year', CURRENT_DATE)::date), 0) AS km_ytd
     FROM truck_log_entries tl
     WHERE tl.equipment_item_id = e.id AND tl.tenant_id = e.tenant_id
   ) usage ON true
   WHERE e.deleted_at IS NULL`,

  `CREATE OR REPLACE VIEW report_equipment_items AS
   SELECT e.*,
     (SELECT min((r.value->>'dueOn')::date)
      FROM equipment_service_plans p CROSS JOIN LATERAL jsonb_array_elements(p.rules) r(value)
      WHERE p.tenant_id=e.tenant_id AND p.equipment_item_id=e.id AND p.is_active
        AND p.category='oil_change' AND r.value->>'kind'='calendar') AS next_oil_change_due
   FROM equipment_items e`,

  // PPE report projection with the legacy filter/group dimensions resolved to
  // readable names. The raw ids remain available for exact runtime filters.
  `CREATE OR REPLACE VIEW report_ppe_items AS
   SELECT
     item.id,
     item.tenant_id,
     item.type_id,
     type.name AS ppe_type,
     item.serial_number,
     item.size,
     item.status,
     item.current_holder_person_id,
     CASE WHEN holder.id IS NULL THEN NULL
          ELSE holder.last_name || ', ' || holder.first_name END AS holder_name,
     holder.department_id,
     department.name AS department_name,
     array_to_string(
       ARRAY(
         SELECT membership.group_id::text
         FROM person_group_memberships membership
         WHERE membership.tenant_id = item.tenant_id
           AND membership.person_id = holder.id
         ORDER BY membership.group_id
       ),
       ','
     ) AS group_id_list,
     item.last_inspection_on,
     item.next_inspection_due,
     item.next_annual_inspection_due,
     item.purchase_date,
     item.expires_on,
     item.metadata,
     item.deleted_at,
     -- New columns stay appended. CREATE OR REPLACE VIEW cannot rename or
     -- insert columns into the installed sequence.
     item.is_draft,
     holder.status AS holder_status,
     holder.employee_no AS holder_employee_no,
     item.last_annual_inspection_on
   FROM ppe_items item
   JOIN ppe_types type
     ON type.id = item.type_id AND type.tenant_id = item.tenant_id
   LEFT JOIN people holder
     ON holder.id = item.current_holder_person_id AND holder.tenant_id = item.tenant_id
   LEFT JOIN departments department
     ON department.id = holder.department_id AND department.tenant_id = item.tenant_id`,

  // Corrective-action projection with owner, department, group, and location
  // dimensions used by the legacy report filters.
  `CREATE OR REPLACE VIEW report_corrective_actions AS
   SELECT
     action.id,
     action.tenant_id,
     action.reference,
     action.title,
     action.description,
     action.severity,
     action.status,
     action.due_on,
     action.assigned_on,
     action.source,
     action.owner_tenant_user_id,
     owner.display_name AS owner_name,
     owner_person.department_id,
     department.name AS department_name,
     array_to_string(
       ARRAY(
         SELECT membership.group_id::text
         FROM person_group_memberships membership
         WHERE membership.tenant_id = action.tenant_id
           AND membership.person_id = owner_person.id
         ORDER BY membership.group_id
       ),
       ','
     ) AS group_id_list,
     action.site_org_unit_id,
     location.name AS location_name,
     action.metadata,
     action.deleted_at
   FROM corrective_actions action
   LEFT JOIN tenant_users owner
     ON owner.id = action.owner_tenant_user_id AND owner.tenant_id = action.tenant_id
   LEFT JOIN people owner_person
     ON owner_person.user_id = owner.user_id
    AND owner_person.tenant_id = action.tenant_id
    AND owner_person.deleted_at IS NULL
   LEFT JOIN departments department
     ON department.id = owner_person.department_id AND department.tenant_id = action.tenant_id
   LEFT JOIN org_units location
     ON location.id = action.site_org_unit_id AND location.tenant_id = action.tenant_id`,

  // Training records with the employee dimensions the report studio needs
  // (department, status, groups). New view — full column order is free.
  `CREATE OR REPLACE VIEW report_training_records AS
   SELECT
     r.id,
     r.tenant_id,
     r.person_id,
     r.course_id,
     r.completed_on,
     r.expires_on,
     r.source,
     r.score,
     r.grade,
     r.deleted_at,
     p.employee_no,
     (p.last_name || ', ' || p.first_name) AS person_name,
     p.status AS person_status,
     p.department_id,
     (SELECT d.name FROM departments d WHERE d.id = p.department_id) AS department_name,
     c.code AS course_code,
     c.name AS course_name,
     array_to_string(
       ARRAY(
         SELECT gm.group_id::text
         FROM person_group_memberships gm
         WHERE gm.tenant_id = p.tenant_id AND gm.person_id = p.id
         ORDER BY gm.group_id
       ),
       ','
     ) AS group_id_list,
     p.location_org_unit_id AS location_id,
     (SELECT l.name FROM org_units l WHERE l.id = p.location_org_unit_id AND l.tenant_id = p.tenant_id) AS location_name
   FROM training_records r
   JOIN people p ON p.id = r.person_id AND p.tenant_id = r.tenant_id
   JOIN training_courses c ON c.id = r.course_id AND c.tenant_id = r.tenant_id
   WHERE p.deleted_at IS NULL
     AND c.deleted_at IS NULL`,
]
