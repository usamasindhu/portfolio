-- Portfolio Dungeon — leaderboard + ghost storage
-- Run this in the Supabase SQL editor (or via `supabase db push`).
--
-- Writes happen exclusively through the Next.js API route using the SERVICE
-- ROLE key (which bypasses RLS). The anon key is granted read-only access so a
-- browser client could subscribe to the board directly if desired.

create table if not exists public.leaderboard_entries (
  id             text primary key,            -- anonymous client id (dedupe: best per client)
  name           text not null,
  score          integer not null,
  time_ms        integer not null,
  rank           text not null default 'D',
  trials_cleared integer not null default 0,
  completion     real not null default 0,
  deaths         integer not null default 0,
  checkpoints    jsonb,                        -- sparse ghost: [{atMs,label}]
  created_at     timestamptz not null default now()
);

create index if not exists leaderboard_entries_score_idx
  on public.leaderboard_entries (score desc, time_ms asc);

alter table public.leaderboard_entries enable row level security;

-- Public read access (anon + authenticated). No public write policy, so the
-- only way to write is the service-role key used server-side.
drop policy if exists "leaderboard public read" on public.leaderboard_entries;
create policy "leaderboard public read"
  on public.leaderboard_entries
  for select
  using (true);
