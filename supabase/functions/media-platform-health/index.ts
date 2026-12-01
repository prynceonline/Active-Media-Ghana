import "jsr:@supabase/functions-js/edge-runtime.d.ts";

const cors = {
  "access-control-allow-origin": "*",
  "access-control-allow-methods": "GET, HEAD, OPTIONS",
  "access-control-allow-headers": "authorization, apikey, content-type",
  "content-type": "application/json; charset=utf-8",
  "cache-control": "no-store, max-age=0",
  "x-content-type-options": "nosniff",
};

const tables: Array<[string, string, string, Record<string, string>?]> = [
  ["news_sources", "media_news_sources", "id"],
  ["news_items", "media_news_items", "id"],
  ["station_candidates", "media_station_candidates", "id"],
  ["tv_channels", "tv_channels", "id"],
  ["radio_stations", "radio_stations", "id"],
  ["cinema_titles", "cinema_titles", "id"],
  ["live_streams", "live_streams", "id"],
  ["staff_profiles", "media_profiles", "user_id"],
  ["published_articles", "news_articles", "id", { status: "eq.published" }],
  ["approved_tv_channels", "tv_channels", "id", { status: "eq.published", rights_confirmed: "eq.true" }],
  ["approved_radio_stations", "radio_stations", "id", { status: "eq.published", rights_confirmed: "eq.true" }],
  ["approved_cinema_titles", "cinema_titles", "id", { status: "eq.published", rights_confirmed: "eq.true" }],
] as const;

function response(payload: unknown, status = 200, head = false) {
  return new Response(head ? null : JSON.stringify(payload), { status, headers: cors });
}


  // Optional AzuraCast monitor: expose aggregate status only, never station URLs,
  // names, credentials, or API payloads. Configure server-side secrets:
  // AZURACAST_BASE_URL (HTTPS) and AZURACAST_STATION_IDS (comma-separated IDs).
  async function checkRadioEngine() {
    const baseValue = Deno.env.get("AZURACAST_BASE_URL") || "";
    const ids = (Deno.env.get("AZURACAST_STATION_IDS") || "")
      .split(",").map((value) => value.trim()).filter(Boolean);
    if (!baseValue || ids.length === 0) {
      return { status: "not_configured", configured: false, approved_station_count: ids.length, online_station_count: 0 };
    }
    let base: URL;
    try {
      base = new URL(baseValue);
      if (base.protocol !== "https:" || base.username || base.password) throw new Error("invalid");
    } catch {
      return { status: "configuration_error", configured: true, approved_station_count: ids.length, online_station_count: 0 };
    }
    try {
      const result = await fetch(new URL("/api/nowplaying", base), {
        headers: { accept: "application/json" },
        credentials: "omit",
        signal: AbortSignal.timeout(7000),
      });
      if (!result.ok) throw new Error("upstream");
      const payload = await result.json();
      if (!Array.isArray(payload)) throw new Error("shape");
      const allow = new Set(ids);
      const online = payload.filter((entry) => {
        const stationId = entry?.station?.id;
        return stationId !== undefined && allow.has(String(stationId)) && entry?.is_online === true &&
          typeof entry?.station?.listen_url === "string";
      }).length;
      return {
        status: online > 0 ? "online" : "reachable_no_approved_station_online",
        configured: true,
        approved_station_count: ids.length,
        online_station_count: online,
      };
    } catch {
      return { status: "unreachable", configured: true, approved_station_count: ids.length, online_station_count: 0 };
    }
  }

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: cors });
  if (req.method !== "GET" && req.method !== "HEAD") {
    return response({ status: "method_not_allowed" }, 405, req.method === "HEAD");
  }

  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!supabaseUrl || !serviceKey) {
    return response({ status: "unavailable", reason: "server_configuration" }, 503, req.method === "HEAD");
  }

  const checks = await Promise.all(tables.map(async ([module, table, key, filters]) => {
    try {
      const query = new URLSearchParams({ select: key, ...(filters || {}) });
      const url = new URL(`/rest/v1/${table}?${query.toString()}`, supabaseUrl);
      const result = await fetch(url, {
        method: "HEAD",
        headers: {
          apikey: serviceKey,
          authorization: `Bearer ${serviceKey}`,
          range: "0-0",
          prefer: "count=exact",
        },
        signal: AbortSignal.timeout(8000),
      });
      const contentRange = result.headers.get("content-range") || "";
      const match = contentRange.match(/\/(\d+)$/);
      const count = result.ok && match ? Number(match[1]) : null;
      return {
        module,
        status: result.ok ? "ok" : "error",
        content_status: count === null ? "unknown" : count > 0 ? "populated" : "empty",
        count,
        http_status: result.status,
      };
    } catch {
      return { module, status: "error", content_status: "unknown", count: null, http_status: 0 };
    }
  }));

  const healthy = checks.every((check) => check.status === "ok");
  const countFor = (name: string) => checks.find((check) => check.module === name)?.count ?? null;
  const radioEngine = await checkRadioEngine();

  // Database reachability is not the same as launch readiness. Require an
  // actual staff profile, published editorial content and at least one
  // published, rights-confirmed media catalogue record.
  const readinessChecks = {
    staff_accounts: countFor("staff_profiles") !== null && countFor("staff_profiles")! > 0,
    published_news: countFor("published_articles") !== null && countFor("published_articles")! > 0,
    approved_tv: countFor("approved_tv_channels") !== null && countFor("approved_tv_channels")! > 0,
    approved_radio: countFor("approved_radio_stations") !== null && countFor("approved_radio_stations")! > 0,
    approved_cinema: countFor("approved_cinema_titles") !== null && countFor("approved_cinema_titles")! > 0,
  };
  const hasApprovedMedia = readinessChecks.approved_tv || readinessChecks.approved_radio || readinessChecks.approved_cinema;
  const blockers: string[] = [];
  if (!readinessChecks.staff_accounts) blockers.push("Bootstrap the first administrator and staff profile.");
  if (!readinessChecks.published_news) blockers.push("Publish the first editor-approved news article.");
  if (!hasApprovedMedia) blockers.push("Approve at least one published, rights-confirmed TV, radio or cinema record.");
  const launchReady = blockers.length === 0;

  const payload = {
    service: "MEDIA ACTIVE GHANA",
    status: healthy ? "healthy" : "degraded",
    checked_at: new Date().toISOString(),
    database: healthy ? "reachable" : "partial",
    radio_engine: radioEngine,
    readiness: {
      news_intake: countFor("news_items") !== null && countFor("news_items")! > 0,
      station_discovery: countFor("station_candidates") !== null && countFor("station_candidates")! > 0,
      tv_catalogue: countFor("tv_channels") !== null && countFor("tv_channels")! > 0,
      radio_catalogue: countFor("radio_stations") !== null && countFor("radio_stations")! > 0,
      cinema_catalogue: countFor("cinema_titles") !== null && countFor("cinema_titles")! > 0,
      staff_accounts: readinessChecks.staff_accounts,
    },
    launch_readiness: {
      status: launchReady ? "ready" : "not_ready",
      ready: launchReady,
      blockers,
      checks: readinessChecks,
      note: "Approved catalogue records do not prove stream playback; test playback separately.",
    },
    modules: checks,
  };

  return response(payload, healthy ? 200 : 503, req.method === "HEAD");
});
