-- Editors can see the queue and manage only their own drafts.
-- Administrators alone can publish, archive, edit published stories, or delete stories.
drop policy if exists news_staff_read on public.news_articles;
create policy news_staff_read on public.news_articles for select to authenticated
using (private.media_has_role(array['admin','editor']::text[]));

drop policy if exists news_staff_insert on public.news_articles;
create policy news_staff_insert on public.news_articles for insert to authenticated
with check (private.media_has_role(array['admin']::text[]) or
  (private.media_has_role(array['editor']::text[]) and author_id = (select auth.uid())));

drop policy if exists news_staff_update on public.news_articles;
create policy news_staff_update on public.news_articles for update to authenticated
using (private.media_has_role(array['admin']::text[]) or
  (private.media_has_role(array['editor']::text[]) and author_id = (select auth.uid())))
with check (private.media_has_role(array['admin']::text[]) or
  (private.media_has_role(array['editor']::text[]) and author_id = (select auth.uid())));

drop policy if exists news_staff_delete on public.news_articles;
create policy news_staff_delete on public.news_articles for delete to authenticated
using (private.media_has_role(array['admin']::text[]));

create or replace function private.guard_news_article_publish()
returns trigger language plpgsql security invoker set search_path = ''
as $function$
declare is_admin boolean := private.media_has_role(array['admin']::text[]);
begin
  if new.status = 'published' and not is_admin then
    raise exception 'Only an administrator can publish a newsroom article.' using errcode = '42501';
  end if;
  if new.status = 'archived' and not is_admin then
    raise exception 'Only an administrator can archive a newsroom article.' using errcode = '42501';
  end if;
  if tg_op = 'INSERT' and new.status = 'published' then
    raise exception 'New stories must be created as drafts and pass editorial review before publication.' using errcode = '23514';
  end if;
  if tg_op = 'UPDATE' and new.status = 'published' and old.status <> 'review' then
    raise exception 'An administrator may publish only a story that has been submitted for review.' using errcode = '23514';
  end if;
  if tg_op = 'UPDATE' and old.status = 'published' and not is_admin then
    raise exception 'Only an administrator can edit a published newsroom article.' using errcode = '42501';
  end if;
  if new.status = 'published' then
    if length(btrim(coalesce(new.headline, ''))) < 10
       or length(btrim(coalesce(new.summary, ''))) < 20
       or length(btrim(coalesce(new.body, ''))) < 80
       or coalesce(new.source_url, '') !~ '^https://[^[:space:]]+$' then
      raise exception 'Publishing requires a complete headline, summary, original report and HTTPS source.' using errcode = '23514';
    end if;
    if new.published_at is null then new.published_at := now(); end if;
  end if;
  new.updated_at := now();
  return new;
end;
$function$;
