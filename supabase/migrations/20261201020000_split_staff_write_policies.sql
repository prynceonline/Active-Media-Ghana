-- Reduce overlapping permissive SELECT policies without changing who can read or manage records.
-- Public/staff read policies remain unchanged. Staff write permissions are split by command.
begin;

drop policy if exists ads_staff_manage on public.ad_campaigns;
create policy ads_staff_insert on public.ad_campaigns for insert to authenticated
  with check (private.media_has_role(array['admin']::text[]));
create policy ads_staff_update on public.ad_campaigns for update to authenticated
  using (private.media_has_role(array['admin']::text[]))
  with check (private.media_has_role(array['admin']::text[]));
create policy ads_staff_delete on public.ad_campaigns for delete to authenticated
  using (private.media_has_role(array['admin']::text[]));

drop policy if exists cinema_staff_manage on public.cinema_titles;
create policy cinema_staff_insert on public.cinema_titles for insert to authenticated
  with check (private.media_has_role(array['admin','editor','producer']::text[]));
create policy cinema_staff_update on public.cinema_titles for update to authenticated
  using (private.media_has_role(array['admin','editor','producer']::text[]))
  with check (private.media_has_role(array['admin','editor','producer']::text[]));
create policy cinema_staff_delete on public.cinema_titles for delete to authenticated
  using (private.media_has_role(array['admin','editor','producer']::text[]));

drop policy if exists live_staff_manage on public.live_streams;
create policy live_staff_insert on public.live_streams for insert to authenticated
  with check (private.media_has_role(array['admin','producer']::text[]));
create policy live_staff_update on public.live_streams for update to authenticated
  using (private.media_has_role(array['admin','producer']::text[]))
  with check (private.media_has_role(array['admin','producer']::text[]));
create policy live_staff_delete on public.live_streams for delete to authenticated
  using (private.media_has_role(array['admin','producer']::text[]));

drop policy if exists assets_staff_manage on public.media_assets;
create policy assets_staff_insert on public.media_assets for insert to authenticated
  with check (private.media_has_role(array['admin','editor','producer']::text[]));
create policy assets_staff_update on public.media_assets for update to authenticated
  using (private.media_has_role(array['admin','editor','producer']::text[]))
  with check (private.media_has_role(array['admin','editor','producer']::text[]));
create policy assets_staff_delete on public.media_assets for delete to authenticated
  using (private.media_has_role(array['admin','editor','producer']::text[]));

drop policy if exists news_staff_manage on public.news_articles;
create policy news_staff_insert on public.news_articles for insert to authenticated
  with check (private.media_has_role(array['admin','editor']::text[]));
create policy news_staff_update on public.news_articles for update to authenticated
  using (private.media_has_role(array['admin','editor']::text[]))
  with check (private.media_has_role(array['admin','editor']::text[]));
create policy news_staff_delete on public.news_articles for delete to authenticated
  using (private.media_has_role(array['admin','editor']::text[]));

drop policy if exists radio_staff_manage on public.radio_stations;
create policy radio_staff_insert on public.radio_stations for insert to authenticated
  with check (private.media_has_role(array['admin','editor']::text[]));
create policy radio_staff_update on public.radio_stations for update to authenticated
  using (private.media_has_role(array['admin','editor']::text[]))
  with check (private.media_has_role(array['admin','editor']::text[]));
create policy radio_staff_delete on public.radio_stations for delete to authenticated
  using (private.media_has_role(array['admin','editor']::text[]));

drop policy if exists tv_staff_manage on public.tv_channels;
create policy tv_staff_insert on public.tv_channels for insert to authenticated
  with check (private.media_has_role(array['admin','editor']::text[]));
create policy tv_staff_update on public.tv_channels for update to authenticated
  using (private.media_has_role(array['admin','editor']::text[]))
  with check (private.media_has_role(array['admin','editor']::text[]));
create policy tv_staff_delete on public.tv_channels for delete to authenticated
  using (private.media_has_role(array['admin','editor']::text[]));

commit;