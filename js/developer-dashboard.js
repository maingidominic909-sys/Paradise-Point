/* =====================================================================
   PARADISE POINT — PRIVATE DEVELOPER DASHBOARD CLIENT
   Used by both dashboard surfaces (PHP and the Vercel function).

   Contract that must not change:
     IDs      visitors sessions pageviews whatsapp phone booking
              daily pages clicks recent reset logout status
     API      GET  /developer-analytics.php?action=summary
              POST /developer-analytics.php?action=reset | lock
     Behaviour auto-lock on tab hide / pagehide / bfcache restore,
              session-expiry redirect, reset without confirmation by design.

   Charts are hand-drawn SVG. No charting library is loaded: the site CSP
   is `script-src 'self'`, an external CDN would be blocked, and shipping a
   vendored library would add weight for four charts.
   ===================================================================== */
(function () {
  'use strict';

  var $ = function (id) { return document.getElementById(id); };
  var reduceMotion = window.matchMedia
    ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
    : false;

  var EVENT_LABELS = {
    page_view: 'Page view',
    whatsapp_click: 'WhatsApp link',
    phone_click: 'Phone link',
    booking_link_click: 'Booking link',
    maps_click: 'Directions',
    link_click: 'Link click',
    button_click: 'Button click',
    booking_request_whatsapp: 'Booking via WhatsApp',
    booking_request_call: 'Booking call',
    booking_request_sms: 'Booking SMS',
    other_contact_click: 'Other contact'
  };

  var CONTACT_EVENTS = {
    whatsapp_click: 1, phone_click: 1, booking_link_click: 1, maps_click: 1,
    booking_request_whatsapp: 1, booking_request_call: 1, booking_request_sms: 1,
    other_contact_click: 1
  };

  var fmt = new Intl.NumberFormat('en-KE');
  function number(n) { return fmt.format(Number(n) || 0); }

  function status(message, type) {
    var el = $('status');
    if (!el) return;
    el.className = 'status' + (type ? ' ' + type : '');
    el.replaceChildren();
    if (type === 'loading') {
      var sp = document.createElement('span');
      sp.className = 'spin';
      sp.setAttribute('aria-hidden', 'true');
      el.appendChild(sp);
    }
    el.appendChild(document.createTextNode(message));
  }

  /* ------------------------------------------------------------------
     Small helpers
     ------------------------------------------------------------------ */
  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }
  function svgEl(tag, attrs) {
    var n = document.createElementNS('http://www.w3.org/2000/svg', tag);
    if (attrs) Object.keys(attrs).forEach(function (k) { n.setAttribute(k, attrs[k]); });
    return n;
  }
  function emptyState(container, title, body) {
    var wrap = el('div', 'empty');
    wrap.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" ' +
      'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      '<path d="M3 17V9m5 8V5m5 12v-6m5 6V8"/></svg>';
    wrap.appendChild(el('strong', null, title));
    if (body) wrap.appendChild(el('p', null, body));
    container.replaceChildren(wrap);
  }
  function prettyPage(p) {
    if (!p) return '—';
    var name = String(p).split('/').pop() || 'index.html';
    return name;
  }

  /* ------------------------------------------------------------------
     Tooltip (one element, shared by every chart)
     ------------------------------------------------------------------ */
  var tip = null;
  function showTip(box, html, x, y) {
    if (!tip) {
      tip = el('div', 'pp-tip');
      tip.setAttribute('role', 'presentation');
      document.body.appendChild(tip);
    }
    tip.innerHTML = html;
    var host = box.getBoundingClientRect();
    tip.style.left = (host.left + window.scrollX + x) + 'px';
    tip.style.top = (host.top + window.scrollY + y) + 'px';
    tip.classList.add('show');
  }
  function hideTip() { if (tip) tip.classList.remove('show'); }

  /* ------------------------------------------------------------------
     AREA + LINE CHART — traffic over 14 days
     series: [{key,label,colour,values:[]}]
     ------------------------------------------------------------------ */
  function drawAreaChart(box, days, series) {
    box.replaceChildren();
    if (!days || !days.length) {
      emptyState(box, 'No traffic recorded yet',
        'Daily page views and clicks appear here once visitors accept analytics cookies.');
      return null;
    }

    // A 760x260 viewBox squeezed into a phone column is a 3:1 strip. On narrow
    // containers use a squarer box so the plot keeps usable height and the
    // axis type scales up with it.
    var narrow = box.clientWidth > 0 && box.clientWidth < 520;
    var W = narrow ? 420 : 760;
    var H = narrow ? 250 : 260;
    var padL = narrow ? 30 : 34, padR = 12, padT = 14, padB = narrow ? 26 : 30;
    var iw = W - padL - padR;
    var ih = H - padT - padB;

    var peak = 1;
    series.forEach(function (s) {
      s.values.forEach(function (v) { if (v > peak) peak = v; });
    });
    // Round the axis top to a readable number. Plain 1/2/5 rounding pushes a
    // peak of 110 all the way to 200 and flattens the chart, so use a finer
    // ladder and take the first rung at or above the peak.
    var mag = Math.pow(10, Math.floor(Math.log10(peak)));
    var ladder = [1, 1.2, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10];
    var top = mag * 10;
    for (var li = 0; li < ladder.length; li++) {
      if (mag * ladder[li] >= peak) { top = mag * ladder[li]; break; }
    }
    top = Math.max(4, Math.ceil(top));

    var svg = svgEl('svg', {
      viewBox: '0 0 ' + W + ' ' + H,
      role: 'img',
      'aria-label': 'Daily traffic over the last 14 days'
    });

    // horizontal grid + y labels
    var ticks = 4;
    for (var t = 0; t <= ticks; t++) {
      var y = padT + ih - (ih * t / ticks);
      svg.appendChild(svgEl('line', {
        x1: padL, y1: y, x2: W - padR, y2: y, class: 'grid-line'
      }));
      var lab = svgEl('text', {
        x: padL - 8, y: y + 3.5, class: 'axis-text', 'text-anchor': 'end'
      });
      lab.textContent = number(Math.round(top * t / ticks));
      svg.appendChild(lab);
    }

    function xAt(i) {
      return padL + (days.length === 1 ? iw / 2 : (iw * i) / (days.length - 1));
    }
    function yAt(v) { return padT + ih - (ih * v) / top; }

    // smooth path through the points (Catmull-Rom -> cubic bezier)
    function smoothPath(values) {
      var pts = values.map(function (v, i) { return [xAt(i), yAt(v)]; });
      if (pts.length < 2) return '';
      var d = 'M' + pts[0][0] + ',' + pts[0][1];
      for (var i = 0; i < pts.length - 1; i++) {
        var p0 = pts[i - 1] || pts[i];
        var p1 = pts[i];
        var p2 = pts[i + 1];
        var p3 = pts[i + 2] || p2;
        var c1x = p1[0] + (p2[0] - p0[0]) / 6;
        var c1y = p1[1] + (p2[1] - p0[1]) / 6;
        var c2x = p2[0] - (p3[0] - p1[0]) / 6;
        var c2y = p2[1] - (p3[1] - p1[1]) / 6;
        d += ' C' + c1x + ',' + c1y + ' ' + c2x + ',' + c2y + ' ' + p2[0] + ',' + p2[1];
      }
      return d;
    }

    series.forEach(function (s, si) {
      var line = smoothPath(s.values);
      if (!line) return;

      // soft area wash only for the primary series, to avoid a muddy stack
      if (si === 0) {
        var area = line + ' L' + xAt(days.length - 1) + ',' + (padT + ih) +
                   ' L' + padL + ',' + (padT + ih) + ' Z';
        svg.appendChild(svgEl('path', {
          d: area, fill: s.colour, opacity: '0.10', class: 'area-series'
        }));
      }

      var path = svgEl('path', {
        d: line, fill: 'none', stroke: s.colour, 'stroke-width': 2.1,
        'stroke-linecap': 'round', 'stroke-linejoin': 'round'
      });
      if (!reduceMotion) {
        var len = 1400;
        path.setAttribute('stroke-dasharray', len);
        path.setAttribute('style', '--dash:' + len);
        path.setAttribute('class', 'draw-in');
      }
      svg.appendChild(path);
    });

    // x labels — every other day so they never collide
    days.forEach(function (d, i) {
      if (i % 2 !== 0 && i !== days.length - 1) return;
      var txt = svgEl('text', {
        x: xAt(i), y: H - 9, class: 'axis-text', 'text-anchor': 'middle'
      });
      txt.textContent = (d.day || '').slice(8);
      svg.appendChild(txt);
    });

    // hover interaction
    var hoverLine = svgEl('line', {
      y1: padT, y2: padT + ih, class: 'hover-line'
    });
    svg.appendChild(hoverLine);
    var dots = series.map(function (s) {
      var c = svgEl('circle', {
        r: 3.6, fill: '#fff', stroke: s.colour, 'stroke-width': 2, class: 'hover-dot'
      });
      svg.appendChild(c);
      return c;
    });

    var hit = svgEl('rect', {
      x: padL, y: padT, width: iw, height: ih, fill: 'transparent'
    });
    svg.appendChild(hit);

    hit.addEventListener('pointermove', function (ev) {
      var box2 = svg.getBoundingClientRect();
      var relX = (ev.clientX - box2.left) / box2.width * W;
      var i = Math.round((relX - padL) / (iw / Math.max(1, days.length - 1)));
      i = Math.max(0, Math.min(days.length - 1, i));
      var d = days[i];
      hoverLine.setAttribute('x1', xAt(i));
      hoverLine.setAttribute('x2', xAt(i));
      hoverLine.style.opacity = '1';
      series.forEach(function (s, si) {
        dots[si].setAttribute('cx', xAt(i));
        dots[si].setAttribute('cy', yAt(s.values[i] || 0));
        dots[si].style.opacity = '1';
      });
      var html = '<b>' + (d.day || '') + '</b>';
      series.forEach(function (s) {
        html += '<br><span class="k">' + s.label + '</span> ' + number(s.values[i] || 0);
      });
      var px = (xAt(i) / W) * box2.width;
      var py = (yAt(series[0].values[i] || 0) / H) * box2.height;
      showTip(box, html, px, py);
    });
    hit.addEventListener('pointerleave', function () {
      hoverLine.style.opacity = '0';
      dots.forEach(function (d) { d.style.opacity = '0'; });
      hideTip();
    });

    box.appendChild(svg);

    // legend
    var legend = el('div', 'chart-legend');
    series.forEach(function (s) {
      var item = el('span');
      var sw = el('i');
      sw.style.background = s.colour;
      item.appendChild(sw);
      item.appendChild(document.createTextNode(s.label));
      legend.appendChild(item);
    });
    box.appendChild(legend);
    return svg;
  }

  /* ------------------------------------------------------------------
     SPARKLINE — one series, no axes (metric cards)
     ------------------------------------------------------------------ */
  function sparkline(values, colour) {
    var W = 120, H = 26, pad = 2;
    if (!values.length) return null;
    // a flat line at zero is noise, not information
    if (!values.some(function (v) { return v > 0; })) return null;
    var peak = Math.max.apply(null, values.concat([1]));
    var pts = values.map(function (v, i) {
      var x = pad + (W - pad * 2) * (values.length === 1 ? .5 : i / (values.length - 1));
      var y = H - pad - ((H - pad * 2) * v) / peak;
      return x + ',' + y;
    });
    var svg = svgEl('svg', { viewBox: '0 0 ' + W + ' ' + H, 'aria-hidden': 'true' });
    svg.appendChild(svgEl('polyline', {
      points: pts.join(' '), fill: 'none', stroke: colour,
      'stroke-width': 1.8, 'stroke-linecap': 'round', 'stroke-linejoin': 'round',
      opacity: '.85'
    }));
    return svg;
  }

  /* ------------------------------------------------------------------
     HORIZONTAL BAR LIST — top pages, most clicked
     ------------------------------------------------------------------ */
  function renderBars(id, obj, options) {
    var host = $(id);
    if (!host) return;
    options = options || {};
    host.replaceChildren();

    var entries = Object.keys(obj || {})
      .map(function (k) { return [k, Number(obj[k]) || 0]; })
      .filter(function (e) { return e[1] > 0; })
      .sort(function (a, b) { return b[1] - a[1]; })
      .slice(0, options.limit || 10);

    if (!entries.length) {
      emptyState(host, options.emptyTitle || 'No activity recorded yet',
        options.emptyBody || 'This fills in as visitors browse with analytics consent.');
      return;
    }

    var total = entries.reduce(function (s, e) { return s + e[1]; }, 0);
    var max = entries[0][1];
    var list = el('div', 'barlist');

    entries.forEach(function (entry) {
      var name = entry[0], value = entry[1];
      var row = el('div', 'barlist-row');

      var label = el('span', 'barlist-name', options.pretty ? options.pretty(name) : name);
      label.title = name;
      row.appendChild(label);

      var track = el('div', 'barlist-track');
      var fill = el('i', 'barlist-fill');
      fill.style.width = Math.max(3, (value / max) * 100) + '%';
      track.appendChild(fill);
      row.appendChild(track);

      row.appendChild(el('span', 'barlist-value', number(value)));

      if (options.showShare && total) {
        var pct = Math.round((value / total) * 100);
        row.appendChild(el('span', 'barlist-sub', pct + '% of page views'));
      }
      list.appendChild(row);
    });

    host.appendChild(list);
  }

  /* ------------------------------------------------------------------
     DONUT — share of a whole
     ------------------------------------------------------------------ */
  var DONUT_COLOURS = ['#20362a', '#96733a', '#c3a468', '#47634f', '#8a9a7e',
                       '#d9c9a6', '#6b7f6a', '#b8a06a', '#93a48c', '#e2d6bb'];

  function drawDonut(host, entries, label, centreTotal, centreCaption) {
    host.replaceChildren();
    entries = (entries || []).filter(function (e) { return e[1] > 0; });
    if (!entries.length) {
      emptyState(host, 'Nothing to chart yet', 'Share of activity appears once data is recorded.');
      return;
    }
    // `pages` is a top-10 list, so the slices do not always add up to the
    // site's real page-view total. Use the authoritative figure for the
    // centre, and keep slice percentages relative to the listed pages.
    var listed = entries.reduce(function (s, e) { return s + e[1]; }, 0);
    var total = centreTotal || listed;

    var size = 132, r = 52, cx = size / 2, cy = size / 2;
    var circ = 2 * Math.PI * r;
    var svg = svgEl('svg', {
      viewBox: '0 0 ' + size + ' ' + size, width: size, height: size,
      role: 'img', 'aria-label': label || 'Activity distribution'
    });
    svg.appendChild(svgEl('circle', {
      cx: cx, cy: cy, r: r, fill: 'none', stroke: '#f0ece2', 'stroke-width': 15
    }));

    var offset = 0;
    entries.forEach(function (e, i) {
      var frac = e[1] / total;
      var seg = svgEl('circle', {
        cx: cx, cy: cy, r: r, fill: 'none',
        stroke: DONUT_COLOURS[i % DONUT_COLOURS.length],
        'stroke-width': 15,
        'stroke-dasharray': (circ * frac) + ' ' + (circ * (1 - frac)),
        'stroke-dashoffset': -offset,
        transform: 'rotate(-90 ' + cx + ' ' + cy + ')'
      });
      var t = svgEl('title');
      t.textContent = e[0] + ': ' + number(e[1]) + ' (' + Math.round(frac * 100) + '% of listed pages)';
      seg.appendChild(t);
      svg.appendChild(seg);
      offset += circ * frac;
    });

    var big = svgEl('text', {
      x: cx, y: cy - 2, 'text-anchor': 'middle',
      fill: '#20362a', 'font-size': total > 99999 ? '16' : '19',
      'font-family': 'Georgia, serif'
    });
    big.textContent = number(total);
    svg.appendChild(big);
    var small = svgEl('text', {
      x: cx, y: cy + 13, 'text-anchor': 'middle',
      fill: '#808c82', 'font-size': '8.5', 'letter-spacing': '.8'
    });
    small.textContent = (centreCaption || 'PAGE VIEWS').toUpperCase();
    svg.appendChild(small);

    var wrap = el('div', 'donut-wrap');
    wrap.appendChild(svg);

    var legend = el('div', 'donut-legend');
    entries.forEach(function (e, i) {
      var row = el('div');
      var sw = el('i');
      sw.style.background = DONUT_COLOURS[i % DONUT_COLOURS.length];
      row.appendChild(sw);
      var name = el('span', null, e[0]);
      name.title = e[0];
      row.appendChild(name);
      row.appendChild(el('b', null, Math.round(e[1] / total * 100) + '%'));
      legend.appendChild(row);
    });
    wrap.appendChild(legend);
    host.appendChild(wrap);
  }

  /* ------------------------------------------------------------------
     COMPARISON BARS — contact methods
     ------------------------------------------------------------------ */
  function drawComparison(host, entries) {
    host.replaceChildren();
    var rows = (entries || []).filter(function (e) { return e[1] > 0; });
    if (!rows.length) {
      emptyState(host, 'No contact actions yet',
        'WhatsApp, phone and booking clicks appear here as visitors get in touch.');
      return;
    }
    var max = Math.max.apply(null, rows.map(function (r) { return r[1]; }));
    var list = el('div', 'barlist');
    rows.forEach(function (r) {
      var row = el('div', 'barlist-row');
      row.appendChild(el('span', 'barlist-name', r[0]));
      var track = el('div', 'barlist-track');
      var fill = el('i', 'barlist-fill');
      fill.style.width = Math.max(4, (r[1] / max) * 100) + '%';
      track.appendChild(fill);
      row.appendChild(track);
      row.appendChild(el('span', 'barlist-value', number(r[1])));
      list.appendChild(row);
    });
    host.appendChild(list);
  }

  /* ------------------------------------------------------------------
     RECENT ACTIVITY — table on desktop, cards on mobile
     ------------------------------------------------------------------ */
  function eventClass(evt) {
    if (/booking_request/.test(evt)) return 'is-booking';
    if (CONTACT_EVENTS[evt]) return 'is-contact';
    return '';
  }
  function eventTag(evt) {
    var tag = el('span', 'event-tag ' + eventClass(evt));
    tag.appendChild(el('i'));
    tag.appendChild(document.createTextNode(EVENT_LABELS[evt] || String(evt || 'Activity')));
    return tag;
  }
  function whenText(iso) {
    var d = new Date(iso);
    if (isNaN(d.getTime())) return '—';
    return new Intl.DateTimeFormat('en-KE', {
      timeZone: 'Africa/Nairobi', dateStyle: 'medium', timeStyle: 'short'
    }).format(d);
  }

  function renderRecent(rows) {
    var tbody = $('recent');
    var cards = $('recent-cards');

    if (!rows || !rows.length) {
      if (tbody) {
        tbody.replaceChildren();
        var tr = el('tr'); var td = el('td');
        td.colSpan = 5; td.className = 'empty';
        td.textContent = 'No activity recorded yet. Once analytics consent is accepted, visits and clicks appear here.';
        tr.appendChild(td); tbody.appendChild(tr);
      }
      if (cards) emptyState(cards, 'No activity yet', 'Visits and clicks will be listed here.');
      return;
    }

    if (tbody) {
      tbody.replaceChildren();
      rows.forEach(function (item) {
        var tr = el('tr');
        tr.appendChild(el('td', null, whenText(item.at)));
        var tdEvent = el('td'); tdEvent.appendChild(eventTag(item.event)); tr.appendChild(tdEvent);
        tr.appendChild(el('td', null, prettyPage(item.page)));
        tr.appendChild(el('td', null, item.label || '—'));
        tr.appendChild(el('td', null, item.source || '—'));
        tbody.appendChild(tr);
      });
    }

    if (cards) {
      cards.replaceChildren();
      rows.forEach(function (item) {
        var card = el('div', 'activity-card');
        var top = el('div', 'activity-card-top');
        top.appendChild(eventTag(item.event));
        var time = el('time', null, whenText(item.at));
        if (item.at) time.setAttribute('datetime', item.at);
        top.appendChild(time);
        card.appendChild(top);
        card.appendChild(el('div', 'page', prettyPage(item.page)));
        if (item.label) card.appendChild(el('div', 'detail', item.label));
        cards.appendChild(card);
      });
    }
  }

  /* ------------------------------------------------------------------
     DAILY SERIES — normalise whatever the API sent
     ------------------------------------------------------------------ */
  function normaliseDaily(daily) {
    var days = Array.isArray(daily) ? daily : [];
    return days.map(function (d) {
      return { day: d.day || '', views: Number(d.views) || 0, clicks: Number(d.clicks) || 0 };
    });
  }

  var state = { days: [], seriesKey: 'both' };

  function renderTraffic() {
    var box = $('daily-chart');
    if (!box) return;
    var days = state.days;
    var series;
    if (state.seriesKey === 'views') {
      series = [{ key: 'views', label: 'Page views', colour: '#20362a',
        values: days.map(function (d) { return d.views; }) }];
    } else if (state.seriesKey === 'clicks') {
      series = [{ key: 'clicks', label: 'Clicks', colour: '#96733a',
        values: days.map(function (d) { return d.clicks; }) }];
    } else {
      series = [
        { key: 'views', label: 'Page views', colour: '#20362a',
          values: days.map(function (d) { return d.views; }) },
        { key: 'clicks', label: 'Clicks', colour: '#96733a',
          values: days.map(function (d) { return d.clicks; }) }
      ];
    }
    drawAreaChart(box, days, series);
  }

  function renderDailySpots(days) {
    var views = days.map(function (d) { return d.views; });
    var clicks = days.map(function (d) { return d.clicks; });
    var pv = document.querySelector('[data-spark="pageviews"]');
    var wv = document.querySelector('[data-spark="whatsapp"]');
    if (pv) { pv.replaceChildren(); var s = sparkline(views, '#20362a'); if (s) pv.appendChild(s); }
    if (wv) { wv.replaceChildren(); var c = sparkline(clicks, '#96733a'); if (c) wv.appendChild(c); }
  }

  /* ------------------------------------------------------------------
     SUMMARY RENDER
     ------------------------------------------------------------------ */
  function renderSummary(s) {
    s = s || {};
    var counts = s.counts || {};

    var setMetric = function (id, value) {
      var node = $(id);
      if (node) node.textContent = number(value);
    };
    setMetric('visitors', s.visitors);
    setMetric('sessions', s.sessions);
    setMetric('pageviews', counts.page_view);
    setMetric('whatsapp', s.whatsapp);
    setMetric('phone', s.phone);
    setMetric('booking', s.booking_links);

    state.days = normaliseDaily(s.daily);
    renderTraffic();
    renderDailySpots(state.days);

    renderBars('pages', s.pages, {
      limit: 10, pretty: prettyPage, showShare: true,
      emptyTitle: 'No pages recorded yet',
      emptyBody: 'Page views appear here once visitors accept analytics cookies.'
    });

    renderBars('clicks', s.clicks, {
      limit: 10,
      emptyTitle: 'No clicks recorded yet',
      emptyBody: 'Links and buttons visitors press are listed here.'
    });

    // Contact-method comparison: only events the site actually records.
    var whatsapp = (counts.whatsapp_click || 0) + (counts.booking_request_whatsapp || 0);
    var phone = (counts.phone_click || 0) + (counts.booking_request_call || 0);
    var booking = counts.booking_link_click || 0;
    var maps = counts.maps_click || 0;
    var sms = counts.booking_request_sms || 0;

    drawComparison($('contact-chart'), [
      ['WhatsApp', whatsapp],
      ['Phone', phone],
      ['Booking link', booking],
      ['Directions', maps],
      ['SMS', sms]
    ]);

    // Traffic distribution donut across the top pages (real page_view counts).
    // `pages` holds the top 10 pages, so the centre shows the site's real
    // page-view count and any residual becomes an "Other pages" slice.
    var pageEntries = Object.keys(s.pages || {})
      .map(function (k) { return [prettyPage(k), Number(s.pages[k]) || 0]; })
      .filter(function (e) { return e[1] > 0; })
      .sort(function (a, b) { return b[1] - a[1]; });
    var listedTotal = pageEntries.reduce(function (n, e) { return n + e[1]; }, 0);
    var pageviewTotal = Number(counts.page_view) || listedTotal;
    var unlisted = Math.max(0, pageviewTotal - listedTotal);

    var donutEntries = pageEntries.length > 6 ? pageEntries.slice(0, 6) : pageEntries;
    var tail = pageEntries.slice(6).reduce(function (n, e) { return n + e[1]; }, 0) + unlisted;
    if (tail > 0) donutEntries = donutEntries.concat([['Other pages', tail]]);

    drawDonut($('dist-chart'), donutEntries, 'Share of page views by page',
      pageviewTotal, 'page views');

    renderRecent(s.recent || []);
  }

  /* ------------------------------------------------------------------
     LOAD
     ------------------------------------------------------------------ */
  var isFirstLoad = true;

  function showSkeletons() {
    ['visitors', 'sessions', 'pageviews', 'whatsapp', 'phone', 'booking'].forEach(function (id) {
      var node = $(id);
      if (node && node.textContent === '—') {
        node.textContent = '';
        node.dataset.pending = '1';
      }
    });
  }

  async function load() {
    if (isFirstLoad) {
      showSkeletons();
      status('Loading your website activity…', 'loading');
    } else {
      status('Refreshing…', 'loading');
    }
    var btn = $('refresh');
    if (btn) btn.disabled = true;

    try {
      var response = await fetch('/developer-analytics.php?action=summary', {
        credentials: 'same-origin', cache: 'no-store'
      });
      if (response.status === 401) { location.replace('/contact.html#booking'); return; }
      var result = await response.json();
      if (!response.ok || !result.ok) throw new Error('Analytics could not be loaded.');
      renderSummary(result.summary || {});
      status('Updated ' + new Intl.DateTimeFormat('en-KE', {
        timeZone: 'Africa/Nairobi', dateStyle: 'medium', timeStyle: 'short'
      }).format(new Date()) + ' · Rolling 30 days', 'ok');
    } catch (error) {
      status('Could not load analytics. Check the Vercel analytics service and database connection.', 'err');
    } finally {
      if (btn) btn.disabled = false;
      isFirstLoad = false;
    }
  }

  /* ------------------------------------------------------------------
     SERIES TOGGLE
     ------------------------------------------------------------------ */
  var seg = document.querySelector('[data-series]');
  if (seg) {
    seg.addEventListener('click', function (e) {
      var b = e.target.closest('button[data-key]');
      if (!b) return;
      state.seriesKey = b.getAttribute('data-key');
      Array.prototype.forEach.call(seg.querySelectorAll('button'), function (x) {
        x.setAttribute('aria-pressed', String(x === b));
      });
      renderTraffic();
    });
  }

  /* ------------------------------------------------------------------
     SIDEBAR DRAWER (mobile)
     ------------------------------------------------------------------ */
  var sidebar = document.querySelector('.sidebar');
  var toggle = $('menu-toggle');
  var scrim = $('scrim');

  function setDrawer(open) {
    if (!sidebar) return;
    sidebar.classList.toggle('open', open);
    if (scrim) scrim.classList.toggle('show', open);
    if (toggle) toggle.setAttribute('aria-expanded', String(open));
    document.body.style.overflow = open ? 'hidden' : '';
    if (open) {
      var first = sidebar.querySelector('a, button');
      if (first) first.focus({ preventScroll: true });
    }
  }
  if (toggle) toggle.addEventListener('click', function () {
    setDrawer(!sidebar.classList.contains('open'));
  });
  if (scrim) scrim.addEventListener('click', function () { setDrawer(false); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && sidebar && sidebar.classList.contains('open')) setDrawer(false);
  });
  if (sidebar) {
    sidebar.addEventListener('click', function (e) {
      if (e.target.closest('a[href^="#"]')) setDrawer(false);
    });
  }

  /* ------------------------------------------------------------------
     ACTIVE NAV ITEM follows the section in view
     ------------------------------------------------------------------ */
  (function navSpy() {
    var links = Array.prototype.slice.call(document.querySelectorAll('.nav a[href^="#"]'));
    if (!links.length || !('requestAnimationFrame' in window)) return;
    var map = {};
    links.forEach(function (a) {
      var id = a.getAttribute('href').slice(1);
      var section = document.getElementById(id);
      if (section) map[id] = a;
    });
    var ids = Object.keys(map);
    if (!ids.length) return;
    // Several sections can be in the band at once, so resolve the active item
    // from a probe line near the top of the viewport: the last section whose
    // top has already passed the line wins. On short pages the final section
    // can never reach the line, so the bottom of the document selects it.
    var ticking = false;
    function sync() {
      ticking = false;
      var PROBE = 140;
      var atBottom = window.innerHeight + window.scrollY >=
        document.documentElement.scrollHeight - 4;
      var current = ids[0];
      for (var i = 0; i < ids.length; i++) {
        var section = document.getElementById(ids[i]);
        if (section && section.getBoundingClientRect().top <= PROBE) current = ids[i];
      }
      if (atBottom) {
        // the document is scrolled out; pick whichever section sits nearest
        // the middle of the viewport rather than forcing the last one
        var mid = window.innerHeight / 2;
        var nearest = Infinity;
        ids.forEach(function (id) {
          var r = document.getElementById(id).getBoundingClientRect();
          var d = Math.abs(r.top + r.height / 2 - mid);
          if (d < nearest) { nearest = d; current = id; }
        });
      }
      links.forEach(function (l) { l.classList.toggle('active', l === map[current]); });
    }
    function request() {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(sync);
    }
    window.addEventListener('scroll', request, { passive: true });
    window.addEventListener('resize', request, { passive: true });
    sync();
  })();

  /* ------------------------------------------------------------------
     LOCK / LOGOUT — unchanged behaviour
     ------------------------------------------------------------------ */
  var lockStarted = false;
  var lockUrl = '/developer-analytics.php?action=lock';

  function sendLockBeacon() {
    if (lockStarted) return;
    lockStarted = true;
    try {
      if (navigator.sendBeacon) {
        navigator.sendBeacon(lockUrl, new Blob(['{}'], { type: 'application/json' }));
      } else {
        fetch(lockUrl, {
          method: 'POST', credentials: 'same-origin', keepalive: true,
          headers: { 'Content-Type': 'application/json' }, body: '{}'
        }).catch(function () {});
      }
    } catch (_) {}
  }

  async function lockAndLeave() {
    if (lockStarted) { location.replace('/contact.html#booking'); return; }
    lockStarted = true;
    try {
      await fetch(lockUrl, {
        method: 'POST', credentials: 'same-origin', keepalive: true,
        cache: 'no-store', headers: { 'Content-Type': 'application/json' }, body: '{}'
      });
    } catch (_) {}
    location.replace('/contact.html#booking');
  }

  document.addEventListener('visibilitychange', function () {
    if (document.visibilityState === 'hidden') sendLockBeacon();
    else if (lockStarted) location.replace('/contact.html#booking');
  });
  window.addEventListener('pagehide', sendLockBeacon);
  window.addEventListener('pageshow', function (event) {
    if (event.persisted) lockAndLeave();
  });

  /* ------------------------------------------------------------------
     RESET — destructive, so it asks once before clearing
     ------------------------------------------------------------------ */
  var resetBtn = $('reset');
  if (resetBtn) {
    resetBtn.addEventListener('click', async function () {
      if (!window.confirm('Clear all recorded analytics? This permanently deletes every visitor and click event and cannot be undone.')) return;

      var button = this;
      button.disabled = true;
      var label = button.querySelector('span.lbl');
      if (label) label.textContent = 'Resetting…';
      status('Clearing all recorded visitor and click data…', 'loading');

      try {
        var response = await fetch('/developer-analytics.php?action=reset', {
          method: 'POST', credentials: 'same-origin', cache: 'no-store',
          headers: { 'Content-Type': 'application/json' }, body: '{}'
        });
        var result = await response.json();
        if (response.status === 401) { location.replace('/contact.html#booking'); return; }
        if (!response.ok || !result.ok) throw new Error(result.message || 'Reset failed.');

        ['visitors', 'sessions', 'pageviews', 'whatsapp', 'phone', 'booking'].forEach(function (id) {
          var n = $(id); if (n) n.textContent = '0';
        });
        state.days = normaliseDaily(Array.isArray(result.daily) ? result.daily : []);
        renderTraffic();
        renderDailySpots(state.days);
        renderBars('pages', {}, { emptyTitle: 'No pages recorded yet' });
        renderBars('clicks', {}, { emptyTitle: 'No clicks recorded yet' });
        drawComparison($('contact-chart'), []);
        drawDonut($('dist-chart'), []);
        renderRecent([]);
        status('Analytics successfully reset. New visitor activity will start counting from zero.', 'ok');
      } catch (error) {
        status(error.message || 'Could not reset analytics. Please try again.', 'err');
      } finally {
        button.disabled = false;
        if (label) label.textContent = 'Reset data';
      }
    });
  }

  // Two affordances lock the session: the sidebar item (#logout) and the
  // top-bar button (#lock). #logout keeps its original id and behaviour.
  ['logout', 'lock'].forEach(function (id) {
    var b = $(id);
    if (!b) return;
    b.addEventListener('click', function () {
      this.disabled = true;
      lockAndLeave();
    });
  });

  var refresh = $('refresh');
  if (refresh) refresh.addEventListener('click', function () { load(); });

  /* refresh when the tab comes back after a few minutes, so the numbers stay honest */
  var lastLoad = Date.now();
  document.addEventListener('visibilitychange', function () {
    if (document.visibilityState === 'visible' && !lockStarted &&
        Date.now() - lastLoad > 120000) {
      lastLoad = Date.now();
      load();
    }
  });

  /* header period line */
  var todayEl = $('today-line');
  if (todayEl) {
    todayEl.textContent = 'Report period: last 30 days · ' +
      new Intl.DateTimeFormat('en-KE', {
        timeZone: 'Africa/Nairobi', dateStyle: 'long'
      }).format(new Date());
  }

  load();
})();
