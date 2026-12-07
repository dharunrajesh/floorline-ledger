begin;

-- Only the bundled fictional records belong in this public table.
create table if not exists public.floorline_public_snapshot (
  id text primary key check (id = 'default'),
  records jsonb not null check (jsonb_typeof(records) = 'array')
);

alter table public.floorline_public_snapshot enable row level security;
revoke all on public.floorline_public_snapshot from public, anon, authenticated;
grant select on public.floorline_public_snapshot to anon, authenticated;

drop policy if exists "Read fictional Floorline dataset" on public.floorline_public_snapshot;
create policy "Read fictional Floorline dataset"
  on public.floorline_public_snapshot for select
  to anon, authenticated using (id = 'default');

insert into public.floorline_public_snapshot (id, records)
values ('default', $snapshot$
[
  {"id":"fab10000-0000-4000-8000-000000000001","kind":"properties","data":{"name":"Cobalt Business Park","market":"Bengaluru","submarket":"Outer Ring Road","type":"Office","grade":"Grade A","area":148000,"available":46000,"asking":108}},
  {"id":"fab10000-0000-4000-8000-000000000002","kind":"properties","data":{"name":"Monsoon Exchange","market":"Mumbai","submarket":"Bandra Kurla Complex","type":"Office","grade":"Grade A","area":96000,"available":28000,"asking":285}},
  {"id":"fab10000-0000-4000-8000-000000000003","kind":"properties","data":{"name":"Deccan One","market":"Hyderabad","submarket":"HITEC City","type":"Office","grade":"Grade A","area":112000,"available":37000,"asking":82}},
  {"id":"fab10000-0000-4000-8000-000000000004","kind":"properties","data":{"name":"Aravalli Commons","market":"Delhi NCR","submarket":"Golf Course Extension","type":"Mixed-use","grade":"Grade A","area":73500,"available":22000,"asking":119}},
  {"id":"fab10000-0000-4000-8000-000000000005","kind":"properties","data":{"name":"Foundry Logistics Park","market":"Pune","submarket":"Chakan","type":"Industrial","grade":"Grade A","area":124000,"available":52000,"asking":34}},
  {"id":"fab10000-0000-4000-8000-000000000006","kind":"properties","data":{"name":"Coromandel Plaza","market":"Chennai","submarket":"OMR","type":"Office","grade":"Grade A","area":64500,"available":20000,"asking":73}},
  {"id":"fab10000-0000-4000-8000-000000000007","kind":"properties","data":{"name":"Indigo Yard","market":"Bengaluru","submarket":"Whitefield","type":"Office","grade":"Grade A","area":88000,"available":31000,"asking":95}},
  {"id":"fab10000-0000-4000-8000-000000000010","kind":"contacts","data":{"name":"Riya Menon","company":"Northstar Systems","market":"Bengaluru","role":"Tenant","email":"riya@example.com"}},
  {"id":"fab10000-0000-4000-8000-000000000011","kind":"contacts","data":{"name":"Arjun Sethi","company":"Meridian Capital","market":"Mumbai","role":"Investor","email":"arjun@example.com"}},
  {"id":"fab10000-0000-4000-8000-000000000012","kind":"contacts","data":{"name":"Kavya Rao","company":"Alder Logistics","market":"Pune","role":"Tenant","email":"kavya@example.com"}},
  {"id":"fab10000-0000-4000-8000-000000000013","kind":"contacts","data":{"name":"Anika Desai","company":"Atlas Finserv","market":"Hyderabad","role":"Tenant","email":"anika@example.com"}},
  {"id":"fab10000-0000-4000-8000-000000000020","kind":"deals","data":{"name":"Northstar GCC expansion","market":"Bengaluru","propertyId":"fab10000-0000-4000-8000-000000000001","contactId":"fab10000-0000-4000-8000-000000000010","area":32000,"budget":125,"value":48000000,"stage":"Negotiation"}},
  {"id":"fab10000-0000-4000-8000-000000000021","kind":"deals","data":{"name":"Meridian BKC mandate","market":"Mumbai","propertyId":"fab10000-0000-4000-8000-000000000002","contactId":"fab10000-0000-4000-8000-000000000011","area":18000,"budget":300,"value":32000000,"stage":"Proposal"}},
  {"id":"fab10000-0000-4000-8000-000000000022","kind":"deals","data":{"name":"Atlas Finserv office search","market":"Hyderabad","propertyId":"fab10000-0000-4000-8000-000000000003","contactId":"fab10000-0000-4000-8000-000000000013","area":14000,"budget":90,"value":18500000,"stage":"Tour"}},
  {"id":"fab10000-0000-4000-8000-000000000023","kind":"deals","data":{"name":"Alder distribution hub","market":"Pune","contactId":"fab10000-0000-4000-8000-000000000012","area":39000,"budget":40,"value":17400000,"stage":"Lead"}},
  {"id":"fab10000-0000-4000-8000-000000000024","kind":"deals","data":{"name":"Coromandel floor 3 renewal","market":"Chennai","propertyId":"fab10000-0000-4000-8000-000000000006","area":16000,"budget":77,"value":8400000,"stage":"Won"}},
  {"id":"fab10000-0000-4000-8000-000000000030","kind":"leasing","data":{"name":"Northstar Systems · Floor 8","propertyId":"fab10000-0000-4000-8000-000000000001","contactId":"fab10000-0000-4000-8000-000000000010","area":24000,"rate":102,"cam":14,"escalation":5,"deposit":6,"starts":"2024-03-01","ends":"2027-02-28","status":"Renewal"}},
  {"id":"fab10000-0000-4000-8000-000000000031","kind":"leasing","data":{"name":"Atlas Finserv · Floor 4","propertyId":"fab10000-0000-4000-8000-000000000003","contactId":"fab10000-0000-4000-8000-000000000013","area":12000,"rate":79,"cam":12,"escalation":5,"deposit":6,"starts":"2026-10-01","ends":"2029-09-30","status":"Active"}},
  {"id":"fab10000-0000-4000-8000-000000000032","kind":"leasing","data":{"name":"Alder · Chakan Warehouse","propertyId":"fab10000-0000-4000-8000-000000000005","contactId":"fab10000-0000-4000-8000-000000000012","area":39000,"rate":34,"cam":4,"escalation":5,"deposit":4,"starts":"2027-01-01","ends":"2030-12-31","status":"Draft"}},
  {"id":"fab10000-0000-4000-8000-000000000040","kind":"assignments","data":{"name":"Send Northstar revised LOI","dealId":"fab10000-0000-4000-8000-000000000020","contactId":"fab10000-0000-4000-8000-000000000010","assignee":"Aditi Shah","due":"2026-12-10","priority":"High","status":"In progress"}},
  {"id":"fab10000-0000-4000-8000-000000000041","kind":"assignments","data":{"name":"Confirm BKC site tour","dealId":"fab10000-0000-4000-8000-000000000021","contactId":"fab10000-0000-4000-8000-000000000011","assignee":"Kabir Mehta","due":"2026-12-14","priority":"Normal","status":"To do"}},
  {"id":"fab10000-0000-4000-8000-000000000042","kind":"assignments","data":{"name":"Review Alder shortlist","dealId":"fab10000-0000-4000-8000-000000000023","contactId":"fab10000-0000-4000-8000-000000000012","assignee":"Aditi Shah","due":"2026-12-15","priority":"Normal","status":"To do"}},
  {"id":"fab10000-0000-4000-8000-000000000050","kind":"underwriting","data":{"name":"Cobalt Business Park · Stabilised","propertyId":"fab10000-0000-4000-8000-000000000001","rent":172800000,"vacancy":7,"expenses":24500000,"price":1720000000}}
]
$snapshot$::jsonb)
on conflict (id) do nothing;

commit;
