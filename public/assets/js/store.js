/* ============================================================
   DRISHTI 360 — shared store module (window.View)
   Safe storage (shortlist, draft, bookings, profile, recently
   viewed), pricing and slot helpers, theme, toasts, overlays,
   tabs, and the site chrome (header, full-screen menu, saved
   drawer, big footer, WhatsApp bubble). Loaded on every page
   after config.js and data.js.
   ============================================================ */
(function () {
  'use strict';

  var CFG = window.CONFIG || {};
  var DATA = window.DATA || {};
  var KEYS = CFG.storageKeys || {};
  var listeners = [];

  /* ---------------- helpers ---------------- */
  function esc(value) {
    return String(value === null || value === undefined ? '' : value)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }
  function read(key, fallback) {
    try {
      var raw = window.localStorage.getItem(key);
      if (raw === null || raw === undefined || raw === '') return fallback;
      var parsed = JSON.parse(raw);
      return parsed === null || parsed === undefined ? fallback : parsed;
    } catch (err) { return fallback; }
  }
  function write(key, value) {
    try { window.localStorage.setItem(key, JSON.stringify(value)); return true; } catch (err) { return false; }
  }
  function remove(key) { try { window.localStorage.removeItem(key); } catch (err) { /* private mode */ } }
  function pad(n) { return String(n).padStart(2, '0'); }
  function money(n) {
    var v = Math.round(Number(n) || 0), t;
    try { t = v.toLocaleString(CFG.numberLocale || 'en-IN'); } catch (err) { t = String(v); }
    return (CFG.currency || '৳') + t;
  }
  function ref() {
    var chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789', s = '';
    for (var i = 0; i < 4; i++) s += chars.charAt(Math.floor(Math.random() * chars.length));
    var d = new Date();
    return (CFG.refPrefix || 'VT') + '-' + String(d.getFullYear()).slice(2) + pad(d.getMonth() + 1) + pad(d.getDate()) + '-' + s;
  }
  function waUrl(message) {
    var number = String(CFG.whatsappNumber || '').replace(/\D/g, '');
    return 'https://wa.me/' + number + (message ? '?text=' + encodeURIComponent(message) : '');
  }
  function photo(id, width) {
    if (!id) return '/assets/img/fallback.svg';
    if (/^https?:|^\//.test(id)) return id;
    return 'https://images.unsplash.com/' + id + '?w=' + (width || 900) + '&q=80&auto=format&fit=crop';
  }
  function param(name) {
    try { return new URLSearchParams(window.location.search).get(name); } catch (err) { return null; }
  }
  function icons() {
    if (window.lucide && typeof window.lucide.createIcons === 'function') {
      try { window.lucide.createIcons(); } catch (err) { /* ignore */ }
    }
  }
  function reducedMotion() {
    try { return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches); } catch (err) { return false; }
  }
  var IMG_FALLBACK = 'onerror="this.onerror=null;this.src=\'/assets/img/fallback.svg\'"';

  /* ---------------- data lookups ---------------- */
  function tours() { return Array.isArray(DATA.tours) ? DATA.tours : []; }
  function guides() { return Array.isArray(DATA.guides) ? DATA.guides : []; }
  function find(list, id) { for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i]; return null; }
  function tour(id) { return find(tours(), id); }
  function guide(id) { return find(guides(), id); }
  function scene(t, id) { return t ? find(t.scenes || [], id) : null; }
  function guidesFor(t) { return t ? (t.guideIds || []).map(guide).filter(Boolean) : []; }
  function categoryLabel(id) { var c = find(DATA.categories || [], id); return c ? c.label : id; }
  function sceneCount() { return tours().reduce(function (n, t) { return n + (t.scenes || []).length; }, 0); }
  function price(t) {
    if (!t) return 0;
    if (Number(t.priceFrom) > 0) return Number(t.priceFrom);
    return Number((CFG.fees || {})[t.category]) || 0;
  }
  function duration(min) {
    var m = Number(min) || 0;
    if (m < 120) return m + ' MIN';
    var h = Math.floor(m / 60), r = m % 60;
    return h + ' H' + (r ? ' ' + r + ' MIN' : '');
  }
  function durationWords(min) {
    var m = Number(min) || 0;
    if (m < 120) return m + ' min';
    var h = Math.floor(m / 60), r = m % 60;
    return h + ' h' + (r ? ' ' + r + ' min' : '');
  }
  function guideCities(g) {
    var out = [];
    (g.tours || []).forEach(function (id) { var t = tour(id); if (t && out.indexOf(t.city) === -1) out.push(t.city); });
    return out;
  }

  /* ---------------- slots (demo snapshot) ---------------- */
  var DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  var MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  /** Next date for a weekday slot that is at least CONFIG.booking.leadHours away. */
  function slotDate(slot, now) {
    now = now || new Date();
    var lead = ((CFG.booking || {}).leadHours || 0) * 3600000;
    var target = DAYS.indexOf(slot.day);
    var hm = String(slot.time || '00:00').split(':');
    var d = new Date(now.getFullYear(), now.getMonth(), now.getDate(), Number(hm[0]) || 0, Number(hm[1]) || 0);
    for (var i = 0; i < 15; i++) {
      if (d.getDay() === target && d.getTime() - now.getTime() >= lead) return d;
      d.setDate(d.getDate() + 1);
    }
    return d;
  }
  function slotLabel(slot) {
    if (!slot) return '';
    var d = slotDate(slot);
    return DAYS[d.getDay()] + ' ' + d.getDate() + ' ' + MONTHS[d.getMonth()] + ', ' + slot.time;
  }
  function slotDayLabel(day) {
    var s = (DATA.slots || []).filter(function (x) { return x.day === day; })[0];
    if (!s) return day;
    var d = slotDate(s);
    return d.getDate() + ' ' + MONTHS[d.getMonth()];
  }
  function slotLeft(slot) { return Math.max(0, (Number(slot.capacity) || 0) - (Number(slot.taken) || 0)); }
  function slotById(id) { return find(DATA.slots || [], id); }
  function slotKey(slot) { return slot.day + ' ' + slot.time; }
  function sortedSlots() {
    return (DATA.slots || []).slice().sort(function (a, b) { return slotDate(a) - slotDate(b); });
  }
  /** Earliest demo slot with room for the group that one of the tour's guides (or a chosen guide) works. */
  function nextSlot(t, group, guideId) {
    var gs = guideId ? [guide(guideId)].filter(Boolean) : guidesFor(t);
    var list = sortedSlots();
    for (var i = 0; i < list.length; i++) {
      var s = list[i];
      if (slotLeft(s) < (group || 1)) continue;
      if (gs.some(function (g) { return (g.slots || []).indexOf(slotKey(s)) > -1; })) return s;
    }
    return null;
  }

  /* ---------------- store (window.View) ---------------- */
  function emit(what) { listeners.forEach(function (fn) { try { fn(what); } catch (err) { /* ignore */ } }); }
  function onChange(fn) { if (typeof fn === 'function') listeners.push(fn); }
  window.addEventListener('storage', function (e) {
    var map = {}; map[KEYS.shortlist] = 'shortlist'; map[KEYS.bookings] = 'bookings'; map[KEYS.draft] = 'draft';
    if (map[e.key]) { emit(map[e.key]); renderSaved(); }
  });

  function shortlist() {
    var list = read(KEYS.shortlist, []);
    if (!Array.isArray(list)) return [];
    return list.filter(function (id, i) { return typeof id === 'string' && tour(id) && list.indexOf(id) === i; });
  }
  function toggleShortlist(id) {
    if (!tour(id)) return false;
    var list = shortlist(), i = list.indexOf(id), on = i === -1;
    if (on) list.unshift(id); else list.splice(i, 1);
    write(KEYS.shortlist, list);
    toast(on ? tour(id).name + ' saved to your shortlist' : tour(id).name + ' removed from your shortlist', on ? 'success' : 'info');
    syncSaveButtons(); renderSaved(); emit('shortlist');
    return on;
  }
  function draft() {
    var d = read(KEYS.draft, null);
    if (!d || typeof d !== 'object' || !d.data || typeof d.data !== 'object') return null;
    if (d.data.tour && !tour(d.data.tour)) d.data.tour = '';
    if (d.data.guide && !guide(d.data.guide)) d.data.guide = '';
    if (d.data.slot && !slotById(d.data.slot)) d.data.slot = '';
    return d;
  }
  function saveDraft(data) { write(KEYS.draft, { savedAt: new Date().toISOString(), data: data }); emit('draft'); }
  function clearDraft() { remove(KEYS.draft); emit('draft'); }
  function bookings() {
    var list = read(KEYS.bookings, []);
    if (!Array.isArray(list)) return [];
    return list.filter(function (b) { return b && typeof b.ref === 'string' && tour(b.tour); });
  }
  function addBooking(b) {
    var list = bookings();
    list.unshift(b);
    write(KEYS.bookings, list.slice(0, 20));
    emit('bookings');
  }
  function profile() {
    var p = read(KEYS.profile, {});
    return p && typeof p === 'object' && !Array.isArray(p) ? p : {};
  }
  function saveProfile(p) { write(KEYS.profile, p || {}); emit('profile'); }
  function recent() {
    var list = read(KEYS.recent, []);
    if (!Array.isArray(list)) return [];
    return list.filter(function (id, i) { return typeof id === 'string' && tour(id) && list.indexOf(id) === i; });
  }
  function pushRecent(id) {
    if (!tour(id)) return;
    var list = recent().filter(function (x) { return x !== id; });
    list.unshift(id);
    write(KEYS.recent, list.slice(0, 6));
  }

  /* ---------------- theme ---------------- */
  var THEME_KEY = KEYS.theme || 'vr.theme.v1';
  var THEME_COLORS = { light: '#F1F4F5', dark: '#061318' };
  function currentTheme() { return document.documentElement.classList.contains('dark') ? 'dark' : 'light'; }
  function syncTheme() {
    var dark = currentTheme() === 'dark';
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', dark ? THEME_COLORS.dark : THEME_COLORS.light);
    document.querySelectorAll('[data-theme-toggle]').forEach(function (btn) {
      btn.setAttribute('aria-pressed', dark ? 'true' : 'false');
      btn.setAttribute('aria-label', dark ? 'Switch to light theme' : 'Switch to dark theme');
    });
    document.querySelectorAll('[data-logo]').forEach(function (img) {
      img.setAttribute('src', dark ? '/assets/img/logo-dark.svg' : '/assets/img/logo-light.svg');
    });
  }
  function applyTheme(mode, persist) {
    var root = document.documentElement;
    root.classList.add('theme-fading');
    root.classList.toggle('dark', mode === 'dark');
    if (persist) { try { window.localStorage.setItem(THEME_KEY, mode); } catch (err) { /* ignore */ } }
    syncTheme();
    window.clearTimeout(applyTheme.t);
    applyTheme.t = window.setTimeout(function () { root.classList.remove('theme-fading'); }, 320);
  }
  function initTheme() {
    var saved = null;
    try { saved = window.localStorage.getItem(THEME_KEY); } catch (err) { /* ignore */ }
    var mode = saved === 'dark' || saved === 'light' ? saved :
      (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
    document.documentElement.classList.toggle('dark', mode === 'dark');
    if (!saved && window.matchMedia) {
      var mq = window.matchMedia('(prefers-color-scheme: dark)');
      var fn = function (e) {
        var still = null;
        try { still = window.localStorage.getItem(THEME_KEY); } catch (err) { /* ignore */ }
        if (!still) applyTheme(e.matches ? 'dark' : 'light', false);
      };
      if (mq.addEventListener) mq.addEventListener('change', fn); else if (mq.addListener) mq.addListener(fn);
    }
  }

  /* ---------------- toast ---------------- */
  var toastTimer;
  function toast(message, kind) {
    var el = document.getElementById('toast');
    if (!el) return;
    var icon = kind === 'error' ? 'triangle-alert' : (kind === 'info' ? 'info' : 'circle-check');
    el.innerHTML = '<span class="toast-mark" aria-hidden="true"></span><i data-lucide="' + icon + '" class="h-4 w-4 shrink-0" aria-hidden="true"></i><span>' + esc(message) + '</span>';
    el.className = 'toast' + (kind === 'error' ? ' is-error' : '');
    void el.offsetWidth;
    el.classList.add('is-on');
    icons();
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () { el.classList.remove('is-on'); }, 3600);
  }

  /* ---------------- overlays (menu, drawer, info card) ---------------- */
  var stack = [];
  function focusables(container) {
    return Array.prototype.slice.call(container.querySelectorAll(
      'a[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
    )).filter(function (el) { return !el.closest('[hidden]'); });
  }
  function openOverlay(id, trigger) {
    var panel = document.getElementById(id);
    if (!panel) return;
    for (var i = 0; i < stack.length; i++) if (stack[i].id === id) return;
    stack.push({ id: id, panel: panel, trigger: trigger || document.activeElement });
    panel.hidden = false;
    panel.setAttribute('aria-hidden', 'false');
    document.body.classList.add('is-locked');
    document.querySelectorAll('[data-open="' + id + '"],[data-open-drawer="' + id + '"]').forEach(function (b) { b.setAttribute('aria-expanded', 'true'); });
    window.requestAnimationFrame(function () {
      panel.classList.add('is-open');
      var target = panel.querySelector('[data-autofocus]') || focusables(panel)[0] || panel;
      try { target.focus({ preventScroll: true }); } catch (err) { target.focus(); }
    });
  }
  function closeOverlay(id) {
    if (!stack.length) return;
    var index = stack.length - 1;
    if (id) {
      index = -1;
      for (var i = stack.length - 1; i >= 0; i--) if (stack[i].id === id) { index = i; break; }
      if (index < 0) return;
    }
    var entry = stack.splice(index, 1)[0];
    entry.panel.classList.remove('is-open');
    entry.panel.setAttribute('aria-hidden', 'true');
    document.querySelectorAll('[data-open="' + entry.id + '"],[data-open-drawer="' + entry.id + '"]').forEach(function (b) { b.setAttribute('aria-expanded', 'false'); });
    window.setTimeout(function () { if (!entry.panel.classList.contains('is-open')) entry.panel.hidden = true; }, 320);
    if (!stack.length) document.body.classList.remove('is-locked');
    var t = entry.trigger;
    if (t && typeof t.focus === 'function' && document.contains(t)) {
      try { t.focus({ preventScroll: true }); } catch (err) { t.focus(); }
    }
  }
  function hasOverlay() { return stack.length > 0; }

  document.addEventListener('keydown', function (e) {
    if (!stack.length) return;
    var top = stack[stack.length - 1];
    if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); closeOverlay(); return; }
    if (e.key !== 'Tab') return;
    var list = focusables(top.panel);
    if (!list.length) { e.preventDefault(); return; }
    var first = list[0], last = list[list.length - 1];
    if (e.shiftKey && (document.activeElement === first || !top.panel.contains(document.activeElement))) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && (document.activeElement === last || !top.panel.contains(document.activeElement))) { e.preventDefault(); first.focus(); }
  }, true);

  /* ---------------- tabs: [data-tabs] > [role=tab][aria-controls] ---------------- */
  function selectTab(tab, focus) {
    var group = tab.closest('[data-tabs]');
    if (!group) return;
    group.querySelectorAll('[role="tab"]').forEach(function (t) {
      var on = t === tab;
      t.setAttribute('aria-selected', on ? 'true' : 'false');
      t.setAttribute('tabindex', on ? '0' : '-1');
      var panel = document.getElementById(t.getAttribute('aria-controls'));
      if (panel) panel.hidden = !on;
    });
    if (focus) tab.focus();
    if (group.hasAttribute('data-tabs-hash') && window.history && window.history.replaceState) {
      try { window.history.replaceState(null, '', '#' + tab.getAttribute('aria-controls')); } catch (err) { /* ignore */ }
    }
  }
  function initTabs() {
    document.querySelectorAll('[data-tabs]').forEach(function (group) {
      var tabs = Array.prototype.slice.call(group.querySelectorAll('[role="tab"]'));
      if (!tabs.length) return;
      var start = tabs[0];
      if (group.hasAttribute('data-tabs-hash')) {
        var h = (window.location.hash || '').replace('#', '');
        tabs.forEach(function (t) { if (t.getAttribute('aria-controls') === h) start = t; });
      }
      selectTab(start, false);
      group.addEventListener('keydown', function (e) {
        var i = tabs.indexOf(document.activeElement);
        if (i < 0) return;
        var n = null;
        if (e.key === 'ArrowRight' || e.key === 'ArrowDown') n = tabs[(i + 1) % tabs.length];
        else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') n = tabs[(i - 1 + tabs.length) % tabs.length];
        else if (e.key === 'Home') n = tabs[0];
        else if (e.key === 'End') n = tabs[tabs.length - 1];
        if (n) { e.preventDefault(); selectTab(n, true); }
      });
    });
    window.addEventListener('hashchange', function () {
      var h = (window.location.hash || '').replace('#', '');
      var t = document.querySelector('[data-tabs-hash] [role="tab"][aria-controls="' + h + '"]');
      if (t) selectTab(t, false);
    });
  }

  /* ---------------- delegated clicks ---------------- */
  document.addEventListener('click', function (e) {
    var t = e.target;
    if (!t || !t.closest) return;
    var opener = t.closest('[data-open],[data-open-drawer]');
    if (opener) { e.preventDefault(); openOverlay(opener.getAttribute('data-open') || opener.getAttribute('data-open-drawer'), opener); return; }
    var closer = t.closest('[data-close]');
    if (closer) {
      var href = closer.getAttribute('href');
      if (closer.tagName === 'A' && href && href.charAt(0) !== '#') { closeOverlay(closer.getAttribute('data-close') || undefined); return; }
      if (closer.tagName === 'A' && href && href.length > 1) { closeOverlay(closer.getAttribute('data-close') || undefined); return; }
      e.preventDefault(); closeOverlay(closer.getAttribute('data-close') || undefined); return;
    }
    var tab = t.closest('[data-tabs] [role="tab"]');
    if (tab) { e.preventDefault(); selectTab(tab, false); return; }
    var toggler = t.closest('[data-theme-toggle]');
    if (toggler) { e.preventDefault(); applyTheme(currentTheme() === 'dark' ? 'light' : 'dark', true); return; }
    var saver = t.closest('[data-save]');
    if (saver) { e.preventDefault(); toggleShortlist(saver.getAttribute('data-save')); return; }
    var copier = t.closest('[data-copy]');
    if (copier) {
      e.preventDefault();
      copyText(copier.getAttribute('data-copy'));
      return;
    }
    var top = t.closest('[data-top]');
    if (top) { e.preventDefault(); window.scrollTo({ top: 0, behavior: reducedMotion() ? 'auto' : 'smooth' }); var m = document.getElementById('main'); if (m) { m.setAttribute('tabindex', '-1'); try { m.focus({ preventScroll: true }); } catch (err) { /* ignore */ } } }
  });
  function copyText(text) {
    var done = function () { toast('Copied: ' + text, 'success'); };
    var fail = function () { toast('Copy failed — select the text and copy it manually', 'error'); };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(done, fail);
    else fail();
  }

  /* ---------------- chrome ---------------- */
  var NAV = [
    { key: 'tours', label: 'Tours', href: '/#tours' },
    { key: 'guides', label: 'Guides', href: '/guides' },
    { key: 'how', label: 'How it works', href: '/#how' },
    { key: 'pricing', label: 'Pricing', href: '/#pricing' },
    { key: 'about', label: 'About', href: '/#about' }
  ];
  function logo(dark) {
    return '<img ' + (dark ? '' : 'data-logo ') + 'src="/assets/img/logo-' + (dark ? 'dark' : 'light') + '.svg" alt="' + esc(CFG.brandName) + '" width="172" height="36" class="brand-logo" onerror="this.onerror=null;this.src=\'/assets/img/favicon.svg\'">';
  }
  function themeButton(extra) {
    return '<button type="button" class="icon-btn theme-btn ' + (extra || '') + '" data-theme-toggle aria-pressed="false" aria-label="Switch theme">' +
      '<span class="theme-ico theme-ico-moon" aria-hidden="true"><i data-lucide="moon" class="h-[18px] w-[18px]"></i></span>' +
      '<span class="theme-ico theme-ico-sun" aria-hidden="true"><i data-lucide="sun" class="h-[18px] w-[18px]"></i></span></button>';
  }
  function renderHeader(page) {
    var host = document.getElementById('site-header');
    if (!host) return;
    var active = page === 'guides' || page === 'guide' ? 'guides' : (page === 'tour' ? 'tours' : '');
    host.innerHTML =
      '<a href="#main" class="skip-link">Skip to content</a>' +
      '<header class="site-header" data-header>' +
        '<div class="wrap flex h-[72px] items-center justify-between gap-3">' +
          '<a href="/" class="brand-link" aria-label="' + esc(CFG.brandName) + ' — home">' + logo(false) + '</a>' +
          '<nav class="hidden items-center gap-1 lg:flex" aria-label="Main">' +
            NAV.map(function (n) {
              var on = n.key === active;
              return '<a href="' + n.href + '" class="nav-link' + (on ? ' is-active' : '') + '"' + (on ? ' aria-current="page"' : '') + '>' + esc(n.label) + '</a>';
            }).join('') +
          '</nav>' +
          '<div class="flex items-center gap-2">' +
            themeButton('') +
            '<button type="button" class="icon-btn saved-btn" data-open-drawer="saved-drawer" aria-controls="saved-drawer" aria-expanded="false" aria-label="Saved tours"><i data-lucide="bookmark" class="h-[18px] w-[18px]" aria-hidden="true"></i><span class="saved-count" data-saved-count hidden>0</span></button>' +
            '<a href="/guides" class="btn btn-ghost btn-sm hidden md:inline-flex' + (active === 'guides' ? ' is-current' : '') + '">Guides</a>' +
            '<a href="/book" class="btn btn-coral btn-sm hidden sm:inline-flex">Book a guided tour</a>' +
            '<button type="button" class="icon-btn lg:hidden" data-open="mobile-menu" aria-controls="mobile-menu" aria-expanded="false" aria-label="Open menu"><i data-lucide="menu" class="h-5 w-5" aria-hidden="true"></i></button>' +
          '</div>' +
        '</div>' +
      '</header>' +
      renderMenu() + renderSavedShell();
  }
  function renderMenu() {
    var links = NAV.concat([{ key: 'book', label: 'Book a guided tour', href: '/book' }, { key: 'policy', label: 'Policies', href: '/policy' }]);
    return '<div class="overlay overlay-menu" id="mobile-menu" hidden aria-hidden="true" role="dialog" aria-modal="true" aria-label="Site menu">' +
      '<div class="menu-panel">' +
        '<div class="wrap flex h-[72px] items-center justify-between">' + logo(true) +
          '<button type="button" class="icon-btn icon-btn-glass" data-close="mobile-menu" data-autofocus aria-label="Close menu"><i data-lucide="x" class="h-5 w-5" aria-hidden="true"></i></button></div>' +
        '<nav class="wrap menu-links" aria-label="Mobile">' +
          links.map(function (n, i) {
            return '<a href="' + n.href + '" class="menu-link" data-close="mobile-menu"><span class="menu-num">' + pad(i + 1) + '</span><span class="flex-1">' + esc(n.label) + '</span><i data-lucide="arrow-up-right" class="h-5 w-5" aria-hidden="true"></i></a>';
          }).join('') +
        '</nav>' +
        '<div class="wrap menu-foot">' +
          '<div class="menu-theme"><span><b>Appearance</b><small>Light or dark</small></span>' + themeButton('icon-btn-glass') + '</div>' +
          '<a href="' + esc(waUrl(CFG.whatsappHello)) + '" target="_blank" rel="noopener" class="btn btn-wa w-full justify-center"><i data-lucide="message-circle" class="h-4 w-4" aria-hidden="true"></i>Ask on WhatsApp</a>' +
          '<p class="mono-note mono-on-dark">' + esc((CFG.studio || {}).hours || '') + '</p>' +
        '</div>' +
      '</div></div>';
  }
  function renderSavedShell() {
    return '<div class="overlay overlay-drawer" id="saved-drawer" hidden aria-hidden="true" role="dialog" aria-modal="true" aria-labelledby="saved-title">' +
      '<div class="overlay-scrim" data-close="saved-drawer"></div>' +
      '<div class="drawer">' +
        '<div class="flex items-center justify-between gap-3"><div><p class="index-mark">Shortlist</p><h2 id="saved-title" class="drawer-title">Saved tours</h2></div>' +
        '<button type="button" class="icon-btn" data-close="saved-drawer" data-autofocus aria-label="Close saved tours"><i data-lucide="x" class="h-5 w-5" aria-hidden="true"></i></button></div>' +
        '<div class="saved-list" id="saved-list"></div>' +
        '<div class="mt-auto grid gap-2 pt-6"><a href="/#tours" class="btn btn-ghost w-full justify-center" data-close="saved-drawer">Browse all tours</a><a href="/book" class="btn btn-coral w-full justify-center" data-close="saved-drawer">Book a guided tour</a></div>' +
      '</div></div>';
  }
  function renderSaved() {
    var list = shortlist();
    document.querySelectorAll('[data-saved-count]').forEach(function (el) { el.textContent = String(list.length); el.hidden = !list.length; });
    var host = document.getElementById('saved-list');
    if (!host) return;
    host.innerHTML = list.length ? list.map(function (id) {
      var t = tour(id);
      return '<div class="saved-item"><a href="/tour?id=' + encodeURIComponent(t.id) + '" class="saved-link" data-close="saved-drawer">' +
        '<img src="' + esc(photo(t.poster, 240)) + '" alt="" width="96" height="60" loading="lazy" ' + IMG_FALLBACK + '>' +
        '<span><b>' + esc(t.name) + '</b><small class="mono">' + esc(duration(t.durationMin)) + ' · ' + (t.scenes || []).length + ' SCENES · ' + esc(money(price(t))) + '</small></span></a>' +
        '<button type="button" class="icon-btn icon-btn-sm" data-save="' + esc(t.id) + '" aria-label="Remove ' + esc(t.name) + ' from saved"><i data-lucide="x" class="h-4 w-4" aria-hidden="true"></i></button></div>';
    }).join('') : '<div class="empty-mini"><i data-lucide="bookmark" class="h-5 w-5" aria-hidden="true"></i><p><b>No saved tours yet.</b><br>Tap the bookmark on any tour to keep it here.</p></div>';
    icons();
  }
  function syncSaveButtons() {
    var list = shortlist();
    document.querySelectorAll('[data-save]').forEach(function (b) {
      var on = list.indexOf(b.getAttribute('data-save')) > -1;
      if (b.closest('#saved-list')) return;
      b.classList.toggle('is-on', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
      var t = tour(b.getAttribute('data-save'));
      if (t) b.setAttribute('aria-label', (on ? 'Remove ' : 'Save ') + t.name + (on ? ' from your shortlist' : ' to your shortlist'));
      var lbl = b.querySelector('[data-save-label]');
      if (lbl) lbl.textContent = on ? 'Saved' : 'Save';
    });
  }

  function social(href, icon, label) {
    return '<a href="' + esc(href || '#') + '" class="social-btn" aria-label="' + esc(label) + '" target="_blank" rel="noopener">' + icon + '</a>';
  }
  var SVG = {
    facebook: '<i data-lucide="facebook" class="h-4 w-4" aria-hidden="true"></i>',
    instagram: '<i data-lucide="instagram" class="h-4 w-4" aria-hidden="true"></i>',
    youtube: '<i data-lucide="youtube" class="h-4 w-4" aria-hidden="true"></i>',
    tiktok: '<svg viewBox="0 0 24 24" class="h-4 w-4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 3v11a4 4 0 1 1-4-4"/><path d="M14 3c.4 2.6 2.2 4.4 5 4.6"/></svg>',
    whatsapp: '<i data-lucide="message-circle" class="h-4 w-4" aria-hidden="true"></i>'
  };
  function renderFooter() {
    var host = document.getElementById('site-footer');
    if (!host) return;
    var s = CFG.social || {}, st = CFG.studio || {};
    var cats = DATA.categories || [];
    host.innerHTML =
      '<footer class="site-footer">' +
        '<div class="wrap">' +
          '<div class="footer-cta">' +
            '<div class="min-w-0"><p class="index-mark index-on-dark">Before you go</p><p class="footer-cta-title">Preview the tour before you book it.</p><p class="footer-cta-note">360° previews are recorded panoramas, not live cameras.</p></div>' +
            '<div class="flex flex-wrap gap-3"><a href="/tour?id=lalbagh" class="btn btn-light"><i data-lucide="scan-eye" class="h-4 w-4" aria-hidden="true"></i>Play a 360° tour</a><a href="/book" class="btn btn-coral">Book a guided tour<i data-lucide="arrow-right" class="h-4 w-4" aria-hidden="true"></i></a></div>' +
          '</div>' +
          '<div class="footer-grid">' +
            '<div class="footer-brand"><a href="/" class="inline-flex" aria-label="' + esc(CFG.brandName) + ' — home">' + logo(true) + '</a>' +
              '<p class="footer-blurb">A small Dhaka studio that records 360° tours of heritage sites, museums, hotels and campuses, then books real guided visits with local guides.</p>' +
              '<div class="mt-5 flex flex-wrap gap-2">' + social(s.facebook, SVG.facebook, 'Facebook') + social(s.instagram, SVG.instagram, 'Instagram') + social(s.youtube, SVG.youtube, 'YouTube') + social(s.tiktok, SVG.tiktok, 'TikTok') + social(waUrl(CFG.whatsappHello), SVG.whatsapp, 'WhatsApp') + '</div></div>' +
            '<div><h2 class="footer-head">Tours</h2><ul class="footer-list">' +
              cats.map(function (c) { return '<li><a href="/?category=' + encodeURIComponent(c.id) + '#tours">' + esc(c.label) + '</a></li>'; }).join('') +
              (DATA.cities || []).map(function (c) { return '<li><a href="/?city=' + encodeURIComponent(c) + '#tours">' + esc(c) + '</a></li>'; }).join('') +
            '</ul></div>' +
            '<div><h2 class="footer-head">Guides</h2><ul class="footer-list">' +
              '<li><a href="/guides">All guides</a></li><li><a href="/guides?lang=Bangla">Bangla guides</a></li><li><a href="/guides?lang=English">English guides</a></li><li><a href="/#pricing">Private tours</a></li>' +
            '</ul></div>' +
            '<div><h2 class="footer-head">Help</h2><ul class="footer-list">' +
              '<li><a href="/#how">How a 360° tour works</a></li><li><a href="/#how">What is included</a></li><li><a href="/#pricing">Group sizes</a></li><li><a href="/policy#refunds">Cancellation</a></li><li><a href="/policy#entry">Entry fees</a></li><li><a href="/#faq">FAQ</a></li>' +
            '</ul></div>' +
            '<div class="footer-contact"><h2 class="footer-head">Contact</h2>' +
              '<p class="footer-line"><i data-lucide="message-circle" class="h-4 w-4" aria-hidden="true"></i><a href="' + esc(waUrl(CFG.whatsappHello)) + '" target="_blank" rel="noopener">WhatsApp · click to chat</a></p>' +
              '<p class="footer-line"><i data-lucide="mail" class="h-4 w-4" aria-hidden="true"></i><a href="mailto:' + esc(st.email) + '">' + esc(st.email) + '</a></p>' +
              '<p class="footer-line"><i data-lucide="map-pin" class="h-4 w-4" aria-hidden="true"></i><span>' + esc(st.address) + '</span></p>' +
              '<p class="footer-line"><i data-lucide="clock" class="h-4 w-4" aria-hidden="true"></i><span>' + esc(st.hours) + '</span></p>' +
              '<a class="footer-directions" href="' + esc(st.mapUrl) + '" target="_blank" rel="noopener"><i data-lucide="navigation" class="h-4 w-4" aria-hidden="true"></i>Get directions</a>' +
            '</div>' +
          '</div>' +
          '<div class="footer-bottom">' +
            '<div><p>© ' + new Date().getFullYear() + ' ' + esc(CFG.brandName) + '. Prices are indicative; availability shown is a demo snapshot.</p>' +
            '<p class="footer-demo">This is a demo theme. It is not affiliated with any venue, museum, hotel, university or authority shown.</p></div>' +
            '<div class="flex flex-wrap items-center gap-x-4 gap-y-2"><a href="/policy#privacy">Privacy</a><a href="/policy#terms">Terms</a><a href="/policy#booking">Booking</a><a href="/policy#refunds">Refunds</a>' +
            '<button type="button" class="to-top" data-top aria-label="Back to top"><i data-lucide="arrow-up" class="h-4 w-4" aria-hidden="true"></i><span>Top</span></button></div>' +
          '</div>' +
        '</div>' +
      '</footer>' +
      '<div class="wa-wrap" data-wa-wrap><span class="wa-tip" id="wa-tip" role="tooltip">Need a private group tour? Ask us</span>' +
      '<a href="' + esc(waUrl(CFG.whatsappHello)) + '" target="_blank" rel="noopener" class="wa-bubble" aria-label="Chat with ' + esc(CFG.brandName) + ' on WhatsApp" aria-describedby="wa-tip">' +
        '<svg viewBox="0 0 24 24" class="h-7 w-7" aria-hidden="true"><path fill="currentColor" d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.2-.4.7-1.4.1-.2 0-.3 0-.5l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.1.6a2.7 2.7 0 0 0 1.8-1.2 2.2 2.2 0 0 0 .1-1.3c0-.1-.2-.2-.4-.3Z"/></svg></a></div>' +
      '<div id="toast" class="toast" role="status" aria-live="polite"></div>';
  }
  function initTip() {
    var seen = read(KEYS.tip, false);
    if (seen) return;
    window.setTimeout(function () {
      var tip = document.getElementById('wa-tip');
      if (!tip) return;
      tip.classList.add('is-on');
      write(KEYS.tip, true);
      window.setTimeout(function () { tip.classList.remove('is-on'); }, 4200);
    }, 4000);
  }

  /* ---------------- header state, reveal, counters ---------------- */
  function initScroll() {
    var header = document.querySelector('[data-header]');
    if (!header) return;
    var on = function () { header.classList.toggle('is-scrolled', window.scrollY > 8); };
    window.addEventListener('scroll', on, { passive: true });
    on();
  }
  function reveal(root) {
    var els = (root || document).querySelectorAll('[data-reveal]:not(.is-in)');
    if (!els.length) return;
    if (!('IntersectionObserver' in window) || reducedMotion()) { els.forEach(function (el) { el.classList.add('is-in'); }); return; }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); } });
    }, { rootMargin: '0px 0px -6% 0px', threshold: 0.06 });
    els.forEach(function (el) { io.observe(el); });
  }
  function countUp(el, to) {
    if (reducedMotion() || !window.requestAnimationFrame) { el.textContent = String(to); return; }
    var start = null, dur = 900;
    function step(ts) {
      if (start === null) start = ts;
      var p = Math.min(1, (ts - start) / dur);
      el.textContent = String(Math.round(to * (1 - Math.pow(1 - p, 3))));
      if (p < 1) window.requestAnimationFrame(step);
    }
    window.requestAnimationFrame(step);
  }
  function initCounters() {
    var values = { tours: tours().length, scenes: sceneCount(), guides: guides().length, maxGroup: (CFG.booking || {}).maxGroup || 12 };
    var els = document.querySelectorAll('[data-count]');
    if (!els.length) return;
    var run = function (el) { var v = values[el.getAttribute('data-count')]; if (v !== undefined) countUp(el, v); };
    if (!('IntersectionObserver' in window)) { els.forEach(run); return; }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { run(en.target); io.unobserve(en.target); } });
    }, { threshold: 0.4 });
    els.forEach(function (el) { el.textContent = '0'; io.observe(el); });
  }

  /* ---------------- shared card renderers ---------------- */
  function tourCard(t, variant) {
    var g = (t.gallery || []).slice(0, 3);
    var saved = shortlist().indexOf(t.id) > -1;
    return '<article class="tour-card tour-card-' + (variant || 'narrow') + '" data-tour="' + esc(t.id) + '">' +
      '<div class="tour-media">' +
        '<img src="' + esc(photo(t.poster, variant === 'wide' ? 1400 : 900)) + '" alt="' + esc(t.posterAlt) + '" width="1600" height="1000" loading="lazy" class="fade-img" ' + IMG_FALLBACK + '>' +
        '<span class="tour-frame" aria-hidden="true"></span>' +
        '<span class="tour-duration mono">' + esc(duration(t.durationMin)) + '</span>' +
        '<span class="tour-scenes mono"><i data-lucide="scan-eye" class="h-3.5 w-3.5" aria-hidden="true"></i>' + (t.scenes || []).length + ' SCENES</span>' +
        '<div class="tour-thumbs" aria-hidden="true">' + g.map(function (p) { return '<img src="' + esc(photo(p.id, 240)) + '" alt="" width="120" height="80" loading="lazy" ' + IMG_FALLBACK + '>'; }).join('') + '</div>' +
      '</div>' +
      '<div class="tour-body">' +
        '<div class="tour-meta"><span class="chip chip-xs">' + esc(categoryLabel(t.category)) + '</span><span class="tour-city"><i data-lucide="map-pin" class="h-3.5 w-3.5" aria-hidden="true"></i>' + esc(t.city) + '</span></div>' +
        '<h3 class="tour-title"><a href="/tour?id=' + encodeURIComponent(t.id) + '" class="stretched">' + esc(t.name) + '</a></h3>' +
        '<p class="tour-sub">' + esc(t.subtitle) + '</p>' +
        (variant === 'wide' ? '<p class="tour-summary">' + esc(t.summary) + '</p>' : '') +
        '<div class="tour-foot"><span class="tour-price"><small>from</small><b class="mono">' + esc(money(price(t))) + '</b><small>/ person</small></span>' +
          '<span class="tour-open">Open tour<i data-lucide="arrow-up-right" class="h-4 w-4" aria-hidden="true"></i></span></div>' +
      '</div>' +
      '<button type="button" class="save-btn' + (saved ? ' is-on' : '') + '" data-save="' + esc(t.id) + '" aria-pressed="' + (saved ? 'true' : 'false') + '" aria-label="' + (saved ? 'Remove ' : 'Save ') + esc(t.name) + (saved ? ' from your shortlist' : ' to your shortlist') + '"><i data-lucide="bookmark" class="h-4 w-4" aria-hidden="true"></i></button>' +
    '</article>';
  }
  function guideCard(g) {
    var s = nextSlot(null, 1, g.id);
    return '<article class="guide-card" data-guide="' + esc(g.id) + '">' +
      '<div class="guide-top"><span class="avatar" aria-hidden="true">' + esc(g.initials) + '</span>' +
        '<div class="min-w-0"><h3 class="guide-name"><a href="/guide?id=' + encodeURIComponent(g.id) + '" class="stretched">' + esc(g.name) + '</a></h3>' +
        '<p class="guide-langs">' + g.languages.map(esc).join(' · ') + '</p></div></div>' +
      '<div class="guide-tags">' + g.specialties.map(function (x) { return '<span class="chip chip-xs">' + esc(x) + '</span>'; }).join('') + '</div>' +
      '<dl class="guide-stats"><div><dt>Years</dt><dd class="mono">' + esc(g.years) + '</dd></div><div><dt>Rating <span class="sample">sample</span></dt><dd class="mono">' + esc(g.rating.toFixed(1)) + '</dd></div><div><dt>Tours</dt><dd class="mono">' + (g.tours || []).length + '</dd></div></dl>' +
      '<p class="guide-tours"><span>Leads</span> ' + (g.tours || []).map(function (id) { var t = tour(id); return t ? esc(t.name) : ''; }).filter(Boolean).join(' · ') + '</p>' +
      '<p class="guide-next"><i data-lucide="calendar-clock" class="h-4 w-4" aria-hidden="true"></i><span>' + (s ? 'Next demo slot · <b class="mono">' + esc(slotLabel(s)) + '</b>' : 'No demo slot this week — ask on WhatsApp') + '</span></p>' +
      '<span class="guide-link">View profile<i data-lucide="arrow-up-right" class="h-4 w-4" aria-hidden="true"></i></span>' +
    '</article>';
  }

  /* ---------------- public API ---------------- */
  window.View = {
    cfg: CFG, data: DATA, keys: KEYS,
    esc: esc, read: read, write: write, remove: remove, pad: pad, money: money, ref: ref, waUrl: waUrl, photo: photo,
    param: param, icons: icons, reducedMotion: reducedMotion, imgFallback: IMG_FALLBACK,
    tours: tours, tour: tour, guides: guides, guide: guide, scene: scene, guidesFor: guidesFor, guideCities: guideCities,
    categoryLabel: categoryLabel, sceneCount: sceneCount, price: price, duration: duration, durationWords: durationWords,
    slotDate: slotDate, slotLabel: slotLabel, slotDayLabel: slotDayLabel, slotLeft: slotLeft, slotById: slotById, slotKey: slotKey, nextSlot: nextSlot,
    shortlist: shortlist, toggleShortlist: toggleShortlist, draft: draft, saveDraft: saveDraft, clearDraft: clearDraft,
    bookings: bookings, addBooking: addBooking, profile: profile, saveProfile: saveProfile, recent: recent, pushRecent: pushRecent,
    toast: toast, onChange: onChange, openOverlay: openOverlay, closeOverlay: closeOverlay, hasOverlay: hasOverlay,
    reveal: reveal, applyTheme: applyTheme, tourCard: tourCard, guideCard: guideCard, syncSaveButtons: syncSaveButtons, copyText: copyText
  };

  /* ---------------- boot ---------------- */
  initTheme();
  var page = (document.body && document.body.getAttribute('data-page')) || '';
  renderHeader(page);
  renderFooter();
  syncTheme();
  renderSaved();
  initScroll();
  initTabs();
  initTip();
  initCounters();
  document.querySelectorAll('[data-cfg]').forEach(function (el) {
    var path = el.getAttribute('data-cfg').split('.'), v = CFG;
    for (var i = 0; i < path.length && v !== undefined && v !== null; i++) v = v[path[i]];
    if (v !== undefined && v !== null && typeof v !== 'object') el.textContent = String(v);
  });
  document.querySelectorAll('[data-fee]').forEach(function (el) { el.textContent = money((CFG.fees || {})[el.getAttribute('data-fee')]); });
  document.querySelectorAll('[data-wa]').forEach(function (a) { a.setAttribute('href', waUrl(a.getAttribute('data-wa') || CFG.whatsappHello)); });
  reveal();
  icons();
})();
