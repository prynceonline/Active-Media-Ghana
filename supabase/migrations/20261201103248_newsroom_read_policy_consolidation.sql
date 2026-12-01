-- Avoid overlapping authenticated SELECT policies while retaining public story visibility.
drop policy if exists news_public_read on public.news_articles;
drop policy if exists news_staff_read on public.news_articles;
create policy news_public_read on public.news_articles for select to anon
using (status = 'published');
create policy news_authenticated_read on public.news_articles for select to authenticated
using (status = 'published' or private.media_has_role(array['admin','editor']::text[]));
