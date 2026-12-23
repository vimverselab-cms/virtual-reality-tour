/* ============================================================
   DRISHTI 360 — tour page (/tour?id=…&scene=…)
   Boots the shared viewer, renders the filmstrip, tabs, sticky
   booking card, related tours and the recently viewed strip, or a
   designed "not found" state.
   ============================================================ */
(function () {
  'use strict';
  var V = window.View;
  if (!V) return;
  var C = V.cfg, B = C.booking || {}, esc = V.esc;
  var $ = function (id) { return document.getElementById(id); };
  var t = V.tour(V.param('id'));

  if (!t) {
    $('tour-missing').hidden = false;
    document.title = 'Tour not found — ' + C.brandName;
    V.icons();
    return;
  }

  var st = { group: Math.min(B.maxGroup || 12, Math.max(B.minGroup || 1, 2)), lang: '' };
  $('tour-view').hidden = false;
  $('sticky-bar').hidden = false;
  document.body.classList.add('has-sticky');
  document.title = t.name + ' — 360° tour and guided visit | ' + C.brandName;
  var md = document.querySelector('meta[name="description"]');
  if (md) md.setAttribute('content', t.name + ', ' + t.city + ': ' + t.summary.slice(0, 140));

  /* ---------- header ---------- */
  $('crumb-name').textContent = t.name;
  $('tour-title').textContent = t.name;
  $('tour-sub').textContent = t.subtitle + ' · ' + t.area;
  $('tour-chips').innerHTML =
    '<a class="chip" href="/?city=' + encodeURIComponent(t.city) + '#tours"><i data-lucide="map-pin" class="h-3.5 w-3.5" aria-hidden="true"></i>' + esc(t.city) + '</a>' +
    '<a class="chip" href="/?category=' + encodeURIComponent(t.category) + '#tours">' + esc(V.categoryLabel(t.category)) + '</a>';
  var specs = [
    ['Duration', V.duration(t.durationMin)],
    ['Scenes', (t.scenes || []).length + ' SCENES'],
    ['Price from', V.money(V.price(t))],
    ['Group max', (B.maxGroup || 12) + ' GUESTS'],
    ['Guides', V.guidesFor(t).length + ' ON THIS TOUR']
  ];
  $('tour-specs').innerHTML = specs.map(function (s) { return '<div><dt>' + esc(s[0]) + '</dt><dd class="mono">' + esc(s[1]) + '</dd></div>'; }).join('');
  var save = $('tour-save');
  save.setAttribute('data-save', t.id);
  $('tour-share').addEventListener('click', function () { V.copyText(window.location.href.split('#')[0]); });

  /* ---------- viewer + filmstrip ---------- */
  var startScene = V.scene(t, V.param('scene')) ? V.param('scene') : (t.scenes[0] && t.scenes[0].id);
  function renderFilm(activeId) {
    $('tour-film').innerHTML = t.scenes.map(function (sc, i) {
      var on = sc.id === activeId;
      return '<button type="button" class="film-item' + (on ? ' is-on' : '') + '" data-scene="' + esc(sc.id) + '" aria-pressed="' + (on ? 'true' : 'false') + '">' +
        '<span class="film-img"><img src="' + esc(V.photo(sc.thumb, 400)) + '" alt="" width="400" height="250" loading="lazy" ' + V.imgFallback + '></span>' +
        '<span class="film-text"><span class="mono">' + V.pad(i + 1) + '</span><b>' + esc(sc.title) + '</b><small>' + (sc.hotspots || []).length + ' pins</small></span></button>';
    }).join('');
    $('film-count').textContent = t.scenes.length + ' SCENES';
  }
  function onScene(sc) {
    if (!sc) return;
    renderFilm(sc.id);
    if (window.history && window.history.replaceState) {
      try { window.history.replaceState(null, '', '/tour?id=' + encodeURIComponent(t.id) + '&scene=' + encodeURIComponent(sc.id)); } catch (err) { /* ignore */ }
    }
  }
  renderFilm(startScene);
  if (window.TourViewer) window.TourViewer.mount($('tour-viewer'), t, { startScene: startScene, onSceneChange: onScene });
  $('tour-film').addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-scene]');
    if (!b || !window.TourViewer) return;
    window.TourViewer.goTo(b.getAttribute('data-scene'));
    var frame = $('tour-viewer');
    var r = frame.getBoundingClientRect();
    if (r.top < 0 || r.bottom > (window.innerHeight || 800)) frame.scrollIntoView({ behavior: V.reducedMotion() ? 'auto' : 'smooth', block: 'center' });
  });

  /* ---------- tabs content ---------- */
  $('tour-overview').innerHTML = '<p class="lede">' + esc(t.summary) + '</p>' +
    '<h3 class="panel-h mt-8"><i data-lucide="sparkles" class="h-4 w-4" aria-hidden="true"></i>Highlights</h3>' +
    '<ol class="highlight-list">' + (t.highlights || []).map(function (h, i) { return '<li><span class="mono">' + V.pad(i + 1) + '</span>' + esc(h) + '</li>'; }).join('') + '</ol>' +
    '<h3 class="panel-h mt-8"><i data-lucide="users" class="h-4 w-4" aria-hidden="true"></i>Guides on this tour</h3>' +
    '<div class="mini-guides">' + V.guidesFor(t).map(function (g) {
      return '<a class="mini-guide" href="/guide?id=' + encodeURIComponent(g.id) + '"><span class="avatar avatar-sm" aria-hidden="true">' + esc(g.initials) + '</span><span><b>' + esc(g.name) + '</b><small>' + g.languages.map(esc).join(' · ') + ' · ' + esc(g.years) + ' yrs</small></span></a>';
    }).join('') + '</div>';
  $('tour-includes').innerHTML = (t.includes || []).map(function (x) { return '<li><i data-lucide="check" class="h-4 w-4" aria-hidden="true"></i>' + esc(x) + '</li>'; }).join('');
  $('tour-excludes').innerHTML = (t.excludes || []).map(function (x) { return '<li><i data-lucide="minus" class="h-4 w-4" aria-hidden="true"></i>' + esc(x) + '</li>'; }).join('');
  $('tour-entry').textContent = t.entryNote + ' Entry fees may be separate; we never guarantee venue opening hours.';
  var p = t.practical || {};
  var rows = [['Meeting point', p.meeting || B.meetingPointNote], ['What to bring', p.bring], ['Accessibility', p.access], ['Weather', p.weather], ['Confirmation', 'A person at the studio confirms your guide, slot and price on WhatsApp. ' + ((C.studio || {}).reply || '')]];
  $('tour-practical').innerHTML = rows.filter(function (r) { return r[1]; }).map(function (r) { return '<div><dt>' + esc(r[0]) + '</dt><dd>' + esc(r[1]) + '</dd></div>'; }).join('');
  $('tour-faq').innerHTML = (t.faq || []).concat((V.data.faq || []).slice(4, 6)).map(function (f, i) {
    return '<details class="faq-item"' + (i === 0 ? ' open' : '') + '><summary><span class="faq-num mono">' + V.pad(i + 1) + '</span><span class="faq-q">' + esc(f.q) + '</span><i data-lucide="plus" class="faq-ico h-4 w-4" aria-hidden="true"></i></summary><div class="faq-a"><p>' + esc(f.a) + '</p></div></details>';
  }).join('');

  /* ---------- booking card ---------- */
  var langs = (B.languages || ['Bangla', 'English']).filter(function (l) { return V.guidesFor(t).some(function (g) { return g.languages.indexOf(l) > -1; }); });
  if (!langs.length) langs = B.languages || ['Bangla'];
  var prof = V.profile();
  st.lang = langs.indexOf(prof.lang) > -1 ? prof.lang : langs[0];
  $('bk-lang').innerHTML = langs.map(function (l) { return '<option value="' + esc(l) + '">' + esc(l) + '</option>'; }).join('');
  $('bk-lang').value = st.lang;
  function renderBooking() {
    $('bk-group').textContent = String(st.group);
    var price = V.price(t);
    $('bk-price').textContent = V.money(price);
    $('sb-price').textContent = V.money(price);
    $('bk-est').textContent = V.money(price * st.group) + ' for ' + st.group;
    var langGuides = V.guidesFor(t).filter(function (g) { return g.languages.indexOf(st.lang) > -1; });
    var best = null;
    langGuides.forEach(function (g) { var s = V.nextSlot(t, st.group, g.id); if (s && (!best || V.slotDate(s) < V.slotDate(best))) best = s; });
    $('bk-next').textContent = best ? V.slotLabel(best) + ' (demo)' : 'No demo slot for ' + st.group + ' this week — ask on WhatsApp';
    var href = '/book?tour=' + encodeURIComponent(t.id) + '&group=' + st.group + '&lang=' + encodeURIComponent(st.lang) + (best ? '&slot=' + encodeURIComponent(best.id) : '');
    $('bk-book').setAttribute('href', href);
    $('sb-book').setAttribute('href', href);
    $('bk-wa').setAttribute('href', V.waUrl('Assalamu alaikum, I have a question about the ' + t.name + ' tour (' + st.group + ' guests, ' + st.lang + ').'));
    document.querySelectorAll('[data-bk-step]').forEach(function (b) {
      var d = Number(b.getAttribute('data-bk-step'));
      b.disabled = d < 0 ? st.group <= (B.minGroup || 1) : st.group >= (B.maxGroup || 12);
    });
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-bk-step]');
    if (!b) return;
    st.group = Math.max(B.minGroup || 1, Math.min(B.maxGroup || 12, st.group + Number(b.getAttribute('data-bk-step'))));
    renderBooking();
  });
  $('bk-lang').addEventListener('change', function (e) { st.lang = e.target.value; var pr = V.profile(); pr.lang = st.lang; V.saveProfile(pr); renderBooking(); });
  renderBooking();

  /* ---------- related + recently viewed ---------- */
  var related = V.tours().filter(function (x) { return x.id !== t.id && (x.city === t.city || x.category === t.category); });
  V.tours().forEach(function (x) { if (related.length < 3 && x.id !== t.id && related.indexOf(x) === -1) related.push(x); });
  $('related-grid').innerHTML = related.slice(0, 3).map(function (x) { return V.tourCard(x, 'narrow'); }).join('');
  var recent = V.recent().filter(function (id) { return id !== t.id; }).slice(0, 4);
  if (recent.length) {
    $('recent-wrap').hidden = false;
    $('recent-strip').innerHTML = recent.map(function (id) {
      var x = V.tour(id);
      return '<a class="recent-item" href="/tour?id=' + encodeURIComponent(x.id) + '"><img src="' + esc(V.photo(x.poster, 240)) + '" alt="" width="96" height="60" loading="lazy" ' + V.imgFallback + '><span><b>' + esc(x.name) + '</b><small class="mono">' + esc(V.duration(x.durationMin)) + ' · ' + esc(V.money(V.price(x))) + '</small></span></a>';
    }).join('');
  }
  V.pushRecent(t.id);

  V.syncSaveButtons();
  V.icons();
})();
