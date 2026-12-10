create table public.pasaprueba_checklists (
  demo_id uuid primary key,
  items jsonb not null,
  constraint pasaprueba_items_array check (
    case when jsonb_typeof(items) = 'array'
      then jsonb_array_length(items) = 4 and octet_length(items::text) <= 8192
      else false end
  )
);
alter table public.pasaprueba_checklists enable row level security;
revoke all on table public.pasaprueba_checklists from public, anon, authenticated;
grant select, insert, update(items) on table public.pasaprueba_checklists to anon;
create policy pasaprueba_read_own on public.pasaprueba_checklists for select to anon
  using (demo_id::text = (current_setting('request.headers', true)::jsonb ->> 'x-demo-id'));
create policy pasaprueba_create_own on public.pasaprueba_checklists for insert to anon
  with check (demo_id::text = (current_setting('request.headers', true)::jsonb ->> 'x-demo-id'));
create policy pasaprueba_update_own on public.pasaprueba_checklists for update to anon
  using (demo_id::text = (current_setting('request.headers', true)::jsonb ->> 'x-demo-id'))
  with check (demo_id::text = (current_setting('request.headers', true)::jsonb ->> 'x-demo-id'));