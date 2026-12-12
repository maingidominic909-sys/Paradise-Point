<?php
declare(strict_types=1);
session_name('PP_DEV_SESSION');
$isHttps = (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off') || (($_SERVER['HTTP_X_FORWARDED_PROTO'] ?? '') === 'https');
session_set_cookie_params(['lifetime'=>0,'path'=>'/','secure'=>$isHttps,'httponly'=>true,'samesite'=>'Strict']);
session_start();
$valid = !empty($_SESSION['pp_dev_auth']) && !empty($_SESSION['pp_dev_auth_at']) && (time() - (int)$_SESSION['pp_dev_auth_at']) < 28800;
if (!$valid) { header('Location: /contact.html#booking', true, 302); exit; }
header('Cache-Control: no-store, no-cache, must-revalidate, max-age=0');
header('X-Content-Type-Options: nosniff');
header('Referrer-Policy: no-referrer');
?>
<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex,nofollow,noarchive">
<meta name="theme-color" content="#0a1c17">
<title>Private Analytics | Paradise Point</title>
<style>
:root{color-scheme:dark;--bg:#081611;--panel:#10251d;--panel2:#142e24;--gold:#d7b66c;--muted:#9aada3;--line:rgba(215,182,108,.18);--white:#f6f2e8}
*{box-sizing:border-box}body{margin:0;background:radial-gradient(ellipse at 12% 0%,#18392b 0,transparent 42%),var(--bg);color:var(--white);font:15px/1.55 system-ui,-apple-system,Segoe UI,sans-serif;min-height:100vh}
main{width:min(1180px,calc(100% - 36px));margin:auto;padding:34px 0 64px}.top{display:flex;justify-content:space-between;align-items:center;gap:20px;margin-bottom:34px}.eyebrow{color:var(--gold);letter-spacing:.18em;text-transform:uppercase;font-size:11px;font-weight:700}.top h1{font:300 clamp(30px,5vw,48px)/1.05 Georgia,serif;margin:8px 0}.sub{color:var(--muted);margin:0}.logout{border:1px solid var(--line);background:transparent;color:var(--white);padding:11px 16px;border-radius:999px;cursor:pointer}.logout:hover{border-color:var(--gold);color:var(--gold)}
.status{margin:18px 0 24px;color:var(--muted);font-size:13px}.grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px}.card,.panel{background:linear-gradient(145deg,rgba(20,46,36,.96),rgba(12,30,23,.96));border:1px solid var(--line);border-radius:18px;padding:20px;box-shadow:0 18px 55px #0002}.metric-label{color:var(--muted);font-size:12px;text-transform:uppercase;letter-spacing:.1em}.metric{font-size:clamp(30px,4vw,42px);font-weight:650;letter-spacing:-.04em;margin-top:8px}.metric-note{font-size:12px;color:var(--muted);margin-top:3px}.sections{display:grid;grid-template-columns:1fr 1fr;gap:14px;margin-top:14px}.panel h2{font:300 25px Georgia,serif;margin:0 0 16px}.rows{display:grid;gap:12px}.barrow{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:8px;font-size:13px}.bar{grid-column:1/-1;background:#07130e;height:7px;border-radius:10px;overflow:hidden}.bar i{display:block;height:100%;background:linear-gradient(90deg,#9c7b3b,var(--gold));border-radius:10px}.empty{color:var(--muted);font-size:13px}.tablewrap{overflow:auto}table{width:100%;border-collapse:collapse;font-size:13px;min-width:560px}th,td{text-align:left;padding:11px 9px;border-bottom:1px solid var(--line);vertical-align:top}th{color:var(--gold);font-size:11px;text-transform:uppercase;letter-spacing:.08em}td{color:#dce5df}.pill{display:inline-block;border:1px solid var(--line);border-radius:999px;padding:3px 8px;color:var(--gold);font-size:11px}.footer{color:var(--muted);font-size:12px;margin-top:20px}@media(max-width:760px){main{width:min(100% - 24px,600px);padding-top:22px}.top{align-items:flex-start}.grid{grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}.card,.panel{padding:15px;border-radius:15px}.sections{grid-template-columns:1fr}.metric{font-size:32px}}@media(max-width:380px){.grid{grid-template-columns:1fr 1fr}.metric{font-size:28px}}
</style>
</head>
<body>
<main>
<header class="top"><div><div class="eyebrow">Paradise Point · Private developer view</div><h1>Website activity</h1><p class="sub">Anonymous visitor activity from the last 30 days.</p></div><button class="logout" id="logout">Lock dashboard ↗</button></header>
<p class="status" id="status" role="status">Loading analytics…</p>
<section class="grid" aria-label="Key metrics">
 <article class="card"><div class="metric-label">Unique visitors</div><div class="metric" id="visitors">—</div><div class="metric-note">Browsers that accepted analytics</div></article>
 <article class="card"><div class="metric-label">Visits / sessions</div><div class="metric" id="sessions">—</div><div class="metric-note">Separate browsing sessions</div></article>
 <article class="card"><div class="metric-label">Page views</div><div class="metric" id="pageviews">—</div><div class="metric-note">Pages opened across the site</div></article>
 <article class="card"><div class="metric-label">WhatsApp actions</div><div class="metric" id="whatsapp">—</div><div class="metric-note">WhatsApp links and booking handoffs</div></article>
 <article class="card"><div class="metric-label">Phone actions</div><div class="metric" id="phone">—</div><div class="metric-note">Call links and call booking actions</div></article>
 <article class="card"><div class="metric-label">Booking page clicks</div><div class="metric" id="booking">—</div><div class="metric-note">Links that lead to the booking page</div></article>
</section>
<section class="sections">
 <article class="panel"><h2>Most visited pages</h2><div class="rows" id="pages"><p class="empty">No data yet.</p></div></article>
 <article class="panel"><h2>Contact and booking activity</h2><div class="rows" id="actions"><p class="empty">No data yet.</p></div></article>
</section>
<section class="panel" style="margin-top:14px"><h2>Recent visitor activity</h2><div class="tablewrap"><table><thead><tr><th>Time (EAT)</th><th>Action</th><th>Page</th><th>Button / link</th><th>Source</th></tr></thead><tbody id="recent"><tr><td colspan="5" class="empty">No activity yet.</td></tr></tbody></table></div></section>
<p class="footer">Analytics are recorded only after a visitor chooses “Accept all” in the cookie notice. This dashboard does not collect booking names, phone numbers, or message contents. Figures begin when this feature is uploaded and active.</p>
</main>
<script>
(function(){
 const $=id=>document.getElementById(id);
 const labels={page_view:'Page view',whatsapp_click:'WhatsApp link',phone_click:'Phone link',booking_link_click:'Booking link',maps_click:'Directions',booking_request_whatsapp:'Booking via WhatsApp',booking_request_call:'Booking call',booking_request_sms:'Booking SMS',other_contact_click:'Other contact'};
 function set(id,v){$(id).textContent=String(v??0)}
 function list(el,obj,format){
  const entries=Object.entries(obj||{}).filter(x=>x[1]>0);
  if(!entries.length){el.innerHTML='<p class="empty">No activity recorded yet.</p>';return}
  const max=Math.max(...entries.map(x=>x[1]),1);
  el.innerHTML=entries.map(([name,n])=>'<div class="barrow"><span>'+format(name)+'</span><strong>'+n+'</strong><div class="bar"><i style="width:'+Math.max(3,n/max*100)+'%"></i></div></div>').join('');
 }
 async function load(){
  try{
   const r=await fetch('/developer-analytics.php?action=summary',{credentials:'same-origin',cache:'no-store'});
   if(r.status===401){location.replace('/contact.html#booking');return}
   const j=await r.json();if(!j.ok)throw new Error('Unable to load');
   const s=j.summary;set('visitors',s.visitors);set('sessions',s.sessions);set('pageviews',s.counts.page_view||0);set('whatsapp',s.whatsapp);set('phone',s.phone);set('booking',s.booking_links);
   list($('pages'),s.pages,n=>n);
   list($('actions'),s.actions,n=>labels[n]||n.replaceAll('_',' '));
   const rows=s.recent||[];
   $('recent').innerHTML=rows.length?rows.map(x=>{
    const d=new Date(x.at);const time=new Intl.DateTimeFormat('en-KE',{timeZone:'Africa/Nairobi',dateStyle:'medium',timeStyle:'short'}).format(d);
    return '<tr><td>'+time+'</td><td><span class="pill">'+(labels[x.event]||x.event)+'</span></td><td></td><td></td><td></td></tr>';
   }).join(''):'<tr><td colspan="5" class="empty">No activity recorded yet. Accept analytics on the public site and test a few pages.</td></tr>';
   rows.forEach((x,i)=>{const tr=$('recent').rows[i];if(!tr)return;tr.cells[2].textContent=x.page||'';tr.cells[3].textContent=x.label||'—';tr.cells[4].textContent=x.source||'—'});
   $('status').textContent='Updated '+new Intl.DateTimeFormat('en-KE',{timeZone:'Africa/Nairobi',dateStyle:'medium',timeStyle:'short'}).format(new Date())+' · Last 30 days';
  }catch(e){$('status').textContent='Could not load analytics. Check that PHP is enabled and the private storage folder is writable.'}
 }
 $('logout').addEventListener('click',async()=>{try{await fetch('/developer-analytics.php?action=logout',{method:'POST',credentials:'same-origin'})}finally{location.replace('/contact.html#booking')}});
 load();
})();
</script>
</body></html>
