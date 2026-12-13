/* =====================================================================
   PARADISE POINT MASSAGE SPA  |  js/script.js
   Loader, auto music, nav, hero slider, live badge, cookie banner,
   hours table, gallery lightbox and booking by WhatsApp / Call / SMS.
   ===================================================================== */
(function () {
  'use strict';

  // Marks the document as script-capable so CSS can safely hide-and-reveal.
  document.documentElement.classList.add('js');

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
    musicVolume: 0.08,                   // soft background level (8% maximum)

    /* GOOGLE ANALYTICS 4 (optional)
       Paste your GA4 Measurement ID below and it is used automatically on
       every page: gaId: 'G-XXXXXXXXXX'. It only loads after a visitor
       accepts analytics cookies. Leave it empty and no tracking runs.
       Recommended GA4 setup: create one web data stream for
       https://paradisepoint.co.ke, then mark these events as conversions:
       book_whatsapp, book_call, book_sms, contact_form_start. */
    gaId: ''
  };

  var WEBSITE_WHATSAPP_MESSAGE = "Hello Paradise Point! 👋\n\nI’m reaching out through your official website and would like to make an inquiry.\n\nPlease assist me with your available massage services, prices and booking availability.\n\nThank you!";

  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var store = {
    get: function (k, s) { try { return (s ? sessionStorage : localStorage).getItem(k); } catch (e) { return null; } },
    set: function (k, v, s) { try { (s ? sessionStorage : localStorage).setItem(k, v); } catch (e) {} }
  };

  var closeMenu = function () {};

  /* First-touch landing page, used only as an analytics parameter. Session
     storage only, and never sent unless the visitor has accepted analytics. */
  (function recordLanding() {
    if (store.get('pp_first_path', true)) return;
    var file = location.pathname.split('/').pop() || 'index.html';
    var group = 'core';
    if (/international-visitors|relax-after-long-flight|couples-massage-nairobi|safari-massage-nairobi|business-travellers/.test(file)) {
      group = 'international';
    } else if (/^(swedish-vs-deep|first-massage|how-to-book)|guides\.html/.test(file)) {
      group = 'guide';
    } else if (/services|contact/.test(file)) {
      group = 'conversion';
    }
    // Referrer bucket: which travel directory or search engine sent the visit.
    // Recorded as a coarse label, never the full referring URL.
    var ref = 'direct';
    try {
      var r = document.referrer;
      if (r) {
        var host = new URL(r).hostname.replace(/^www\./, '');
        if (/google\./.test(host)) ref = 'google';
        else if (/bing\./.test(host)) ref = 'bing';
        else if (/tripadvisor\./.test(host)) ref = 'tripadvisor';
        else if (/getyourguide\./.test(host)) ref = 'getyourguide';
        else if (/viator\./.test(host)) ref = 'viator';
        else if (/yelp\./.test(host)) ref = 'yelp';
        else if (/foursquare\./.test(host)) ref = 'foursquare';
        else if (/tiktok\./.test(host)) ref = 'tiktok';
        else if (/instagram\./.test(host)) ref = 'instagram';
        else if (/facebook\./.test(host)) ref = 'facebook';
        else if (/pinterest\./.test(host)) ref = 'pinterest';
        else if (/youtube\./.test(host)) ref = 'youtube';
        else if (/apple\.|maps\./.test(host)) ref = 'maps';
        else ref = 'other';
      }
    } catch (e) {}
    try {
      store.set('pp_first_path', file, true);
      store.set('pp_first_page_type', group, true);
      store.set('pp_first_referrer', ref, true);
    } catch (e) {}
  })();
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
    '#main{will-change:opacity}' +
    '.lightbox{position:fixed;inset:0;z-index:6000;display:grid;place-items:center;padding:clamp(.75rem,3vw,2.5rem);' +
      'background:rgba(8,22,18,.94);-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px);opacity:0;visibility:hidden;transition:opacity .4s,visibility .4s}' +
    '.lightbox.open{opacity:1;visibility:visible}' +
    '.lightbox figure{position:relative;margin:0;max-width:min(1100px,100%);max-height:calc(100vh - 4rem);display:flex;flex-direction:column;gap:.9rem;' +
      'transform:scale(.95);transition:transform .5s cubic-bezier(.16,1,.3,1)}' +
    '.lightbox.open figure{transform:none}' +
    '.lightbox img{width:auto;height:auto;max-width:100%;max-height:calc(100vh - 8rem);object-fit:contain;border-radius:14px;' +
      'box-shadow:0 40px 90px -40px rgba(0,0,0,.9);background:#0f2720}' +
    '.lightbox figcaption{position:static;text-align:center;font-size:.82rem;letter-spacing:.08em;text-transform:uppercase;color:rgba(247,243,234,.7)}' +
    '.lightbox button{position:absolute;width:48px;height:48px;border-radius:50%;border:1px solid rgba(247,243,234,.28);' +
      'color:#f7f3ea;background:rgba(10,28,23,.6);font-size:1.35rem;line-height:1;display:grid;place-items:center;transition:background .3s,color .3s,border-color .3s,transform .3s}' +
    '.lightbox button:hover{background:#c9a24a;color:#0a1c17;border-color:#c9a24a}' +
    '.lightbox .lb-close{top:0;right:0;transform:translate(30%,-60%)}' +
    '.lightbox .lb-close:hover{transform:translate(30%,-60%) scale(1.06)}' +
    '.lightbox .lb-prev,.lightbox .lb-next{top:50%;margin-top:-24px}' +
    '.lightbox .lb-prev{left:0;transform:translateX(-140%)}' +
    '.lightbox .lb-next{right:0;transform:translateX(140%)}' +
    '.lightbox.is-single .lb-prev,.lightbox.is-single .lb-next{display:none}' +
    '@media (max-width:760px){.lightbox .lb-prev,.lightbox .lb-next{display:none}}';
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
  function analyticsConsentGranted() {
    return store.get('pp_cookie_choice') === 'all';
  }
  function analyticsId(key, sessionOnly) {
    var id = store.get(key, !!sessionOnly);
    if (!id) {
      var bytes = new Uint8Array(16);
      if (window.crypto && window.crypto.getRandomValues) window.crypto.getRandomValues(bytes);
      else for (var i = 0; i < bytes.length; i++) bytes[i] = Math.floor(Math.random() * 256);
      id = Array.prototype.map.call(bytes, function (b) { return b.toString(16).padStart(2, '0'); }).join('');
      store.set(key, id, !!sessionOnly);
    }
    return id;
  }
  function sendDeveloperEvent(eventName, detail) {
    if (!analyticsConsentGranted()) return;
    var payload = {
      event: eventName,
      visitor_id: analyticsId('pp_analytics_visitor', false),
      session_id: analyticsId('pp_analytics_session', true),
      page: location.pathname,
      title: document.title,
      label: clean((detail && detail.label) || '', 100),
      source: clean(store.get('pp_first_referrer', true) || 'direct', 32)
    };
    var body = JSON.stringify(payload);
    try {
      var blob = new Blob([body], { type: 'application/json' });
      if (navigator.sendBeacon && navigator.sendBeacon('/developer-analytics.php?action=event', blob)) return;
    } catch (e) {}
    fetch('/developer-analytics.php?action=event', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: body, credentials: 'same-origin', keepalive: true
    }).catch(function () {});
  }
  function initDeveloperTracking() {
    if (document.body.dataset.ppDevTrack) return;
    document.body.dataset.ppDevTrack = '1';
    document.addEventListener('click', function (e) {
      var a = e.target.closest && e.target.closest('a[href]');
      if (!a) return;
      var method = contactMethodFor(a);
      var label = a.getAttribute('aria-label') || a.textContent || a.href;
      if (method === 'whatsapp') sendDeveloperEvent('whatsapp_click', { label: label });
      else if (method === 'phone') sendDeveloperEvent('phone_click', { label: label });
      else if (method === 'maps') sendDeveloperEvent('maps_click', { label: label });
      else if (/contact\.html|#booking/i.test(a.getAttribute('href') || '')) {
        sendDeveloperEvent('booking_link_click', { label: label });
      } else sendDeveloperEvent('link_click', { label: label });
    }, true);
    document.addEventListener('click', function (e) {
      var button = e.target.closest && e.target.closest('button');
      if (!button || button.hasAttribute('data-channel')) return;
      sendDeveloperEvent('button_click', { label: button.getAttribute('aria-label') || button.textContent || 'Button' });
    }, true);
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
     4. Music: starts after the visitor enters, pauses off-tab, and
     resumes at the exact same position while the tab remains open.
     A newly opened tab starts the track from the beginning.
     ------------------------------------------------------------------ */
  var audio = null;
  var musicFadeTimer = null;
  var musicGestureArmed = false;
  var musicHasStarted = false;

  // Avoid publishing song details or media actions to supported phone controls.
  function suppressMediaControls() {
    try {
      if (!('mediaSession' in navigator) || !navigator.mediaSession) return;
      navigator.mediaSession.metadata = null;
      navigator.mediaSession.playbackState = 'none';
      ['play', 'pause', 'seekbackward', 'seekforward', 'previoustrack', 'nexttrack', 'stop'].forEach(function (action) {
        try { navigator.mediaSession.setActionHandler(action, null); } catch (e) {}
      });
    } catch (e) {}
  }
  suppressMediaControls();

  function fadeIn() {
    if (!audio || document.hidden) return;
    clearInterval(musicFadeTimer);
    var from = audio.volume;
    var startedAt = Date.now();
    var duration = 1000;
    musicFadeTimer = setInterval(function () {
      if (!audio || document.hidden) {
        clearInterval(musicFadeTimer);
        return;
      }
      var progress = Math.min(1, (Date.now() - startedAt) / duration);
      // Smooth ease-out rather than audible volume steps.
      var eased = 1 - Math.pow(1 - progress, 3);
      audio.volume = Math.min(CONFIG.musicVolume, from + (CONFIG.musicVolume - from) * eased);
      if (progress >= 1) {
        audio.volume = CONFIG.musicVolume;
        clearInterval(musicFadeTimer);
      }
    }, 25);
  }

  function pauseMusic() {
    suppressMediaControls();
    clearInterval(musicFadeTimer);
    if (!audio) return;
    // Keep the exact position in this live tab's Audio object only.
    audio.pause();
  }

  function playExistingMusic() {
    if (!audio || document.hidden) return;
    suppressMediaControls();
    var p;
    try { p = audio.play(); } catch (e) { waitForGesture(); return; }
    if (p && p.then) {
      p.then(fadeIn).catch(function () {
        // Keep the existing audio object and playback position; retry on a tap.
        waitForGesture();
      });
    } else {
      fadeIn();
    }
  }

  function resumeMusic() {
    if (!audio || !musicHasStarted || document.hidden) return;
    playExistingMusic();
  }

  function startMusic() {
    suppressMediaControls();
    if (!CONFIG.musicFile || musicHasStarted) return;
    if (!audio) {
      audio = new Audio(CONFIG.musicFile);
      audio.loop = true;
      audio.preload = 'auto';
      audio.volume = 0;
      audio.currentTime = 0;
    }
    musicHasStarted = true;
    var p;
    try { p = audio.play(); } catch (e) {
      musicHasStarted = false;
      waitForGesture();
      return;
    }
    if (p && p.then) {
      p.then(function () {
        store.set('pp_music_on', '1', true);
        fadeIn();
      }).catch(function () {
        musicHasStarted = false;
        waitForGesture();
      });
    } else {
      fadeIn();
    }
  }

  function waitForGesture() {
    if (musicGestureArmed) return;
    musicGestureArmed = true;
    var go = function () {
      ['pointerdown', 'keydown', 'touchend', 'click'].forEach(function (e) {
        document.removeEventListener(e, go, true);
      });
      musicGestureArmed = false;
      if (musicHasStarted && audio) playExistingMusic();
      else startMusic();
    };
    ['pointerdown', 'keydown', 'touchend', 'click'].forEach(function (e) {
      document.addEventListener(e, go, true);
    });
  }

  // Switching tabs/apps pauses; returning resumes this same audio at its position.
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) pauseMusic();
    else resumeMusic();
  });
  window.addEventListener('pagehide', pauseMusic);
  /* ------------------------------------------------------------------
     5. Entrance loader (shown once per visit, on the first page)
     ------------------------------------------------------------------ */
  function initLoader() {
    var loader = $('#loader');
    // Inner pages do not show the entrance overlay, but can still start the
    // same quiet ambient track after the visitor's first deliberate interaction.
    if (!loader) { waitForGesture(); return; }
    // Skip the entrance screen whenever this is not the public production
    // site: inside an iframe (live previews, social in-app browsers), on
    // localhost / a sandbox preview host, on a file:// copy, and for anyone
    // who has arrived before. The gate is a flourish for the real domain -
    // everywhere else it just looks like a blank page waiting for a click.
    var host = location.hostname;
    var previewHost =
      window.top !== window.self ||                                  // embedded
      !host ||                                                       // file://
      host === 'localhost' || host === '127.0.0.1' || host === '::1' ||   // local dev
      /\.(e2b\.app|arena\.(ai|dev)|vercel\.app|netlify\.app)$/.test(host) ||
      /^\d{1,3}(\.\d{1,3}){3}$/.test(host);                          // raw sandbox IP
    var seen = previewHost || store.get('pp_entered', true) === '1';
    if (previewHost) { store.set('pp_entered', '1', true); }
    if (seen) {
      loader.remove();
      document.body.classList.remove('is-loading');
      document.documentElement.style.overflow = '';
      // Only the real domain gets the ambient track, and only behind the gate.
      if (!previewHost) startMusic();
      return;
    }
    loader.classList.add('is-open');                      // opt-in overlay
    document.body.classList.add('is-loading');
    document.documentElement.style.overflow = 'hidden';   // freeze scroll until entry
    var bar = $('.loader-bar i', loader);
    var btn = $('#enterBtn', loader);
    var vid = $('.loader-video', loader);
    // The loader video is 3 MB, so it is not in the page's critical path.
    // Start it only once the page has loaded (or after a short delay), so the
    // hero image and fonts win the bandwidth race on slow mobile connections.
    if (vid) {
      // The loop is 3 MB. The poster photograph already fills the screen, so on
      // phones and on slow or metered connections the video is skipped entirely
      // and the still frame stays: same look, none of the download.
      var conn = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
      var slow = conn && (conn.saveData || /(^|-)2g$/.test(conn.effectiveType || ''));
      var small = window.matchMedia && window.matchMedia('(max-width: 760px)').matches;
      var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (slow || small || reduce) {
        // keep the poster photograph, drop the 3 MB request
        vid.removeAttribute('poster');
        vid.remove();
      } else {
        var startVid = function () { var pr = vid.play(); if (pr && pr.catch) pr.catch(function () {}); };
        if (document.readyState === 'complete') setTimeout(startVid, 900);
        else window.addEventListener('load', function () { setTimeout(startVid, 900); }, { once: true });
      }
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
      // The hero uses a display face with a slow third-of-a-second swap. Waiting
      // for it behind the entrance screen means the headline never re-flows in
      // front of the visitor (no layout shift) and removes the flash of the
      // system serif. Capped at 900 ms so a slow font never blocks entry.
      var go = bind(enterNow);
      var fontsReady = document.fonts && document.fonts.ready;
      if (fontsReady && fontsReady.then) {
        var timer = setTimeout(go, 900);
        fontsReady.then(function () { clearTimeout(timer); go(); },
                        function () { clearTimeout(timer); go(); });
        return;
      }
      go();
    }
    var bound = false;
    function bind(fn) {
      return function () { if (bound) return; bound = true; fn(); };
    }
    function enterNow() {
      store.set('pp_entered', '1', true);
      loader.classList.add('is-hidden');
      document.body.classList.remove('is-loading');
      document.documentElement.style.overflow = '';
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

    // Thin gold progress line pinned to the bottom of the header
    var progress = $('.scroll-progress');
    var onScroll = function () {
      var y = window.scrollY;
      if (header) header.classList.toggle('scrolled', y > 40);
      if (progress) {
        var max = document.documentElement.scrollHeight - window.innerHeight;
        progress.style.width = (max > 0 ? Math.min(100, (y / max) * 100) : 0) + '%';
      }
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });

    var lastFocus = null;
    function setMenu(open) {
      if (!nav || !toggle) return;
      nav.classList.toggle('open', open);
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
      document.body.classList.toggle('menu-open', open);
      if (!document.body.classList.contains('is-loading')) document.body.style.overflow = open ? 'hidden' : '';
      if (open) {
        lastFocus = document.activeElement;
        var firstLink = $('.main-nav a', nav);
        if (firstLink) setTimeout(function () { firstLink.focus({ preventScroll: true }); }, 380);
      } else if (lastFocus && lastFocus.focus && document.activeElement !== toggle) {
        // return focus to whatever opened the drawer, once it closes
        var to = lastFocus; lastFocus = null;
        if (to !== document.body) setTimeout(function () { try { to.focus({ preventScroll: true }); } catch (e) {} }, 60);
      }
    }
    if (toggle) toggle.addEventListener('click', function () { setMenu(!nav.classList.contains('open')); });
    closeMenu = function () { setMenu(false); };
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') setMenu(false);
      // keep Tab inside the drawer while it is open
      if (e.key === 'Tab' && nav && nav.classList.contains('open')) {
        var f = $$('a[href], button', nav).filter(function (n) { return n.offsetParent !== null; });
        if (!f.length) return;
        var first = f[0], last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    });
    window.addEventListener('resize', function () { if (window.innerWidth > 959) setMenu(false); });

    // Close the drawer as soon as a destination is chosen
    if (nav) $$('a', nav).forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });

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
    // Entrance choreography (headline, lead, buttons rise in sequence).
    // Runs once, and is skipped entirely for reduced-motion visitors.
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce) hero.classList.add('is-ready');
    else {
      hero.classList.add('hero-enter');
      requestAnimationFrame(function () {
        requestAnimationFrame(function () { hero.classList.add('is-ready'); });
      });
    }
    // First slide must never be aria-hidden, or its H1 leaves the a11y tree
    var first = $('.hero-slide.is-active', hero);
    if (first) { first.removeAttribute('aria-hidden'); }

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
    function render(user) {
      slides.forEach(function (s, i) {
        s.classList.toggle('is-active', i === cur);
        s.setAttribute('aria-hidden', i === cur ? 'false' : 'true');
      });
      // A manual change (dot, arrow, swipe, key) re-settles the copy so it
      // reads as one movement with the photograph. Automatic rotation leaves
      // the copy perfectly still - re-animating text on a timer is noise.
      if (user && !reduce) {
        hero.classList.remove('is-resettle');
        void hero.offsetWidth;
        hero.classList.add('is-resettle');
      }
      dots.forEach(function (d, i) {
        d.classList.remove('is-active', 'is-done');
        if (i < cur) d.classList.add('is-done');
        if (i === cur) { void d.offsetWidth; d.classList.add('is-active'); }
      });
      if (count) count.textContent = String(cur + 1).padStart(2, '0') + ' / ' + String(slides.length).padStart(2, '0');
      // Bright frames need a heavier scrim behind the copy (see 24m).
      hero.classList.toggle('is-light', slides[cur].hasAttribute('data-light'));
    }
    function go(i, user) {
      cur = (i + slides.length) % slides.length;
      render(user === true); schedule();
    }
    function schedule() {
      clearTimeout(timer);
      if (paused || document.hidden) return;
      timer = setTimeout(function () { go(cur + 1); }, interval);
    }
    $$('.hero-arrow', hero).forEach(function (b) {
      b.addEventListener('click', function () { go(cur + parseInt(b.getAttribute('data-dir'), 10), true); });
    });
    // swipe on phones
    var sx = 0, sy = 0;
    hero.addEventListener('touchstart', function (e) { sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, { passive: true });
    hero.addEventListener('touchend', function (e) {
      var dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy;
      if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) go(cur + (dx < 0 ? 1 : -1), true);
    }, { passive: true });
    hero.addEventListener('mouseenter', function () { paused = true; clearTimeout(timer); dots.forEach(function (d) { d.style.animationPlayState = 'paused'; }); });
    hero.addEventListener('mouseleave', function () { paused = false; render(); schedule(); });
    var onVis = function () { if (!document.hidden) { render(); schedule(); } };
    var onKey = function (e) {
      if (e.key === 'ArrowRight') go(cur + 1, true);
      if (e.key === 'ArrowLeft') go(cur - 1, true);
    };
    document.addEventListener('visibilitychange', onVis);
    document.addEventListener('keydown', onKey);
    cleanups.push(function () {
      clearTimeout(timer);
      document.removeEventListener('visibilitychange', onVis);
      document.removeEventListener('keydown', onKey);
    });
    render(); schedule();
    hero.classList.toggle('is-light', slides[0].hasAttribute('data-light'));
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
  // Standard attribution message for visitors who open WhatsApp from the website.
  var websiteWhatsAppMessage = 'Hello Paradise Point! 👋\n\nI’m reaching out through your official website and would like to make an inquiry.\n\nPlease assist me with your available massage services, prices and booking availability.\n\nThank you!';
  function waLink(text) {
    return 'https://wa.me/' + CONFIG.phoneIntl + (text ? '?text=' + encodeURIComponent(text) : '');
  }
  // A page restored from the back/forward cache, or opened in a new tab of the
  // same session, can still show the entrance screen even though the visitor
  // already entered. Never show a gate twice.
  window.addEventListener('pageshow', function (e) {
    if (!e.persisted) return;
    var l = document.getElementById('loader');
    if (l && store.get('pp_entered', true) === '1') {
      l.remove();
      document.body.classList.remove('is-loading');
      document.documentElement.style.overflow = '';
    }
  });

  function initLiveBadge() {
    var b = document.createElement('a');
    b.className = 'live-badge';
    b.target = '_blank'; b.rel = 'noopener noreferrer';
    b.href = waLink(WEBSITE_WHATSAPP_MESSAGE);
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

    // On phones the bar sits above the "back to top" area but never on top of
    // the hero CTAs: hide it while the hero is in view, show it after.
    var hero = document.querySelector('.hero, .page-hero');
    if (hero && 'IntersectionObserver' in window) {
      new IntersectionObserver(function (entries) {
        entries.forEach(function (e) {
          b.classList.toggle('is-visible', !e.isIntersecting);
        });
      }, { threshold: 0.35 }).observe(hero);
    } else {
      b.classList.add('is-visible');
    }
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
      '<div class="cookie-copy"><h4>We value your privacy</h4>' +
      '<p class="cookie-long">We use essential cookies to keep this site working and, with your permission, analytics cookies to improve it. Read our <a href="privacy.html">Privacy Policy</a>.</p>' +
      '<p class="cookie-short">Essential cookies keep this site working. Analytics cookies only with your consent. <a href="privacy.html">Privacy Policy</a>.</p></div>' +
      '<div class="cookie-actions"><button class="btn btn-gold" data-c="all" type="button">Accept all</button>' +
      '<button class="btn btn-ghost" data-c="essential" type="button">Essential only</button></div>' +
      '<button class="cookie-later" data-c="later" type="button" aria-label="Dismiss cookie notice">&times;</button>';
    document.body.appendChild(box);
    // wait until the entrance screen is gone, and until the visitor has stopped
    // reading the hero: a consent bar should not land on top of the first CTA
    var shown = false;
    var reveal = function () {
      if (shown) return; shown = true;
      box.classList.add('show');
      box.querySelector('.cookie-later').focus({ preventScroll: true });
    };
    var wait = setInterval(function () {
      if (document.body.classList.contains('is-loading')) return;
      clearInterval(wait);
      var idle = function () {
        window.removeEventListener('scroll', onMove);
        window.removeEventListener('pointerdown', onMove);
        setTimeout(reveal, 1800);
      };
      var t = setTimeout(idle, 7000);
      function onMove() {
        if (window.scrollY > 40) { clearTimeout(t); idle(); }
      }
      window.addEventListener('scroll', onMove, { passive: true });
      window.addEventListener('pointerdown', function once() {
        window.removeEventListener('pointerdown', once);
        clearTimeout(t); idle();
      }, { passive: true });
    }, 400);
    box.addEventListener('click', function (e) {
      var c = e.target.getAttribute && e.target.getAttribute('data-c');
      if (!c) return;
      if (c !== 'later') store.set('pp_cookie_choice', c);
      if (c === 'all') { loadAnalytics(); sendDeveloperEvent('page_view'); }
      box.classList.remove('show');
      setTimeout(function () { box.remove(); }, 800);
    });
  }

  /* ------------------------------------------------------------------
     10. Gallery lightbox
     ------------------------------------------------------------------ */
  var lbEl = null, lbFigures = [], lbIndex = 0, lbReturn = null;

  function initLightbox() {
    var items = $$('.gallery-item');
    if (!items.length) return;

    if (!lbEl) {
      lbEl = document.createElement('div');
      lbEl.className = 'lightbox';
      lbEl.setAttribute('role', 'dialog');
      lbEl.setAttribute('aria-modal', 'true');
      lbEl.setAttribute('aria-label', 'Spa photographs');
      lbEl.innerHTML =
        '<figure><figcaption></figcaption></figure>' +
        '<button class="lb-close" type="button" aria-label="Close photograph">&times;</button>' +
        '<button class="lb-prev" type="button" aria-label="Previous photograph">&#8249;</button>' +
        '<button class="lb-next" type="button" aria-label="Next photograph">&#8250;</button>';
      document.body.appendChild(lbEl);

      lbEl.addEventListener('click', function (e) {
        if (e.target === lbEl || e.target.classList.contains('lb-close')) closeLb();
        if (e.target.classList.contains('lb-prev')) step(-1);
        if (e.target.classList.contains('lb-next')) step(1);
      });
      document.addEventListener('keydown', function (e) {
        if (!lbEl.classList.contains('open')) return;
        if (e.key === 'Escape') closeLb();
        if (e.key === 'ArrowLeft') step(-1);
        if (e.key === 'ArrowRight') step(1);
        if (e.key === 'Tab') {
          var f = $$('button', lbEl);
          var first = f[0], last = f[f.length - 1];
          if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
          else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
        }
      });
    }

    function closeLb() {
      lbEl.classList.remove('open');
      document.body.style.overflow = '';
      if (lbReturn) { try { lbReturn.focus({ preventScroll: true }); } catch (e) {} lbReturn = null; }
    }
    function show(i) {
      if (!lbFigures.length) return;
      lbIndex = (i + lbFigures.length) % lbFigures.length;
      var f = lbFigures[lbIndex];
      var fig = $('figure', lbEl), cap = $('figcaption', lbEl);
      // the <img> is created on first open so the closed dialog holds no empty image
      var img = $('img', lbEl);
      if (!img) { img = document.createElement('img'); fig.insertBefore(img, cap); }
      img.src = f.src;
      img.alt = f.caption || 'Spa photograph';
      cap.textContent = f.caption;
      cap.style.display = f.caption ? '' : 'none';
      lbEl.classList.toggle('is-single', lbFigures.length < 2);
    }
    function step(d) { show(lbIndex + d); }

    items.forEach(function (it) {
      it.setAttribute('tabindex', '0');
      it.setAttribute('role', 'button');
      var inner = $('img', it), c = $('figcaption', it);
      it.setAttribute('aria-label', (c ? c.textContent : 'Photograph') + ' - open larger picture');
      var open = function () {
        // collect every gallery image in document order so arrows move through the set
        var all = $$('.gallery-item img');
        lbFigures = all.map(function (im) {
          var cap = im.closest('.gallery-item') && $('figcaption', im.closest('.gallery-item'));
          // prefer the largest available webp source
          var pic = im.closest('picture');
          var src = im.currentSrc || im.src;
          if (pic) {
            var srcs = $$('source', pic);
            if (srcs.length) {
              var set = srcs[0].getAttribute('srcset') || '';
              var best = set.split(',').map(function (s) { return s.trim().split(/\s+/); })
                .sort(function (a, b) { return (parseInt(b[1], 10) || 0) - (parseInt(a[1], 10) || 0); })[0];
              if (best && best[0]) src = best[0];
            }
          }
          return { src: src, caption: cap ? cap.textContent.trim() : '', el: im };
        });
        var idx = lbFigures.findIndex(function (f) { return f.el === inner; });
        lbReturn = it;
        show(idx < 0 ? 0 : idx);
        lbEl.classList.add('open');
        document.body.style.overflow = 'hidden';
        var btn = $('.lb-close', lbEl);
        if (btn) setTimeout(function () { btn.focus({ preventScroll: true }); }, 80);
      };
      it.addEventListener('click', open);
      it.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); }
      });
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
    var nameField = $('#clientName');
    // Developer authentication is deliberately performed only after an
    // explicit booking-action click. The old length-based input listener
    // fired while typing, gave no feedback, and could race the button click.
    var authPending = false;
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
        'Hello ' + CONFIG.businessName + '! I am reaching out through your official website to request a booking:',
        '',
        'Name: ' + name,
        'Phone: ' + phone,
        'Treatment: ' + service,
        'Date: ' + (date || 'Flexible'),
        'Time: ' + (time || 'Flexible'),
        note ? 'Note: ' + note : '',
        '',
        'I am contacting you through the official Paradise Point website. Please confirm availability. Thank you.'
      ].filter(function (l, i, a) { return l !== '' || (a[i - 1] !== '' && i !== a.length - 1); }).join('\n');
    }
    function send(channel) {
      var nameInput = $('#clientName');
      var phoneInput = $('#clientPhone');
      // Developer sign-in: type the private password in Full name and leave Phone blank.
      // Verification stays server-side; the password is never stored in browser storage.
      if (nameInput && nameInput.value.trim() && phoneInput && !phoneInput.value.trim()) {
        if (authPending) {
          if (status) status.textContent = 'Checking developer password…';
          return;
        }
        authPending = true;
        if (status) status.textContent = 'Checking developer password…';
        fetch('/developer-analytics.php?action=login', {
          method: 'POST',
          credentials: 'same-origin',
          cache: 'no-store',
          headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
          body: JSON.stringify({ password: nameInput.value })
        }).then(function (response) {
          return response.text().then(function (text) {
            var data;
            try { data = JSON.parse(text); } catch (e) { data = null; }
            return { response: response, data: data };
          });
        }).then(function (result) {
          if (result.response.ok && result.data && result.data.ok && result.data.redirect) {
            nameInput.value = '';
            location.assign(result.data.redirect);
            return;
          }
          if (status) {
            if (!result.data) {
              status.textContent = 'The developer login service did not return a valid response. PHP must be enabled on the hosting account; Vercel static hosting cannot run this PHP dashboard.';
            } else if (result.response.status === 401) {
              status.textContent = 'Password not accepted. Please check it and try again.';
            } else {
              status.textContent = result.data.message || 'Developer sign-in failed. Please try again.';
            }
            status.classList.add('error');
          }
        }).catch(function () {
          if (status) {
            status.textContent = 'Could not reach the developer login service. Check the internet connection and PHP hosting.';
            status.classList.add('error');
          }
        }).finally(function () { authPending = false; });
        return;
      }
      // spam checks: hidden field must be empty, and people need a few seconds to fill a form
      var trap = $('#website');
      if (trap && trap.value) return;
      if (Date.now() - started < 3000) return;
      if (Date.now() - lastSend < 8000) return;

      if (channel === 'call') { sendDeveloperEvent('booking_request_call', { label: 'Booking form call' }); location.href = 'tel:+' + CONFIG.phoneIntl; return; }
      var msg = build();
      if (!msg) { var first = $('.field.invalid input', form); if (first) first.focus(); return; }
      lastSend = Date.now();
      sendDeveloperEvent('booking_request_' + channel, { label: 'Booking form ' + channel });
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

    // Handoff feedback. The booking is only ever passed to WhatsApp / SMS /
    // the dialler; nothing is stored on this site, so no control may claim a
    // booking was received. The chosen button gets a quiet "working" ring and
    // a polite status line states exactly what is happening.
    var status = $('#bookStatus');
    if (!status) {
      status = document.createElement('p');
      status.id = 'bookStatus';
      status.className = 'book-status';
      status.setAttribute('role', 'status');
      status.setAttribute('aria-live', 'polite');
      var actWrap = form.querySelector('.book-actions');
      if (actWrap && actWrap.parentNode) actWrap.parentNode.insertBefore(status, actWrap.nextSibling);
      else form.appendChild(status);
    }
    function flash(btn, message) {
      if (!btn) return;
      btn.classList.add('is-flash');
      clearTimeout(btn._ppFlash);
      btn._ppFlash = setTimeout(function () { btn.classList.remove('is-flash'); }, 2400);
      status.textContent = message;
      clearTimeout(status._ppClear);
      status._ppClear = setTimeout(function () { status.textContent = ''; }, 7000);
    }

    $$('[data-channel]', form).forEach(function (b) {
      b.addEventListener('click', function (e) {
        e.preventDefault();
        var before = lastSend;
        send(b.getAttribute('data-channel'));
        if (lastSend !== before || b.getAttribute('data-channel') === 'call') {
          var ch = b.getAttribute('data-channel');
          flash(b, ch === 'call'
            ? 'Opening your dialler — call to confirm your booking.'
            : ch === 'sms'
              ? 'Opening your Messages app — send the message to request your booking.'
              : 'Opening WhatsApp — send the message in the chat to request your booking. The spa replies there to confirm.');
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
  function initCinematicMotion() {
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var root = document.documentElement;
    var selectors = [
      '.section-head', '.service-card', '.guide-card', '.faq details',
      '.steps li', '.info-list li', '.media-stack', '.cta-band',
      '.quote-card', '.gallery-item', '.panel', '.page-hero .container'
    ];
    var targets = [];
    selectors.forEach(function (selector) {
      $$(selector).forEach(function (el) {
        if (el.closest('.site-header, .site-footer, .live-badge, .cookie-banner')) return;
        if (el.classList.contains('reveal') || el.classList.contains('reveal-stagger')) return;
        if (targets.indexOf(el) === -1) targets.push(el);
      });
    });

    // Give groups a deliberate rhythm rather than animating every item at once.
    targets.forEach(function (el, index) {
      el.classList.add('pp-motion-reveal');
      var parent = el.parentElement;
      var siblings = parent ? Array.prototype.filter.call(parent.children, function (n) {
        return n.classList.contains('pp-motion-reveal');
      }) : [];
      // Each element is added to the class list in this same loop, so every
      // sibling already matches by the time we get here and indexOf is the
      // real running order.
      var order = Math.max(0, siblings.indexOf(el));
      if (order === 1) el.classList.add('pp-motion-left');
      else if (order === 2) el.classList.add('pp-motion-right');
      el.style.setProperty('--pp-motion-delay', Math.min(order, 4) * 85 + 'ms');
    });

    // Images uncover with a vertical curtain wipe; the photograph itself
    // travels gently into place. This is not a zoom reveal.
    var imageFrames = $$('.frame, .service-media, .media-stack .ph, .img-reveal, .band');
    imageFrames.forEach(function (frame) {
      if (frame.closest('.hero, .page-hero, .site-header, .site-footer')) return;
      if (!frame.querySelector('img')) return;
      frame.classList.add('pp-motion-image');
      if (targets.indexOf(frame) === -1 && !frame.classList.contains('pp-motion-reveal')) {
        // Keep frame visibility tied to the image reveal only.
      }
    });

    if (reduce || !('IntersectionObserver' in window)) {
      $$('.pp-motion-reveal, .pp-motion-image').forEach(function (el) { el.classList.add('pp-motion-visible'); });
      return;
    }
    root.classList.add('pp-motion-ready');
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('pp-motion-visible');
        observer.unobserve(entry.target);
      });
      // threshold 0, not 0.12: an element that is clipped (clip-path/grid) has
      // its ratio measured against the visible fragment, so a non-zero
      // threshold can never be met and the reveal would never fire.
    }, { threshold: 0, rootMargin: '0px 0px -7% 0px' });
    $$('.pp-motion-reveal, .pp-motion-image').forEach(function (el) { observer.observe(el); });
    cleanups.push(function () { observer.disconnect(); });
  }

  function initReveal() {
    // One observer covers every reveal kind: the original .reveal /
    // .reveal-stagger blocks, the cinematic additions (.img-reveal,
    // .reveal-scale, .reveal-line) and any container marked [data-stagger].
    // Everything animates on viewport entry, never on load, so a long page
    // does not fire a hundred transitions at once.
    var sel = '.reveal, .reveal-stagger, .img-reveal, .reveal-scale, .reveal-line, [data-stagger]';
    var els = $$(sel);
    if (!els.length) return;
    var reduce = matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce || !('IntersectionObserver' in window)) {
      els.forEach(function (e) { e.classList.add('in'); });
      return;
    }
    var io = new IntersectionObserver(function (en) {
      en.forEach(function (x) {
        if (!x.isIntersecting) return;
        x.target.classList.add('in');
        io.unobserve(x.target);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });
    els.forEach(function (e) { io.observe(e); });
    // Anything already inside the first viewport is released on the next
    // frame so the entrance is immediate rather than waiting for a scroll.
    requestAnimationFrame(function () {
      els.forEach(function (e) {
        var r = e.getBoundingClientRect();
        if (r.top < window.innerHeight * 0.92) { e.classList.add('in'); io.unobserve(e); }
      });
    });
  }

  /* ------------------------------------------------------------------
     12b. Cinematic motion: hero art direction, parallax, scroll cue,
     page veil and the scroll-to-top control.

     Deliberately small and dependency-free:
       - art direction swaps the hero <source> when the viewport crosses
         between portrait phone and landscape desktop, so phones get a
         genuine portrait crop instead of a squeezed landscape frame;
       - parallax reads a single scroll position per frame (rAF-throttled)
         and only touches transform;
       - all of it is skipped for reduced-motion visitors.
     ------------------------------------------------------------------ */
  var aspectMQ = null, artDirHandler = null;

  function initHeroArt() {
    // <picture> already picks the portrait source on first paint via the
    // media attribute. This keeps it correct if the device is rotated or the
    // window is resized afterwards, which <picture> alone does not do.
    var pics = $$('.hero picture.pp-pic, .page-hero picture.pp-pic');
    if (!pics.length || !window.matchMedia) return;
    if (artDirHandler) { aspectMQ.removeEventListener('change', artDirHandler); artDirHandler = null; }
    aspectMQ = window.matchMedia('(max-width: 900px) and (orientation: portrait)');
    artDirHandler = function () {
      pics.forEach(function (pic) {
        var img = pic.querySelector('img');
        if (!img) return;
        var sources = pic.querySelectorAll('source');
        if (sources.length < 2) return;
        var usePortrait = aspectMQ.matches;
        var pick = usePortrait ? sources[0] : sources[sources.length - 1];
        // Re-assigning srcset forces the browser to re-run source selection.
        var ss = pick.getAttribute('srcset');
        if (!ss) return;
        pick.setAttribute('srcset', '');
        pick.setAttribute('srcset', ss);
      });
    };
    if (aspectMQ.addEventListener) aspectMQ.addEventListener('change', artDirHandler);
    cleanups.push(function () { if (artDirHandler) aspectMQ.removeEventListener('change', artDirHandler); });
  }

  function initParallax() {
    var items = $$('[data-parallax]');
    if (!items.length) return;
    var reduce = matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    var coarse = matchMedia && matchMedia('(pointer: coarse)').matches;
    if (reduce || coarse) return;                     // phones skip it: battery and smoothness
    var ticking = false, vh = window.innerHeight;
    function frame() {
      ticking = false;
      items.forEach(function (el) {
        var r = el.getBoundingClientRect();
        if (r.bottom < -200 || r.top > vh + 200) return;
        var speed = parseFloat(el.getAttribute('data-parallax')) || 0.12;
        // centre-based offset so the element is neutral when centred
        var mid = r.top + r.height / 2 - vh / 2;
        el.style.setProperty('--py', (mid * -speed).toFixed(2));
      });
    }
    function onScroll() { if (!ticking) { ticking = true; requestAnimationFrame(frame); } }
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', function () { vh = window.innerHeight; onScroll(); }, { passive: true });
    cleanups.push(function () {
      window.removeEventListener('scroll', onScroll);
      items.forEach(function (el) { el.style.removeProperty('--py'); });
    });
    frame();
  }

  function initPageHeroStage() {
    // Inner-page heroes get the same staged entrance the homepage uses.
    var h = $('.page-hero');
    if (!h) return;
    if (h.classList.contains('page-hero-plain')) return;
    var reduce = matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce) return;
    h.classList.add('is-staging');
    // Drop the class afterwards so nothing stays animated forever.
    setTimeout(function () { h.classList.remove('is-staging'); }, 2200);
  }

  function initScrollCue() {
    $$('.hero-scroll').forEach(function (a) {
      a.addEventListener('click', function (e) {
        var id = a.getAttribute('href');
        if (!id || id.charAt(0) !== '#') return;
        var t = document.querySelector(id);
        if (!t) return;
        e.preventDefault();
        var reduce = matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
        t.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
      });
    });
  }

  function initToTop() {
    var btn = $('.to-top');
    if (!btn) {
      btn = document.createElement('button');
      btn.className = 'to-top';
      btn.type = 'button';
      btn.setAttribute('aria-label', 'Back to top');
      btn.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 19V5M5 12l7-7 7 7"/></svg>';
      document.body.appendChild(btn);
    }
    if (btn.dataset.ppWired) return;
    btn.dataset.ppWired = '1';
    var ticking = false;
    function check() {
      ticking = false;
      btn.classList.toggle('show', window.pageYOffset > window.innerHeight * 0.9);
    }
    window.addEventListener('scroll', function () {
      if (!ticking) { ticking = true; requestAnimationFrame(check); }
    }, { passive: true });
    btn.addEventListener('click', function () {
      var reduce = matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
      window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
    });
    check();
  }

  function initVeil() {
    // The veil is created once and reused. It fades in as a page swap starts
    // and never blocks pointer events while idle, so a failed fetch can never
    // leave the site unclickable.
    var v = $('.page-veil');
    if (!v) {
      v = document.createElement('div');
      v.className = 'page-veil';
      v.setAttribute('aria-hidden', 'true');
      document.body.appendChild(v);
    }
  }
  function initMisc() {
    $$('[data-year]').forEach(function (e) { e.textContent = new Date().getFullYear(); });
    $$('[data-wa]').forEach(function (a) {
      a.href = waLink(WEBSITE_WHATSAPP_MESSAGE); a.target = '_blank'; a.rel = 'noopener noreferrer';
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
        var params = {
          link_location: (a.closest('footer') ? 'footer' : a.closest('.site-header') ? 'header' : 'page'),
          page_path: location.pathname
        };
        // Attribution: which page first brought this visitor into the site, and
        // what kind of page it was. First-touch values live for the session, so
        // an international landing page can be credited with a later booking
        // click even after the visitor browses to services or contact.
        var firstPath = store.get('pp_first_path', true);
        var firstType = store.get('pp_first_page_type', true);
        if (firstPath) params.first_landing_page = firstPath;
        if (firstType) params.first_page_type = firstType;
        var firstRef = store.get('pp_first_referrer', true);
        if (firstRef) params.first_referrer = firstRef;
        track(eventName, params);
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
    main.classList.add('is-swapping');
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
    requestAnimationFrame(function () {
      requestAnimationFrame(function () { main.classList.remove('is-swapping'); });
    });
    veil(false);
    if (typeof window.gtag === 'function' && store.get('pp_cookie_choice') === 'all') {
      window.gtag('event', 'page_view', { page_title: document.title, page_path: location.pathname });
    }
  }
  var veilTimer = null;
  function veil(on) {
    var v = $('.page-veil');
    if (!v) return;
    clearTimeout(veilTimer);
    if (on) {
      v.classList.add('is-on');
    } else {
      // Let the fade finish before hiding, so it does not snap.
      veilTimer = setTimeout(function () { v.classList.remove('is-on'); }, 340);
    }
  }

  function goTo(u, push) {
    var main = $('#main');
    if (!main) { location.href = u.href; return; }
    var reduce = matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!reduce) veil(true);
    main.classList.add('is-swapping');
    var t0 = Date.now(), done = false;
    // Hard stop: if anything at all goes wrong the veil is removed and the
    // browser navigates normally. Content is never held back by an animation.
    var fallback = setTimeout(function () {
      if (done) return;
      done = true; veil(false);
      location.href = u.href;
    }, 6000);
    fetchPage(u).then(function (doc) {
      var wait = Math.max(0, 130 - (Date.now() - t0));
      setTimeout(function () {
        done = true; clearTimeout(fallback);
        try {
          swapTo(doc, u, push);
          veil(false);
        } catch (e) { veil(false); location.href = u.href; }
      }, wait);
    }).catch(function () { done = true; clearTimeout(fallback); veil(false); location.href = u.href; });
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
    sendDeveloperEvent('page_view');
    loadPlaceholders();
    initHero();
    initHoursTable();
    initLightbox();
    initBooking();
    initCinematicMotion();
    initReveal();
    initHeroArt();
    initParallax();
    initPageHeroStage();
    initScrollCue();
    initToTop();
    initMisc();
  }
  function init() {              // runs once
    document.documentElement.classList.add('js');
    initVeil();
    initLoader();
    initNav();
    initLiveBadge();
    initDeveloperTracking();
    initCookies();
    initSpa();
    initPage();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();