-- ==================================================================
-- Roadmap DAG Viewer — collaborative progress schema
-- Run this whole file once in the Supabase SQL Editor.
-- (It is safe to re-run: statements are written to be idempotent.)
-- ==================================================================
--
-- Design notes (deliberate — see DEPLOYMENT.md / README.md):
--
--   * ONE table only. The roadmap itself (386 nodes, edges, paths,
--     BIL/MAK weights…) stays in the static files data/roadmap.json
--     and data/paths.json. This table is just a tiny mutable
--     "progress overlay": a row exists only for nodes someone has
--     actually touched. No row = the viewer falls back to the static
--     baseline status (✅ -> done, 🟡 -> in_progress, ❌ -> todo).
--
--   * There is NO authentication in this project. The browser talks
--     to this table with the public anon key. Anyone who has the
--     board URL (and therefore the anon key) could read or modify
--     progress. That is an accepted trade-off for a small private
--     two-person board. Do NOT try to fix this with an auth system.
--
--   * DELETE is intentionally NOT allowed. "Resetting" a node means
--     updating it back to 'todo' (simple last-write-wins model).

create table if not exists public.roadmap_progress (
  node_id         text primary key,
  progress_status text not null default 'todo',
  note            text not null default '',
  updated_by      text not null default '',
  updated_at      timestamptz not null default now(),

  -- Keep junk out even without auth: whitelist statuses, cap sizes.
  constraint roadmap_progress_status_check
    check (progress_status in ('todo', 'in_progress', 'blocked', 'done')),
  constraint roadmap_progress_node_id_len
    check (char_length(node_id) between 1 and 64),
  constraint roadmap_progress_note_len
    check (char_length(note) <= 2000),
  constraint roadmap_progress_updated_by_len
    check (char_length(updated_by) <= 80)
);

-- The primary key on node_id is also the only index this board needs
-- (lookups and upserts are always by node_id; full-table select is ~386
-- rows at the absolute maximum).

-- ------------------------------------------------------------------
-- updated_at is always stamped server-side, so clients cannot fake it
-- ------------------------------------------------------------------
create or replace function public.roadmap_progress_touch()
returns trigger
language plpgsql
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

drop trigger if exists roadmap_progress_touch on public.roadmap_progress;
create trigger roadmap_progress_touch
  before insert or update on public.roadmap_progress
  for each row execute function public.roadmap_progress_touch();

-- ------------------------------------------------------------------
-- Row Level Security: anon may SELECT / INSERT / UPDATE, nothing else
-- ------------------------------------------------------------------
alter table public.roadmap_progress enable row level security;

drop policy if exists "anon can read progress"   on public.roadmap_progress;
drop policy if exists "anon can insert progress" on public.roadmap_progress;
drop policy if exists "anon can update progress" on public.roadmap_progress;

create policy "anon can read progress"
  on public.roadmap_progress
  for select
  to anon
  using (true);

create policy "anon can insert progress"
  on public.roadmap_progress
  for insert
  to anon
  with check (true);

create policy "anon can update progress"
  on public.roadmap_progress
  for update
  to anon
  using (true)
  with check (true);

-- No DELETE policy on purpose -> RLS rejects deletes from the browser.
-- Belt and braces: also revoke privileges the board never needs.
revoke delete, truncate, references, trigger
  on public.roadmap_progress
  from anon, authenticated;

-- ------------------------------------------------------------------
-- Realtime: broadcast INSERT/UPDATE ("Postgres Changes") to browsers
-- ------------------------------------------------------------------
do $$
begin
  alter publication supabase_realtime add table public.roadmap_progress;
exception
  when duplicate_object then null; -- already in the publication, fine
end $$;
