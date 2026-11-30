create or replace view public.media_news_coverage_metrics
with (security_invoker = true)
as
with ghana_regions(region_name) as (
  values ('Ahafo'),('Ashanti'),('Bono'),('Bono East'),('Central'),('Eastern'),
    ('Greater Accra'),('North East'),('Northern'),('Oti'),('Savannah'),
    ('Upper East'),('Upper West'),('Volta'),('Western'),('Western North')
),
ghana_coverage as (
  select 'Ghana region'::text dimension_type, r.region_name dimension_value,
         count(i.id)::bigint story_count, max(i.published_at) latest_story_at
  from ghana_regions r
  left join public.media_news_items i
    on lower(trim(coalesce(i.region,'')))=lower(r.region_name)
  group by r.region_name
),
other_regions as (
  select 'Other / unclassified region'::text dimension_type,
         coalesce(nullif(trim(i.region),''),'Unclassified') dimension_value,
         count(*)::bigint story_count, max(i.published_at) latest_story_at
  from public.media_news_items i
  where not exists (select 1 from ghana_regions r
    where lower(trim(coalesce(i.region,'')))=lower(r.region_name))
  group by coalesce(nullif(trim(i.region),''),'Unclassified')
),
topics as (
  select 'Topic'::text dimension_type,
         coalesce(nullif(trim(topic),''),'Unclassified') dimension_value,
         count(*)::bigint story_count, max(published_at) latest_story_at
  from public.media_news_items group by coalesce(nullif(trim(topic),''),'Unclassified')
),
review_states as (
  select 'Editorial status'::text dimension_type,
         coalesce(nullif(trim(review_status),''),'Unclassified') dimension_value,
         count(*)::bigint story_count, max(published_at) latest_story_at
  from public.media_news_items group by coalesce(nullif(trim(review_status),''),'Unclassified')
),
active_sources as (
  select 'Active source region'::text dimension_type,
         coalesce(nullif(trim(region),''),'Unclassified') dimension_value,
         count(*)::bigint story_count, max(last_fetched_at) latest_story_at
  from public.media_news_sources where is_active=true
  group by coalesce(nullif(trim(region),''),'Unclassified')
),
candidate_states as (
  select 'Source candidate status'::text dimension_type,
         concat(verification_status,' / ',permission_status,' / ',editorial_status) dimension_value,
         count(*)::bigint story_count, max(updated_at) latest_story_at
  from public.media_news_source_candidates
  group by verification_status,permission_status,editorial_status
)
select * from ghana_coverage
union all select * from other_regions
union all select * from topics
union all select * from review_states
union all select * from active_sources
union all select * from candidate_states;

revoke all on public.media_news_coverage_metrics from public, anon;
grant select on public.media_news_coverage_metrics to authenticated;

comment on view public.media_news_coverage_metrics is
'Staff-only security-invoker metrics for Ghana regions, other regions, topics, editorial states, active source regions and candidate governance. No geographic inference is performed.';
