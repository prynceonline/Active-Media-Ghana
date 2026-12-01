import "jsr:@supabase/functions-js/edge-runtime.d.ts";

const cors = {
  "access-control-allow-origin": "*",
  "access-control-allow-methods": "GET, HEAD, OPTIONS",
  "access-control-allow-headers": "authorization, apikey, content-type",
  "content-type": "application/json; charset=utf-8",
  "cache-control": "no-store, max-age=0",
  "x-content-type-options": "nosniff",
};

const tables = [
  ["news_sources", "media_news_sources", "id"],
  ["news_items", "media_news_items", "id"],
  ["station_candidates", "media_station_candidates", "id"],
  ["tv_channels", "tv_channels", "id"],
  ["radio_stations", "radio_stations", "id"],
  ["cinema_titles", "cinema_titles", "id"],
  ["live_streams", "live_streams", "id"],
  ["staff_profiles", "media_profiles", "user_id"],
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

  const checks = await Promise.all(tables.map(async ([module, table, key]) => {
    try {
      const url = new URL(`/rest/v1/${table}?select=${key}`, supabaseUrl);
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
      staff_accounts: countFor("staff_profiles") !== null && countFor("staff_profiles")! > 0,
    },
    modules: checks,
  };

  return response(payload, healthy ? 200 : 503, req.method === "HEAD");
});
