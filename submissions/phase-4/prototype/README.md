# Smart-Recovery portal — Legacy Trust Bank (Phase 4 prototype)

> **Demonstration environment — fictional accounts and simulated transactions only.**

A rapid prototype of the Phase 1 **digital promise-to-pay (O-02)** customer journey and the representative workflow that supports it. It is for stakeholder validation. It is **not** a production system: all settings marked *illustrative* are unapproved, and nothing here implies approved integration, training or rollout.

> A promise to pay is a customer commitment, **not** a payment. The portal never takes money.

Plain HTML, CSS and vanilla JavaScript. No framework, build step, backend, database, live API or external integration.

## 1. Launching locally

1. Serve this folder with a static server. From inside this folder run `python3 -m http.server 8000`.
2. Open the two interfaces at these local entry points (port 8000 assumed):
   - **Customer portal:** <http://localhost:8000/index.html>
   - **Representative workspace:** <http://localhost:8000/staff-sign-in.html> (deliberately not linked from customer pages)
3. **Use one browser tab for both interfaces.** All synthetic records (sessions, promises, cases, audit events) live in that tab's `sessionStorage`. A customer request made in one tab is **not** visible to a representative page opened in another tab or window, and a new tab starts from the seed data. To move between the interfaces, type the other URL into the **same tab's** address bar; the customer and staff sessions coexist there. There is no cross-tab synchronisation and no backend. Clear site data or open a new tab to reset.

Verified: runs from a local static server (`python3 -m http.server`) in Chromium. **Not tested:** other browsers, VS Code Live Server specifically, and opening files directly from disk.

## 2. Example accounts for testing

Customer sign-in uses **account reference**, **family name** and **security word** (every account uses `OAKTREE`).

| Account reference | Family name | Customer | What it exercises |
|---|---|---|---|
| `LTB-401001` | Hartley | Alex Hartley | Normal journey: overdue £482.50, eligible; confirmed payment on file |
| `LTB-401002` | Turner | Pat Turner | Verification service unavailable → verification-failed page |
| `LTB-401003` | Marsh | Robin Marsh | Confirmed settled account → “no overdue balance” |
| `LTB-401004` | Pierce | Dana Pierce | Balance unavailable → routed to assisted support |
| `LTB-401005` | Alder | Kit Alder | Not eligible → assisted support (promise capture blocked, including by URL) |
| `LTB-401006` | Smithson | Lee Smithson | Eligibility unknown → assisted support |
| `LTB-401008` | Easton | Jules Easton | Eligible; has a hardship case on the worklist; use for payment-plan and hardship requests |
| `LTB-401009` | Thomas | Quinn Thomas | Validation rules unavailable → assisted support |
| `LTB-401010` | Mitchell | Avery Mitchell | Promise save fails → assisted support, no confirmation |
| `LTB-401011` | Dunn | Harper Dunn | Promise write uncertain → awaiting reconciliation, no confirmation |
| `LTB-401012` | Fairley | Sasha Fairley | Hand-off cannot be delivered → request stays outstanding |
| `LTB-401013` | Reed | Corey Reed | Case with a manager referral delivered but not accepted |
| `LTB-401014` | Rhodes | Taylor Rhodes | Case whose manager referral deliveries fail |
| `LTB-401015` | Holdsworth | Frankie Holdsworth | Account on a compliance/legal hold → online options paused |

Any other account reference, family name or security word fails verification.

Representative sign-in (staff ID / passcode):

| Staff ID | Passcode | Role |
|---|---|---|
| `sam.reynolds` | `Sam-2026` | Representative (owns CASE-1002, CASE-1003 and CASE-1005) |
| `jo.whitfield` | `Jo-2026` | Representative (owns CASE-1004) |
| `taylor.brooks` | `Taylor-2026` | Collections manager (accepts manager referrals) |
| `guest.account` | `Guest-2026` | No case permissions → “Access denied” |

These are fictional test credentials held in `js/data.js`. They are not production credentials.

## Stakeholder Demonstration Guide (about 5–7 minutes)

A short business walkthrough for a stakeholder review. It uses only the existing synthetic accounts. The full scenario list is in the Reviewer Walkthrough below.

**Launch:** from this folder run `python3 -m http.server 8000`. Customer portal: <http://localhost:8000/index.html>. Representative workspace: <http://localhost:8000/staff-sign-in.html>. **Demonstrate both views in the same browser tab** (type the other URL into the same tab’s address bar). The synthetic records live in that tab’s `sessionStorage`, so a second tab or window will not see the customer’s requests. Start with a fresh tab. Customer sign-in uses the security word `OAKTREE`; staff passcodes are in §2.

| Step | Time | Business point | What to do |
|---|---|---|---|
| 1. Verification | 0:30 | Nothing is shown until identity is confirmed | **Access my account**, sign in as `LTB-401001` / Hartley. (Optionally try a wrong word first: no account data appears) |
| 2. Account summary and eligibility | 0:45 | Honest balance; eligibility is checked before promise capture | Show the £482.50 summary, click **Continue**: the eligible customer is offered promise, payment-plan and help options |
| 3. Promise entry and confirmation | 1:00 | A promise is a commitment, not a payment | **Make a promise to pay**, enter 120 and a date within 30 days, **Review my promise**, **Confirm and record my promise**. Note the reference and “no payment has been taken” |
| 4. Return to the account | 0:30 | The customer stays verified | **Return to my account**: the promise is listed and the balance is unchanged |
| 5. Uncertain save | 1:00 | An unknown outcome is never reported as a success | **Log out**, sign in as `LTB-401011` / Dunn, make any valid promise: no confirmation, “We could not confirm whether your promise was recorded…”. **Return to my account**: the summary says the same. A second attempt is blocked and reuses the same case. (Contrast: `LTB-401010` / Mitchell is a confirmed failure, “Your promise was not recorded”) |
| 6. Assisted-service hand-off | 0:45 | The representative receives a complete case | **Log out**, sign in again as Hartley, **Continue**, choose “I’m finding it hard to pay”, **Request assistance**: a case reference and “Delivered – not yet accepted”, with no response time promised. Then **Log out** |
| 7. Representative review, ownership and follow-up | 1:00 | Responsibility is explicit | In the same tab open `staff-sign-in.html`, sign in as `sam.reynolds` / `Sam-2026`. Open the new case, **Review and accept case**, then record a follow-up due date |
| 8. Failed manager referral and unresolved escalation | 1:00 | Failures stay visible; no invented escalation route | **Sign out**, sign in as `jo.whitfield` / `Jo-2026`, **Manager referral**, choose `CASE-1004`. **Mark manual retry as due**, tick the prior-delivery check, **Perform manual retry**; repeat once. Show “Unresolved — senior escalation recipient, channel and SLA not agreed.” and that Jo still owns the case |
| 9. Compliance hold | 0:45 | Holds restrict self-service and are never cleared by the system | As Sam, **Compliance**, choose `CASE-1005`: pending review, no clear control. In the same tab sign in as customer `LTB-401015` / Holdsworth: only “We need to review this account first” |
| 10. Reporting and audit | 0:30 | Evidence is calculated from recorded activity | Sign in as staff, **Reports**: M1–M6, “Not available” where data is not captured, and the audit log of the steps just run |

Everything shown is a prototype with unapproved illustrative settings (§6); nothing implies production approval. Not demonstrated, by agreement: online payments, self-service payment plans, telephone-initiated case creation, automated reminders and specialist routing, optional draft review, interaction history and enhanced abandonment analytics.

## Reviewer Walkthrough

Use this section to follow the prototype end to end without reading the code. Every account and staff login below exists in `js/data.js`; none are invented. Stories are shown as story ID (Jira key); each Jira link is in §10.

**Before you start**

- **Use one browser tab for the whole walkthrough, for both the customer and the representative views.** State is held in that tab's `sessionStorage`, so a customer request appears on the representative worklist only if you open the staff page in the **same tab**. A second tab or window will not see it, and a new tab resets to the seed data. Entry points (with `python3 -m http.server 8000` running in this folder): customer <http://localhost:8000/index.html>, representative <http://localhost:8000/staff-sign-in.html>. Switch between them by typing the URL into the same tab.
- Customer sign-in: account reference, family name and the security word `OAKTREE` (any capitalisation). The staff sign-in page is deliberately **not linked** from customer pages.
- Dates are typed as DD/MM/YYYY. “Within range” means today or a later date up to 30 days ahead (illustrative rule).
- “Return to my account” and “Log out” are described in §5. Case numbers `CASE-1001` to `CASE-1005` are seeded; new customer cases start at `CASE-2001`.

| # | Scenario | Account or staff login | Actions | Expected screen transitions | Expected final outcome | Stories (Jira) |
|---|---|---|---|---|---|---|
| 1 | Successful promise-to-pay | `LTB-401001` / Hartley | Click **Access my account**, verify, **Continue**, **Make a promise to pay**. Enter an amount up to £482.50 (for example 120) and a date within range. **Review my promise**, then **Confirm and record my promise**. Click **Return to my account** | S01 → S02 → S03 → S04 → S05 → review → S06 → S03 | A promise reference (first one is `PTP-000101`) is shown. Back on the summary the promise is listed as “not a payment” and the £482.50 overdue balance is unchanged. The session is still active | US-01 (CDLT-7), US-02 (CDLT-8), US-03 (CDLT-9), US-04 (CDLT-10), US-05 (CDLT-11), US-06 (CDLT-12), US-07 (CDLT-13), US-08 (CDLT-14) |
| 2 | Failed identity verification | `LTB-401001` / Hartley with a wrong security word. For the unavailable-service variant use `LTB-401002` / Turner / `OAKTREE` | Submit the verification form. Click **Try again** | S02 → S08 → S02 | No balance, name or account detail is shown. Secure contact guidance is offered. The `LTB-401002` variant adds “Verification may be temporarily unavailable”. Empty fields show field errors instead | US-01 (CDLT-7) |
| 3 | Settled account | `LTB-401003` / Marsh | Verify, click **Continue**, then **Return to my account** | S02 → S03 → S09 → S03 | “Confirmed – nothing overdue”. No promise option and no case is created | US-02 (CDLT-8), US-03 (CDLT-9) |
| 4 | Uncertain account balance | `LTB-401004` / Pierce | Verify (no further click) | S02 → S03 → S07 (automatic) → S03 | The assisted-support page appears straight away: balance and status are never £0.00; a case with the reason “Overdue balance uncertain or unavailable” is created or reused, with the context “hand-off initiated automatically”. **Return to my account** shows the restricted summary (“Unavailable”, no Continue button) with the request listed under Support requests; refreshing or using Back does not create another case or bounce you back to the assisted-support page | US-02 (CDLT-8), US-03 (CDLT-9), US-09 (CDLT-15), US-10 (CDLT-16) |
| 5 | Ineligible or unknown-eligibility account | `LTB-401005` / Alder (ineligible) or `LTB-401006` / Smithson (unknown) | Verify (no further click), then **Return to my account** | S02 → S03 → S07 (automatic) → S03 | No assistance button is needed. Alder: the seeded case `CASE-1001` (same account and concern) is **reused** with its owner and follow-up unchanged and no new case. Smithson: a new case with reason “eligibility could not be determined”. The restricted summary says online promises aren’t available and lists the request; typing `promise-to-pay.html` or `choose-action.html` returns to the restricted summary | US-04 (CDLT-10), US-09 (CDLT-15), US-10 (CDLT-16) |
| 6 | Payment-plan enquiry (P01, automatic hand-off) | `LTB-401008` / Easton (delivery failure variant: `LTB-401012` / Fairley) | Verify, **Continue**, **Ask about payment plans** (no further click) | S03 → S04 → S10 → S03 | The plan page says plans aren’t available online and that the enquiry has started an assisted review, with the case reference, the reason “payment-plan enquiry”, the status “Delivered – not yet accepted” and no response time; it has no plan, schedule or calculator controls and no second assistance request. **Return to my account** keeps the session and lists the request; refreshing or repeating the enquiry reuses the same case. Fairley: “Your enquiry is still outstanding” (delivery not confirmed) with **Try sending again**; the staff worklist lists it | US-09 (CDLT-15), US-10 (CDLT-16) |
| 7 | Invalid promise submission | `LTB-401001` / Hartley | On the promise page click **Review my promise** empty. Then submit `abc` with `31/02/2026`. Then correct to `120` and a date within range (reaches review). Separately, in a fresh promise entry, submit three bad entries in a row, refreshing the page between them. Then, in another entry, enter amount `9999` with a date more than 30 days ahead | S05 stays on S05 with an error summary for the first two correctable errors, then S07 | Blank or malformed input shows inline errors and “N correction attempts left”; the count survives a refresh. The third unsuccessful submission (illustrative limit, not approved) blocks submission and opens assisted support (“Promise details not corrected within the attempt limit”) automatically. A business-rule failure (`9999` / beyond 30 days) goes straight to assisted support naming the rule (“Rule failed: maximum amount; date too far ahead”). No entered values are kept in the audit log or case. See the §4A note on the CDLT-12 refinement | US-05 (CDLT-11), US-06 (CDLT-12) |
| 8 | Failed or uncertain promise save | `LTB-401010` / Mitchell (save fails); `LTB-401011` / Dunn (write uncertain) | Verify, then make a valid promise and confirm it. For Dunn, then click **Return to my account** and try another promise | S03 → S04 → S05 → review → S07 | No confirmation and no promise reference is shown. A case is created (“Promise recording failed” or “awaiting reconciliation”). After **Return to my account** the summary lists the case with “The promise was not recorded”, not a promise. A further promise attempt for Dunn is blocked and reuses the same awaiting-reconciliation case | US-07 (CDLT-13), US-09 (CDLT-15), US-10 (CDLT-16) |
| 9 | Duplicate submission (same submission identifier) and separate submissions with matching values | `LTB-401001` / Hartley, after scenario 1 | (a) Straight after the scenario 1 confirmation, click the browser **Back** button to return to the review page, then click **Confirm and record my promise** again. (b) Click **Return to my account** and make a new promise with exactly the same amount and date | (a) S06 → S05 (review) → S06. (b) S03 → S04 → S05 → review → S06 | (a) The review page says the promise is already recorded; confirming again shows the **original** reference with “This submission was already recorded”. Only one promise exists, one “Duplicate submission” audit event is logged, and the audit reason quotes the submission ID (`SUB-…`). (b) A **new** reference is issued and both promises are listed: matching amount and date alone is not treated as a duplicate. Whether more than one active promise is allowed is an unresolved business rule under T-01 (CDLT-27) | US-07 (CDLT-13), US-08 (CDLT-14) |
| 10 | Assisted-service request | `LTB-401001` / Hartley (new case). Also `LTB-401008` / Easton (reuses a seeded case) | Verify, **Continue**, choose “I’m finding it hard to pay”, **Request assistance** | S03 → S04 → S07 → S03 | Hartley: a case reference is shown with “Delivered – not yet accepted”, and no response time is promised. It appears on the staff worklist (same tab) and on the summary under Support requests. Repeating the same request reuses it. Easton: the seeded hardship case `CASE-1002` is reused (“already with one of our representatives”); its owner Sam Reynolds, follow-up date and history are unchanged and only new context is appended | US-09 (CDLT-15), US-10 (CDLT-16) |
| 11 | Failed hand-off | `LTB-401012` / Fairley | Verify, **Continue**, **Request assistance**, then **Try sending again** | S03 → S04 → S07 (reload) | “Your request is still outstanding”: delivery is never reported as successful. The case stays single with a second failed attempt. The staff worklist shows “Hand-off failed” | US-10 (CDLT-16) |
| 12 | Representative acceptance and ownership | `sam.reynolds` / `Sam-2026` | Open `staff-sign-in.html`, sign in, click **Review** on `CASE-1001`, **Review and accept case as Sam Reynolds**, then pick a date and **Record due date** | S11S → S11 | The case shows owner Sam Reynolds and “Accepted”. Until a date is recorded it shows “Follow-up required – not yet set”. Signing in as `jo.whitfield` / `Jo-2026` and opening a case Sam owns shows “Only the current owner can change this case” | US-11 (CDLT-17), US-12 (CDLT-18) |
| 13 | Pending ownership transfer | `sam.reynolds` / `Sam-2026`, then `jo.whitfield` / `Jo-2026` | As Sam, open `CASE-1002`, choose Jo Whitfield and **Offer transfer**. Click **Sign out**. Sign in as Jo, open `CASE-1002` and click **Accept transfer as Jo Whitfield** | S11 → S11S → S11 | After the offer, Sam is still the owner and a “Pending transfer” notice shows. Ownership changes to Jo only after Jo accepts | US-12 (CDLT-18) |
| 14 | Failed manager referral and unresolved escalation | `jo.whitfield` / `Jo-2026` (referral); `taylor.brooks` / `Taylor-2026` (manager) | As Jo click **Manager referral**, choose `CASE-1004`. Click **Mark manual retry as due**, tick “Prior-delivery check completed”, **Perform manual retry**. Repeat once more. Then, as Taylor, choose `CASE-1003` and click **Accept referral and take ownership** | S11 → S12 | `CASE-1004` shows the failed attempt, then after the third attempt “Unresolved — senior escalation recipient, channel and SLA not agreed.” Jo stays the owner and no further retry control remains. `CASE-1003` changes owner from Sam Reynolds to Taylor only on acceptance | US-13 (CDLT-19), US-14 (CDLT-20) |
| 15 | Compliance hold | Customer `LTB-401015` / Holdsworth. Staff `sam.reynolds` / `Sam-2026` | Verify as Holdsworth, then click **Return to my account**. As Sam click **Compliance** and choose `CASE-1005` | S02 → S07 (hold state) → S07; S11 → S13 | The customer sees only “We need to review this account first”. Summary, choose-action, promise and plan URLs all return to that page. The staff view shows pending review, owner, reason, timestamp and “Outstanding” clearance. There is no control to clear the hold | US-15 (CDLT-21), US-09 (CDLT-15) |
| 16 | Session inactivity and expiry | `LTB-401001` / Hartley | Verify, then leave the page untouched for 5 minutes (the illustrative timeout). To shorten it, temporarily lower `inactivityTimeoutMs` in `js/config.js` and restore it afterwards. Click **Start again and verify** | S03 → S14 → S02 → S03 | “Your session has ended”. Protected URLs now redirect to the expired page until you verify again. Earlier promises and cases are still listed after you re-verify | US-16 (CDLT-22) |
| 17 | Representative access denial | `guest.account` / `Guest-2026` | Sign in at `staff-sign-in.html`. Separately, open `representative-dashboard.html` while signed out | S11S → S11 (denied) | “Access denied” with no case, account or customer information. Signed out, the dashboard redirects to sign-in | US-11 (CDLT-17) |
| 18 | Reporting and audit evidence | Any permitted staff login, for example `sam.reynolds` / `Sam-2026` | After running some scenarios in the same tab, click **Reports** | S11 → S16 | M1–M6 tiles are calculated from recorded activity. Adoption and spreadsheet regression show “Not available”. Promised amounts are labelled “not cash collected”. The audit log lists events (verification, balance and eligibility decisions, saves, hand-offs, acceptance, ownership changes, referrals, flags, log out and expiry). Enhanced abandonment analytics are deferred | US-18 (CDLT-24), US-19 (CDLT-25), US-20 (CDLT-26, basic only) |

## 3. BPMN reference — `to_be_diagram.bpmn`

**Authoritative reference:** [`submissions/phase-2/to_be_diagram.bpmn`](../../phase-2/to_be_diagram.bpmn), with its image export [`to_be_diagram_export.png`](../../phase-2/to_be_diagram_export.png). These are the only two files in `submissions/phase-2/`; there is no separate Phase 2 documentation or sign-off document. The Jira export and earlier briefs call the model `smart_recovery_to_be_v4_annotated.bpmn`, which is the original filename. The repository copy was saved under a different name; it is the same To-Be model, identified by its content below, not by its filename. The file was inspected directly and was **not modified**.

Three things are kept separate:

| Question | Finding |
|---|---|
| Does the file exist in the repository? | **Yes**: `submissions/phase-2/to_be_diagram.bpmn` (57 KB, BPMN 2.0, process “Smart-Recovery \| Phase 1 promise-to-pay pilot”, 3 lanes) |
| Does its content match the V4 workflow and Gareth’s amendments? | **Yes.** The process documentation carries the “V4:” statement (bounded manual manager-referral retries, proposed 2 retries, senior-operations escalation on exhaustion, differentiated verified-draft abandonment). The model contains the manager-referral retry loop with attempt counting and a prior-delivery check, retained ownership during failed referrals, the retry limit marked “pending Gareth approval”, and the draft-abandonment branch. M1–M6 appear as text annotations. See the element table below |
| Is there formal stakeholder sign-off evidence? | **Not in the repository.** The project lead has designated this file as the approved To-Be BPMN (10 December 2026). No sign-off record, signatory or date exists in the files. Priya requested confirmation of the reference; her acceptance of this confirmation is recorded as pending in `stakeholder_review.md` |

BPMN step names used in this README and in the screen annotations are copied from this file.

| Process element required | Present? | BPMN node(s) |
|---|---|---|
| Confirmed outstanding, settled and uncertain balance branches | Yes | `OverdueStatus` (Yes → `Eligible`; No – confirmed → `NoOverdue` → `NoOverdueEnd`; Unknown → `BalanceUnknown`/`BalanceUnknownCatch` → `MergeHelp1`) |
| Eligibility assessment and assisted routing | Yes | `Eligible` “Pilot eligible?” (Yes → `Choose`; No – assisted service → `MergeHelp1` → `MergeHelp2` → `MergeHelp` → `Prepare`) |
| Promise capture, validation, recording and confirmation | Yes | `Capture` → `Validate` “Validate and save promise [M2]” → `Saved` → `Confirm` [M3] → `Complete`; failed submission → `MergeHelp` |
| Payment-plan query | Yes | `PlanQuery` → `PlanUnavailable` → `MergeHelp2` (to assisted service) |
| Contextualised representative hand-off | Yes | `Prepare` “Prepare hand-off: context and reason [M4]” → `Accept` |
| Named ownership and follow-up | Yes | `Assign` “Record owner and follow-up due date [M5]” |
| Failed manager referral handling and retained ownership | Yes | `ManagerReferral` → `ManagerDelivered` (No) → `RetainManagerCase` “Retain ownership; log failed attempt” |
| Bounded manual retry pathway | Yes | `RetryLimit` “Two retries used? (proposed)” → `RetryDue` → `ManagerReferral` |
| Senior escalation after retry exhaustion | Yes | `RetryLimit` (Yes) → `SeniorEscalate` → `ManagerRetryEnd` |
| Pending compliance/legal review | Yes | `Escalation` → `LegalPending` → `LegalEnd` (routing is an open dependency for Daniel) |
| Ordinary abandonment | Yes | `TimeoutID`/`TimeoutChoose`/`TimeoutCapture` → `AbandonLink` → `LogAbandon` [M6] → `WarmEligible` (No / unknown) → `AbandonEnd` |
| Conditional draft review | Yes (deferred in the prototype) | `WarmEligible` (Yes) → `WarmDraft` → `WarmThrow`/`WarmCatch` → `MergeHelp` |
| Measurable outcome annotations M1–M6 | Yes | Text annotations on `Summary` (M1), `Validate` (M2), `Confirm` (M3), `Prepare` (M4), `Assign` (M5), `LogAbandon` (M6), each with KPI, Week 1 problem and evidence references |

**Inconsistencies and gaps noted (the BPMN was not changed to match the prototype):**

1. **Retry wording.** The gateway label says “Two retries used? (proposed)”, the process text says “proposed 2 retries”, and the node documentation says “three total attempts”. These agree only if read as one initial attempt plus two retries.
2. **“Escalation raised” end event.** `ManagerRetryEnd` is named “Escalation raised; case remains owned”, but the escalation recipient, channel and SLA are unconfirmed. The prototype therefore shows the escalation as **unresolved** and does not simulate delivery to a recipient.
3. **Compliance precedence.** The model states that legal/manager thresholds and precedence are not specified. The prototype's “compliance hold first” behaviour is an illustrative assumption, not modelled policy.
4. **Manager acceptance.** The model ends at “acceptance pending”. The manager-acceptance step in the prototype is an extension.
5. **Unknown eligibility and uncertain writes.** The model has one “not eligible” branch and one “failed submission” branch. The prototype records “unknown eligibility” and “uncertain write” as distinct reasons that follow the same branches.
6. **Not modelled.** Representative sign-in and access permissions (US-11) and the audit log are not represented as process steps.
7. **Draft-review branch.** The model contains the conditional draft-review branch (US-17); the prototype does not demonstrate it (deferred, §8).
8. **Payment-plan query.** The model sends every payment-plan request on to assisted service after the explanation (`PlanUnavailable` → `MergeHelp2`). **Resolved by P01 (Priya, 11 December 2026, 09:54):** the prototype now explains that plans are unavailable and starts the hand-off automatically, so the prototype, the BPMN, US-09 and US-10 describe the same behaviour.
9. **Validation failure.** The model has a single “failed submission” branch (`Saved` No → `MergeHelp`) that goes to the hand-off automatically. The prototype corrects typing mistakes inline and routes automatically only when the rules are unavailable, as the proposed CDLT-12 refinement (§4A).
10. **Senior escalation task.** The model contains an actionable `SeniorEscalate` task with attempts, case ID, requested action and deadline. The prototype shows the unresolved state only and raises nothing, because no recipient, channel or SLA is agreed.
11. **Automatic hand-off.** The balance-uncertain and not-eligible branches flow to the hand-off without a customer action in the model. The prototype now matches this (amendment following Priya’s feedback, 10 December 2026); it did not before.

## 4. Pages

| ID | File | Purpose | Related stories | Navigation destinations |
|---|---|---|---|---|
| S01 | `index.html` | Landing page and general support | US-01 | S02; support details |
| S02 | `verification.html` | Identity verification | US-01 | S03 (verified); S08 (failed/unavailable); S14 (expired) |
| S03 | `account-summary.html` | Personalised account home: masked account, balance, recorded promises, outstanding support requests and next action (4 account states, including the restricted not-eligible and uncertain-balance states) | US-01, US-02, US-03, US-04, US-07, US-08, US-09, US-10 | S04 (eligible); S09 (settled); S07 (automatic for uncertain balance, not eligible, unknown eligibility); Log out |
| S04 | `choose-action.html` | Eligible customers’ next action (promise, plan enquiry or voluntary help); blocked accounts are redirected | US-04, US-05, US-09 | S05; S10; S07 (voluntary) |
| S05 | `promise-to-pay.html` | Enter, validate, review and save a promise (no money taken) | US-05, US-06, US-07 | S06; S07 |
| S06 | `confirmation.html` | Confirmation of a recorded promise | US-02, US-07, US-08 | S03 (Return to my account); S07 |
| S07 | `assisted-support.html` | Routed to a representative: delivered, failed, or account under review | US-02, US-09, US-10, US-15 | Retry; S03 (Return to my account) |
| S08 | `verification-failed.html` | Identity could not be verified | US-01 | S02; general support |
| S09 | `no-overdue-balance.html` | Confirmed settled account | US-02, US-03 | S03 (Return to my account); general support |
| S10 | `payment-plan-unavailable.html` | Payment plans unavailable; automatic assisted hand-off with case reference and status (P01) | US-09, US-10 | S03 (Return to my account); S04 (Go back) |
| S11 | `staff-sign-in.html, representative-dashboard.html` | Representative sign-in, worklist, case review, ownership | US-10, US-11, US-12 | S12; S13; S16 |
| S12 | `manager-referral.html` | Manager referral, failed delivery, retry, unresolved escalation | US-13, US-14 | S11; S13 |
| S13 | `compliance-review.html` | Compliance/legal hold | US-15 | S11; S12 |
| S14 | `session-expired.html` | Session ended after inactivity | US-16 | S02 |
| S16 | `pilot-metrics.html` | Reports (M1–M6) and audit log | US-18, US-19, US-20 (basic) | S11 |

## 4A. Journey maps, decision points and validation rules

### Screens reviewed

16 HTML pages are implemented: 11 customer-facing (`index.html`, `verification.html`, `verification-failed.html`, `account-summary.html`, `choose-action.html`, `promise-to-pay.html`, `confirmation.html`, `assisted-support.html`, `no-overdue-balance.html`, `payment-plan-unavailable.html`, `session-expired.html`) and 5 representative-facing (`staff-sign-in.html`, `representative-dashboard.html`, `manager-referral.html`, `compliance-review.html`, `pilot-metrics.html`). Several pages show different states, so together they carry 34 annotated screens or conditional states (§12). Nothing is implemented beyond these pages.

### Customer journey map

Solid boxes are implemented. Dashed boxes are deferred or unresolved and are **not** implemented.

```mermaid
flowchart TD
  S01["S01 Landing"] -->|"Access my account"| S02["S02 Verify identity"]
  S02 -->|"verified"| S03["S03 Account summary"]
  S02 -->|"failed or service unavailable"| S08["S08 Verification failed and secure guidance"]
  S08 -->|"Try again"| S02
  S03 -->|"confirmed settled: Continue"| S09["S09 No overdue balance"]
  S03 -->|"balance uncertain: automatic hand-off"| S07["S07 Assisted support: case and hand-off"]
  S03 -->|"not eligible or unknown eligibility: automatic hand-off"| S07
  S03 -->|"eligible with confirmed overdue balance: Continue"| S04["S04 Choose next action"]
  S04 -->|"Make a promise"| S05["S05 Promise entry"]
  S04 -->|"Ask about payment plans: automatic hand-off (P01)"| S10["S10 Payment plans unavailable: case reference and status"]
  S04 -->|"Voluntary help: general, hardship, dispute"| S07
  S10 -->|"Return to my account"| S03
  S05 -->|"missing or malformed input: inline correction, up to 3 unsuccessful submissions (illustrative)"| S05
  S05 -->|"attempt limit reached, rule failure or rules unavailable: automatic hand-off"| S07
  S05 -->|"validation rules unavailable"| S07
  S05 -->|"valid"| R["Review"]
  R -->|"Change details"| S05
  R -->|"Confirm and record"| D{"Save outcome"}
  D -->|"confirmed"| S06["S06 Confirmation with promise reference"]
  D -->|"same submission ID already recorded"| S06
  D -->|"failed or uncertain"| S07
  S06 -->|"Return to my account"| S03
  S07 -->|"Return to my account: blocked accounts see the restricted summary, no repeat routing"| S03
  S09 -->|"Return to my account"| S03
  S03 -.->|"compliance hold: no self-service"| H["S07 account under review"]
  H -->|"Return to my account"| H
  S03 -->|"Log out"| S01
  S03 -->|"inactivity"| S14["S14 Session expired"]
  S14 -->|"Start again and verify"| S02
  S14 -.-> X1["Deferred, not implemented: draft review US-17"]
  S03 -.-> X2["Deferred, not implemented: interaction history US-21"]
  classDef deferred stroke-dasharray:5 5,fill:#f6f6f6,color:#555;
  class X1,X2 deferred;
```

Every authenticated page has **Log out** in the header and ends in S14 after inactivity. The map shows these from S03 only, to stay readable. Inactivity also ends the session on S04, S05, S06, S07, S09 and S10.

### Representative workflow map

The sign-in and workspace pages are reached by URL (`staff-sign-in.html`); the header navigation links the other workspace pages. The red-bordered boxes are unresolved operational decisions.

```mermaid
flowchart TD
  SI["Staff sign-in"] -->|"permitted account"| W["S11 Worklist"]
  SI -->|"no case permissions"| AD["Access denied: no case data"]
  SI -->|"wrong passcode"| SI
  W -->|"unowned case: Accept"| O["Owner recorded by explicit acceptance"]
  W -->|"case owned by someone else"| N["No action available: current owner retained"]
  O -->|"set follow-up date"| O
  O -->|"Offer transfer"| T["Transfer pending: current owner still responsible"]
  T -->|"recipient accepts"| O2["Ownership changes"]
  O -->|"Handle standard assistance"| SA["Standard assistance in progress"]
  O -->|"Request manager intervention"| M["S12 Manager referral"]
  M -->|"delivered"| MP["Delivered, not accepted: owner retained"]
  MP -->|"manager accepts"| MO["Ownership transfers to manager"]
  M -->|"delivery failed"| MF["Failed attempt recorded on same case"]
  MF -->|"prior-delivery check and manual retry"| M
  MF -->|"retry limit reached"| U["UNRESOLVED: senior escalation recipient, channel and SLA not agreed"]
  O -->|"Flag compliance concern"| C["S13 Hold: pending review"]
  C --> CH["Clearance outstanding: no control to clear in this system"]
  W --> R["S16 Reports and audit log"]
  classDef unresolved stroke:#b00020,stroke-width:2px;
  class U,CH unresolved;
```

Not shown because they are not implemented: automated specialist routing, automatic compliance clearance, telephone-initiated case creation, reminders and any senior escalation recipient.

### Decision points and exception outcomes

“Implemented” describes the prototype as built. Where it differs from the requested expectation, the difference is stated rather than changed. Thresholds and rules marked illustrative are unapproved (§6).

| Decision point | Screen | Successful or normal outcome | Alternative outcome (implemented) | Stories | Difference or note |
|---|---|---|---|---|---|
| Identity verified? | S02 | S03 account summary | S08 verification failure with secure guidance; service-unavailable is treated as failed | US-01 | Matches |
| Overdue balance confirmed? | S03 | Continue to eligibility (S04) | Settled → S09, no case. Uncertain → “Unavailable” and the shared assisted-service hand-off starts **automatically**, once per session (S07); later visits show the restricted summary and the open request | US-02, US-03 | Matches CDLT-9 and the To-Be BPMN (the “Unknown” branch flows to the hand-off without a customer action). Replaces the earlier customer-triggered button |
| Customer eligible? | S03 (assessed); S04 | Choose next action (S04) | Ineligible or unknown → the hand-off starts **automatically** with its own reason (S07); direct visits to S04 or promise capture return to the restricted summary | US-04, US-09, US-10 | Eligibility has no separate screen. Unknown is treated as not eligible (the BPMN has one “No – assisted service” branch). Eligibility is a per-account test setting, not an approved rule. Replaces the earlier customer-triggered “Continue to assisted support” |
| Promise selected? | S04 | S05 promise entry | Payment plans → S10; request help (voluntary) → S07 | US-05, US-09 | Matches. Voluntary help stays customer-initiated |
| Payment plan requested? | S04 → S10 | Explains plans are unavailable online | The hand-off starts **automatically** when the customer selects the enquiry (reason “payment-plan enquiry”); S10 shows the case reference and the real delivery status, and failed or unconfirmed delivery stays outstanding | US-09, US-10 | **Matches CDLT-15, CDLT-16 and the To-Be BPMN (P01, approved by Priya 11 December 2026, 09:54).** Replaces the earlier customer-triggered button. No plan selection, schedule, calculator, payment or specialist routing exists |
| Promise valid? | S05 | Review step, then simulated save | Missing or malformed input: inline correction, up to an illustrative 3 unsuccessful submissions. Attempt limit reached, business-rule failure or unavailable rules: submission blocked and assisted review starts **automatically** (S07) | US-05, US-06 | Matches the amended CDLT-12 as described by Gareth (11 December 2026): bounded inline correction, then automatic assisted review. **The limit of 3 is a demonstration assumption: Gareth has not approved it, and it stays open under D01.** The count is per submission journey, survives a page refresh and counts only distinct submissions. The audit records outcome, reason and attempt count without the entered values. Amount and date thresholds are unchanged and still illustrative |
| Save confirmed? | S05 → S06 | S06 confirmation with promise reference | Failed → S07 (“Promise recording failed”); uncertain → S07 (“awaiting reconciliation”); neither shows a confirmation or creates a promise; a later write attempt after an uncertain save is blocked and reuses the open case until reconciled | US-07, US-08, US-09 | Matches. Reconciliation against an authoritative source is not simulated (CDLT-28 / T-02) |
| Duplicate submission? | S05 → S06 | New promise reference | The same synthetic submission identifier (`SUB-…`, generated when a validated proposal reaches the review step) already recorded returns the original reference with a notice. The identifier is kept across reloads, repeated confirmation clicks and Back-then-confirm. A new submission gets a new identifier | US-07, US-08 | A separate submission with the same amount and date is **not** classified as a duplicate. Whether a customer may hold more than one active promise is an **unresolved business rule under T-01 (CDLT-27)**; no limit is applied and multiple promises are not assumed to be permitted. Real idempotency design (authoritative write source) depends on CDLT-28 / T-02 |
| Hand-off delivered? | S07 → S11 | “Delivered – not yet accepted”, on the worklist | Delivery failure: “Your request is still outstanding”, retry on the same case; the worklist lists it under “Outstanding failures” as not delivered, unaccepted and unassigned, with attempt count, follow-up requirement and attempt history in the case panel | US-09, US-10 | Matches. No response time is promised. Who monitors the worklist and queue capacity are open decisions (D03, D07) |
| Representative accepts? | S11 | Explicit acceptance assigns ownership | Case already owned: the current owner is retained and non-owners get no action controls | US-11, US-12 | Matches |
| Transfer accepted? | S11 | Ownership changes to the recipient | Until accepted, the current owner remains responsible | US-12 | Matches |
| Manager referral delivered? | S12 | Delivered, awaiting manager acceptance; owner unchanged | Failed: the attempt is recorded on the same case, the owner is retained, a manual retry can be marked due | US-13, US-14 | Manager acceptance is a prototype extension beyond the BPMN, which ends at “acceptance pending” (§3) |
| Retry limit exhausted? | S12 | Manual retry (prior-delivery check first) while attempts remain | “Unresolved — senior escalation recipient, channel and SLA not agreed.” Owner, history and follow-up requirement are kept | US-14 | Limit of 3 total attempts is proposed and unapproved. Senior escalation is unresolved and nothing is routed |
| Compliance concern identified? | S11 → S13 | Case flagged and held; the customer sees only the neutral account-under-review state | If no concern is flagged the owner continues with standard assistance or a manager referral from the worklist | US-15 | These are separate actions on the worklist, not an automated branch. There is no automatic routing and no control that clears a hold. Compliance-first precedence is illustrative |
| Session expired? | S02–S10 | Not applicable | Session ends (S14); verification is required again; saved promises, cases and audit events are kept | US-16 | The 5-minute timeout is illustrative. Inactivity on completion pages ends the session without logging an abandonment |

### Validation rules

| Area | Rule as implemented | Status |
|---|---|---|
| Verification | Account reference, family name and security word are all required. The reference must match an account, the name and word must match it (case-insensitive). The verification service can be unavailable, which is treated as failed | Test data; real method to be confirmed |
| Promise amount | Required; numbers only with up to 2 decimal places; more than £0; at least £1.00; not more than the overdue balance | £1.00 minimum and balance cap are illustrative, awaiting approval |
| Promise date | Required; DD/MM/YYYY; must be a real calendar date; not in the past; within 30 days | 30-day limit is illustrative, awaiting approval |
| Submission | Each submission attempt has a synthetic submission identifier. A repeat of an already-recorded identifier returns the original promise; matching amount and date alone is not a duplicate; double-click guarded; an inactive session cannot submit. Whether several active promises are allowed is unresolved (T-01) | Duplicate handling is a prototype simulation; multiple-promise rule awaiting approval |
| Access | Protected customer pages need a verified active session; promise pages need an eligible customer with a confirmed overdue balance; held accounts cannot leave the account-under-review state | Core Phase 1 behaviour |
| Ownership | Only the current owner can set follow-up, offer a transfer or act; a transfer needs explicit acceptance; a case with no follow-up shows “Required – not set” | Core Phase 1 behaviour |
| Manager referral | Needs an owner; a prior-delivery check precedes every manual retry; limit of 3 total attempts | Limit proposed, awaiting approval |
| Compliance | Review-due threshold of 1 business day only prompts review; nothing is cleared or released automatically | Illustrative, awaiting approval |

### Terminal and completion states

| State | Where | How the customer or representative leaves it |
|---|---|---|
| Promise recorded | S06 | Return to my account (S03) or Log out |
| Request passed to representatives | S07 | Return to my account (S03) or Log out |
| Request outstanding (hand-off failed) | S07 | Try sending again, Return to my account or Log out |
| Account under review (compliance hold) | S07 | Return to my account (loops back here) or Log out |
| No overdue balance | S09 | Return to my account (S03) or Log out |
| Payment plans unavailable | S10 | Return to my account (S03) or Go back (S04); the hand-off is already started |
| Verification failed | S08 | Try again (S02) or general support |
| Session expired | S14 | Start again and verify (S02) |
| Access denied | S11 | Sign out |
| Unresolved senior escalation | S12 | None. The case stays open with its owner |
| Compliance hold pending | S13 | None in this system. Clearance is outside it |

## 5. How it behaves

**Customer journey**

- Protected pages cannot be opened without a verified session; unverified visitors are sent to verification and see no account information.
- Completing a transaction is not the same as ending the session. “Return to my account” (on the confirmation, assisted-support and no-overdue-balance screens) clears only temporary form state and returns to the personalised account summary without verifying again. The session ends only through the “Log out” button, shown in the header of authenticated customer pages, or inactivity expiry. Saved promises, case records and audit events are never cleared by either.
- The account summary shows recorded promises and outstanding support requests for the account (case reference, reason, hand-off status). It is not an interaction history (US-21 remains deferred). A promise never reduces the overdue balance. A failed or uncertain save appears only as a support request marked “The promise was not recorded”.
- An unknown balance is shown as “Unavailable” — never £0 — and a settled account never leads to a promise or case.
- Only eligible customers with a confirmed overdue balance reach promise capture. For an uncertain balance, an ineligible account or unknown eligibility, the portal blocks promise capture and starts the shared assisted-service hand-off **automatically**, with no assistance click: once per session, with the reason, journey stage, balance or eligibility decision and delivery status, reusing a relevant open case. Returning to the account summary then shows the restricted state and the open request without routing again (no redirect loop). If delivery fails the case stays outstanding and is never reported as delivered. This is not specialist or legal routing; it uses the simulated representative queue, and confirmed settled accounts never create a case. Voluntary help requests from eligible customers and payment-plan enquiries remain customer-initiated.
- Promise capture validates amount and date, shows a review step, then saves once. Each review carries a synthetic submission identifier; confirming the same submission again (a double-click, a reload, or Back then confirm) returns the original promise reference. A separate submission with the same amount and date is recorded as a new promise, because the business rule on multiple active promises is unresolved (T-01). A failed save shows no confirmation; an uncertain write is treated as awaiting reconciliation, and no further promise write is attempted for that account until it is reconciled (reconciliation is outside the prototype, so the account stays blocked and later attempts reuse the open case). In both cases the customer is routed to assisted support and nothing is recorded as a promise.
- An open case for the same account and concern is reused whatever its source (seeded or journey), including after a hand-off retry: its reference, owner, follow-up date and audit history are kept, new permitted journey context is appended, and the reuse is audited. Cases for different concerns are not merged. If more than one existing case could match, no matching policy is invented: a case is created for assisted review and nothing is merged.
- Payment plans are not available: there is no plan selection, schedule or calculator, only an explanation and an assisted route.
- After inactivity at verification, account/action selection or promise entry, the session ends, the last completed step is recorded once, nothing is saved, and the customer must verify again. Inactivity on a completion page (confirmation, assisted support, no overdue balance, payment plan information) also ends the session but logs no abandonment. Previously saved promises and cases are kept.
- A customer on a compliance/legal hold sees only a neutral “account under review” page and cannot resume self-service.

**Representative workspace**

- Cases show reason, journey stage and context, status, owner, follow-up date (or “Required – not set”) and acceptance status.
- Accepting an unowned case makes the representative its owner. A transfer offer leaves the current owner responsible until the recipient accepts it.
- Manager referrals: delivered is not accepted — ownership changes only when the manager accepts. Failed deliveries stay on the original case with their attempt history, manual retries need a prior-delivery check, and when the attempt limit is reached the case shows “Unresolved — senior escalation recipient, channel and SLA not agreed.” No delivery to a senior recipient is simulated.
- Compliance/legal flags keep a case on hold. The review status, owner, reason and timestamp stay visible, and there is deliberately no control to clear a hold.

## 6. Illustrative settings (single configuration file)

All business settings live in **`js/config.js`**; nothing else hard-codes them. **Every value below is an illustrative prototype setting, not an approved business rule.** Approval is tracked under CDLT-27 / T-01. Where a threshold is shown on a staff screen it is labelled “illustrative setting – awaiting approval” or “proposed”; customer screens do not expose governance terminology.

| Setting (`config.js`) | Current value | Status |
|---|---|---|
| `inactivityTimeoutMs` | 5 minutes | Illustrative; duration requires approval |
| `promise.minAmount` | £1.00 | Illustrative; awaiting approval |
| `promise.maxAmountIsOverdueBalance` | true (amount may not exceed overdue balance) | Illustrative; awaiting approval |
| `promise.maxDaysAhead` | 30 days | Illustrative; awaiting approval |
| `referral.maxTotalAttempts` | 3 (initial + two manual retries) | Proposed; limit and timing await approval |
| `compliance.reviewDueBusinessDays` | 1 business day | Illustrative **review-due** threshold, taken from the backlog's proposal (CDLT-21: maximum pending before mandatory escalation, “not a deadline to resolve or auto-release”). It replaces an earlier 48-hour deadline that the backlog does not contain. Reaching it only prompts review or escalation: it never resolves the case, removes the hold or transfers ownership |
| `representativeAcceptanceSla` | `null` | **Not agreed.** CDLT-25 floats a median acceptance of one business day as “proposal only; not agreed”, so no acceptance deadline is calculated or shown |
| `seniorEscalation` | `null` | **Not agreed.** Recipient, channel and SLA are undefined; nothing is routed |
| Compliance flag reasons and precedence over a manager referral | Four reasons; compliance first | Illustrative; awaiting approval |
| Eligibility, verification method, targets, pause thresholds | Eligibility set per account in `data.js`; no targets | Not approved (CDLT-27 / T-01, CDLT-28 / T-02) |
| Multiple active promises for one customer or account | No limit is applied, and multiple promises are **not** assumed to be permitted. A separate submission is recorded even when its amount and date match an existing promise | **Unresolved business rule** under T-01 (CDLT-27) |
| Validation routing (CDLT-12): inline correction for missing or malformed input, bounded by an illustrative 3 unsuccessful submissions; then automatic assisted review. Business-rule failures and unavailable rules also route automatically | Implemented (live Jira acceptance criteria amended after Gareth’s feedback, 11 December 2026) | **The correction limit of 3 is a demonstration assumption, not approved by Gareth; open under D01.** Configured in `js/config.js` (`validation.maxCorrectionAttempts`) |

**Synthetic-data protections.** The landing page and representative sign-in page carry the notice “Demonstration environment — fictional accounts and simulated transactions only.” Placeholder contact numbers are plain text marked “(placeholder – not a working number)” and are never `tel:` links. No production credentials, real customer information, live APIs or external integrations are included.

## 7. Stakeholder restrictions

| Restriction | How it is met |
|---|---|
| Priya Nair — no self-service plans; optional features clearly separated | No plan selection, schedule or calculator. US-17 and US-21 are not built (see §8). |
| Priya Nair — no manual case creation or representative-initiated promise capture for telephone customers (established context) | Not implemented. Telephone-initiated cases stay in the bank’s existing systems during the pilot. Telephone case recording and payment-plan selection are later considerations, not approved Phase 1 functionality. |
| Daniel Okoye — promises, drafts and payments separate; audit; access control; ownership; holds | Promises are never shown as payments; no drafts exist; staff pages need sign-in; owners stay responsible until explicit acceptance; no control clears a hold; targets and thresholds are labelled unapproved. |
| Gareth Evans — synthetic data only | All data is fictional; notice on the landing and sign-in pages. |
| Gareth — senior escalation unresolved; no invented recipient or channel | Exact wording shown; nothing is routed. |
| Gareth — retries/SLA not agreed | Attempt limit labelled proposed; acceptance SLA is `null` and not shown. |
| Gareth — owner until accepted; failed referrals never disappear | Verified in testing. |
| Gareth — no production approval implied | See §10: training, technical ownership and integration are not approved. |

## 8. User-story status

| Story | Jira | Status |
|---|---|---|
| US-01 to US-16 | CDLT-7 to CDLT-22 | Implemented for the Phase 1 prototype scope (behaviours listed in §5; items needing approval in §6) |
| US-17 | [CDLT-23](https://sigmalabs-27.atlassian.net/browse/CDLT-23) | **Deferred nice-to-have (16 h), later consideration.** Unsubmitted draft review is not implemented. The BPMN contains the conditional draft-review branch (`WarmEligible` → `WarmDraft`); the prototype records ordinary abandonment only. |
| US-18 | [CDLT-24](https://sigmalabs-27.atlassian.net/browse/CDLT-24) | Implemented as event-based reporting; some measures show “Not available” |
| US-19 | [CDLT-25](https://sigmalabs-27.atlassian.net/browse/CDLT-25) | Implemented as event-based reporting; adoption and spreadsheet regression show “Not available” |
| US-20 | [CDLT-26](https://sigmalabs-27.atlassian.net/browse/CDLT-26) | **Deferred nice-to-have (12 h), later consideration.** Enhanced abandonment analytics are not implemented. The basic abandonment logging the prototype shows (last stage, once) belongs to mandatory US-16. |
| US-21 | [CDLT-29](https://sigmalabs-27.atlassian.net/browse/CDLT-29) | **Deferred nice-to-have (4 h), later consideration.** Not a feature of the current Phase 4 prototype; the 4 h estimate relates only to a potential future mock demonstration. |

Backlog classification is recorded in the final sections; the refreshed CSV was verified on 11 December 2026.

## 9. Reporting and audit

The reports page (`pilot-metrics.html`) calculates only from recorded activity; where it cannot, it shows “Not available” and says why.

| Measure | What the portal does |
|---|---|
| M1 account visibility and status-check activity | Counts account status views; status-check time and repeat enquiries are Not available |
| M2 successful saves and save time | Saves against save attempts, median capture-to-save time when data exists; otherwise Not available |
| M3 repeat contact | Counts requests to change a saved promise; Not available until a promise exists |
| M4 hand-off completeness and acceptance time | Hand-offs delivered with full context; median acceptance time when a hand-off has been accepted |
| M5 ownership, due-date coverage, missed follow-ups | Calculated from cases |
| M6 basic abandonment | Abandonment events by stage (enhanced analytics deferred) |
| Representative adoption | **Not available.** Needs production usage data, an approved definition and target. No percentage is shown. |
| Spreadsheet regression | **Not available.** Not captured by the portal. |
| Promises versus collections | Shows promised amounts, labelled “not cash collected”. Collections, savings and return on investment are not calculated. |

The report page separates **event logging implemented now** from **future production measurement requirements** (CDLT-28 / T-02). The audit log records event type, actor, timestamp, reference, outcome and reason; raw verification credentials are never stored.

## 10. Traceability

### Story → Jira → screens

| Story | Jira | Requirement | Screens |
|---|---|---|---|
| US-01 | [CDLT-7](https://sigmalabs-27.atlassian.net/browse/CDLT-7) | Secure identity verification | S01, S02, S08 |
| US-02 | [CDLT-8](https://sigmalabs-27.atlassian.net/browse/CDLT-8) | Account and balance visibility | S03 |
| US-03 | [CDLT-9](https://sigmalabs-27.atlassian.net/browse/CDLT-9) | Collections action decision | S03, S09 |
| US-04 | [CDLT-10](https://sigmalabs-27.atlassian.net/browse/CDLT-10) | Eligibility assessment | S04 |
| US-05 | [CDLT-11](https://sigmalabs-27.atlassian.net/browse/CDLT-11) | Promise entry | S04, S05 |
| US-06 | [CDLT-12](https://sigmalabs-27.atlassian.net/browse/CDLT-12) | Promise validation | S05 |
| US-07 | [CDLT-13](https://sigmalabs-27.atlassian.net/browse/CDLT-13) | Reliable recording and duplicate prevention | S05, S06 |
| US-08 | [CDLT-14](https://sigmalabs-27.atlassian.net/browse/CDLT-14) | Promise confirmation | S06 |
| US-09 | [CDLT-15](https://sigmalabs-27.atlassian.net/browse/CDLT-15) | Customer assistance | S03, S04, S05, S07, S10 |
| US-10 | [CDLT-16](https://sigmalabs-27.atlassian.net/browse/CDLT-16) | Contextualised hand-off | S07, S11 |
| US-11 | [CDLT-17](https://sigmalabs-27.atlassian.net/browse/CDLT-17) | Representative review and access permissions | S11 |
| US-12 | [CDLT-18](https://sigmalabs-27.atlassian.net/browse/CDLT-18) | Case ownership and follow-up | S11 |
| US-13 | [CDLT-19](https://sigmalabs-27.atlassian.net/browse/CDLT-19) | Manual manager referral | S12, S13 |
| US-14 | [CDLT-20](https://sigmalabs-27.atlassian.net/browse/CDLT-20) | Failed referral recovery | S12 |
| US-15 | [CDLT-21](https://sigmalabs-27.atlassian.net/browse/CDLT-21) | Compliance/legal hold | S07, S13 |
| US-16 | [CDLT-22](https://sigmalabs-27.atlassian.net/browse/CDLT-22) | Inactivity and basic abandonment logging (must-have) | S14, S16 (basic abandonment events) |
| US-17 | [CDLT-23](https://sigmalabs-27.atlassian.net/browse/CDLT-23) | Optional unsubmitted draft review (deferred, 16 h) | Deferred – later consideration |
| US-18 | [CDLT-24](https://sigmalabs-27.atlassian.net/browse/CDLT-24) | Self-service measurement | S16 |
| US-19 | [CDLT-25](https://sigmalabs-27.atlassian.net/browse/CDLT-25) | Assisted-service performance and adoption | S16 |
| US-20 | [CDLT-26](https://sigmalabs-27.atlassian.net/browse/CDLT-26) | Enhanced abandonment analytics (deferred, 12 h) | Deferred – later consideration |
| US-21 | [CDLT-29](https://sigmalabs-27.atlassian.net/browse/CDLT-29) | Optional mock interaction history (deferred, 4 h; future mock demonstration only) | Deferred – later consideration |

The matrix above lists the final export’s 21 stories. After Priya’s feedback the live Jira backlog classifies US-17, US-20 and US-21 as deferred and the other 18 stories as must-have; see the final section. The CSV was refreshed on 11 December 2026 and now carries this classification (verified in the closure section).

Jira keys were checked against the final Phase 3 export, [`legacy_trust_export.csv`](../../phase-3/legacy_trust_export.csv): all 21 story keys and the three task keys match (see the Task 5 section for the full verification).

### Enabling tasks — production delivery dependencies

| Task | Jira | Dependency |
|---|---|---|
| T-01 | [CDLT-27](https://sigmalabs-27.atlassian.net/browse/CDLT-27) | Business rules and operational decisions (backlog title: confirm pilot business rules and operational safeguards). Every value in §6 depends on this. |
| T-02 | [CDLT-28](https://sigmalabs-27.atlassian.net/browse/CDLT-28) | Legacy integration, access and audit foundations (backlog title: agree minimum data integration, audit trail and KPI instrumentation). |
| T-03 | [CDLT-30](https://sigmalabs-27.atlassian.net/browse/CDLT-30) | Training and controlled rollout. |

**Not approved:** training ownership, the 40 person-hour training placeholder (CDLT-30 calls it “not a validated estimate or commitment”), technical ownership and production integration. Nothing in the portal implies any of them has been agreed.

## 11. Accessibility checks

Lightweight checks only; no redesign. Method: Playwright-driven checks in Chromium plus manual keyboard simulation.

| Area | Finding |
|---|---|
| Keyboard-only navigation | Sign-in completed by keyboard alone; a skip link is first in tab order |
| Visible focus | Every tabbable element on the verification page showed a focus indicator |
| Tab order | Logical: skip link, brand, help link, fields in order, Verify, General support |
| Form labels | Every input and select on 20 page states has an associated label |
| Error messages | Promise errors: alert summary receives focus, fields set `aria-invalid` and `aria-describedby`. Verification fields set `aria-invalid`. |
| Heading hierarchy | One `h1` per page. **Issue found and fixed:** the reports page jumped from `h1` to `h3`; a section heading was added |
| Contrast | Computed text/background contrast met 4.5:1 (3:1 for large text) on all 20 states checked |
| Mobile width (390 px) | No horizontal overflow and no touch target under 36 px on 8 pages |

**Remaining limitations:** no screen reader (NVDA, JAWS, VoiceOver) was used, so screen-reader compatibility is **not claimed**; no formal WCAG audit was performed, so accessibility compliance is **not claimed**; field-level error text on the verification form is not an `alert` and relies on focus and `aria-describedby`; zoom/reflow and reduced-motion behaviour were not tested.

## 12. Screen annotations

Each screen and distinct state has a matching traceability comment at the top of its HTML file, using the structure below. The comment fields map one-to-one to the Task 3 template: Screen, Filename or state, User story IDs (Stories), Jira issue links (Jira), BPMN step or related decision (BPMN), Key data shown, Business rule, Next step, **Branch outcome** (the alternative branch outcome) and Approval status. The 34 entries below match the 34 HTML comments field for field, and each story's Jira key was checked against §10.

#### S01 — S01 Landing page (index.html)

- **Screen:** S01 Landing page
- **Filename or state:** index.html
- **User story IDs:** US-01
- **Jira issue links:** [CDLT-7](https://sigmalabs-27.atlassian.net/browse/CDLT-7)
- **BPMN step or related decision:** Portal entry → Enter verification details
- **Key data shown:** Legacy Trust Bank branding, portal title, short explanation, “Access my account”, general support, and the notice “Demonstration environment — fictional accounts and simulated transactions only.”
- **Business rule:** The landing page does not advertise payment functionality or payment-plan selection. The placeholder support number is plain text, never a dialable link.
- **Next step:** “Access my account” opens identity verification.
- **Branch outcome:** Primary button → S02. General support → support details on the same page. After “Log out” this page shows a “You have been logged out” notice.
- **Approval status:** Core Phase 1 capability.

#### S02 — S02 Identity verification (verification.html)

- **Screen:** S02 Identity verification
- **Filename or state:** verification.html
- **User story IDs:** US-01
- **Jira issue links:** [CDLT-7](https://sigmalabs-27.atlassian.net/browse/CDLT-7)
- **BPMN step or related decision:** Enter verification details → Verify identity → Identity verified?
- **Key data shown:** Account reference, family name and security word (compared, then discarded – never stored or logged).
- **Business rule:** All fields are required. Protected customer pages cannot be reached by URL without a verified session. No account information is available before verification. A verified session persists across completed transactions and ends only on explicit “Log out” or inactivity expiry (US-16); an already-verified customer reaching this page is sent to the account summary.
- **Next step:** Verify, then open the account summary.
- **Branch outcome:** Verified → S03. Failed or unavailable verification → S08. Expired session → S14.
- **Approval status:** Core Phase 1 capability. Verification method and rules to be confirmed (CDLT-27 / T-01, CDLT-28 / T-02).

#### S03A — S03 Account summary (account-summary.html – confirmed outstanding balance)

- **Screen:** S03 Account summary
- **Filename or state:** account-summary.html – confirmed outstanding balance
- **User story IDs:** US-02, US-03, US-01, US-07, US-08, US-09
- **Jira issue links:** [CDLT-8](https://sigmalabs-27.atlassian.net/browse/CDLT-8), [CDLT-9](https://sigmalabs-27.atlassian.net/browse/CDLT-9), [CDLT-7](https://sigmalabs-27.atlassian.net/browse/CDLT-7), [CDLT-13](https://sigmalabs-27.atlassian.net/browse/CDLT-13), [CDLT-14](https://sigmalabs-27.atlassian.net/browse/CDLT-14), [CDLT-15](https://sigmalabs-27.atlassian.net/browse/CDLT-15)
- **BPMN step or related decision:** Display account and overdue balance [M1] → Overdue balance outstanding? (Yes) → Pilot eligible?
- **Key data shown:** Masked account reference, name, account status, confirmed overdue balance, confirmed payments, any recorded promise (labelled as not a payment) and any outstanding assisted-support request (case reference, reason, hand-off status). Failed promise saves appear only as support requests marked “The promise was not recorded”; uncertain saves appear marked “We could not confirm whether the promise was recorded. A representative will review this before you submit another promise.” A “Log out” button is in the header. This is the return point for “Return to my account”.
- **Business rule:** A balance is shown only when confirmed. Promises and payments are kept distinct, and recording a promise never reduces the overdue balance. This is not an interaction history (US-21 deferred). The session stays verified until explicit log out or inactivity expiry (US-16). Compliance-hold accounts are returned to the account-under-review state instead.
- **Next step:** “Continue” opens eligibility assessment and next-action choice.
- **Branch outcome:** Confirmed outstanding and eligible → S04. Confirmed outstanding but not eligible or eligibility unknown → automatic assisted-service hand-off (S03 not-eligible state below).
- **Approval status:** Core Phase 1 capability. Balance data feed depends on CDLT-28 / T-02.

#### S03B — S03 Account summary (account-summary.html – confirmed settled / zero overdue balance)

- **Screen:** S03 Account summary
- **Filename or state:** account-summary.html – confirmed settled / zero overdue balance
- **User story IDs:** US-02, US-03
- **Jira issue links:** [CDLT-8](https://sigmalabs-27.atlassian.net/browse/CDLT-8), [CDLT-9](https://sigmalabs-27.atlassian.net/browse/CDLT-9)
- **BPMN step or related decision:** Display account and overdue balance [M1] → Overdue balance outstanding? (No – confirmed) → Show no overdue balance / settled status
- **Key data shown:** Masked account reference, name, status “Up to date”, confirmed £0.00 overdue balance.
- **Business rule:** A confirmed settled account never creates a promise or collections case.
- **Next step:** “Continue” opens the no-overdue-balance page.
- **Branch outcome:** Settled → S09.
- **Approval status:** Core Phase 1 capability.

#### S03C — S03 Account summary (account-summary.html – missing, inconsistent or uncertain balance)

- **Screen:** S03 Account summary
- **Filename or state:** account-summary.html – missing, inconsistent or uncertain balance
- **User story IDs:** US-02, US-03, US-09, US-10
- **Jira issue links:** [CDLT-8](https://sigmalabs-27.atlassian.net/browse/CDLT-8), [CDLT-9](https://sigmalabs-27.atlassian.net/browse/CDLT-9), [CDLT-15](https://sigmalabs-27.atlassian.net/browse/CDLT-15), [CDLT-16](https://sigmalabs-27.atlassian.net/browse/CDLT-16)
- **BPMN step or related decision:** Overdue balance outstanding? (Unknown) → Balance uncertain → Prepare hand-off: context and reason [M4]
- **Key data shown:** Masked account reference, name, status “Unavailable”, balance “Unavailable”. On the first evaluation in a session the customer is taken straight to assisted support (S07); on later visits this page shows the restricted state and the open support request.
- **Business rule:** An unknown balance is never shown as £0 and settlement is never asserted. Promise capture is blocked. The hand-off starts automatically, once per session, with the reason, journey stage, balance state and delivery status; an existing open case for the same account and concern is reused. No customer request is needed (CDLT-9). It is not specialist or legal routing: it uses the simulated representative queue.
- **Next step:** Automatic route to S07 on first evaluation; afterwards “General support” and the listed support request.
- **Branch outcome:** Uncertain balance → S07 (reason: uncertain balance), automatically. Repeat visit, refresh or Back in the same session → this page, with no new case.
- **Approval status:** Core Phase 1 capability.

#### S03D — S03 Account summary (account-summary.html – not eligible or unknown eligibility)

- **Screen:** S03 Account summary
- **Filename or state:** account-summary.html – not eligible or unknown eligibility
- **User story IDs:** US-02, US-03, US-04, US-09, US-10
- **Jira issue links:** [CDLT-8](https://sigmalabs-27.atlassian.net/browse/CDLT-8), [CDLT-9](https://sigmalabs-27.atlassian.net/browse/CDLT-9), [CDLT-10](https://sigmalabs-27.atlassian.net/browse/CDLT-10), [CDLT-15](https://sigmalabs-27.atlassian.net/browse/CDLT-15), [CDLT-16](https://sigmalabs-27.atlassian.net/browse/CDLT-16)
- **BPMN step or related decision:** Overdue balance outstanding? (Yes) → Pilot eligible? (No – assisted service) → Prepare hand-off: context and reason [M4]
- **Key data shown:** Masked account reference, name, status, confirmed overdue balance, “Online promises aren’t available for this account” and the listed support request; no Continue button. On the first evaluation in a session the customer is taken straight to assisted support (S07).
- **Business rule:** Ineligible and unknown-eligibility accounts cannot reach promise capture (direct URL access is also blocked). The model has one “No” branch, so unknown is treated as not eligible and recorded as its own reason. The hand-off starts automatically, once per session, with the reason, journey stage, balance, eligibility decision and delivery status; an existing open case is reused. It is not specialist or legal routing.
- **Next step:** Automatic route to S07 on first evaluation; afterwards “General support” and the listed support request.
- **Branch outcome:** Not eligible → S07 (reason: ineligible). Unknown → S07 (reason: unknown eligibility). Repeat visit, refresh or Back in the same session → this page, with no new case.
- **Approval status:** Core Phase 1 capability. Eligibility rules to be confirmed (CDLT-27 / T-01).

#### S04A — S04 Eligibility and choose next action (choose-action.html – eligible)

- **Screen:** S04 Eligibility and choose next action
- **Filename or state:** choose-action.html – eligible
- **User story IDs:** US-04, US-05, US-09
- **Jira issue links:** [CDLT-10](https://sigmalabs-27.atlassian.net/browse/CDLT-10), [CDLT-11](https://sigmalabs-27.atlassian.net/browse/CDLT-11), [CDLT-15](https://sigmalabs-27.atlassian.net/browse/CDLT-15)
- **BPMN step or related decision:** Pilot eligible? (Yes) → Choose promise, plan query or help → Promise to pay?
- **Key data shown:** Three options: make a promise to pay, ask about payment plans, request help (with a reason choice).
- **Business rule:** Only eligible customers with a confirmed overdue balance can make a promise. Eligibility is set per account in the data file; it is not a production criterion.
- **Next step:** The chosen option opens promise capture, plan information or assisted support.
- **Branch outcome:** Promise → S05. Payment plans → S10. Help (general, hardship, dispute) → S07.
- **Approval status:** Core Phase 1 capability. Eligibility rules to be confirmed (CDLT-27 / T-01).

#### S04B — S04 Eligibility and choose next action (choose-action.html – ineligible or unknown eligibility (direct or repeat visit))

- **Screen:** S04 Eligibility and choose next action
- **Filename or state:** choose-action.html – ineligible or unknown eligibility (direct or repeat visit)
- **User story IDs:** US-04, US-09, US-10
- **Jira issue links:** [CDLT-10](https://sigmalabs-27.atlassian.net/browse/CDLT-10), [CDLT-15](https://sigmalabs-27.atlassian.net/browse/CDLT-15), [CDLT-16](https://sigmalabs-27.atlassian.net/browse/CDLT-16)
- **BPMN step or related decision:** Pilot eligible? (No – assisted service) → Prepare hand-off: context and reason [M4]
- **Key data shown:** No content: the customer is redirected. The first evaluation in a session starts the automatic hand-off (S07); otherwise the restricted account summary (S03) is shown.
- **Business rule:** Ineligible or unknown-eligibility customers cannot reach promise capture (direct URL access is also blocked). The model has no separate “unknown” branch; unknown is treated as not eligible and recorded as its own reason. No customer request is needed to start the hand-off, and a repeat visit never creates another case.
- **Next step:** None required: automatic route to S07, or redirect to S03.
- **Branch outcome:** Not eligible → S07 (reason: ineligible) the first time, otherwise S03. Unknown → S07 (reason: unknown eligibility) the first time, otherwise S03.
- **Approval status:** Core Phase 1 capability. Eligibility rules to be confirmed (CDLT-27 / T-01).

#### S05A — S05 Promise-to-pay capture (promise-to-pay.html – capture, review and save)

- **Screen:** S05 Promise-to-pay capture
- **Filename or state:** promise-to-pay.html – capture, review and save
- **User story IDs:** US-05, US-06, US-07
- **Jira issue links:** [CDLT-11](https://sigmalabs-27.atlassian.net/browse/CDLT-11), [CDLT-12](https://sigmalabs-27.atlassian.net/browse/CDLT-12), [CDLT-13](https://sigmalabs-27.atlassian.net/browse/CDLT-13)
- **BPMN step or related decision:** Enter promise amount and date → Validate and save promise [M2] → Promise saved?
- **Key data shown:** Masked account reference, intended amount (GBP), intended date, a statement that no money will be taken, review step.
- **Business rule:** Only a verified, eligible customer with a confirmed balance may submit a valid commitment. Each review carries a synthetic submission identifier; confirming the same submission again returns the original reference. A separate submission with a matching amount and date is not a duplicate and is recorded as a new promise (multiple active promises: unresolved business rule under T-01, CDLT-27). No payment is processed.
- **Next step:** Validate, review, then save the promise.
- **Branch outcome:** Confirmed save → S06. “Change details” on the review step → back to entry. Invalid input → inline errors, up to the illustrative limit. Limit reached, rule failure or rules unavailable → S07 automatically. Failed or uncertain save → S07. Same submission identifier already recorded → original reference returned (S06).
- **Approval status:** Core Phase 1 capability. Amount and date limits: Illustrative setting awaiting approval (CDLT-27 / T-01).

#### S05B — S05 Promise-to-pay capture (promise-to-pay.html – validation failure)

- **Screen:** S05 Promise-to-pay capture
- **Filename or state:** promise-to-pay.html – validation failure
- **User story IDs:** US-06
- **Jira issue links:** [CDLT-12](https://sigmalabs-27.atlassian.net/browse/CDLT-12)
- **BPMN step or related decision:** Validate and save promise [M2] → Promise saved? (No – failed submission)
- **Key data shown:** Field-level messages for a missing, non-numeric, zero or negative amount and a missing or invalid date, with the number of correction attempts left. Business-rule failures and unavailable rules show no inline errors: the customer is taken to assisted support.
- **Business rule:** Basic input checks are always applied. Missing or malformed input is corrected inline, up to an illustrative limit of 3 unsuccessful submissions (a demonstration assumption that Gareth has not approved, open under D01 / CDLT-12). The count is kept for the journey, survives a page refresh and counts only distinct submissions. When the limit is reached, a business rule fails, or the validation rules are unavailable, submission is blocked and assisted review starts automatically through the existing hand-off and case reuse. Entered values are not kept in the audit log or the case context. A failed validation never produces a success confirmation.
- **Next step:** The customer corrects the form; otherwise an automatic route to assisted support.
- **Branch outcome:** Corrected within the limit → review. Limit reached → S07 (reason: correction attempts exhausted). Business rule failure → S07 (reason: business rule failed, naming the rule). Rules unavailable → S07 (reason: could not be validated).
- **Approval status:** Core Phase 1 capability. Amount and date limits and the correction-attempt limit: illustrative settings awaiting approval (CDLT-27 / T-01, D01).

#### S05C — S05 Promise-to-pay capture (promise-to-pay.html – failed or uncertain save)

- **Screen:** S05 Promise-to-pay capture
- **Filename or state:** promise-to-pay.html – failed or uncertain save
- **User story IDs:** US-07, US-09
- **Jira issue links:** [CDLT-13](https://sigmalabs-27.atlassian.net/browse/CDLT-13), [CDLT-15](https://sigmalabs-27.atlassian.net/browse/CDLT-15)
- **BPMN step or related decision:** Promise saved? (No – failed submission) → Prepare hand-off: context and reason [M4]
- **Key data shown:** No confirmation. The customer is routed to support with the failure reason. A confirmed failure says “Your promise was not recorded, so nothing has been saved.” An uncertain write says “We could not confirm whether your promise was recorded. A representative will need to review this before you submit another promise.” and is shown as awaiting reconciliation; the unconfirmed values are labelled as not a saved promise.
- **Business rule:** Success is shown only after the promise is confirmed as recorded. A failed or uncertain write creates no promise record. The model distinguishes only a failed submission; “uncertain” is treated the same way, except that after an uncertain write no further promise write is attempted for that account until it is reconciled (reconciliation itself is outside this prototype, CDLT-28 / T-02).
- **Next step:** Automatic route to assisted support.
- **Branch outcome:** Failed save → S07 (reason: promise recording failed). Uncertain write → S07 (reason: awaiting reconciliation). A later submission after an uncertain write → blocked, audited, and routed to the existing awaiting-reconciliation case (no new case, no promise).
- **Approval status:** Core Phase 1 capability. Persistence and retry rules depend on CDLT-28 / T-02.

#### S06A — S06 Confirmation (confirmation.html – saved promise)

- **Screen:** S06 Confirmation
- **Filename or state:** confirmation.html – saved promise
- **User story IDs:** US-02, US-07, US-08, US-01, US-16
- **Jira issue links:** [CDLT-8](https://sigmalabs-27.atlassian.net/browse/CDLT-8), [CDLT-13](https://sigmalabs-27.atlassian.net/browse/CDLT-13), [CDLT-14](https://sigmalabs-27.atlassian.net/browse/CDLT-14), [CDLT-7](https://sigmalabs-27.atlassian.net/browse/CDLT-7), [CDLT-22](https://sigmalabs-27.atlassian.net/browse/CDLT-22)
- **BPMN step or related decision:** Promise saved? (Yes) → Show saved promise confirmation [M3] → Promise recorded
- **Key data shown:** Promise reference, account reference, confirmed amount, intended date, submission timestamp, next steps; “Your promise to pay has been recorded. No payment has been taken.” A “Log out” button is in the header.
- **Business rule:** Confirmation appears only when the promise has been recorded and shows the stored values. A promise is a commitment, not a payment. Completing the transaction does not end the verified session (US-01); only “Log out” or inactivity expiry (US-16) does.
- **Next step:** “Return to my account” clears temporary form state and opens the personalised account summary (S03) without verifying again. The saved promise, case records and audit events are kept.
- **Branch outcome:** Saved promise → Return to my account → S03. No saved promise → redirected away. Inactivity on this page ends the session (no abandonment is logged) → S14.
- **Approval status:** Core Phase 1 capability.

#### S06B — S06 Confirmation (confirmation.html – duplicate submission)

- **Screen:** S06 Confirmation
- **Filename or state:** confirmation.html – duplicate submission
- **User story IDs:** US-07, US-08
- **Jira issue links:** [CDLT-13](https://sigmalabs-27.atlassian.net/browse/CDLT-13), [CDLT-14](https://sigmalabs-27.atlassian.net/browse/CDLT-14)
- **BPMN step or related decision:** Promise saved? (Yes – existing) → Show saved promise confirmation [M3]
- **Key data shown:** The original promise reference with a note that no second promise was created.
- **Business rule:** Confirming the same submission again (same synthetic submission identifier, for example a repeated confirmation click or Back then confirm) returns the original reference; no duplicate record is created. A separate submission with a matching amount and date is not a duplicate and gets its own reference (multiple active promises: unresolved business rule under T-01, CDLT-27).
- **Next step:** As S06 – “Return to my account” opens S03; no new promise is created.
- **Branch outcome:** Same submission identifier → original confirmation with “This submission was already recorded”.
- **Approval status:** Core Phase 1 capability.

#### S07A — S07 Assisted support (assisted-support.html – hand-off delivered, not accepted)

- **Screen:** S07 Assisted support
- **Filename or state:** assisted-support.html – hand-off delivered, not accepted
- **User story IDs:** US-09, US-10, US-02, US-07, US-01, US-16
- **Jira issue links:** [CDLT-15](https://sigmalabs-27.atlassian.net/browse/CDLT-15), [CDLT-16](https://sigmalabs-27.atlassian.net/browse/CDLT-16), [CDLT-8](https://sigmalabs-27.atlassian.net/browse/CDLT-8), [CDLT-13](https://sigmalabs-27.atlassian.net/browse/CDLT-13), [CDLT-7](https://sigmalabs-27.atlassian.net/browse/CDLT-7), [CDLT-22](https://sigmalabs-27.atlassian.net/browse/CDLT-22)
- **BPMN step or related decision:** Prepare hand-off: context and reason [M4] → Review context and accept case
- **Key data shown:** Plain-language reason, case reference, masked account, journey stage, permitted context (including the balance or eligibility decision and, for automatic routing, “hand-off initiated automatically”), hand-off attempt time, hand-off status “delivered – not yet accepted” (or “delivered – accepted by a representative” when a reused case already has an owner).
- **Business rule:** No appointment, response time or acceptance is claimed. Delivered is not accepted. Verification details are never included. An open case for the same account and concern is reused whatever its source (seeded or journey): its reference, owner, follow-up date and history are kept, new permitted journey context is appended and the reuse is audited. Cases for other concerns are not merged. If more than one existing case could match, no production matching policy is assumed: a case is created for assisted review, nothing is merged, and the candidates are listed in its context.
- **Next step:** “Return to my account” opens the account summary (S03) with the verified session intact; the case waits on the representative worklist and appears there as an outstanding request.
- **Branch outcome:** Reasons started automatically, with no customer request: ineligible, unknown eligibility, uncertain balance, payment-plan enquiry (P01, from S10), failed validation, business rule failed and correction attempts exhausted. Customer-initiated: hardship, dispute, general help. From the promise journey: failed save, uncertain save.
- **Approval status:** Core Phase 1 capability. Routing rules, queues and capacity to be confirmed (CDLT-27 / T-01). Representative acceptance SLA not agreed.

#### S07B — S07 Assisted support (assisted-support.html – failed or unconfirmed hand-off)

- **Screen:** S07 Assisted support
- **Filename or state:** assisted-support.html – failed or unconfirmed hand-off
- **User story IDs:** US-10
- **Jira issue links:** [CDLT-16](https://sigmalabs-27.atlassian.net/browse/CDLT-16)
- **BPMN step or related decision:** Prepare hand-off: context and reason [M4] (delivery not confirmed – the model has no dedicated step)
- **Key data shown:** Outstanding case reference, reason, context and the failed delivery attempt.
- **Business rule:** Successful delivery is never reported unless it happened. The outstanding case is preserved and retries do not create further cases.
- **Next step:** “Try sending again” re-attempts delivery on the same case.
- **Branch outcome:** Still failing → remains outstanding. Delivered → awaiting acceptance.
- **Approval status:** Core Phase 1 capability. Retry behaviour to be confirmed (CDLT-27 / T-01).

#### S07C — S07 Assisted support (assisted-support.html – online options paused (account under review))

- **Screen:** S07 Assisted support
- **Filename or state:** assisted-support.html – online options paused (account under review)
- **User story IDs:** US-09, US-15
- **Jira issue links:** [CDLT-15](https://sigmalabs-27.atlassian.net/browse/CDLT-15), [CDLT-21](https://sigmalabs-27.atlassian.net/browse/CDLT-21)
- **BPMN step or related decision:** Flag compliance / legal review – route TBD → Legal route pending confirmation
- **Key data shown:** Neutral wording only (no compliance detail is shown to the customer) and the existing case reference.
- **Business rule:** A customer cannot resume self-service while a compliance/legal hold is active (the model: do not progress self-service). Holds are never cleared automatically.
- **Next step:** “Return to my account” re-opens the restricted account-under-review state; no prohibited action becomes available. “Log out” is in the header.
- **Branch outcome:** Hold active → this state instead of S03–S06, including after “Return to my account”.
- **Approval status:** Core Phase 1 capability. Compliance routing, owner and criteria to be confirmed (open dependency).

#### S08 — S08 Verification failure (verification-failed.html)

- **Screen:** S08 Verification failure
- **Filename or state:** verification-failed.html
- **User story IDs:** US-01
- **Jira issue links:** [CDLT-7](https://sigmalabs-27.atlassian.net/browse/CDLT-7)
- **BPMN step or related decision:** Identity verified? (No) → Show secure contact guidance → Verification failed
- **Key data shown:** Plain explanation, retry option, secure assistance guidance. No balances or account records.
- **Business rule:** No protected information is revealed and no hand-off containing unverified customer information is created.
- **Next step:** Retry verification or use secure contact guidance.
- **Branch outcome:** Retry → S02. Guidance → general support. If the verification service is unavailable the same page adds “Verification may be temporarily unavailable” and is treated as failed.
- **Approval status:** Core Phase 1 capability.

#### S09 — S09 No overdue balance (no-overdue-balance.html)

- **Screen:** S09 No overdue balance
- **Filename or state:** no-overdue-balance.html
- **User story IDs:** US-02, US-03, US-01
- **Jira issue links:** [CDLT-8](https://sigmalabs-27.atlassian.net/browse/CDLT-8), [CDLT-9](https://sigmalabs-27.atlassian.net/browse/CDLT-9), [CDLT-7](https://sigmalabs-27.atlassian.net/browse/CDLT-7)
- **BPMN step or related decision:** Overdue balance outstanding? (No – confirmed) → Show no overdue balance / settled status → No collections action needed
- **Key data shown:** A message that no overdue payment is currently required, general support guidance, “Return to my account” option.
- **Business rule:** No promise and no collections case is created for a confirmed settled account. The verified session continues; only “Log out” or inactivity expiry ends it.
- **Next step:** “Return to my account” opens the account summary (S03).
- **Branch outcome:** Settled → Return to my account → S03.
- **Approval status:** Core Phase 1 capability.

#### S10 — S10 Payment plans unavailable and automatic assisted hand-off (payment-plan-unavailable.html)

- **Screen:** S10 Payment plans unavailable and automatic assisted hand-off
- **Filename or state:** payment-plan-unavailable.html
- **User story IDs:** US-09, US-10
- **Jira issue links:** [CDLT-15](https://sigmalabs-27.atlassian.net/browse/CDLT-15), [CDLT-16](https://sigmalabs-27.atlassian.net/browse/CDLT-16)
- **BPMN step or related decision:** Payment-plan query? (Yes) → Explain no self-service payment plan → Prepare hand-off: context and reason [M4]
- **Key data shown:** “Payment plans aren’t available online”, the statement that the enquiry has started an assisted review, the case reference, the reason “payment-plan enquiry”, the actual request status (“delivered – not yet accepted”, “accepted by a representative”, or “delivery not confirmed – outstanding”) and next steps with no response time.
- **Business rule:** P01 (approved by Priya on 11 December 2026, 09:54): selecting the payment-plan enquiry is the customer’s request for assistance. The portal explains that plans are unavailable online and automatically passes the permitted context to the existing representative queue, once per session, reusing a relevant open case and keeping its owner and follow-up. A failed or unconfirmed delivery is shown as outstanding and never claimed as received. There is no plan selection, instalment schedule, calculator, payment or specialist routing. Production routing and operational decisions remain gated under T-01 and T-02.
- **Next step:** “Return to my account”, “Go back”, and “Try sending again” if delivery was not confirmed. No second assistance request is needed.
- **Branch outcome:** Delivered → pending acceptance; accepted case reused → “already with a representative”. Delivery failed or unconfirmed → outstanding, retry available on the same case. Repeat visit, refresh or return to the account in the same session → this page or S03 with no new case. Settled account or blocked account → redirected (S09 or S03).
- **Approval status:** Exclusion of self-service plans confirmed in scope; automatic hand-off approved as P01; assisted route only.

#### S11S — S11 Representative sign-in (staff-sign-in.html)

- **Screen:** S11 Representative sign-in
- **Filename or state:** staff-sign-in.html
- **User story IDs:** US-11
- **Jira issue links:** [CDLT-17](https://sigmalabs-27.atlassian.net/browse/CDLT-17)
- **BPMN step or related decision:** Review context and accept case (access check – not itself modelled)
- **Key data shown:** Staff ID and passcode form, and the notice “Demonstration environment — fictional accounts and simulated transactions only.”
- **Business rule:** Representative pages require a signed-in staff account and are not linked from customer pages. Sign-in outcomes are audited.
- **Next step:** Sign in to open the worklist.
- **Branch outcome:** Success → S11. Failure → error, event recorded.
- **Approval status:** Core Phase 1 capability. Production authentication to be confirmed (CDLT-28 / T-02).

#### S11A — S11 Representative worklist and case review (representative-dashboard.html – authorised staff)

- **Screen:** S11 Representative worklist and case review
- **Filename or state:** representative-dashboard.html – authorised staff
- **User story IDs:** US-10, US-11, US-12
- **Jira issue links:** [CDLT-16](https://sigmalabs-27.atlassian.net/browse/CDLT-16), [CDLT-17](https://sigmalabs-27.atlassian.net/browse/CDLT-17), [CDLT-18](https://sigmalabs-27.atlassian.net/browse/CDLT-18)
- **BPMN step or related decision:** Prepare hand-off: context and reason [M4] → Review context and accept case → Record owner and follow-up due date [M5]
- **Key data shown:** Case reference, masked account, hand-off reason, stage and context, status, assigned representative, follow-up due date (or “Required – not set”), acceptance status, created time, an “Outstanding failures” summary and per-row notes for failed hand-offs, failed manager referrals and exhausted retries. The case panel adds the failure reason, hand-off and referral attempt history and the escalation status.
- **Business rule:** Only signed-in, authorised staff see case information. Every outstanding case keeps a follow-up requirement. Outstanding failures stay visible on the worklist, not only in the audit log; the exhausted-retry state reads “Unresolved — senior escalation recipient, channel and SLA not agreed.” and names no recipient, SLA or monitoring role. Who monitors the live worklist and the queue capacity are open decisions (D03, D07).
- **Next step:** Accept, offer transfer, set follow-up, handle standard assistance, request manager intervention, flag compliance/legal concern.
- **Branch outcome:** Accept → owner recorded. Case owned by someone else → no action controls (owner retained). Standard assistance → “Standard assistance in progress” (case stays open). Failed hand-off → shown as “Hand-off failed” and outstanding. Manager request → S12. Compliance flag → S13.
- **Approval status:** Core Phase 1 capability. Permissions, queues and training to be confirmed (CDLT-28 / T-02, CDLT-30 / T-03).

#### S11B — S11 Representative worklist and case review (representative-dashboard.html – account without permission)

- **Screen:** S11 Representative worklist and case review
- **Filename or state:** representative-dashboard.html – account without permission
- **User story IDs:** US-11
- **Jira issue links:** [CDLT-17](https://sigmalabs-27.atlassian.net/browse/CDLT-17)
- **BPMN step or related decision:** Review context and accept case (access check – not itself modelled)
- **Key data shown:** “Access denied” only – no case, account or customer information.
- **Business rule:** A staff account without case permissions must not see protected case information.
- **Next step:** Sign out or use an authorised account.
- **Branch outcome:** No permission → access denied (event recorded).
- **Approval status:** Core Phase 1 capability. Production access control to be confirmed (CDLT-28 / T-02).

#### S11C — S11 Representative worklist and case review (representative-dashboard.html – ownership and transfer)

- **Screen:** S11 Representative worklist and case review
- **Filename or state:** representative-dashboard.html – ownership and transfer
- **User story IDs:** US-12
- **Jira issue links:** [CDLT-18](https://sigmalabs-27.atlassian.net/browse/CDLT-18)
- **BPMN step or related decision:** Review context and accept case → Record owner and follow-up due date [M5]
- **Key data shown:** Current owner, pending transfer offers, follow-up due dates.
- **Business rule:** The current owner remains responsible until the recipient explicitly accepts a transfer; delivering an offer does not change ownership. Only the owner can change an owned case. A transfer of a compliance-held case (to an authorised representative only, with explicit acceptance) leaves the hold, the original flag reason, the flag time and the review obligation unchanged and never allows self-service to progress. This is synthetic behaviour that is not approved policy: Daniel must confirm it under D02.
- **Next step:** Offer a transfer; the recipient accepts explicitly.
- **Branch outcome:** Offer → pending (owner unchanged). Recipient accepts → ownership changes (audited).
- **Approval status:** Core Phase 1 capability.

#### S12A — S12 Manager referral and failed delivery (manager-referral.html – delivered, not yet accepted)

- **Screen:** S12 Manager referral and failed delivery
- **Filename or state:** manager-referral.html – delivered, not yet accepted
- **User story IDs:** US-13
- **Jira issue links:** [CDLT-19](https://sigmalabs-27.atlassian.net/browse/CDLT-19)
- **BPMN step or related decision:** Send actionable manager task → Manager task delivered? (Yes) → Manager task delivered; acceptance pending
- **Key data shown:** Case reference, reason, current owner, required action, follow-up deadline, referral status “delivered – not yet accepted”.
- **Business rule:** A delivered referral is not an accepted ownership transfer. The existing owner is retained until the manager explicitly accepts.
- **Next step:** The manager explicitly accepts.
- **Branch outcome:** Delivered → pending acceptance; owner unchanged. “Send referral” (owner only, no referral yet) → delivered or failed, with the attempt recorded on the same case.
- **Approval status:** Core Phase 1 capability. Manager recipient, channel and SLA to be confirmed (CDLT-27 / T-01). The model ends at “acceptance pending”; the acceptance step is a prototype extension.

#### S12B — S12 Manager referral and failed delivery (manager-referral.html – accepted, ownership transferred)

- **Screen:** S12 Manager referral and failed delivery
- **Filename or state:** manager-referral.html – accepted, ownership transferred
- **User story IDs:** US-13
- **Jira issue links:** [CDLT-19](https://sigmalabs-27.atlassian.net/browse/CDLT-19)
- **BPMN step or related decision:** Manager task delivered; acceptance pending → (acceptance not modelled)
- **Key data shown:** Owner changed to the accepting manager; audit entry.
- **Business rule:** Ownership transfers only after explicit acceptance by the manager (paused while a compliance hold is active).
- **Next step:** The case continues with the new owner.
- **Branch outcome:** Accepted → owner changed.
- **Approval status:** Core Phase 1 capability. Acceptance behaviour is a prototype extension beyond the model.

#### S12C — S12 Manager referral and failed delivery (manager-referral.html – failed delivery)

- **Screen:** S12 Manager referral and failed delivery
- **Filename or state:** manager-referral.html – failed delivery
- **User story IDs:** US-14
- **Jira issue links:** [CDLT-20](https://sigmalabs-27.atlassian.net/browse/CDLT-20)
- **BPMN step or related decision:** Manager task delivered? (No) → Retain ownership; log failed attempt → Two retries used? (proposed)
- **Key data shown:** Failed attempt in the attempt history on the original case; existing owner retained; outstanding status; follow-up requirement.
- **Business rule:** A failed referral never disappears or becomes resolved. The existing owner is retained.
- **Next step:** Mark a manual retry as due.
- **Branch outcome:** Failed → retry due or, when the limit is reached, unresolved.
- **Approval status:** Core Phase 1 capability. Retry count, timing and SLA are not agreed (CDLT-27 / T-01).

#### S12D — S12 Manager referral and failed delivery (manager-referral.html – manual retry)

- **Screen:** S12 Manager referral and failed delivery
- **Filename or state:** manager-referral.html – manual retry
- **User story IDs:** US-14
- **Jira issue links:** [CDLT-20](https://sigmalabs-27.atlassian.net/browse/CDLT-20)
- **BPMN step or related decision:** Two retries used? (No) → Schedule next retry due date → Send actionable manager task
- **Key data shown:** Retry control with a prior-delivery check; attempt history.
- **Business rule:** A prior-delivery check precedes every manual resend. The attempt limit is illustrative setting awaiting approval (three total attempts).
- **Next step:** Perform the manual retry.
- **Branch outcome:** Delivered → pending acceptance. Failed → failed or unresolved.
- **Approval status:** Core Phase 1 capability. Decision-gated (CDLT-27 / T-01).

#### S12E — S12 Manager referral and failed delivery (manager-referral.html – retry limit reached, unresolved senior escalation)

- **Screen:** S12 Manager referral and failed delivery
- **Filename or state:** manager-referral.html – retry limit reached, unresolved senior escalation
- **User story IDs:** US-14
- **Jira issue links:** [CDLT-20](https://sigmalabs-27.atlassian.net/browse/CDLT-20)
- **BPMN step or related decision:** Two retries used? (Yes) → Raise unresolved referral to senior operations → Escalation raised; case remains owned
- **Key data shown:** “Unresolved — senior escalation recipient, channel and SLA not agreed.” Existing owner, attempt history, outstanding status.
- **Business rule:** The case is never routed to an invented senior manager and no delivery to one is simulated or marked resolved. It keeps its owner and follow-up requirement.
- **Next step:** No further routine retries; the case stays on the worklist.
- **Branch outcome:** Limit reached → unresolved (not resolved).
- **Approval status:** Unresolved – recipient, channel and SLA not agreed (CDLT-27 / T-01).

#### S13A — S13 Compliance and legal hold (compliance-review.html – flag and pending hold)

- **Screen:** S13 Compliance and legal hold
- **Filename or state:** compliance-review.html – flag and pending hold
- **User story IDs:** US-15
- **Jira issue links:** [CDLT-21](https://sigmalabs-27.atlassian.net/browse/CDLT-21)
- **BPMN step or related decision:** Escalation required? (Compliance / legal) → Flag compliance / legal review – route TBD → Legal route pending confirmation
- **Key data shown:** Flag reason, current named owner, pending-review status, flag timestamp, elapsed pending time, review-due status against an illustrative one-business-day threshold, clearance outstanding.
- **Business rule:** Flagged cases stay on hold pending authorised handling. The review-due threshold only prompts review or escalation: it never resolves the case, removes the hold or transfers ownership. There is no control that clears a hold.
- **Next step:** Wait for authorised review (outside this system).
- **Branch outcome:** Flag → pending hold; clearance outstanding.
- **Approval status:** Core Phase 1 capability. Flag criteria, review-due threshold, recipient and legal workflow: illustrative setting awaiting approval (open dependency for the compliance lead).

#### S13B — S13 Compliance and legal hold (compliance-review.html – customer self-service blocked)

- **Screen:** S13 Compliance and legal hold
- **Filename or state:** compliance-review.html – customer self-service blocked
- **User story IDs:** US-15
- **Jira issue links:** [CDLT-21](https://sigmalabs-27.atlassian.net/browse/CDLT-21)
- **BPMN step or related decision:** Legal route pending confirmation (do not progress self-service)
- **Key data shown:** A customer on a held account sees only the neutral “account under review” page (S07C).
- **Business rule:** The customer cannot resume self-service whilst the hold is active.
- **Next step:** The customer can only return to the account-under-review state or log out.
- **Branch outcome:** Hold → blocked.
- **Approval status:** Core Phase 1 capability.

#### S13C — S13 Compliance and legal hold (compliance-review.html – coexisting manager referral)

- **Screen:** S13 Compliance and legal hold
- **Filename or state:** compliance-review.html – coexisting manager referral
- **User story IDs:** US-13, US-15
- **Jira issue links:** [CDLT-19](https://sigmalabs-27.atlassian.net/browse/CDLT-19), [CDLT-21](https://sigmalabs-27.atlassian.net/browse/CDLT-21)
- **BPMN step or related decision:** Escalation required? → Send actionable manager task + Flag compliance / legal review (precedence not specified in the model)
- **Key data shown:** A note that the compliance hold is applied first and a recorded manager referral cannot be accepted until clearance.
- **Business rule:** Precedence is an illustrative assumption: the model states precedence is not specified. Manager acceptance and the ownership transfer that follows it are paused while a hold is active. A representative-to-representative transfer offer is not paused by the hold (the hold itself is unaffected). Gareth supports such transfers only while the hold stays intact, the recipient is authorised and explicitly accepts, and the current owner stays responsible until then; Daniel must confirm this under D02. It is not approved policy.
- **Next step:** Await authorised clearance.
- **Branch outcome:** Hold + referral → referral recorded, transfer paused.
- **Approval status:** Precedence rule awaiting approval (CDLT-27 / T-01).

#### S14A — S14 Session expired and abandonment (session-expired.html – inactivity)

- **Screen:** S14 Session expired and abandonment
- **Filename or state:** session-expired.html – inactivity
- **User story IDs:** US-16
- **Jira issue links:** [CDLT-22](https://sigmalabs-27.atlassian.net/browse/CDLT-22)
- **BPMN step or related decision:** Inactivity timeout (boundary events on Enter verification details / Choose promise, plan query or help / Enter promise amount and date) → Abandonment → Log abandonment and last step [M6] → Verified draft amount available and review permitted? (No / unknown) → Abandoned; no assisted review
- **Key data shown:** A neutral “session ended” message. The abandonment record (stage, last completed step) appears in the staff report.
- **Business rule:** After a period of inactivity the session ends; further submission is refused; the last completed step is recorded once; no promise, reminder or draft-review case is created. Previously saved promises, cases and audit events are kept, and the customer must verify again. Inactivity on a completion page (confirmation, assisted support, no overdue balance, payment plan information) also ends the session but logs no abandonment. The model's “Yes” branch (conditional review of a verified, unsubmitted draft, US-17) is deferred and not demonstrated.
- **Next step:** “Start again and verify”.
- **Branch outcome:** Inactivity at verification, action selection or promise entry → ordinary abandonment.
- **Approval status:** Core Phase 1 capability. Timeout length: illustrative setting awaiting approval (CDLT-27 / T-01). US-17 draft-review branch deferred.

#### S14B — S14 Session expired and abandonment (session-expired.html – restart)

- **Screen:** S14 Session expired and abandonment
- **Filename or state:** session-expired.html – restart
- **User story IDs:** US-16
- **Jira issue links:** [CDLT-22](https://sigmalabs-27.atlassian.net/browse/CDLT-22)
- **BPMN step or related decision:** Abandoned; no assisted review → Enter verification details (restart)
- **Key data shown:** Restart control.
- **Business rule:** A restart requires verification again.
- **Next step:** Restart → S02.
- **Branch outcome:** Restart → verification.
- **Approval status:** Core Phase 1 capability.

#### S16 — S16 Reports and audit log (pilot-metrics.html)

- **Screen:** S16 Reports and audit log
- **Filename or state:** pilot-metrics.html
- **User story IDs:** US-18, US-19, US-20
- **Jira issue links:** [CDLT-24](https://sigmalabs-27.atlassian.net/browse/CDLT-24), [CDLT-25](https://sigmalabs-27.atlassian.net/browse/CDLT-25), [CDLT-26](https://sigmalabs-27.atlassian.net/browse/CDLT-26)
- **BPMN step or related decision:** Annotations M1–M6 (Display account and overdue balance, Validate and save promise, Show saved promise confirmation, Prepare hand-off, Record owner and follow-up due date, Log abandonment and last step)
- **Key data shown:** M1–M6 measures, self-service uptake, representative adoption (Not available), spreadsheet regression (Not available), promises versus collections, implemented-versus-future measurement, audit log (event type, actor, timestamp, reference, outcome, reason).
- **Business rule:** Measures are calculated only from recorded activity. Promises are not collections. Unmeasured items show “Not available”. No adoption percentages, savings, collections or return on investment are claimed.
- **Next step:** None (reporting view).
- **Branch outcome:** Not applicable.
- **Approval status:** Core Phase 1 capability. Basic abandonment events only (US-20 enhanced analytics deferred). Targets and pause thresholds are not approved (CDLT-27 / T-01, CDLT-28 / T-02).

## 13. Remaining limitations

- The portal runs entirely in the browser. Account, staff and case records come from `js/data.js`; activity is kept in `sessionStorage` for the session. There is no server, database or integration.
- Fictional credentials are held in `js/data.js` so the pages can be tested end to end. Real use needs a verified identity service and server-side access control (CDLT-28 / T-02).
- Eligibility, balance, save and delivery outcomes come from per-account test settings, not production rules.
- No payments are processed, no reminders or messages are sent, and no one is contacted.
- The BPMN reference is `submissions/phase-2/to_be_diagram.bpmn` (see §3). Its content matches the V4 workflow; no sign-off record exists in the repository, and the differences between the model and the prototype are listed in §3.
- Optional stories US-17 and US-21, and enhanced US-20 analytics, are deferred.
- **Validation routing now follows the amended CDLT-12 (Gareth, 11 December 2026).** Missing or malformed input is corrected inline up to an illustrative 3 unsuccessful submissions; reaching the limit, a business-rule failure or unavailable rules routes to assisted review automatically (§4A). The limit of 3 is a demonstration assumption that Gareth has not approved (open under D01).
- **Reconciliation of an uncertain write is not simulated.** After an uncertain save the account's further promise writes stay blocked (and reuse the open awaiting-reconciliation case) for the rest of the session; clearing it needs the authoritative write source (CDLT-28 / T-02).
- **Multiple active promises are an unresolved business rule under T-01 (CDLT-27).** Duplicates are recognised only by the synthetic submission identifier; separate submissions with matching values are all recorded, and multiple promises are not assumed to be permitted.
- **Reviewer access:** customer and representative views must be opened in the same browser tab (§1); there is no cross-tab synchronisation or backend. The staff pages are not linked from customer pages.
- Mermaid diagrams in §4A were syntax-checked with Mermaid 10 but not rendered on GitHub.

## 14. Test results

Tested in Chromium driven by Playwright against a local static server, using the example accounts above. Status values: **Passed**, **Failed**, **Not tested**, **Deferred by scope**.

| # | Check | Result | Evidence |
|---|---|---|---|
| 1 | Landing → verification → account summary → choose action → promise → review → confirmation (LTB-401001) | Passed | Reference PTP-000101 with the stored amount and date; confirmation states no payment has been taken |
| 2 | All 16 pages load without console errors | Passed | Every page loaded; no page or console errors in any run |
| 3 | Protected customer pages redirect to verification when not signed in; failed verification shows no account information | Passed | 7 pages by direct URL; wrong details and unavailable service (LTB-401002) showed no balance or name |
| 4 | Verification: required fields flagged accessibly (aria-invalid set) | Passed | 3 messages shown; 3 fields marked invalid |
| 5 | Promise validation: missing, non-numeric, zero, negative, below £1 minimum, above overdue balance, past date, beyond 30 days | Passed | Each returned its own plain-language message |
| 6 | One valid promise gives one consistent reference; a repeated confirmation of the same submission returns the original | Passed | Re-tested after the submission-identifier change (see rows 69–72): PTP-000101 returned for double-click, reload and Back-then-confirm; 1 promise stored |
| 7 | A recorded promise is never presented as a payment | Passed | Confirmation wording and account summary label (“A promise is not a payment”) |
| 8 | Settled account (LTB-401003) cannot create a promise or case | Passed | No-overdue page; promise-to-pay.html by URL redirected; 0 promises, 0 journey cases |
| 9 | Unknown balance (LTB-401004) shown as “Unavailable”, never £0, and routed to assisted support | Passed (routing superseded) | No “£0.00” text on the page. The customer-triggered routing described here was replaced by automatic routing (see EX-02 and the PF rows) |
| 10 | Ineligible (LTB-401005) and unknown-eligibility (LTB-401006) accounts cannot submit promises, including by URL | Passed (routing superseded) | 0 promises. Redirect target is now the restricted account summary after the automatic hand-off (see EX-03, EX-04) |
| 11 | Payment plan enquiry shows the required wording, offers no plan controls and routes to assisted support | Passed (routing superseded by P01) | LTB-401008; no radio/select/number inputs on the plan page. The “Speak to a representative” step no longer exists; see FS-1 to FS-4 |
| 12 | Hardship request is handed off with reason, stage and permitted context | Passed | LTB-401008: reason hardship, stage Choose next action, 3 context items |
| 13 | Validation rules unavailable (LTB-401009) routes to assisted support; nothing saved | Passed | 0 promises |
| 14 | Failed save (LTB-401010) shows no confirmation and creates no promise | Passed | 0 promises; confirmation.html redirected away |
| 15 | Uncertain write (LTB-401011) is awaiting reconciliation: no confirmation, no promise, case status “Awaiting reconciliation” | Passed | New check. 0 promises; reason and unconfirmed values recorded as context |
| 16 | Repeat request for the same reason reuses the open case; hand-off retries do not create extra cases | Passed | New check. LTB-401011 twice → 1 case; LTB-401012 retried twice and signed in again → 1 case with 3 attempts, still failed |
| 17 | Failed hand-off (LTB-401012) stays outstanding and is never reported as delivered | Passed | Status “Hand-off delivery failed – outstanding” after every retry |
| 18 | Compliance hold (LTB-401015) pauses all online options with neutral wording | Passed | 4 protected URLs redirected to the account-under-review page; no compliance/hardship wording |
| 19 | Verification credentials are not stored | Passed | New check. Security word absent from stored state |
| 20 | Inactivity timeout at verification, action selection and promise entry; expired session cannot submit; last step recorded once; no promise, reminder or draft case | Passed | Clock advanced in the browser; 3 abandonment records, none duplicated; promise/confirmation URLs redirected; 0 draft cases |
| 21 | Staff pages require sign-in; wrong passcode rejected; guest account sees no case data | Passed | Four staff pages redirected when signed out; guest pages held no case or account references |
| 22 | Representative accepts, records follow-up and offers a transfer; owner unchanged until the recipient accepts; non-owner cannot act | Passed | CASE-1001: Sam → offer to Jo (owner still Sam) → Jo accepts (owner Jo) |
| 23 | Cases without a due date show a follow-up requirement | Passed | New check. “Required – not set” in the worklist and “Follow-up required – not yet set” in case review |
| 24 | Manager referral: delivered is not accepted (owner retained); manager acceptance transfers ownership | Passed | CASE-1003: owner Sam while pending; Taylor accepts → owner Taylor |
| 25 | Failed referral attempts stay on the original case; manual retry needs a prior-delivery check; limit reached keeps owner and shows the exact unresolved wording; no resolve control; no senior recipient | Passed | CASE-1004: 3 failed attempts, owner Jo retained, follow-up retained, wording exact, 0 action buttons |
| 26 | Compliance hold: owner, reason, timestamp and review status visible; no clear control; one-business-day review-due state changes nothing | Passed | New check. CASE-1005 “Review due” after the clock advanced 5 days; still flagged, owner unchanged |
| 27 | Coexisting hold and manager referral pauses manager acceptance | Passed | CASE-1001: accept button disabled; owner unchanged |
| 28 | Reports: M1–M6 present; adoption and spreadsheet regression show “Not available”; no percentages; audit log columns | Passed | New check. Columns: ID, Time, Actor, Event, Reference, Outcome, Reason |
| 29 | Demonstration notice on the landing and staff sign-in pages only; placeholder number is not a dialable link | Passed | New check. Notice found on both; 0 tel: links |
| 30 | Accessibility – labels, heading hierarchy, contrast (computed), duplicate IDs, page language across 20 page states | Passed | One heading-order issue found (reports page jumped from h1 to h3) and fixed; re-checked |
| 31 | Accessibility – keyboard-only sign-in; logical tab order; visible focus on every tabbable element on the verification page | Passed | Order: skip link, brand, help link, three fields, Verify, General support; no element without a focus indicator |
| 32 | Accessibility – error summary and field messages (role, focus, aria-invalid, aria-describedby) | Passed | Promise form checked |
| 33 | Mobile width (390 px): no horizontal overflow and no touch target under 36 px | Passed | 8 customer and staff pages |
| 34 | Every screen has the required 10-field comment; Jira keys match the Phase 3 export | Passed | All 21 story keys and the 3 task keys match the backlog; every HTML file checked |
| 35 | Runs from a local static server | Passed | python3 -m http.server on 127.0.0.1 |
| 36 | Screen-reader behaviour (NVDA, JAWS, VoiceOver) | Not tested | Roles, labels and focus handling implemented but no assistive technology was used |
| 37 | Formal WCAG conformance or full automated accessibility audit | Not tested | Only the lightweight checks above were run |
| 38 | Browsers other than Chromium; VS Code Live Server specifically; opening files from disk (file://) | Not tested | Use a local static server |
| 39 | US-17 verified draft review and the BPMN’s conditional draft-review branch | Deferred by scope | Not demonstrated |
| 40 | US-20 enhanced abandonment analytics | Deferred by scope | Basic abandonment events only |
| 41 | US-21 mock interaction history | Deferred by scope | Not approved for Phase 1 production delivery |
| 42 | Real integration, production authentication and persistent storage (CDLT-28 / T-02) | Deferred by scope | Not part of this prototype |
| 43 | Return to account after a promise (LTB-401001, no re-verification) | Passed | Confirmation button reads “Return to my account” and opens `account-summary.html`; session still active for customer 1001; temporary journey state (entered amount/date, promise reference) cleared |
| 44 | Recorded promise appears on the summary and does not reduce the balance | Passed | PTP-000101 £100.00 listed with “A promise is not a payment”; overdue balance £482.50 before and after |
| 45 | Assisted-support return keeps the session and the existing case | Passed | CASE-2001 stayed the only journey case; summary lists it as “Passed to representatives – not yet accepted”; same request again reused CASE-2001 |
| 46 | Repeated navigation creates no duplicates | Passed | Return, back, reload ×2 and direct URL visits: 1 promise, 1 “Promise save” audit event, 1 journey case, 1 hand-off audit event. Back to the confirmation URL redirects away to the empty promise form |
| 47 | Explicit logout blocks protected pages and keeps records | Passed | “Log out” exists on summary, confirmation and assisted-support; after logout all 7 protected pages redirected to verification; 1 promise, 6 cases and the audit log (including one “Customer log out” event) kept |
| 48 | Session expiry requires verification again and keeps records | Passed | Playwright fake clock advanced 6 minutes on the account summary (abandonment logged, stage “Action selection”) and on assisted support (session ended, no abandonment); protected URL then showed the expired page; after re-verifying, PTP-000101 and CASE-2001 still displayed |
| 49 | Compliance hold (LTB-401015) after “Return to my account” | Passed | Returns to “We need to review this account first”; summary, choose-action, promise-to-pay, confirmation and plan URLs all redirect there; no case created; one “Self-service blocked” audit event |
| 50 | Uncertain balance (LTB-401004) and ineligible (LTB-401005) restrictions after returning | Superseded | Described the customer-triggered buttons “Ask a representative to review” and “Continue to assisted support”, which no longer exist. Replaced by EX-02 and EX-03 |
| 51 | Settled account (LTB-401003) returns to summary | Passed | “Return to my account” from no-overdue page; 0 promises, 0 cases |
| 52 | Failed save (LTB-401010) and uncertain write (LTB-401011) never appear as commitments | Passed | After returning: no PTP reference listed; “The promise was not recorded” shown on the support request; 0 promises stored. Failed hand-off (LTB-401012) listed as “Not confirmed as received – outstanding” |
| 53 | Task 3 main journey using clicks only after loading the landing page: landing → verification → account summary → eligibility result and choose action → promise entry → review → confirmation → return to account summary | Passed | LTB-401001. No address-bar navigation. Session still active (customer 1001) and the recorded promise `PTP-000101` listed |
| 54 | Invalid promise submissions | Passed | Empty form; non-numeric amount with an impossible date (31/02); amount above balance with a date beyond 30 days; £0.50 with a past date. Each showed its own messages; 0 promises and 0 cases created. “Change details” on the review step kept the entered amount |
| 55 | Duplicate submission through the clickable journey (superseded by rows 69–72) | Superseded | The original check treated a second promise with the same amount and date as a duplicate. That rule was replaced by the submission-identifier rule, so this row is retained for history only |
| 56 | Payment-plan enquiry through clicks | Superseded by P01 | The customer-triggered “Speak to a representative” button was replaced by automatic hand-off; see EX-11 and FS-1 to FS-4 |
| 57 | Failed identity verification and service-unavailable variant | Passed | Wrong security word (LTB-401001) and LTB-401002 both reached the failure page with no account data; the unavailable note showed only for LTB-401002; “Try again” returned to verification |
| 58 | Unknown eligibility (LTB-401006) and validation rules unavailable (LTB-401009) | Passed (401006 routing superseded) | 401009 routed automatically with reason “Promise could not be validated” (unchanged). 401006 was routed by a customer click when this was run; it is now automatic (see EX-04) |
| 59 | Failed hand-off retry (LTB-401012) | Passed | “Your request is still outstanding”; “Try sending again” left the case failed with 2 attempts and 1 case for the account |
| 60 | Representative workflow: wrong passcode rejected; accept CASE-1001; record follow-up; offer transfer to Jo; accept transfer; non-owner blocked | Passed | Owner Sam after acceptance; owner still Sam with a pending transfer to Jo; Jo after Jo accepted; Jo saw “Only the current owner can change this case” and a disabled transfer control on CASE-1002 |
| 61 | Failed manager referral and unresolved escalation; manager acceptance | Passed | CASE-1004: two prior-delivery-checked retries failed, then the exact “Unresolved — senior escalation recipient, channel and SLA not agreed.” wording, owner Jo kept, no retry or accept controls. CASE-1003: owner Sam until Taylor accepted, then Taylor |
| 62 | Standard assistance, compliance flag and its customer effect | Passed | CASE-1002 status “Standard assistance in progress”; after Sam flagged it the compliance card showed no action buttons, and LTB-401008 then landed on “We need to review this account first” with no compliance wording |
| 63 | Access denial and reporting evidence | Passed | `guest.account` saw “Access denied” with no case references; Reports showed M1–M6, “Representative adoption” as not available and 67 audit events |
| 64 | Screen annotations audit | Passed | 33 HTML comments and 33 README entries: all 10 fields present, identical text in both, every story's Jira key matches §10 and the Phase 3 export. One defect found and fixed during this audit: a Jira-update edit had dropped the BPMN line from the S07A annotation in the HTML and README |
| 65 | Link integrity | Passed | All 48 local link and redirect targets resolve to existing files; no `tel:` links |
| 66 | Mermaid diagrams in §4A | Passed (syntax only) | Both parse with Mermaid 10. Rendering on GitHub was not tested |
| 67 | Reviewer Walkthrough scenarios 1–15, 17 and 18 | Passed | Every step and expected outcome was executed in Chromium with the accounts listed, except scenario 9, which was re-run after the final corrections (rows 69–72). Scenario 16 was executed with a fake browser clock advanced 6 minutes (see rows 48 and 53); a real 5-minute wait was not run |
| 68 | Failed checks | None | No check failed in the final run. Issues found and corrected earlier: reports heading order; the dropped S07A annotation line described in row 64. No navigation defect was found in the Task 3 journey |
| 69 | Final corrections: submission identifier generated per attempt and preserved on reload and repeated confirmation clicks | Passed | Review for LTB-401001 got `SUB-PWJ62G`; the identifier was unchanged after a page reload; two synchronous clicks on **Confirm** gave 1 promise (`PTP-000101`), 1 “Promise save” event and 0 “Duplicate submission” events |
| 70 | Same submission identifier already recorded returns the original reference | Passed | Back to the review page showed “This promise has already been recorded”; confirming again showed `PTP-000101` with “This submission was already recorded”; repeated twice: still 1 promise, 2 “Duplicate submission” events whose reason quotes `SUB-PWJ62G` |
| 71 | Separate submissions with matching amount and date are not duplicates | Passed | Two further submissions of £120.00 on the same date got new identifiers (`SUB-9FS1RN` and another) and new references (`PTP-000102`, `PTP-000103`); no new “Duplicate submission” event; both listed on the summary; overdue balance still £482.50. Starting a new promise from the menu after a recorded one gave an empty form, not the stale review |
| 72 | Failed and uncertain saves with repeated attempts | Passed for the failed save; superseded for the uncertain write | LTB-401010: two attempts got different submission identifiers, 0 promises, no confirmation, no “Duplicate submission” events. For LTB-401011 this row recorded a second attempt being written again; that was corrected in Task 4 (a second attempt is now blocked until reconciliation, see EX-09 in the Task 4 section) |
| 73 | Validation behaviour unchanged (inline errors; rule-failure help option; rules-unavailable routing) | Superseded | Described the optional “Speak to a representative instead” button, which no longer exists. Replaced by the GF rows below |
| 74 | Annotation and README consistency after the final corrections | Passed | 33 HTML comments and 33 README entries: all 10 fields present, text identical in both, Jira keys match the story IDs; no stale “same amount and date” duplicate wording remains in the README, pages or script |
| 75 | Mermaid diagram edit (“same submission ID already recorded”) | Passed (syntax only) | Both diagrams re-parse with Mermaid 10. GitHub rendering was not tested |

## Phase 4 — Task 4: Exception Handling Verification

Task 4 is a validation exercise: no feature was added. All 18 exception pathways below were **re-run on 10 December 2026** in Chromium (Playwright, local static server) using the existing synthetic accounts and staff logins, and the simulated state (`sessionStorage`) and audit log were inspected, not just the on-screen messages. Normal exception pathways were reached by clicking from the landing page or the staff worklist. Direct URLs were used only for access-restriction checks and to open `staff-sign-in.html`, which is not linked from customer pages. Customer and representative views were used in the same tab (§1). Earlier rows in §14 are cited only where stated.

**Summary:** 18 exception pathways reviewed; 18 demonstrated; 18 passed, 0 failed, 0 not executed. One defect was found and corrected (EX-09, below).

| ID | Story (Jira) | Trigger or precondition | Account used | Clickable pathway | Expected | Actual observed outcome | Status | Outstanding approvals |
|---|---|---|---|---|---|---|---|---|
| EX-01 | US-01 ([CDLT-7](https://sigmalabs-27.atlassian.net/browse/CDLT-7)) | Wrong security word | `LTB-401001` / Hartley (wrong word) | Landing → **Access my account** → **Verify** → failure page → **Try again** | No protected information; retry or secure assistance | No name, reference or balance shown. Links: Try again, General support. No session, 0 cases, 0 promises. Audit “Failed – no account data disclosed”. Direct `account-summary.html` redirected to verification. The service-unavailable variant (`LTB-401002`) was tested earlier (row 57) and not re-run | Pass | Verification method (T-01, T-02) |
| EX-02 | US-03 ([CDLT-9](https://sigmalabs-27.atlassian.net/browse/CDLT-9)) | Balance uncertain | `LTB-401004` / Pierce | Verify only (no further click) → assisted support → **Return to my account** | Balance unavailable; assisted review started | Re-run after the automatic-hand-off amendment (10 December 2026, evening). Landing on `assisted-support.html` straight after verification; `CASE-2001` (reason “Overdue balance uncertain or unavailable”) delivered; context holds “hand-off initiated automatically”, “Account status: unavailable”, “Overdue balance: unavailable”; audit “Initiated – Overdue balance uncertain or unavailable”. After Return: restricted summary with no Continue and no help button, request listed. Two refreshes, `choose-action.html`, `promise-to-pay.html` and Back all showed the summary; 1 case and 1 automatic-routing audit event | Pass | None specific |
| EX-03 | US-04 ([CDLT-10](https://sigmalabs-27.atlassian.net/browse/CDLT-10)) | Account not eligible | `LTB-401005` / Alder | Verify only → assisted support → **Return to my account** | Promise capture blocked; assisted review started | The seeded `CASE-1001` was reused (no new case); context gained the automatic-routing line, “Account status: Overdue” and “Overdue balance: £720.00 (confirmed)”. After Return: restricted summary with the request listed; refresh, `choose-action.html`, `promise-to-pay.html` and Back all showed the summary; 0 promises | Pass | Eligibility rules (T-01) |
| EX-04 | US-04 (CDLT-10) | Eligibility unknown | `LTB-401006` / Smithson | Verify only → assisted support → **Return to my account** | Assisted review without assuming eligibility | New `CASE-2002`, reason “Eligibility could not be determined”, context “Eligibility result: unknown” and “Overdue balance: £265.20 (confirmed)”; audit “Initiated – Eligibility could not be determined” and “Unknown – treated as not eligible”; same navigation results as EX-03; 0 promises | Pass | Eligibility rules (T-01) |
| EX-05 | US-06 ([CDLT-12](https://sigmalabs-27.atlassian.net/browse/CDLT-12)) | Missing or malformed details | `LTB-401001` / Hartley | Continue → **Make a promise to pay** → submit empty, then `abc` with `31/02/2026`, then valid values | Inline correction without a case, bounded | Re-run 11 December 2026: field errors, focused alert summary, “2 correction attempts left” then “1 left”; count survived refreshes; 0 promises and 0 cases; audit “Rejected – correctable (attempt n of 3)”; valid values proceeded to review and reset the count. Three bad submissions in a row routed to assisted support (see GF-3) | Pass | The limit of 3 is not approved (D01); amended CDLT-12 |
| EX-06 | US-06 (CDLT-12) | Business-rule failure | `LTB-401001` / Hartley | Promise page → amount `9999`, date 60 days ahead → **Review my promise** | Explain the failure and route to assisted support | Re-run 11 December 2026: routed straight to assisted support with “Your promise didn’t meet the current rules…”; case reason “Promise failed a business rule”, context “Rule failed: maximum amount; date too far ahead”; the value 9999 appears nowhere in the stored state; 0 promises; a repeat reused the same case | Pass | Amount and date limits (D01 / T-01) |
| EX-07 | US-06 (CDLT-12) | Validation rules unavailable | `LTB-401009` / Thomas | Promise page → valid amount and date → **Review my promise** | Block submission; route to assisted review | Routed straight to assisted support; no review step created; 0 promises; 1 case; audit “Rules unavailable – routed to assisted support” | Pass | Validation rules (T-01) |
| EX-08 | US-07 ([CDLT-13](https://sigmalabs-27.atlassian.net/browse/CDLT-13)) | Confirmed failed save | `LTB-401010` / Mitchell | Promise → review → **Confirm and record my promise** → **Return to my account** | No confirmation; assisted review | No “Your promise is recorded”. `confirmation.html` by URL redirected away. 0 promises; 1 case; audit “Failed – not recorded”. Summary shows “The promise was not recorded” and no PTP reference | Pass | Persistence and retry rules (T-02) |
| EX-09 | US-07 (CDLT-13) | Uncertain save | `LTB-401011` / Dunn | As EX-08, then **Return to my account** and attempt another promise | No confirmation; reconciliation before a further write | First attempt: no confirmation, case “Awaiting reconciliation – promise write unconfirmed”, message “please don’t submit it again” (reworded in Task 5 to “A representative will need to review this before you submit another promise”), 0 promises. **Second attempt: before correction it wrote again; now audited “Blocked – earlier write unconfirmed; reconciliation required”, the existing case is reused (1 case), 0 promises, session active** | Pass (after correction) | Reconciliation process and authoritative source (T-02); not simulated |
| EX-10 | US-07 (CDLT-13) | Repeated submission identifier | `LTB-401001` / Hartley | Review → **Confirm** → browser **Back** → **Confirm** again | Original reference, no duplicate | Identifier `SUB-5NQ93X`; second confirmation returned the same `PTP-000101` with “This submission was already recorded”; 1 promise; audit reason “Submission SUB-5NQ93X already recorded”; balance unchanged at £482.50 | Pass | Whether several active promises are allowed (T-01); real idempotency (T-02) |
| EX-11 | US-09 ([CDLT-15](https://sigmalabs-27.atlassian.net/browse/CDLT-15)) | Payment-plan enquiry | `LTB-401008` / Easton; `LTB-401012` / Fairley (delivery failure) | Continue → **Ask about payment plans** (no second request) | Plans unavailable; assisted hand-off started | Re-run 11 December 2026 after P01: automatic hand-off, case reference and status shown, reason “payment-plan enquiry”, 0 plan controls, 1 case reused on repeats; failed delivery shown as outstanding (see FS-1 to FS-5) | Pass | Plan options are out of scope; production routing under T-01 / T-02 |
| EX-12 | US-10 ([CDLT-16](https://sigmalabs-27.atlassian.net/browse/CDLT-16)) | Hand-off cannot be delivered | `LTB-401012` / Fairley | Continue → **Request assistance** → **Try sending again** ×2 → **Return to my account** | Outstanding case retained, no duplicate | “Your request is still outstanding”. 1 case with 3 failed attempts, status “Hand-off delivery failed – outstanding”, never reported delivered. Summary shows “Not confirmed as received – outstanding”; session active. Worklist shows “Hand-off failed” and “Required – not set” | Pass | Retry behaviour (T-01) |
| EX-13 | US-11 ([CDLT-17](https://sigmalabs-27.atlassian.net/browse/CDLT-17)) | Account without permission; signed-out access | `guest.account` / `Guest-2026` | `staff-sign-in.html` → **Sign in** | No protected case information | “Access denied”; 0 tables; no CASE or LTB references on the worklist, referral, compliance or reports pages; 1 “Access denied” audit event. Signed out, all four staff pages redirected to sign-in; a wrong passcode was rejected | Pass | Production access control (T-02) |
| EX-14 | US-12 ([CDLT-18](https://sigmalabs-27.atlassian.net/browse/CDLT-18)) | Transfer offered, not accepted | `sam.reynolds` / `Sam-2026`; `jo.whitfield` / `Jo-2026` | Sam: worklist → `CASE-1002` → **Offer transfer** → **Sign out**; Jo: `CASE-1002` → **Accept transfer** | Existing owner remains responsible | After the offer: owner Sam, pending recipient Jo, 0 ownership events, follow-up kept. Jo before accepting: owner controls disabled, owner shown as Sam. After accepting: owner Jo, audit “Sam Reynolds → Jo Whitfield (explicit acceptance)” | Pass | None specific |
| EX-15 | US-14 ([CDLT-20](https://sigmalabs-27.atlassian.net/browse/CDLT-20)) | Manager referral delivery failed | `jo.whitfield` / `Jo-2026` | **Manager referral** → `CASE-1004` → **Mark manual retry as due** → **Perform manual retry** | Attempt recorded against the original case | Seeded failed attempt shown; a retry without the prior-delivery check was refused (attempts stayed at 1); with the check, attempt 2 was recorded on the same case; owner Jo; no new case | Pass | Retry limit and timing (T-01) |
| EX-16 | US-14 (CDLT-20) | Retry limit exhausted | `jo.whitfield` / `Jo-2026` | As EX-15, one further retry | Labelled unresolved senior escalation | After attempt 3: “Unresolved — senior escalation recipient, channel and SLA not agreed.” Owner Jo kept; follow-up date kept; status “Open – referral unresolved (senior escalation not agreed)”; no retry or accept controls; limit labelled “proposed limit – awaiting approval”; no senior recipient named | Pass | Senior recipient, channel, SLA and the 3-attempt limit (T-01) |
| EX-17 | US-15 ([CDLT-21](https://sigmalabs-27.atlassian.net/browse/CDLT-21)) | Compliance/legal hold | `LTB-401015` / Holdsworth; `sam.reynolds`; `taylor.brooks` / `Taylor-2026` | Customer: Verify → hold page → **Return to my account**. Staff: **Compliance** → `CASE-1005`; flag `CASE-1003`; **Manager referral** as Taylor | Case stays held; self-service restricted | Customer: neutral “account under review”; 6 protected URLs and Return all led back to it; 0 cases or promises. Staff: after the clock moved 5 days `CASE-1005` was still flagged, “Review due”, owner Sam, no buttons, clearance “Outstanding”. With `CASE-1003` flagged, Taylor’s accept button was disabled and Sam stayed owner. 0 clearance events | Pass | Flag criteria, 1-business-day review threshold, precedence (T-01) |
| EX-18 | US-16 ([CDLT-22](https://sigmalabs-27.atlassian.net/browse/CDLT-22)) | Inactivity at the review step | `LTB-401001` / Hartley | Verify → promise → **Review my promise** → idle (browser clock +6 minutes) → **Start again and verify** | Session ended; abandonment logged once | Session expired; 1 abandonment record (stage “Promise entry”, last step “Promise reviewed”) and 1 audit event, still 1 after reloads and a further 6 minutes; 0 promises, 0 cases, 0 reminder events; promise and summary URLs redirected to the expired page; a stale confirm click was blocked (“Submission blocked”, 0 promises); after re-verifying `PTP-000101` was still listed | Pass (fake clock) | 5-minute timeout (T-01) |

### Operational safeguards checked

| Safeguard | Evidence |
|---|---|
| Unresolved cases stay open | Failed hand-off (EX-12), failed referral and exhausted referral (EX-15, EX-16) and held cases (EX-17) all remained on the worklist with open statuses |
| Owner retained until an accepted transfer | EX-14: Sam stayed owner after the offer; ownership changed only on Jo’s acceptance and was audited |
| Delivery is not acceptance | `CASE-1003` (referral delivered): owner Sam until Taylor accepts; with a hold, Taylor’s accept button was disabled |
| Follow-up requirements visible | Cases without one show “Required – not set” (EX-12); the exhausted referral kept its follow-up date (EX-16) |
| Attempts stay on the original case | EX-12 (3 hand-off attempts, 1 case) and EX-15/EX-16 (3 referral attempts on `CASE-1004`) |
| No fictional senior recipient | EX-16: the recipient field reads “no senior recipient or escalation channel has been agreed”; no senior manager is named or routed to |
| No automatic compliance clearance | EX-17: flag persisted after 5 days; no clearance, release or resolution event in the audit log |
| Thresholds unapproved | Retry limit, review-due threshold and precedence are all shown with “proposed” or “illustrative – awaiting approval” labels (§6) |

### Defect corrected, observations left unchanged

- **Defect corrected (EX-09):** the expected outcome requires reconciliation before a further write, but a second promise attempt after an uncertain save was written again. `js/app.js` now blocks the write, audits it and reuses the existing awaiting-reconciliation case. Annotations, §4A, §5, §13 and walkthrough scenario 8 were updated; row 72 was marked superseded for the uncertain case.
- **Observation (not changed):** a representative-to-representative transfer offer is still allowed on a held case; the hold is unaffected. The `compliance-review.html` annotation now says so. Whether it should pause is for T-01.
- **Observation (resolved in Task 5):** seeded cases were not matched by the “reuse the open case” rule, so an account with a seeded case (for example `LTB-401005`, `CASE-1001`) got a second, journey-created case for the same reason. Seeded and journey cases are now both reused; see the Task 5 section.
- **Customer next actions:** no exception leaves the customer without a clickable next step (Try again; Return to my account after an automatic hand-off; Go back; Start again and verify; Try sending again when delivery was not confirmed). The account-under-review page offers only **Return to my account** (which returns to the same page) and **Log out**. For uncertain-balance, not-eligible, unknown-eligibility and payment-plan cases the hand-off is now automatic, so the former “Ask a representative”, “Continue to assisted support” and “Speak to a representative” buttons no longer exist.

### Abandonment scope (unchanged)

Ordinary abandonment records the last journey stage once; the expired session cannot submit; saved promises and cases are preserved; no reminder is sent and no follow-up case is created. US-17 optional draft review (CDLT-23), enhanced abandonment analytics (US-20) and optional interaction history (US-21) remain **deferred**, and no customer-contact pathway was added.

### Limitations of this verification

- Chromium only, one tab, local static server, synthetic data. Other browsers and a real 5-minute wait were not tested; expiry used a fake clock.
- The EX-01 service-unavailable variant (`LTB-401002`) reuses earlier evidence (row 57).
- Retry limits, review-due thresholds, validation limits, the CDLT-12 refinement, multiple active promises and senior escalation remain unapproved.

## Phase 4 — Task 5: Final Prototype Review

This section prepares the prototype for stakeholder validation. It is evidence and preparation only: no stakeholder review has taken place and nothing here is approved. The review record is [`stakeholder_review.md`](../stakeholder_review.md).

### 1. Final Jira backlog reference

The final export is [`legacy_trust_export.csv`](../../phase-3/legacy_trust_export.csv), the only file in `submissions/phase-3/`. It is used as the authoritative backlog. The expected figures were verified directly from the file, and the CSV was not modified.

| Figure | Expected | Found in the CSV | Result |
|---|---|---|---|
| User stories | 21 | 21 (`Issue Type` = Story, CDLT-7 to CDLT-26 and CDLT-29) | Matches |
| Enabling tasks | 3 | 3 (CDLT-27, CDLT-28, CDLT-30) | Matches |
| Epics | 4 | 4 (CDLT-3 to CDLT-6) | Matches |
| Formal dependencies | 53 | 53 distinct “Blocks” links (53 outward and the same 53 inward) | Matches |
| Provisional effort | 504 person-hours | 504 h: the `Original estimate` field sums to 1,814,400 s; each issue’s field also equals the figure written in its description | Matches |

All 24 Jira keys referenced in the pages, annotations, scripts and README exist in the export, and each story-ID-to-key pair in §10 matches the story summaries.

**Cross-check of implemented screens and branches against the exported acceptance criteria.** Every story’s criteria were compared with the prototype. The following differences remain and are **reported, not corrected**, because changing a requirement needs approval and a Jira update first:

| Story (Jira) | Exported criterion | Prototype behaviour | Treatment |
|---|---|---|---|
| US-03 ([CDLT-9](https://sigmalabs-27.atlassian.net/browse/CDLT-9)), US-04 ([CDLT-10](https://sigmalabs-27.atlassian.net/browse/CDLT-10)) | A missing or contradictory balance, an ineligible account or unknown eligibility blocks capture and the reason is passed to the hand-off | Capture is blocked, but the hand-off was created only when the customer clicked “Ask a representative to review” or “Continue to assisted support” | **Resolved after Priya’s feedback (10 December 2026):** the hand-off now starts automatically (see the final section) |
| US-06 ([CDLT-12](https://sigmalabs-27.atlassian.net/browse/CDLT-12)) | Any failed validation is supplied to the shared assisted-service path | Bounded inline correction (illustrative 3), then automatic assisted review; business-rule failures and unavailable rules route automatically | **Resolved by the amended CDLT-12 (Gareth, 11 December 2026).** The limit of 3 is not approved (D01) |
| US-14 ([CDLT-20](https://sigmalabs-27.atlassian.net/browse/CDLT-20)) | Attempt count persists across sessions; on exhaustion a senior operations exception is raised with case ID, attempt history, action and deadline | Counts persist only within the browser tab’s `sessionStorage`. The exhausted state is shown as unresolved and no senior exception is created, because no recipient, channel or SLA is agreed | By design; unresolved |
| All audit criteria | Audit records include rule version and follow approved access and retention (CDLT-28) | Audit events record type, actor, time, reference, outcome and reason, with no rule version and no retention model | Production dependency (T-02) |
| US-10 ([CDLT-16](https://sigmalabs-27.atlassian.net/browse/CDLT-16)) | Unknown facts are explicitly marked | Context lines say “uncertain”, “unknown” or “NOT a saved promise”; there is no structured “unknown” marker | Partly met |
| US-18 to US-20 ([CDLT-24](https://sigmalabs-27.atlassian.net/browse/CDLT-24) to [CDLT-26](https://sigmalabs-27.atlassian.net/browse/CDLT-26)) | Defined denominators, observation windows and baselines | Basic event-based measures; several show “Not available”; enhanced abandonment analytics deferred | Partly met by design |
| US-17 ([CDLT-23](https://sigmalabs-27.atlassian.net/browse/CDLT-23)), US-21 ([CDLT-29](https://sigmalabs-27.atlassian.net/browse/CDLT-29)) | Optional draft review; optional interaction history (no acceptance criteria exported) | Not implemented | Deferred |

All other criteria for US-01, US-02, US-05, US-07, US-08, US-09, US-11, US-12, US-13, US-15 and US-16 are met within the prototype’s simulated scope, as evidenced in §14 and the Task 4 section.

### 2. Amendments made in Task 5

- **Seeded-case reuse (US-10 / CDLT-16).** An open case for the same account and concern is now reused whatever its source. Its reference, owner, follow-up date and audit history are preserved, new permitted journey context is appended (including a “repeat request from verified portal session” line), and the reuse is audited with the number of context items appended. Cases for other concerns on the same account are not merged, cases under a compliance flag or in standard assistance are not matched, and a reused case that already has an owner is described to the customer as “already with one of our representatives”. If more than one existing case could match, no matching policy is invented: a new case is created for assisted review, nothing is merged, and the candidates are listed in its context. This ambiguity branch cannot occur with the shipped fixtures and was tested by adding a second matching case to the synthetic state.
- **Uncertain-save communication (US-07 / CDLT-13).** A confirmed failure now says “Your promise was not recorded, so nothing has been saved.” An uncertain write says “We could not confirm whether your promise was recorded. A representative will need to review this before you submit another promise.” The account summary uses the matching wording for each (it no longer says an uncertain promise was not recorded), further writes stay blocked while reconciliation is outstanding and reuse the open case, and the audit keeps “Failed – not recorded”, “Uncertain – awaiting reconciliation” and “Blocked – earlier write unconfirmed” as separate outcomes.
- **Documentation:** relative CSV link, stakeholder demonstration guide (before the Reviewer Walkthrough), updated annotations, and the stakeholder review record.

### 3. Final regression results

Run on 10 December 2026 in Chromium (Playwright, local static server, fake clock where noted), inspecting the simulated state and audit log.

| # | Check | Result | Evidence |
|---|---|---|---|
| T5-1 | Seeded case reused | Passed | `LTB-401008` / Easton hardship request reused `CASE-1002`: 0 new cases, owner Sam Reynolds, follow-up 17 Dec 2026, created time and status unchanged, 1 context item appended; page said “already with one of our representatives” with “Delivered – accepted by a representative”; audit “Existing case reused… 1 context item appended; owner, follow-up and history unchanged”. Repeating the request added 0 context and 0 cases |
| T5-2 | Unrelated cases not merged | Passed | Easton “dispute” created a new case (`CASE-2001`) and left `CASE-1002` untouched. `LTB-401013` / Reed “dispute” reused seeded `CASE-1003` with owner, follow-up, status and referral state unchanged; Reed “general help” created a separate case |
| T5-3 | Unowned seeded case reused | Passed | `LTB-401005` / Alder reused `CASE-1001` (no owner, “hasn’t been accepted”); no second case for the account |
| T5-4 | Journey-generated cases reused | Passed | `LTB-401004` / Pierce twice: 1 case, audit “reused”. `LTB-401012` / Fairley twice: 1 case, hand-off still failed and still shown as outstanding |
| T5-5 | Ambiguous match | Passed (synthetic state edit) | With `CASE-1001` and an injected matching `CASE-9999`, Alder’s request created one review case (`CASE-2003`) listing both candidates; neither original changed; audit “Ambiguous match – case created for assisted review; no existing case merged”; a repeat reused the review case |
| T5-6 | Confirmed failure wording | Passed | `LTB-401010` / Mitchell: “Your promise was not recorded, so nothing has been saved”; no uncertainty wording; summary “The promise was not recorded.”; audit “Failed – not recorded”; 0 promises |
| T5-7 | Uncertain-save wording and blocking | Passed | `LTB-401011` / Dunn: exact required sentence, no “not recorded” claim, no confirmation; summary “We could not confirm whether the promise was recorded…”; a second attempt wrote nothing, reused the same case (1 case) and audited “Blocked – earlier write unconfirmed; reconciliation required”; 0 promises |
| T5-8 | Ownership and follow-up intact in the staff view | Passed | Sam’s worklist showed `CASE-1002` owner Sam Reynolds, follow-up 17 December 2026, accepted, with one added repeat-request context line |
| T5-9 | Main customer journey and the demonstration guide | Passed | All ten demonstration steps were executed by clicking in one tab (new case `CASE-2002`, owner and follow-up recorded, `CASE-1004` unresolved wording, `CASE-1005` hold, Holdsworth restricted, M1–M6 and audit present) |
| T5-10 | Annotations and README | Passed | 33 HTML comments and 33 README entries match field for field; all 24 referenced Jira keys exist in the CSV; story-to-key table consistent |
| T5-11 | Earlier exception evidence (EX-01 to EX-18) | Not re-run in full | Only the amended behaviours (EX-03 case reuse, EX-08/EX-09 wording) were re-tested above; other EX rows rely on the Task 4 run |
| T5-12 | Other browsers; real 5-minute inactivity wait; GitHub rendering of the diagrams | Not tested | As in earlier sections |

### 4. Operational decisions that remain open

No new production policy was implemented for any of these. All need stakeholder approval and, where they change a requirement, a Jira update first: whether compliance-held cases may be transferred between representatives (currently allowed; the hold is unaffected); whether multiple active promises are permitted; whether a new promise should supersede an existing one (currently each is recorded separately); the CDLT-12 validation-routing refinement; the manager-referral retry limit; compliance pending deadlines and precedence; the representative acceptance SLA; the senior escalation recipient and channel (the state stays labelled “Unresolved — senior escalation recipient, channel and SLA not agreed.”); and (settled afterwards) the payment-plan question, which Priya approved as P01 on 11 December 2026 and which is now implemented. The earlier question about automatic hand-off for blocked accounts was settled by Priya on 10 December 2026 and is implemented (see the final sections).

### 5. Scope confirmation

Priya has explicitly rejected manual case creation and representative-initiated promise capture for telephone customers, so telephone-initiated cases stay in the bank’s existing systems during the pilot. This is recorded as established context, not new feedback. **Later considerations, not approved Phase 1 functionality:** telephone-initiated case recording and self-service payment-plan selection. Also not implemented: online payments, live database integration, automated reminders, automated specialist routing, US-17 draft review, US-21 interaction history and enhanced US-20 analytics. All data is synthetic.

### 6. BPMN verification

Superseded by the BPMN section (§3): the file `submissions/phase-2/to_be_diagram.bpmn` was located, inspected directly and found to match the V4 workflow; formal sign-off evidence is not in the repository. The BPMN was not modified.

### 7. Remaining discrepancies

The acceptance-criteria differences in section 1 and the open decisions in section 4 (superseded in part by the final section). The prototype remains a simulation: browser-only state, test credentials in `js/data.js`, no integration.

## Phase 4 — Priya’s Feedback Amendments (10 December 2026)

Priya reviewed the written summary (not the prototype) and gave conditional product and scope approval to progress to Gareth and Daniel, subject to correcting the assisted hand-off mismatch. This is **not** unconditional sign-off and not production approval. The feedback is recorded in [`stakeholder_review.md`](../stakeholder_review.md).

### 1. BPMN reference confirmed

The authoritative BPMN is `submissions/phase-2/to_be_diagram.bpmn` (with `to_be_diagram_export.png`); see §3 for the element-by-element check. It exists, its content matches the V4 workflow and Gareth’s amendments (retry loop, retained ownership, senior escalation, draft abandonment, M1–M6), and it was not modified. Formal sign-off evidence is not held in the repository. The differences between the model and the prototype are listed in §3 (payment-plan hand-off, validation routing, senior escalation task).

### 2. Automatic assisted-service hand-off (CDLT-9, CDLT-10, To-Be BPMN)

- **Trigger:** on the account summary, a verified customer whose balance is uncertain, whose account is not eligible, or whose eligibility is unknown is routed to the shared assisted-service hand-off automatically. No assistance button exists for these three cases any more.
- **What happens:** promise capture is blocked; the portal prepares the reason, journey stage, balance or eligibility decision, a “hand-off initiated automatically” line, the account status and the confirmed balance (or “unavailable”, never invented); it reuses a relevant open case (seeded or journey) or creates one, simulates delivery to the representative queue, and shows the assisted-support outcome with **Return to my account** and **Log out**. Case reference, attempt time and delivery status are on the case.
- **Once per session:** the routing is evaluated once per verified session. Refreshing, Back, returning to the account, visiting `choose-action.html` or the promise page, or repeating the journey in a new session never creates another case; a new session reuses the open case and adds one “repeat request” context line. Where several cases could match, the controlled ambiguity behaviour is unchanged (a review case, nothing merged).
- **Loop prevention:** after the first routing, the account summary shows the restricted state (no Continue, no help button) with the request listed under Support requests.
- **Failed delivery:** the case stays outstanding, “still outstanding” is shown, no delivery is claimed, the context is kept and the failed attempt is audited.
- **Not changed:** voluntary help from eligible customers stays customer-initiated (payment-plan enquiries became automatic under P01 on 11 December 2026); confirmed settled accounts never create a case; unverified customers are redirected to verification; compliance holds and the uncertain-save reconciliation block are intact. This is not specialist or legal routing and sends nothing to anyone outside the simulated queue.

### 3. Backlog scope (live Jira, following Priya’s feedback)

| Classification | Count | Estimate | Items |
|---|---|---|---|
| Must-have user stories | 18 | 356 h | All stories except US-17, US-20 and US-21 |
| Must-have enabling tasks | 3 | 116 h | T-01 (CDLT-27, 20 h), T-02 (CDLT-28, 56 h), T-03 (CDLT-30, 40 h) |
| **Mandatory total** | 21 | **472 h** | |
| Deferred nice-to-have stories | 3 | 32 h | US-17 / [CDLT-23](https://sigmalabs-27.atlassian.net/browse/CDLT-23) unsubmitted draft review (16 h); US-20 / [CDLT-26](https://sigmalabs-27.atlassian.net/browse/CDLT-26) enhanced abandonment analytics (12 h); US-21 / [CDLT-29](https://sigmalabs-27.atlassian.net/browse/CDLT-29) interaction history (4 h) |
| **Retained backlog total** | 24 | **504 h** | |

The per-issue estimates and the 504 h total agree with the stored CSV (stories 388 h, tasks 116 h). The 18/3/3 split, the 472 h and 32 h figures and the “deferred / later consideration” labels come from the amended live Jira backlog and **cannot be verified from the stored CSV, which predates the amendment and was not edited**. *Update, 11 December 2026: the CSV was replaced with a fresh export and the classification is now verified from it (see the closure section).* US-21 is not a feature of the current Phase 4 prototype; its 4 h relates only to a possible future mock demonstration. Basic abandonment logging under US-16 stays mandatory and is implemented. None of the deferred stories is implemented.

### 4. Regression results for these amendments

Run in Chromium (Playwright, local static server), inspecting simulated state and audit records. Earlier rows that described customer-triggered routing were marked superseded (rows 9, 10, 50 and 58, and EX-02 to EX-04 were re-run).

| # | Check | Result | Evidence |
|---|---|---|---|
| PF-1 | Uncertain balance starts the hand-off automatically | Passed | `LTB-401004` / Pierce: after **Verify** the browser was on `assisted-support.html`; `CASE-2001`, reason “Overdue balance uncertain or unavailable”, delivered; audit “Initiated – Overdue balance uncertain or unavailable” |
| PF-2 | Ineligible account | Passed | `LTB-401005` / Alder: reused seeded `CASE-1001`; 0 promises |
| PF-3 | Unknown eligibility | Passed | `LTB-401006` / Smithson: new `CASE-2002`, reason “Eligibility could not be determined” |
| PF-4 | No extra assistance click | Passed | 0 request, help or route buttons on the arrival page for all three accounts; the only action is **Return to my account** |
| PF-5 | Representative receives context | Passed | Case context held the automatic-routing line, account status, balance (£720.00 and £265.20 confirmed; “unavailable – no figure shared” for Pierce), the decision, the masked account reference, stage “Account summary” or “Eligibility assessment” and, on newly created cases, an attempt time (the seeded `CASE-1001` carries no attempt log); the staff view showed reason, account, context and attempts |
| PF-6 | Failed delivery stays outstanding | Passed (harness-patched fixture) | No shipped fixture combines an exception with a failing hand-off, so the test harness set `LTB-401006` to fail delivery in the browser only (no file changed). Result: “Your request is still outstanding”, no success claim, status “Hand-off delivery failed – outstanding”, 1 case, context kept, audit “Failed – case remains outstanding”; still 1 case and 1 attempt after Return, two refreshes and a new session; one retry added attempt 2 on the same case; the staff view showed “Hand-off delivery failed”, “Follow-up required”, the reason, the balance and both attempts |
| PF-7 | Repeated visits and refreshes create no duplicates | Passed | For each of the three accounts: 1 case for the account and 1 automatic-routing audit event after refreshes, Back, direct URLs and Return. Pierce in a second session: still 1 case, audit “Existing case reused”, 2 “repeat request” context lines |
| PF-8 | Ownership and follow-up preserved | Passed | Sam accepted `CASE-1001` and set a follow-up date; Alder in a new session reused it: owner, follow-up, accepted time and created time unchanged, 0 new cases, 1 context line added, page said “already with one of our representatives” |
| PF-9 | No redirect loop | Passed | After Return the account summary (restricted state) stayed put through two refreshes, `choose-action.html`, `promise-to-pay.html` and Back, for all three accounts; the request was listed; the session stayed active |
| PF-10 | Settled account creates no case | Passed | `LTB-401003` / Marsh: summary with Continue, 0 new cases, 0 automatic-routing events, including after the Continue and Return round trip |
| PF-11 | Main journey for an eligible customer | Passed | `LTB-401001` / Hartley: no automatic routing, promise `PTP-000101` recorded, listed on the summary, 0 journey cases |
| PF-12 | Voluntary help and plan enquiry unchanged | Passed for voluntary help; plan enquiry superseded by P01 | Hartley “hard to pay” request created `CASE-2001` with no automatic-routing event for Hartley. The plan-enquiry half described the former button and was replaced (FS-1 to FS-5) |
| PF-13 | Unverified access | Passed | Seven customer URLs all redirected to verification; no state or cases created |
| PF-14 | Holds and uncertain-save safeguards | Passed | `LTB-401015` / Holdsworth: hold page, 0 automatic-routing events, summary, choose-action and promise URLs all returned to it. `LTB-401011` / Dunn: exact uncertain wording, no confirmation, a second attempt blocked with 0 promises and the same case |
| PF-15 | Annotations, README and Jira IDs | Passed | 34 HTML comments and 34 README entries (two new/changed states: S03 uncertain balance, S03 not eligible or unknown eligibility, S04 redirect) match field for field with all 10 fields; every story-to-key pair is consistent; all 26 Jira keys referenced in the pages, README and review record exist in the stored CSV; the README and review-record relative links resolve; both Mermaid diagrams parse (Mermaid 10). The ten-step demonstration guide was re-run end to end after the change |
| PF-16 | Not tested | Not tested | Other browsers; a real 5-minute inactivity wait; GitHub rendering of the diagrams; automatic hand-off failure with an unmodified fixture |

### 5. Genuine remaining discrepancies

- The stored Jira CSV predated the 18/3/3 classification; it was replaced by a fresh export on 11 December 2026 and is verified in the closure section.
- ~~The To-Be BPMN sends payment-plan requests on to assisted service automatically; the prototype keeps that step customer-initiated.~~ Resolved by P01 (11 December 2026): the prototype now matches the BPMN. The BPMN’s single “failed submission” branch and its actionable senior-escalation task still differ from the prototype (§3).
- No sign-off record for the BPMN exists in the repository.
- Acceptance-criteria differences in the Task 5 section remain, apart from the hand-off trigger, which is now resolved.
- Operational decisions stay open: compliance-held transfers, multiple active promises and supersession, the CDLT-12 routing refinement, the referral retry limit, compliance deadlines and precedence, the acceptance SLA and the senior escalation recipient and channel.

## Phase 4 — Gareth’s Feedback Amendments (11 December 2026)

Gareth Evans’s operational review (received 11 December 2026, 09:35) was based on the written description and the backlog, **not an interactive prototype walkthrough**. He considers automatic routing and failed-referral handling operationally sensible subject to the safeguards below, supports bounded inline corrections, and has instructed us to progress to Daniel. This is **not** unconditional operational or production sign-off. The record is in [`stakeholder_review.md`](../stakeholder_review.md). The live Jira tickets CDLT-12, CDLT-13, CDLT-15, CDLT-16, CDLT-18, CDLT-20, CDLT-21 and CDLT-27 were amended by the project lead; that cannot be verified from the stored CSV, which still needs a fresh export (it was not edited). The backlog stays at 472 mandatory h, 32 deferred h and 504 h retained. The authoritative BPMN remains `submissions/phase-2/to_be_diagram.bpmn`.

### 1. Implemented

- **Bounded inline validation (US-06 / CDLT-12).** Blank or malformed input shows accessible inline errors (alert summary, focus, `aria-invalid`) and “N correction attempts left”. The illustrative limit is 3 unsuccessful submissions (`validation.maxCorrectionAttempts` in `js/config.js`): **a demonstration assumption that Gareth has not approved, open under D01.** Only distinct submitted attempts count (not keystrokes or refreshes); the count is kept in the journey state, so a refresh cannot reset it, and it resets only on a valid submission, after routing, or when a new journey begins. When the limit is reached, a business rule fails or the validation rules are unavailable, submission is blocked and the existing assisted hand-off starts automatically (reason “Promise details not corrected within the attempt limit”, “Promise failed a business rule” naming the rule, or “Promise could not be validated”). Existing case reuse applies. Audit events record outcome, reason and attempt count; entered values are not kept in the audit log or the case, and the draft is cleared on routing. Amount and date thresholds are unchanged.
- **Hand-off context (US-10 / CDLT-16).** Automatically routed cases now also carry the journey steps, what the customer did and saw, and an explicit “Unknown: …” line (account status, balance and eligibility for an uncertain balance; the eligibility result for unknown eligibility; the ineligibility criterion for ineligible accounts), in addition to the reason, masked account, stage, known balance and eligibility information and delivery status. The case panel now shows the creation time; attempt timestamps were already shown. No credentials are stored. The customer page gives next steps without a response time.
- **Outstanding failures on the worklist (US-10, US-14).** The worklist shows an “Outstanding failures” summary and per-row notes for failed hand-offs (“not delivered… unaccepted and unassigned”), failed manager referrals (attempt count against the proposed limit, owner retained) and exhausted retries (“Unresolved — senior escalation recipient, channel and SLA not agreed.”). The case panel adds the failure reason, hand-off and referral attempt history, follow-up requirement, owner and escalation status. No senior recipient, SLA or monitoring role is invented; the monitoring responsibility and queue capacity stay open under D03 and D07.

### 2. Verified without change

- **Compliance-held transfers.** The existing synthetic behaviour keeps the hold, the original flag reason, the flag time, the “Pending review” status and the review obligation when a held case is offered to and accepted by another authorised representative, leaves the owner responsible until acceptance, lists only representatives as recipients, and never clears the hold or lets the customer progress. It was **not** extended and is **not** approved policy: Gareth supports it only on those conditions and Daniel must confirm it under D02. One internal field (`compliance.owner`, the owner at flag time) keeps the original name after a transfer; the screens show the current owner.

### 3. Decisions pending (nothing implemented)

- **Payment-plan enquiries (CDLT-15).** Gareth recommended that choosing a payment-plan enquiry should itself start the assisted hand-off and asked Priya to confirm it as a product scope decision. **Priya approved it as P01 on 11 December 2026 at 09:54 and it is now implemented** (see the closure section). Self-service plan selection stays excluded.
- **Multiple active promises (US-07 / CDLT-13, D01).** Gareth recommends that a newly confirmed promise should supersede the previous active promise while preserving the previous record. This is **not approved policy and is not implemented**: the prototype records each confirmed promise separately and does not assume multiple active promises are permitted. If approved, supersession must happen only after the new commitment is successfully recorded; a failed or uncertain save must never supersede a confirmed promise. For Daniel’s review. No interaction-history interface was introduced (US-21 stays deferred).
- **Compliance-held transfers (CDLT-21, D02).** Daniel to confirm, as above.
- **Still unapproved:** the correction limit (D01), the referral retry limit, queue capacity and SLAs (D03), worklist monitoring responsibility (D03, D07), compliance deadlines and precedence, and the senior escalation recipient and channel.

### 4. Targeted test results

Run on 11 December 2026 in Chromium (Playwright, local static server), inspecting simulated state and the audit log. Superseded: row 73, and EX-05 and EX-06 were re-run.

| # | Check | Result | Evidence |
|---|---|---|---|
| GF-1 | Correctable validation error | Passed | `LTB-401001` / Hartley: an empty submission showed inline errors in an alert summary (focus on it, `aria-invalid` set) with “Correction attempt 1 of 3. You have 2 attempts left…” (re-run wording; the first run showed “2 correction attempts left”); count 1; 0 cases; audit “Rejected – correctable (attempt 1 of 3)” with field names only. Two refreshes left the count at 1 and showed “Correction attempts used: 1 of 3”. A second bad submission gave “1 correction attempt left”; a refresh kept 2 |
| GF-2 | Successful correction within the limit | Passed | Valid values after two failures reached “Check your promise”, audit “Accepted”, count reset to 0, 0 cases |
| GF-3 | Exhausted correction attempts | Passed | Three bad submissions with refreshes between them routed to assisted support: reason “Promise details not corrected within the attempt limit”, context “Validation attempts used: 3 of 3 (illustrative limit, not approved)” and the field names, draft cleared, count reset, 0 promises. A repeat reused the same case (1 case for the reason) |
| GF-4 | Business-rule failure routed automatically | Passed | Amount `9999` with a date 60 days ahead went straight to assisted support: “Rule failed: maximum amount; date too far ahead”; the entered values appear nowhere in the state; 0 promises; a repeat reused the same case |
| GF-5 | Unavailable rules routed automatically | Passed | `LTB-401009` / Thomas: routed with “Validation rules unavailable – submission blocked”, 0 promises, no review step; audit “Rules unavailable – submission blocked and routed to assisted review” |
| GF-6 | Mixed input and main journey | Passed | A malformed amount with an out-of-range date stayed on the form and counted as a correction attempt; a valid promise then completed (`PTP-000101`) and reset the count |
| GF-7 | Hand-off context completeness | Passed | `LTB-401006` / Smithson (harness-patched to fail delivery): context held the reason, masked account, journey steps, “Customer did”, “Customer saw”, status, confirmed balance £265.20, “Unknown: eligibility result (could not be determined)”, the “initiated automatically” line and a created time; no credentials in the case; the customer page offered Return to my account, general support, no response time |
| GF-8 | Outstanding failures on the worklist | Passed | Sam’s worklist listed the failed hand-off (1 attempt, unaccepted, unassigned, follow-up “Required – not set”) and `CASE-1004`’s failed referral (1 of 3 attempts, owner Jo Whitfield retained) under “Outstanding failures”, with row notes and the D03/D07 note. After two retries `CASE-1004` showed the exact unresolved wording in the summary and the row, three referral attempts and the escalation status in the case panel, with owner and follow-up unchanged |
| GF-9 | Compliance-held transfer | Passed | `CASE-1005`: the offer list held only Jo Whitfield; after the offer Sam was still owner; the recipient had an accept button and disabled owner controls; after acceptance the owner was Jo, the flag, reason, flag time and “Pending review” were unchanged, the compliance page showed no action buttons and “Outstanding” clearance, 0 clearance events, and `LTB-401015` / Holdsworth and the summary, choose-action and promise URLs stayed restricted |
| GF-10 | No duplicate cases | Passed | Repeating the exhausted and rule-failure routes reused one case each; the automatic-routing cases were unaffected |
| GF-11 | Annotations, README and Jira IDs | Passed | 34 HTML comments and 34 README entries match field for field (the S05, S11 and S13 annotations were updated); every story-to-key pair is consistent; all 26 Jira keys referenced exist in the stored CSV; the relative links resolve; both Mermaid diagrams parse. A final smoke run (main journey, voluntary help, automatic uncertain-balance routing, plan enquiry, worklist, reports) showed no page or console errors |
| GF-12 | Not tested | Not tested | Other browsers; a real 5-minute inactivity wait; GitHub diagram rendering; a failed automatic hand-off with an unmodified fixture (the harness patched one fixture in the browser only) |

### 5. Remaining decisions

D01: the correction limit, eligibility and rule thresholds, and multiple or superseding promises. D02: compliance-held transfers, precedence and pending deadlines. D03 and D07: referral retry limit, queue capacity, SLAs, worklist monitoring and the senior escalation recipient and channel. (The payment-plan routing question was settled as P01 on 11 December 2026.)

## Phase 4 — Closure: Final Stakeholder Amendments (11 December 2026)

All three stakeholders have now given written feedback: Gareth (09:35), Daniel (09:48) and Priya (P01 approval at 09:54, with authorisation to proceed to the executive briefing). Every review was based on written summaries and backlog information, **not an interactive prototype walkthrough**, and **no unconditional production approval has been received**: D01 to D07 stay open and all operational thresholds, compliance rules, integration, training, escalation recipients and measurement approvals remain go-live gates. The record is in [`stakeholder_review.md`](../stakeholder_review.md). **Prototype development is now frozen.** The next deliverable is the Phase 5 executive briefing. The authoritative BPMN remains `submissions/phase-2/to_be_diagram.bpmn` (V4 content already verified, §3).

### 1. Refreshed Jira CSV verified

[`legacy_trust_export.csv`](../../phase-3/legacy_trust_export.csv) was replaced by a fresh export (file saved 11 December 2026 at 09:56; latest `Updated` value 11 December 09:55). It was checked, not edited.

| Check | Expected | Found |
|---|---|---|
| User stories, enabling tasks, epics | 21, 3, 4 | 21, 3, 4 |
| Dependency relationships | 53 | 53 distinct “Blocks” links |
| Mandatory person-hours | 472 | 472 h across the 21 items labelled `must-have` (18 stories + 3 tasks) |
| Deferred person-hours | 32 | 32 h across CDLT-23, CDLT-26 and CDLT-29, labelled `deferred` and `later-consideration` |
| Retained total | 504 | 504 h |
| 11 December amendments present | Gareth 09:35, Daniel 09:48, Priya 09:54 | Yes: P01 in CDLT-15, CDLT-16 and CDLT-27; Gareth sections in CDLT-12, 13, 15, 16, 18, 21 and 27; Daniel sections in CDLT-12, 13, 18, 21, 24, 25, 27 and 28. The decision register now puts the correction cap and supersession policy under D01 and held-transfer permissions under D02 |

### 2. P01: automatic payment-plan hand-off (US-09 / CDLT-15, US-10 / CDLT-16)

Priya approved P01 on 11 December 2026 at 09:54. Selecting **Ask about payment plans** now starts the shared assisted-service hand-off; no second request is needed.
- **Screen (S10):** says plans aren’t available online, that the enquiry has started an assisted review, that a representative will pick up the case, and shows the case reference, the reason “payment-plan enquiry”, the real request status and next steps with no response time. Failed or unconfirmed delivery reads “Your enquiry is still outstanding” and is never described as received, with **Try sending again**.
- **Case:** reason “payment-plan enquiry” (worklist, case context and audit), journey steps, what the customer requested, did and saw, account status, confirmed balance and an explicit “Unknown” line. A relevant open case is reused with its owner and follow-up unchanged; the routing is evaluated once per session, so refreshes, repeat enquiries and returning to the account create no duplicate.
- **Not added:** plan selection, instalment logic, payment processing or specialist routing. Settled and blocked accounts are redirected before the screen.

### 3. Gareth’s validation amendments: already implemented, verified

Bounded inline correction for blank or malformed input, a configurable cap (`validation.maxCorrectionAttempts` in `js/config.js`, illustrative 3), every failed attempt audited, and automatic assisted review on exhaustion, a business-rule failure or unavailable rules were implemented earlier on 11 December (see Gareth’s section above). Two small gaps against Daniel’s CDLT-12 conditions were closed: the error summary now states the cap (“Correction attempt 1 of 3. You have 2 attempts left…”), and each failed-attempt audit event notes “rule version: none (illustrative, unapproved rules)”. Nothing is silently corrected, retried or bypassed. The cap, reset policy and amount/date rules remain subject to D01 approval.

### 4. Production requirements for promise supersession (documented, **not implemented**)

Daniel supports supersession in principle, subject to formal D01 approval. The prototype still records every confirmed promise separately; automatic supersession is not implemented and multiple active promises are not an approved policy. If approved, production must:
1. Make a newly confirmed promise supersede the previous active commitment, **atomically** with the successful recording of the new one.
2. Keep the original record immutable (original reference, amount, date, timestamp); represent “superseded” through a linked event or separate state, not an overwrite.
3. Audit each supersession with a link between the old and new references, the authorised actor, timestamp, correlation reference and outcome, and test concurrency, idempotency and audit immutability.
4. Never supersede on a failed or uncertain save; an uncertain write needs authoritative reconciliation before another write; retrying the same submission returns the original reference and never supersedes itself.
5. Block supersession and any new promise while a compliance hold is active, keeping the existing record and hold, and audit the blocked attempt.
6. Count in M2 commitment totals and promised values only the latest active promise per applicable account at the agreed reporting point; superseded promises are never double-counted and never treated as cash.
7. Keep raw submission-attempt and save-performance events separately for operational diagnostics.
Formal D01 approval, a data contract and re-estimation precede release. Preserving prior records does not reinstate the deferred US-21 interaction-history interface.

### 5. Compliance-held transfers (US-12 / CDLT-18, US-15 / CDLT-21, D02)

Daniel supports held-case transfers in principle, subject to formal D02 approval. No clearance function was built. The existing synthetic behaviour was re-verified (FS-9): the hold, original flag reason, flag timestamp (and so the pending age), the one-business-day review threshold and the review obligation are unchanged by a transfer; the current owner stays responsible until the authorised recipient explicitly accepts; only the named recipient (a representative) can accept, and a manager sees no accept control; the audit logs the offer and acceptance; and the customer stays restricted. The held-case transfer control is now labelled in the interface as “illustrative, awaiting formal approval (D02)”.

### 6. Proposed compliance controls (CDLT-21): proposals needing T-01 approval

- **Flagging criteria** (human assessment): legal correspondence or a legal hold/watch, disputed liability, suspected fraud or an identity concern, a regulatory complaint or forbearance concern needing compliance review, and conflicting risk or legal indicators. **Hardship or vulnerability alone is not an automatic legal hold**; it goes to assisted assessment.
- **Precedence:** a compliance hold takes precedence over an ordinary manager referral; urgent safeguarding continues in parallel through existing approved procedures; no automated legal determination.
- **Interim owner:** the named accepting recovery representative owns the case until an authorised recipient explicitly accepts. If none is assigned the case shows as unassigned and outstanding on a monitored worklist; an approved duty-owner procedure is needed before live use and no person is invented.
- **Maximum pending time:** one business day before mandatory review or escalation, never automatic resolution or clearance; urgent matters go immediately through approved procedures. Show the flag time, age, due date, owner, reason and overdue status.
- **Visibility and clearance:** outstanding and overdue cases appear on the monitored worklist; only an authorised decision clears a hold.
- **Go-live gate:** T-01 must record the approved criteria, precedence, the named interim-ownership mechanism, the maximum pending time, authorised compliance and senior escalation recipients and channels, monitoring coverage and the escalation procedure. **Confirmation of named compliance and senior escalation recipients, monitoring responsibilities and authorised channels is an explicit go-live condition; no launch while unresolved.** The criteria, precedence and deadlines in the prototype remain illustrative, and the senior escalation state stays “Unresolved — senior escalation recipient, channel and SLA not agreed.”

### 7. Financial and operational measurement (documented, no dashboards added)

For production (CDLT-24, CDLT-25, CDLT-28): representative adoption, spreadsheet drift-back and missed or late follow-up are **mandatory** measures (CDLT-25 stays must-have). Before live operation the programme needs approved baselines, denominators, targets, observation and reporting windows, and pause thresholds (open under D06, with roster and queue capacity under D07). The earlier indicative figures (a 14% follow-up baseline, a 25.16% spreadsheet-source share and 105.03 h/month of reconciliation) are provisional evidence only and need a comparable pilot measurement; the prototype shows “Not available” where it cannot measure. **Promises stay distinct from realised cash collections** (promised value is not cash), and M2 would use the latest active promise only if supersession is approved, with raw attempt events kept separately. **Synthetic prototype activity is functional evidence only, never evidence of value, adoption, savings, cash or ROI.** The original O-02 ROI model remains conditional.

### 8. Final targeted test results

Run on 11 December 2026 in Chromium (Playwright, local static server), inspecting simulated state and the audit log. Earlier plan-enquiry rows (11, 56, EX-11, PF-12) are marked superseded.

| # | Check | Result | Evidence |
|---|---|---|---|
| FS-1 | Payment-plan enquiry starts the hand-off, with no second request | Passed | `LTB-401008` / Easton: **Ask about payment plans** landed on `payment-plan-unavailable.html` with the case reference shown (`CASE-2001` in that run); 0 assistance buttons (only Return to my account and Go back); 1 case; audit “Automatic assisted-service routing: Initiated – payment-plan enquiry”, then “Hand-off attempt” and “Support request: Case created” |
| FS-2 | Customer understands plans are unavailable | Passed | “Payment plans aren’t available online”, “has started an assisted review”, “a representative will pick up this case”, “hasn’t been accepted yet”, “can’t give you a response time”, status “Delivered – not yet accepted”; 0 plan inputs or selects; no timeframe wording |
| FS-3 | Representative receives the exact reason | Passed | Worklist reason and case panel read “payment-plan enquiry”; context held “Routing reason: payment-plan enquiry”, “Customer requested…”, “Journey steps…”, “Overdue balance: £905.75 (confirmed)”, “Unknown: payment preferences and affordability…” and a delivered attempt |
| FS-4 | Duplicates and session | Passed | After two refreshes, a return to the account (session active, request listed), a repeat enquiry and a new session: 1 plan-enquiry case, 1 automatic-routing event, audit “Existing case reused”. After Sam accepted it and set a follow-up date, a further enquiry showed “already with a representative” with owner, follow-up and created time unchanged and still 1 case |
| FS-5 | Failed delivery stays outstanding | Passed | `LTB-401012` / Fairley (shipped fixture): “Your enquiry is still outstanding”, no “started an assisted review” claim, status “Delivery not confirmed – outstanding”, **Try sending again** added attempt 2 on the same case (1 case), the summary showed “Not confirmed as received – outstanding” and the staff worklist listed it |
| FS-6 | Redirects and access | Passed | Settled `LTB-401003` → `no-overdue-balance.html` (0 cases); blocked `LTB-401005` → `account-summary.html` (0 plan cases); unverified → verification |
| FS-7 | Bounded inline correction | Passed | Hartley: “Correction attempt 1 of 3. You have 2 attempts left”, count kept after a refresh, second attempt “1 attempt left”, third attempt routed to assisted support (reason “Promise details not corrected within the attempt limit”), 3 failed attempts audited with “rule version: none (illustrative, unapproved rules)”, 0 promises |
| FS-8 | Business-rule failure | Passed | `9999` with a date 60 days ahead routed to assisted review (“Promise failed a business rule”), 0 promises |
| FS-9 | Compliance-held transfer | Passed | `CASE-1005`: the control carried the “awaiting formal approval (D02)” label; Taylor (manager) saw no accept button; Sam stayed owner until Jo accepted; afterwards the owner was Jo and the flag, reason, flag time, “Pending review” status, case status and follow-up were unchanged, the compliance page still showed the same flag time, elapsed pending time, review status, the “illustrative threshold – awaiting approval” label, “Outstanding” clearance and no action buttons; 0 clearance events; `LTB-401015` / Holdsworth stayed restricted |
| FS-10 | Main promise-to-pay journey | Passed | `LTB-401001` / Hartley completed a promise (`PTP-000101`), returned to the account and kept the session; no page errors in any run |
| FS-11 | Annotations, README and Jira | Passed | 34 HTML comments and 34 README entries match field for field (S10 now describes P01); every story-to-key pair is consistent; all 26 Jira keys referenced exist in the refreshed CSV; relative links resolve; both Mermaid diagrams parse (Mermaid 10, syntax only) |
| FS-12 | Not tested | Not tested | Other browsers; a real 5-minute inactivity wait; GitHub diagram rendering; unrelated earlier tests were not re-run |

### 9. Final prototype scope and outstanding production decisions

**Scope (frozen):** the Phase 1 promise-to-pay prototype with automatic assisted hand-off for uncertain balance, ineligibility, unknown eligibility, payment-plan enquiries, validation exhaustion, business-rule failure and unavailable rules; bounded inline correction; the representative worklist with outstanding failures; ownership, transfer, manager referral and compliance hold behaviours; reporting and audit evidence; synthetic data only. **Excluded or deferred:** online payments, self-service plan selection or instalment logic, telephone-initiated case creation and representative-initiated promises, live integration, automated reminders, specialist routing, promise supersession, US-17 draft review, US-21 interaction history and enhanced US-20 analytics.

**Outstanding production decisions:** D01 (cap and reset policy, amount and date rules, eligibility and verification rules, supersession policy); D02 (held-transfer permissions and roles, flagging criteria, precedence, pending threshold, named owner and recipients, clearance); D03 and D07 (retry limit and timing, escalation role, channel and SLA, queue capacity, worklist monitoring, training and launch ownership); D05 (integration and technical ownership); D06 (baselines, targets and measurement definitions). Formal compliance criteria approval remains within T-01.
