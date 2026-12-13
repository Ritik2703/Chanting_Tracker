-- Run once in Supabase: SQL Editor > New query > Run
create table if not exists public.rounds (
  id uuid primary key,
  user_id uuid not null references auth.users on delete cascade,
  ts timestamptz not null,
  m text
);
create index if not exists rounds_user_ts on public.rounds (user_id, ts);
alter table public.rounds enable row level security;
create policy "own rounds" on public.rounds for all
  using (auth.uid() = user_id) with check (auth.uid() = user_id);

create table if not exists public.user_settings (
  user_id uuid primary key references auth.users on delete cascade,
  data jsonb not null default '{}',
  updated_at timestamptz default now()
);
alter table public.user_settings enable row level security;
create policy "own settings" on public.user_settings for all
  using (auth.uid() = user_id) with check (auth.uid() = user_id);

create table if not exists public.feedback (
  id bigint generated always as identity primary key,
  user_id uuid,
  text text not null,
  lang text,
  created_at timestamptz default now()
);
alter table public.feedback enable row level security;
create policy "anyone can send feedback" on public.feedback for insert with check (true);
