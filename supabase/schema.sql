-- Run this SQL in your Supabase project's SQL Editor (Dashboard -> SQL Editor -> New query).

create table if not exists public.user_states (
  user_id uuid primary key references auth.users(id) on delete cascade,
  state jsonb not null,
  updated_at timestamptz not null default now()
);

alter table public.user_states enable row level security;

create policy "Users can read own state"
  on public.user_states
  for select
  using (auth.uid() = user_id);

create policy "Users can insert own state"
  on public.user_states
  for insert
  with check (auth.uid() = user_id);

create policy "Users can update own state"
  on public.user_states
  for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "Users can delete own state"
  on public.user_states
  for delete
  using (auth.uid() = user_id);

create or replace function public.set_user_states_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_user_states_updated_at on public.user_states;
create trigger trg_user_states_updated_at
  before update on public.user_states
  for each row
  execute function public.set_user_states_updated_at();
