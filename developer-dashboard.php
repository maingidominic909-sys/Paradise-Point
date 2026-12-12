<?php
declare(strict_types=1);
session_name('PP_DEV_SESSION');
session_cache_limiter('nocache');
$isHttps = (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off') || (($_SERVER['HTTP_X_FORWARDED_PROTO'] ?? '') === 'https');
session_set_cookie_params(['lifetime'=>0,'path'=>'/','secure'=>$isHttps,'httponly'=>true,'samesite'=>'Strict']);
session_start();
$valid = !empty($_SESSION['pp_dev_auth']) && !empty($_SESSION['pp_dev_auth_at']) && (time() - (int)$_SESSION['pp_dev_auth_at']) < 600;
if (!$valid) { header('Location: /contact.html#booking', true, 302); exit; }
$_SESSION['pp_dev_auth_at'] = time();
header('Cache-Control: private, no-store, no-cache, must-revalidate, max-age=0');
header('Pragma: no-cache');
header('Expires: 0');
header('X-Content-Type-Options: nosniff');
header('Referrer-Policy: no-referrer');
?>
<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex,nofollow,noarchive">
<meta name="theme-color" content="#0b1512">
<title>Developer Analytics | Paradise Point</title>
<style>
:root{color-scheme:dark;--bg:#0b1512;--surface:#111f1a;--surface2:#162720;--surface3:#1b3027;--line:rgba(220,194,133,.13);--gold:#d9bd7b;--gold2:#a8894d;--text:#f3f1e9;--muted:#94a69c;--green:#8fc3a3;--red:#e2a09a;--shadow:0 18px 55px rgba(0,0,0,.18}
*{box-sizing:border-box}html{scroll-behavior:smooth}body{margin:0;background:radial-gradient(ellipse at 82% -15%,rgba(100,128,91,.16),transparent 38%),var(--bg);color:var(--text);font:14px/1.5 Inter,ui-sans-serif,system-ui,-apple-system,"Segoe UI",sans-serif;min-height:100vh}
button{font:inherit}.shell{max-width:1440px;margin:auto;padding:30px clamp(16px,3.4vw,52px) 52px}
.topbar{display:flex;align-items:center;justify-content:space-between;gap:18px;padding-bottom:25px;border-bottom:1px solid var(--line)}
.brand{display:flex;align-items:center;gap:13px;min-width:0}.mark{width:44px;height:44px;border:1px solid rgba(217,189,123,.38);border-radius:15px;display:grid;place-items:center;color:var(--gold);font:24px Georgia,serif;background:linear-gradient(145deg,#243a2d,#101e18);box-shadow:inset 0 1px rgba(255,255,255,.06)}
.brand strong{display:block;font:20px Georgia,serif;letter-spacing:.01em}.brand small{display:block;color:var(--muted);font-size:10px;letter-spacing:.19em;text-transform:uppercase;margin-top:3px}
.top-actions{display:flex;align-items:center;gap:9px}.btn{border:1px solid var(--line);border-radius:12px;padding:10px 15px;background:var(--surface2);color:var(--text);cursor:pointer;transition:.2s ease;display:inline-flex;align-items:center;justify-content:center;gap:8px;font-size:12px;font-weight:650}.btn:hover{border-color:rgba(217,189,123,.5);transform:translateY(-1px)}.btn:disabled{opacity:.5;cursor:wait;transform:none}.btn-reset{color:#f0b5ae;border-color:rgba(226,160,154,.25);background:rgba(100,39,35,.17)}.btn-reset:hover{border-color:rgba(226,160,154,.65);background:rgba(100,39,35,.3)}.btn-lock{background:transparent}
.intro{display:flex;justify-content:space-between;align-items:end;gap:20px;padding:36px 0 22px}.eyebrow{font-size:10px;letter-spacing:.2em;text-transform:uppercase;color:var(--gold);font-weight:750}.intro h1{font:400 clamp(31px,4vw,48px)/1.06 Georgia,serif;margin:9px 0 8px;letter-spacing:-.025em}.intro p{color:var(--muted);margin:0;font-size:13px}.live{display:flex;align-items:center;gap:8px;color:var(--green);font-size:11px;white-space:nowrap;padding:9px 12px;border:1px solid rgba(143,195,163,.18);border-radius:999px;background:rgba(53,102,74,.12)}.live i{width:7px;height:7px;border-radius:50%;background:var(--green);box-shadow:0 0 0 4px rgba(143,195,163,.1)}
.status{min-height:20px;color:var(--muted);font-size:11px;margin:0 0 14px}.status.error{color:var(--red)}.status.success{color:var(--green)}
.metrics{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:13px}.metric{position:relative;overflow:hidden;min-height:142px;padding:20px 21px;border:1px solid var(--line);border-radius:17px;background:linear-gradient(145deg,rgba(25,45,35,.95),rgba(16,31,24,.98));box-shadow:var(--shadow)}.metric:after{content:"";position:absolute;width:110px;height:110px;border-radius:50%;right:-48px;top:-56px;border:1px solid rgba(217,189,123,.11);box-shadow:0 0 0 14px rgba(217,189,123,.025),0 0 0 29px rgba(217,189,123,.018)}.metric-head{display:flex;justify-content:space-between;align-items:center;gap:10px;color:var(--muted);font-size:10px;letter-spacing:.13em;text-transform:uppercase;font-weight:700}.metric-icon{width:30px;height:30px;border-radius:10px;display:grid;place-items:center;color:var(--gold);background:rgba(217,189,123,.1);font-size:15px}.metric-value{font-size:clamp(32px,3.4vw,43px);line-height:1;font-weight:650;letter-spacing:-.055em;margin-top:18px;font-variant-numeric:tabular-nums}.metric-note{color:var(--muted);font-size:10px;margin-top:8px}
.content{display:grid;grid-template-columns:minmax(0,1.3fr) minmax(300px,.7fr);gap:14px;margin-top:14px}.panel{min-width:0;padding:21px;border:1px solid var(--line);border-radius:17px;background:linear-gradient(145deg,rgba(19,36,28,.97),rgba(14,27,21,.98));box-shadow:var(--shadow)}.panel-head{display:flex;align-items:flex-start;justify-content:space-between;gap:12px;margin-bottom:18px}.panel h2{font:400 22px Georgia,serif;margin:0}.panel-sub{color:var(--muted);font-size:11px;margin:5px 0 0}.range{font-size:10px;color:var(--gold);border:1px solid var(--line);padding:6px 9px;border-radius:999px;white-space:nowrap}
.chart{height:190px;display:grid;grid-template-columns:repeat(14,minmax(0,1fr));gap:8px;align-items:end;padding:5px 0 0}.day{height:100%;display:flex;flex-direction:column;align-items:center;justify-content:end;gap:8px;min-width:0}.day-bars{height:155px;width:100%;display:flex;align-items:end;justify-content:center;gap:3px;border-bottom:1px solid var(--line)}.day-bars i{display:block;width:min(13px,42%);min-height:2px;border-radius:5px 5px 1px 1px;background:linear-gradient(180deg,#ddc78f,#8f7541)}.day-bars i.clicks{background:linear-gradient(180deg,#86b69a,#477b60)}.day label{font-size:9px;color:var(--muted);white-space:nowrap}.legend{display:flex;gap:15px;margin-top:13px;color:var(--muted);font-size:10px}.legend span{display:flex;align-items:center;gap:6px}.legend i{width:7px;height:7px;border-radius:2px;background:var(--gold)}.legend .lg-click{background:#75a88a}
.rows{display:grid;gap:14px}.barrow{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:7px 12px;font-size:11px;align-items:center}.barrow .name{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:#dfe5dd}.barrow strong{font-variant-numeric:tabular-nums;color:var(--gold);font-size:11px}.bar{grid-column:1/-1;height:5px;background:#09140f;border-radius:9px;overflow:hidden}.bar i{display:block;height:100%;border-radius:9px;background:linear-gradient(90deg,#8f7541,#ddc78f)}
.lower{display:grid;grid-template-columns:1fr 1fr;gap:14px;margin-top:14px}.empty{color:var(--muted);font-size:12px;padding:12px 0}.table-wrap{overflow:auto;margin:0 -3px}table{width:100%;border-collapse:collapse;min-width:610px;font-size:11px}th,td{text-align:left;padding:12px 9px;border-bottom:1px solid var(--line);vertical-align:top}th{color:var(--muted);font-size:9px;text-transform:uppercase;letter-spacing:.12em;font-weight:700}td{color:#dce5df}td:first-child{white-space:nowrap;color:#bdc9c0}.pill{display:inline-block;border:1px solid rgba(217,189,123,.2);border-radius:999px;padding:3px 8px;color:var(--gold);font-size:9px;white-space:nowrap}
.foot{display:flex;justify-content:space-between;gap:18px;margin-top:19px;color:#71847a;font-size:10px}.foot strong{color:#a6b3aa;font-weight:600}
@media(min-width:1100px){.metrics{grid-template-columns:repeat(6,minmax(0,1fr))}.metric{padding:17px 16px;min-height:132px}.metric-value{font-size:35px}.content{grid-template-columns:minmax(0,1.35fr) minmax(330px,.65fr)}}
@media(max-width:820px){.shell{padding:20px 18px 36px}.metrics{grid-template-columns:repeat(2,minmax(0,1fr))}.content,.lower{grid-template-columns:1fr}.intro{padding-top:28px}.metric{min-height:130px}.chart{gap:5px}}
@media(max-width:520px){.shell{padding:13px 12px 28px}.topbar{padding-bottom:16px}.mark{width:39px;height:39px;border-radius:13px}.brand{gap:9px}.brand strong{font-size:17px}.brand small{font-size:8px;letter-spacing:.14em}.top-actions{gap:6px}.btn{padding:9px 10px;font-size:10px;border-radius:10px}.intro{align-items:flex-start;padding:26px 0 17px;flex-direction:column;gap:13px}.intro h1{font-size:34px}.metrics{gap:8px}.metric{padding:14px 13px;min-height:119px;border-radius:14px}.metric-head{font-size:9px;letter-spacing:.08em}.metric-icon{width:26px;height:26px;border-radius:8px}.metric-value{font-size:31px;margin-top:14px}.metric-note{font-size:9px}.panel{padding:16px 14px;border-radius:14px}.panel h2{font-size:20px}.chart{height:168px;gap:3px}.day-bars{height:133px;gap:2px}.day label{font-size:8px}.panel-head{margin-bottom:14px}.foot{flex-direction:column;gap:5px}}
@media(max-width:350px){.brand small{display:none}.btn{padding:8px}.metric-value{font-size:28px}.chart{gap:1px}}
</style>
</head>
<body>
<main class="shell">
<header class="topbar">
 <div class="brand"><div class="mark" aria-hidden="true">P</div><div><strong>Paradise Point</strong><small>Private developer analytics</small></div></div>
 <div class="top-actions"><button class="btn btn-reset" id="reset" type="button" title="Immediately clear all stored analytics">↻ <span>Reset data</span></button><button class="btn btn-lock" id="logout" type="button">Lock dashboard ↗</button></div>
</header>
<section class="intro"><div><div class="eyebrow">Your website at a glance</div><h1>Visitor insights</h1><p>Understand your visitors, what they explore, and how they contact you.</p></div><div class="live"><i></i><span>Private dashboard</span></div></section>
<p class="status" id="status" role="status" aria-live="polite">Loading your website activity…</p>
<section class="metrics" aria-label="Key website metrics">
 <article class="metric"><div class="metric-head"><span>Unique visitors</span><span class="metric-icon">◉</span></div><div class="metric-value" id="visitors">—</div><div class="metric-note">Browsers that accepted analytics</div></article>
 <article class="metric"><div class="metric-head"><span>Visits / sessions</span><span class="metric-icon">⌁</span></div><div class="metric-value" id="sessions">—</div><div class="metric-note">Separate browsing sessions</div></article>
 <article class="metric"><div class="metric-head"><span>Page views</span><span class="metric-icon">▤</span></div><div class="metric-value" id="pageviews">—</div><div class="metric-note">Pages opened on your website</div></article>
 <article class="metric"><div class="metric-head"><span>WhatsApp actions</span><span class="metric-icon">↗</span></div><div class="metric-value" id="whatsapp">—</div><div class="metric-note">WhatsApp clicks and booking handoffs</div></article>
 <article class="metric"><div class="metric-head"><span>Phone actions</span><span class="metric-icon">⌕</span></div><div class="metric-value" id="phone">—</div><div class="metric-note">Phone links and call requests</div></article>
 <article class="metric"><div class="metric-head"><span>Booking clicks</span><span class="metric-icon">▣</span></div><div class="metric-value" id="booking">—</div><div class="metric-note">Links leading to the booking page</div></article>
</section>
<section class="content">
 <article class="panel"><div class="panel-head"><div><h2>Traffic overview</h2><p class="panel-sub">Daily page views and clicks · last 14 days</p></div><span class="range">14 DAYS</span></div><div class="chart" id="daily"><div class="empty">No activity yet.</div></div><div class="legend"><span><i></i> Page views</span><span><i class="lg-click"></i> Clicks</span></div></article>
 <article class="panel"><div class="panel-head"><div><h2>Top pages</h2><p class="panel-sub">Pages visitors open most often</p></div><span class="range">TOP 10</span></div><div class="rows" id="pages"><p class="empty">No data yet.</p></div></article>
</section>
<section class="lower">
 <article class="panel"><div class="panel-head"><div><h2>Most clicked</h2><p class="panel-sub">Links and buttons visitors interact with</p></div></div><div class="rows" id="clicks"><p class="empty">No activity yet.</p></div></article>
 <article class="panel"><div class="panel-head"><div><h2>Recent activity</h2><p class="panel-sub">Latest page visits and contact actions</p></div></div><div class="table-wrap"><table><thead><tr><th>Time (EAT)</th><th>Action</th><th>Page</th><th>Link / button</th><th>Source</th></tr></thead><tbody id="recent"><tr><td colspan="5" class="empty">No activity yet.</td></tr></tbody></table></div></article>
</section>
<footer class="foot"><span><strong>Privacy-first tracking.</strong> Activity is recorded only after a visitor accepts analytics cookies.</span><span>Totals cover the last 30 days · All times East Africa Time</span></footer>
</main>
<script src="/js/developer-dashboard.js" defer></script>
</body></html>
