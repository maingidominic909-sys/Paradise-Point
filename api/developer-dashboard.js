const crypto = require("crypto");

const SESSION_COOKIE = "pp_dev_session";
const SESSION_TTL = 10 * 60;
const HTML = String.raw\`<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex,nofollow,noarchive">
<meta name="theme-color" content="#101b16">
<title>Developer Studio | Paradise Point</title>
<style>
:root{color-scheme:dark;--bg:#0c1511;--panel:#121f19;--panel2:#17271f;--line:rgba(218,194,139,.14);--gold:#d9bf83;--gold2:#a88a50;--white:#f4f2e9;--muted:#91a398;--green:#8dc6a2;--red:#e4a39a;--shadow:0 22px 60px rgba(0,0,0,.22}
*{box-sizing:border-box}html{scroll-behavior:smooth;scroll-padding-top:24px}body{margin:0;background:radial-gradient(ellipse at 75% -10%,rgba(131,157,109,.14),transparent 34%),radial-gradient(ellipse at 0% 55%,rgba(195,164,101,.055),transparent 32%),var(--bg);color:var(--white);font:14px/1.5 Inter,ui-sans-serif,system-ui,-apple-system,"Segoe UI",sans-serif;min-height:100vh}button,a{font:inherit}a{color:inherit;text-decoration:none}
.app{max-width:1600px;margin:auto;min-height:100vh;display:grid;grid-template-columns:238px minmax(0,1fr)}
.sidebar{position:sticky;top:0;height:100vh;padding:27px 18px 20px;border-right:1px solid var(--line);background:rgba(10,20,15,.78);backdrop-filter:blur(18px);display:flex;flex-direction:column;z-index:5}
.brand{display:flex;align-items:center;gap:12px;padding:0 8px 28px;border-bottom:1px solid var(--line)}.brand img{width:47px;height:47px;object-fit:contain;border-radius:13px;background:#f7f4e9;padding:4px}.brand strong{display:block;font:20px Georgia,serif;letter-spacing:.01em}.brand small{display:block;color:var(--muted);font-size:9px;letter-spacing:.16em;text-transform:uppercase;margin-top:3px}
.nav-label{margin:27px 10px 10px;color:#71857a;font-size:9px;letter-spacing:.18em;text-transform:uppercase;font-weight:750}.nav{display:grid;gap:6px}.nav a{display:flex;align-items:center;gap:12px;padding:11px 12px;border:1px solid transparent;border-radius:11px;color:#a9b8ae;font-size:12px;transition:.2s}.nav a span:first-child{width:20px;text-align:center;color:var(--gold);font-size:16px}.nav a.active,.nav a:hover{background:linear-gradient(100deg,rgba(217,191,131,.13),rgba(217,191,131,.035));border-color:rgba(217,191,131,.17);color:var(--white)}.side-bottom{margin-top:auto}.site-card{padding:14px;border:1px solid var(--line);border-radius:14px;background:linear-gradient(145deg,rgba(29,48,37,.8),rgba(17,31,23,.8))}.site-card small{display:block;color:var(--muted);font-size:9px;text-transform:uppercase;letter-spacing:.13em}.site-card strong{display:block;margin:5px 0 11px;font:16px Georgia,serif}.site-link{color:var(--gold);font-size:11px}.side-foot{padding:15px 8px 0;color:#718279;font-size:9px}
.main{min-width:0;padding:25px clamp(18px,3.2vw,48px) 38px}.topbar{display:flex;align-items:center;justify-content:space-between;gap:16px;padding-bottom:19px;border-bottom:1px solid var(--line)}.crumb{font-size:11px;color:var(--muted)}.crumb b{color:var(--white);font-weight:600}.actions{display:flex;align-items:center;gap:9px}.btn{border:1px solid var(--line);border-radius:10px;padding:9px 13px;background:var(--panel2);color:var(--white);cursor:pointer;transition:.2s;display:inline-flex;align-items:center;justify-content:center;gap:8px;font-size:11px;font-weight:650}.btn:hover{border-color:rgba(217,191,131,.55);transform:translateY(-1px)}.btn:disabled{opacity:.5;cursor:wait;transform:none}.btn-reset{color:#efb4ab;border-color:rgba(228,163,154,.22);background:rgba(100,39,35,.16)}.btn-lock{background:transparent}
.welcome{position:relative;overflow:hidden;margin:26px 0 18px;padding:29px 31px;border:1px solid rgba(217,191,131,.19);border-radius:19px;background:linear-gradient(112deg,rgba(37,59,44,.96),rgba(19,38,28,.95) 58%,rgba(39,47,31,.92));box-shadow:var(--shadow)}.welcome:before,.welcome:after{content:"";position:absolute;pointer-events:none;border:1px solid rgba(224,202,151,.12);border-radius:50%;width:330px;height:330px;right:-70px;top:-205px;box-shadow:0 0 0 24px rgba(224,202,151,.025),0 0 0 52px rgba(224,202,151,.02)}.welcome:after{width:220px;height:220px;right:70px;top:-150px}.welcome-inner{position:relative;z-index:1;display:flex;align-items:flex-end;justify-content:space-between;gap:20px}.eyebrow{color:var(--gold);font-size:9px;letter-spacing:.2em;text-transform:uppercase;font-weight:800}.welcome h1{font:400 clamp(30px,3.7vw,44px)/1.08 Georgia,serif;letter-spacing:-.025em;margin:9px 0 8px}.welcome p{color:#b2c0b5;font-size:12px;margin:0;max-width:520px}.welcome-note{display:flex;align-items:center;gap:9px;padding:10px 13px;border:1px solid rgba(143,198,162,.2);border-radius:999px;background:rgba(9,25,16,.26);color:#b5d7bf;font-size:10px;white-space:nowrap}.pulse{width:7px;height:7px;border-radius:50%;background:var(--green);box-shadow:0 0 0 4px rgba(141,198,162,.11)}
.status{min-height:18px;color:var(--muted);font-size:10px;margin:0 0 14px}.status.error{color:var(--red)}.status.success{color:var(--green)}
.section-heading{display:flex;align-items:center;justify-content:space-between;gap:12px;margin:22px 1px 12px}.section-heading h2{font:400 20px Georgia,serif;margin:0}.section-heading p{margin:3px 0 0;color:var(--muted);font-size:10px}.range{font-size:9px;color:var(--gold);border:1px solid var(--line);padding:6px 9px;border-radius:999px;white-space:nowrap;letter-spacing:.1em}
.metrics{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:11px}.metric{position:relative;overflow:hidden;min-width:0;min-height:133px;padding:17px 16px;border:1px solid var(--line);border-radius:15px;background:linear-gradient(145deg,rgba(25,43,33,.97),rgba(15,29,22,.98));box-shadow:var(--shadow);transition:transform .25s,border-color .25s}.metric:hover{transform:translateY(-3px);border-color:rgba(217,191,131,.34)}.metric:after{content:"";position:absolute;width:85px;height:85px;border-radius:50%;right:-42px;top:-48px;border:1px solid rgba(217,191,131,.12);box-shadow:0 0 0 12px rgba(217,191,131,.025)}.metric-head{display:flex;justify-content:space-between;align-items:center;gap:7px;color:var(--muted);font-size:9px;letter-spacing:.08em;text-transform:uppercase;font-weight:750}.metric-icon{width:28px;height:28px;flex:none;border-radius:9px;display:grid;place-items:center;color:var(--gold);background:rgba(217,191,131,.1);font-size:14px}.metric-value{font-size:clamp(29px,2.7vw,39px);line-height:1;font-weight:650;letter-spacing:-.055em;margin-top:18px;font-variant-numeric:tabular-nums}.metric-note{color:#81948a;font-size:9px;margin-top:8px;line-height:1.35}
.grid-main{display:grid;grid-template-columns:minmax(0,1.4fr) minmax(280px,.8fr);gap:13px;margin-top:13px}.panel{min-width:0;padding:20px;border:1px solid var(--line);border-radius:16px;background:linear-gradient(145deg,rgba(19,35,27,.97),rgba(13,26,20,.98));box-shadow:var(--shadow)}.panel-head{display:flex;align-items:flex-start;justify-content:space-between;gap:12px;margin-bottom:17px}.panel h2{font:400 20px Georgia,serif;margin:0}.panel-sub{color:var(--muted);font-size:10px;margin:4px 0 0}
.chart{height:190px;display:grid;grid-template-columns:repeat(14,minmax(0,1fr));gap:8px;align-items:end;padding:6px 0 0}.day{height:100%;display:flex;flex-direction:column;align-items:center;justify-content:end;gap:7px;min-width:0}.day-bars{height:155px;width:100%;display:flex;align-items:end;justify-content:center;gap:3px;border-bottom:1px solid var(--line)}.day-bars i{display:block;width:min(13px,42%);min-height:2px;border-radius:5px 5px 1px 1px;background:linear-gradient(180deg,#e5cf98,#907747)}.day-bars i.clicks{background:linear-gradient(180deg,#91c6a4,#477b60)}.day label{font-size:8px;color:var(--muted);white-space:nowrap}.legend{display:flex;gap:15px;margin-top:13px;color:var(--muted);font-size:9px}.legend span{display:flex;align-items:center;gap:6px}.legend i{width:7px;height:7px;border-radius:2px;background:var(--gold)}.legend .lg-click{background:#75a88a}
.rows{display:grid;gap:13px}.barrow{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:7px 12px;font-size:10px;align-items:center}.barrow .name{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:#dfe5dd}.barrow strong{font-variant-numeric:tabular-nums;color:var(--gold);font-size:10px}.bar{grid-column:1/-1;height:5px;background:#09140f;border-radius:9px;overflow:hidden}.bar i{display:block;height:100%;border-radius:9px;background:linear-gradient(90deg,#8f7541,#ddc78f)}
.lower{display:grid;grid-template-columns:minmax(260px,.72fr) minmax(0,1.28fr);gap:13px;margin-top:13px}.empty{color:var(--muted);font-size:11px;padding:12px 0;line-height:1.6}.table-wrap{overflow:auto;margin:0 -3px}table{width:100%;border-collapse:collapse;min-width:580px;font-size:10px}th,td{text-align:left;padding:11px 8px;border-bottom:1px solid var(--line);vertical-align:top}th{color:var(--muted);font-size:8px;text-transform:uppercase;letter-spacing:.12em;font-weight:750}td{color:#dce5df}td:first-child{white-space:nowrap;color:#bdc9c0}.pill{display:inline-block;border:1px solid rgba(217,191,131,.2);border-radius:999px;padding:3px 8px;color:var(--gold);font-size:9px;white-space:nowrap}
.footer{display:flex;justify-content:space-between;gap:15px;margin-top:18px;color:#71847a;font-size:9px}.footer strong{color:#a6b3aa;font-weight:600}
@media(max-width:1180px){.app{grid-template-columns:205px minmax(0,1fr)}.sidebar{padding-inline:13px}.metrics{grid-template-columns:repeat(3,minmax(0,1fr))}.grid-main{grid-template-columns:minmax(0,1.2fr) minmax(250px,.8fr)}}
@media(max-width:850px){.app{display:block}.sidebar{position:relative;height:auto;padding:13px 17px;border-right:0;border-bottom:1px solid var(--line);display:block}.brand{padding:0;border:0}.brand img{width:40px;height:40px}.brand strong{font-size:18px}.nav-label,.side-bottom{display:none}.nav{display:flex;gap:5px;overflow-x:auto;padding-top:12px}.nav a{flex:none;padding:8px 10px;font-size:10px}.nav a span:first-child{font-size:13px;width:auto}.main{padding:18px 18px 30px}.grid-main,.lower{grid-template-columns:1fr}}
@media(max-width:560px){.main{padding:14px 12px 26px}.topbar{padding-bottom:13px}.crumb{font-size:9px}.actions{gap:5px}.btn{padding:8px 9px;font-size:9px}.welcome{margin:16px 0 13px;padding:22px 18px;border-radius:15px}.welcome-inner{align-items:flex-start;flex-direction:column;gap:14px}.welcome h1{font-size:34px}.welcome p{font-size:11px}.metrics{grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}.metric{padding:14px 12px;min-height:116px;border-radius:13px}.metric-head{font-size:8px;letter-spacing:.05em}.metric-icon{width:25px;height:25px}.metric-value{font-size:31px;margin-top:14px}.metric-note{font-size:8px}.section-heading{margin-top:19px}.panel{padding:15px 13px;border-radius:13px}.panel h2{font-size:19px}.chart{height:163px;gap:3px}.day-bars{height:130px;gap:2px}.day label{font-size:7px}.panel-head{margin-bottom:13px}.footer{flex-direction:column;gap:5px}.nav a{font-size:9px}.nav a span:first-child{display:none}}
@media(prefers-reduced-motion:reduce){*,*:before,*:after{scroll-behavior:auto!important;transition:none!important;animation:none!important}}
</style>
</head>
<body>
<div class="app">
<aside class="sidebar">
 <a class="brand" href="/"><img src="/assets/logo/logo.png" alt="Paradise Point logo"><span><strong>Paradise Point</strong><small>Developer studio</small></span></a>
 <div class="nav-label">Workspace</div>
 <nav class="nav" aria-label="Dashboard navigation">
  <a class="active" href="#overview"><span>⌂</span>Overview</a>
  <a href="#traffic"><span>⌁</span>Traffic insights</a>
  <a href="#pages-panel"><span>▤</span>Top pages</a>
  <a href="#activity"><span>◷</span>Recent activity</a>
 </nav>
 <div class="side-bottom"><div class="nav-label">Website</div><div class="site-card"><small>Public website</small><strong>paradisepoint.co.ke</strong><a class="site-link" href="https://paradisepoint.co.ke/" target="_blank" rel="noopener">Visit live website ↗</a></div><div class="side-foot">Private access · Analytics workspace</div></div>
</aside>
<main class="main">
<header class="topbar"><div class="crumb">Workspace <span> / </span> <b>Overview</b></div><div class="actions"><button class="btn btn-reset" id="reset" type="button" title="Immediately clear all stored analytics">↻ <span>Reset data</span></button><button class="btn btn-lock" id="logout" type="button">Lock dashboard ↗</button></div></header>
<section class="welcome" id="overview"><div class="welcome-inner"><div><div class="eyebrow">Your website command centre</div><h1>Good to see you.</h1><p>Here is what is happening across Paradise Point. Follow visitor activity, see which pages attract attention, and understand how people reach you.</p></div><div class="welcome-note"><i class="pulse"></i><span>Private dashboard · Secure session</span></div></div></section>
<p class="status" id="status" role="status" aria-live="polite">Loading your website activity…</p>
<div class="section-heading"><div><h2>Website performance</h2><p>Key numbers from the last 30 days</p></div><span class="range">LAST 30 DAYS</span></div>
<section class="metrics" aria-label="Key website metrics">
 <article class="metric"><div class="metric-head"><span>Unique visitors</span><span class="metric-icon">◉</span></div><div class="metric-value" id="visitors">—</div><div class="metric-note">Browsers that accepted analytics</div></article>
 <article class="metric"><div class="metric-head"><span>Visits / sessions</span><span class="metric-icon">⌁</span></div><div class="metric-value" id="sessions">—</div><div class="metric-note">Separate browsing sessions</div></article>
 <article class="metric"><div class="metric-head"><span>Page views</span><span class="metric-icon">▤</span></div><div class="metric-value" id="pageviews">—</div><div class="metric-note">Pages opened on your website</div></article>
 <article class="metric"><div class="metric-head"><span>WhatsApp actions</span><span class="metric-icon">↗</span></div><div class="metric-value" id="whatsapp">—</div><div class="metric-note">WhatsApp clicks and booking handoffs</div></article>
 <article class="metric"><div class="metric-head"><span>Phone actions</span><span class="metric-icon">⌕</span></div><div class="metric-value" id="phone">—</div><div class="metric-note">Phone links and call requests</div></article>
 <article class="metric"><div class="metric-head"><span>Booking clicks</span><span class="metric-icon">▣</span></div><div class="metric-value" id="booking">—</div><div class="metric-note">Links leading to the booking page</div></article>
</section>
<div class="section-heading" id="traffic"><div><h2>Visitor behaviour</h2><p>Explore activity patterns and the pages people visit</p></div><span class="range">14 DAY TREND</span></div>
<section class="grid-main">
 <article class="panel"><div class="panel-head"><div><h2>Traffic overview</h2><p class="panel-sub">Daily page views and clicks · last 14 days</p></div></div><div class="chart" id="daily"><div class="empty">No activity yet.</div></div><div class="legend"><span><i></i> Page views</span><span><i class="lg-click"></i> Clicks</span></div></article>
 <article class="panel" id="pages-panel"><div class="panel-head"><div><h2>Top pages</h2><p class="panel-sub">Pages visitors open most often</p></div><span class="range">TOP 10</span></div><div class="rows" id="pages"><p class="empty">No data yet.</p></div></article>
</section>
<section class="lower" id="activity">
 <article class="panel"><div class="panel-head"><div><h2>Most clicked</h2><p class="panel-sub">Links and buttons visitors interact with</p></div></div><div class="rows" id="clicks"><p class="empty">No activity yet.</p></div></article>
 <article class="panel"><div class="panel-head"><div><h2>Recent activity</h2><p class="panel-sub">Latest page visits and contact actions</p></div></div><div class="table-wrap"><table><thead><tr><th>Time (EAT)</th><th>Action</th><th>Page</th><th>Link / button</th><th>Source</th></tr></thead><tbody id="recent"><tr><td colspan="5" class="empty">No activity yet.</td></tr></tbody></table></div></article>
</section>
<footer class="footer"><span><strong>Privacy-first tracking.</strong> Activity is recorded only after a visitor accepts analytics cookies.</span><span>Totals cover the last 30 days · All times East Africa Time</span></footer>
</main>
</div>
<script src="/js/developer-dashboard.js" defer></script>
</body></html>\`;

function validSession(req) {
  const cookieHeader = req.headers.cookie || "";
  const token = cookieHeader.split(";").map(v => v.trim()).find(v => v.startsWith(SESSION_COOKIE + "="));
  if (!token) return false;
  const value = decodeURIComponent(token.slice(SESSION_COOKIE.length + 1));
  const parts = value.split(".");
  if (parts.length !== 2 || !process.env.PP_SESSION_SECRET) return false;
  const expected = crypto.createHmac("sha256", process.env.PP_SESSION_SECRET).update(parts[0]).digest("base64url");
  const a = Buffer.from(parts[1]);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return false;
  try {
    const payload = JSON.parse(Buffer.from(parts[0], "base64url").toString("utf8"));
    return Number(payload.exp) > Math.floor(Date.now() / 1000);
  } catch (_) { return false; }
}

module.exports = function handler(req, res) {
  res.setHeader("Cache-Control", "private, no-store, no-cache, must-revalidate, max-age=0");
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("Referrer-Policy", "no-referrer");
  res.setHeader("X-Frame-Options", "SAMEORIGIN");
  if (req.method !== "GET") return res.status(405).end("Method not allowed");
  if (!validSession(req)) {
    res.setHeader("Location", "/contact.html#booking");
    return res.status(302).end();
  }
  res.setHeader("Content-Type", "text/html; charset=utf-8");
  return res.status(200).send(HTML);
};
