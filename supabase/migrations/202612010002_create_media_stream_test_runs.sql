create table if not exists public.media_stream_test_runs (
  id uuid primary key default gen_random_uuid(),
  candidate_id uuid references public.media_station_candidates(id) on delete set null,
  tested_by uuid not null references auth.users(id) on delete cascade,
  tested_at timestamptz not null default now(),
  outcome text not null check (outcome in ('playable','unavailable','unsupported','timeout','cors_blocked','error')),
  detected_format text,
  media_type text not null check (media_type in ('tv','radio')),
  latency_ms integer check (latency_ms is null or latency_ms >= 0),
  duration_ms integer not null check (duration_ms >= 0),
  error_detail text,
  user_agent text
);
create index if not exists media_stream_test_runs_candidate_tested_idx
  on public.media_stream_test_runs(candidate_id, tested_at desc);
alter table public.media_stream_test_runs enable row level security;
drop policy if exists media_stream_test_runs_admin_read on public.media_stream_test_runs;
create policy media_stream_test_runs_admin_read
  on public.media_stream_test_runs for select to authenticated
  using (
    coalesce(auth.jwt() -> 'app_metadata' ->> 'role', '') in ('admin','super_admin')
    or coalesce((auth.jwt() -> 'app_metadata' -> 'permissions') ? 'media:manage', false)
  );
drop policy if exists media_stream_test_runs_admin_insert on public.media_stream_test_runs;
create policy media_stream_test_runs_admin_insert
  on public.media_stream_test_runs for insert to authenticated
  with check (
    tested_by = auth.uid()
    and (
      coalesce(auth.jwt() -> 'app_metadata' ->> 'role', '') in ('admin','super_admin')
      or coalesce((auth.jwt() -> 'app_metadata' -> 'permissions') ? 'media:manage', false)
    )
  );
comment on table public.media_stream_test_runs is
'Browser-observed stream test results. Does not certify rebroadcast rights or guarantee availability to every viewer.';
