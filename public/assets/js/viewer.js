/* ============================================================
   DRISHTI 360 — shared panorama viewer (window.TourViewer)
   Wraps Pannellum 2.5.6 (pinned CDN, loaded only when a viewer
   scrolls into view) and draws the theme's own chrome: readout,
   scene chips, compass strip, zoom, fullscreen, info-pin toggle,
   hint, glass info cards and keyboard control. Falls back to a
   still + honest message when the library, the image or WebGL
   is missing. One viewer instance per page.
   ============================================================ */
(function () {
  'use strict';
  var V = window.View;
  if (!V) return;
  var CFG = V.cfg, VC = CFG.viewer || {}, esc = V.esc;
  var LIB_JS = 'https://cdn.jsdelivr.net/npm/pannellum@2.5.6/build/pannellum.js';
  var LIB_CSS = 'https://cdn.jsdelivr.net/npm/pannellum@2.5.6/build/pannellum.css';
  var LOAD_TIMEOUT = 12000;

  var lib = { state: 'idle', queue: [] };
  var S = null; /* the single live instance */

  /* ---------------- support + library ---------------- */
  function isSupported() {
    try {
      var c = document.createElement('canvas');
      var gl = c.getContext && (c.getContext('webgl') || c.getContext('experimental-webgl'));
      return !!gl;
    } catch (err) { return false; }
  }
  function loadLib(cb) {
    if (window.pannellum) { cb(true); return; }
    if (lib.state === 'failed') { cb(false); return; }
    lib.queue.push(cb);
    if (lib.state === 'loading') return;
    lib.state = 'loading';
    var finish = function (ok) {
      if (lib.state !== 'loading') return;
      lib.state = ok ? 'ready' : 'failed';
      var q = lib.queue; lib.queue = [];
      q.forEach(function (fn) { fn(ok); });
    };
    var pending = 2, jsOk = false;
    var part = function () { if (--pending === 0) finish(jsOk && !!window.pannellum); };
    if (!document.querySelector('link[data-pannellum]')) {
      var link = document.createElement('link');
      link.rel = 'stylesheet'; link.href = LIB_CSS; link.setAttribute('data-pannellum', '');
      link.onload = part; link.onerror = part; /* style.css carries the few rules the viewer needs if this fails */
      document.head.appendChild(link);
    } else part();
    var s = document.createElement('script');
    s.src = LIB_JS; s.defer = true;
    s.onload = function () { jsOk = true; part(); };
    s.onerror = function () { finish(false); };
    document.body.appendChild(s);
    window.setTimeout(function () { finish(!!window.pannellum); }, LOAD_TIMEOUT);
  }

  /* ---------------- markup ---------------- */
  function chrome(t, compact) {
    var scenes = t.scenes || [];
    return '' +
      '<div class="vt-stage" tabindex="0" role="application" aria-roledescription="360° panorama viewer" aria-label="' + esc(t.name) + ' — 360° panorama. Arrow keys pan, plus and minus zoom." data-vt-stage>' +
        '<div class="vt-pano" data-vt-pano></div>' +
        '<div class="vt-still" data-vt-still hidden></div>' +
        '<div class="vt-loading" data-vt-loading><span class="vt-spin" aria-hidden="true"></span><span class="mono" data-vt-loading-text>LOADING SCENE</span></div>' +
      '</div>' +
      '<span class="vt-corner vt-tl" aria-hidden="true"></span><span class="vt-corner vt-tr" aria-hidden="true"></span><span class="vt-corner vt-bl" aria-hidden="true"></span><span class="vt-corner vt-br" aria-hidden="true"></span>' +
      '<div class="vt-top">' +
        '<p class="vt-readout mono" data-vt-readout aria-live="polite"></p>' +
        (VC.demoLabel ? '<p class="vt-demo mono">' + esc(VC.demoLabel) + '</p>' : '') +
        '<div class="vt-tools">' +
          (compact ? '' : '<button type="button" class="vt-btn" data-vt-pins aria-pressed="true" aria-label="Hide info pins"><i data-lucide="map-pin" class="h-[18px] w-[18px]" aria-hidden="true"></i></button>') +
          '<button type="button" class="vt-btn" data-vt-full aria-pressed="false" aria-label="Open fullscreen"><i data-lucide="maximize" class="h-[18px] w-[18px]" aria-hidden="true"></i></button>' +
        '</div>' +
      '</div>' +
      '<div class="vt-zoom" data-vt-zoom>' +
        '<button type="button" class="vt-btn" data-vt-zoomin aria-label="Zoom in"><i data-lucide="plus" class="h-[18px] w-[18px]" aria-hidden="true"></i></button>' +
        '<button type="button" class="vt-btn" data-vt-zoomout aria-label="Zoom out"><i data-lucide="minus" class="h-[18px] w-[18px]" aria-hidden="true"></i></button>' +
      '</div>' +
      '<div class="vt-bottom">' +
        (compact || !VC.showCompass ? '' : '<div class="vt-compass" aria-hidden="true"><div class="vt-compass-strip" data-vt-compass>' + compassTicks() + '</div><span class="vt-compass-mark"></span></div>') +
        '<div class="vt-chips" role="group" aria-label="Scenes">' +
          scenes.map(function (sc, i) {
            return '<button type="button" class="vt-chip" data-vt-scene="' + esc(sc.id) + '" aria-pressed="false"><span class="vt-chip-fill" aria-hidden="true"></span><span class="mono">' + V.pad(i + 1) + '</span><span class="vt-chip-label">' + esc(sc.title) + '</span></button>';
          }).join('') +
        '</div>' +
      '</div>' +
      '<div class="vt-hint" data-vt-hint hidden><i data-lucide="move" class="h-4 w-4" aria-hidden="true"></i><span data-vt-hint-text>Drag to look · arrow keys to pan · Esc to close</span><button type="button" class="vt-hint-x" data-vt-hint-x aria-label="Dismiss the viewer hint"><i data-lucide="x" class="h-3.5 w-3.5" aria-hidden="true"></i></button></div>' +
      '<div class="vt-info" data-vt-info hidden role="dialog" aria-modal="false" aria-labelledby="vt-info-title"><span class="vt-info-mark" aria-hidden="true"></span><h3 id="vt-info-title" data-vt-info-title></h3><p data-vt-info-text></p><button type="button" class="vt-info-x" data-vt-info-x aria-label="Close info card"><i data-lucide="x" class="h-4 w-4" aria-hidden="true"></i></button></div>' +
      '<div class="vt-fallback" data-vt-fallback hidden role="status"><i data-lucide="image" class="h-4 w-4 shrink-0" aria-hidden="true"></i><p><b>The 360° viewer could not load on this device</b> — here is a still from the scene. <span data-vt-fallback-why></span></p></div>';
  }
  function compassTicks() {
    var out = '', labels = { 0: 'N', 45: 'NE', 90: 'E', 135: 'SE', 180: 'S', 225: 'SW', 270: 'W', 315: 'NW' };
    for (var r = 0; r < 3; r++) for (var d = 0; d < 360; d += 15) {
      out += '<span class="vt-tick' + (labels[d] ? ' is-major' : '') + '">' + (labels[d] || '') + '</span>';
    }
    return out;
  }

  /* ---------------- instance helpers ---------------- */
  function q(sel) { return S ? S.el.querySelector(sel) : null; }
  function sceneIndex(id) {
    var list = S.tour.scenes || [];
    for (var i = 0; i < list.length; i++) if (list[i].id === id) return i;
    return -1;
  }
  function current() { return (S.tour.scenes || [])[S.index] || null; }
  function setReadout() {
    var sc = current(), n = (S.tour.scenes || []).length;
    var el = q('[data-vt-readout]');
    if (el && sc) el.textContent = 'SCENE ' + V.pad(S.index + 1) + ' / ' + V.pad(n) + ' · ' + S.tour.name.toUpperCase() + ' · ' + sc.title.toUpperCase();
    S.el.querySelectorAll('[data-vt-scene]').forEach(function (b, i) {
      var on = i === S.index;
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
      b.classList.toggle('is-on', on);
      if (on && b.scrollIntoView && S.booted) { try { b.parentNode.scrollLeft = b.offsetLeft - 16; } catch (err) { /* ignore */ } }
    });
  }
  function notify() {
    if (S && typeof S.opts.onSceneChange === 'function') S.opts.onSceneChange(current(), S.index);
  }
  function showStill() {
    var sc = current();
    var host = q('[data-vt-still]');
    if (!host || !sc) return;
    host.hidden = false;
    host.innerHTML = '<img src="' + esc(V.photo(sc.thumb || S.tour.poster, 1600)) + '" alt="' + esc(sc.thumbAlt || S.tour.posterAlt || sc.title) + '" width="1600" height="1000" class="fade-img" ' + V.imgFallback + '>';
  }
  function fallback(why) {
    if (!S || S.mode === 'fallback') return;
    S.mode = 'fallback';
    if (S.viewer) { try { S.viewer.destroy(); } catch (err) { /* ignore */ } S.viewer = null; }
    stopLoop();
    var pano = q('[data-vt-pano]'); if (pano) pano.innerHTML = '';
    S.el.classList.add('is-fallback');
    S.el.classList.remove('is-live');
    var l = q('[data-vt-loading]'); if (l) l.hidden = true;
    var f = q('[data-vt-fallback]'); if (f) f.hidden = false;
    var w = q('[data-vt-fallback-why]');
    if (w) w.textContent = why === 'webgl' ? 'This browser does not offer WebGL.' : (why === 'image' ? 'The panorama image did not load.' : 'The viewer library did not load.');
    var ht = q('[data-vt-hint-text]'); if (ht) ht.textContent = 'Use the scene chips or ← → to switch stills';
    showStill();
    setReadout();
    V.icons();
    modeChanged();
  }
  function modeChanged() { if (S && typeof S.opts.onModeChange === 'function') { try { S.opts.onModeChange(S.mode); } catch (err) { /* ignore */ } } }

  /* ---------------- Pannellum ---------------- */
  function hotspotTooltip(div, h) {
    div.classList.add('vt-hs');
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'vt-pin vt-pin-' + (h.type === 'scene' ? 'scene' : 'info') + (V.reducedMotion() ? '' : ' is-pulse');
    b.setAttribute('aria-label', (h.type === 'scene' ? 'Go to: ' : 'Info: ') + h.label);
    b.innerHTML = '<span class="vt-pin-dot" aria-hidden="true"></span><span class="vt-pin-label">' + esc(h.label) + '</span>';
    div.appendChild(b);
  }
  function hotspotClick(e, h) {
    if (e && e.stopPropagation) e.stopPropagation();
    if (h.type === 'scene') goTo(h.target);
    else openInfo(h, e && e.target && e.target.closest ? e.target.closest('button') : null);
  }
  function buildConfig(startId) {
    var reduced = V.reducedMotion();
    var scenes = {};
    (S.tour.scenes || []).forEach(function (sc) {
      scenes[sc.id] = {
        type: 'equirectangular',
        panorama: sc.panorama,
        yaw: sc.yaw || 0,
        pitch: sc.pitch || 0,
        hfov: sc.hfov || VC.defaultHfov || 100,
        hotSpots: (sc.hotspots || []).map(function (h) {
          return { id: h.id, pitch: h.pitch, yaw: h.yaw, type: 'info', cssClass: 'vt-hs-host', createTooltipFunc: hotspotTooltip, createTooltipArgs: h, clickHandlerFunc: hotspotClick, clickHandlerArgs: h };
        })
      };
    });
    return {
      'default': {
        firstScene: startId,
        sceneFadeDuration: reduced ? 0 : 600,
        autoLoad: true,
        showControls: false,
        showZoomCtrl: false,
        showFullscreenCtrl: false,
        compass: false,
        keyboardZoom: false,
        disableKeyboardCtrl: true,
        mouseZoom: false,
        draggable: true,
        friction: 0.15,
        minHfov: VC.minHfov || 60,
        maxHfov: VC.maxHfov || 120,
        autoRotate: VC.autoRotate && !reduced ? -2 : false,
        crossOrigin: 'anonymous',
        strings: { loadingLabel: 'Loading…' }
      },
      scenes: scenes
    };
  }
  function startPannellum() {
    if (!S || S.mode === 'fallback') return;
    var host = q('[data-vt-pano]');
    var sc = current();
    try {
      S.viewer = window.pannellum.viewer(host, buildConfig(sc.id));
    } catch (err) { fallback('library'); return; }
    var v = S.viewer;
    var token = S.token;
    v.on('load', function () {
      if (!S || S.token !== token) return;
      S.mode = 'live';
      S.el.classList.add('is-live');
      var l = q('[data-vt-loading]'); if (l) l.hidden = true;
      if (!S.eased && !V.reducedMotion()) {
        S.eased = true;
        try { var target = v.getHfov(); v.setHfov(Math.min(VC.maxHfov || 120, target + 14), false); v.setHfov(target, 900); } catch (err) { /* ignore */ }
      }
      syncZoom(); startLoop(); modeChanged();
    });
    v.on('scenechange', function (id) {
      if (!S || S.token !== token) return;
      var i = sceneIndex(id);
      if (i > -1 && i !== S.index) { S.index = i; setReadout(); notify(); }
      closeInfo(false);
    });
    v.on('error', function () { if (S && S.token === token) fallback('image'); });
    window.setTimeout(function () { if (S && S.token === token && S.mode === 'loading') fallback('image'); }, LOAD_TIMEOUT);
  }
  function boot() {
    if (!S || S.booted) return;
    S.booted = true;
    if (!isSupported()) { fallback('webgl'); return; }
    var token = S.token;
    loadLib(function (ok) {
      if (!S || S.token !== token) return;
      if (!ok || !window.pannellum) fallback('library'); else startPannellum();
    });
  }

  /* ---------------- compass loop ---------------- */
  function startLoop() {
    if (!S || S.raf || !S.viewer || document.hidden || !S.visible) return;
    var strip = q('[data-vt-compass]');
    var tick = function () {
      if (!S || !S.viewer) return;
      if (strip) {
        var yaw = 0;
        try { yaw = S.viewer.getYaw() + (S.viewer.getNorthOffset ? S.viewer.getNorthOffset() : 0); } catch (err) { /* ignore */ }
        var deg = ((yaw % 360) + 360) % 360;
        var tw = strip.scrollWidth / 72, cw = strip.parentNode.clientWidth;
        strip.style.transform = 'translate3d(' + Math.round(cw / 2 - ((deg + 360) * (tw / 15) + tw / 2)) + 'px,0,0)';
      }
      S.raf = window.requestAnimationFrame(tick);
    };
    S.raf = window.requestAnimationFrame(tick);
  }
  function stopLoop() { if (S && S.raf) { window.cancelAnimationFrame(S.raf); S.raf = 0; } }
  function onVisibility() {
    if (!S) return;
    if (document.hidden) {
      stopLoop();
      if (S.viewer) { try { S.viewer.stopMovement(); if (S.viewer.stopAutoRotate) S.viewer.stopAutoRotate(); } catch (err) { /* ignore */ } }
    } else startLoop();
  }

  /* ---------------- controls ---------------- */
  function zoom(dir) {
    if (!S || !S.viewer) return;
    try { S.viewer.setHfov(Math.max(VC.minHfov || 60, Math.min(VC.maxHfov || 120, S.viewer.getHfov() + dir * 10)), 250); } catch (err) { /* ignore */ }
    window.setTimeout(syncZoom, 280);
  }
  function syncZoom() {
    if (!S || !S.viewer) return;
    var h = 100; try { h = S.viewer.getHfov(); } catch (err) { /* ignore */ }
    var zi = q('[data-vt-zoomin]'), zo = q('[data-vt-zoomout]');
    if (zi) zi.disabled = h <= (VC.minHfov || 60) + 0.5;
    if (zo) zo.disabled = h >= (VC.maxHfov || 120) - 0.5;
  }
  function pan(dyaw, dpitch) {
    if (!S || !S.viewer) return;
    try {
      if (dyaw) S.viewer.setYaw(S.viewer.getYaw() + dyaw, V.reducedMotion() ? false : 200);
      if (dpitch) S.viewer.setPitch(Math.max(-85, Math.min(85, S.viewer.getPitch() + dpitch)), V.reducedMotion() ? false : 200);
    } catch (err) { /* ignore */ }
  }
  function isFull() { return !!(S && (document.fullscreenElement === S.el || S.el.classList.contains('is-max'))); }
  function setFullUi() {
    var b = q('[data-vt-full]');
    if (!b) return;
    var on = isFull();
    b.setAttribute('aria-pressed', on ? 'true' : 'false');
    b.setAttribute('aria-label', on ? 'Exit fullscreen' : 'Open fullscreen');
    b.innerHTML = '<i data-lucide="' + (on ? 'minimize' : 'maximize') + '" class="h-[18px] w-[18px]" aria-hidden="true"></i>';
    document.body.classList.toggle('viewer-max', on);
    V.icons();
    if (S.viewer && S.viewer.resize) window.setTimeout(function () { try { S.viewer.resize(); } catch (err) { /* ignore */ } }, 60);
  }
  function toggleFull() {
    if (!S) return;
    if (document.fullscreenElement === S.el) { document.exitFullscreen && document.exitFullscreen(); return; }
    if (S.el.classList.contains('is-max')) { S.el.classList.remove('is-max'); setFullUi(); return; }
    if (S.el.requestFullscreen) {
      S.el.requestFullscreen().then(setFullUi, function () { S.el.classList.add('is-max'); setFullUi(); });
    } else { S.el.classList.add('is-max'); setFullUi(); }
  }
  function openInfo(h, trigger) {
    var card = q('[data-vt-info]');
    if (!card) return;
    q('[data-vt-info-title]').textContent = h.label;
    q('[data-vt-info-text]').textContent = h.text || '';
    card.hidden = false;
    S.infoTrigger = trigger || document.activeElement;
    window.requestAnimationFrame(function () { card.classList.add('is-on'); var x = q('[data-vt-info-x]'); if (x) x.focus({ preventScroll: true }); });
  }
  function closeInfo(restore) {
    var card = q('[data-vt-info]');
    if (!card || card.hidden) return false;
    card.classList.remove('is-on');
    card.hidden = true;
    if (restore !== false && S.infoTrigger && document.contains(S.infoTrigger)) { try { S.infoTrigger.focus({ preventScroll: true }); } catch (err) { /* ignore */ } }
    return true;
  }

  function bind() {
    var el = S.el;
    S.onClick = function (e) {
      var t = e.target;
      if (!t || !t.closest) return;
      var chip = t.closest('[data-vt-scene]');
      if (chip) { goTo(chip.getAttribute('data-vt-scene')); return; }
      if (t.closest('[data-vt-zoomin]')) { zoom(-1); return; }
      if (t.closest('[data-vt-zoomout]')) { zoom(1); return; }
      if (t.closest('[data-vt-full]')) { toggleFull(); return; }
      if (t.closest('[data-vt-info-x]')) { closeInfo(); return; }
      if (t.closest('[data-vt-hint-x]')) { var h = q('[data-vt-hint]'); if (h) h.hidden = true; V.write(V.keys.hint, true); return; }
      var pins = t.closest('[data-vt-pins]');
      if (pins) {
        var off = !el.classList.contains('pins-off');
        el.classList.toggle('pins-off', off);
        pins.setAttribute('aria-pressed', off ? 'false' : 'true');
        pins.setAttribute('aria-label', off ? 'Show info pins' : 'Hide info pins');
        V.toast(off ? 'Info pins hidden' : 'Info pins shown', 'info');
      }
    };
    S.onKey = function (e) {
      var k = e.key;
      if (k === 'Escape') {
        if (closeInfo()) { e.preventDefault(); e.stopPropagation(); return; }
        if (el.classList.contains('is-max')) { e.preventDefault(); el.classList.remove('is-max'); setFullUi(); return; }
        return;
      }
      var onStage = e.target && e.target.closest && e.target.closest('[data-vt-stage]') && !e.target.closest('button');
      if (!onStage) return;
      if (S.mode === 'fallback') {
        if (k === 'ArrowRight' || k === 'ArrowLeft') { e.preventDefault(); step(k === 'ArrowRight' ? 1 : -1); }
        return;
      }
      if (k === 'ArrowLeft') { e.preventDefault(); pan(-10, 0); }
      else if (k === 'ArrowRight') { e.preventDefault(); pan(10, 0); }
      else if (k === 'ArrowUp') { e.preventDefault(); pan(0, 8); }
      else if (k === 'ArrowDown') { e.preventDefault(); pan(0, -8); }
      else if (k === '+' || k === '=') { e.preventDefault(); zoom(-1); }
      else if (k === '-' || k === '_') { e.preventDefault(); zoom(1); }
    };
    S.onWheel = function (e) {
      if (!isFull() || !S.viewer) return;
      e.preventDefault();
      zoom(e.deltaY > 0 ? 1 : -1);
    };
    S.onFs = function () { setFullUi(); };
    el.addEventListener('click', S.onClick);
    el.addEventListener('keydown', S.onKey);
    el.addEventListener('wheel', S.onWheel, { passive: false });
    document.addEventListener('fullscreenchange', S.onFs);
    document.addEventListener('visibilitychange', onVisibility);
  }
  function step(dir) {
    var n = (S.tour.scenes || []).length;
    if (!n) return;
    goTo(S.tour.scenes[(S.index + dir + n) % n].id);
  }

  /* ---------------- public API ---------------- */
  function mount(el, t, opts) {
    if (!el || !t || !(t.scenes || []).length) return null;
    destroy();
    opts = opts || {};
    S = { el: el, tour: t, opts: opts, index: 0, mode: 'loading', booted: false, viewer: null, raf: 0, visible: true, token: Math.random(), eased: false };
    var start = sceneIndex(opts.startScene);
    S.index = start > -1 ? start : 0;
    el.classList.add('vt');
    el.classList.toggle('vt-compact', !!opts.compact);
    el.classList.remove('is-fallback', 'is-live', 'pins-off', 'is-max');
    el.innerHTML = chrome(t, !!opts.compact);
    var lt = q('[data-vt-loading-text]'); if (lt) lt.textContent = 'LOADING SCENE ' + V.pad(S.index + 1);
    if (!V.read(V.keys.hint, false)) { var h = q('[data-vt-hint]'); if (h) h.hidden = false; }
    setReadout();
    bind();
    V.icons();
    if ('IntersectionObserver' in window && opts.lazy !== false) {
      S.io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (!S) return;
          S.visible = en.isIntersecting;
          if (en.isIntersecting) { boot(); startLoop(); } else stopLoop();
        });
      }, { rootMargin: '120px 0px' });
      S.io.observe(el);
    } else boot();
    if ('IntersectionObserver' in window) {
      S.vio = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) { document.body.classList.toggle('viewer-in-view', en.isIntersecting && (en.intersectionRatio === undefined || en.intersectionRatio > 0.2)); });
      }, { threshold: [0, 0.2, 0.5] });
      S.vio.observe(el);
    }
    return window.TourViewer;
  }
  function goTo(id) {
    if (!S) return;
    var i = sceneIndex(id);
    if (i < 0) return;
    var sc = S.tour.scenes[i];
    closeInfo(false);
    if (i === S.index && S.mode !== 'fallback') { setReadout(); return; }
    S.index = i;
    if (S.mode === 'fallback') showStill();
    else if (S.viewer) { try { S.viewer.loadScene(sc.id, sc.pitch || 0, sc.yaw || 0, sc.hfov || VC.defaultHfov || 100); } catch (err) { fallback('library'); } }
    else { var lt = q('[data-vt-loading-text]'); if (lt) lt.textContent = 'LOADING SCENE ' + V.pad(i + 1); }
    setReadout();
    notify();
  }
  function destroy() {
    if (!S) return;
    stopLoop();
    if (S.viewer) { try { S.viewer.destroy(); } catch (err) { /* ignore */ } }
    if (S.io) S.io.disconnect();
    if (S.vio) S.vio.disconnect();
    document.body.classList.remove('viewer-in-view');
    S.el.removeEventListener('click', S.onClick);
    S.el.removeEventListener('keydown', S.onKey);
    S.el.removeEventListener('wheel', S.onWheel);
    document.removeEventListener('fullscreenchange', S.onFs);
    document.removeEventListener('visibilitychange', onVisibility);
    document.body.classList.remove('viewer-max');
    S.el.innerHTML = '';
    S = null;
  }
  function state() { return S ? { mode: S.mode, scene: current() && current().id, index: S.index, tour: S.tour.id } : null; }

  window.TourViewer = { mount: mount, goTo: goTo, destroy: destroy, isSupported: isSupported, state: state, next: function () { if (S) step(1); }, prev: function () { if (S) step(-1); } };
})();
