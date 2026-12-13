const crypto = require("crypto");

const SESSION_COOKIE = "pp_dev_session";
const SESSION_TTL = 10 * 60;
const HTML = String.raw`<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex,nofollow,noarchive">
<meta name="theme-color" content="#f6f4ee">
<meta name="referrer" content="no-referrer">
<title>Developer Dashboard | Paradise Point</title>
<link rel="icon" href="/assets/favicon/favicon.ico" sizes="32x32">
<link rel="stylesheet" href="/css/developer-dashboard.css">
</head>
<body>
<div class="scrim" id="scrim"></div>
<div class="app">

  <aside class="sidebar" id="sidebar" aria-label="Dashboard navigation">
    <a class="brand" href="/" aria-label="Paradise Point home">
      <img src="/assets/logo/logo.png" alt="" width="46" height="46">
      <span class="brand-text">
        <strong>Paradise Point</strong>
        <small>Developer studio</small>
      </span>
    </a>

    <nav class="nav-group">
      <div class="nav-label">Analytics</div>
      <nav class="nav" aria-label="Sections">
        <a class="active" href="#overview" aria-current="page">
          <svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="7" height="9" rx="1.5"/><rect x="14" y="3" width="7" height="5" rx="1.5"/><rect x="14" y="12" width="7" height="9" rx="1.5"/><rect x="3" y="16" width="7" height="5" rx="1.5"/></svg>
          Overview
        </a>
        <a href="#traffic">
          <svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 17l5-5 4 3 5-7 4 4"/><path d="M3 21h18"/></svg>
          Traffic &amp; trends
        </a>
        <a href="#pages-section">
          <svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 5h10M4 12h16M4 19h7"/></svg>
          Popular pages
        </a>
        <a href="#contact-section">
          <svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 11.5a8.4 8.4 0 01-9 8.4 9 9 0 01-3.9-.9L3 21l1.9-4.6A8.4 8.4 0 013 11.5 8.4 8.4 0 0111.6 3 8.4 8.4 0 0121 11.5z"/></svg>
          Contact activity
        </a>
        <a href="#activity">
          <svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2"/></svg>
          Recent activity
        </a>
      </nav>
    </nav>

    <nav class="nav-group">
      <div class="nav-label">Workspace</div>
      <nav class="nav" aria-label="Workspace">
        <a href="https://paradisepoint.co.ke/" target="_blank" rel="noopener">
          <svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 4h6v6"/><path d="M20 4l-8.5 8.5"/><path d="M18 14v4a2 2 0 01-2 2H6a2 2 0 01-2-2V8a2 2 0 012-2h4"/></svg>
          View live website
        </a>
        <button class="nav-lock" type="button" id="logout">
          <svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="10" width="16" height="10" rx="2"/><path d="M8 10V7a4 4 0 018 0v3"/></svg>
          Lock dashboard
        </button>
      </nav>
    </nav>

    <div class="side-footer">
      <div class="site-card">
        <span>Public website</span>
        <strong>paradisepoint.co.ke</strong>
        <a href="https://paradisepoint.co.ke/" target="_blank" rel="noopener">Open site ↗</a>
      </div>
      <div class="session-pill"><span class="dot" aria-hidden="true"></span> Private session · auto-locks</div>
    </div>
  </aside>

  <main class="main">

    <header class="topbar">
      <div class="topbar-left">
        <button class="menu-toggle" id="menu-toggle" type="button" aria-expanded="false" aria-controls="sidebar" aria-label="Open navigation">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg>
        </button>
        <div class="greeting">
          <h1>Website analytics</h1>
          <p id="today-line">Loading report period…</p>
        </div>
      </div>
      <div class="topbar-actions">
        <button class="btn" id="refresh" type="button">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12a9 9 0 11-3.2-6.9"/><path d="M21 3v5h-5"/></svg>
          <span class="lbl">Refresh</span>
        </button>
        <button class="btn btn-danger" id="reset" type="button">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 6h18"/><path d="M8 6V4h8v2"/><path d="M6 6l1 14h10l1-14"/></svg>
          <span class="lbl">Reset data</span>
        </button>
        <button class="btn btn-primary" id="lock" type="button">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="10" width="16" height="10" rx="2"/><path d="M8 10V7a4 4 0 018 0v3"/></svg>
          <span class="lbl">Lock</span>
        </button>
      </div>
    </header>

    <p class="status" id="status" role="status" aria-live="polite">Loading your website activity…</p>

    <section id="overview" aria-labelledby="overview-h">
      <div class="section-head">
        <div>
          <h2 id="overview-h">Key numbers</h2>
          <p>Rolling 30-day totals from first-party analytics</p>
        </div>
        <span class="range-chip">Last 30 days</span>
      </div>

      <div class="metrics">
        <article class="metric reveal">
          <div class="metric-top">
            <span class="metric-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="8" r="3.4"/><path d="M4.5 20a7.5 7.5 0 0115 0"/></svg></span>
            <span class="metric-label">Unique visitors</span>
          </div>
          <div class="metric-value" id="visitors">—</div>
          <div class="metric-note">Browsers that accepted analytics</div>
        </article>

        <article class="metric reveal">
          <div class="metric-top">
            <span class="metric-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h10"/></svg></span>
            <span class="metric-label">Sessions</span>
          </div>
          <div class="metric-value" id="sessions">—</div>
          <div class="metric-note">Separate browsing sessions</div>
        </article>

        <article class="metric reveal">
          <div class="metric-top">
            <span class="metric-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="4" width="16" height="16" rx="2"/><path d="M8 9h8M8 13h8M8 17h5"/></svg></span>
            <span class="metric-label">Page views</span>
          </div>
          <div class="metric-value" id="pageviews">—</div>
          <div class="metric-note">Pages opened on the website</div>
          <div class="metric-spark" data-spark="pageviews"></div>
        </article>

        <article class="metric reveal">
          <div class="metric-top">
            <span class="metric-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 11.5a8.4 8.4 0 01-9 8.4 9 9 0 01-3.9-.9L3 21l1.9-4.6A8.4 8.4 0 013 11.5 8.4 8.4 0 0111.6 3 8.4 8.4 0 0121 11.5z"/></svg></span>
            <span class="metric-label">WhatsApp</span>
          </div>
          <div class="metric-value" id="whatsapp">—</div>
          <div class="metric-note">WhatsApp taps and handoffs</div>
          <div class="metric-spark" data-spark="whatsapp"></div>
        </article>

        <article class="metric reveal">
          <div class="metric-top">
            <span class="metric-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4.5 5.5c0 8 6 14 14 14l2-3.5-4-2-2 2a12 12 0 01-6.5-6.5l2-2-2-4z"/></svg></span>
            <span class="metric-label">Phone</span>
          </div>
          <div class="metric-value" id="phone">—</div>
          <div class="metric-note">Call links and call requests</div>
        </article>

        <article class="metric reveal">
          <div class="metric-top">
            <span class="metric-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3.5" y="5" width="17" height="15" rx="2"/><path d="M3.5 10h17M8 3v4M16 3v4"/></svg></span>
            <span class="metric-label">Booking clicks</span>
          </div>
          <div class="metric-value" id="booking">—</div>
          <div class="metric-note">Links leading to the booking page</div>
        </article>
      </div>
    </section>

    <section id="traffic" aria-labelledby="traffic-h">
      <div class="section-head">
        <div>
          <h2 id="traffic-h">Traffic over time</h2>
          <p>Daily page views and clicks · last 14 days</p>
        </div>
        <span class="range-chip">14 days</span>
      </div>

      <div class="row-2">
        <article class="panel">
          <div class="panel-head">
            <div>
              <h3>Daily traffic</h3>
              <p>Hover a day to see its exact figures</p>
            </div>
            <div class="panel-tools">
              <div class="seg" data-series role="group" aria-label="Chart series">
                <button type="button" data-key="both" aria-pressed="true">Both</button>
                <button type="button" data-key="views" aria-pressed="false">Views</button>
                <button type="button" data-key="clicks" aria-pressed="false">Clicks</button>
              </div>
            </div>
          </div>
          <div class="chart-box" id="daily-chart">
            <div class="skeleton sk-block"></div>
          </div>
        </article>

        <article class="panel">
          <div class="panel-head">
            <div>
              <h3>Page-view spread</h3>
              <p>Share of views by page</p>
            </div>
          </div>
          <div id="dist-chart">
            <div class="skeleton sk-block" style="height:132px"></div>
          </div>
        </article>
      </div>
    </section>

    <section id="pages-section" aria-labelledby="pages-h">
      <div class="section-head">
        <div>
          <h2 id="pages-h">Popular pages</h2>
          <p>Where visitors spend their attention</p>
        </div>
        <span class="range-chip">Top 10</span>
      </div>
      <div class="panel">
        <div id="pages" class="rows">
          <div class="skeleton" style="height:150px;border-radius:10px"></div>
        </div>
      </div>
    </section>

    <section id="contact-section" aria-labelledby="contact-h">
      <div class="section-head">
        <div>
          <h2 id="contact-h">How visitors get in touch</h2>
          <p>Taps recorded on contact and booking actions</p>
        </div>
      </div>
      <div class="row-2">
        <article class="panel">
          <div class="panel-head">
            <div>
              <h3>Contact method comparison</h3>
              <p>Which route visitors choose most</p>
            </div>
          </div>
          <div id="contact-chart">
            <div class="skeleton" style="height:128px;border-radius:10px"></div>
          </div>
        </article>

        <article class="panel">
          <div class="panel-head">
            <div>
              <h3>Most pressed elements</h3>
              <p>Links and buttons visitors tap</p>
            </div>
          </div>
          <div id="clicks" class="rows">
            <div class="skeleton" style="height:128px;border-radius:10px"></div>
          </div>
        </article>
      </div>
    </section>

    <section id="activity" aria-labelledby="activity-h">
      <div class="section-head">
        <div>
          <h2 id="activity-h">Recent activity</h2>
          <p>Latest 25 events · all times East Africa Time</p>
        </div>
        <span class="range-chip">Live feed</span>
      </div>
      <div class="panel">
        <div class="table-wrap">
          <table class="log">
            <thead>
              <tr><th scope="col">Time</th><th scope="col">Event</th><th scope="col">Page</th><th scope="col">Detail</th><th scope="col">Device</th></tr>
            </thead>
            <tbody id="recent">
              <tr><td colspan="5" class="empty">Loading activity…</td></tr>
            </tbody>
          </table>
        </div>
        <div class="activity-cards" id="recent-cards"></div>
      </div>
    </section>

    <footer class="dash-footer">
      <span><strong>Privacy-first.</strong> Activity is recorded only after a visitor accepts analytics cookies.</span>
      <span>Totals cover the last 30 days · East Africa Time</span>
    </footer>

  </main>
</div>
<script src="/js/developer-dashboard.js" defer></script>
</body>
</html>
`;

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
