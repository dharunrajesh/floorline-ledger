begin;

create table if not exists public.floorline_visitor_changes (
  id uuid primary key,
  visitor_id uuid not null,
  record_id uuid not null,
  kind text not null check (kind in ('properties', 'deals', 'contacts', 'underwriting', 'leasing', 'assignments')),
  action text not null check (action in ('save', 'delete')),
  data jsonb not null check (jsonb_typeof(data) = 'object'),
  received_at timestamptz not null default now()
);

alter table public.floorline_visitor_changes enable row level security;
revoke all on public.floorline_visitor_changes from public, anon, authenticated;

create or replace function public.submit_floorline_change(submission jsonb)
returns void
language plpgsql
security definer
set search_path = ''
as $function$
begin
  if submission is null or jsonb_typeof(submission) <> 'object'
    or octet_length(submission::text) > 16000 then
    raise exception 'Invalid Floorline submission' using errcode = '22023';
  end if;

  insert into public.floorline_visitor_changes (id, visitor_id, record_id, kind, action, data)
  values (
    (submission->>'id')::uuid,
    (submission->>'visitorId')::uuid,
    (submission->>'recordId')::uuid,
    submission->>'kind',
    submission->>'action',
    submission->'data'
  )
  on conflict (id) do nothing;
end;
$function$;

revoke all on function public.submit_floorline_change(jsonb) from public, anon, authenticated;
grant execute on function public.submit_floorline_change(jsonb) to anon;

commit;
