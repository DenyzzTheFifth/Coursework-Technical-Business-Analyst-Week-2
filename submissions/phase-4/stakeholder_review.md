# Smart-Recovery prototype — stakeholder review record

> **Status: all three stakeholders have given written feedback (Priya 10 December and, on P01, 11 December 09:54; Gareth 11 December 09:35; Daniel 11 December 09:48). No interactive prototype review has been held.** Every review was based on written summaries and backlog information, not a walkthrough. Priya has approved P01 and authorised progression to the executive briefing; Gareth supports the operational direction subject to unresolved capacity and threshold decisions; Daniel supports D01 and D02 in principle subject to the documented safeguards. **No unconditional production approval has been received**; D01 to D07 stay open and formal compliance criteria approval remains within T-01. Do not read any entry as sign-off.

## 1. Review details

| Item | Entry |
|---|---|
| Prototype version | No formal version number. The `submissions/phase-4/prototype/` folder as frozen after the 11 December 2026 amendments (automatic assisted hand-off including payment-plan enquiries (P01), bounded inline validation, fuller hand-off context, outstanding failures on the worklist). None of the three reviewers saw this build |
| Review date | Priya: written summary reviewed 10 December 2026; final product decision P01 and authorisation to proceed 11 December at 09:54. Gareth: written description and backlog, 11 December at 09:35. Daniel: written review, 11 December at 09:48 |
| Review format and attendees present | All three: written material only; the prototype itself was not demonstrated |
| Reviewer facilitator | Pending |

## 2. Prototype purpose and scope

A clickable prototype of the Phase 1 digital promise-to-pay (O-02) customer journey and the representative workflow behind it, built for stakeholder validation. It uses plain HTML, CSS and JavaScript with synthetic data only: no backend, database, live integration or real payments.

**In scope (implemented):** identity verification, account summary and balance state, eligibility result, promise entry, validation, review, simulated save, confirmation, return to the account summary, assisted support and hand-off, representative worklist, ownership, follow-up and transfer, manager referral and failed-delivery recovery, compliance/legal hold, session expiry with basic abandonment logging, and event-based reporting with an audit log.

**Out of scope / not implemented:** online payments, self-service payment-plan selection, manual or telephone-initiated case creation, representative-initiated promise capture, live database integration, automated reminders, automated specialist routing, US-17 optional draft review, US-21 optional interaction history and enhanced US-20 abandonment analytics.

**Later considerations, not approved Phase 1 functionality:** telephone-initiated case recording and payment-plan selection.

All business thresholds in the prototype (inactivity timeout, promise amount and date limits, referral retry limit, compliance review-due threshold, hold precedence) are illustrative and unapproved.

## 3. References

| Reference | Entry |
|---|---|
| Jira backlog | [`submissions/phase-3/legacy_trust_export.csv`](../phase-3/legacy_trust_export.csv), **refreshed 11 December 2026 (saved 09:56) and verified, not edited**: 21 stories, 3 enabling tasks, 4 epics, 53 dependency links, 472 mandatory person-hours (18 stories + 3 tasks labelled must-have), 32 deferred hours (CDLT-23, CDLT-26, CDLT-29) and 504 retained hours. It contains the 11 December amendments from Gareth (09:35), Daniel (09:48) and Priya (P01, 09:54) |
| Prototype documentation | [`prototype/README.md`](prototype/README.md): demonstration guide, reviewer walkthrough, decision points, screen annotations, test results, the Task 5 section and the Priya feedback amendments |
| BPMN | [`submissions/phase-2/to_be_diagram.bpmn`](../phase-2/to_be_diagram.bpmn), with image export [`to_be_diagram_export.png`](../phase-2/to_be_diagram_export.png) |
| BPMN verification status | **File located and inspected directly; content matches the V4 workflow.** It contains the confirmed, settled and uncertain balance branches, eligibility and assisted routing, promise capture to confirmation, contextualised hand-off, named ownership and follow-up, failed manager referral with a bounded retry loop and retained ownership, senior escalation after exhaustion, pending compliance/legal review, ordinary abandonment, the conditional draft-review branch and the M1–M6 annotations. The original filename `smart_recovery_to_be_v4_annotated.bpmn` differs from the repository name; the file is identified by content. **Formal stakeholder sign-off is not evidenced in the repository** (the project lead has designated the file as the approved To-Be reference). Priya’s acceptance of this confirmation is pending. The BPMN was not modified. Differences from the prototype are listed in README §3 |

## 4. Stakeholders to be invited

Gareth’s and Daniel’s invitations and attendance are not recorded. The stakeholders named in the project documents are listed for planning.

| Stakeholder | Interest (from the project documents) | Invited | Attended |
|---|---|---|---|
| Priya Nair | Scope and prioritisation | Reviewed the written summary on 10 December 2026; final decision P01 on 11 December at 09:54 (not the prototype) | Prototype session pending |
| Daniel Okoye | Finance and compliance approval, value case | Written review on 11 December 2026 at 09:48 (not the prototype) | Prototype session pending |
| Gareth Evans | Collections operations and representatives | Reviewed the written description and backlog on 11 December 2026 (not the prototype) | Prototype session pending |

## 5. Previously established restrictions (context, not new feedback)

These were established before this review and are carried into the prototype as constraints. They are **not** feedback from this review.

| Source | Established restriction | How the prototype reflects it |
|---|---|---|
| Priya | No self-service payment plans; optional features kept separate | No plan selection; US-17 and US-21 not built |
| Priya | No manual case creation or representative-initiated promise capture for telephone customers; telephone cases stay in existing bank systems during the pilot | Not implemented |
| Daniel | Promises, drafts and payments kept separate; audit, access control, named ownership and holds | A promise is never shown as a payment; no drafts; staff sign-in; owner until accepted; no control clears a hold |
| Gareth | Synthetic data only | All data fictional, with a notice on the landing and staff sign-in pages |
| Gareth | Senior escalation unresolved; no invented recipient or channel; retries and SLAs not agreed | “Unresolved — senior escalation recipient, channel and SLA not agreed.” is shown; nothing is routed; limits labelled proposed |
| Gareth | Owner retained until acceptance; failed referrals never disappear | Verified in testing |

## 6. Scenarios to demonstrate

Planned from the demonstration guide in the prototype README (about 5–7 minutes). **None has been demonstrated to stakeholders yet** (all three reviewed written material only).

| # | Scenario | Demonstrated to stakeholders |
|---|---|---|
| 1 | Successful customer verification | Pending |
| 2 | Account summary and eligibility | Pending |
| 3 | Promise-to-pay entry and confirmation | Pending |
| 4 | Return to the personalised account summary | Pending |
| 5 | Uncertain or failed promise save | Pending |
| 6 | Assisted-service hand-off | Pending |
| 7 | Representative review, ownership and follow-up | Pending |
| 8 | Failed manager referral and unresolved escalation | Pending |
| 9 | Compliance hold | Pending |
| 10 | Reporting and audit evidence | Pending |

Customer and representative views must be shown in the same browser tab so the synthetic `sessionStorage` records are shared.

## 7. Feedback register

Priya’s rows record her feedback of 10 December 2026 (written summary) and her final decision of 11 December 2026 at 09:54. Gareth’s rows record his review of 11 December (09:35), and Daniel’s his review of 11 December (09:48). All were based on **written descriptions and backlog information, not an interactive prototype walkthrough**.

| Stakeholder | Feedback | Decision | Required action | Jira reference | Status |
|---|---|---|---|---|---|
| Priya Nair | Reviewed the written summary, not the prototype itself | Noted | Demonstrate the prototype in the Gareth and Daniel review | n/a | Noted |
| Priya Nair | Satisfied with the scope exclusions | Accepted | None | n/a (scope exclusions, README §7) | Recorded |
| Priya Nair | Considers the value proposition credible provided the core self-service journey, assisted hand-off and reporting are demonstrated | Conditional acceptance | Demonstrate promise-to-pay, hand-off and reporting (demonstration guide steps 3–10) | CDLT-11 to CDLT-14, CDLT-15, CDLT-16, CDLT-24, CDLT-25 | Open: to be demonstrated |
| Priya Nair | Requires automatic assisted routing to align with the backlog and the BPMN | Accepted: align the prototype | Implemented and tested 10 December 2026 (README “Priya’s Feedback Amendments”, PF-1 to PF-14) | CDLT-9, CDLT-10, CDLT-16 | Implemented; Priya’s confirmation of the amended behaviour pending |
| Priya Nair | Requested confirmation of the BPMN reference | Reference to be confirmed | `submissions/phase-2/to_be_diagram.bpmn` located, inspected and compared (README §3); no sign-off record in the repository | n/a (BPMN) | Confirmation provided; Priya’s acceptance pending |
| Priya Nair | Requested explicit deferred classifications and estimates | Accepted | Deferred stories and estimates documented; the refreshed CSV (11 December 2026) carries the `deferred` and `later-consideration` labels and was verified | CDLT-23 (16 h), CDLT-26 (12 h), CDLT-29 (4 h) | Done |
| Priya Nair | Product and scope approval to progress to Gareth and Daniel is **conditional** on correcting the hand-off mismatch | Conditional approval to progress | Hand-off mismatch corrected (10 December) | CDLT-9, CDLT-10 | Condition addressed; superseded by her final approval at 09:54 on 11 December (below) |
| Priya Nair | **Final product decision P01, 11 December 2026 at 09:54:** selecting a payment-plan enquiry is itself the request for assistance; automatically initiate the shared hand-off with reason “payment-plan enquiry”; no second request; show case reference, actual status and next steps without a timeframe; failed or uncertain delivery shown as outstanding; no plan selection, instalment logic or specialist routing; align the screen, BPMN interpretation and annotations | **Approved (product and scope only)** | Implemented and tested 11 December 2026 (README closure section, FS-1 to FS-6) | CDLT-15, CDLT-16 (P01) | Implemented; not yet shown to Priya |
| Priya Nair | Authorised progression to the executive briefing after Gareth’s and Daniel’s feedback was incorporated. Not production or unconditional interactive-prototype sign-off | Approved to proceed | Prototype frozen; next deliverable is the Phase 5 executive briefing | n/a | Done |
| Gareth Evans | Reviewed the written description and backlog, not an interactive prototype walkthrough | Noted | Demonstrate the prototype in the Daniel review | n/a | Noted |
| Gareth Evans | Considers automatic assisted routing and failed-referral handling operationally sensible, subject to safeguards: no duplicate cases, outstanding failures visible on the live worklist, ownership retained, escalation unresolved until a recipient is agreed | Accepted subject to safeguards | Hand-off context and worklist visibility verified and amended; ownership and unresolved label unchanged (README “Gareth’s Feedback Amendments”, GF-7, GF-8, GF-10) | CDLT-16, CDLT-18, CDLT-20 (D03) | Implemented; not yet shown to Gareth |
| Gareth Evans | Supports inline correction for simple mistakes but requires a bounded number of attempts; blank or malformed input is correctable, exhausted attempts, business-rule failures and unavailable rules route to a representative | Accepted; live CDLT-12 criteria amended | Implemented with an illustrative limit of 3 unsuccessful submissions (demonstration assumption only; Gareth has not approved the limit) | CDLT-12 (D01) | Implemented; the limit remains open under D01 |
| Gareth Evans | Recommended that selecting a payment-plan enquiry should itself start assisted hand-off, and asked Priya to confirm it as a product scope decision | Approved by Priya as P01 (11 December, 09:54) | Implemented: the BPMN, US-09, US-10 and the prototype now describe the same behaviour (README closure section). Self-service plan selection stays excluded | CDLT-15, CDLT-16 (P01) | Implemented |
| Gareth Evans | Recommended that a newly confirmed promise should supersede the previous active promise, preserving the previous record | Supported in principle by Daniel; **pending formal D01 approval** | Not implemented and not assumed. Production requirements documented (README closure §4); failed or uncertain saves must never supersede | CDLT-13 (D01) | Open: formal D01 approval |
| Gareth Evans | Supports transfers of compliance-held cases only if the hold stays intact, the recipient is authorised and explicitly accepts, and the current owner stays responsible until acceptance | Supported in principle by Daniel; **pending formal D02 approval** | Existing synthetic behaviour re-verified (FS-9) and labelled “illustrative, awaiting formal approval (D02)”; no new permission added; no clearance function | CDLT-21, CDLT-18 (D02) | Open: formal D02 approval |
| Gareth Evans | Retry limits, queue capacity and SLAs are not approved; worklist monitoring responsibility is open | Not approved | None; labels remain “proposed” or “illustrative”; no senior recipient, SLA or monitoring role invented | CDLT-20 (D03), CDLT-30 (D07) | Open |
| Gareth Evans | Instructed us to progress to Daniel | Noted | Prepare the prototype review for Daniel | n/a | Noted. Not operational or production sign-off |
| Daniel Okoye | Reviewed prototype-related written material (11 December 2026, 09:48), not an interactive walkthrough. Supports D01 and D02 direction **in principle, not formal approval**; D01 to D07 stay open | Supported in principle, subject to conditions | Conditions recorded below; no stakeholder walkthrough or unconditional production sign-off claimed | CDLT-27 (D01 to D07) | Recorded |
| Daniel Okoye | D01 / CDLT-12: bounded inline correction in principle; show the configurable cap and remaining attempts; record every failed attempt (actor/system, timestamp, correlation ID, reason, attempt count, rule version where applicable); explicit correction only within the cap; exhaustion, a business-rule failure or unavailable rules block the save and start assisted review; never silently retry, correct or bypass; a synthetic three-attempt setting is illustrative only; the cap, reset policy and amount/date rules need T-01 sign-off | Supported in principle | Verified in the prototype: stated cap and remaining attempts, failed-attempt audit (rule version “none, illustrative”), automatic routing; cap, reset and rules remain unapproved | CDLT-12 (D01) | Implemented; formal approval open |
| Daniel Okoye | D01 / CDLT-13: supports supersession in principle only with an immutable prior record, linked old/new audit references, actor, time and correlation, an atomic confirmed save, no supersession on a failed or uncertain write or under a compliance hold, M2 counting the latest active promise only, and raw attempt events kept separately | Supported in principle; **formal D01 approval required** | Documented as production requirements (README closure §4). **Not implemented**; not presented as approved policy; US-21 not reinstated | CDLT-13, CDLT-24 (D01, D06) | Open |
| Daniel Okoye | D02 / CDLT-18, CDLT-21: held transfers in principle only with authorised explicit acceptance, the prior owner retained until acceptance, and the hold, original flag, flag time, pending age, review deadline and obligations unchanged; a transfer never lifts a hold, resets the clock or resumes self-service; reject unauthorised acceptance; audit the offer and acceptance | Supported in principle; **formal D02 approval and a permission matrix required** | Existing behaviour verified and labelled “awaiting formal approval”; no clearance built | CDLT-18, CDLT-21 (D02) | Open |
| Daniel Okoye | CDLT-21 written control proposal: flagging criteria (hardship alone is not a legal hold), compliance precedence over an ordinary manager referral, named interim owner, one-business-day maximum pending time, visible outstanding and overdue cases, authorised clearance only; named compliance and senior escalation recipients, monitoring ownership and authorised channels are go-live gates | Proposal recorded; **formal T-01 approval outstanding** | Documented (README closure §6); the prototype’s criteria, precedence and deadlines stay illustrative; the senior escalation state stays “Unresolved — senior escalation recipient, channel and SLA not agreed.” | CDLT-21, CDLT-20, CDLT-30 (D02, D03, D07, T-01) | Open |
| Daniel Okoye | CDLT-24, CDLT-25, CDLT-28: representative adoption, spreadsheet drift-back and missed follow-up are mandatory measures; baselines, denominators, targets, reporting windows and pause thresholds are required before live operation; promises are distinct from realised cash; synthetic activity is never value evidence; the O-02 ROI model remains conditional | Recorded | Documented without new dashboards (README closure §7) | CDLT-24, CDLT-25, CDLT-28 (D06, D07) | Open: approvals before pilot |

## 8. Review outcomes

Feedback, completed amendments and remaining production decisions are kept separate.

| Item | Entry |
|---|---|
| Stakeholder feedback received | Priya (10 December; final product decision P01 and authorisation to proceed to the executive briefing, 11 December 09:54), Gareth (11 December 09:35) and Daniel (11 December 09:48). All three reviewed written summaries and backlog information, not an interactive walkthrough |
| Stakeholder positions | Priya: P01 approved (product and scope only); progression to the executive briefing authorised. Gareth: supports the operational direction subject to unresolved capacity and threshold decisions. Daniel: supports D01 and D02 in principle subject to the documented safeguards; formal compliance criteria approval remains within T-01. None of these is formal approval of the D01 to D07 decisions |
| Completed amendments (prototype) | Automatic assisted hand-off for uncertain balance, ineligibility and unknown eligibility (10 December); bounded inline validation, fuller hand-off context and outstanding failures on the worklist (11 December); automatic payment-plan hand-off P01 (S10 with case reference, status and outstanding-delivery handling); validation cap and remaining attempts stated and rule version noted in the audit; held-case transfer labelled “illustrative, awaiting formal approval (D02)”. Tests: PF-1 to PF-15, GF-1 to GF-11, and FS-1 to FS-12 (README) |
| Completed amendments (documentation) | Refreshed Jira CSV verified; BPMN reference confirmed as `submissions/phase-2/to_be_diagram.bpmn` (V4 content verified); supersession production requirements, held-transfer verification, compliance control proposal and measurement requirements documented; annotations, walkthrough, journey diagram and decision table updated |
| Remaining production decisions | D01 (correction cap and reset policy, amount and date rules, eligibility and verification rules, supersession policy); D02 (held-transfer permissions and roles, flagging criteria, precedence, pending threshold, named owner and recipients, clearance); D03 and D07 (retry limit and timing, escalation role, channel and SLA, queue capacity, worklist monitoring, training and launch ownership); D05 (integration and technical ownership); D06 (baselines, targets and measurement definitions). Formal compliance criteria approval remains within T-01. Named compliance and senior escalation recipients, monitoring responsibilities and authorised channels are explicit go-live conditions |
| Impacted Jira story IDs | CDLT-9, CDLT-10, CDLT-16 (hand-off); CDLT-15 (P01); CDLT-12 (validation); CDLT-13 (supersession, D01); CDLT-18, CDLT-21 (held transfers, D02); CDLT-20 (retry limits, escalation, D03); CDLT-24, CDLT-25, CDLT-28 (measurement); CDLT-27 (decision register); CDLT-23, CDLT-26, CDLT-29 (deferral); CDLT-30 (D07) |
| Backlog requires updating? | No further prototype-driven change. The live Jira backlog carries the 11 December amendments and the refreshed CSV confirms them (21 stories, 3 tasks, 4 epics, 53 dependencies, 472 mandatory h, 32 deferred h, 504 h). Any new requirement must be approved and made in Jira first |
| BPMN requires updating? | No. The BPMN was not modified. The payment-plan difference was resolved by P01; the remaining differences (single “failed submission” branch, actionable senior-escalation task) are in README §3 |
| Prototype approval status | **No unconditional production approval and no formal sign-off.** Priya’s product and scope approval (P01) and authorisation to proceed to the executive briefing, Gareth’s operational support and Daniel’s in-principle support are all on written material and subject to the open D01 to D07 decisions. Prototype development is frozen; the next deliverable is the Phase 5 executive briefing |

## 9. Outstanding decisions and limitations

These are open questions for later approval. They are not decisions.

| Open decision | Related Jira / register | Current prototype behaviour |
|---|---|---|
| Correction-attempt cap and reset policy for inline validation, and the amount and date rules | CDLT-12, D01 | Illustrative cap of 3 unsuccessful submissions, then automatic assisted review; not approved |
| Promise supersession (Daniel supports in principle; production requirements documented) and whether multiple active promises are permitted | CDLT-13, CDLT-24, D01, D06 | No supersession; each confirmed promise recorded separately; not presented as approved policy |
| Held-case transfers: authorised roles, permission matrix and formal approval | CDLT-18, CDLT-21, D02 | Offer and explicit acceptance allowed on a synthetic basis and labelled “awaiting formal approval”; the hold, flag reason, flag time and review obligation stay unchanged; no clearance |
| Compliance flagging criteria, precedence, named interim owner and one-business-day maximum pending time | CDLT-21, D02, T-01 | Proposals documented; prototype values illustrative |
| Manager-referral retry limit, timing and queue capacity | CDLT-20, D03 | 3 total attempts, proposed |
| Representative acceptance SLA | CDLT-25, D03 | Not defined; none shown |
| Who monitors the live worklist and the operational capacity | D03, D07 | Outstanding failures are listed on the worklist; no monitoring role named |
| Senior escalation recipient, channel and SLA; named compliance recipients | CDLT-20, CDLT-21, D02, D03 | Unresolved; “Unresolved — senior escalation recipient, channel and SLA not agreed.” is shown; nothing routed |
| Production measurement: adoption, drift-back, missed follow-up, baselines, denominators, targets, windows | CDLT-24, CDLT-25, CDLT-28, D06, D07 | Basic event-based reporting only; “Not available” where not measurable; no value evidence claimed |
| Reconciliation of an uncertain save | CDLT-13 (T-02 / CDLT-28) | Further writes blocked; reconciliation not simulated |

**Limitations:** browser-only simulated state (per tab), test credentials in `js/data.js`, Chromium-only testing, fake-clock testing of inactivity, no integration, no rule version or retention model in the audit log beyond the placeholder note (CDLT-28), and no BPMN sign-off record in the repository. Differences between the prototype and the exported acceptance criteria are listed in the Task 5 section of the prototype README.
