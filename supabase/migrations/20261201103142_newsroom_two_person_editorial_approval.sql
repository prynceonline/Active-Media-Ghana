-- Two-person editorial approval for MEDIA ACTIVE GHANA.
-- Editors may prepare and submit stories for review; only administrators may publish or archive.
create or replace function private.guard_news_article_publish()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $function$
declare
  is_admin boolean := private.media_has_role(array['admin']::text[]);
begin
  if new.status = 'published' and not is_admin then
    raise exception 'Only an administrator can publish a newsroom article.' using errcode = '42501';
  end if;
  if new.status = 'archived' and not is_admin then
    raise exception 'Only an administrator can archive a newsroom article.' using errcode = '42501';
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

drop trigger if exists news_article_publish_guard on public.news_articles;
create trigger news_article_publish_guard before insert or update on public.news_articles
for each row execute function private.guard_news_article_publish();

create or replace function private.audit_news_article_change()
returns trigger
language plpgsql
security definer
set search_path = ''
as $function$
begin
  insert into public.media_audit_log(actor_id, action, resource_type, resource_id, details)
  values (
    auth.uid(),
    case
      when tg_op = 'INSERT' then 'news_article_created'
      when new.status = 'published' and old.status is distinct from new.status then 'news_article_published'
      when new.status = 'review' and old.status is distinct from new.status then 'news_article_submitted_for_review'
      else 'news_article_updated'
    end,
    'news_article', new.id::text,
    jsonb_build_object(
      'from_status', case when tg_op = 'INSERT' then null else old.status end,
      'to_status', new.status, 'headline', new.headline
    )
  );
  return new;
end;
$function$;
revoke all on function private.audit_news_article_change() from public, anon, authenticated;
drop trigger if exists news_article_audit on public.news_articles;
create trigger news_article_audit after insert or update on public.news_articles
for each row execute function private.audit_news_article_change();
