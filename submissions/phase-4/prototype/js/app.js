/* =========================================================
   app.js – Smart-Recovery portal (vanilla JS)
   Shared page shell, session state, audit log, customer
   journey and representative workflow.
   State is held in the browser's sessionStorage; there is no
   server component.
   ========================================================= */
'use strict';

(function () {
  const D = window.SLR_DATA;
  const CFG = window.SLR_CONFIG;
  const KEY = 'slr_state_v1';

  /* ===================== utilities ===================== */
  class Raw { constructor(s) { this.s = s; } toString() { return this.s; } }
  const raw = (s) => new Raw(String(s));
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const rend = (v) => (v instanceof Raw ? v.s : Array.isArray(v) ? v.map(rend).join('') : v === null || v === undefined || v === false ? '' : esc(v));
  const html = (st, ...v) => new Raw(st.reduce((a, s, i) => a + s + (i < v.length ? rend(v[i]) : ''), ''));
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  const pad = (n, w) => String(n).padStart(w, '0');
  const fmtGBP = (n) => '£' + Number(n).toLocaleString('en-GB', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const parseKey = (k) => { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d); };
  const fmtDate = (k) => parseKey(k).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
  const fmtDT = (iso) => new Date(iso).toLocaleString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit', second: '2-digit' });
  const go = (url) => { location.href = url; };

  const MSG_ICON = { ok: '✔', warn: '⚠', bad: '✖', info: 'ℹ' };
  const msg = (type, title, body) => html`<div class="msg msg-${type}" role="${type === 'bad' || type === 'warn' ? 'alert' : 'status'}"><span class="ico" aria-hidden="true">${MSG_ICON[type]}</span><div><strong>${title}</strong>${body || ''}</div></div>`;
  const badge = (type, text) => html`<span class="badge badge-${type}">${text}</span>`;
  const pending = (text = 'illustrative setting – awaiting approval') => html`<span class="note-pending">${text}</span>`;
  const view = (h) => { $('#view').innerHTML = String(h); };

  /* ===================== state ===================== */
  const newCorr = () => `CORR-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;
  /** Synthetic identifier for one submission attempt; kept across retries and repeated confirmation clicks. */
  const newSubmissionId = () => {
    let id;
    do { id = `SUB-${Math.random().toString(36).slice(2, 8).toUpperCase()}`; } while (S.promises.some((p) => p.submissionId === id));
    return id;
  };
  const freshJourney = () => ({ supportReason: null, caseId: null, enteredAmount: '', enteredDate: '', review: null, promiseRef: null, duplicate: false, verifyFail: null, blockedByHold: false, startedAt: null, validationAttempts: 0 });
  const freshSession = () => ({ id: null, status: 'none', customerId: null, verified: false, lastStep: 'Landing viewed', abandonLogged: false, expiredStage: null, expiredAt: null, routed: {} });

  function fresh() {
    return {
      corr: newCorr(), counters: { promise: 100, case: 2000, audit: 0, session: 0, abandon: 0 },
      session: freshSession(), journey: freshJourney(), promises: [], cases: D.seedCases(), abandonments: [], audit: [], once: {},
      staff: null, handoffNote: null,
    };
  }
  const load = () => { try { const r = JSON.parse(sessionStorage.getItem(KEY)); if (r && r.counters) return r; } catch (e) { /* ignore */ } return fresh(); };
  let S = load();
  const save = () => { try { sessionStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* ignore */ } };
  const reload = () => { S = load(); };
  const customer = () => D.CUSTOMERS.find((c) => c.id === S.session.customerId) || null;
  const customerOf = (id) => D.CUSTOMERS.find((c) => c.id === id) || null;
  const currentStaff = () => D.STAFF.find((s) => s.id === S.staff) || null;
  const caseById = (id) => S.cases.find((c) => c.id === id) || null;

  /* ===================== audit log ===================== */
  function audit(type, outcome, o = {}) {
    S.counters.audit += 1;
    S.audit.push({ id: `AUD-${pad(S.counters.audit, 4)}`, ts: new Date().toISOString(), actor: o.actor || 'System', type, ref: o.ref || S.corr, outcome, reason: o.reason || '', corr: S.corr });
    save();
  }
  function auditOnce(key, type, outcome, o) {
    const k = `${S.session.id || 'nosession'}:${key}`;
    if (S.once[k]) return;
    S.once[k] = true;
    audit(type, outcome, o);
  }

  /* ===================== customer session ===================== */
  const setStep = (label) => { if (S.session.status !== 'expired') { S.session.lastStep = label; save(); } };

  function startSession(customerId) {
    S.counters.session += 1;
    S.session = Object.assign(freshSession(), { id: `SES-${pad(S.counters.session, 3)}`, status: 'active', customerId, verified: true, lastStep: 'Identity verified' });
    S.journey = freshJourney();
    save();
  }
  function endCustomerSession() { S.session = freshSession(); S.journey = freshJourney(); S.handoffNote = null; save(); }

  /** Completing a transaction: clears temporary form state only. The session, promises, cases and audit events are untouched. */
  function returnToAccount() {
    reload();
    S.journey = freshJourney(); S.handoffNote = null; save();
    go('account-summary.html');
  }

  /** Explicit logout: ends the session. Saved promises, cases and audit events are kept. */
  function logoutCustomer() {
    reload();
    const cust = customer();
    audit('Customer log out', 'Session ended by customer', { ref: cust ? cust.account.maskedRef : S.corr, reason: 'Explicit log out; saved promises and cases kept' });
    endCustomerSession();
    go('index.html?loggedout=1');
  }

  const holdFor = (c) => (c ? S.cases.find((x) => x.accountId === c.id && x.compliance.flagged) || null : null);

  /** Protected customer pages: only a verified, active session may continue. */
  function guardCustomer(opts = {}) {
    reload();
    if (S.session.status === 'expired') { go('session-expired.html'); return false; }
    if (S.session.status !== 'active' || !customer()) { go('verification.html?needs=verify'); return false; }
    if (opts.hold !== false) {
      const hold = holdFor(customer());
      if (hold) {
        S.journey.supportReason = 'account-review'; S.journey.caseId = hold.id; S.journey.blockedByHold = true; save();
        auditOnce('hold-block', 'Self-service blocked', 'Blocked', { ref: hold.id, reason: 'Compliance/legal hold active – not cleared automatically' });
        go('assisted-support.html');
        return false;
      }
    }
    return true;
  }

  /** Promise capture is only available to a verified, eligible customer with a confirmed overdue balance. */
  function guardEligible() {
    if (!guardCustomer()) return false;
    const c = customer(), st = c.account.balanceState;
    if (st === 'settled') { go('no-overdue-balance.html'); return false; }
    if (exceptionFor(c)) { if (!autoRoute(c)) go('account-summary.html'); return false; }
    return true;
  }

  /** The assisted-service exception for a verified account, or null. Settled accounts never create one. */
  function exceptionFor(c) {
    if (c.account.balanceState === 'uncertain') return 'uncertain-balance';
    if (c.account.balanceState === 'outstanding' && c.eligibility === 'ineligible') return 'ineligible';
    if (c.account.balanceState === 'outstanding' && c.eligibility !== 'eligible') return 'unknown-eligibility';
    return null;
  }

  /** Starts the shared assisted-service hand-off once per session for an assessed exception; later visits show the restricted state instead. Returns true when it is navigating away. */
  function autoRoute(c) {
    const code = exceptionFor(c);
    if (!code) return false;
    S.session.routed = S.session.routed || {};
    if (S.session.routed[code]) return false;
    S.session.routed[code] = true; save();
    const a = c.account, known = a.balanceState !== 'uncertain';
    if (code !== 'uncertain-balance') auditOnce('eligibility', 'Eligibility decision', code === 'ineligible' ? 'Not eligible' : 'Unknown – treated as not eligible', { ref: a.maskedRef });
    audit('Automatic assisted-service routing', `Initiated – ${D.REASONS[code].label}`, { ref: a.maskedRef, reason: 'Exception assessed; self-service promise blocked; routed to the existing representative queue without a customer request' });
    const decision = code === 'uncertain-balance' ? 'balance uncertain' : code === 'ineligible' ? 'not eligible' : 'eligibility unknown';
    const unknown = code === 'uncertain-balance' ? 'Unknown: current account status, overdue balance and eligibility (not assessed)'
      : code === 'ineligible' ? 'Unknown: the specific ineligibility criterion (rules not approved, none shown to the customer)'
        : 'Unknown: eligibility result (could not be determined)';
    routeToSupport(code, { extra: [
      'Hand-off initiated automatically by the portal (no customer request)',
      `Journey steps: identity verified → account summary evaluated → ${decision} → promise capture blocked → hand-off created`,
      'Customer did: verified identity only; made no assistance request',
      'Customer saw: the assisted-support page with the reason, this case reference and “Return to my account”; no response time was promised',
      known ? `Account status: ${a.status}` : 'Account status: unavailable – not shown',
      known ? `Overdue balance: ${fmtGBP(a.overdueBalance)} (confirmed)` : 'Overdue balance: unavailable – no figure shared',
      unknown,
    ] });
    return true;
  }

  function ensureActive() {
    reload();
    if (S.session.status !== 'active') {
      audit('Submission blocked', 'Blocked', { reason: 'Session not active – submission refused' });
      go('session-expired.html');
      return false;
    }
    return true;
  }

  /** Ends the session after inactivity. The last step is recorded once; nothing is saved or sent. */
  function expireSession(stage, opts = {}) {
    reload();
    if (S.session.abandonLogged) { go('session-expired.html'); return; }
    if (opts.completed) {
      // Idle after finishing a transaction: end the session without logging an abandonment.
      S.session.status = 'expired'; S.session.abandonLogged = true; S.session.expiredStage = stage; S.session.expiredAt = new Date().toISOString();
      S.journey = freshJourney(); S.handoffNote = null;
      audit('Session expiry', 'Session ended', { reason: `Inactivity after: ${stage}. Saved promises and cases kept` });
      save();
      go('session-expired.html');
      return;
    }
    const verified = S.session.status === 'active' && S.session.verified === true;
    S.counters.abandon += 1;
    const rec = { id: `ABN-${pad(S.counters.abandon, 3)}`, stage, lastStep: S.session.lastStep, verified, at: new Date().toISOString() };
    S.session.status = 'expired'; S.session.abandonLogged = true; S.session.expiredStage = stage; S.session.expiredAt = rec.at;
    S.abandonments.push(rec);
    S.journey = freshJourney();
    audit('Session expiry', 'Session ended', { ref: rec.id, reason: `Inactivity at: ${stage}` });
    audit('Abandonment recorded', `Last completed step: ${rec.lastStep} (recorded once)`, { ref: rec.id, reason: 'No promise saved; no reminder sent' });
    save();
    go('session-expired.html');
  }

  function watchInactivity(stage, opts) {
    let last = Date.now();
    const bump = () => { last = Date.now(); };
    ['click', 'keydown', 'pointerdown', 'input', 'touchstart'].forEach((e) => document.addEventListener(e, bump, { passive: true }));
    setInterval(() => { if (Date.now() - last >= CFG.inactivityTimeoutMs) expireSession(stage, opts); }, 1000);
  }

  /* ===================== hand-off / cases ===================== */
  function newCase(o) {
    S.counters.case += 1;
    return Object.assign({
      id: `CASE-${S.counters.case}`, correlationId: S.corr, source: 'journey', status: 'New – awaiting acceptance', owner: null,
      acceptance: 'Not accepted', acceptedBy: null, acceptedAt: null, pendingTransfer: null, followUpDue: null, createdAt: new Date().toISOString(),
      handoff: { delivery: 'delivered', attempts: [] },
      referral: { status: 'none', recipient: 'Collections manager', requiredAction: '', deadline: null, attempts: [], deliveryPlan: [] },
      compliance: { flagged: false, reason: null, flaggedAt: null, owner: null, status: null }, notes: [],
    }, o);
  }

  function attemptHandoff(c) {
    const cust = customerOf(c.accountId);
    const fail = !!(cust && cust.handoff === 'fail');
    const n = c.handoff.attempts.length + 1;
    c.handoff.attempts.push({ n, at: new Date().toISOString(), outcome: fail ? 'Not delivered' : 'Delivered to representative worklist' });
    c.handoff.delivery = fail ? 'failed' : 'delivered';
    c.status = fail ? 'Hand-off delivery failed – outstanding' : c.reasonCode === 'save-uncertain' ? 'Awaiting reconciliation – promise write unconfirmed' : 'New – awaiting acceptance';
    audit('Hand-off attempt', fail ? 'Failed – case remains outstanding' : 'Delivered (not yet accepted)', { ref: c.id, reason: D.REASONS[c.reasonCode] ? D.REASONS[c.reasonCode].label : c.reasonCode });
  }

  /** Appends journey context lines that the case does not already hold. Existing owner, follow-up and history are untouched. */
  function appendContext(c, lines) {
    const fresh = lines.filter((l) => !c.context.includes(l));
    c.context = c.context.concat(fresh);
    return fresh.length;
  }

  /** Finds or creates the case for this account and concern and returns it, without navigating. */
  function findOrCreateCase(code, opts = {}) {
    const r = D.REASONS[code], cust = customer();
    const repeatLine = `Repeat request from verified portal session ${S.session.id}`;
    const incoming = r.context.concat(opts.extra || []);
    // An open case for the same account and concern is reused whatever its source (seeded or journey). Cases under a compliance flag or already in standard assistance are not matched.
    const sameConcern = S.cases.filter((x) => x.accountId === cust.id && x.reasonCode === code && !x.compliance.flagged && !/Standard assistance/.test(x.status));
    const reviewCase = sameConcern.find((x) => x.matchReview);
    const matches = sameConcern.filter((x) => !x.matchReview);
    let c = reviewCase || (matches.length === 1 ? matches[0] : null);
    if (c) {
      const n = appendContext(c, incoming.concat(repeatLine));
      audit('Support request', 'Existing case reused – no new case created', { ref: c.id, reason: `${r.label}; ${n} context item${n === 1 ? '' : 's'} appended; owner, follow-up and history unchanged` });
    } else if (matches.length > 1) {
      // No production matching policy exists: more than one case could match, so a representative must decide.
      c = newCase({ accountId: cust.id, accountRef: cust.account.maskedRef, reasonCode: code, stage: opts.stage || r.stage, matchReview: true,
        context: incoming.concat(`Case matching needs assisted review: ${matches.map((m) => m.id).join(', ')} are all open for this account and concern`) });
      attemptHandoff(c);
      S.cases.push(c);
      audit('Support request', 'Ambiguous match – case created for assisted review; no existing case merged', { ref: c.id, reason: `${r.label}; candidates ${matches.map((m) => m.id).join(', ')}` });
    } else {
      c = newCase({ accountId: cust.id, accountRef: cust.account.maskedRef, reasonCode: code, stage: opts.stage || r.stage, context: incoming });
      attemptHandoff(c);
      S.cases.push(c);
      audit('Support request', 'Case created', { ref: c.id, reason: r.label });
    }
    save();
    return c;
  }

  function routeToSupport(code, opts = {}) {
    const c = findOrCreateCase(code, opts);
    S.journey.supportReason = code; S.journey.caseId = c.id; S.journey.blockedByHold = false; save();
    go('assisted-support.html');
  }

  /* ===================== promise validation and saving ===================== */
  function validatePromise(amountStr, dateStr) {
    const errors = {}, ruleErrors = [];
    const a = (amountStr || '').trim().replace(/^£/, '').replace(/,/g, '');
    let amount = null, date = null, basic = false;
    if (!a) { errors.amount = 'Enter the amount you intend to pay.'; basic = true; }
    else if (!/^-?\d+(\.\d{1,2})?$/.test(a)) { errors.amount = 'Enter the amount as numbers only, for example 150 or 150.50.'; basic = true; }
    else { amount = Number(a); if (amount <= 0) { errors.amount = 'The amount must be more than £0.00.'; amount = null; basic = true; } }
    const d = (dateStr || '').trim();
    if (!d) { errors.date = 'Enter the date you intend to pay.'; basic = true; }
    else if (!/^\d{1,2}\/\d{1,2}\/\d{4}$/.test(d)) { errors.date = 'Enter the date as DD/MM/YYYY, for example 25/12/2026.'; basic = true; }
    else {
      const [dd, mm, yy] = d.split('/').map(Number), t = new Date(yy, mm - 1, dd);
      if (t.getFullYear() !== yy || t.getMonth() !== mm - 1 || t.getDate() !== dd) { errors.date = 'That date doesn’t exist. Enter it as DD/MM/YYYY.'; basic = true; }
      else date = t;
    }
    const bal = customer().account.overdueBalance;
    if (amount !== null) {
      if (amount < CFG.promise.minAmount) { errors.amount = `The amount must be at least ${fmtGBP(CFG.promise.minAmount)}.`; ruleErrors.push('minimum amount'); }
      else if (CFG.promise.maxAmountIsOverdueBalance && bal !== null && amount > bal) { errors.amount = `The amount can’t be more than your overdue balance (${fmtGBP(bal)}).`; ruleErrors.push('maximum amount'); }
    }
    if (date) {
      const today = new Date(); today.setHours(0, 0, 0, 0);
      const max = new Date(today.getTime() + CFG.promise.maxDaysAhead * 86400000);
      if (date < today) { errors.date = 'The date can’t be in the past.'; ruleErrors.push('date in the past'); }
      else if (date > max) { errors.date = `The date must be within ${CFG.promise.maxDaysAhead} days from today.`; ruleErrors.push('date too far ahead'); }
    }
    const iso = date ? `${date.getFullYear()}-${pad(date.getMonth() + 1, 2)}-${pad(date.getDate(), 2)}` : null;
    return { errors, ruleErrors, basic, amount, iso, ok: !Object.keys(errors).length };
  }

  /** Returns { outcome: 'saved' | 'duplicate' | 'failed' | 'uncertain', promise? }. Failed or uncertain writes create no promise record.
   *  A repeat is recognised only by the submission identifier already recorded, never by matching amount and date. */
  function savePromise(review) {
    const cust = customer();
    const existing = S.promises.find((p) => p.submissionId === review.submissionId);
    if (existing) {
      audit('Duplicate submission', 'Original reference returned – no new promise created', { ref: existing.ref, reason: `Submission ${review.submissionId} already recorded` });
      return { outcome: 'duplicate', promise: existing };
    }
    // An unconfirmed write must be reconciled (outside this prototype) before any further write is attempted.
    const unreconciled = S.cases.find((x) => x.source === 'journey' && x.accountId === cust.id && x.reasonCode === 'save-uncertain');
    if (unreconciled) {
      audit('Promise save', 'Blocked – earlier write unconfirmed; reconciliation required', { ref: unreconciled.id, reason: `Submission ${review.submissionId}: no further write until the earlier uncertain write is reconciled` });
      return { outcome: 'blocked' };
    }
    if (cust.save === 'fail') {
      audit('Promise save', 'Failed – not recorded', { reason: `Submission ${review.submissionId}: persistence not confirmed; no confirmation shown` });
      return { outcome: 'failed' };
    }
    if (cust.save === 'uncertain') {
      audit('Promise save', 'Uncertain – awaiting reconciliation; not treated as recorded', { reason: `Submission ${review.submissionId}: write could not be confirmed; no confirmation shown` });
      return { outcome: 'uncertain' };
    }
    S.counters.promise += 1;
    const promise = { ref: `PTP-${pad(S.counters.promise, 6)}`, submissionId: review.submissionId, customerId: cust.id, accountRef: cust.account.maskedRef, amount: review.amount, date: review.iso, submittedAt: new Date().toISOString(), startedAt: S.journey.startedAt || null };
    S.promises.push(promise);
    audit('Promise save', 'Saved (a promise, not a payment)', { ref: promise.ref, reason: `Submission ${review.submissionId}` });
    return { outcome: 'saved', promise };
  }

  /* ===================== shell ===================== */
  function renderShell() {
    const b = document.body, area = b.dataset.area || 'customer';
    const skip = document.createElement('a'); skip.className = 'skip-link'; skip.href = '#main'; skip.textContent = 'Skip to main content';
    const staff = currentStaff();
    const loggedIn = area !== 'staff' && S.session.status === 'active' && !!customer();
    const top = document.createElement('div');
    top.innerHTML = html`<header class="site-header ${area === 'staff' ? 'staff-header' : ''}"><div class="header-inner">
        <a class="brand" href="${area === 'staff' ? (staff ? 'representative-dashboard.html' : 'staff-sign-in.html') : 'index.html'}"><span class="brand-mark" aria-hidden="true">LT</span>
          <span>Legacy Trust Bank<small>${area === 'staff' ? 'Representative workspace' : 'Smart-Recovery portal'}</small></span></a>
        ${area === 'staff'
          ? html`<nav class="header-right" aria-label="Representative workspace">${staff ? html`<a href="representative-dashboard.html">Worklist</a> · <a href="manager-referral.html">Manager referral</a> · <a href="compliance-review.html">Compliance</a> · <a href="pilot-metrics.html">Reports</a> · ${staff.name} · <a href="#" id="staff-signout">Sign out</a>` : ''}</nav>`
          : html`<span class="header-right"><a href="index.html#support">Need help?</a>${loggedIn ? html` <button type="button" class="logout-btn" id="customer-logout">Log out</button>` : ''}</span>`}
      </div></header>`;
    document.body.prepend(skip, top);
    const so = $('#staff-signout');
    if (so) so.addEventListener('click', (e) => { e.preventDefault(); audit('Staff sign-out', 'Signed out', { actor: staff.name }); S.staff = null; save(); go('staff-sign-in.html'); });
    const lo = $('#customer-logout');
    if (lo) lo.addEventListener('click', logoutCustomer);

    const foot = document.createElement('div');
    foot.innerHTML = html`<div class="footer"><p>${area === 'staff'
      ? 'Representative workspace. Case actions are recorded in the audit log.'
      : 'Legacy Trust Bank. If you need help at any point, use the contact details on your statements.'}</p></div>`;
    document.body.append(foot);
    window.addEventListener('pageshow', (e) => { if (e.persisted) location.reload(); }); // re-run access checks after Back/Forward
  }

  /* ===================== customer pages ===================== */
  const Pages = {};

  /* ---- Landing ---- */
  Pages.S01 = () => {
    if (S.session.status === 'expired') endCustomerSession(); // a fresh visit starts a fresh session
    if (S.session.status === 'none') setStep('Landing viewed');
    if (new URLSearchParams(location.search).has('loggedout') && S.session.status === 'none') {
      $('#view').insertAdjacentHTML('afterbegin', String(msg('ok', 'You have been logged out', html`<p>Verify again to see your account.</p>`)));
    }
  };

  /* ---- Identity verification ---- */
  Pages.S02 = () => {
    const needs = new URLSearchParams(location.search).get('needs');
    reload();
    if (S.session.status === 'expired') { go('session-expired.html'); return; }
    if (S.session.status === 'active' && customer()) { go('account-summary.html'); return; }
    view(html`
      <h1 id="page-title">Confirm who you are</h1>
      <p class="muted">We need to check it’s you before we show any account details.</p>
      ${needs ? msg('info', 'Please verify first', html`<p>You need to confirm your identity before you can see that page.</p>`) : ''}
      <form id="verify-form" class="card" novalidate>
        <div class="field"><label for="v-ref">Account reference</label><input id="v-ref" type="text" autocomplete="off" aria-describedby="v-ref-err"><p class="field-error" id="v-ref-err" hidden></p></div>
        <div class="field"><label for="v-name">Family name</label><input id="v-name" type="text" autocomplete="off" aria-describedby="v-name-err"><p class="field-error" id="v-name-err" hidden></p></div>
        <div class="field"><label for="v-word">Security word</label><input id="v-word" type="password" autocomplete="off" aria-describedby="v-word-err"><p class="field-error" id="v-word-err" hidden></p></div>
        <div class="btn-row"><button type="submit" class="btn btn-primary">Verify</button>
          <a class="btn btn-secondary" href="index.html#support">General support</a></div>
      </form>`);
    const val = { ref: $('#v-ref'), name: $('#v-name'), word: $('#v-word') };
    $('#verify-form').addEventListener('submit', (e) => {
      e.preventDefault();
      let ok = true;
      [['ref', 'Enter your account reference.'], ['name', 'Enter your family name.'], ['word', 'Enter your security word.']].forEach(([k, m]) => {
        const empty = !val[k].value.trim(), err = $(`#v-${k}-err`);
        err.hidden = !empty; err.textContent = empty ? m : ''; val[k].classList.toggle('is-invalid', empty); if (empty) { val[k].setAttribute('aria-invalid', 'true'); ok = false; } else { val[k].removeAttribute('aria-invalid'); }
      });
      if (!ok) { $('#verify-form input.is-invalid').focus(); return; }
      reload();
      const cust = D.CUSTOMERS.find((c) => c.ref === val.ref.value.trim().toUpperCase());
      const match = cust && cust.familyName.toLowerCase() === val.name.value.trim().toLowerCase() && cust.word === val.word.value.trim().toUpperCase();
      const outcome = !match ? 'failed' : cust.verification === 'unavailable' ? 'unavailable' : 'ok';
      // Details are compared and then discarded – never stored or logged.
      if (outcome === 'ok') {
        startSession(cust.id);
        audit('Verification', 'Verified', { ref: cust.account.maskedRef, reason: 'Details matched' });
        go('account-summary.html');
      } else {
        S.journey.verifyFail = outcome; save();
        audit('Verification', outcome === 'unavailable' ? 'Unavailable – treated as failed' : 'Failed', { ref: 'Unverified user', reason: outcome === 'unavailable' ? 'Verification service unavailable' : 'Details not verified; no account data disclosed' });
        go('verification-failed.html');
      }
    });
  };

  /* ---- Verification failed ---- */
  Pages.S08 = () => {
    reload();
    if (S.journey.verifyFail === 'unavailable') { const n = $('#unavailable-note'); if (n) n.hidden = false; }
  };

  /* ---- Account summary ---- */
  Pages.S03 = () => {
    if (!guardCustomer()) return;
    const c = customer(), a = c.account;
    setStep('Account summary viewed');
    auditOnce('summary', 'Balance decision', `Balance state: ${a.balanceState}`, { ref: a.maskedRef, reason: a.balanceState === 'uncertain' ? 'Balance missing, inconsistent or uncertain – no figure shown' : a.balanceState === 'settled' ? 'Confirmed settled – no collections action' : 'Confirmed overdue balance' });
    if (autoRoute(c)) return;
    const blocked = exceptionFor(c);
    const promises = S.promises.filter((p) => p.customerId === c.id);
    const requests = S.cases.filter((x) => x.accountId === c.id && !x.compliance.flagged);
    const requestStatus = (x) => (x.handoff.delivery === 'failed' ? badge('bad', 'Not confirmed as received – outstanding') : x.acceptance === 'Accepted' ? badge('info', 'With a representative') : badge('warn', 'Passed to representatives – not yet accepted'));
    const known = a.balanceState !== 'uncertain';
    const next = a.balanceState === 'outstanding' && !blocked
      ? html`<a class="btn btn-primary" href="choose-action.html" id="next-btn">Continue</a>`
      : a.balanceState === 'settled'
        ? html`<a class="btn btn-primary" href="no-overdue-balance.html" id="next-btn">Continue</a>`
        : '';
    view(html`
      <ol class="steps" aria-label="Progress"><li class="done">Verified</li><li class="current">Your account</li><li>Choose what to do</li></ol>
      <h1 id="page-title">Your account</h1>
      <div class="card"><dl class="kv">
        <dt>Account reference</dt><dd>${a.maskedRef}</dd>
        <dt>Name</dt><dd>${a.displayName}</dd>
        <dt>Account status</dt><dd>${known ? a.status : badge('warn', 'Unavailable')}</dd>
        <dt>Overdue balance</dt><dd>${known ? html`<span class="amount">${fmtGBP(a.overdueBalance)}</span>${a.balanceState === 'settled' ? html` <span class="muted">(confirmed – nothing overdue)</span>` : ''}` : html`<span class="amount">Unavailable</span>`}</dd>
      </dl></div>
      ${known ? '' : msg('warn', 'We can’t show a reliable balance right now', html`<p>We don’t want to show you a figure that might be wrong. We’ve asked a representative to check this, and your request is listed below.</p>`)}
      ${blocked && known ? msg('info', 'Online promises aren’t available for this account', html`<p>${D.REASONS[blocked].customer} Your request is listed below.</p>`) : ''}
      <div class="card"><h2>Payments and promises on this account</h2>
        ${a.lastPayment ? html`<p><strong>${fmtGBP(a.lastPayment.amount)}</strong> on ${fmtDate(a.lastPayment.date)} — ${badge('ok', 'Confirmed payment')}</p>` : html`<p class="muted">No confirmed payments are shown for this account.</p>`}
        ${promises.map((p) => html`<p><strong>${fmtGBP(p.amount)}</strong> intended for ${fmtDate(p.date)} — ${badge('info', 'Promise to pay')} <span class="muted small">Ref ${p.ref}. A promise is not a payment.</span></p>`)}
        ${promises.length ? html`<p class="muted small">A promise doesn’t change your overdue balance.</p>` : ''}
      </div>
      ${requests.length ? html`<div class="card"><h2>Support requests</h2>
        ${requests.map((x) => html`<p><strong>${x.id}</strong> — ${(D.REASONS[x.reasonCode] || { label: x.reasonCode }).label} ${requestStatus(x)}${x.reasonCode === 'save-failed' ? html` <span class="muted small">The promise was not recorded.</span>` : x.reasonCode === 'save-uncertain' ? html` <span class="muted small">We could not confirm whether the promise was recorded. A representative will review this before you submit another promise.</span>` : ''}</p>`)}
      </div>` : ''}
      <div class="btn-row">${next}<a class="btn btn-secondary" href="index.html#support">General support</a></div>`);
  };

  /* ---- No overdue balance ---- */
  Pages.S09 = () => {
    if (!guardCustomer()) return;
    if (customer().account.balanceState !== 'settled') { go('account-summary.html'); return; }
    setStep('No overdue balance shown');
    auditOnce('settled', 'Collections action decision', 'No collections action', { ref: customer().account.maskedRef, reason: 'Confirmed settled or zero overdue balance; no promise or case created' });
    $('#finish').addEventListener('click', returnToAccount);
  };

  /* ---- Eligibility and choose next action ---- */
  Pages.S04 = () => {
    if (!guardCustomer()) return;
    const cust = customer(), st = cust.account.balanceState;
    if (st === 'settled') { go('no-overdue-balance.html'); return; }
    // Blocked accounts are assessed on the account summary; here a repeat visit shows the restricted state there.
    if (exceptionFor(cust)) { if (!autoRoute(cust)) go('account-summary.html'); return; }
    setStep('Eligibility assessed');
    auditOnce('eligibility', 'Eligibility decision', 'Eligible', { ref: cust.account.maskedRef });
    view(html`
      <ol class="steps" aria-label="Progress"><li class="done">Verified</li><li class="done">Your account</li><li class="current">Choose what to do</li></ol>
      <h1 id="page-title">What would you like to do?</h1>
      <p class="muted">Choose the option that suits you. Nothing is paid or committed by choosing.</p>
      <div class="grid-2">
        <div class="card"><h2>Make a promise to pay</h2><p>Tell us how much you intend to pay and when. We’ll record it. <strong>No money is taken.</strong></p>
          <a class="btn btn-primary" id="promise-btn" href="promise-to-pay.html">Make a promise to pay</a></div>
        <div class="card"><h2>Ask about payment plans</h2><p>Find out what support is available for spreading payments.</p>
          <a class="btn btn-secondary" id="plan-btn" href="payment-plan-unavailable.html">Ask about payment plans</a></div>
      </div>
      <div class="card"><h2>Request help from a representative</h2>
        <form id="help-form"><fieldset><legend class="sr-only">Tell us what you need help with</legend>
          <label class="radio"><input type="radio" name="why" value="general-help" checked> I’d like to speak to someone</label>
          <label class="radio"><input type="radio" name="why" value="hardship"> I’m finding it hard to pay (financial difficulty or vulnerability)</label>
          <label class="radio"><input type="radio" name="why" value="dispute"> I don’t think this balance is right</label></fieldset>
          <button type="submit" class="btn btn-secondary">Request assistance</button></form></div>`);
    $('#promise-btn').addEventListener('click', () => {
      // A new promise from the menu is a new submission attempt, not a repeat of one already recorded.
      if (S.journey.review && S.promises.some((p) => p.submissionId === S.journey.review.submissionId)) { S.journey.review = null; S.journey.duplicate = false; }
      setStep('Action selected: promise-to-pay');
    });
    $('#help-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const why = $('input[name=why]:checked').value;
      setStep(`Action selected: request assistance (${why})`);
      routeToSupport(why);
    });
  };

  /* ---- Payment plans unavailable ---- */
  Pages.S10 = () => {
    if (!guardCustomer()) return;
    const cust = customer(), a = cust.account;
    if (a.balanceState === 'settled') { go('no-overdue-balance.html'); return; }
    if (exceptionFor(cust)) { if (!autoRoute(cust)) go('account-summary.html'); return; }
    setStep('Payment plan information viewed');
    auditOnce('plans', 'Payment plan enquiry', 'Self-service plans unavailable explained', { ref: a.maskedRef });
    // P01 (approved 11 December 2026): selecting the enquiry is itself the request for assistance. Evaluated once per session; later visits show the existing case.
    S.session.routed = S.session.routed || {};
    let c = S.session.routed['plan-enquiry'] ? caseById(S.session.routed['plan-enquiry']) : null;
    if (!c) {
      audit('Automatic assisted-service routing', 'Initiated – payment-plan enquiry', { ref: a.maskedRef, reason: 'Customer selected the payment-plan enquiry; plans unavailable online; routed to the existing representative queue without a second assistance request' });
      c = findOrCreateCase('plan-enquiry', { extra: [
        'Hand-off initiated automatically by the portal: the payment-plan enquiry is the request (no second assistance request)',
        'Journey steps: identity verified → account summary viewed → next-action choice → payment-plan enquiry selected → plans-unavailable explanation shown → hand-off created',
        'Customer did: selected the payment-plan enquiry and made no further request',
        'Customer saw: the plans-unavailable page with this case reference, its delivery status and next steps; no response time was promised',
        `Account status: ${a.status}`, `Overdue balance: ${fmtGBP(a.overdueBalance)} (confirmed)`,
        'Unknown: payment preferences and affordability (not requested; no plan details collected)',
      ] });
      S.session.routed['plan-enquiry'] = c.id; save();
    }
    const failed = c.handoff.delivery === 'failed', accepted = c.acceptance === 'Accepted';
    view(html`
      <h1 id="page-title">Payment plans</h1>
      ${msg('info', 'Payment plans aren’t available online', html`<p>Payment plans are not currently available through self-service, so we can’t set one up or show you a schedule here.</p>`)}
      ${failed
        ? msg('bad', 'Your enquiry is still outstanding', html`<p>We started an assisted review of your payment-plan enquiry, but we could not confirm that it reached a representative. We have <strong>not</strong> treated it as received. Please use general support and quote reference <strong>${c.id}</strong>.</p>`)
        : accepted
          ? msg('ok', 'Your enquiry is already with a representative', html`<p>You don’t need to ask again. We can’t give you a response time.</p>`)
          : msg('ok', 'Your enquiry has started an assisted review', html`<p>We’ve passed it to our representatives’ worklist and a representative will pick up this case. It hasn’t been accepted yet, so we can’t give you a response time. You don’t need to ask again.</p>`)}
      <div class="card"><h2>Your enquiry</h2><dl class="kv">
        <dt>Case reference</dt><dd>${c.id}</dd><dt>Reason</dt><dd>payment-plan enquiry</dd>
        <dt>Request status</dt><dd>${failed ? badge('bad', 'Delivery not confirmed – outstanding') : accepted ? badge('info', 'Delivered – accepted by a representative') : badge('warn', 'Delivered – not yet accepted')}</dd></dl></div>
      <div class="card"><h2>What happens next</h2><ul>
        <li>${failed ? 'Your enquiry stays open on our side, but we can’t confirm a representative has seen it.' : 'A representative reviews the case once it has been accepted. We can’t say when.'}</li>
        <li>You can return to your account at any time. This request is listed there.</li>
        <li>For anything urgent, use the contact details on your statements, or call <strong>${CFG.placeholderSupportPhone}</strong> <span class="small muted">${CFG.placeholderSupportNote}</span>.</li></ul></div>
      ${failed ? html`<div class="btn-row"><button type="button" class="btn btn-primary" id="retry-handoff">Try sending again</button></div>` : ''}
      <div class="btn-row"><button type="button" class="btn ${failed ? 'btn-secondary' : 'btn-primary'}" id="finish">Return to my account</button><a class="btn btn-secondary" href="choose-action.html">Go back</a></div>`);
    $('#finish').addEventListener('click', returnToAccount);
    const retry = $('#retry-handoff');
    if (retry) retry.addEventListener('click', () => { attemptHandoff(c); save(); location.reload(); });
  };

  /* ---- Promise-to-pay capture ---- */
  Pages.S05 = () => {
    if (!guardEligible()) return;
    const cust = customer();
    setStep('Promise page opened');
    if (!S.journey.startedAt) { S.journey.startedAt = new Date().toISOString(); save(); }
    let saving = false;
    const render = (errs) => {
      if (S.journey.review) return renderReview();
      const e = errs || {};
      const listed = Object.entries(e).filter(([k]) => !k.startsWith('__'));
      const used = S.journey.validationAttempts || 0, maxTries = CFG.validation.maxCorrectionAttempts, left = Math.max(maxTries - used, 0);
      view(html`
        <ol class="steps" aria-label="Progress"><li class="done">Verified</li><li class="done">Choose what to do</li><li class="current">Your promise</li><li>Review</li><li>Recorded</li></ol>
        <h1 id="page-title">Make a promise to pay</h1>
        ${msg('info', 'No money will be taken', html`<p>A promise is a note of what you intend to pay and when. It is <strong>not a payment</strong>. You’ll pay in the usual way.</p>`)}
        ${listed.length ? html`<div class="msg msg-bad" role="alert" tabindex="-1" id="err-summary"><span class="ico" aria-hidden="true">✖</span><div><strong>Please check your promise</strong><ul>${listed.map(([k, m]) => html`<li><a href="#p-${k}">${m}</a></li>`)}</ul><p>Correction attempt ${used} of ${maxTries}. You have ${left} attempt${left === 1 ? '' : 's'} left before a representative reviews this with you.</p></div></div>` : used ? html`<p class="muted small" id="attempts-note">Correction attempts used: ${used} of ${maxTries}.</p>` : ''}
        <form id="promise-form" class="card" novalidate>
          <div class="field"><label for="p-acct">Account reference</label><input id="p-acct" type="text" value="${cust.account.maskedRef}" readonly aria-readonly="true"></div>
          <div class="field"><label for="p-amount">Amount you intend to pay (GBP)</label>
            <div class="input-prefix"><span aria-hidden="true">£</span><input id="p-amount" type="text" inputmode="decimal" autocomplete="off" value="${S.journey.enteredAmount}" aria-describedby="p-amount-hint ${e.amount ? 'p-amount-err' : ''}" ${e.amount ? raw('aria-invalid="true" class="is-invalid"') : ''}></div>
            <p class="hint" id="p-amount-hint">For example 150 or 150.50.</p>${e.amount ? html`<p class="field-error" id="p-amount-err">${e.amount}</p>` : ''}</div>
          <div class="field"><label for="p-date">Date you intend to pay</label>
            <input id="p-date" type="text" inputmode="numeric" autocomplete="off" placeholder="DD/MM/YYYY" value="${S.journey.enteredDate}" aria-describedby="p-date-hint ${e.date ? 'p-date-err' : ''}" ${e.date ? raw('aria-invalid="true" class="is-invalid"') : ''}>
            <p class="hint" id="p-date-hint">Use DD/MM/YYYY, for example 25/12/2026.</p>${e.date ? html`<p class="field-error" id="p-date-err">${e.date}</p>` : ''}</div>
          <div class="btn-row"><button type="submit" class="btn btn-primary">Review my promise</button><a class="btn btn-secondary" href="choose-action.html">Back</a></div>
        </form>`);
      const amt = $('#p-amount'), dt = $('#p-date');
      const remember = () => { S.journey.enteredAmount = amt.value; S.journey.enteredDate = dt.value; if (amt.value.trim()) S.session.lastStep = 'Promise amount entered (not submitted)'; save(); };
      amt.addEventListener('input', remember); dt.addEventListener('input', remember);
      if ($('#err-summary')) $('#err-summary').focus();
      $('#promise-form').addEventListener('submit', (ev) => {
        ev.preventDefault();
        if (!ensureActive()) return;
        remember();
        const clearDraft = () => { S.journey.validationAttempts = 0; S.journey.enteredAmount = ''; S.journey.enteredDate = ''; save(); };
        if (!cust.rulesAvailable) {
          audit('Promise validation', 'Rules unavailable – submission blocked and routed to assisted review', { ref: cust.account.maskedRef, reason: 'Validation rules could not be applied' });
          clearDraft();
          routeToSupport('failed-validation', { extra: ['Validation rules were unavailable. Entered values were not retained and are NOT a saved promise.'] });
          return;
        }
        const v = validatePromise(amt.value, dt.value);
        if (!v.ok) {
          if (v.basic) {
            // Missing or malformed input: allow correction, up to the illustrative limit. Only distinct submissions count.
            S.journey.validationAttempts = (S.journey.validationAttempts || 0) + 1; save();
            const n = S.journey.validationAttempts, max = CFG.validation.maxCorrectionAttempts, fields = Object.keys(v.errors).join(', ');
            if (n >= max) {
              audit('Promise validation', 'Correction attempts exhausted – submission blocked and routed to assisted review', { ref: cust.account.maskedRef, reason: `Attempt ${n} of ${max} (illustrative limit); fields needing correction: ${fields}; entered values not retained` });
              clearDraft();
              routeToSupport('validation-attempts', { extra: [`Validation attempts used: ${n} of ${max} (illustrative limit, not approved)`, `Fields still needing correction: ${fields}`, 'Entered values were not retained and are NOT a saved promise'] });
              return;
            }
            audit('Promise validation', `Rejected – correctable (attempt ${n} of ${max})`, { ref: cust.account.maskedRef, reason: `Missing or malformed input in: ${fields}; rule version: none (illustrative, unapproved rules); entered values not retained` });
            render(v.errors);
            return;
          }
          // Well-formed input that breaks a business rule: block and route with the specific rule reasons (never the values).
          audit('Promise validation', 'Business rule failure – submission blocked and routed to assisted review', { ref: cust.account.maskedRef, reason: `Business rules failed: ${v.ruleErrors.join(', ')}; entered values not retained` });
          clearDraft();
          routeToSupport('validation-rule', { extra: [`Rule failed: ${v.ruleErrors.join('; ')}`, 'Entered values were not retained and are NOT a saved promise'] });
          return;
        }
        audit('Promise validation', 'Accepted', { ref: cust.account.maskedRef });
        S.journey.validationAttempts = 0;
        S.journey.review = { amount: v.amount, iso: v.iso, submissionId: newSubmissionId() }; S.session.lastStep = 'Promise reviewed'; save();
        render();
      });
    };
    const renderReview = () => {
      const r = S.journey.review;
      const recorded = S.promises.find((p) => p.submissionId === r.submissionId);
      view(html`
        <ol class="steps" aria-label="Progress"><li class="done">Verified</li><li class="done">Choose what to do</li><li class="done">Your promise</li><li class="current">Review</li><li>Recorded</li></ol>
        <h1 id="page-title">Check your promise</h1>
        ${recorded
          ? msg('info', 'This promise has already been recorded', html`<p>Reference <strong>${recorded.ref}</strong>. Confirming again will show the same reference and will not create a second promise.</p>`)
          : msg('info', 'Nothing has been recorded yet', html`<p>Please check the details. <strong>No money will be taken.</strong></p>`)}
        <div class="card"><dl class="kv"><dt>Account reference</dt><dd>${cust.account.maskedRef}</dd><dt>Amount you intend to pay</dt><dd><span class="amount">${fmtGBP(r.amount)}</span></dd><dt>Date you intend to pay</dt><dd>${fmtDate(r.iso)}</dd></dl></div>
        <div class="btn-row"><button type="button" class="btn btn-primary" id="confirm-save">Confirm and record my promise</button><button type="button" class="btn btn-secondary" id="edit-promise">Change details</button></div>`);
      $('#edit-promise').addEventListener('click', () => { S.journey.review = null; save(); render(); });
      $('#confirm-save').addEventListener('click', (ev) => {
        if (saving) return; // a double-click cannot create two records
        if (!ensureActive()) return;
        saving = true; ev.target.disabled = true;
        const res = savePromise(S.journey.review);
        if (res.outcome === 'saved' || res.outcome === 'duplicate') {
          S.journey.promiseRef = res.promise.ref; S.journey.duplicate = res.outcome === 'duplicate'; S.journey.enteredAmount = ''; S.journey.enteredDate = ''; // the review (and its submission ID) is kept so a repeated confirmation is recognised
          S.session.lastStep = 'Promise saved'; save();
          go('confirmation.html');
        } else {
          const r2 = S.journey.review;
          S.journey.review = null; save();
          routeToSupport(res.outcome === 'uncertain' || res.outcome === 'blocked' ? 'save-uncertain' : 'save-failed', { extra: [`Entered (unconfirmed – NOT a saved promise): ${fmtGBP(r2.amount)} on ${fmtDate(r2.iso)}`, res.outcome === 'uncertain' || res.outcome === 'blocked' ? 'Failure reason: the write could not be confirmed – awaiting reconciliation' : 'Failure reason: the promise could not be recorded'] });
        }
      });
    };
    render();
  };

  /* ---- Confirmation ---- */
  Pages.S06 = () => {
    if (!guardCustomer()) return;
    const cust = customer();
    const p = S.promises.find((x) => x.ref === S.journey.promiseRef && x.customerId === cust.id);
    if (!p) { go(cust.account.balanceState === 'outstanding' && cust.eligibility === 'eligible' ? 'promise-to-pay.html' : 'account-summary.html'); return; }
    view(html`
      <h1 id="page-title" tabindex="-1">Your promise is recorded</h1>
      ${msg('ok', 'Your promise to pay has been recorded. No payment has been taken.', html`<p>A promise is a note of what you intend to do. The bank has not received any money.</p>`)}
      ${S.journey.duplicate ? msg('info', 'This submission was already recorded', html`<p>You’d already confirmed this submission, so we’ve shown you the original reference. No second promise was created.</p>`) : ''}
      <div class="card"><dl class="kv">
        <dt>Promise reference</dt><dd><strong>${p.ref}</strong></dd>
        <dt>Account reference</dt><dd>${p.accountRef}</dd>
        <dt>Amount you intend to pay</dt><dd><span class="amount">${fmtGBP(p.amount)}</span></dd>
        <dt>Date you intend to pay</dt><dd>${fmtDate(p.date)}</dd>
        <dt>Recorded on</dt><dd>${fmtDT(p.submittedAt)}</dd></dl></div>
      <div class="card"><h2>What happens next</h2><ul>
        <li>This is a record of your intention. <strong>It is not a payment.</strong> Please pay in your usual way on or before your chosen date.</li>
        <li>If things change, you can ask a representative for help at any time.</li></ul></div>
      <div class="btn-row"><button type="button" class="btn btn-primary" id="finish">Return to my account</button><a class="btn btn-secondary" href="assisted-support.html" id="help-link">I need to change this</a></div>`);
    $('#page-title').focus();
    $('#finish').addEventListener('click', returnToAccount);
    $('#help-link').addEventListener('click', (e) => { e.preventDefault(); routeToSupport('general-help', { extra: [`Customer asked to change promise ${p.ref} (a saved promise, not a payment)`] }); });
  };

  /* ---- Assisted support ---- */
  Pages.S07 = () => {
    if (!guardCustomer({ hold: false })) return;
    const c = caseById(S.journey.caseId);
    if (!c) { go('choose-action.html'); return; }
    setStep('Routed to assisted support');
    const hold = S.journey.blockedByHold;
    // For a compliance hold the customer sees neutral wording only – never the flag reason or earlier case detail.
    const r = hold ? D.REASONS['account-review'] : (D.REASONS[c.reasonCode] || { label: c.reasonCode, customer: '' });
    const ctxList = hold ? r.context : c.context, stageText = hold ? r.stage : c.stage;
    const failed = !hold && c.handoff.delivery === 'failed';
    view(html`
      <h1 id="page-title">${hold ? 'We need to review this account first' : failed ? 'We couldn’t confirm your request was passed on' : 'A representative will help you'}</h1>
      ${hold
        ? msg('info', 'Online options are paused for this account', html`<p>${r.customer}</p><p>You can’t continue with online self-service while this review is open.</p>`)
        : failed
          ? msg('bad', 'Your request is still outstanding', html`<p>We could not confirm that a representative has received your request. We have <strong>not</strong> treated it as delivered. Please use general support and quote reference <strong>${c.id}</strong>.</p>`)
          : c.acceptance === 'Accepted'
            ? msg('ok', 'Your request is already with one of our representatives', html`<p>${r.customer}</p><p>We can’t give you a response time.</p>`)
            : msg('ok', 'Your request has been passed to our representatives’ worklist', html`<p>${r.customer}</p><p>It hasn’t been accepted by a representative yet, so we can’t give you a response time.</p>`)}
      <div class="card"><h2>Why you’ve been routed here</h2><p>${r.label}</p>
        <h3>What the representative will see</h3>
        <dl class="kv"><dt>Case reference</dt><dd>${c.id}</dd><dt>Account reference</dt><dd>${c.accountRef}</dd><dt>Journey stage</dt><dd>${stageText}</dd><dt>Reason</dt><dd>${r.label}</dd>
          <dt>Journey context</dt><dd><ul>${ctxList.map((x) => html`<li>${x}</li>`)}</ul></dd>
          <dt>Hand-off status</dt><dd>${failed ? badge('bad', 'Delivery failed – outstanding') : hold ? badge('info', 'Existing review case – ownership unchanged') : c.acceptance === 'Accepted' ? badge('info', 'Delivered – accepted by a representative') : badge('warn', 'Delivered – not yet accepted')}</dd></dl></div>
      ${failed ? html`<div class="btn-row"><button type="button" class="btn btn-primary" id="retry-handoff">Try sending again</button></div>` : ''}
      <div class="card"><h2>General support</h2><p>You can also use the contact details on your statements, or call <strong>${CFG.placeholderSupportPhone}</strong> <span class="small muted">${CFG.placeholderSupportNote}</span>.</p></div>
      <div class="btn-row"><button type="button" class="btn btn-secondary" id="finish">Return to my account</button></div>
      ${S.handoffNote ? msg('info', 'Retry result', html`<p>${S.handoffNote}</p>`) : ''}`);
    const retry = $('#retry-handoff');
    if (retry) retry.addEventListener('click', () => { attemptHandoff(c); S.handoffNote = c.handoff.delivery === 'failed' ? 'Still not delivered – the case remains outstanding.' : 'Delivered to the worklist – not yet accepted.'; save(); location.reload(); });
    $('#finish').addEventListener('click', returnToAccount);
  };

  /* ---- Session expired ---- */
  Pages.S14 = () => {
    view(html`
      <h1 id="page-title">Your session has ended</h1>
      ${msg('info', 'We ended your session because there was no activity', html`<p>For your security, nothing was submitted after your last activity. Anything already recorded is kept. Please verify again if you’d like to continue.</p>`)}
      <div class="btn-row"><button type="button" class="btn btn-primary" id="restart">Start again and verify</button></div>`);
    $('#restart').addEventListener('click', () => { endCustomerSession(); go('verification.html'); });
  };

  /* ===================== representative workspace ===================== */
  const isRep = (u) => u && u.role === 'representative';

  /** Staff pages: sign-in required; accounts without permission see nothing. */
  function staffGate() {
    reload();
    const u = currentStaff();
    if (!u) { go('staff-sign-in.html'); return false; }
    if (u.role === 'none') {
      auditOnce('denied', 'Staff access', 'Access denied', { actor: u.name, reason: 'Account has no case permissions – no data shown' });
      view(html`<h1 id="page-title">Access denied</h1>${msg('bad', 'Your account isn’t permitted to see case information', html`<p>No case, account or customer information is displayed. Please contact your team lead if you need access.</p>`)}`);
      return false;
    }
    return true;
  }

  /* ---- Staff sign-in ---- */
  Pages.S11S = () => {
    reload();
    if (currentStaff()) { go('representative-dashboard.html'); return; }
    view(html`<h1 id="page-title">Representative sign-in</h1>
      <p class="env-notice" role="note">${CFG.environmentNotice}</p>
      <form id="staff-form" class="card" novalidate style="max-width:460px">
        <div id="staff-error"></div>
        <div class="field"><label for="s-id">Staff ID</label><input id="s-id" type="text" autocomplete="username"></div>
        <div class="field"><label for="s-pass">Passcode</label><input id="s-pass" type="password" autocomplete="current-password"></div>
        <button type="submit" class="btn btn-primary">Sign in</button></form>`);
    $('#staff-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const u = D.STAFF.find((s) => s.id === $('#s-id').value.trim().toLowerCase());
      if (u && u.passcode === $('#s-pass').value) {
        S.staff = u.id; save(); audit('Staff sign-in', 'Signed in', { actor: u.name }); go('representative-dashboard.html');
      } else {
        audit('Staff sign-in', 'Failed', { actor: 'Unknown', reason: 'Credentials not recognised' });
        $('#staff-error').innerHTML = msg('bad', 'We couldn’t sign you in', html`<p>Check your staff ID and passcode and try again.</p>`);
      }
    });
  };

  const caseBadge = (c) => c.compliance.flagged ? badge('bad', 'Compliance/legal hold') : c.handoff.delivery === 'failed' ? badge('bad', 'Hand-off failed') : c.acceptance === 'Accepted' ? badge('ok', 'Accepted') : badge('warn', 'Not accepted');
  const reasonLabel = (c) => (D.REASONS[c.reasonCode] ? D.REASONS[c.reasonCode].label : c.reasonCode);

  const UNRESOLVED_ESCALATION = 'Unresolved — senior escalation recipient, channel and SLA not agreed.';
  /** Outstanding failures for the worklist: failed hand-off, failed referral, exhausted retries. Nothing is invented: no recipient, SLA or monitoring role. */
  const outstandingNotes = (c) => {
    const n = [], rf = c.referral, plural = (k) => (k === 1 ? '' : 's');
    if (c.handoff.delivery === 'failed') n.push(`Hand-off not delivered to the representative queue (${c.handoff.attempts.length} attempt${plural(c.handoff.attempts.length)}); ${c.owner ? `owner ${c.owner}` : 'unaccepted and unassigned'}`);
    if (rf.status === 'failed' || rf.status === 'retry-due') n.push(`Manager referral delivery failed (${rf.attempts.length} of ${CFG.referral.maxTotalAttempts} attempts, proposed limit); owner ${c.owner || 'none'} retained`);
    if (rf.status === 'exhausted') n.push(UNRESOLVED_ESCALATION);
    return n;
  };

  const caseDetail = (c) => html`<dl class="kv">
    <dt>Case reference</dt><dd>${c.id}</dd><dt>Correlation ID</dt><dd>${c.correlationId}</dd><dt>Account (masked)</dt><dd>${c.accountRef}</dd>
    <dt>Created</dt><dd>${fmtDT(c.createdAt)}</dd>
    <dt>Hand-off reason</dt><dd>${reasonLabel(c)}</dd>
    <dt>Journey stage</dt><dd>${c.stage}</dd><dt>Available context</dt><dd><ul>${c.context.map((x) => html`<li>${x}</li>`)}</ul></dd>
    <dt>Status</dt><dd>${c.status}</dd><dt>Assigned representative</dt><dd>${c.owner || html`<em>Unassigned – no owner yet</em>`}</dd>
    <dt>Acceptance</dt><dd>${c.acceptance}${c.acceptedBy ? ` by ${c.acceptedBy}` : ''}</dd>
    <dt>Follow-up due</dt><dd>${c.followUpDue ? fmtDate(c.followUpDue) : badge('warn', 'Follow-up required – not yet set')}</dd>
    ${outstandingNotes(c).length ? html`<dt>Outstanding failure</dt><dd><ul>${outstandingNotes(c).map((x) => html`<li>${x}</li>`)}</ul></dd>` : ''}
    ${c.pendingTransfer ? html`<dt>Pending transfer</dt><dd>${badge('warn', `Offered to ${c.pendingTransfer.to} – not yet accepted`)} <span class="small">Current owner stays responsible.</span></dd>` : ''}
    <dt>Hand-off attempts</dt><dd>${c.handoff.attempts.length ? html`<ul>${c.handoff.attempts.map((a) => html`<li>#${a.n} ${fmtDT(a.at)} – ${a.outcome}</li>`)}</ul>` : 'No attempt log for this case'}</dd>
    ${c.referral.attempts.length ? html`<dt>Manager referral attempts</dt><dd><ul>${c.referral.attempts.map((a) => html`<li>#${a.n} ${fmtDT(a.at)} – ${a.outcome}</li>`)}</ul></dd>` : ''}
    <dt>Escalation status</dt><dd>${c.referral.status === 'exhausted' ? UNRESOLVED_ESCALATION : c.referral.status === 'none' ? 'No manager referral or escalation raised' : `Manager referral: ${c.referral.status}`}</dd></dl>`;

  /* ---- Representative worklist ---- */
  Pages.S11 = () => {
    if (!staffGate()) return;
    const me = currentStaff();
    let sel = new URLSearchParams(location.search).get('case');
    const notice = { text: '' };
    auditOnce('rep-view', 'Staff access', 'Worklist viewed', { actor: me.name });
    const draw = () => {
      const c = sel ? caseById(sel) : null;
      view(html`<h1 id="page-title">Representative worklist</h1>
        <div aria-live="polite" id="rep-notice">${notice.text ? msg('info', 'Update', html`<p>${notice.text}</p>`) : ''}</div>
        ${(() => { const o = S.cases.filter((x) => outstandingNotes(x).length); return o.length ? html`<div class="card" id="outstanding-summary"><h2>Outstanding failures (${o.length})</h2><p class="small muted">Visible here until resolved through the normal process. Who monitors this worklist and the queue capacity are open decisions (D03, D07).</p><ul>${o.map((x) => html`<li><strong>${x.id}</strong> – ${outstandingNotes(x).join('; ')}</li>`)}</ul></div>` : ''; })()}
        <div class="card table-wrap"><table><caption class="sr-only">Cases</caption><thead><tr><th>Case</th><th>Account</th><th>Reason</th><th>Stage / context</th><th>Status</th><th>Assigned</th><th>Follow-up</th><th>Acceptance</th><th></th></tr></thead><tbody>
          ${S.cases.map((x) => html`<tr class="${x.id === sel ? 'selected' : ''}"><td>${x.id}</td><td>${x.accountRef}</td><td>${reasonLabel(x)}</td>
            <td>${x.stage}<br><span class="muted small">${x.context.length} context items</span></td><td>${x.status} ${caseBadge(x)}${outstandingNotes(x).length ? html`<ul class="small outstanding">${outstandingNotes(x).map((t) => html`<li>${t}</li>`)}</ul>` : ''}</td><td>${x.owner || '—'}</td><td>${x.followUpDue ? fmtDate(x.followUpDue) : html`<span class="note-pending">Required – not set</span>`}</td>
            <td>${x.acceptance}</td><td><button type="button" class="btn btn-secondary btn-sm" data-open="${x.id}" aria-label="Review case ${x.id}">Review</button></td></tr>`)}
        </tbody></table></div>
        ${c ? caseActions(c) : html`<p class="muted">Select a case to review it.</p>`}`);
      $$('[data-open]').forEach((b) => b.addEventListener('click', () => { sel = b.dataset.open; notice.text = ''; draw(); $('#case-panel').focus(); }));
      if (c) bindCaseActions(c);
    };

    const caseActions = (c) => {
      const rep = isRep(me), isOwner = c.owner === me.name, unowned = !c.owner, hold = c.compliance.flagged;
      const offeredToMe = c.pendingTransfer && c.pendingTransfer.to === me.name;
      return html`<section class="card" id="case-panel" tabindex="-1" aria-labelledby="case-h"><h2 id="case-h">Case review – ${c.id}</h2>
        ${hold ? msg('bad', 'Compliance/legal hold – pending review', html`<p>This case is flagged and held pending authorised handling. The system never clears holds.</p>`) : ''}
        ${c.handoff.delivery === 'failed' ? msg('bad', 'Hand-off delivery failed', html`<p>This request was not delivered to a representative. It remains outstanding and is shown here so it is not lost.</p>`) : ''}
        <div class="split"><div>${caseDetail(c)}</div><div>
          <h3>Actions</h3>
          ${!rep ? html`<p class="muted">Managers act on referrals from the Manager referral page.</p>` : ''}
          ${rep && unowned ? html`<p>This case has no owner yet.</p><button type="button" class="btn btn-primary" id="act-accept">Review and accept case as ${me.name}</button>`
            : html`<p>Current owner: <strong>${c.owner || 'none'}</strong>${isOwner ? ' (you)' : ''}. The owner stays responsible until a recipient explicitly accepts a transfer.</p>`}
          ${offeredToMe ? html`<p><button type="button" class="btn btn-primary" id="act-accept-transfer">Accept transfer as ${me.name}</button></p>` : ''}
          <fieldset ${isOwner && rep ? '' : raw('disabled')}><legend>Offer transfer to a named representative ${hold ? pending('transfer of a held case: illustrative, awaiting formal approval (D02)') : ''}</legend>
            <select id="assign-to" aria-label="Named representative">${D.STAFF.filter((r) => r.role === 'representative' && r.name !== c.owner).map((r) => html`<option>${r.name}</option>`)}</select>
            <p><button type="button" class="btn btn-secondary btn-sm" id="act-assign">Offer transfer</button></p></fieldset>
          <fieldset ${isOwner && rep ? '' : raw('disabled')}><legend>Follow-up due date</legend>
            <input type="date" id="followup" value="${c.followUpDue || ''}" aria-label="Follow-up due date"><p><button type="button" class="btn btn-secondary btn-sm" id="act-followup">Record due date</button></p></fieldset>
          <div class="btn-row" style="margin-top:0">
            <button type="button" class="btn btn-secondary btn-sm" id="act-standard" ${isOwner && rep && !hold ? '' : raw('disabled')}>Handle standard assistance</button>
            <a class="btn btn-secondary btn-sm" href="manager-referral.html?case=${c.id}">Request manager intervention</a>
            <a class="btn btn-secondary btn-sm" href="compliance-review.html?case=${c.id}">Flag compliance/legal concern</a></div>
          ${rep && !isOwner && !unowned ? html`<p class="small muted">Only the current owner can change this case. You are not the owner.</p>` : ''}
        </div></div></section>`;
    };

    const bindCaseActions = (c) => {
      const act = (id, fn) => { const b = $(id); if (b) b.addEventListener('click', fn); };
      act('#act-accept', () => {
        c.owner = me.name; c.acceptance = 'Accepted'; c.acceptedBy = me.name; c.acceptedAt = new Date().toISOString(); c.status = c.handoff.delivery === 'failed' ? c.status : 'Open';
        audit('Representative acceptance', 'Accepted – ownership recorded', { actor: me.name, ref: c.id, reason: 'Explicit acceptance by representative' });
        audit('Ownership change', `Unowned → ${me.name}`, { actor: me.name, ref: c.id }); save(); notice.text = `${c.id} accepted by ${me.name}. Please record a follow-up due date.`; draw();
      });
      act('#act-assign', () => {
        const to = $('#assign-to').value; if (!to) return;
        c.pendingTransfer = { to, by: me.name, at: new Date().toISOString() };
        audit('Transfer offered', `Offered to ${to}; ${c.owner} remains owner until acceptance`, { actor: me.name, ref: c.id }); save();
        notice.text = `Transfer offered to ${to}. ${c.owner} remains responsible until ${to} explicitly accepts.`; draw();
      });
      act('#act-accept-transfer', () => {
        const prev = c.owner; c.owner = me.name; c.acceptedBy = me.name; c.acceptedAt = new Date().toISOString(); c.pendingTransfer = null;
        audit('Ownership change', `${prev} → ${me.name} (explicit acceptance)`, { actor: me.name, ref: c.id }); save(); notice.text = `Transfer accepted: ${me.name} now owns ${c.id}.`; draw();
      });
      act('#act-followup', () => {
        const v = $('#followup').value; if (!v) { notice.text = 'Choose a date first.'; draw(); return; }
        c.followUpDue = v; audit('Follow-up due date recorded', fmtDate(v), { actor: me.name, ref: c.id }); save(); notice.text = `Follow-up due date recorded: ${fmtDate(v)}.`; draw();
      });
      act('#act-standard', () => {
        c.status = 'Standard assistance in progress'; c.notes.push('Standard assistance handled');
        audit('Standard assistance', 'Handled by owner', { actor: me.name, ref: c.id }); save(); notice.text = 'Standard assistance recorded. The case stays open until it is closed through the normal process.'; draw();
      });
    };
    draw();
    if (sel) { const p = $('#case-panel'); if (p) p.focus(); }
  };

  /* ---- Manager referral and failed delivery ---- */
  function referralCard(c, me) {
    const rf = c.referral;
    const labels = { none: ['grey', 'No referral yet'], 'delivered-pending': ['warn', 'Delivered – not yet accepted'], accepted: ['ok', 'Accepted – ownership transferred'], failed: ['bad', 'Delivery failed'], 'retry-due': ['warn', 'Manual retry due'], exhausted: ['bad', 'Unresolved – retry limit reached'] };
    const [bt, bl] = labels[rf.status];
    const hold = c.compliance.flagged;
    return html`<div class="card"><h2>${c.id} – manager referral</h2>
      <dl class="kv"><dt>Reason for referral</dt><dd>${reasonLabel(c)}</dd>
        <dt>Current owner</dt><dd><strong>${c.owner || 'Unassigned'}</strong> <span class="small muted">(unchanged until the recipient explicitly accepts)</span></dd>
        <dt>Recipient</dt><dd>${rf.recipient} <span class="small muted">– no senior recipient or escalation channel has been agreed</span></dd>
        <dt>Required action</dt><dd>${rf.requiredAction || html`<em>Not yet specified</em>`}</dd>
        <dt>Follow-up deadline</dt><dd>${rf.deadline ? fmtDate(rf.deadline) : html`<em>Not set</em>`}</dd>
        <dt>Referral status</dt><dd>${badge(bt, bl)}</dd>
        <dt>Attempts</dt><dd>${rf.attempts.length ? html`<ol>${rf.attempts.map((a) => html`<li>#${a.n} ${fmtDT(a.at)} – ${a.outcome}${a.note ? html` <span class="muted small">(${a.note})</span>` : ''}</li>`)}</ol>` : 'None yet'}
          <span class="small">Retry limit: ${CFG.referral.maxTotalAttempts} total attempts (initial attempt + manual retries) ${pending('proposed limit – awaiting approval')}</span></dd></dl>
      ${hold ? msg('warn', 'Compliance/legal hold on this case', html`<p>The compliance hold takes precedence ${pending('precedence rule pending approval')}. The referral stays recorded, but acceptance and ownership transfer are paused until authorised clearance.</p>`) : ''}
      ${rf.status === 'exhausted' ? msg('bad', 'Unresolved — senior escalation recipient, channel and SLA not agreed.', html`<p>Routine retries have stopped. The case keeps its existing owner (<strong>${c.owner}</strong>), its attempt history, an outstanding status and a follow-up requirement. It is <strong>not</strong> resolved and has not been sent to any named senior manager.</p>`) : ''}
      <div id="ref-actions" class="btn-row">${referralActions(c, me)}</div></div>`;
  }

  function referralActions(c, me) {
    const rf = c.referral, hold = c.compliance.flagged, owner = isRep(me) && c.owner === me.name;
    if (me.role === 'manager') {
      return rf.status === 'delivered-pending'
        ? html`<button type="button" class="btn btn-primary" id="rf-accept" ${hold ? raw('disabled') : ''}>Accept referral and take ownership</button><p class="small muted">Delivered is not accepted. The current owner stays responsible until you accept.</p>`
        : html`<p class="muted">Nothing for a manager to accept on this case.</p>`;
    }
    if (!owner) return html`<p class="muted">${c.owner ? `Only the current owner (${c.owner}) can act on this referral.` : 'Accept the case in the worklist first – a referral needs a named owner.'}</p>`;
    if (rf.status === 'none') return html`<form id="send-form" class="stack"><div class="field"><label for="req-action">Required action for the manager</label><input id="req-action" type="text" value="Review and advise"></div>
      <div class="field"><label for="req-deadline">Follow-up deadline</label><input id="req-deadline" type="date" value="${D.helpers.dateKey(2)}"></div>
      <button class="btn btn-primary" type="submit">Send referral</button></form>`;
    if (rf.status === 'delivered-pending') return html`<p class="muted">Delivered, awaiting acceptance by the manager. You remain the owner.</p>`;
    if (rf.status === 'failed') return html`<button type="button" class="btn btn-secondary" id="rf-due">Mark manual retry as due</button><p class="small muted">Failed referrals stay visible and open; you remain the owner.</p>`;
    if (rf.status === 'retry-due') return html`<form id="retry-form" class="stack"><label class="radio"><input type="checkbox" id="prior-check"> Prior-delivery check completed</label>
      <button class="btn btn-primary" type="submit">Perform manual retry</button></form>`;
    if (rf.status === 'accepted') return html`<p>${badge('ok', 'Ownership transferred after explicit acceptance')}</p>`;
    return html`<p class="muted">No further routine retries. The case stays outstanding and open.</p>`;
  }

  Pages.S12 = () => {
    if (!staffGate()) return;
    const me = currentStaff();
    let sel = new URLSearchParams(location.search).get('case');
    const draw = (note) => {
      const c = sel ? caseById(sel) : null;
      view(html`<h1 id="page-title">Manager referral and failed delivery</h1>
        ${msg('warn', 'Retry limits and recipients are not yet approved', html`<p>The retry limit and timings on this page are configured values ${pending()}. No SLA, senior recipient or escalation channel has been agreed.</p>`)}
        <div aria-live="polite">${note ? msg('info', 'Update', html`<p>${note}</p>`) : ''}</div>
        <div class="card"><label for="case-pick">Choose a case</label> <select id="case-pick"><option value="">Select…</option>${S.cases.map((x) => html`<option value="${x.id}" ${x.id === sel ? raw('selected') : ''}>${x.id} – ${x.accountRef} – referral: ${x.referral.status}</option>`)}</select></div>
        ${c ? referralCard(c, me) : html`<p class="muted">Choose a case.</p>`}`);
      $('#case-pick').addEventListener('change', (e) => { sel = e.target.value; draw(); });
      if (!c) return;
      const rf = c.referral;
      const attempt = () => {
        const n = rf.attempts.length + 1, deliver = (rf.deliveryPlan[n - 1] || 'deliver') === 'deliver';
        rf.attempts.push({ n, at: new Date().toISOString(), outcome: deliver ? 'Delivered – not yet accepted' : 'Delivery failed', note: deliver ? 'Ownership has not transferred.' : 'Existing owner retained.' });
        if (deliver) { rf.status = 'delivered-pending'; c.status = 'Open – manager referral delivered, not accepted'; }
        else if (n >= CFG.referral.maxTotalAttempts) { rf.status = 'exhausted'; c.status = 'Open – referral unresolved (senior escalation not agreed)'; }
        else { rf.status = 'failed'; c.status = 'Open – manager referral delivery failed'; }
        audit('Manager referral attempt', rf.status === 'delivered-pending' ? 'Delivered, not accepted – owner unchanged' : rf.status === 'exhausted' ? 'Failed – retry limit reached; unresolved' : 'Failed – owner retained', { actor: me.name, ref: c.id, reason: `Attempt ${n}` });
        save();
      };
      const on = (id, evt, fn) => { const b = $(id); if (b) b.addEventListener(evt, fn); };
      on('#send-form', 'submit', (e) => {
        e.preventDefault();
        rf.requiredAction = $('#req-action').value.trim() || 'Review'; rf.deadline = $('#req-deadline').value || D.helpers.dateKey(2);
        attempt();
        draw(rf.status === 'delivered-pending' ? 'Referral delivered but not yet accepted. The current owner is unchanged.' : 'Referral delivery failed. The case remains open with its existing owner.');
      });
      on('#rf-accept', 'click', () => {
        const prev = c.owner; c.owner = me.name; c.acceptedBy = me.name; c.acceptedAt = new Date().toISOString(); rf.status = 'accepted'; c.status = 'Open – ownership transferred after explicit acceptance';
        audit('Ownership change', `${prev} → ${me.name} (explicit acceptance of referral)`, { actor: me.name, ref: c.id }); save();
        draw('Referral accepted. Ownership has now transferred.');
      });
      on('#rf-due', 'click', () => { rf.status = 'retry-due'; audit('Referral retry due', 'Marked due', { actor: me.name, ref: c.id }); save(); draw('A manual retry is now due.'); });
      on('#retry-form', 'submit', (e) => {
        e.preventDefault();
        if (!$('#prior-check').checked) { draw('Please confirm the prior-delivery check before a manual retry.'); return; }
        attempt();
        draw(rf.status === 'exhausted' ? 'The retry limit has been reached. The case is UNRESOLVED – the owner is retained.' : rf.status === 'delivered-pending' ? 'Retry delivered; awaiting acceptance. Owner unchanged.' : 'Retry failed; another manual retry can be marked due.');
      });
    };
    draw();
  };

  /* ---- Compliance and legal hold ---- */
  /** Whole business days (Mon–Fri) that have passed since an ISO timestamp. Used for the illustrative review-due threshold. */
  function businessDaysSince(iso) {
    const d = new Date(iso); d.setHours(0, 0, 0, 0);
    const end = new Date(Date.now()); end.setHours(0, 0, 0, 0);
    let n = 0;
    while (d < end) { d.setDate(d.getDate() + 1); if (d.getDay() !== 0 && d.getDay() !== 6) n += 1; }
    return n;
  }

  const FLAG_CRITERIA = ['Possible legal correspondence on the account', 'Customer mentions a complaint or legal action', 'Possible third-party or authority involvement', 'Other concern needing authorised review'];
  Pages.S13 = () => {
    if (!staffGate()) return;
    const me = currentStaff();
    let sel = new URLSearchParams(location.search).get('case');
    const draw = (note) => {
      const c = sel ? caseById(sel) : null;
      view(html`<h1 id="page-title">Compliance and legal hold</h1>
        ${msg('warn', 'Criteria and deadlines are not yet approved', html`<p>The flag reasons, review deadline and precedence rule on this page are configured values ${pending()}. No compliance recipient or legal workflow has been defined.</p>`)}
        <div aria-live="polite">${note ? msg('info', 'Update', html`<p>${note}</p>`) : ''}</div>
        <div class="card"><label for="case-pick">Choose a case</label> <select id="case-pick"><option value="">Select…</option>${S.cases.map((x) => html`<option value="${x.id}" ${x.id === sel ? raw('selected') : ''}>${x.id} – ${x.accountRef}${x.compliance.flagged ? ' – ON HOLD' : ''}</option>`)}</select></div>
        ${c ? complianceCard(c) : html`<p class="muted">Choose a case to flag it, or review an existing hold.</p>`}`);
      $('#case-pick').addEventListener('change', (e) => { sel = e.target.value; draw(); });
      const f = $('#flag-form');
      if (f) f.addEventListener('submit', (e) => {
        e.preventDefault();
        const c2 = caseById(sel);
        if (c2.owner && c2.owner !== me.name) { draw(`Only the current owner (${c2.owner}) can flag this case.`); return; }
        c2.compliance = { flagged: true, reason: $('#flag-reason').value, flaggedAt: new Date().toISOString(), owner: c2.owner || me.name, status: 'Pending review' };
        if (!c2.owner) { c2.owner = me.name; c2.acceptance = 'Accepted'; c2.acceptedBy = me.name; }
        c2.status = 'Compliance/legal hold – pending review';
        audit('Compliance flag', 'Hold applied – pending review', { actor: me.name, ref: c2.id, reason: c2.compliance.reason });
        save(); draw('Case flagged. It is held pending authorised review; the system will not clear it.');
      });
    };
    const complianceCard = (c) => {
      const cm = c.compliance;
      if (!cm.flagged) {
        return html`<div class="card"><h2>${c.id} – no compliance flag</h2><p>Current owner: <strong>${c.owner || 'Unassigned'}</strong></p>
        ${isRep(me) ? html`<form id="flag-form" class="stack"><div class="field"><label for="flag-reason">Flag reason ${pending()}</label><select id="flag-reason">${FLAG_CRITERIA.map((x) => html`<option>${x}</option>`)}</select></div>
        <button class="btn btn-danger" type="submit">Flag for compliance/legal review</button></form>` : html`<p class="muted">Only representatives can flag a case.</p>`}</div>`;
      }
      const elapsedH = Math.floor((Date.now() - new Date(cm.flaggedAt)) / 3600000);
      const bdays = businessDaysSince(cm.flaggedAt);
      const due = bdays >= CFG.compliance.reviewDueBusinessDays;
      return html`<div class="card"><h2>${c.id} – compliance/legal hold</h2>
        <dl class="kv"><dt>Flag reason</dt><dd>${cm.reason}</dd><dt>Current named owner</dt><dd>${c.owner}</dd><dt>Status</dt><dd>${badge('bad', 'Pending review')}</dd>
          <dt>Flag timestamp</dt><dd>${fmtDT(cm.flaggedAt)}</dd><dt>Elapsed pending time</dt><dd>${elapsedH} hours (${bdays} business day${bdays === 1 ? '' : 's'})</dd>
          <dt>Review status</dt><dd>${due ? badge('warn', 'Review due') : badge('info', 'Pending – within threshold')} <span class="small">Threshold: ${CFG.compliance.reviewDueBusinessDays} business day ${pending('illustrative threshold – awaiting approval')}. Reaching it prompts review or escalation only; it does not clear the hold, remove it or transfer ownership. No SLA is implied.</span></dd>
          <dt>Authorised clearance</dt><dd>${badge('bad', 'Outstanding')} <span class="small">Clearance sits with an authorised reviewer outside this system. There is no control here that clears a hold.</span></dd></dl>
        <p class="small muted">The customer cannot resume self-service while this hold is active.</p>
        ${c.referral.status !== 'none' ? msg('warn', 'Manager referral and compliance concern coexist', html`<p>The compliance hold takes precedence ${pending('precedence rule pending approval')}. The manager referral (${c.referral.status}) remains recorded, but acceptance and ownership transfer are paused until authorised clearance.</p>`) : ''}</div>`;
    };
    draw();
  };

  /* ---- Reports and audit log ---- */
  Pages.S16 = () => {
    if (!staffGate()) return;
    const cases = S.cases, today = D.helpers.dateKey(0);
    const median = (a) => { const s = a.slice().sort((x, y) => x - y); return s.length ? s[Math.floor(s.length / 2)] : null; };
    const dur = (ms) => (ms === null ? null : ms >= 60000 ? `${Math.round(ms / 60000)} min` : `${Math.max(1, Math.round(ms / 1000))} s`);
    const verifs = S.audit.filter((a) => a.type === 'Verification'), verified = verifs.filter((a) => a.outcome === 'Verified').length;
    const saveEvents = S.audit.filter((a) => a.type === 'Promise save' && !/Original/.test(a.outcome));
    const saves = S.promises.length;
    const saveTimes = S.promises.filter((p) => p.startedAt).map((p) => new Date(p.submittedAt) - new Date(p.startedAt));
    const journeyCases = cases.filter((c) => c.source === 'journey');
    const complete = journeyCases.filter((c) => c.handoff.delivery === 'delivered' && c.context.length >= 3).length;
    const acceptTimes = journeyCases.filter((c) => c.acceptedAt).map((c) => new Date(c.acceptedAt) - new Date(c.createdAt));
    const owned = cases.filter((c) => c.owner && c.followUpDue).length;
    const missed = cases.filter((c) => c.followUpDue && c.followUpDue < today && !/Standard assistance/.test(c.status)).length;
    const repeat = cases.filter((c) => c.context.some((x) => /asked to change promise/.test(x))).length;
    const stages = {}; S.abandonments.forEach((a) => { stages[a.stage] = (stages[a.stage] || 0) + 1; });
    const repStaff = D.STAFF.filter((s) => s.role === 'representative');
    const repsActive = new Set(cases.filter((c) => c.acceptedBy && repStaff.some((r) => r.name === c.acceptedBy)).map((c) => c.acceptedBy)).size;
    const promised = S.promises.reduce((s, p) => s + p.amount, 0);
    const tile = (title, body) => html`<div class="metric"><h3>${title}</h3>${body}</div>`;
    const na = (why) => html`<p class="na">Not available</p><p class="small muted">${why}</p>`;
    view(html`<h1 id="page-title">Reports and audit log</h1>
      ${msg('info', 'Measures are calculated from recorded activity', html`<p>Where the portal does not capture the data needed for a measure, it shows “Not available”. Promises are commitments, not collections. No targets have been approved.</p>`)}
      <h2>Pilot measures M1–M6</h2>
      <div class="grid-2">
        ${tile('M1 – Account visibility and status-check activity', html`<p class="num">${S.audit.filter((a) => a.type === 'Balance decision').length}</p><p class="small muted">account status views recorded</p>${na('Status-check time and repeat enquiries per account are not measured.')}`)}
        ${tile('M2 – Successful promise saves and time to save', saveEvents.length ? html`<p class="num">${saves} of ${saveEvents.length}</p><p class="small muted">successful saves / save attempts</p>${saveTimes.length ? html`<p>Median capture-to-save: ${dur(median(saveTimes))}</p>` : ''}` : na('No promise save has been attempted yet.'))}
        ${tile('M3 – Repeat contact after a saved promise', saves ? html`<p class="num">${repeat} of ${saves}</p><p class="small muted">saved promises followed by a request to change them</p>` : na('No promises have been saved yet.'))}
        ${tile('M4 – Hand-off completeness and acceptance time', journeyCases.length ? html`<p class="num">${complete} of ${journeyCases.length}</p><p class="small muted">customer hand-offs delivered with full context</p>${acceptTimes.length ? html`<p>Median routing-to-acceptance: ${dur(median(acceptTimes))}</p>` : html`<p class="small muted">No hand-off accepted yet.</p>`}` : na('No customer hand-offs yet.'))}
        ${tile('M5 – Ownership, due-date coverage and missed follow-ups', html`<p class="num">${owned} of ${cases.length}</p><p class="small muted">cases with an owner and a due date</p><p>Missed follow-ups: <strong>${missed}</strong> <span class="small muted">(due date passed, not handled)</span></p>`)}
        ${tile('M6 – Basic abandonment events by stage', S.abandonments.length ? html`<ul>${Object.entries(stages).map(([k, v]) => html`<li>${k}: <strong>${v}</strong></li>`)}</ul><p class="small muted">Enhanced abandonment analytics are deferred.</p>` : na('No abandoned sessions recorded.'))}
      </div>
      <h2>Adoption and supporting measures</h2>
      <div class="grid-2">
        ${tile('Customer self-service uptake', verifs.length ? html`<p class="num">${verified} of ${verifs.length}</p><p class="small muted">verification attempts that succeeded</p>` : na('No verification attempts yet.'))}
        ${tile('Representative adoption', na(`Adoption needs production usage data, an approved definition and an approved target. Recorded activity only shows that ${repsActive} representative${repsActive === 1 ? ' has' : 's have'} accepted a case in this session – this is not an adoption rate.`))}
        ${tile('Spreadsheet regression', na('Spreadsheet-based activity and reconciliation time are not captured by this portal.'))}
        ${tile('Promises versus actual collections', html`<p class="num">${fmtGBP(promised)}</p><p class="small muted"><strong>Intended amounts in promises – not cash collected.</strong></p>${na('Actual collections come from payment records, which this portal does not hold. No savings or return on investment is calculated.')}`)}
      </div>
      <h2>Implemented now and future measurement</h2>
      <div class="card"><div class="grid-2"><div><h3>Event logging implemented</h3><ul>
        <li>Verification outcomes, balance and eligibility decisions</li><li>Promise validation, save outcomes and duplicate attempts</li>
        <li>Support requests and hand-off attempts</li><li>Representative acceptance, ownership changes and follow-up dates</li>
        <li>Manager referral attempts and compliance flags</li><li>Session expiry and abandonment (last completed step, once)</li></ul></div>
        <div><h3>Needed for production measurement (CDLT-28 / T-02)</h3><ul>
        <li>Status-check timing and repeat-contact tracking across channels</li><li>Representative adoption definition, baseline and target</li>
        <li>Spreadsheet regression and reconciliation time</li><li>Payment matching for actual collections</li><li>Persistent, tamper-evident audit storage</li></ul></div></div></div>
      <h2>Audit log</h2>
      <div class="card table-wrap"><table><thead><tr><th>ID</th><th>Time</th><th>Actor</th><th>Event</th><th>Reference</th><th>Outcome</th><th>Reason</th></tr></thead><tbody>
        ${S.audit.slice().reverse().map((a) => html`<tr><td>${a.id}</td><td>${fmtDT(a.ts)}</td><td>${a.actor}</td><td>${a.type}</td><td>${a.ref}</td><td>${a.outcome}</td><td>${a.reason}</td></tr>`)}
        ${S.audit.length ? '' : html`<tr><td colspan="7" class="muted">No events recorded yet.</td></tr>`}</tbody></table></div>`);
  };

  /* ===================== bootstrap ===================== */
  function init() {
    const b = document.body, id = b.dataset.screen || '';
    renderShell();
    const fn = Pages[id];
    if (fn) fn();
    const stage = { verification: 'Identity verification', 'account-summary': 'Action selection', 'choose-action': 'Action selection', 'promise-to-pay': 'Promise entry' }[b.dataset.page];
    const doneStage = { confirmation: 'Promise confirmation', 'assisted-support': 'Assisted support', 'no-overdue-balance': 'No overdue balance', 'payment-plan-unavailable': 'Payment plan information' }[b.dataset.page];
    if (stage) watchInactivity(stage);
    else if (doneStage) watchInactivity(doneStage, { completed: true });
    const t = $('#page-title'); if (t && !t.hasAttribute('tabindex')) { t.setAttribute('tabindex', '-1'); }
  }
  document.addEventListener('DOMContentLoaded', init);
})();
