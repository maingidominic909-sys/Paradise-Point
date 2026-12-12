/* =====================================================================
   PARADISE POINT MASSAGE SPA  |  js/script.js
   Loader, auto music, nav, hero slider, live badge, cookie banner,
   hours table, gallery lightbox and booking by WhatsApp / Call / SMS.
   ===================================================================== */
(function () {
  'use strict';

  /* ------------------------------------------------------------------
     0. SETTINGS: edit these when your details change
     ------------------------------------------------------------------ */
  var CONFIG = {
    businessName: 'Paradise Point Massage Spa',
    phoneIntl: '254711762700',            // no + or spaces (used by WhatsApp)
    phoneDisplay: '+254 711 762700',
    mapsLink: 'https://maps.app.goo.gl/iR1AnpUDgd6wdjtP8',
    timezone: 'Africa/Nairobi',
    // Opening hours by day, 0 = Sunday ... 6 = Saturday. [open, close] in 24h. null = closed.
    hours: { 0: [8, 20], 1: [8, 20], 2: [8, 20], 3: [8, 20], 4: [8, 20], 5: [8, 20], 6: [8, 20] },
    musicFile: 'assets/audio/ambient.mp3',
    musicVolume: 0.12,                   // 0 = silent, 1 = full. Lower number = quieter

    /* GOOGLE ANALYTICS 4 (optional)
       Paste your GA4 Measurement ID below and it is used automatically on
       every page: gaId: 'G-XXXXXXXXXX'. It only loads after a visitor
       accepts analytics cookies. Leave it empty and no tracking runs.
       Recommended GA4 setup: create one web data stream for
       https://paradisepoint.co.ke, then mark these events as conversions:
       book_whatsapp, book_call, book_sms, contact_form_start. */
    gaId: ''
  };

  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var store = {
    get: function (k, s) { try { return (s ? sessionStorage : localStorage).getItem(k); } catch (e) { return null; } },
    set: function (k, v, s) { try { (s ? sessionStorage : localStorage).setItem(k, v); } catch (e) {} }
  };

  var closeMenu = function () {};
  var cleanups = [];
  function runCleanups() { while (cleanups.length) { try { cleanups.pop()(); } catch (e) {} } }
  function markActive() {
    var file = location.pathname.split('/').pop() || 'index.html';
    $$('.main-nav a').forEach(function (a) {
      var on = a.getAttribute('href') === file;
      a.classList.toggle('active', on);
      if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    });
  }

  /* ------------------------------------------------------------------
     1. SECURITY (browser side). Server headers live in .htaccess
     ------------------------------------------------------------------ */
  // NOTE: clickjacking protection is done with response headers
  // (X-Frame-Options / Content-Security-Policy frame-ancestors in .htaccess),
  // not here. The previous version of this script tried to break out of any
  // iframe with window.top.location, and then set this document to
  // display:none when that was blocked - which left the whole page blank in
  // legitimate embedded contexts such as previews, Google cache and some
  // link-preview renderers. That behaviour has been removed on purpose.
  // Clean any text typed by a visitor before it is used
  function clean(str, max) {
    return String(str || '')
      .replace(/[\u0000-\u001F\u007F]/g, ' ')
      .replace(/[<>`]/g, '')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, max || 120);
  }

  /* ------------------------------------------------------------------
     2. Small injected styles (page fade + lightbox)
     ------------------------------------------------------------------ */
  var st = document.createElement('style');
  st.textContent =
    '#main{transition:opacity .16s ease}#main.is-swapping{opacity:0}' +
    '.lightbox{position:fixed;inset:0;z-index:6000;display:grid;place-items:center;padding:1.2rem;background:rgba(7,22,20,.92);opacity:0;visibility:hidden;transition:opacity .35s,visibility .35s}' +
    '.lightbox.open{opacity:1;visibility:visible}' +
    '.lightbox figure{position:relative;width:min(980px,100%);aspect-ratio:16/10;border-radius:18px;overflow:hidden;background:#17403b center/cover no-repeat;transform:scale(.94);transition:transform .45s cubic-bezier(.22,.8,.24,1)}' +
    '.lightbox.open figure{transform:none}' +
    '.lightbox figcaption{position:absolute;left:1rem;bottom:1rem;padding:.5rem 1rem;border-radius:999px;background:rgba(14,42,39,.7);color:#fff;font-size:.9rem}' +
    '.lightbox button{position:absolute;top:1rem;right:1rem;width:48px;height:48px;border-radius:50%;background:#c9a24a;color:#0e2a27;font-size:1.5rem;line-height:1}';
  document.head.appendChild(st);

  /* ------------------------------------------------------------------
     3. Lazy image placeholders
     <div class="ph" data-label="..." data-src="assets/images/x.jpg">
     If the picture exists it replaces the placeholder, otherwise the
     placeholder stays. You never need to edit the HTML to add photos.
     ------------------------------------------------------------------ */
  /* <div class="ph" data-src="assets/images/x.jpg" data-alt="Alt text">
       <img src="assets/images/x.jpg" alt="Alt text" width="736" height="1104" loading="lazy">
     </div>
     The markup already contains the real <img>, so search engines and the
     browser find one image with the right alt text. This function keeps a
     count so the page never fires a request twice, and (for older markup)
     turns a bare data-src placeholder into an image at runtime. */
  function loadPlaceholders() {
    // A failed image (offline, missing file, very old browser) is hidden so the
    // box keeps its dark gradient rather than showing a broken-image icon.
    $$('.ph img').forEach(function (img) {
      if (img.dataset.ppErr) return;
      img.dataset.ppErr = '1';
      img.addEventListener('error', function () {
        img.style.display = 'none';
        if (img.parentElement) img.parentElement.classList.remove('has-img');
      });
    });
    $$('.ph[data-src]').forEach(function (el) {
      if (el.querySelector('img')) { el.classList.add('has-img'); return; }
      var src = el.getAttribute('data-src');
      var img = new Image();
      img.onload = function () {
        el.style.backgroundImage = 'url("' + src + '")';
        el.classList.add('has-img');
      };
      img.src = src;
    });
  }

  /* ------------------------------------------------------------------
     3b. Analytics helpers (Google Analytics 4, only after consent)
     Every event is a no-op when gtag is not loaded, so nothing is sent
     when the visitor chooses "Essential only".
     ------------------------------------------------------------------ */
  function track(eventName, params) {
    if (typeof window.gtag !== 'function') return;
    if (store.get('pp_cookie_choice') !== 'all') return;
    window.gtag('event', eventName, params || {});
  }
  function contactMethodFor(a) {
    if (!a) return '';
    if (a.hasAttribute('data-wa') || /wa\.me|whatsapp\.com/.test(a.href)) return 'whatsapp';
    if (a.hasAttribute('data-tel') || a.href.indexOf('tel:') === 0) return 'phone';
    if (a.href.indexOf('sms:') === 0) return 'sms';
    if (a.href.indexOf('mailto:') === 0) return 'email';
    if (a.hasAttribute('data-map')) return 'maps';
    return '';
  }

  /* ------------------------------------------------------------------
     4. Music: starts by itself, no player icon
     Browsers only allow sound after the visitor does something (tap,
     click, key). The loader's "Enter" button is that first action. On
     later pages the music resumes from where it stopped.
     ------------------------------------------------------------------ */
  var audio = null;
  function startMusic() {
    if (!CONFIG.musicFile) return;
    if (!audio) {
      audio = new Audio(CONFIG.musicFile);
      audio.loop = true;
      audio.preload = 'auto';
      audio.volume = 0;
      var t = parseFloat(store.get('pp_music_t', true));
      audio.addEventListener('loadedmetadata', function () {
        if (t && t < audio.duration) { try { audio.currentTime = t; } catch (e) {} }
      });
      var last = 0;
      audio.addEventListener('timeupdate', function () {
        var now = Date.now();
        if (now - last > 1000) { last = now; store.set('pp_music_t', String(audio.currentTime), true); }
      });
      document.addEventListener('visibilitychange', function () {
        if (!audio) return;
        if (document.hidden) { audio.pause(); } else if (store.get('pp_music_on', true) === '1') { audio.play().catch(function () {}); }
      });
    }
    var p = audio.play();
    if (p && p.then) {
      p.then(function () { store.set('pp_music_on', '1', true); fadeIn(); }).catch(waitForGesture);
    } else { fadeIn(); }
  }
  function fadeIn() {
    var v = 0;
    var iv = setInterval(function () {
      v += 0.02;
      if (v >= CONFIG.musicVolume) { v = CONFIG.musicVolume; clearInterval(iv); }
      audio.volume = v;
    }, 80);
  }
  function waitForGesture() {
    var go = function () {
      ['pointerdown', 'keydown', 'touchend', 'click'].forEach(function (e) { document.removeEventListener(e, go, true); });
      startMusic();
    };
    ['pointerdown', 'keydown', 'touchend', 'click'].forEach(function (e) { document.addEventListener(e, go, true); });
  }

  /* ------------------------------------------------------------------
     5. Entrance loader (shown once per visit, on the first page)
     ------------------------------------------------------------------ */
  function initLoader() {
    var loader = $('#loader');
    if (!loader) { startMusic(); return; }
    // Inside an iframe (live previews, embedded previews, some social in-app
    // browsers) skip the entrance screen: autoplaying sound is blocked there
    // anyway, and a gate that waits for a click looks like a blank page. The
    // full experience is unchanged when the site is opened directly.
    var embedded = window.top !== window.self;
    var seen = embedded || store.get('pp_entered', true) === '1';
    if (embedded) { store.set('pp_entered', '1', true); }
    if (seen) {
      loader.remove();
      document.body.classList.remove('is-loading');
      startMusic();
      return;
    }
    document.body.classList.add('is-loading');
    var bar = $('.loader-bar i', loader);
    var btn = $('#enterBtn', loader);
    var vid = $('.loader-video', loader);
    // The loader video is 3 MB, so it is not in the page's critical path.
    // Start it only once the page has loaded (or after a short delay), so the
    // hero image and fonts win the bandwidth race on slow mobile connections.
    if (vid) {
      var startVid = function () { var pr = vid.play(); if (pr && pr.catch) pr.catch(function () {}); };
      if (document.readyState === 'complete') setTimeout(startVid, 900);
      else window.addEventListener('load', function () { setTimeout(startVid, 900); }, { once: true });
    }

    var pct = 0, loaded = false, ready = false;
    var tick = setInterval(function () {
      pct += loaded ? 8 : Math.max(0.5, (88 - pct) * 0.06);
      if (pct >= 100) { pct = 100; clearInterval(tick); showEnter(); }
      bar.style.width = pct + '%';
    }, 60);
    function done() { loaded = true; }
    if (document.readyState === 'complete') done(); else window.addEventListener('load', done);
    setTimeout(done, 5000); // never wait longer than 5 seconds

    function showEnter() {
      if (ready) return; ready = true;
      btn.classList.add('is-ready');
      btn.focus({ preventScroll: true });
    }
    function enter() {
      store.set('pp_entered', '1', true);
      loader.classList.add('is-hidden');
      document.body.classList.remove('is-loading');
      startMusic();                               // this click allows the sound
      setTimeout(function () { loader.remove(); }, 1000);
    }
    btn.addEventListener('click', enter);
  }

  /* ------------------------------------------------------------------
     6. Header, active link, mobile menu, page fade
     ------------------------------------------------------------------ */
  function initNav() {
    var header = $('.site-header');
    var nav = $('.main-nav');
    var toggle = $('.nav-toggle');

    markActive();

    var onScroll = function () { if (header) header.classList.toggle('scrolled', window.scrollY > 40); };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });

    function setMenu(open) {
      if (!nav || !toggle) return;
      nav.classList.toggle('open', open);
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
      if (!document.body.classList.contains('is-loading')) document.body.style.overflow = open ? 'hidden' : '';
    }
    if (toggle) toggle.addEventListener('click', function () { setMenu(!nav.classList.contains('open')); });
    closeMenu = function () { setMenu(false); };
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });
    window.addEventListener('resize', function () { if (window.innerWidth > 959) setMenu(false); });

  }

  /* ------------------------------------------------------------------
     7. Hero slider (home, services, experience)
     Needs: .hero > .hero-slide (x4), .hero-dots, .hero-arrow[data-dir], .hero-count
     ------------------------------------------------------------------ */
  function initHero() {
    var hero = $('.hero');
    if (!hero) return;
    // Rotating-slide images marked data-defer are only fetched once the page is
    // usable, so slide 2-4 never compete with the first slide or the fonts.
    // The hero still rotates normally; slides 2-4 are simply one frame behind.
    var deferred = $$('.hero-slide img[data-defer]', hero);
    if (deferred.length) {
      var wake = function () {
        deferred.forEach(function (img) {
          img.removeAttribute('data-defer');
          img.loading = 'eager';
          // forcing a re-evaluation of srcset starts the download
          var src = img.getAttribute('src');
          if (src) { img.src = src; }
        });
      };
      if (document.readyState === 'complete') setTimeout(wake, 400);
      else window.addEventListener('load', function () { setTimeout(wake, 400); }, { once: true });
    }
    var slides = $$('.hero-slide', hero);
    if (slides.length < 2) return;
    var interval = parseInt(hero.getAttribute('data-interval'), 10) || 6000;
    hero.style.setProperty('--slide-time', interval + 'ms');
    var dotsWrap = $('.hero-dots', hero);
    var count = $('.hero-count', hero);
    var cur = 0, timer = null, paused = false;
    var dots = [];

    if (dotsWrap) {
      dotsWrap.innerHTML = '';
      slides.forEach(function (s, i) {
        var d = document.createElement('button');
        d.className = 'hero-dot'; d.type = 'button';
        d.setAttribute('aria-label', 'Show slide ' + (i + 1));
        d.addEventListener('click', function () { go(i, true); });
        dotsWrap.appendChild(d); dots.push(d);
      });
    }
    function render() {
      slides.forEach(function (s, i) { s.classList.toggle('is-active', i === cur); s.setAttribute('aria-hidden', i === cur ? 'false' : 'true'); });
      dots.forEach(function (d, i) {
        d.classList.remove('is-active', 'is-done');
        if (i < cur) d.classList.add('is-done');
        if (i === cur) { void d.offsetWidth; d.classList.add('is-active'); }
      });
      if (count) count.textContent = String(cur + 1).padStart(2, '0') + ' / ' + String(slides.length).padStart(2, '0');
    }
    function go(i, user) {
      cur = (i + slides.length) % slides.length;
      render(); schedule();
    }
    function schedule() {
      clearTimeout(timer);
      if (paused || document.hidden) return;
      timer = setTimeout(function () { go(cur + 1); }, interval);
    }
    $$('.hero-arrow', hero).forEach(function (b) {
      b.addEventListener('click', function () { go(cur + parseInt(b.getAttribute('data-dir'), 10)); });
    });
    // swipe on phones
    var sx = 0, sy = 0;
    hero.addEventListener('touchstart', function (e) { sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, { passive: true });
    hero.addEventListener('touchend', function (e) {
      var dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy;
      if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) go(cur + (dx < 0 ? 1 : -1));
    }, { passive: true });
    hero.addEventListener('mouseenter', function () { paused = true; clearTimeout(timer); dots.forEach(function (d) { d.style.animationPlayState = 'paused'; }); });
    hero.addEventListener('mouseleave', function () { paused = false; render(); schedule(); });
    var onVis = function () { if (!document.hidden) { render(); schedule(); } };
    var onKey = function (e) {
      if (e.key === 'ArrowRight') go(cur + 1);
      if (e.key === 'ArrowLeft') go(cur - 1);
    };
    document.addEventListener('visibilitychange', onVis);
    document.addEventListener('keydown', onKey);
    cleanups.push(function () {
      clearTimeout(timer);
      document.removeEventListener('visibilitychange', onVis);
      document.removeEventListener('keydown', onKey);
    });
    render(); schedule();
  }

  /* ------------------------------------------------------------------
     8. Opening hours: live "online" badge, Today row, open/closed pill
     ------------------------------------------------------------------ */
  function nairobiNow() {
    var parts = new Intl.DateTimeFormat('en-GB', { timeZone: CONFIG.timezone, weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(new Date());
    var o = {}; parts.forEach(function (p) { o[p.type] = p.value; });
    var days = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
    return { day: days[o.weekday], h: parseInt(o.hour, 10), m: parseInt(o.minute, 10) };
  }
  function isOpenNow() {
    var n = nairobiNow(), h = CONFIG.hours[n.day];
    if (!h) return false;
    var mins = n.h * 60 + n.m;
    return mins >= h[0] * 60 && mins < h[1] * 60;
  }
  function waLink(text) {
    return 'https://wa.me/' + CONFIG.phoneIntl + (text ? '?text=' + encodeURIComponent(text) : '');
  }
  function initLiveBadge() {
    var b = document.createElement('a');
    b.className = 'live-badge';
    b.target = '_blank'; b.rel = 'noopener noreferrer';
    b.href = waLink('Hello ' + CONFIG.businessName + ', I would like to ask about a massage.');
    b.setAttribute('aria-live', 'polite');
    b.innerHTML = '<span class="live-dot" aria-hidden="true"></span><span><span class="live-title"></span><small class="live-sub"></small></span>';
    document.body.appendChild(b);
    function update() {
      var open = isOpenNow();
      b.classList.toggle('is-away', !open);
      $('.live-title', b).textContent = open ? "We're online" : "We're away";
      $('.live-sub', b).textContent = open ? 'Chat with us on WhatsApp' : 'Leave us a message';
    }
    update(); setInterval(update, 60000);
  }
  function initHoursTable() {
    var n = nairobiNow();
    $$('.hours tr[data-day]').forEach(function (tr) {
      tr.classList.toggle('today', parseInt(tr.getAttribute('data-day'), 10) === n.day);
    });
    var pill = $('.open-state');
    if (pill) {
      var open = isOpenNow();
      pill.classList.toggle('is-open', open);
      var h = CONFIG.hours[n.day];
      pill.textContent = open ? 'Open now until ' + (h[1] > 12 ? (h[1] - 12) + ':00 PM' : h[1] + ':00 AM') : 'Closed right now';
    }
  }

  /* ------------------------------------------------------------------
     9. Cookie banner (Kenya Data Protection Act friendly)
     ------------------------------------------------------------------ */
  function loadAnalytics() {
    if (!CONFIG.gaId || window.__gaLoaded) return;
    window.__gaLoaded = true;
    var s = document.createElement('script');
    s.async = true; s.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(CONFIG.gaId);
    document.head.appendChild(s);
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag('js', new Date()); window.gtag('config', CONFIG.gaId, { anonymize_ip: true });
  }
  function initCookies() {
    var choice = store.get('pp_cookie_choice');
    if (choice === 'all') loadAnalytics();
    if (choice) return;
    var box = document.createElement('div');
    box.className = 'cookie-banner';
    box.setAttribute('role', 'dialog'); box.setAttribute('aria-label', 'Cookie settings');
    box.innerHTML =
      '<h4>We value your privacy</h4>' +
      '<p>We use essential cookies to keep this site working and, with your permission, analytics cookies to improve it. Read our <a href="privacy.html">Privacy Policy</a>.</p>' +
      '<div class="cookie-actions"><button class="btn btn-gold" data-c="all" type="button">Accept all</button>' +
      '<button class="btn btn-ghost" data-c="essential" type="button">Essential only</button></div>';
    document.body.appendChild(box);
    // wait until the entrance screen is gone
    var wait = setInterval(function () {
      if (!document.body.classList.contains('is-loading')) {
        clearInterval(wait); setTimeout(function () { box.classList.add('show'); }, 900);
      }
    }, 400);
    box.addEventListener('click', function (e) {
      var c = e.target.getAttribute && e.target.getAttribute('data-c');
      if (!c) return;
      store.set('pp_cookie_choice', c);
      if (c === 'all') loadAnalytics();
      box.classList.remove('show');
      setTimeout(function () { box.remove(); }, 800);
    });
  }

  /* ------------------------------------------------------------------
     10. Gallery lightbox
     ------------------------------------------------------------------ */
  var lbEl = null;
  function initLightbox() {
    var items = $$('.gallery-item');
    if (!items.length) return;
    if (!lbEl) {
      lbEl = document.createElement('div');
      lbEl.className = 'lightbox'; lbEl.setAttribute('role', 'dialog'); lbEl.setAttribute('aria-modal', 'true');
      lbEl.innerHTML = '<figure><figcaption></figcaption></figure><button type="button" aria-label="Close picture">&times;</button>';
      document.body.appendChild(lbEl);
      lbEl.addEventListener('click', function (e) { if (e.target === lbEl || e.target.tagName === 'BUTTON') lbEl.classList.remove('open'); });
      document.addEventListener('keydown', function (e) { if (e.key === 'Escape') lbEl.classList.remove('open'); });
    }
    var fig = $('figure', lbEl), cap = $('figcaption', lbEl);
    items.forEach(function (it) {
      it.setAttribute('tabindex', '0'); it.setAttribute('role', 'button');
      var open = function () {
        var ph = $('.ph', it), c = $('figcaption', it), inner = ph && $('img', ph);
        var src = inner ? 'url("' + (inner.currentSrc || inner.src) + '")'
          : (ph && ph.classList.contains('has-img') ? ph.style.backgroundImage : '');
        fig.style.backgroundImage = src || 'linear-gradient(135deg,#17403b,#0e2a27)';
        cap.textContent = c ? c.textContent : '';
        lbEl.classList.add('open');
      };
      it.addEventListener('click', open);
      it.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); } });
    });
  }

  /* ------------------------------------------------------------------
     11. Booking: WhatsApp / SMS / Call
     Needs form#bookingForm with: #clientName #clientPhone #serviceSelect
     #bookingDate #bookingTime #clientNote, a hidden input#website (spam trap)
     and buttons [data-channel="whatsapp" | "sms" | "call"]
     ------------------------------------------------------------------ */
  function initBooking() {
    var form = $('#bookingForm');
    if (!form) return;
    var started = Date.now(), lastSend = 0;
    var select = $('#serviceSelect');

    // pre-select a service when arriving from "Book" buttons: contact.html?service=Name
    var q = new URLSearchParams(location.search).get('service');
    if (q && select) {
      $$('option', select).forEach(function (o) { if (o.value.toLowerCase() === q.toLowerCase()) select.value = o.value; });
    }
    // date can't be in the past
    var d = $('#bookingDate');
    if (d) { d.min = new Date().toISOString().split('T')[0]; }

    function fieldError(id, bad) {
      var wrap = $('#' + id).closest('.field');
      if (wrap) wrap.classList.toggle('invalid', bad);
      return bad;
    }
    function build() {
      var name = clean($('#clientName').value, 60);
      var phone = clean($('#clientPhone').value, 20);
      var service = clean(select.value, 80);
      var date = d ? clean(d.value, 12) : '';
      var time = $('#bookingTime') ? clean($('#bookingTime').value, 8) : '';
      var note = $('#clientNote') ? clean($('#clientNote').value, 200) : '';

      var bad = false;
      bad = fieldError('clientName', name.length < 2) || bad;
      bad = fieldError('clientPhone', !/^\+?[0-9 ()-]{9,17}$/.test(phone)) || bad;
      if (bad) return null;

      return [
        'Hello ' + CONFIG.businessName + ', I would like to book:',
        '',
        'Name: ' + name,
        'Phone: ' + phone,
        'Treatment: ' + service,
        'Date: ' + (date || 'Flexible'),
        'Time: ' + (time || 'Flexible'),
        note ? 'Note: ' + note : '',
        '',
        'Please confirm availability. Thank you.'
      ].filter(function (l, i, a) { return l !== '' || (a[i - 1] !== '' && i !== a.length - 1); }).join('\n');
    }
    function send(channel) {
      // spam checks: hidden field must be empty, and people need a few seconds to fill a form
      var trap = $('#website');
      if (trap && trap.value) return;
      if (Date.now() - started < 3000) return;
      if (Date.now() - lastSend < 8000) return;

      if (channel === 'call') { location.href = 'tel:+' + CONFIG.phoneIntl; return; }
      var msg = build();
      if (!msg) { var first = $('.field.invalid input', form); if (first) first.focus(); return; }
      lastSend = Date.now();
      if (channel === 'whatsapp') {
        window.open(waLink(msg), '_blank', 'noopener');
      } else {
        var ios = /iPad|iPhone|iPod/.test(navigator.userAgent);
        location.href = 'sms:+' + CONFIG.phoneIntl + (ios ? '&' : '?') + 'body=' + encodeURIComponent(msg);
      }
    }
    // "contact_form_start": fired once, when someone actually engages.
    var engaged = false;
    form.addEventListener('input', function () {
      if (engaged) return;
      engaged = true;
      track('contact_form_start', { page_path: location.pathname });
    }, { passive: true });

    $$('[data-channel]', form).forEach(function (b) {
      b.addEventListener('click', function (e) {
        e.preventDefault();
        var before = lastSend;
        send(b.getAttribute('data-channel'));
        if (lastSend !== before || b.getAttribute('data-channel') === 'call') {
          track('booking_enquiry', {
            method: b.getAttribute('data-channel'),
            treatment: select ? select.value : '',
            page_path: location.pathname
          });
        }
      });
    });
    form.addEventListener('submit', function (e) { e.preventDefault(); send('whatsapp'); }); // Enter key = WhatsApp
    $$('input', form).forEach(function (i) { i.addEventListener('input', function () { var w = i.closest('.field'); if (w) w.classList.remove('invalid'); }); });
  }

  /* ------------------------------------------------------------------
     12. Small extras
     ------------------------------------------------------------------ */
  function initReveal() {
    var els = $$('.reveal');
    if (!els.length) return;
    if (!('IntersectionObserver' in window)) { els.forEach(function (e) { e.classList.add('in'); }); return; }
    var io = new IntersectionObserver(function (en) {
      en.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add('in'); io.unobserve(x.target); } });
    }, { threshold: 0.15 });
    els.forEach(function (e) { io.observe(e); });
  }
  function initMisc() {
    $$('[data-year]').forEach(function (e) { e.textContent = new Date().getFullYear(); });
    $$('[data-wa]').forEach(function (a) {
      a.href = waLink(a.getAttribute('data-wa') || ''); a.target = '_blank'; a.rel = 'noopener noreferrer';
    });
    $$('[data-tel]').forEach(function (a) {
      a.href = 'tel:+' + CONFIG.phoneIntl;
      if (!a.getAttribute('aria-label')) a.setAttribute('aria-label', 'Call Paradise Point Massage Spa on ' + CONFIG.phoneDisplay);
    });
    $$('[data-map]').forEach(function (a) { a.href = CONFIG.mapsLink; a.target = '_blank'; a.rel = 'noopener noreferrer'; });

    // One delegated listener covers header, footer, CTA bands and cards.
    if (!document.body.dataset.ppTrack) {
      document.body.dataset.ppTrack = '1';
      document.addEventListener('click', function (e) {
        var a = e.target.closest && e.target.closest('a[href], button[data-channel]');
        if (!a) return;
        var channel = a.hasAttribute('data-channel') ? a.getAttribute('data-channel') : contactMethodFor(a);
        if (!channel) return;
        var eventName = channel === 'phone' ? 'book_call' : channel === 'sms' ? 'book_sms'
          : channel === 'whatsapp' ? 'book_whatsapp' : channel === 'maps' ? 'get_directions' : 'contact_email';
        track(eventName, {
          link_location: (a.closest('footer') ? 'footer' : a.closest('.site-header') ? 'header' : 'page'),
          page_path: location.pathname
        });
      }, { passive: true });
    }
  }

  /* ------------------------------------------------------------------
     13. Fast page switching
     Pages load in the background and only the middle part of the page is
     swapped. The header, footer and music never reload, so the music keeps
     playing without a break and pages open almost instantly.
     ------------------------------------------------------------------ */
  var pageCache = {};
  var currentPath = location.pathname + location.search;

  function internalUrl(a) {
    if (!a) return null;
    var href = a.getAttribute('href');
    if (!href || href.charAt(0) === '#' || a.target === '_blank' || a.hasAttribute('download') || a.hasAttribute('data-no-spa')) return null;
    var u;
    try { u = new URL(a.href, location.href); } catch (e) { return null; }
    if (u.origin !== location.origin || u.hash) return null;
    if (!/(\.html|\/)$/.test(u.pathname) || /404\.html$/.test(u.pathname)) return null;
    return u;
  }
  function fetchPage(u) {
    var k = u.origin + u.pathname;
    if (!pageCache[k]) {
      pageCache[k] = fetch(u.origin + u.pathname, { credentials: 'same-origin' })
        .then(function (r) { if (!r.ok) throw new Error('bad'); return r.text(); })
        .then(function (t) { return new DOMParser().parseFromString(t, 'text/html'); })
        .catch(function (err) { delete pageCache[k]; throw err; });
    }
    return pageCache[k];
  }
  function swapTo(doc, u, push) {
    var main = $('#main'), fresh = doc.querySelector('#main');
    if (!main || !fresh) throw new Error('no main');
    runCleanups();
    main.innerHTML = fresh.innerHTML;
    document.title = doc.title;
    var d1 = $('meta[name="description"]'), d2 = doc.querySelector('meta[name="description"]');
    if (d1 && d2) d1.setAttribute('content', d2.getAttribute('content'));
    var c1 = $('link[rel="canonical"]'), c2 = doc.querySelector('link[rel="canonical"]');
    if (c1 && c2) c1.setAttribute('href', c2.getAttribute('href'));
    $$('script[type="application/ld+json"]', document.head).forEach(function (n) { n.remove(); });
    $$('script[type="application/ld+json"]', doc.head).forEach(function (n) {
      var t = document.createElement('script'); t.type = 'application/ld+json'; t.textContent = n.textContent; document.head.appendChild(t);
    });
    document.body.className = doc.body.className.replace(/\bis-loading\b/g, '').trim();
    if (push) history.pushState({ spa: 1 }, '', u.pathname + u.search);
    currentPath = location.pathname + location.search;
    var root = document.documentElement;
    root.style.scrollBehavior = 'auto'; window.scrollTo(0, 0); root.style.scrollBehavior = '';
    markActive(); closeMenu(); document.body.style.overflow = '';
    initPage();
    main.classList.remove('is-swapping');
    if (typeof window.gtag === 'function' && store.get('pp_cookie_choice') === 'all') {
      window.gtag('event', 'page_view', { page_title: document.title, page_path: location.pathname });
    }
  }
  function goTo(u, push) {
    var main = $('#main');
    if (!main) { location.href = u.href; return; }
    main.classList.add('is-swapping');
    var t0 = Date.now(), done = false;
    var fallback = setTimeout(function () { if (!done) location.href = u.href; }, 6000);
    fetchPage(u).then(function (doc) {
      var wait = Math.max(0, 150 - (Date.now() - t0));
      setTimeout(function () {
        done = true; clearTimeout(fallback);
        try { swapTo(doc, u, push); } catch (e) { location.href = u.href; }
      }, wait);
    }).catch(function () { done = true; clearTimeout(fallback); location.href = u.href; });
  }
  function initSpa() {
    if (!window.fetch || !window.DOMParser || !window.history || !history.pushState) return;
    history.replaceState({ spa: 1 }, '');
    document.addEventListener('click', function (e) {
      if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button) return;
      var a = e.target.closest && e.target.closest('a[href]');
      var u = internalUrl(a);
      if (!u) return;
      e.preventDefault();
      closeMenu();
      if (u.pathname + u.search === location.pathname + location.search) {
        var root = document.documentElement;
        root.style.scrollBehavior = 'auto'; window.scrollTo(0, 0); root.style.scrollBehavior = '';
        return;
      }
      goTo(u, true);
    });
    window.addEventListener('popstate', function () {
      var p = location.pathname + location.search;
      if (p === currentPath) return;
      goTo(new URL(location.href), false);
    });
    // warm up pages on hover / touch, and the main pages shortly after load
    var warm = function (e) {
      var u = internalUrl(e.target.closest && e.target.closest('a[href]'));
      if (u) fetchPage(u).catch(function () {});
    };
    document.addEventListener('pointerover', warm, { passive: true });
    document.addEventListener('touchstart', warm, { passive: true });
    // Warm the other pages for instant navigation, but never at the cost of the
    // current page's images: wait until the page is idle, and skip it entirely
    // on slow connections or when the visitor has asked to save data.
    var conn = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
    var slow = conn && (conn.saveData || /(^|-)2g$/.test(conn.effectiveType || ''));
    if (!slow) {
      var warmPages = function () {
        $$('.main-nav a').forEach(function (a) { var u = internalUrl(a); if (u) fetchPage(u).catch(function () {}); });
      };
      if ('requestIdleCallback' in window) requestIdleCallback(warmPages, { timeout: 4000 });
      else setTimeout(warmPages, 3000);
    }
  }

  /* ------------------------------------------------------------------
     Start everything
     ------------------------------------------------------------------ */
  function initPage() {          // runs on every page view
    loadPlaceholders();
    initHero();
    initHoursTable();
    initLightbox();
    initBooking();
    initReveal();
    initMisc();
  }
  function init() {              // runs once
    initLoader();
    initNav();
    initLiveBadge();
    initCookies();
    initSpa();
    initPage();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();