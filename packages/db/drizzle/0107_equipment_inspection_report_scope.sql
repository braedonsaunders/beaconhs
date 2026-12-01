-- Correct the original default filters where they are still in use. Saved
-- reports can be customized, so leave any other filter tree as saved.
DO $$
DECLARE
  tenant uuid;
  previous_tenant text := current_setting('app.tenant_id', true);
  original_filters constant jsonb := '{"combinator":"and","rules":[{"field":"next_inspection_due","op":"due_within_days","value":30}]}';
  in_service_rule constant jsonb := '{"field":"status","op":"eq","value":"in_service"}';
  original_description constant text := 'Assets whose scheduled inspection is overdue or due within 30 days.';
  corrected_description constant text := 'In-service equipment with an annual or other scheduled inspection overdue or due within 30 days.';
BEGIN
  FOR tenant IN SELECT id FROM tenants LOOP
    PERFORM set_config('app.tenant_id', tenant::text, true);

    UPDATE report_definitions
    SET query = jsonb_set(query, '{filters,rules,1}', in_service_rule),
        description = CASE WHEN description = original_description THEN corrected_description ELSE description END,
        updated_at = now()
    WHERE tenant_id = tenant
      AND seed_key = 'equipment_inspections'
      AND query->>'entity' = 'equipment_fleet'
      AND query->'filters' = original_filters;
  END LOOP;

  PERFORM set_config('app.tenant_id', coalesce(previous_tenant, ''), true);
END $$;
