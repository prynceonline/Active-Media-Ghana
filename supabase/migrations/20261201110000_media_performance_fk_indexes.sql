-- Cover foreign-key columns used by schedule, verification and stream-test records.
-- Non-destructive: preserve all existing records and indexes.
create index if not exists media_program_schedule_created_by_idx
  on public.media_program_schedule (created_by);

create index if not exists media_program_schedule_radio_station_id_idx
  on public.media_program_schedule (radio_station_id);

create index if not exists media_program_schedule_tv_channel_id_idx
  on public.media_program_schedule (tv_channel_id);

create index if not exists media_station_verification_checks_created_by_idx
  on public.media_station_verification_checks (created_by);

create index if not exists media_stream_test_runs_tested_by_idx
  on public.media_stream_test_runs (tested_by);
