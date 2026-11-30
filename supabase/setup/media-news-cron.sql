-- Run after creating the three Vault secrets described in docs/GLOBAL-NEWS-INTELLIGENCE.md.
select cron.schedule(
  'active-media-news-rss-collector',
  '*/15 * * * *',
  $job$
    select net.http_post(
      url := (select decrypted_secret from vault.decrypted_secrets where name='media_news_project_url') || '/functions/v1/media-news-ingest',
      headers := jsonb_build_object(
        'Content-Type','application/json',
        'apikey',(select decrypted_secret from vault.decrypted_secrets where name='media_news_anon_key'),
        'Authorization','Bearer ' || (select decrypted_secret from vault.decrypted_secrets where name='media_news_anon_key'),
        'x-media-cron-secret',(select decrypted_secret from vault.decrypted_secrets where name='media_news_ingest_secret')
      ),
      body := jsonb_build_object('trigger','scheduled'),
      timeout_milliseconds := 10000
    );
  $job$
) as job_id;
