/* =========================================================
   data.js – account, staff and case records used by the portal.
   Business settings are in config.js.
   ========================================================= */
'use strict';

(function () {
  const DAY = 86400000;
  const iso = (offsetMs) => new Date(Date.now() + offsetMs).toISOString();
  const dateKey = (offsetDays) => {
    const d = new Date(Date.now() + offsetDays * DAY);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  };

  /* Business settings live in config.js (illustrative, awaiting approval). */
  const CONFIG = window.SLR_CONFIG;

  /* ---------- Why a customer is routed to a representative ---------- */
  const REASONS = {
    'ineligible': {
      label: 'Account not eligible for online promise-to-pay', stage: 'Eligibility assessment',
      customer: 'This account can’t be used for online promises at the moment, so a representative will look at the best way to help you.',
      context: ['Identity verified', 'Overdue balance confirmed', 'Eligibility result: not eligible'],
    },
    'unknown-eligibility': {
      label: 'Eligibility could not be determined', stage: 'Eligibility assessment',
      customer: 'We couldn’t confirm whether online promises are available for this account, so we’ve asked a representative to help.',
      context: ['Identity verified', 'Overdue balance confirmed', 'Eligibility result: unknown'],
    },
    'uncertain-balance': {
      label: 'Overdue balance uncertain or unavailable', stage: 'Account summary',
      customer: 'We can’t show a reliable balance for this account right now. A representative can check it with you.',
      context: ['Identity verified', 'Balance state: missing, inconsistent or uncertain', 'No balance figure shared – none is reliable'],
    },
    'hardship': {
      label: 'Customer-reported financial difficulty or vulnerability', stage: 'Choose next action',
      customer: 'Thank you for letting us know. A representative will review your situation with care. You don’t need to explain again.',
      context: ['Identity verified', 'Overdue balance confirmed', 'Customer asked for help and selected: financial difficulty or vulnerability'],
    },
    'dispute': {
      label: 'Customer disputes the balance', stage: 'Choose next action',
      customer: 'Thank you for telling us. A representative will review your concern about the balance.',
      context: ['Identity verified', 'Overdue balance confirmed', 'Customer asked for help and selected: disagrees with the balance'],
    },
    'plan-enquiry': {
      label: 'payment-plan enquiry', stage: 'Payment plan information',
      customer: 'Payment plans aren’t available online. We’ve started an assisted review so that a representative can help you explore suitable options.',
      context: ['Identity verified', 'Overdue balance confirmed', 'Routing reason: payment-plan enquiry', 'Customer requested: information about payment plans (selected the payment-plan enquiry; no second assistance request)', 'Customer was told: payment plans are not available online; no plan was selected or calculated'],
    },
    'failed-validation': {
      label: 'Promise could not be validated', stage: 'Promise entry – validation',
      customer: 'We couldn’t check your promise online, so a representative will help you with it.',
      context: ['Identity verified', 'Eligibility confirmed', 'Validation outcome: validation rules unavailable – submission blocked'],
    },
    'validation-rule': {
      label: 'Promise failed a business rule', stage: 'Promise entry – validation',
      customer: 'Your promise didn’t meet the current rules for online promises (for example the amount or the date allowed), so it was not accepted. A representative will help you with it.',
      context: ['Identity verified', 'Eligibility confirmed', 'Validation outcome: business rule failed – submission blocked'],
    },
    'validation-attempts': {
      label: 'Promise details not corrected within the attempt limit', stage: 'Promise entry – validation',
      customer: 'We weren’t able to accept your promise details after a few tries, so a representative will help you with it.',
      context: ['Identity verified', 'Eligibility confirmed', 'Validation outcome: correction attempts exhausted – submission blocked'],
    },
    'save-failed': {
      label: 'Promise recording failed – confirmed not recorded', stage: 'Promise entry – save',
      customer: 'Your promise was not recorded, so nothing has been saved. A representative can help you.',
      context: ['Identity verified', 'Eligibility confirmed', 'Save outcome: failed – confirmed NOT recorded'],
    },
    'save-uncertain': {
      label: 'Promise write unconfirmed – awaiting reconciliation', stage: 'Promise entry – save',
      customer: 'We could not confirm whether your promise was recorded. A representative will need to review this before you submit another promise.',
      context: ['Identity verified', 'Eligibility confirmed', 'Save outcome: uncertain – awaiting reconciliation; NOT a confirmed promise'],
    },
    'general-help': {
      label: 'Customer asked for assistance', stage: 'Choose next action',
      customer: 'Thank you. A representative can help with whatever you need.',
      context: ['Identity verified', 'Overdue balance confirmed', 'Customer asked for help (no specific reason selected)'],
    },
    'account-review': {
      label: 'Account requires representative review before online use', stage: 'After verification',
      customer: 'A representative needs to look at this account before you can continue online. You don’t need to do anything else right now.',
      context: ['Identity verified', 'Self-service paused for this account (detail not shown to the customer)'],
    },
  };

  /* ---------- Staff accounts ---------- */
  const STAFF = [
    { id: 'sam.reynolds', name: 'Sam Reynolds', role: 'representative', passcode: 'Sam-2026' },
    { id: 'jo.whitfield', name: 'Jo Whitfield', role: 'representative', passcode: 'Jo-2026' },
    { id: 'taylor.brooks', name: 'Taylor Brooks (Collections manager)', role: 'manager', passcode: 'Taylor-2026' },
    { id: 'guest.account', name: 'Guest Account', role: 'none', passcode: 'Guest-2026' },
  ];

  /* ---------- Customer accounts ---------- */
  const SECURITY_WORD = 'OAKTREE';
  const mk = (n, display, status, balanceState, balance, o = {}) => Object.assign({
    id: n, ref: `LTB-40${n}`, familyName: display.split(' ').pop(), word: SECURITY_WORD, verification: 'ok', eligibility: 'eligible', save: 'ok', handoff: 'ok', rulesAvailable: true,
    account: { maskedRef: `LTB-••••-${n}`, displayName: display, status, balanceState, overdueBalance: balance, lastPayment: null },
  }, o);

  const CUSTOMERS = [
    mk('1001', 'Alex Hartley', 'Overdue', 'outstanding', 482.5),
    mk('1002', 'Pat Turner', 'Overdue', 'outstanding', 310, { verification: 'unavailable' }),
    mk('1003', 'Robin Marsh', 'Up to date', 'settled', 0),
    mk('1004', 'Dana Pierce', 'Status unavailable', 'uncertain', null),
    mk('1005', 'Kit Alder', 'Overdue', 'outstanding', 720, { eligibility: 'ineligible' }),
    mk('1006', 'Lee Smithson', 'Overdue', 'outstanding', 265.2, { eligibility: 'unknown' }),
    mk('1008', 'Jules Easton', 'Overdue', 'outstanding', 905.75),
    mk('1009', 'Quinn Thomas', 'Overdue', 'outstanding', 200, { rulesAvailable: false }),
    mk('1010', 'Avery Mitchell', 'Overdue', 'outstanding', 330, { save: 'fail' }),
    mk('1011', 'Harper Dunn', 'Overdue', 'outstanding', 410, { save: 'uncertain' }),
    mk('1012', 'Sasha Fairley', 'Overdue', 'outstanding', 620, { handoff: 'fail' }),
    mk('1013', 'Corey Reed', 'Overdue', 'outstanding', 1280),
    mk('1014', 'Taylor Rhodes', 'Overdue', 'outstanding', 760),
    mk('1015', 'Frankie Holdsworth', 'Overdue', 'outstanding', 1500),
  ];
  CUSTOMERS[0].account.lastPayment = { amount: 50, date: dateKey(-40) };

  /* ---------- Cases already on the representative worklist ---------- */
  function seedCases() {
    const mkCase = (n, o) => Object.assign({
      id: `CASE-${n}`, correlationId: `CORR-SEED-${n}`, source: 'seed', accountId: null,
      status: 'New – awaiting acceptance', owner: null, acceptance: 'Not accepted', acceptedBy: null, acceptedAt: null,
      pendingTransfer: null, followUpDue: null, createdAt: iso(-DAY), handoff: { delivery: 'delivered', attempts: [] },
      referral: { status: 'none', recipient: 'Collections manager', requiredAction: '', deadline: null, attempts: [], deliveryPlan: [] },
      compliance: { flagged: false, reason: null, flaggedAt: null, owner: null, status: null }, notes: [],
    }, o);
    return [
      mkCase('1001', { accountRef: 'LTB-••••-1005', accountId: '1005', reasonCode: 'ineligible', stage: 'Eligibility assessment', context: REASONS.ineligible.context }),
      mkCase('1002', { accountRef: 'LTB-••••-1008', accountId: '1008', reasonCode: 'hardship', stage: 'Choose next action', context: REASONS.hardship.context,
        status: 'Open', owner: 'Sam Reynolds', acceptance: 'Accepted', acceptedBy: 'Sam Reynolds', acceptedAt: iso(-20 * 3600000), followUpDue: dateKey(2) }),
      mkCase('1003', { accountRef: 'LTB-••••-1013', accountId: '1013', reasonCode: 'dispute', stage: 'Choose next action', context: REASONS.dispute.context,
        status: 'Open – manager referral delivered, not accepted', owner: 'Sam Reynolds', acceptance: 'Accepted', acceptedBy: 'Sam Reynolds', acceptedAt: iso(-22 * 3600000), followUpDue: dateKey(1),
        referral: { status: 'delivered-pending', recipient: 'Collections manager', requiredAction: 'Review disputed balance and advise on handling', deadline: dateKey(1), deliveryPlan: [],
          attempts: [{ n: 1, at: iso(-3 * 3600000), outcome: 'Delivered – not yet accepted', note: 'Delivery confirmed. Ownership has not transferred.' }] } }),
      mkCase('1004', { accountRef: 'LTB-••••-1014', accountId: '1014', reasonCode: 'general-help', stage: 'Choose next action', context: REASONS['general-help'].context,
        status: 'Open – manager referral delivery failed', owner: 'Jo Whitfield', acceptance: 'Accepted', acceptedBy: 'Jo Whitfield', acceptedAt: iso(-26 * 3600000), followUpDue: dateKey(0),
        referral: { status: 'failed', recipient: 'Collections manager', requiredAction: 'Intervene on a complex case', deadline: dateKey(0), deliveryPlan: ['fail', 'fail', 'fail'],
          attempts: [{ n: 1, at: iso(-5 * 3600000), outcome: 'Delivery failed', note: 'Existing owner retained.' }] } }),
      mkCase('1005', { accountRef: 'LTB-••••-1015', accountId: '1015', reasonCode: 'hardship', stage: 'Choose next action', context: REASONS.hardship.context,
        status: 'Compliance/legal hold – pending review', owner: 'Sam Reynolds', acceptance: 'Accepted', acceptedBy: 'Sam Reynolds', acceptedAt: iso(-30 * 3600000), followUpDue: dateKey(1),
        compliance: { flagged: true, reason: 'Possible legal correspondence on the account', flaggedAt: iso(-26 * 3600000), owner: 'Sam Reynolds', status: 'Pending review' } }),
    ];
  }

  window.SLR_DATA = { CONFIG, REASONS, STAFF, CUSTOMERS, seedCases, helpers: { iso, dateKey } };
})();
