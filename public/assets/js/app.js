/* ============================================================
   DRISHTI 360 — landing page
   Tour catalogue (search, city, type, sort, query chips, count,
   empty state, show more, asymmetric rows), teaser viewer, scene
   strip, guides strip, pricing figures, reviews slider, FAQ and
   the hero parallax.
   ============================================================ */
(function () {
  'use strict';
  var V = window.View;
  if (!V) return;
  var D = V.data, C = V.cfg, esc = V.esc;
  var $ = function (id) { return document.getElementById(id); };
  var PAGE = 6;

  /* ---------------- catalogue ---------------- */
  var st = { q: '', city: '', category: '', sort: 'featured', shown: PAGE };
  var cities = D.cities || [], cats = (D.categories || []).map(function (c) { return c.id; });

  function readQuery() {
    var city = V.param('city'), cat = V.param('category'), q = V.param('q');
    if (city && cities.indexOf(city) > -1) st.city = city;
    if (cat && cats.indexOf(cat) > -1) st.category = cat;
    if (q) st.q = String(q).slice(0, 60);
  }
  function norm(s) { return String(s || '').toLowerCase(); }
  function filtered() {
    var q = norm(st.q).trim();
    var list = V.tours().filter(function (t) {
      if (st.city && t.city !== st.city) return false;
      if (st.category && t.category !== st.category) return false;
      if (q) {
        var hay = norm([t.name, t.subtitle, t.city, t.area, V.categoryLabel(t.category), t.summary, (t.highlights || []).join(' ')].join(' '));
        return q.split(/\s+/).every(function (w) { return hay.indexOf(w) > -1; });
      }
      return true;
    });
    var idx = function (t) { return V.tours().indexOf(t); };
    list.sort(function (a, b) {
      if (st.sort === 'price-asc') return V.price(a) - V.price(b) || idx(a) - idx(b);
      if (st.sort === 'price-desc') return V.price(b) - V.price(a) || idx(a) - idx(b);
      if (st.sort === 'duration') return a.durationMin - b.durationMin || idx(a) - idx(b);
      if (st.sort === 'scenes') return (b.scenes || []).length - (a.scenes || []).length || idx(a) - idx(b);
      return idx(a) - idx(b);
    });
    return list;
  }
  function renderTours() {
    var host = $('tour-rows');
    if (!host) return;
    var list = filtered();
    var visible = list.slice(0, st.shown);
    var rows = [];
    for (var i = 0; i < visible.length; i += 3) rows.push(visible.slice(i, i + 3));
    host.innerHTML = rows.map(function (row, r) {
      var flip = r % 2 === 1;
      return '<div class="tour-row' + (flip ? ' is-flip' : '') + (row.length === 1 ? ' is-single' : '') + (row.length === 2 ? ' is-pair' : '') + '" data-reveal>' +
        row.map(function (t, i) { return V.tourCard(t, i === 0 ? 'wide' : 'narrow'); }).join('') + '</div>';
    }).join('');
    var n = list.length;
    $('tour-count').textContent = n + (n === 1 ? ' tour' : ' tours') + (n !== V.tours().length ? ' of ' + V.tours().length : '');
    $('tour-empty').hidden = n > 0;
    var more = $('tour-more');
    more.hidden = n <= st.shown;
    $('tour-more-text').textContent = 'Show ' + Math.min(PAGE, n - st.shown) + ' more';
    var active = !!(st.q || st.city || st.category || st.sort !== 'featured');
    $('tour-reset').hidden = !active;
    var chips = [];
    if (st.q) chips.push({ k: 'q', label: '“' + st.q + '”' });
    if (st.city) chips.push({ k: 'city', label: st.city });
    if (st.category) chips.push({ k: 'category', label: V.categoryLabel(st.category) });
    $('tour-chips').innerHTML = chips.map(function (c) {
      return '<button type="button" class="chip chip-remove" data-unset="' + c.k + '" aria-label="Remove filter ' + esc(c.label) + '">' + esc(c.label) + '<i data-lucide="x" class="h-3.5 w-3.5" aria-hidden="true"></i></button>';
    }).join('');
    V.reveal(host);
    V.icons();
  }
  function syncControls() {
    $('q-tour').value = st.q; $('f-city').value = st.city; $('f-category').value = st.category; $('f-sort').value = st.sort;
  }
  function reset() { st.q = ''; st.city = ''; st.category = ''; st.sort = 'featured'; st.shown = PAGE; syncControls(); renderTours(); }
  function initCatalogue() {
    if (!$('tour-rows')) return;
    readQuery(); syncControls(); renderTours();
    var t0;
    $('q-tour').addEventListener('input', function (e) { clearTimeout(t0); var v = e.target.value; t0 = setTimeout(function () { st.q = v.trim().slice(0, 60); st.shown = PAGE; renderTours(); }, 180); });
    $('tour-filters').addEventListener('submit', function (e) { e.preventDefault(); st.q = $('q-tour').value.trim().slice(0, 60); st.shown = PAGE; renderTours(); });
    $('f-city').addEventListener('change', function (e) { st.city = e.target.value; st.shown = PAGE; renderTours(); });
    $('f-category').addEventListener('change', function (e) { st.category = e.target.value; st.shown = PAGE; renderTours(); });
    $('f-sort').addEventListener('change', function (e) { st.sort = e.target.value; renderTours(); });
    $('tour-reset').addEventListener('click', reset);
    $('tour-empty-reset').addEventListener('click', reset);
    $('tour-more').addEventListener('click', function () { st.shown += PAGE; renderTours(); });
    $('tour-chips').addEventListener('click', function (e) {
      var b = e.target.closest && e.target.closest('[data-unset]');
      if (!b) return;
      st[b.getAttribute('data-unset')] = ''; st.shown = PAGE; syncControls(); renderTours();
      $('q-tour').focus();
    });
  }

  /* ---------------- teaser viewer ---------------- */
  function initTeaser() {
    var el = $('teaser-viewer');
    if (!el || !window.TourViewer) return;
    var t = V.tour(D.teaserTour) || V.tours()[0];
    if (!t) return;
    window.TourViewer.mount(el, t, {
      compact: true,
      onModeChange: function (mode) { var b = $('teaser-badge'); if (b) b.hidden = mode !== 'fallback'; }
    });
  }

  /* ---------------- scene strip ---------------- */
  function initScenes() {
    var host = $('scene-strip');
    if (!host) return;
    host.innerHTML = (D.featuredScenes || []).map(function (pair, i) {
      var t = V.tour(pair[0]), sc = V.scene(t, pair[1]);
      if (!t || !sc) return '';
      return '<a class="scene-card" href="/tour?id=' + encodeURIComponent(t.id) + '&amp;scene=' + encodeURIComponent(sc.id) + '" data-scene="' + esc(sc.id) + '">' +
        '<span class="scene-img"><img src="' + esc(V.photo(sc.thumb, 640)) + '" alt="' + esc(sc.thumbAlt) + '" width="640" height="800" loading="lazy" class="fade-img" ' + V.imgFallback + '><span class="scene-frame" aria-hidden="true"></span></span>' +
        '<span class="scene-num mono">' + V.pad(i + 1) + '</span>' +
        '<span class="scene-text"><b>' + esc(sc.title) + '</b><small class="mono">' + esc(t.name.toUpperCase()) + '</small></span></a>';
    }).join('');
    V.icons();
  }

  /* ---------------- guides strip ---------------- */
  function initGuides() {
    var host = $('guide-strip');
    if (!host) return;
    host.innerHTML = V.guides().slice(0, 4).map(V.guideCard).join('');
    V.icons();
  }

  /* ---------------- pricing figures from CONFIG ---------------- */
  function initPricing() {
    var fees = C.fees || {};
    var min = Infinity;
    (D.categories || []).forEach(function (c) { if (fees[c.id] && fees[c.id] < min) min = fees[c.id]; });
    V.tours().forEach(function (t) { if (V.price(t) < min) min = V.price(t); });
    document.querySelectorAll('[data-min-fee]').forEach(function (el) { el.textContent = V.money(isFinite(min) ? min : 0); });
    document.querySelectorAll('[data-child-pct]').forEach(function (el) { el.textContent = (fees.childDiscountPct || 0) + '%'; });
  }

  /* ---------------- reviews slider ---------------- */
  function stars(n) {
    var s = '';
    for (var i = 1; i <= 5; i++) s += '<i data-lucide="star" class="h-4 w-4' + (i <= n ? ' is-on' : '') + '" aria-hidden="true"></i>';
    return '<span class="stars" role="img" aria-label="' + n + ' out of 5 (sample)">' + s + '</span>';
  }
  function initReviews() {
    var host = $('review-track');
    if (!host) return;
    host.innerHTML = (D.reviews || []).map(function (r) {
      var t = V.tour(r.tour);
      return '<figure class="review-card">' + stars(r.rating) + '<span class="sample">sample</span>' +
        '<blockquote>“' + esc(r.text) + '”</blockquote>' +
        '<figcaption><b>' + esc(r.name) + '</b><span class="mono">' + esc(t ? t.name.toUpperCase() : '') + '</span></figcaption></figure>';
    }).join('');
    var go = function (dir) {
      var card = host.querySelector('.review-card');
      var w = card ? card.getBoundingClientRect().width + 20 : 320;
      host.scrollBy({ left: dir * w, behavior: V.reducedMotion() ? 'auto' : 'smooth' });
    };
    $('rev-prev').addEventListener('click', function () { go(-1); });
    $('rev-next').addEventListener('click', function () { go(1); });
    host.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight') { e.preventDefault(); go(1); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); go(-1); }
    });
    V.icons();
  }

  /* ---------------- FAQ ---------------- */
  function initFaq() {
    var host = $('faq-list');
    if (!host) return;
    host.innerHTML = (D.faq || []).map(function (f, i) {
      return '<details class="faq-item"' + (i === 0 ? ' open' : '') + '><summary><span class="faq-num mono">' + V.pad(i + 1) + '</span><span class="faq-q">' + esc(f.q) + '</span><i data-lucide="plus" class="faq-ico h-4 w-4" aria-hidden="true"></i></summary><div class="faq-a"><p>' + esc(f.a) + '</p></div></details>';
    }).join('');
    V.icons();
  }

  /* ---------------- hero parallax ---------------- */
  function initParallax() {
    var frame = document.querySelector('[data-parallax]');
    if (!frame || V.reducedMotion() || !window.requestAnimationFrame) return;
    var media = frame.querySelector('[data-parallax-media]'), label = frame.querySelector('[data-parallax-label]');
    var ticking = false;
    var update = function () {
      ticking = false;
      var r = frame.getBoundingClientRect();
      var vh = window.innerHeight || 800;
      if (r.bottom < 0 || r.top > vh) return;
      var p = (r.top + r.height / 2 - vh / 2) / vh;
      if (media) media.style.transform = 'translate3d(0,' + (p * -26).toFixed(1) + 'px,0) scale(1.06)';
      if (label) label.style.transform = 'translate3d(0,' + (p * -48).toFixed(1) + 'px,0)';
    };
    window.addEventListener('scroll', function () { if (!ticking) { ticking = true; window.requestAnimationFrame(update); } }, { passive: true });
    update();
  }

  initCatalogue();
  initScenes();
  initGuides();
  initPricing();
  initReviews();
  initFaq();
  initParallax();
  initTeaser();
  V.onChange(function (what) { if (what === 'shortlist') V.syncSaveButtons(); });
})();
