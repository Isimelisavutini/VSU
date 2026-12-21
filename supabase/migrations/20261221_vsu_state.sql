-- VSU: one row of app data per signed-in user, private to that user.
-- Safe to run in the existing virtual-city Supabase project: it only adds this table.
create table if not exists public.vsu_state (
  user_id uuid primary key references auth.users (id) on delete cascade,
  data jsonb not null,
  updated_at timestamptz not null default now()
);

alter table public.vsu_state enable row level security;

create policy "vsu_state owner read" on public.vsu_state
  for select using (auth.uid() = user_id);
create policy "vsu_state owner insert" on public.vsu_state
  for insert with check (auth.uid() = user_id);
create policy "vsu_state owner update" on public.vsu_state
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
