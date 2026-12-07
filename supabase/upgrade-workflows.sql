alter table public.floorline_records
  drop constraint floorline_records_kind_check,
  add constraint floorline_records_kind_check
    check (kind in ('properties', 'deals', 'contacts', 'underwriting', 'leasing', 'assignments'));
