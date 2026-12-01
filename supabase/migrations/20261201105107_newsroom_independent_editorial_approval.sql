-- Require a different staff member to approve an editor's story.
-- Record the approver and timestamp, and allow administrator corrections to remain published.
alter table public.news_articles
  add column if not exists approved_by uuid references auth.users(id) on delete set null,
  add column if not exists approved_at timestamptz;

create or replace function private.guard_news_article_publish()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $function$
declare
  is_admin boolean := private.media_has_role(array['admin']::text[]);
begin
  if new.status in ('published', 'archived') and not is_admin then
    raise exception 'Only an administrator can publish or archive a newsroom article.'
      using errcode = '42501';
  end if;

  if tg_op = 'INSERT' and new.status = 'published' then
    raise exception 'New stories must be created as drafts and pass editorial review before publication.'
      using errcode = '23514';
  end if;

  if tg_op = 'UPDATE' and new.status = 'published' and old.status is distinct from 'published' then
    if old.status <> 'review' then
      raise exception 'An administrator may publish only a story submitted for editorial review.'
        using errcode = '23514';
    end if;
    if new.author_id is null or new.author_id = auth.uid() then
      raise exception 'A different administrator must approve the story; authors cannot approve their own work.'
        using errcode = '42501';
    end if;
    if length(btrim(coalesce(new.headline, ''))) < 10
       or length(btrim(coalesce(new.summary, ''))) < 20
       or length(btrim(coalesce(new.body, ''))) < 80
       or coalesce(new.source_url, '') !~ '^https://[^[:space:]]+$' then
      raise exception 'Publishing requires a complete headline, summary, original report and HTTPS source.'
        using errcode = '23514';
    end if;
    new.approved_by := auth.uid();
    new.approved_at := now();
    if new.published_at is null then new.published_at := now(); end if;
  elsif new.status = 'published' then
    -- Published-story corrections remain administrator-only and preserve the original approval record.
    if new.approved_by is null then new.approved_by := auth.uid(); end if;
    if new.approved_at is null then new.approved_at := now(); end if;
  else
    new.approved_by := null;
    new.approved_at := null;
    new.published_at := null;
  end if;

  if tg_op = 'UPDATE' and old.status = 'published' and not is_admin then
    raise exception 'Only an administrator can edit a published newsroom article.'
      using errcode = '42501';
  end if;

  new.updated_at := now();
  return new;
end;
$function$;
