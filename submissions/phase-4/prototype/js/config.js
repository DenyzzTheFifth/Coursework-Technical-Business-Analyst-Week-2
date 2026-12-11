/* =========================================================
   config.js – the ONE place for configurable business settings.

   STATUS: every value below is an ILLUSTRATIVE setting used to
   exercise the portal. None of them is an approved business rule.
   Approval is tracked under CDLT-27 / T-01 (business rules,
   operational safeguards and decision register).

   Nothing else in the code base hard-codes these values. Change
   them here and every page, message and report follows.
   ========================================================= */
'use strict';

window.SLR_CONFIG = Object.freeze({
  /* Customer session inactivity timeout. Duration requires approval (BPMN inactivity boundary events). */
  inactivityTimeoutMs: 5 * 60 * 1000,

  /* Promise limits. Amount/date rules require approval. */
  promise: Object.freeze({
    minAmount: 1,                    // GBP – illustrative minimum
    maxAmountIsOverdueBalance: true, // illustrative: amount may not exceed the overdue balance
    maxDaysAhead: 30,                // illustrative: payment date within this many days
  }),

  /* Manager referral retries. Proposed (initial attempt + two manual retries); limit and timing await approval. */
  referral: Object.freeze({
    maxTotalAttempts: 3,
  }),

  /* Inline correction attempts. ILLUSTRATIVE demonstration assumption only: Gareth supports bounded corrections but has not
     approved the limit (open under D01 / CDLT-12). Counts distinct unsuccessful validation submissions. */
  validation: Object.freeze({
    maxCorrectionAttempts: 3,
  }),

  /* Compliance/legal hold. Illustrative review-due threshold, counted in business days (Mon–Fri).
     Reaching it only flags that review or escalation is due: it never resolves the case,
     removes the hold or transfers ownership. No precise SLA is implied. */
  compliance: Object.freeze({
    reviewDueBusinessDays: 1,
  }),

  /* Representative acceptance SLA: NOT AGREED. null means no acceptance deadline is calculated or shown. */
  representativeAcceptanceSla: null,

  /* Senior escalation recipient, channel and SLA: NOT AGREED. Nothing is configured or routed. */
  seniorEscalation: null,

  /* Placeholder contact details. Deliberately not dialable: never rendered as tel: links. */
  placeholderSupportPhone: '0000 000 0000',
  placeholderSupportNote: '(placeholder – not a working number)',

  environmentNotice: 'Demonstration environment — fictional accounts and simulated transactions only.',
});
