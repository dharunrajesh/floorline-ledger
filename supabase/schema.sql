create table public.floorline_records (
  id uuid primary key,
  owner uuid not null references auth.users(id) on delete cascade,
  kind text not null check (kind in ('properties', 'deals', 'contacts', 'underwriting', 'leasing', 'assignments')),
  data jsonb not null check (jsonb_typeof(data) = 'object'),
  updated_at timestamptz not null default now()
);
create index floorline_records_owner_kind on public.floorline_records(owner, kind);
alter table public.floorline_records enable row level security;
revoke all on public.floorline_records from anon, authenticated;
grant select, insert, update, delete on public.floorline_records to authenticated;
create policy "Manage own workspace records" on public.floorline_records
for all to authenticated using ((select auth.uid()) = owner)
with check ((select auth.uid()) = owner);
