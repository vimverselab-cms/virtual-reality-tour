/* ============================================================
   DRISHTI 360 — booking request (/book?tour=&guide=&slot=&group=&lang=)
   Tour, language, group and children, private guide, guide and a
   demo slot grid, details, live estimate, review, one error box,
   local draft with a "resume?" chip, reference ID and the WhatsApp
   hand-off. Never claims a reserved slot or an issued ticket.
   ============================================================ */
(function () {
  'use strict';
  var V = window.View;
  if (!V) return;
  var C = V.cfg, D = V.data, B = C.booking || {}, F = C.fees || {}, esc = V.esc;
  var $ = function (id) { return document.getElementById(id); };
  var form = $('book-form');
  if (!form) return;
  var PHONE = /^01[3-9]\d{8}$/;
  var EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  var MIN = B.minGroup || 1, MAX = B.maxGroup || 12;
  var LANGS = B.languages || ['Bangla', 'English'];

  var st = blank();
  var last = null;
  function blank() {
    return { tour: '', lang: LANGS[0], group: Math.min(MAX, Math.max(MIN, 2)), children: 0, private: false, guide: '', slot: '', name: '', phone: '', email: '', district: 'Dhaka', area: '', meet: '', needs: '', ack: false };
  }

  /* ---------- helpers ---------- */
  function tour() { return V.tour(st.tour); }
  function guide() { return V.guide(st.guide); }
  function phoneNorm(v) { var d = String(v || '').replace(/\D/g, ''); if (d.indexOf('880') === 0) d = d.slice(2); return d; }
  function int(v, d) { var n = Number(v); return isFinite(n) && Math.round(n) === n ? n : d; }
  function plural(n, one, many) { return n + ' ' + (n === 1 ? one : many); }
  function adults() { return Math.max(0, int(st.group, 0) - int(st.children, 0)); }
  /** Why a slot cannot be picked for the current state, or '' when it can. */
  function slotBlock(s) {
    var t = tour();
    if (!t) return 'Pick a tour';
    var g = int(st.group, 1);
    if (V.slotLeft(s) <= 0) return 'Full';
    if (V.slotLeft(s) < g) return V.slotLeft(s) + ' left';
    var key = V.slotKey(s);
    if (guide()) {
      if ((guide().slots || []).indexOf(key) === -1) return 'Guide off';
      return '';
    }
    var ok = V.guidesFor(t).some(function (x) { return x.languages.indexOf(st.lang) > -1 && (x.slots || []).indexOf(key) > -1; });
    return ok ? '' : 'No ' + st.lang + ' guide';
  }

  /* ---------- pricing ---------- */
  function estimate() {
    var t = tour();
    var out = { ok: false, per: 0, childPer: 0, adults: 0, children: 0, extra: 0, total: 0, lines: [] };
    if (!t) return out;
    var per = V.price(t), pct = Number(F.childDiscountPct) || 0;
    var kids = Math.max(0, int(st.children, 0)), a = adults();
    var childPer = Math.round(per * (1 - pct / 100));
    out.per = per; out.childPer = childPer; out.adults = a; out.children = kids;
    out.lines.push({ k: V.money(per) + ' × ' + plural(a, 'adult', 'adults'), v: per * a });
    if (kids) out.lines.push({ k: V.money(childPer) + ' × ' + plural(kids, 'child', 'children') + ' (−' + pct + '%)', v: childPer * kids, note: true });
    if (st.private) { out.extra = Number(F.privateGuideExtra) || 0; out.lines.push({ k: 'Private guide', v: out.extra }); }
    out.total = per * a + childPer * kids + out.extra;
    out.ok = a > 0;
    return out;
  }

  /* ---------- render ---------- */
  function renderTours() {
    $('f-tour').innerHTML = '<option value="">Choose a tour</option>' + V.tours().map(function (t) {
      return '<option value="' + esc(t.id) + '">' + esc(t.name + ' — ' + t.subtitle + ' · ' + V.durationWords(t.durationMin) + ' · ' + V.money(V.price(t))) + '</option>';
    }).join('');
    $('f-tour').value = st.tour;
    var t = tour();
    $('tour-hint').textContent = t ? t.city + ' · ' + t.entryNote : 'Prices are guide fees per person.';
  }
  function renderLangs() {
    $('lang-group').innerHTML = LANGS.map(function (l) {
      var id = 'lang-' + l.toLowerCase();
      return '<span class="seg-opt"><input type="radio" name="lang" id="' + esc(id) + '" value="' + esc(l) + '"' + (st.lang === l ? ' checked' : '') + '><label for="' + esc(id) + '">' + esc(l) + '</label></span>';
    }).join('');
  }
  function renderGuides() {
    var t = tour();
    var list = V.guidesFor(t);
    if (st.guide && !list.some(function (g) { return g.id === st.guide; })) st.guide = '';
    $('f-guide').innerHTML = '<option value="">No preference</option>' + list.map(function (g) {
      return '<option value="' + esc(g.id) + '">' + esc(g.name + ' · ' + g.languages.join(' & ') + ' · ' + g.years + ' yrs') + '</option>';
    }).join('');
    $('f-guide').value = st.guide;
    $('f-guide').disabled = !t;
  }
  function renderSlots() {
    var days = [];
    (D.slots || []).forEach(function (s) { if (days.indexOf(s.day) === -1) days.push(s.day); });
    days.sort(function (a, b) {
      var sa = (D.slots || []).filter(function (s) { return s.day === a; })[0], sb = (D.slots || []).filter(function (s) { return s.day === b; })[0];
      return V.slotDate(sa) - V.slotDate(sb);
    });
    if (st.slot) { var cur = V.slotById(st.slot); if (!cur || slotBlock(cur)) st.slot = ''; }
    $('slot-grid').innerHTML = days.map(function (day) {
      return '<div class="slot-day"><p class="slot-day-head"><b>' + esc(day) + '</b><span class="mono">' + esc(V.slotDayLabel(day)) + '</span></p>' +
        (D.slots || []).filter(function (s) { return s.day === day; }).map(function (s) {
          var why = slotBlock(s), id = 'slot-' + s.id;
          var left = V.slotLeft(s);
          return '<span class="slot-opt"><input type="radio" name="slot" id="' + esc(id) + '" value="' + esc(s.id) + '"' + (st.slot === s.id ? ' checked' : '') + (why ? ' disabled' : '') + '>' +
            '<label for="' + esc(id) + '"><b class="mono">' + esc(s.time) + '</b><small>' + esc(why || (left + ' of ' + s.capacity + ' open')) + '</small><span class="slot-bar" aria-hidden="true"><span class="slot-bar-fill slot-w-' + Math.round((s.capacity - left) / s.capacity * 10) + '"></span></span></label></span>';
        }).join('') + '</div>';
    }).join('');
  }
  function renderEstimate() {
    var e = estimate(), t = tour();
    $('sum-total').textContent = e.ok ? V.money(e.total) : '—';
    $('sum-unit').textContent = t ? (e.ok ? 'for ' + plural(int(st.group, 0), 'guest', 'guests') + ' · ' + t.name : 'Add at least one adult') : 'Choose a tour';
    $('sum-lines').innerHTML = e.lines.map(function (l) {
      return '<div class="sum-line' + (l.note ? ' is-note' : '') + '"><span>' + esc(l.k) + '</span><span class="mono">' + esc(V.money(l.v)) + '</span></div>';
    }).join('');
    $('private-hint').textContent = 'One flat fee of ' + V.money(F.privateGuideExtra) + ' on top of the per-person price';
    $('children-hint').textContent = 'Part of the group · ' + (F.childDiscountPct || 0) + '% off the guide fee';
    $('group-hint').textContent = MIN + ' to ' + MAX + ' guests, adults and children together';
    return e;
  }
  function renderReview() {
    var t = tour(), g = guide(), s = V.slotById(st.slot), e = estimate();
    var rows = [
      ['Tour', t ? t.name + ' — ' + t.subtitle + ' · ' + V.durationWords(t.durationMin) : '—'],
      ['Guide', g ? g.name : 'No preference'],
      ['Slot', s ? V.slotLabel(s) + ' (demo availability)' : '—'],
      ['Group', plural(adults(), 'adult', 'adults') + (e.children ? ', ' + plural(e.children, 'child', 'children') : '')],
      ['Language', st.lang],
      ['Price per person', t ? V.money(e.per) + ' × ' + plural(e.adults, 'adult', 'adults') : '—']
    ];
    if (e.children) rows.push(['Child discount', '−' + (F.childDiscountPct || 0) + '% · ' + V.money(e.childPer) + ' × ' + plural(e.children, 'child', 'children')]);
    if (st.private) rows.push(['Private guide', '+' + V.money(e.extra)]);
    rows.push(['Indicative total', e.ok ? V.money(e.total) : '—']);
    rows.push(['Entry fees', t ? t.entryNote : 'May be separate']);
    $('review-list').innerHTML = rows.map(function (r, i) { return '<div' + (r[0] === 'Indicative total' ? ' class="is-total"' : '') + '><dt>' + esc(r[0]) + '</dt><dd' + (i > 4 && i < rows.length - 1 ? ' class="mono"' : '') + '>' + esc(r[1]) + '</dd></div>'; }).join('');
  }
  function renderSteppers() {
    $('f-group').min = MIN; $('f-group').max = MAX;
    $('f-group').value = st.group;
    $('f-children').max = Math.max(0, int(st.group, MIN) - 1);
    $('f-children').value = st.children;
    form.querySelectorAll('[data-step]').forEach(function (b) {
      var k = b.getAttribute('data-step'), d = Number(b.getAttribute('data-dir'));
      var v = int(st[k], 0);
      if (k === 'group') b.disabled = d < 0 ? v <= MIN : v >= MAX;
      else b.disabled = d < 0 ? v <= 0 : v >= int(st.group, MIN) - 1;
    });
  }
  function renderAll() {
    renderTours(); renderLangs(); renderGuides(); renderSteppers(); renderSlots(); renderEstimate(); renderReview();
    $('f-private').checked = !!st.private;
    $('f-name').value = st.name; $('f-phone').value = st.phone; $('f-email').value = st.email;
    $('f-district').value = st.district; $('f-area').value = st.area; $('f-meet').value = st.meet; $('f-needs').value = st.needs;
    $('needs-count').textContent = String(st.needs.length);
    $('f-ack').checked = !!st.ack;
    V.icons();
  }
  function renderLive() { renderSteppers(); renderGuides(); renderSlots(); renderEstimate(); renderReview(); V.icons(); }

  /* ---------- read ---------- */
  function readForm() {
    st.tour = $('f-tour').value;
    var l = form.querySelector('input[name="lang"]:checked'); st.lang = l ? l.value : st.lang;
    st.group = $('f-group').value === '' ? '' : int($('f-group').value, st.group);
    st.children = $('f-children').value === '' ? 0 : int($('f-children').value, st.children);
    st.private = $('f-private').checked;
    st.guide = $('f-guide').value;
    var s = form.querySelector('input[name="slot"]:checked'); st.slot = s ? s.value : '';
    st.name = $('f-name').value.trim(); st.phone = $('f-phone').value.trim(); st.email = $('f-email').value.trim();
    st.district = $('f-district').value; st.area = $('f-area').value.trim();
    st.meet = $('f-meet').value.trim(); st.needs = $('f-needs').value.trim();
    st.ack = $('f-ack').checked;
  }

  /* ---------- validation ---------- */
  var LABELS = { tour: 'Tour', lang: 'Language', group: 'Group size', children: 'Children', guide: 'Guide', slot: 'Slot', name: 'Full name', phone: 'Mobile number', email: 'Email', district: 'District', area: 'Area', ack: 'Acknowledgement' };
  var ORDER = ['tour', 'lang', 'group', 'children', 'guide', 'slot', 'name', 'phone', 'email', 'district', 'area', 'ack'];
  function setErr(name, msg) {
    var f = form.querySelector('[data-field="' + name + '"]');
    if (!f) return;
    f.classList.toggle('is-invalid', !!msg);
    var p = f.querySelector('.field-error');
    if (p) p.innerHTML = msg ? '<i data-lucide="circle-alert" class="h-3.5 w-3.5" aria-hidden="true"></i>' + esc(msg) : '';
    f.querySelectorAll('input:not([type="radio"]), select, textarea').forEach(function (el) { if (msg) el.setAttribute('aria-invalid', 'true'); else el.removeAttribute('aria-invalid'); });
  }
  function validate() {
    var e = {}, t = tour(), g = guide();
    if (!t) e.tour = 'Choose a tour.';
    if (LANGS.indexOf(st.lang) === -1) e.lang = 'Choose a language.';
    var n = st.group === '' ? NaN : Number(st.group);
    if (!isFinite(n) || Math.round(n) !== n) e.group = 'Enter a whole number of guests.';
    else if (n < MIN) e.group = 'At least ' + MIN + ' guest.';
    else if (n > MAX) e.group = 'Up to ' + MAX + ' guests per booking. Ask us on WhatsApp for a bigger group.';
    var k = Number(st.children);
    if (!isFinite(k) || Math.round(k) !== k || k < 0) e.children = 'Enter a whole number of children.';
    else if (!e.group && k >= n) e.children = 'At least one adult must join the group.';
    if (g && t && (t.guideIds || []).indexOf(g.id) === -1) e.guide = g.name + ' does not lead this tour.';
    else if (g && g.languages.indexOf(st.lang) === -1) e.guide = g.name + ' guides in ' + g.languages.join(' and ') + ' only.';
    var s = V.slotById(st.slot);
    if (!s) e.slot = 'Choose a preferred slot.';
    else if (slotBlock(s)) e.slot = 'That slot does not fit this request (' + slotBlock(s) + '). Choose another.';
    if (st.name.length < 2) e.name = 'Enter your full name.';
    if (!PHONE.test(phoneNorm(st.phone))) e.phone = 'Enter an 11-digit Bangladeshi mobile number starting with 01.';
    if (st.email && !EMAIL.test(st.email)) e.email = 'Check the email address, or leave it blank.';
    if (!st.district || (D.districts || []).indexOf(st.district) === -1) e.district = 'Choose your district.';
    if (st.area.length < 2) e.area = 'Enter your area or neighbourhood.';
    if (!st.ack) e.ack = 'Tick the box to confirm you understand entry fees and manual confirmation.';
    ORDER.forEach(function (key) { setErr(key, e[key]); });
    var keys = ORDER.filter(function (key) { return e[key]; });
    var box = $('form-errors');
    if (keys.length) {
      $('form-error-list').innerHTML = keys.map(function (key) { return '<li><a href="#" data-jump="' + key + '">' + esc(LABELS[key]) + ': ' + esc(e[key]) + '</a></li>'; }).join('');
      box.hidden = false;
      box.scrollIntoView({ behavior: V.reducedMotion() ? 'auto' : 'smooth', block: 'start' });
      try { box.focus({ preventScroll: true }); } catch (err) { box.focus(); }
    } else box.hidden = true;
    V.icons();
    return !keys.length;
  }
  $('form-error-list').addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('[data-jump]');
    if (!a) return;
    e.preventDefault();
    var f = form.querySelector('[data-field="' + a.getAttribute('data-jump') + '"]');
    var target = f && f.querySelector('input:not([disabled]), select, textarea, button');
    if (target) { f.scrollIntoView({ behavior: V.reducedMotion() ? 'auto' : 'smooth', block: 'center' }); target.focus({ preventScroll: true }); }
  });

  /* ---------- message ---------- */
  function buildMessage(refId) {
    var t = tour(), g = guide(), s = V.slotById(st.slot), e = estimate();
    var pct = F.childDiscountPct || 0;
    var price = '💰 Price shown: ' + V.money(e.per) + ' × ' + e.adults +
      (e.children ? ' · Child −' + pct + '% (' + V.money(e.childPer) + ' × ' + e.children + ')' : '') +
      (st.private ? ' · Private guide +' + V.money(e.extra) : '') +
      ' · Total (est.) ' + V.money(e.total);
    var lines = [
      '🧭 GUIDED TOUR REQUEST — Ref: ' + refId,
      '',
      '👤 Guest: ' + st.name + ' · 📞 ' + phoneNorm(st.phone),
      '🏛️ Tour: ' + t.name + ' — ' + t.subtitle + ' · ' + V.durationWords(t.durationMin),
      '🌐 Language: ' + st.lang + ' · 👥 Group: ' + plural(e.adults, 'adult', 'adults') + (e.children ? ', ' + plural(e.children, 'child', 'children') : ''),
      '🧑‍🏫 Guide: ' + (g ? g.name : 'No preference'),
      '🗓️ Slot requested: ' + V.slotLabel(s) + ' (demo availability)',
      price,
      '📍 Area: ' + st.area + ', ' + st.district
    ];
    if (st.email) lines.push('✉️ Email: ' + st.email);
    if (st.meet) lines.push('🚩 Meeting point: ' + st.meet);
    if (st.needs) lines.push('♿ Needs: ' + st.needs);
    lines.push('✅ Understood: entry fees may be separate · slot confirmed by the studio');
    return lines.join('\n');
  }

  /* ---------- draft ---------- */
  var draftTimer, resumeOffer = null;
  function saveDraft() {
    if (resumeOffer) { resumeOffer = null; $('resume-chip').hidden = true; }
    clearTimeout(draftTimer);
    draftTimer = setTimeout(function () { var d = {}; for (var k in st) if (k !== 'ack') d[k] = st[k]; V.saveDraft(d); }, 250);
  }
  function applyData(d) {
    var b = blank();
    for (var k in b) if (Object.prototype.hasOwnProperty.call(d, k) && typeof d[k] === typeof b[k]) b[k] = d[k];
    if (!V.tour(b.tour)) b.tour = '';
    if (LANGS.indexOf(b.lang) === -1) b.lang = LANGS[0];
    b.group = Math.max(MIN, Math.min(MAX, int(b.group, 2)));
    b.children = Math.max(0, Math.min(b.group - 1, int(b.children, 0)));
    if (!V.guide(b.guide)) b.guide = '';
    if (!V.slotById(b.slot)) b.slot = '';
    if ((D.districts || []).indexOf(b.district) === -1) b.district = 'Dhaka';
    ['name', 'phone', 'email', 'area', 'meet', 'needs'].forEach(function (f) { b[f] = String(b[f]).slice(0, f === 'needs' ? 160 : 120); });
    b.ack = false;
    return b;
  }
  function meaningful(d) { return d && (d.tour || d.name || d.phone || d.area || d.slot); }

  /* ---------- recent requests ---------- */
  function renderRecent() {
    var list = V.bookings().slice(0, 4);
    $('recent-panel').hidden = !list.length;
    $('recent-req').innerHTML = list.map(function (b) {
      var t = V.tour(b.tour);
      return '<div class="recent-row"><span class="ref-badge ref-badge-sm mono">' + esc(b.ref) + '</span><p><b>' + esc(t ? t.name : '') + '</b><small>' + esc(b.slotLabel || '') + ' · sent to WhatsApp, awaiting studio confirmation</small></p></div>';
    }).join('');
  }

  /* ---------- events ---------- */
  form.addEventListener('input', function (e) {
    readForm();
    if (e.target.id === 'f-needs') $('needs-count').textContent = String(st.needs.length);
    if (e.target.name === 'slot' || ['f-name', 'f-phone', 'f-email', 'f-area', 'f-meet', 'f-needs', 'f-ack', 'f-private'].indexOf(e.target.id) > -1) { renderEstimate(); renderReview(); }
    else renderLive();
    saveDraft();
  });
  form.addEventListener('change', function (e) {
    readForm();
    if (e.target.id === 'f-tour') { renderTours(); }
    if (e.target.id === 'f-group' || e.target.id === 'f-children') {
      st.group = Math.max(MIN, Math.min(MAX, int(st.group, MIN)));
      st.children = Math.max(0, Math.min(st.group - 1, int(st.children, 0)));
    }
    if (e.target.name === 'slot' || e.target.type === 'checkbox' || e.target.tagName === 'TEXTAREA' || (e.target.tagName === 'INPUT' && e.target.type !== 'number' && e.target.type !== 'radio')) { renderEstimate(); renderReview(); }
    else renderLive();
    saveDraft();
  });
  form.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-step]');
    if (!b) return;
    e.preventDefault();
    readForm();
    var k = b.getAttribute('data-step'), d = Number(b.getAttribute('data-dir'));
    if (k === 'group') { st.group = Math.max(MIN, Math.min(MAX, int(st.group, MIN) + d)); st.children = Math.min(st.children, st.group - 1); }
    else st.children = Math.max(0, Math.min(int(st.group, MIN) - 1, int(st.children, 0) + d));
    renderLive();
    saveDraft();
  });
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    readForm();
    if (!validate()) { V.toast('Please check the highlighted fields', 'error'); return; }
    var refId = V.ref();
    var msg = buildMessage(refId);
    var url = V.waUrl(msg);
    var s = V.slotById(st.slot);
    V.addBooking({ ref: refId, tour: st.tour, guide: st.guide, slot: st.slot, slotLabel: V.slotLabel(s), group: st.group, children: st.children, total: estimate().total, createdAt: new Date().toISOString() });
    var p = V.profile(); p.name = st.name; p.phone = st.phone; p.district = st.district; p.area = st.area; p.lang = st.lang; V.saveProfile(p);
    clearTimeout(draftTimer);
    V.clearDraft();
    last = { ref: refId, msg: msg, url: url };
    window.open(url, '_blank', 'noopener');
    showSuccess();
  });

  function showSuccess() {
    var t = tour(), s = V.slotById(st.slot), e = estimate();
    $('book-layout').hidden = true;
    $('resume-chip').hidden = true;
    $('success').hidden = false;
    $('success-ref').textContent = last.ref;
    $('success-copy').setAttribute('data-copy', last.ref);
    $('success-msg').textContent = last.msg;
    $('success-wa').setAttribute('href', last.url);
    $('print-slip').innerHTML = '<dl class="review-list">' + [
      ['Reference', last.ref], ['Tour', t.name], ['Slot requested', V.slotLabel(s) + ' (demo availability)'], ['Group', plural(e.adults, 'adult', 'adults') + (e.children ? ', ' + plural(e.children, 'child', 'children') : '')],
      ['Guide', guide() ? guide().name : 'No preference'], ['Indicative total', V.money(e.total)], ['Status', 'Request sent — not confirmed until the studio replies']
    ].map(function (r) { return '<div><dt>' + esc(r[0]) + '</dt><dd>' + esc(r[1]) + '</dd></div>'; }).join('') + '</dl>';
    window.scrollTo({ top: 0, behavior: V.reducedMotion() ? 'auto' : 'smooth' });
    var h = $('success-title'); try { h.focus({ preventScroll: true }); } catch (err) { h.focus(); }
    V.toast('Request ' + last.ref + ' ready in WhatsApp', 'success');
    V.icons();
  }
  $('success-print').addEventListener('click', function () { window.print(); });
  $('success-wa').addEventListener('click', function () { V.toast('Opening WhatsApp again', 'info'); });

  $('resume-yes').addEventListener('click', function () {
    if (!resumeOffer) return;
    st = applyData(resumeOffer);
    resumeOffer = null;
    $('resume-chip').hidden = true;
    renderAll();
    V.toast('Booking draft restored', 'success');
  });
  $('resume-no').addEventListener('click', function () {
    resumeOffer = null;
    $('resume-chip').hidden = true;
    V.clearDraft();
    V.toast('Draft cleared', 'info');
  });

  /* ---------- boot ---------- */
  $('f-district').innerHTML = '<option value="">Choose a district</option>' + (D.districts || []).map(function (d) { return '<option value="' + esc(d) + '">' + esc(d) + '</option>'; }).join('');
  var p = V.profile();
  ['name', 'phone', 'district', 'area'].forEach(function (k) { if (typeof p[k] === 'string' && p[k]) st[k] = p[k]; });
  if (LANGS.indexOf(p.lang) > -1) st.lang = p.lang;
  var qt = V.param('tour'), qg = V.param('guide'), qs = V.param('slot'), qn = V.param('group'), ql = V.param('lang');
  if (V.tour(qt)) st.tour = qt;
  var qGuide = V.guide(qg);
  if (qGuide) {
    st.guide = qGuide.id;
    if (!st.tour && qGuide.tours && qGuide.tours[0]) st.tour = qGuide.tours[0];
    if (qGuide.languages.indexOf(st.lang) === -1) st.lang = qGuide.languages[0];
  }
  if (int(qn, 0) >= MIN && int(qn, 0) <= MAX) st.group = int(qn, 0);
  if (LANGS.indexOf(ql) > -1) st.lang = ql;
  if (V.slotById(qs)) st.slot = qs;
  st = applyData(st);
  renderAll();
  renderRecent();
  var d = V.draft();
  if (d && meaningful(d.data)) {
    resumeOffer = d.data;
    var dt = V.tour(d.data.tour);
    $('resume-text').textContent = 'Resume your booking' + (dt ? ' for ' + dt.name : '') + '? Your draft is saved on this device.';
    $('resume-chip').hidden = false;
  }
  V.icons();
})();
