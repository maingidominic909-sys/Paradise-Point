const crypto = require("crypto");
const bcrypt = require("bcryptjs");
const { neon } = require("@neondatabase/serverless");

const COOKIE = "pp_dev_session";
const SESSION_TTL = 600;
const ALLOWED_EVENTS = new Set([
  "page_view", "whatsapp_click", "phone_click", "booking_link_click",
  "maps_click", "link_click", "button_click", "booking_request_whatsapp",
  "booking_request_call", "booking_request_sms", "other_contact_click"
]);
let db;

function database() {
  if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL is not configured.");
  if (!db) db = neon(process.env.DATABASE_URL);
  return db;
}
function json(res, status, payload) {
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Cache-Control", "no-store, no-cache, must-revalidate, max-age=0");
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("Referrer-Policy", "no-referrer");
  return res.status(status).json(payload);
}
function body(req) {
  if (req.body && typeof req.body === "object") return req.body;
  if (typeof req.body === "string") {
    try { return JSON.parse(req.body); } catch (_) { return {}; }
  }
  return {};
}
function clean(value, max) {
  return String(value || "").replace(/[\u0000-\u001f\u007f<>]/g, "").trim().slice(0, max);
}
function sameOrigin(req) {
  const origin = req.headers.origin;
  if (!origin) return true;
  try { return new URL(origin).host === req.headers.host; } catch (_) { return false; }
}
function makeToken() {
  const payload = Buffer.from(JSON.stringify({
    iat: Math.floor(Date.now() / 1000),
    exp: Math.floor(Date.now() / 1000) + SESSION_TTL
  })).toString("base64url");
  const signature = crypto.createHmac("sha256", process.env.PP_SESSION_SECRET).update(payload).digest("base64url");
  return payload + "." + signature;
}
function setSession(res) {
  const secure = process.env.NODE_ENV === "production" ? "; Secure" : "";
  res.setHeader("Set-Cookie", COOKIE + "=" + encodeURIComponent(makeToken()) + "; Path=/; HttpOnly; SameSite=Strict; Max-Age=" + SESSION_TTL + secure);
}
function clearSession(res) {
  const secure = process.env.NODE_ENV === "production" ? "; Secure" : "";
  res.setHeader("Set-Cookie", COOKIE + "=; Path=/; HttpOnly; SameSite=Strict; Max-Age=0" + secure);
}
function authenticated(req) {
  const cookieHeader = req.headers.cookie || "";
  const item = cookieHeader.split(";").map(v => v.trim()).find(v => v.startsWith(COOKIE + "="));
  if (!item || !process.env.PP_SESSION_SECRET) return false;
  let value;
  try { value = decodeURIComponent(item.slice(COOKIE.length + 1)); } catch (_) { return false; }
  const parts = value.split(".");
  if (parts.length !== 2) return false;
  const expected = crypto.createHmac("sha256", process.env.PP_SESSION_SECRET).update(parts[0]).digest("base64url");
  const a = Buffer.from(parts[1]);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return false;
  try {
    const payload = JSON.parse(Buffer.from(parts[0], "base64url").toString("utf8"));
    return Number(payload.exp) > Math.floor(Date.now() / 1000);
  } catch (_) { return false; }
}
function requireAuth(req, res) {
  if (!authenticated(req)) {
    json(res, 401, { ok: false, message: "Your developer session has expired. Please sign in again." });
    return false;
  }
  setSession(res);
  return true;
}
function makeIpDigest(req) {
  const ip = String(req.headers["x-forwarded-for"] || req.socket?.remoteAddress || "unknown").split(",")[0].trim();
  return crypto.createHmac("sha256", process.env.PP_SESSION_SECRET).update(ip).digest("hex");
}
function eatDay(offset) {
  const localNow = new Date(Date.now() + 3 * 60 * 60 * 1000);
  const today = new Date(localNow.toISOString().slice(0, 10) + "T00:00:00Z");
  today.setUTCDate(today.getUTCDate() - offset);
  return today.toISOString().slice(0, 10);
}
async function login(req, res) {
  if (req.method !== "POST") return json(res, 405, { ok: false, message: "Method not allowed." });
  if (!sameOrigin(req)) return json(res, 403, { ok: false, message: "Request origin was not accepted." });
  if (!process.env.PP_DEV_PASSWORD_HASH || !process.env.PP_SESSION_SECRET) {
    return json(res, 503, { ok: false, message: "Developer sign-in is not configured on this deployment." });
  }
  const password = typeof body(req).password === "string" ? body(req).password : "";
  if (!password || password.length > 256) return json(res, 400, { ok: false, message: "Enter your developer password." });
  const sql = database();
  const digest = makeIpDigest(req);
  const rows = await sql.query("SELECT attempt_count, window_started_at, blocked_until FROM pp_analytics_login_attempts WHERE ip_digest = $1 LIMIT 1", [digest]);
  const record = rows[0];
  const now = Date.now();
  if (record?.blocked_until && new Date(record.blocked_until).getTime() > now) {
    return json(res, 429, { ok: false, message: "Too many attempts. Please wait 15 minutes before trying again." });
  }
  if (!record || now - new Date(record.window_started_at).getTime() > 15 * 60 * 1000) {
    await sql.query(
      "INSERT INTO pp_analytics_login_attempts (ip_digest, attempt_count, window_started_at, blocked_until) VALUES ($1, 1, NOW(), NULL) ON CONFLICT (ip_digest) DO UPDATE SET attempt_count = 1, window_started_at = NOW(), blocked_until = NULL",
      [digest]
    );
  } else if (Number(record.attempt_count) >= 5) {
    await sql.query("UPDATE pp_analytics_login_attempts SET blocked_until = NOW() + INTERVAL '15 minutes' WHERE ip_digest = $1", [digest]);
    return json(res, 429, { ok: false, message: "Too many attempts. Please wait 15 minutes before trying again." });
  } else {
    await sql.query("UPDATE pp_analytics_login_attempts SET attempt_count = attempt_count + 1 WHERE ip_digest = $1", [digest]);
  }
  const hash = process.env.PP_DEV_PASSWORD_HASH.replace(/^\$2y\$/, "$2b$");
  const accepted = bcrypt.compareSync(password, hash);
  if (!accepted) return json(res, 401, { ok: false, message: "Password not accepted. Please check it and try again." });
  await sql.query("DELETE FROM pp_analytics_login_attempts WHERE ip_digest = $1", [digest]);
  setSession(res);
  return json(res, 200, { ok: true, redirect: "/developer-dashboard.php" });
}
async function recordEvent(req, res) {
  if (req.method !== "POST") return json(res, 405, { ok: false });
  if (!sameOrigin(req)) return json(res, 403, { ok: false });
  const data = body(req);
  const event = typeof data.event === "string" ? data.event : "";
  const visitor = typeof data.visitor_id === "string" ? data.visitor_id : "";
  const session = typeof data.session_id === "string" ? data.session_id : "";
  if (!ALLOWED_EVENTS.has(event) || !/^[a-f0-9]{32}$/.test(visitor) || !/^[a-f0-9]{32}$/.test(session)) {
    return json(res, 400, { ok: false });
  }
  await database().query(
    "INSERT INTO pp_analytics_events (event, visitor_id, session_id, page, title, label, source) VALUES ($1,$2,$3,$4,$5,$6,$7)",
    [event, visitor, session,
      clean(data.page, 180).startsWith("/") ? clean(data.page, 180) : "/",
      clean(data.title, 100), clean(data.label, 100), clean(data.source, 32)]
  );
  return json(res, 202, { ok: true });
}
async function summary(req, res) {
  if (req.method !== "GET") return json(res, 405, { ok: false });
  if (!requireAuth(req, res)) return;
  const sql = database();
  const [metrics, countRows, pageRows, actionRows, clickRows, dailyRows, recentRows] = await Promise.all([
    sql.query("SELECT COUNT(*)::int AS events, COUNT(DISTINCT visitor_id)::int AS visitors, COUNT(DISTINCT session_id)::int AS sessions, (COUNT(*) FILTER (WHERE event IN ('whatsapp_click','booking_request_whatsapp')))::int AS whatsapp, (COUNT(*) FILTER (WHERE event IN ('phone_click','booking_request_call')))::int AS phone, (COUNT(*) FILTER (WHERE event = 'booking_link_click'))::int AS booking_links FROM pp_analytics_events WHERE occurred_at >= NOW() - INTERVAL '30 days'"),
    sql.query("SELECT event, COUNT(*)::int AS count FROM pp_analytics_events WHERE occurred_at >= NOW() - INTERVAL '30 days' GROUP BY event"),
    sql.query("SELECT page, COUNT(*)::int AS count FROM pp_analytics_events WHERE event = 'page_view' AND occurred_at >= NOW() - INTERVAL '30 days' GROUP BY page ORDER BY count DESC LIMIT 10"),
    sql.query("SELECT event, COUNT(*)::int AS count FROM pp_analytics_events WHERE event <> 'page_view' AND occurred_at >= NOW() - INTERVAL '30 days' GROUP BY event ORDER BY count DESC"),
    sql.query("SELECT COALESCE(NULLIF(label,''),'Unlabelled') AS label, COUNT(*)::int AS count FROM pp_analytics_events WHERE event IN ('link_click','button_click','whatsapp_click','phone_click','maps_click','booking_link_click') AND occurred_at >= NOW() - INTERVAL '30 days' GROUP BY label ORDER BY count DESC LIMIT 10"),
    sql.query("SELECT to_char((occurred_at AT TIME ZONE 'Africa/Nairobi')::date,'YYYY-MM-DD') AS day, COUNT(*) FILTER (WHERE event = 'page_view')::int AS views, COUNT(*) FILTER (WHERE event <> 'page_view')::int AS clicks FROM pp_analytics_events WHERE occurred_at >= NOW() - INTERVAL '14 days' GROUP BY day ORDER BY day"),
    sql.query("SELECT to_char(occurred_at AT TIME ZONE 'UTC','YYYY-MM-DD\"T\"HH24:MI:SS\"Z\"') AS at, event, page, label, source FROM pp_analytics_events WHERE occurred_at >= NOW() - INTERVAL '30 days' ORDER BY occurred_at DESC LIMIT 25")
  ]);
  const counts = Object.fromEntries(countRows.map(row => [row.event, Number(row.count)]));
  const pages = Object.fromEntries(pageRows.map(row => [row.page, Number(row.count)]));
  const actions = Object.fromEntries(actionRows.map(row => [row.event, Number(row.count)]));
  const clicks = Object.fromEntries(clickRows.map(row => [row.label, Number(row.count)]));
  const byDay = Object.fromEntries(dailyRows.map(row => [row.day, { day: row.day, views: Number(row.views), clicks: Number(row.clicks) }]));
  const daily = Array.from({length:14}, (_, index) => byDay[eatDay(13-index)] || { day: eatDay(13-index), views: 0, clicks: 0 });
  const m = metrics[0] || {};
  return json(res, 200, { ok: true, summary: {
    events: Number(m.events || 0), visitors: Number(m.visitors || 0), sessions: Number(m.sessions || 0),
    whatsapp: Number(m.whatsapp || 0), phone: Number(m.phone || 0), booking_links: Number(m.booking_links || 0),
    counts, pages, actions, clicks, daily, recent: recentRows
  }});
}
async function reset(req, res) {
  if (req.method !== "POST") return json(res, 405, { ok: false });
  if (!sameOrigin(req)) return json(res, 403, { ok: false });
  if (!requireAuth(req, res)) return;
  await database().query("DELETE FROM pp_analytics_events");
  return json(res, 200, { ok: true, message: "Analytics reset.", daily: Array.from({length:14}, (_, index) => ({ day: eatDay(13-index), views: 0, clicks: 0 })) });
}
async function handler(req, res) {
  try {
    const action = String(req.query?.action || "");
    if (action === "login") return await login(req, res);
    if (action === "event") return await recordEvent(req, res);
    if (action === "summary") return await summary(req, res);
    if (action === "reset") return await reset(req, res);
    if (action === "lock" || action === "logout") {
      if (req.method !== "POST") return json(res, 405, { ok: false });
      clearSession(res);
      return json(res, 200, { ok: true });
    }
    return json(res, 404, { ok: false, message: "Endpoint not found." });
  } catch (error) {
    console.error("Paradise Point analytics API error:", error?.message || "unknown error");
    return json(res, 503, { ok: false, message: "The analytics service is temporarily unavailable. Please try again." });
  }
}
module.exports = handler;
