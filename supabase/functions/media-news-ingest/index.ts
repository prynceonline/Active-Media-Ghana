import "jsr:@supabase/functions-js/edge-runtime.d.ts";

const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const SERVICE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const ANON_KEY = Deno.env.get("SUPABASE_ANON_KEY")!;
const allowedOrigins = new Set(["https://headless-dxufikficgw-prynceonline-140c.wix-site-host.com"]);

const cors = (origin: string | null) => ({
  "Access-Control-Allow-Origin": origin && allowedOrigins.has(origin) ? origin : "https://headless-dxufikficgw-prynceonline-140c.wix-site-host.com",
  "Access-Control-Allow-Headers": "authorization, apikey, content-type, x-client-info, x-media-cron-secret",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Vary": "Origin",
});
const json = (body: unknown, status = 200, origin: string | null = null) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors(origin), "Content-Type": "application/json" } });

const headers = () => ({ apikey: SERVICE_KEY, Authorization: `Bearer ${SERVICE_KEY}`, "Content-Type": "application/json" });
async function db(path: string, init: RequestInit = {}) {
  const response = await fetch(`${SUPABASE_URL}/rest/v1/${path}`, {
    ...init,
    headers: { ...headers(), ...(init.headers || {}) },
  });
  const body = await response.text();
  if (!response.ok) throw new Error(`Database request failed (${response.status}): ${body.slice(0, 300)}`);
  return body ? JSON.parse(body) : null;
}
async function rpc(name: string, args: Record<string, unknown> = {}) {
  const response = await fetch(`${SUPABASE_URL}/rest/v1/rpc/${name}`, {
    method: "POST", headers: headers(), body: JSON.stringify(args),
  });
  const body = await response.text();
  if (!response.ok) throw new Error(`RPC ${name} failed (${response.status}): ${body.slice(0, 250)}`);
  return body ? JSON.parse(body) : null;
}
function constantTimeEqual(a: string, b: string) {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}
function validExternalHttps(value: string) {
  try {
    const u = new URL(value);
    if (u.protocol !== "https:" || u.username || u.password) return false;
    const host = u.hostname.toLowerCase();
    if (host === "localhost" || host.endsWith(".localhost") || host.endsWith(".local")) return false;
    if (/^(\d{1,3}\.){3}\d{1,3}$/.test(host) || host.includes(":")) return false;
    return true;
  } catch { return false; }
}
function decodeXml(value: string) {
  return value.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/&#x([\da-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
    .replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"').replace(/&apos;/g, "'")
    .replace(/&nbsp;/g, " ");
}
function tag(xml: string, names: string[]) {
  for (const name of names) {
    const escaped = name.replace(":", "\\:");
    const re = new RegExp(`<(?:[\\w.-]+:)?${escaped}(?:\\s[^>]*)?>([\\s\\S]*?)<\\/(?:[\\w.-]+:)?${escaped}\\s*>`, "i");
    const m = xml.match(re);
    if (m) return decodeXml(m[1]).trim();
  }
  return "";
}
function linkFrom(xml: string) {
  const atom = xml.match(/<link\b[^>]*href=["']([^"']+)["'][^>]*>/i);
  if (atom) return decodeXml(atom[1]).trim();
  return tag(xml, ["link"]);
}
function plainText(html: string) {
  return decodeXml(html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, " ")
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, " ")
    .replace(/<[^>]+>/g, " ").replace(/\s+/g, " ")).slice(0, 5000);
}
function canonical(value: string) {
  try {
    const u = new URL(value);
    if (!validExternalHttps(u.href)) return "";
    u.hash = "";
    for (const k of [...u.searchParams.keys()]) if (/^(utm_|fbclid|gclid)/i.test(k)) u.searchParams.delete(k);
    return u.href;
  } catch { return ""; }
}
async function sha256(value: string) {
  const bytes = new TextEncoder().encode(value);
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return [...new Uint8Array(digest)].map(b => b.toString(16).padStart(2, "0")).join("");
}
function parseFeed(xml: string) {
  if (/<!DOCTYPE|<!ENTITY/i.test(xml)) throw new Error("Feed contains a prohibited document declaration.");
  const blocks = [...xml.matchAll(/<(item|entry)\b[^>]*>([\s\S]*?)<\/\1\s*>/gi)].slice(0, 20);
  return blocks.map(match => {
    const body = match[2];
    const title = plainText(tag(body, ["title"])).slice(0, 500);
    const link = canonical(linkFrom(body));
    const guid = (tag(body, ["guid", "id"]) || link || title).slice(0, 1000);
    const summary = plainText(tag(body, ["description", "summary", "content:encoded", "content"])).slice(0, 4000);
    const author = plainText(tag(body, ["author", "dc:creator"])).slice(0, 250);
    const rawDate = tag(body, ["pubDate", "published", "updated", "date"]);
    const parsedDate = rawDate ? new Date(rawDate) : null;
    const publishedAt = parsedDate && !Number.isNaN(parsedDate.getTime()) ? parsedDate.toISOString() : null;
    return { title, link, guid, summary, author, publishedAt };
  }).filter(item => item.title && item.link && item.guid);
}
async function requireAuthorised(req: Request) {
  const cronSecret = await rpc("media_get_news_ingest_secret");
  const supplied = req.headers.get("x-media-cron-secret") || "";
  if (typeof cronSecret === "string" && supplied && constantTimeEqual(cronSecret, supplied)) return { kind: "scheduler" };
  const auth = req.headers.get("authorization") || "";
  const token = auth.replace(/^Bearer\s+/i, "");
  if (!token) return null;
  const response = await fetch(`${SUPABASE_URL}/auth/v1/user`, {
    headers: { apikey: ANON_KEY, Authorization: `Bearer ${token}` },
  });
  if (!response.ok) return null;
  const user = await response.json();
  const profiles = await db(`media_profiles?user_id=eq.${encodeURIComponent(user.id)}&select=role&limit=1`);
  if (!profiles?.[0] || !["admin", "editor"].includes(profiles[0].role)) return null;
  return { kind: "staff", userId: user.id, role: profiles[0].role };
}

Deno.serve(async (req: Request) => {
  const origin = req.headers.get("origin");
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors(origin) });
  if (req.method !== "POST") return json({ error: "POST required" }, 405, origin);
  if (!SUPABASE_URL || !SERVICE_KEY || !ANON_KEY) return json({ error: "Required Supabase server environment is unavailable." }, 503, origin);

  let actor;
  try { actor = await requireAuthorised(req); }
  catch (error) { console.error("Authorisation check failed", error); return json({ error: "Could not validate the caller." }, 503, origin); }
  if (!actor) return json({ error: "Authorised newsroom editor or scheduler token required." }, 401, origin);

  const lockToken = crypto.randomUUID();
  let locked = false;
  let runId: string | null = null;
  const result = { sourcesChecked: 0, itemsSeen: 0, itemsInserted: 0, duplicatesFlagged: 0, errors: [] as string[] };
  try {
    locked = await rpc("media_acquire_news_ingest_lock", { p_token: lockToken }) === true;
    if (!locked) return json({ status: "already_running", message: "A feed collection run is already active." }, 409, origin);
    const run = await db("media_news_ingestion_runs", {
      method: "POST", headers: { Prefer: "return=representation" },
      body: JSON.stringify({ status: "running", details: { triggeredBy: actor.kind } }),
    });
    runId = run?.[0]?.id || null;

    const sources = await db("media_news_sources?is_active=eq.true&select=id,name,feed_url,region,etag,last_modified&order=last_fetched_at.asc.nullsfirst&limit=30");
    const existing = await db("media_news_items?select=id,source_id,guid,canonical_url,content_hash&order=discovered_at.desc&limit=5000");
    const byUrl = new Map<string, string>();
    const byHash = new Map<string, string>();
    const seenGuid = new Set<string>();
    const seenUrl = new Set<string>();
    const seenHash = new Set<string>();
    for (const item of existing || []) {
      if (item.canonical_url && !byUrl.has(item.canonical_url)) byUrl.set(item.canonical_url, item.id);
      if (item.content_hash && !byHash.has(item.content_hash)) byHash.set(item.content_hash, item.id);
      if (item.source_id && item.guid) seenGuid.add(item.source_id + "|" + item.guid);
    }

    for (const source of sources || []) {
      result.sourcesChecked++;
      try {
        if (!validExternalHttps(source.feed_url)) throw new Error("Feed URL must be an external HTTPS address.");
        const requestHeaders: Record<string, string> = { "User-Agent": "ACTIVE-MEDIA-GHANA-COM-NewsMonitor/1.0 (+source-attributed newsroom intake)", "Accept": "application/rss+xml, application/atom+xml, application/xml, text/xml;q=0.9, */*;q=0.5" };
        if (source.etag) requestHeaders["If-None-Match"] = source.etag;
        if (source.last_modified) requestHeaders["If-Modified-Since"] = source.last_modified;
        const controller = new AbortController();
        const timeout = setTimeout(() => controller.abort(), 9000);
        let response: Response;
        try { response = await fetch(source.feed_url, { headers: requestHeaders, redirect: "manual", signal: controller.signal }); }
        finally { clearTimeout(timeout); }
        if (response.status === 304) {
          await db(`media_news_sources?id=eq.${source.id}`, { method: "PATCH", body: JSON.stringify({ last_fetched_at: new Date().toISOString(), last_status: "not_modified", last_error: null }) });
          continue;
        }
        if (response.status >= 300 && response.status < 400) throw new Error("Feed redirects; update the source record to its final HTTPS feed URL.");
        if (!response.ok) throw new Error(`Feed returned HTTP ${response.status}.`);
        const length = Number(response.headers.get("content-length") || "0");
        if (length > 1500000) throw new Error("Feed exceeds the 1.5 MB safety limit.");
        const xml = await response.text();
        if (new TextEncoder().encode(xml).length > 1500000) throw new Error("Feed exceeds the 1.5 MB safety limit.");
        const entries = parseFeed(xml);
        result.itemsSeen += entries.length;
        const inserts = [];
        for (const entry of entries) {
          const dedupeKey = source.id + "|" + entry.guid;
          if (seenGuid.has(dedupeKey)) continue;
          seenGuid.add(dedupeKey);
          const hash = await sha256((entry.title + " " + entry.summary).toLowerCase().replace(/\s+/g, " ").trim());
          const duplicateId = byUrl.get(entry.link) || byHash.get(hash) || null;
          const duplicate = Boolean(duplicateId || seenUrl.has(entry.link) || seenHash.has(hash));
          const row = {
            source_id: source.id, guid: entry.guid, canonical_url: entry.link,
            title: entry.title, summary: entry.summary || null, author: entry.author || null,
            published_at: entry.publishedAt, content_hash: hash, region: source.region === "Ghana" || source.region === "West Africa" || source.region === "Africa" ? source.region : "Global",
            review_status: duplicate ? "Needs verification" : "New lead",
            duplicate_of: duplicateId,
            raw_metadata: { ingestedBy: "rss", sourceName: source.name },
          };
          inserts.push(row);
          if (duplicate) result.duplicatesFlagged++;
          seenUrl.add(entry.link);
          seenHash.add(hash);
        }
        for (let i = 0; i < inserts.length; i += 100) {
          const saved = await db("media_news_items?on_conflict=source_id,guid", {
            method: "POST", headers: { Prefer: "resolution=ignore-duplicates,return=representation" },
            body: JSON.stringify(inserts.slice(i, i + 100)),
          });
          result.itemsInserted += saved?.length || 0;
        }
        await db(`media_news_sources?id=eq.${source.id}`, {
          method: "PATCH",
          body: JSON.stringify({
            last_fetched_at: new Date().toISOString(), last_status: "ok", last_error: null,
            etag: response.headers.get("etag"), last_modified: response.headers.get("last-modified"),
          }),
        });
      } catch (error) {
        const message = error instanceof Error ? error.message : String(error);
        result.errors.push(`${source.name}: ${message.slice(0, 180)}`);
        await db(`media_news_sources?id=eq.${source.id}`, {
          method: "PATCH", body: JSON.stringify({ last_fetched_at: new Date().toISOString(), last_status: "error", last_error: message.slice(0, 500) }),
        });
      }
    }
    const status = result.errors.length ? (result.itemsInserted || result.sourcesChecked > result.errors.length ? "partial" : "failed") : "completed";
    if (runId) await db(`media_news_ingestion_runs?id=eq.${runId}`, {
      method: "PATCH",
      body: JSON.stringify({
        finished_at: new Date().toISOString(), status,
        sources_checked: result.sourcesChecked, items_seen: result.itemsSeen,
        items_inserted: result.itemsInserted, duplicates_flagged: result.duplicatesFlagged,
        errors_count: result.errors.length, details: { errors: result.errors.slice(0, 20), triggeredBy: actor.kind },
      }),
    });
    return json({ status, ...result }, 200, origin);
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    if (runId) {
      try { await db(`media_news_ingestion_runs?id=eq.${runId}`, { method: "PATCH", body: JSON.stringify({ finished_at: new Date().toISOString(), status: "failed", errors_count: 1, details: { error: message.slice(0, 300) } }) }); } catch { /* retain original failure */ }
    }
    console.error("MEDIA RSS ingestion failed", message);
    return json({ error: "Feed ingestion failed.", detail: message.slice(0, 250) }, 500, origin);
  } finally {
    if (locked) {
      try { await rpc("media_release_news_ingest_lock", { p_token: lockToken }); }
      catch (error) { console.error("Could not release ingestion lock", error); }
    }
  }
});
