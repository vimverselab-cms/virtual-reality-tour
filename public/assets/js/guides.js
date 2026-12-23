/* ============================================================
   DRISHTI 360 — guides list (/guides) and guide profile (/guide?id=)
   List: search, language, city, specialty, sort, chips, count,
   empty state. Profile: bio, tours led, sample quote, usual demo
   slots and a booking card that pre-fills the guide.
   ============================================================ */
(function () {
  'use strict';
  var V = window.View;
  if (!V) return;
  var esc = V.esc;
  var $ = function (id) { return document.getElementById(id); };
  var page = document.body.getAttribute('data-page');

  /* ================= list ================= */
  function initList() {
    var st = { q: '', lang: '', city: '', spec: '', sort: 'years' };
    var specs = [];
    V.guides().forEach(function (g) { g.specialties.forEach(function (s) { if (specs.indexOf(s) === -1) specs.push(s); }); });
    specs.sort();
    $('g-spec').innerHTML = '<option value="">Any specialty</option>' + specs.map(function (s) { return '<option value="' + esc(s) + '">' + esc(s) + '</option>'; }).join('');
    var pl = V.param('lang'), pc = V.param('city'), ps = V.param('specialty');
    if (pl && (V.cfg.booking.languages || []).indexOf(pl) > -1) st.lang = pl;
    if (pc && (V.data.cities || []).indexOf(pc) > -1) st.city = pc;
    if (ps && specs.indexOf(ps) > -1) st.spec = ps;

    function list() {
      var q = st.q.toLowerCase().trim();
      var out = V.guides().filter(function (g) {
        if (st.lang && g.languages.indexOf(st.lang) === -1) return false;
        if (st.city && V.guideCities(g).indexOf(st.city) === -1) return false;
        if (st.spec && g.specialties.indexOf(st.spec) === -1) return false;
        if (q) {
          var hay = [g.name, g.bio, g.specialties.join(' '), g.languages.join(' '), (g.tours || []).map(function (id) { var t = V.tour(id); return t ? t.name : ''; }).join(' ')].join(' ').toLowerCase();
          return q.split(/\s+/).every(function (w) { return hay.indexOf(w) > -1; });
        }
        return true;
      });
      out.sort(function (a, b) {
        if (st.sort === 'rating') return b.rating - a.rating || b.years - a.years;
        if (st.sort === 'name') return a.name.localeCompare(b.name);
        return b.years - a.years || a.name.localeCompare(b.name);
      });
      return out;
    }
    function render() {
      var l = list();
      $('guide-grid').innerHTML = l.map(V.guideCard).join('');
      $('guide-count').textContent = l.length + (l.length === 1 ? ' guide' : ' guides') + (l.length !== V.guides().length ? ' of ' + V.guides().length : '');
      $('guide-empty').hidden = l.length > 0;
      var chips = [];
      if (st.q) chips.push({ k: 'q', label: '“' + st.q + '”' });
      if (st.lang) chips.push({ k: 'lang', label: st.lang });
      if (st.city) chips.push({ k: 'city', label: st.city });
      if (st.spec) chips.push({ k: 'spec', label: st.spec });
      $('guide-chips').innerHTML = chips.map(function (c) { return '<button type="button" class="chip chip-remove" data-unset="' + c.k + '" aria-label="Remove filter ' + esc(c.label) + '">' + esc(c.label) + '<i data-lucide="x" class="h-3.5 w-3.5" aria-hidden="true"></i></button>'; }).join('');
      $('guide-reset').hidden = !(chips.length || st.sort !== 'years');
      V.icons();
    }
    function sync() { $('q-guide').value = st.q; $('g-lang').value = st.lang; $('g-city').value = st.city; $('g-spec').value = st.spec; $('g-sort').value = st.sort; }
    function reset() { st.q = ''; st.lang = ''; st.city = ''; st.spec = ''; st.sort = 'years'; sync(); render(); }
    var t0;
    $('q-guide').addEventListener('input', function (e) { clearTimeout(t0); var v = e.target.value; t0 = setTimeout(function () { st.q = v.trim().slice(0, 60); render(); }, 160); });
    $('guide-filters').addEventListener('submit', function (e) { e.preventDefault(); st.q = $('q-guide').value.trim().slice(0, 60); render(); });
    $('g-lang').addEventListener('change', function (e) { st.lang = e.target.value; render(); });
    $('g-city').addEventListener('change', function (e) { st.city = e.target.value; render(); });
    $('g-spec').addEventListener('change', function (e) { st.spec = e.target.value; render(); });
    $('g-sort').addEventListener('change', function (e) { st.sort = e.target.value; render(); });
    $('guide-reset').addEventListener('click', reset);
    $('guide-empty-reset').addEventListener('click', reset);
    $('guide-chips').addEventListener('click', function (e) {
      var b = e.target.closest && e.target.closest('[data-unset]');
      if (!b) return;
      st[b.getAttribute('data-unset')] = ''; sync(); render(); $('q-guide').focus();
    });
    sync(); render();
  }

  /* ================= profile ================= */
  function initProfile() {
    var g = V.guide(V.param('id'));
    if (!g) { $('guide-missing').hidden = false; document.title = 'Guide not found — ' + V.cfg.brandName; V.icons(); return; }
    $('guide-view').hidden = false;
    document.title = g.name + ' — guide profile | ' + V.cfg.brandName;
    var md = document.querySelector('meta[name="description"]');
    if (md) md.setAttribute('content', g.name + ' guides ' + (g.tours || []).map(function (id) { var t = V.tour(id); return t ? t.name : ''; }).filter(Boolean).join(', ') + ' in ' + g.languages.join(' and ') + '.');
    $('g-crumb').textContent = g.name;
    $('g-avatar').textContent = g.initials;
    $('g-name').textContent = g.name;
    $('g-langs').textContent = 'Guides in ' + g.languages.join(' and ') + ' · ' + V.guideCities(g).join(', ');
    $('g-specs').innerHTML = g.specialties.map(function (s) { return '<a class="chip" href="/guides?specialty=' + encodeURIComponent(s) + '">' + esc(s) + '</a>'; }).join('');
    $('g-stats').innerHTML = [['Years guiding', g.years + ' YRS'], ['Languages', g.languages.join(' · ').toUpperCase()], ['Tours led', (g.tours || []).length + ' TOURS'], ['Rating (sample)', g.rating.toFixed(1) + ' / 5']].map(function (s) { return '<div><dt>' + esc(s[0]) + '</dt><dd class="mono">' + esc(s[1]) + '</dd></div>'; }).join('');
    $('g-bio').textContent = g.bio;
    var led = (g.tours || []).map(V.tour).filter(Boolean);
    $('g-tours').innerHTML = led.map(function (t) {
      return '<a class="led-card" href="/tour?id=' + encodeURIComponent(t.id) + '"><span class="led-img"><img src="' + esc(V.photo(t.poster, 600)) + '" alt="' + esc(t.posterAlt) + '" width="600" height="375" loading="lazy" class="fade-img" ' + V.imgFallback + '><span class="tour-duration mono">' + esc(V.duration(t.durationMin)) + '</span></span><span class="led-text"><b>' + esc(t.name) + '</b><small>' + esc(t.subtitle) + ' · ' + esc(t.city) + '</small></span></a>';
    }).join('');
    $('g-quote').textContent = '“' + g.quote + '”';
    var order = ['Sat', 'Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri'];
    var slots = (g.slots || []).slice().sort(function (a, b) { return order.indexOf(a.split(' ')[0]) - order.indexOf(b.split(' ')[0]) || a.localeCompare(b); });
    $('g-slots').innerHTML = slots.map(function (s) { return '<span class="slot-pill mono">' + esc(s.toUpperCase()) + '</span>'; }).join('');
    $('gb-name').textContent = 'Book with ' + g.name.split(' ')[0];
    $('gb-tour').innerHTML = led.map(function (t) { return '<option value="' + esc(t.id) + '">' + esc(t.name) + '</option>'; }).join('');
    function renderCard() {
      var t = V.tour($('gb-tour').value) || led[0];
      if (!t) return;
      var s = V.nextSlot(t, 1, g.id);
      $('gb-next').textContent = s ? V.slotLabel(s) + ' (demo)' : 'Ask on WhatsApp';
      $('gb-price').textContent = V.money(V.price(t)) + ' / person';
      $('gb-book').setAttribute('href', '/book?tour=' + encodeURIComponent(t.id) + '&guide=' + encodeURIComponent(g.id) + (s ? '&slot=' + encodeURIComponent(s.id) : ''));
      $('gb-wa').setAttribute('href', V.waUrl('Assalamu alaikum, I would like a guided tour of ' + t.name + ' with ' + g.name + '.'));
    }
    $('gb-tour').addEventListener('change', renderCard);
    renderCard();
    V.icons();
  }

  if (page === 'guide') initProfile(); else initList();
})();
