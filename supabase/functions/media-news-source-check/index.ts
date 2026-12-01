import "jsr:@supabase/functions-js/edge-runtime.d.ts";

const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const SERVICE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const ANON_KEY = Deno.env.get("SUPABASE_ANON_KEY")!;
const SITE_ORIGIN = "https://headless-dxufikficgw-prynceonline-140c.wix-site-host.com";
const cors = (origin: string | null) => ({
  "Access-Control-Allow-Origin": origin === SITE_ORIGIN ? origin : SITE_ORIGIN,
  "Access-Control-Allow-Headers": "authorization, apikey, content-type, x-client-info",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Vary": "Origin",
});
const reply = (body: unknown, status = 200, origin: string | null = null) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors(origin), "Content-Type": "application/json" } });
const serviceHeaders = () => ({
  apikey: SERVICE_KEY,
  Authorization: `Bearer ${SERVICE_KEY}`,
  "Content-Type": "application/json",
});
function safeHttps(value: string) {
  try {
    const u = new URL(value);
    const host = u.hostname.toLowerCase().replace(/\\.$/, "");
    if (u.protocol !== "https:" || u.username || u.password) return false;
    if (!host || host === "localhost" || host.endsWith(".localhost") || host.endsWith(".local")) return false;
    // Reject IPv4, IPv6 and numeric/obfuscated host forms before outbound requests.
    if (/^[\\d.]+$/.test(host) || host.includes(":")) return false;
    return true;
  } catch { return false; }
}
function belongsToPublisher(siteUrl: string, feedUrl: string) {
  try {
    const siteHost = new URL(siteUrl).hostname.toLowerCase().replace(/^www\\./, "").replace(/\\.$/, "");
    const feedHost = new URL(feedUrl).hostname.toLowerCase().replace(/^www\\./, "").replace(/\\.$/, "");
    return Boolean(siteHost && feedHost && (feedHost === siteHost || feedHost.endsWith("." + siteHost)));
  } catch { return false; }
}
async function db(path: string, init: RequestInit = {}) {
  const res = await fetch(`${SUPABASE_URL}/rest/v1/${path}`, {
    ...init,
    headers: { ...serviceHeaders(), ...(init.headers || {}) },
  });
  const body = await res.text();
  if (!res.ok) throw new Error(`Database request failed (${res.status}): ${body.slice(0, 220)}`);
  return body ? JSON.parse(body) : null;
}
Deno.serve(async (req: Request) => {
  const origin = req.headers.get("origin");
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors(origin) });
  if (req.method !== "POST") return reply({ error: "POST required" }, 405, origin);
  if (!SUPABASE_URL || !SERVICE_KEY || !ANON_KEY) return reply({ error: "Server configuration unavailable." }, 503, origin);

  try {
    const token = (req.headers.get("authorization") || "").replace(/^Bearer\s+/i, "");
    if (!token) return reply({ error: "Staff authentication required." }, 401, origin);
    const auth = await fetch(`${SUPABASE_URL}/auth/v1/user`, {
      headers: { apikey: ANON_KEY, Authorization: `Bearer ${token}` },
    });
    if (!auth.ok) return reply({ error: "Staff session is invalid." }, 401, origin);
    const user = await auth.json();
    const profiles = await db(`media_profiles?user_id=eq.${encodeURIComponent(user.id)}&select=role&limit=1`);
    if (!profiles?.[0] || !["admin", "editor"].includes(profiles[0].role)) {
      return reply({ error: "Only authorised editors and administrators can verify sources." }, 403, origin);
    }

    const payload = await req.json();
    const id = String(payload?.candidateId || "");
    if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(id)) {
      return reply({ error: "A valid source candidate ID is required." }, 400, origin);
    }
    const rows = await db(`media_news_source_candidates?id=eq.${id}&select=id,publisher_name,site_url,feed_url&limit=1`);
    const candidate = rows?.[0];
    if (!candidate) return reply({ error: "Source candidate not found." }, 404, origin);
    if (!safeHttps(candidate.site_url) || !safeHttps(candidate.feed_url) || !belongsToPublisher(candidate.site_url, candidate.feed_url)) {
      const note = "Publisher and feed URLs must use HTTPS, avoid IP/local hosts, and the feed host must be the publisher host or one of its subdomains.";
      await db(`media_news_source_candidates?id=eq.${id}`, {
        method: "PATCH",
        body: JSON.stringify({ verification_status: "failed", last_checked_at: new Date().toISOString(), verification_notes: note, updated_at: new Date().toISOString() }),
      });
      return reply({ status: "failed", error: note }, 422, origin);
    }

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 9000);
    let response: Response;
    try {
      response = await fetch(candidate.feed_url, {
        method: "GET",
        redirect: "manual",
        signal: controller.signal,
        headers: {
          "User-Agent": "ACTIVE-MEDIA-GHANA-COM-SourceVerifier/1.0",
          "Accept": "application/rss+xml, application/atom+xml, application/xml, text/xml;q=0.9, */*;q=0.5",
        },
      });
    } finally { clearTimeout(timeout); }

    let status = "failed";
    let note = "";
    let entries = 0;
    if (response.status >= 300 && response.status < 400) {
      note = "Feed redirects. Update the candidate to its final HTTPS feed URL and verify again.";
    } else if (!response.ok) {
      note = `Feed returned HTTP ${response.status}.`;
    } else {
      const declared = Number(response.headers.get("content-length") || "0");
      if (declared > 1500000) {
        note = "Feed exceeds the 1.5 MB safety limit.";
      } else {
        const xml = await response.text();
        if (new TextEncoder().encode(xml).length > 1500000) {
          note = "Feed exceeds the 1.5 MB safety limit.";
        } else if (/<!DOCTYPE|<!ENTITY/i.test(xml)) {
          note = "Feed contains a prohibited document declaration.";
        } else if (!/<(?:rss|feed|rdf:RDF)\b/i.test(xml)) {
          note = "Response is not recognisable as RSS, Atom or RDF feed XML.";
        } else {
          entries = [...xml.matchAll(/<(?:item|entry)\b/gi)].length;
          status = "verified";
          note = `HTTPS feed responded successfully and its XML structure was recognised. ${entries} entries detected. Rights and reuse permissions still require separate editorial review.`;
        }
      }
    }

    const now = new Date().toISOString();
    await db(`media_news_source_candidates?id=eq.${id}`, {
      method: "PATCH",
      body: JSON.stringify({
        verification_status: status,
        feed_verified_at: status === "verified" ? now : null,
        last_checked_at: now,
        verification_notes: note,
        updated_at: now,
      }),
    });
    return reply({ status, publisher: candidate.publisher_name, entriesDetected: entries, note }, status === "verified" ? 200 : 422, origin);
  } catch (error) {
    console.error("Source verification failed", error);
    return reply({ error: "Source verification could not be completed.", detail: error instanceof Error ? error.message.slice(0, 200) : "Unknown error." }, 500, origin);
  }
});