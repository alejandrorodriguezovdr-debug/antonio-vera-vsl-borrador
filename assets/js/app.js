/* ==========================================================================
   Antonio Vera · VSL primeros compradores · app.js (vanilla, sin dependencias)
   UI (barra, botón fijo, revelado, testimonio) · ventana del formulario
   Formulario en 3 pasos como Silvestre: 1 datos (envío parcial) → 2 preguntas
   (envío completo) → 3 agenda (horarios de GHL vía n8n) → gracias.
   Sin URLs de n8n: MODO DEMO (no envía nada, horarios de ejemplo).
   ========================================================================== */
(() => {
  'use strict';
  const cfg = JSON.parse(document.getElementById('m-config').textContent);
  const N8N = Object.assign({ webhook: '', availability: '', book: '', sendAs: 'json' }, cfg.n8n, window.ANTONIO_N8N || {});
  const isUrl = (u) => typeof u === 'string' && /^https?:\/\//i.test(u.trim());
  const DEMO = !isUrl(N8N.webhook);
  const schedLive = isUrl(N8N.availability) && isUrl(N8N.book);
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const store = { get(k) { try { return sessionStorage.getItem(k); } catch (e) { return null; } }, set(k, v) { try { sessionStorage.setItem(k, v); } catch (e) { /* */ } } };
  const uuid = () => (crypto.randomUUID ? crypto.randomUUID() : 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => { const r = (Math.random() * 16) | 0; return (c === 'x' ? r : (r & 3) | 8).toString(16); }));
  const sc = cfg.scheduling;
  const tzDetected = () => { try { return Intl.DateTimeFormat().resolvedOptions().timeZone || sc.office_tz; } catch (e) { return sc.office_tz; } };
  if (DEMO) console.info('[Antonio] Modo demo: faltan las URLs de n8n en assets/js/n8n.config.js. El formulario no envía datos.');

  $$('[data-year]').forEach((n) => { n.textContent = new Date().getFullYear(); });

  /* ---------- revelado al hacer scroll ---------- */
  const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -6% 0px', threshold: 0.08 });
  $$('.rv').forEach((el) => io.observe(el));

  /* ---------- atribución y medición ---------- */
  const ATTR_KEYS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'fbclid', 'gclid'];
  const readCookie = (n) => { const m = document.cookie.match(new RegExp('(?:^|; )' + n.replace(/[.$?*|{}()[\]\\/+^]/g, '\\$&') + '=([^;]*)')); return m ? decodeURIComponent(m[1]) : ''; };
  const attr = (() => {
    let saved = {};
    try { saved = JSON.parse(readCookie('av_attr') || store.get('av_attr') || '{}'); } catch (e) { saved = {}; }
    const q = new URLSearchParams(location.search); let changed = false;
    ATTR_KEYS.forEach((k) => { if (q.get(k)) { saved[k] = q.get(k); changed = true; } });
    if (changed) { const s = JSON.stringify(saved); store.set('av_attr', s); document.cookie = 'av_attr=' + encodeURIComponent(s) + ';max-age=7776000;path=/;SameSite=Lax'; }
    return saved;
  })();
  const trk = cfg.tracking || {};
  if (trk.meta_pixel_id) {
    /* eslint-disable */
    !function (f, b, e, v, n, t, s) { if (f.fbq) return; n = f.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments); }; if (!f._fbq) f._fbq = n; n.push = n; n.loaded = !0; n.version = '2.0'; n.queue = []; t = b.createElement(e); t.async = !0; t.src = v; s = b.getElementsByTagName(e)[0]; s.parentNode.insertBefore(t, s); }(window, document, 'script', 'https://connect.facebook.net/en_US/fbevents.js');
    /* eslint-enable */
    window.fbq('init', trk.meta_pixel_id); window.fbq('track', 'PageView');
  }
  const STD = { PageView: 1, ViewContent: 1, Lead: 1, Schedule: 1 };
  function track(name, extra, eventId) {
    const data = Object.assign({ variant: cfg.variant }, extra || {});
    if (window.fbq) window.fbq(STD[name] ? 'track' : 'trackCustom', name, data, eventId ? { eventID: eventId } : undefined);
    if (window.dataLayer) window.dataLayer.push(Object.assign({ event: name }, data));
  }

  /* ---------- barra superior y botón fijo del celular ---------- */
  const bar = $('#bar'), mbar = $('#mbar'), dialog = $('#agendar');
  const firstCta = $('.hero [data-cta], .vsl-sec [data-cta]');
  let pastFirst = false, finalInView = false;
  // el botón fijo del celular no aparece si ya hay otro botón de agendar a la vista (nunca dos a la vez)
  const ctaVisible = new Set();
  const ioCta = new IntersectionObserver((es) => { es.forEach((e) => (e.isIntersecting ? ctaVisible.add(e.target) : ctaVisible.delete(e.target))); updMbar(); }, { threshold: 0.01 });
  $$('[data-cta]').forEach((el) => { if (!el.closest('#mbar')) ioCta.observe(el); });
  const updMbar = () => {
    const on = pastFirst && !finalInView && !dialog.open && ctaVisible.size === 0;
    mbar.classList.toggle('is-on', on); mbar.setAttribute('aria-hidden', String(!on));
    $$('a', mbar).forEach((a) => { a.tabIndex = on ? 0 : -1; });
  };
  const onScroll = () => { const y = scrollY; bar.classList.toggle('is-line', y > 4); bar.classList.toggle('is-solid', y > 40); };
  addEventListener('scroll', onScroll, { passive: true }); onScroll();
  if (firstCta) new IntersectionObserver(([e]) => { pastFirst = !e.isIntersecting && e.boundingClientRect.top < 0; updMbar(); }).observe(firstCta);
  const fin = $('#final'); if (fin) new IntersectionObserver(([e]) => { finalInView = e.isIntersecting; updMbar(); }, { threshold: 0.2 }).observe(fin);
  let deep = false;
  addEventListener('scroll', () => { if (!deep && (scrollY + innerHeight) / document.documentElement.scrollHeight >= 0.5) { deep = true; track('ViewContent'); } }, { passive: true });

  /* ---------- testimonio ---------- */
  const box = $('#yane'), vid = $('#yaneVideo');
  if (box && vid) {
    $('.phone__ov', box).addEventListener('click', () => { vid.controls = true; vid.play(); box.classList.add('playing'); track('TestimonialPlay'); });
    vid.addEventListener('ended', () => { box.classList.remove('playing'); vid.controls = false; vid.load(); });
  }
  /* el video del inicio (propuesta C) no corre si el usuario pidió menos movimiento */
  const heroVid = $('.hero__video');
  if (heroVid && reduceMotion) { heroVid.removeAttribute('autoplay'); heroVid.pause(); }

  /* ---------- clics: abrir la ventana del formulario / desplazarse ---------- */
  let lastFocus = null;
  function openForm(name) {
    if (dialog.open) return;
    lastFocus = document.activeElement;
    track('CTAClick', { cta: name || 'cta' });
    dialog.showModal();
    document.documentElement.style.overflow = 'hidden';
    loadPhone();
    updMbar();
    const first = $('.step:not([hidden]) input, .step:not([hidden]) button', dialog);
    if (first && !matchMedia('(pointer: coarse)').matches) first.focus({ preventScroll: true });
  }
  function closeForm() { if (dialog.open) dialog.close(); }
  dialog.addEventListener('close', () => { document.documentElement.style.overflow = ''; updMbar(); if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true }); });
  dialog.addEventListener('click', (e) => { if (e.target === dialog) closeForm(); });
  document.addEventListener('click', (e) => {
    const a = e.target.closest('[data-cta], [data-scroll], [data-close]');
    if (!a) return;
    e.preventDefault();
    if (a.hasAttribute('data-close')) { closeForm(); return; }
    if (a.hasAttribute('data-scroll')) { const t = $(a.getAttribute('href')); if (t) t.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' }); return; }
    openForm(a.dataset.ctaName);
  });
  if (location.hash === '#agendar') setTimeout(() => openForm('enlace'), 300);

  /* ==========================================================================
     FORMULARIO
     ========================================================================== */
  const form = $('#lead-form');
  const fld = (n) => form.elements[n];
  const steps = { 1: $('[data-step="1"]', form), 2: $('[data-step="2"]', form), sched: $('#step-sched'), thanks: $('#step-thanks') };
  const pbar = $('#progress-bar'), errBox = $('#form-error');
  const state = { lead_id: store.get('av_lead_id') || uuid(), event_id: store.get('av_event_id') || uuid(), booking_token: '', appointment_status: 'none', appointment_start_utc: '', appointment_start_local: '', step1_done_at: 0, completed: false };
  store.set('av_lead_id', state.lead_id); store.set('av_event_id', state.event_id);
  let iti = null, itiLoading = null, started = false;

  function show(which) {
    Object.entries(steps).forEach(([k, el]) => { if (!el) return; const on = String(k) === String(which); el.hidden = !on; if (on) { el.style.animation = 'none'; void el.offsetWidth; el.style.animation = ''; } });
    pbar.style.width = which === 1 ? '33%' : which === 2 ? '66%' : '100%';
    $('#progress').hidden = which === 'thanks';
    $('.modal__box', dialog).scrollTop = 0;
    const t = $('.step__t', steps[which]); if (t) { t.setAttribute('tabindex', '-1'); t.focus({ preventScroll: true }); }
  }
  function setError(name, msg) {
    const b = $(`[data-err="${name}"]`, form); if (b) b.textContent = msg || '';
    const wrap = b && (b.closest('.field') || b.closest('.q')); if (wrap) wrap.classList.toggle('has-error', !!msg);
    const input = fld(name); if (input && input.setAttribute) input.setAttribute('aria-invalid', msg ? 'true' : 'false');
  }
  const formError = (msg) => { errBox.hidden = !msg; errBox.textContent = msg || ''; };

  /* teléfono con banderas (intl-tel-input), cargado al abrir la ventana */
  function loadPhone() {
    if (itiLoading) return itiLoading;
    const dir = new URL('../assets/vendor/itl/', document.baseURI).href;
    itiLoading = new Promise((resolve) => {
      const link = document.createElement('link'); link.rel = 'stylesheet'; link.href = dir + 'intlTelInput.min.css'; document.head.appendChild(link);
      const s = document.createElement('script'); s.src = dir + 'intlTelInput.min.js';
      s.onload = async () => {
        try {
          const tr = await import(dir + 'es.js').then((m) => m.default).catch(() => undefined);
          iti = window.intlTelInput(fld('phone'), { initialCountry: 'us', countryOrder: ['us', 'pr', 'mx', 've', 'co', 'cu', 'do', 'hn', 'gt', 'sv', 'ni', 'pe', 'ec', 'ar'], separateDialCode: true, strictMode: true, countryNameLocale: 'es', uiTranslations: tr, loadUtils: () => import(dir + 'utils.js') });
        } catch (e) { iti = null; }
        resolve();
      };
      s.onerror = () => resolve();
      document.head.appendChild(s);
    });
    return itiLoading;
  }
  function phoneInfo() {
    const raw = fld('phone').value.trim();
    let e164 = '', cc = '+1', valid = false;
    if (iti) {
      const d = iti.getSelectedCountry() || {}; cc = '+' + (d.dialCode || '1'); e164 = iti.getNumber() || '';
      const v = iti.isValidNumber(); valid = v === null ? raw.replace(/\D/g, '').length >= 7 : !!v;
    } else {
      const digits = raw.replace(/\D/g, ''); valid = digits.length >= 10 && digits.length <= 15;
      e164 = raw.startsWith('+') ? '+' + digits : (digits.length === 10 ? '+1' + digits : '+' + digits);
    }
    return { raw, e164, cc, valid };
  }

  const ERR = { first_name: 'Escribe tu nombre.', last_name: 'Escribe tu apellido.', email: 'Revisa tu correo.', phone: 'Revisa tu número de teléfono.', choose: 'Elige una opción.', send: 'No pudimos enviar tus datos. Revisa tu conexión e inténtalo de nuevo.', slots: 'No pudimos cargar los horarios. Puedes pedir que Antonio te llame.', taken: 'Ese horario se acaba de ocupar. Elige otro.' };
  function validate1() {
    let first = null; const bad = (n, m) => { setError(n, m); first = first || fld(n); };
    ['first_name', 'last_name', 'email', 'phone'].forEach((n) => setError(n, ''));
    if (fld('first_name').value.trim().length < 2) bad('first_name', ERR.first_name);
    if (fld('last_name').value.trim().length < 2) bad('last_name', ERR.last_name);
    if (!phoneInfo().valid) bad('phone', ERR.phone);
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(fld('email').value.trim())) bad('email', ERR.email);
    if (first) first.focus();
    return !first;
  }
  const QS = ['first_home', 'preferred_area', 'credit_range', 'hometown_hero', 'move_timeline'];
  const val = (n) => { const c = form.querySelector(`input[name="${n}"]:checked`); return c ? c.value : ''; };
  function validate2() {
    let first = null;
    QS.forEach((n) => { const ok = !!val(n); setError(n, ok ? '' : ERR.choose); if (!ok && !first) first = form.querySelector(`input[name="${n}"]`); });
    if (first) { first.focus(); first.closest('.q').scrollIntoView({ block: 'center', behavior: reduceMotion ? 'auto' : 'smooth' }); }
    return !first;
  }
  form.addEventListener('change', (e) => { if (e.target.type === 'radio') setError(e.target.name, ''); });
  form.addEventListener('input', (e) => { if (e.target.name) setError(e.target.name, ''); });
  form.addEventListener('focusin', () => { if (!started) { started = true; track('FormStart'); } });

  function payload(step) {
    const p = phoneInfo(), first = fld('first_name').value.trim(), last = fld('last_name').value.trim();
    return {
      first_name: first, last_name: last, full_name: `${first} ${last}`.trim(),
      email: fld('email').value.trim().toLowerCase(), phone_raw: p.raw, country_code: p.cc, phone_e164: p.e164,
      first_home: val('first_home'), preferred_area: val('preferred_area'), credit_range: val('credit_range'),
      hometown_hero: val('hometown_hero'), move_timeline: val('move_timeline'),
      campaign: cfg.desarrollo, landing_variant: cfg.variant, language: cfg.lang,
      page_url: location.href.split('#')[0], referrer: document.referrer || '', user_agent: navigator.userAgent,
      utm_source: attr.utm_source || '', utm_medium: attr.utm_medium || '', utm_campaign: attr.utm_campaign || '', utm_content: attr.utm_content || '', utm_term: attr.utm_term || '',
      fbclid: attr.fbclid || '', gclid: attr.gclid || '', fbp: readCookie('_fbp'), fbc: readCookie('_fbc') || (attr.fbclid ? `fb.1.${Date.now()}.${attr.fbclid}` : ''),
      timestamp: new Date().toISOString(), lead_id: state.lead_id, event_id: state.event_id, form_step: step,
      consent_contact: true, lead_timezone: tzDetected(),
      appointment_status: state.appointment_status, appointment_start_utc: state.appointment_start_utc, appointment_start_local: state.appointment_start_local
    };
  }

  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  async function postJson(url, body, opts) {
    const o = Object.assign({ retries: 2, keepalive: false }, opts); let last;
    for (let i = 0; i <= o.retries; i++) {
      try {
        const res = await fetch(url, { method: 'POST', headers: { 'Content-Type': N8N.sendAs === 'text' ? 'text/plain;charset=UTF-8' : 'application/json' }, body: JSON.stringify(body), keepalive: o.keepalive });
        if (res.status === 409) { const e = new Error('conflict'); e.status = 409; throw e; }
        if (!res.ok) throw new Error('http ' + res.status);
        return await res.json().catch(() => ({ ok: true }));
      } catch (err) { last = err; if (err.status === 409) break; if (i < o.retries) await sleep(600 * (i + 1) * (i + 1)); }
    }
    throw last;
  }
  async function sendLead(body, opts) {
    if (DEMO) { await sleep(450); console.info('[Antonio] (demo) envío', body.form_step, body); return { ok: true, demo: true }; }
    return postJson(N8N.webhook, body, opts);
  }
  const QKEY = 'av_queue';
  const queue = { get() { try { return JSON.parse(localStorage.getItem(QKEY) || '[]'); } catch (e) { return []; } }, set(a) { try { localStorage.setItem(QKEY, JSON.stringify(a)); } catch (e) { /* */ } } };
  (async () => { if (DEMO) return; const q = queue.get(); if (!q.length) return; const rest = []; for (const b of q) { try { await postJson(N8N.webhook, b, { retries: 0 }); } catch (e) { rest.push(b); } } queue.set(rest); })();

  $('#btn-continue').addEventListener('click', () => {
    if (!validate1()) return;
    state.step1_done_at = Date.now();
    track('FormStep1');
    sendLead(payload('step1_partial'), { retries: 1 }).then((r) => { if (r && r.booking_token) state.booking_token = r.booking_token; }).catch(() => {});
    prefetchSlots();
    show(2);
  });
  $('#btn-back').addEventListener('click', () => show(1));
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState !== 'hidden' || state.completed || !state.step1_done_at || DEMO) return;
    postJson(N8N.webhook, payload('step1_partial'), { retries: 0, keepalive: true }).catch(() => {});
  });

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!validate1()) { show(1); return; }
    if (!validate2()) return;
    formError('');
    const bot = fld('company_website').value || (Date.now() - state.step1_done_at) / 1000 < 2;
    const btn = $('#btn-submit'); btn.disabled = true;
    if (bot) { state.completed = true; startSched(); return; }
    const body = payload('completed');
    try {
      const r = await sendLead(body, { retries: 2 });
      if (r && r.booking_token) state.booking_token = r.booking_token;
      state.completed = true;
      track('Lead', { credit: body.credit_range, timeline: body.move_timeline, area: body.preferred_area }, state.event_id);
      startSched();
    } catch (err) { const q = queue.get(); q.push(body); queue.set(q); formError(ERR.send); }
    finally { btn.disabled = false; }
  });

  /* ==========================================================================
     AGENDA (paso 3): GHL es la fuente de verdad; en demo, horarios de ejemplo
     ========================================================================== */
  const S = { tz: tzDetected(), slots: [], day: '', slot: '', expanded: false };
  const bodyEl = $('#sched-body'), bookBtn = $('#btn-book'), skipBtn = $('#btn-skip');
  const locale = 'es-US';
  const fmt = (iso, tz, o) => new Intl.DateTimeFormat(locale, Object.assign({ timeZone: tz }, o)).format(new Date(iso));
  const dayKey = (iso, tz) => new Intl.DateTimeFormat('en-CA', { timeZone: tz, year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date(iso));
  const tzOffset = (tz) => { try { return new Intl.DateTimeFormat('en', { timeZone: tz, timeZoneName: 'shortOffset' }).formatToParts(new Date()).find((p) => p.type === 'timeZoneName').value; } catch (e) { return ''; } };
  const CITY = { New_York: 'Este (Tampa)', Chicago: 'Centro', Denver: 'Montaña', Phoenix: 'Arizona', Los_Angeles: 'Pacífico', Puerto_Rico: 'Puerto Rico', Mexico_City: 'Ciudad de México', Caracas: 'Caracas', Bogota: 'Bogotá', Santo_Domingo: 'Santo Domingo', Havana: 'La Habana', Lima: 'Lima', Guayaquil: 'Guayaquil', Buenos_Aires: 'Buenos Aires', Madrid: 'Madrid' };
  const tzCity = (tz) => { const k = tz.split('/').pop(); return CITY[k] || k.replace(/_/g, ' '); };
  const TZ_LIST = ['America/New_York', 'America/Chicago', 'America/Denver', 'America/Phoenix', 'America/Los_Angeles', 'America/Puerto_Rico', 'America/Mexico_City', 'America/Caracas', 'America/Bogota', 'America/Santo_Domingo', 'America/Havana', 'America/Lima', 'America/Argentina/Buenos_Aires', 'Europe/Madrid'];

  // hora local de una zona → instante UTC (para los horarios de ejemplo)
  function zonedUtc(y, m, d, h, min, tz) {
    const guess = Date.UTC(y, m - 1, d, h, min);
    const p = Object.fromEntries(new Intl.DateTimeFormat('en-CA', { timeZone: tz, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(new Date(guess)).map((x) => [x.type, x.value]));
    const asIfUtc = Date.UTC(+p.year, +p.month - 1, +p.day, +p.hour, +p.minute);
    return new Date(guess - (asIfUtc - guess)).toISOString();
  }
  function demoSlots() {
    const out = []; const tz = sc.office_tz; const now = Date.now();
    for (let i = 0; i <= sc.horizon_days; i++) {
      const k = dayKey(new Date(now + i * 86400000).toISOString(), tz); const [y, m, d] = k.split('-').map(Number);
      const wd = new Date(Date.UTC(y, m - 1, d)).getUTCDay();
      if (wd === 0) continue;
      const end = wd === 6 ? 14 : 18;
      for (let h = 10; h < end; h++) for (const mi of [0, 30]) { if ((h * 60 + mi + d) % 3 === 0) continue; out.push(zonedUtc(y, m, d, h, mi, tz)); }
    }
    return out;
  }
  async function fetchSlots() {
    if (!schedLive) { await sleep(500); return demoSlots(); }
    const u = `${N8N.availability}?tz=${encodeURIComponent(S.tz)}&days=${sc.horizon_days}&lead_id=${encodeURIComponent(state.lead_id)}`;
    const res = await fetch(u, { headers: { Accept: 'application/json' } });
    if (!res.ok) throw new Error('availability ' + res.status);
    const j = await res.json(); return Array.isArray(j) ? j : j.slots || [];
  }
  const groupByDay = () => { const m = new Map(); S.slots.forEach((iso) => { const k = dayKey(iso, S.tz); if (!m.has(k)) m.set(k, []); m.get(k).push(iso); }); return m; };
  const relDay = (iso) => { const k = dayKey(iso, S.tz); if (k === dayKey(new Date().toISOString(), S.tz)) return 'hoy'; if (k === dayKey(new Date(Date.now() + 86400000).toISOString(), S.tz)) return 'mañana'; return fmt(iso, S.tz, { weekday: 'long', day: 'numeric', month: 'short' }); };

  function render() {
    const groups = groupByDay(); const days = [...groups.keys()].sort(); const tzs = [...new Set([S.tz, ...TZ_LIST])];
    let html = `<p class="tz-line"><span>Horarios en tu zona:</span><select id="tz-select" aria-label="Cambiar zona horaria">` + tzs.map((z) => `<option value="${z}"${z === S.tz ? ' selected' : ''}>${tzCity(z)} (${tzOffset(z)})</option>`).join('') + '</select></p>';
    if (!days.length) { bodyEl.innerHTML = html + '<p class="sched-note">No hay horarios libres en los próximos días. Pide que Antonio te llame.</p>'; bookBtn.disabled = true; bindTz(); return; }
    if (!S.day || !groups.has(S.day)) S.day = days[0];
    const first = S.slots[0];
    html += `<button type="button" class="next-chip" id="next-chip">Primer horario libre: <b>${relDay(first)} · ${fmt(first, S.tz, { hour: 'numeric', minute: '2-digit' })}</b></button>`;
    html += '<div class="days" role="group" aria-label="Día">' + days.map((k) => { const iso = groups.get(k)[0]; return `<button type="button" class="day" data-day="${k}" aria-pressed="${k === S.day}" aria-label="${fmt(iso, S.tz, { weekday: 'long', day: 'numeric', month: 'long' })}"><small>${fmt(iso, S.tz, { weekday: 'short' }).replace('.', '')}</small><b>${fmt(iso, S.tz, { day: 'numeric' })}</b><small>${fmt(iso, S.tz, { month: 'short' }).replace('.', '')}</small></button>`; }).join('') + '</div>';
    const times = groups.get(S.day); const compact = !S.expanded && times.length > 12;
    const shown = compact ? times.filter((iso, i) => iso === S.slot || i < 12) : times;
    html += '<div class="times" role="group" aria-label="Hora">' + shown.map((iso) => `<button type="button" class="time" data-slot="${iso}" aria-pressed="${iso === S.slot}">${fmt(iso, S.tz, { hour: 'numeric', minute: '2-digit' })}</button>`).join('') + '</div>';
    if (times.length > 12) html += `<button type="button" class="more-times" id="more-times">${S.expanded ? 'Ver menos horarios' : 'Ver todos los horarios'}</button>`;
    bodyEl.innerHTML = html; bookBtn.disabled = !S.slot; bindTz();
    $('#next-chip').addEventListener('click', () => { S.slot = first; S.day = dayKey(first, S.tz); render(); });
    $$('.day', bodyEl).forEach((b) => b.addEventListener('click', () => { S.day = b.dataset.day; S.slot = ''; render(); }));
    $$('.time', bodyEl).forEach((b) => b.addEventListener('click', () => { S.slot = b.dataset.slot; render(); bookBtn.focus({ preventScroll: true }); }));
    const mt = $('#more-times'); if (mt) mt.addEventListener('click', () => { S.expanded = !S.expanded; render(); });
  }
  function bindTz() { const sel = $('#tz-select'); if (sel) sel.addEventListener('change', () => { S.tz = sel.value; S.day = S.slot ? dayKey(S.slot, S.tz) : ''; render(); }); }

  let prefetch = null;
  function prefetchSlots() { const p = fetchSlots(); p.catch(() => { if (prefetch && prefetch.p === p) prefetch = null; }); prefetch = { at: Date.now(), p }; }
  async function loadSched(fresh) {
    const usable = !fresh && prefetch && Date.now() - prefetch.at < 5 * 60000;
    if (!usable) { bodyEl.innerHTML = '<div class="skeleton"></div><div class="skeleton"></div><div class="skeleton"></div>'; bookBtn.disabled = true; }
    try {
      const raw = await (usable ? prefetch.p : fetchSlots());
      const now = Date.now(), min = now + sc.min_notice_min * 60000, max = now + (sc.horizon_days + 0.5) * 86400000;
      S.slots = raw.filter((iso) => { const t = Date.parse(iso); return t >= min && t <= max; }).sort();
      if (S.slot && !S.slots.includes(S.slot)) S.slot = '';
      render();
    } catch (e) { bodyEl.innerHTML = `<p class="sched-note">${ERR.slots}</p>`; }
  }
  function startSched() {
    if (!DEMO && !schedLive) { thanks('skipped'); return; }
    $('#sched-demo').hidden = schedLive;
    show('sched'); loadSched();
  }
  function localIso(iso, tz) {
    const p = Object.fromEntries(new Intl.DateTimeFormat('en-CA', { timeZone: tz, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23' }).formatToParts(new Date(iso)).map((x) => [x.type, x.value]));
    const off = Math.round((Date.UTC(+p.year, +p.month - 1, +p.day, +p.hour, +p.minute, +p.second) - Date.parse(iso)) / 60000);
    const s = off >= 0 ? '+' : '-', a = Math.abs(off);
    return `${p.year}-${p.month}-${p.day}T${p.hour}:${p.minute}:${p.second}${s}${String(Math.floor(a / 60)).padStart(2, '0')}:${String(a % 60).padStart(2, '0')}`;
  }
  bookBtn.addEventListener('click', async () => {
    if (!S.slot) return;
    const label = bookBtn.textContent; bookBtn.disabled = true; bookBtn.textContent = 'Confirmando…';
    try {
      if (schedLive) await postJson(N8N.book, { lead_id: state.lead_id, booking_token: state.booking_token, start_utc: S.slot, timezone: S.tz, duration_min: sc.duration_min, event_id: state.event_id }, { retries: 1 });
      else await sleep(500);
      state.appointment_status = 'booked'; state.appointment_start_utc = S.slot; state.appointment_start_local = localIso(S.slot, S.tz);
      track('Schedule'); thanks('booked');
    } catch (err) {
      bookBtn.textContent = label;
      if (err.status === 409) { S.slot = ''; await loadSched(true); bodyEl.insertAdjacentHTML('afterbegin', `<p class="form-error" role="alert">${ERR.taken}</p>`); }
      else { bodyEl.insertAdjacentHTML('afterbegin', `<p class="form-error" role="alert">${ERR.send}</p>`); bookBtn.disabled = false; }
    }
  });
  skipBtn.addEventListener('click', () => {
    state.appointment_status = 'skipped';
    if (!DEMO) postJson(N8N.webhook, payload('schedule_skipped'), { retries: 1 }).catch(() => {});
    thanks('skipped');
  });

  function thanks(kind) {
    const name = fld('first_name').value.trim().split(' ')[0];
    $('#thanks-title').textContent = name ? `¡Listo, ${name}!` : '¡Listo!';
    const body = $('#thanks-body'), ics = $('#btn-ics');
    if (kind === 'booked') {
      body.textContent = `Tu llamada con Antonio quedó para el ${fmt(S.slot, S.tz, { weekday: 'long', day: 'numeric', month: 'long' })} a las ${fmt(S.slot, S.tz, { hour: 'numeric', minute: '2-digit' })} (hora ${tzCity(S.tz)}). Te va a llamar al número que dejaste.`;
      ics.hidden = false; ics.onclick = () => downloadIcs(S.slot);
    } else { body.textContent = 'Antonio te va a llamar lo antes posible al número que dejaste. Si prefieres, llámalo tú:'; ics.hidden = true; }
    show('thanks');
  }
  function downloadIcs(startIso) {
    const z = (iso) => new Date(iso).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
    const end = new Date(Date.parse(startIso) + sc.duration_min * 60000).toISOString();
    const ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Antonio Vera//ES', 'BEGIN:VEVENT', `UID:${state.lead_id}@antoniovera`, `DTSTAMP:${z(new Date().toISOString())}`, `DTSTART:${z(startIso)}`, `DTEND:${z(end)}`, 'SUMMARY:Llamada con Antonio Vera (primera casa)', 'DESCRIPTION:Antonio te llama al número que dejaste. Teléfono: 813-330-1223', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' })); a.download = 'llamada-antonio-vera.ics';
    document.body.appendChild(a); a.click(); a.remove();
  }
  pbar.style.width = '33%';
})();
