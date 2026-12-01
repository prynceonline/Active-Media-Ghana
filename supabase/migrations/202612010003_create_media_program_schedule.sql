create table if not exists public.media_program_schedule (
 id uuid primary key default gen_random_uuid(),
 title text not null check (length(trim(title)) between 2 and 160),
 media_type text not null check (media_type in ('tv','radio','network')),
 tv_channel_id uuid null references public.tv_channels(id) on delete set null,
 radio_station_id uuid null references public.radio_stations(id) on delete set null,
 starts_at timestamptz not null,
 ends_at timestamptz not null,
 status text not null default 'scheduled' check (status in ('scheduled','on_air','completed','cancelled')),
 description text null check (description is null or length(description)<=2000),
 created_by uuid not null references auth.users(id),
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now(),
 constraint media_program_schedule_valid_time check (ends_at > starts_at),
 constraint media_program_schedule_one_station check (not (tv_channel_id is not null and radio_station_id is not null)),
 constraint media_program_schedule_type_station check (
  (media_type='tv' and radio_station_id is null) or
  (media_type='radio' and tv_channel_id is null) or
  (media_type='network' and tv_channel_id is null and radio_station_id is null)
 )
);
create index if not exists media_program_schedule_starts_idx on public.media_program_schedule(starts_at);
create index if not exists media_program_schedule_status_idx on public.media_program_schedule(status);
alter table public.media_program_schedule enable row level security;
drop policy if exists media_program_schedule_admin_read on public.media_program_schedule;
create policy media_program_schedule_admin_read on public.media_program_schedule for select to authenticated using (coalesce(auth.jwt()->'app_metadata'->>'role','') in ('admin','super_admin') or coalesce((auth.jwt()->'app_metadata'->'permissions') ? 'media:manage',false));
drop policy if exists media_program_schedule_admin_insert on public.media_program_schedule;
create policy media_program_schedule_admin_insert on public.media_program_schedule for insert to authenticated with check (created_by=auth.uid() and (coalesce(auth.jwt()->'app_metadata'->>'role','') in ('admin','super_admin') or coalesce((auth.jwt()->'app_metadata'->'permissions') ? 'media:manage',false)));
drop policy if exists media_program_schedule_admin_update on public.media_program_schedule;
create policy media_program_schedule_admin_update on public.media_program_schedule for update to authenticated using (coalesce(auth.jwt()->'app_metadata'->>'role','') in ('admin','super_admin') or coalesce((auth.jwt()->'app_metadata'->'permissions') ? 'media:manage',false)) with check (coalesce(auth.jwt()->'app_metadata'->>'role','') in ('admin','super_admin') or coalesce((auth.jwt()->'app_metadata'->'permissions') ? 'media:manage',false));
drop policy if exists media_program_schedule_admin_delete on public.media_program_schedule;
create policy media_program_schedule_admin_delete on public.media_program_schedule for delete to authenticated using (coalesce(auth.jwt()->'app_metadata'->>'role','') in ('admin','super_admin') or coalesce((auth.jwt()->'app_metadata'->'permissions') ? 'media:manage',false));
grant select,insert,update,delete on public.media_program_schedule to authenticated;