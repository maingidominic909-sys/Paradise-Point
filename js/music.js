/* =====================================================================
   PARADISE POINT — AMBIENT MUSIC CONTROLLER
   js/music.js

   One track, one player, one control. Loaded by every page so the volume
   and mute choice survives internal navigation.

   What this file deliberately does NOT do
   ---------------------------------------
   It never touches the Notification API, never asks for notification
   permission, registers no service worker, and publishes nothing to the
   Media Session API. The track stays a background audio element, so it
   cannot surface as a phone media notification, a lock-screen card or a
   push message. There is no code path here that could create one.

   Playback rules
   --------------
   - starts after the visitor enters (or after the first real gesture if
     the browser blocks autoplay)
   - default level 8% of the element's maximum, reached with a fade-in
   - loops forever, pauses when the tab is hidden, resumes at the exact
     position when the tab comes back
   - a closed tab ends the element, so a later visit starts at 0:00
   ===================================================================== */
(function () {
  'use strict';

  var DEFAULT_LEVEL = 0.08;          // 8% of the audio element's maximum
  var FADE_IN_MS = 1800;
  var FADE_OUT_MS = 260;             // leave quickly when the tab goes away
  var FADE_RESUME_MS = 700;

  var KEY_LEVEL = 'pp_music_level';  // localStorage: the visitor's choice
  var KEY_MUTED = 'pp_music_muted';

  var root = null, button = null, slider = null, mute = null, liveLabel = null;
  var state = 'paused';              // paused | playing | muted
  var audio = null;                  // created once, per page load
  var level = DEFAULT_LEVEL;         // 0..1, the level the visitor chose
  var muted = false;
  var lastNonZero = DEFAULT_LEVEL;
  var current = 0;                   // the gain actually applied right now
  var fadeTimer = null;
  var armed = false;                 // waiting for a gesture that allows audio
  var wantPlaying = false;           // the visitor wants sound (not paused)
  var loaded = false;

  /* ---------------------------------------------------------------- storage */
  function readPrefs() {
    try {
      var l = localStorage.getItem(KEY_LEVEL);
      if (l !== null && isFinite(parseFloat(l))) {
        level = Math.min(1, Math.max(0, parseFloat(l)));
        if (level > 0) lastNonZero = level;
      }
      muted = localStorage.getItem(KEY_MUTED) === '1';
    } catch (e) {}
  }
  function savePrefs() {
    try {
      localStorage.setItem(KEY_LEVEL, String(level));
      localStorage.setItem(KEY_MUTED, muted ? '1' : '0');
    } catch (e) {}
  }

  /* ---------------------------------------------------------------- element */
  function ensureAudio() {
    if (audio) return audio;
    var el = document.getElementById('ppMusicAudio');
    if (!el) {
      el = document.createElement('audio');
      el.id = 'ppMusicAudio';
      el.preload = 'auto';
      document.body.appendChild(el);
    }
    el.loop = true;
    el.volume = 0;
    // keep the page's own preload hint: it is "none" until sound is requested
    if (!el.getAttribute('preload')) el.preload = 'none';
    el.setAttribute('playsinline', '');
    el.setAttribute('webkit-playsinline', '');
    // Belt and braces: a background track must never take over the phone's
    // media controls or raise a notification.
    el.removeAttribute('controls');
    el.setAttribute('aria-hidden', 'true');
    el.tabIndex = -1;

    el.addEventListener('loadedmetadata', function () { loaded = true; });
    el.addEventListener('error', function () { setState('paused'); });
    audio = el;
    return el;
  }

  /* ---------------------------------------------------------------- fades */
  function fadeTo(target, durationMs, done) {
    clearInterval(fadeTimer);
    if (!audio) { if (done) done(); return; }
    var from = current;
    var started = Date.now();
    if (durationMs <= 0) {
      current = target;
      audio.volume = clamp01(target);
      if (done) done();
      return;
    }
    fadeTimer = setInterval(function () {
      var p = Math.min(1, (Date.now() - started) / durationMs);
      // equal-power-ish curve: no audible step, no click at the edges
      var eased = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
      current = from + (target - from) * eased;
      try { audio.volume = clamp01(current); } catch (e) {}
      if (p >= 1) {
        clearInterval(fadeTimer);
        current = target;
        try { audio.volume = clamp01(target); } catch (e) {}
        if (done) done();
      }
    }, 25);
  }
  function clamp01(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }

  function targetGain() { return muted ? 0 : level; }

  /* ---------------------------------------------------------------- state */
  function setState(next) {
    state = next;
    if (root) root.setAttribute('data-state', next);
    if (button) {
      button.setAttribute('aria-pressed', next === 'playing' ? 'true' : 'false');
      button.setAttribute('aria-label',
        next === 'playing' ? 'Pause background music'
      : next === 'muted'   ? 'Unmute background music'
      :                     'Play background music');
    }
    if (liveLabel) {
      liveLabel.textContent =
        next === 'playing' ? 'Background music playing'
      : next === 'muted'   ? 'Background music muted'
      :                     'Background music paused';
    }
    paintSlider();
  }

  function paintSlider() {
    if (!slider) return;
    var pct = Math.round((muted ? 0 : level) * 100);
    slider.value = String(pct);
    slider.style.setProperty('--pp-fill', pct + '%');
    slider.setAttribute('aria-valuetext', pct + '% volume');
    if (mute) {
      mute.setAttribute('aria-label', muted ? 'Unmute background music' : 'Mute background music');
      mute.setAttribute('aria-pressed', muted ? 'true' : 'false');
    }
  }

  /* ---------------------------------------------------------------- play */
  function play() {
    if (!audio) ensureAudio();
    if (document.hidden) return;
    wantPlaying = true;

    // The markup ships preload="none", so the 1.4 MB track is never fetched
    // until sound is actually wanted. play() triggers that fetch on its own:
    // calling load() here as well would abort a speculative request and log
    // a spurious net::ERR_ABORTED in the console.
    var p;
    try { p = audio.play(); }
    catch (e) { arm(); return; }

    if (p && typeof p.then === 'function') {
      p.then(function () {
        armed = false;
        setState(muted ? 'muted' : 'playing');
        fadeTo(targetGain(), FADE_IN_MS);
      }).catch(function () {
        // autoplay refused: wait for a gesture, keeping every preference
        setState('paused');
        arm();
      });
    } else {
      armed = false;
      setState(muted ? 'muted' : 'playing');
      fadeTo(targetGain(), FADE_IN_MS);
    }
  }

  // Muting is not the same as "playing at zero": the track holds its position,
  // so unmuting continues exactly where the visitor left it and no audio is
  // decoded in the background.
  function muteNow() {
    if (!audio) return;
    fadeTo(0, 220, function () {
      try { audio.pause(); } catch (e) {}
    });
    setState('muted');
  }

  function pause(quick) {
    if (!audio) return;
    fadeTo(0, quick ? FADE_OUT_MS : 420, function () {
      try { audio.pause(); } catch (e) {}
    });
    setState(muted ? 'muted' : 'paused');
  }

  /* ---------------------------------------------------------------- gesture */
  function arm() {
    if (armed) return;
    armed = true;
    var evts = ['pointerdown', 'touchend', 'keydown', 'click'];
    var go = function () {
      evts.forEach(function (e) { document.removeEventListener(e, go, true); });
      armed = false;
      if (wantPlaying) play();
    };
    evts.forEach(function (e) { document.addEventListener(e, go, true); });
  }

  /* ---------------------------------------------------------------- UI */
  function buildUI() {
    root = document.getElementById('musicControl');
    if (!root) return false;
    button = root.querySelector('.pp-music__button');
    slider = root.querySelector('.pp-music__volume input[type="range"]');
    mute = root.querySelector('.pp-music__mute');
    liveLabel = root.querySelector('.pp-music__sr');

    button.addEventListener('click', function (ev) {
      // the button is the one place a tap must not also trigger "arm"
      ev.stopPropagation();
      if (state === 'playing') {
        wantPlaying = false;
        pause();
      } else if (state === 'muted' && muted) {
        // the round button unmutes as well as plays
        muted = false;
        savePrefs();
        wantPlaying = true;
        play();
        paintSlider();
      } else {
        wantPlaying = true;
        play();
      }
    });

    if (slider) {
      slider.addEventListener('input', function () {
        var v = parseInt(slider.value, 10) / 100;
        level = clamp01(v);
        if (level > 0) { lastNonZero = level; muted = false; }
        savePrefs();
        if (wantPlaying && !muted) {
          clearInterval(fadeTimer);
          current = level;
          if (audio) { try { audio.volume = level; } catch (e) {} }
          if (state !== 'playing') play();     // resumes from the held position
        }
        setState(muted ? 'muted' : (state === 'playing' ? 'playing' : 'paused'));
      });
      slider.addEventListener('change', function () { savePrefs(); });
    }

    if (mute) {
      mute.addEventListener('click', function (ev) {
        ev.stopPropagation();
        muted = !muted;
        savePrefs();
        if (muted) muteNow();
        else {
          if (level <= 0) level = lastNonZero || DEFAULT_LEVEL;
          wantPlaying = true;
          play();
          paintSlider();
        }
        setState(muted ? 'muted' : (state === 'playing' ? 'playing' : 'paused'));
      });
    }

    // tapping anywhere outside closes the slider on touch devices
    document.addEventListener('click', function (ev) {
      if (root && !root.contains(ev.target)) root.classList.remove('is-open');
    });
    root.addEventListener('pointerenter', function () { root.classList.add('is-open'); });
    root.addEventListener('pointerleave', function () { root.classList.remove('is-open'); });

    setState('paused');
    return true;
  }

  /* ---------------------------------------------------------------- lifecycle */
  function bindLifecycle() {
    // Switching tab or app: pause and remember the position.
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) {
        if (audio && !audio.paused) pause(true);
      } else if (wantPlaying && audio && state === 'muted') {
        // still muted: hold position, nothing to resume
        setState('muted');
      } else if (wantPlaying && audio) {
        // resume from the exact same position; the element was never reset
        var t = targetGain();
        current = Math.min(current, 0.02);
        try { audio.volume = current; } catch (e) {}
        play();
        fadeTo(t, FADE_RESUME_MS);
      }
    });

    // Closing or leaving the page: end playback, keep no resume state.
    window.addEventListener('pagehide', function () {
      if (audio) {
        try { audio.pause(); } catch (e) {}
        audio.volume = 0;
      }
    });
    // Coming back through the back/forward cache: the audio element was torn
    // down, so the track legitimately restarts from the beginning.
    window.addEventListener('pageshow', function (ev) {
      if (ev.persisted && audio && wantPlaying && !document.hidden) play();
    });

    // A page restored from bfcache has stale audio state; make the UI match.
    window.addEventListener('pageshow', function () { paintSlider(); });
  }

  /* ---------------------------------------------------------------- public hook
     The entrance loader calls this when the visitor clicks "Enter", which is
     the gesture that permits audio to start. */
  window.PPMusic = {
    start: function () { wantPlaying = true; play(); },
    pause: function () { wantPlaying = false; pause(); },
    isPlaying: function () { return state === 'playing'; }
  };

  /* ---------------------------------------------------------------- boot */
  function init() {
    readPrefs();
    if (!buildUI()) return;       // page carries no control markup
    ensureAudio();
    bindLifecycle();

    // Start on its own, but only once the page has finished loading. The track
    // is 1.4 MB, and on a slow connection letting it race the hero image and
    // the fonts would cost the visitor real time before anything appears.
    wantPlaying = true;
    var begin = function () { setTimeout(function () { play(); }, 250); };
    if (document.readyState === 'complete') begin();
    else window.addEventListener('load', begin, { once: true });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init, { once: true });
  } else {
    init();
  }
})();
