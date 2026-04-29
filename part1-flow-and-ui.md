# Betclic – QA Assessment

## Part 1: Flow Analysis & UI Review

---

# 1. Environment

| Device        | OS            | App Version |
| ------------- | ------------- | ----------- |
| iPhone 17 Pro | iOS 26.3.1(a) | 9.15.0      |

- **Scope:** Account registration / onboarding flow (app launch → final referral code step)
- **Test limitations:** National ID upload and address verification intentionally skipped as instructed
- **Test data:** Fake information used throughout (no real personal data submitted, no deposit made)

---

# 2. Flow Map (Happy Path)

```
App Launch
→ Cookie Consent
→ iOS System Permission (ATT)
→ Start Registration ("Commencer l'enregistrement")
→ Civil Title Selection (Mr / Mrs)
→ First Name
→ Birth Last Name
→ Date of Birth
→ Country + City of Birth
→ ID Document (Skipped)
→ Username
→ Password
→ Save Password to iOS Keychain (system prompt)
→ Email
→ Phone Number
→ Address (Street + Complement + City)
→ Address Verification (Skipped)
→ Final Step (T&C + Privacy Policy + Marketing opt-in + Referral Code)
```

---

### Step-by-step summary

| Step | Screen               | Key behaviour                                                                                                          |
| ---- | -------------------- | ---------------------------------------------------------------------------------------------------------------------- |
| 1    | App Launch           | Lands on home screen                                                                                                   |
| 2    | Cookie Consent       | Modal — user selects preference and proceeds                                                                           |
| 3    | iOS ATT              | System popup — flow continues regardless of choice                                                                     |
| 4    | Start Registration   | Entry point: "Commencer l'enregistrement"                                                                              |
| 5    | Civil Title          | Picker: Mr / Mrs                                                                                                       |
| 6    | First Name           | Free text — accepts multiple given names                                                                               |
| 7    | Birth Last Name      | Free text                                                                                                              |
| 8    | Date of Birth        | Must be 18+ — enforced client-side                                                                                     |
| 9    | Place of Birth       | Country dropdown → City dropdown                                                                                       |
| 10   | ID Document          | Skipped                                                                                                                |
| 11   | Username             | Free text                                                                                                              |
| 12   | Password             | Free text — triggers iOS Keychain prompt on submit                                                                     |
| 13   | Email                | Free text — inline format validation                                                                                   |
| 14   | Phone Number         | Country code (+33) + digit field (starts with 6 or 7)                                                                  |
| 15   | Address              | Street · complement · city                                                                                             |
| 16   | Address Verification | Skipped                                                                                                                |
| 17   | Final Step           | Two mandatory toggles + one optional toggle + optional referral field → CTA unlocks when both mandatory toggles are on |

---

---

# 4. Alternative Branches Identified

## Alternative Branch 1 – Underage User (Age Verification)

**What was tested:** Date of birth validation and legal age gating for minors.

**Steps to reproduce:**

1. Start the registration flow.
2. Select a civil title (Mr / Mrs).
3. Enter a first name.
4. Enter a birth last name.
5. On the "Date of Birth" step, enter a date that makes the user under 18 (e.g., `29/04/2009`).

**Actual result:**

- The date field is highlighted in red.
- An error message is displayed.
- The "Next step" CTA is disabled.

**Evidence:**

> <img src="images/underDOB1.PNG" width="300">

---

**Boundary testing:**

| Test case                | Expected | iOS Result      | Status | Screenshot                                   |
| ------------------------ | -------- | --------------- | ------ | -------------------------------------------- |
| Exactly 18 years old     | Allowed  | Button enabled  | OK     | <img src="images/dobok.PNG" width="150">     |
| 18 years old minus 1 day | Blocked  | Button disabled | OK     | <img src="images/1139 4.PNG" width="150">    |
| 17 years old             | Blocked  | Button disabled | OK     | <img src="images/underDOB2.PNG" width="150"> |

---

## Alternative Branch 2 – Mandatory Compliance Toggles Not Activated

**What was tested:** Final registration screen behavior when one or both mandatory compliance toggles are left off.

The final screen presents **two mandatory toggles** and **one optional toggle**:

1. **Mandatory toggle #1** — Age certification (18+) bundled with acceptance of the General Terms & Conditions and the Privacy & Cookie Policy.
2. **Mandatory toggle #2** — Acknowledgment of the rules and commitment to respectful behavior toward athletes (sports integrity / responsible behavior).
3. **Optional toggle** — Marketing communications opt-in.

A referral / promo code field is also displayed as optional.

**Steps to reproduce:**

1. Complete all registration steps up to the final screen.
2. Test the four toggle combinations described in the table below.
3. Attempt to submit the registration via the final CTA after each combination.

**Actual result:**

- The final CTA button remains disabled (faded) unless **both** mandatory toggles are activated.
- Submission is impossible if either mandatory toggle is off.
- The marketing toggle has no effect on the CTA state — it is optional.
- The referral / promo code field is also optional.

**Evidence:**

> <img src="images/img.PNG" width="150">
>
> <img src="images/img2.PNG" width="150">
>
> <img src="images/img4.PNG" width="150">

---

**Test combinations:**

| Test case                                             | Expected              | Status | Screenshot                               |
| ----------------------------------------------------- | --------------------- | ------ | ---------------------------------------- |
| Both mandatory toggles off                            | Block — CTA disabled  | OK     | <img src="images/img.PNG" width="90">    |
| Mandatory #1 on, Mandatory #2 off                     | Block — CTA disabled  | OK     | <img src="images/img2.PNG" width="90">   |
| Mandatory #1 off, Mandatory #2 on                     | Block — CTA disabled  | OK     | <img src="images/img3.PNG" width="90">   |
| Both mandatory on, marketing off                      | Allow — CTA enabled   | OK     | <img src="images/img4.PNG" width="90">   |
| Both mandatory on, marketing on                       | Allow — CTA enabled   | OK     | <img src="images/img5.PNG" width="90">   |
| Tap T&C link (from Mandatory #1)                      | Opens T&C document    | OK     | <img src="images/1146-.PNG" width="90">  |
| Tap Privacy & Cookie Policy link (from Mandatory #1)  | Opens Privacy Policy  | OK     | <img src="images/1146 4.PNG" width="90"> |
| Tap rules / sports integrity link (from Mandatory #2) | Opens linked document | OK     | <img src="images/1146-.PNG" width="90">  |

---

**Observations:**

- **Mandatory toggle #1 bundles three distinct items**: age certification (18+), General Terms & Conditions, and Privacy & Cookie Policy. From a regulatory standpoint, these are three different legal grounds — a contractual acceptance, an age declaration, and a data processing consent — that some interpretations of GDPR Article 7 and ANJ guidance recommend separating to ensure granular, informed consent.
- **Mandatory toggle #2 (sports integrity / respectful behavior toward athletes)** is a meaningful inclusion in a sports-betting context, but its presence and purpose may not be obvious to a user who has never encountered such a clause before. It would benefit from a short contextual explanation or link to a code of conduct.
- There is **no visual cue** (asterisk, "required" label, color difference) distinguishing the two mandatory toggles from the optional marketing toggle. All three appear visually identical, which can lead to confusion at the end of a long flow.
- **No separate, explicit age-only confirmation** exists — age is enforced earlier through DOB validation, but the explicit age statement is buried inside the bundled toggle #1. A standalone age certification at submission time would strengthen the compliance audit trail.

**QA Perspective:**

The blocking logic itself behaves correctly — both mandatory toggles must be activated before submission is possible. However, the consent design raises several compliance and UX concerns:

1. Bundling three legal items (age + T&C + Privacy) into a single toggle reduces the granularity of user consent. Under GDPR Article 7, consent should be specific and unambiguous for each purpose; bundling can be challenged in audits or user complaints.
2. The presence of two mandatory toggles is good (it acknowledges sports integrity as a separate concern), but the lack of visual differentiation between mandatory and optional toggles is an accessibility issue — users with reduced reading time, low vision, or cognitive impairments may not correctly identify which toggles are required.
3. The sports integrity toggle is a regulated-gambling-specific control that few other industries have. It should be visually emphasized and ideally linked to a clear, readable code of conduct rather than embedded in dense legal text.
4. A standalone "I confirm I am 18+" checkbox, separate from contractual acceptance, would make the age declaration a deliberate, traceable act for the audit trail.

---

## Alternative Branch 3 – Field Format Validation (Email & Phone)

**What was tested:** Format validation behavior on the email and phone number fields.

### Email format validation

**Steps to reproduce:**

1. Proceed through the flow up to the email step.
2. Enter values that violate email format rules and observe the response:
   - Missing `@` (e.g., `testmail.com`)
   - Missing domain (e.g., `test@`)
   - Missing TLD (e.g., `test@mail`)
   - Spaces in the input (e.g., `test mail@yopmail.com`)
   - Common domain typo (e.g., `test@gmial.com`)
   - Disposable email (e.g., `test@yopmail.com`)

**Evidence:**

> <img src="images/imgmail.PNG" width="150">

---

**Test results — Email:**

| Test case                         | Expected                          | Status | Screenshot                                 |
| --------------------------------- | --------------------------------- | ------ | ------------------------------------------ |
| Missing `@` (`testmail.com`)      | Block with format error           | OK     | <img src="images/mail1.PNG" width="90">    |
| Missing domain (`test@`)          | Block with format error           | OK     | <img src="images/imgmail.PNG" width="90">  |
| Missing TLD (`test@mail`)         | Block with format error           | OK     | <img src="images/12034.PNG" width="90">    |
| Spaces in input                   | Block or auto-trim                | OK     | <img src="images/120421.PNG" width="90">   |
| Domain typo (`gmial.com`)         | Suggest correction (ideal)        | OK     | <img src="images/IMG_3604.PNG" width="90"> |
| Disposable email (`@yopmail.com`) | Block (regulated context) or warn | KO     | <img src="images/yopmail.PNG" width="90">  |
| Valid email                       | Allow — proceed                   | OK     | <img src="images/mailok.PNG" width="90">   |

---

### Phone number format validation

**Steps to reproduce:**

1. Proceed through the flow up to the phone number step.
2. Note that there are two separate fields:
   - **Country code field**: Dropdown to select country (France + DOM-TOM)
   - **Phone number field**: Input for the remaining digits
3. The phone number must start with **6 or 7** (without the leading 0, as the country code is already selected)
4. Enter values that violate phone format rules and observe the response:
   - Starts with 0 (e.g., `0612345678`) — should be invalid
   - Too short (e.g., `612`)
   - Letters in the input
   - Landline (e.g., `0123456789`)

**Evidence:**

> _[Screenshot to add: invalid phone format error]_

---

**Test results — Phone:**

| Test case                           | Expected                             | Status | Screenshot                                   |
| ----------------------------------- | ------------------------------------ | ------ | -------------------------------------------- |
| Valid French mobile starting with 6 | Allow                                | OK     | <img src="images/numformat2.jpg" width="90"> |
| Valid French mobile starting with 7 | Allow                                | OK     | <img src="images/numformat3.jpg" width="90"> |
| Starts with 0 (e.g., `0612345678`)  | Block with format error              | OK     | <img src="images/numformat.jpg" width="90">  |
| Too short                           | Block with disabled next step button | OK     | <img src="images/numformat4.jpg" width="90"> |
| Letters in input                    | Blocked (numeric keyboard)           | OK     | <img src="images/img.PNG" width="90">        |

---

**Observations:**

- Email validation should be both **syntactic** (format correctness) and **semantic** (deliverability). A purely syntactic check passes addresses that no real email server will ever deliver to.
- **No confirmation email** appears to be sent during the flow — meaning a user who mistypes their email creates an account linked to an unreachable address with no chance to detect the error before account creation completes.
- **Disposable email domains** (yopmail, mailinator, tempmail, etc.) are a significant compliance concern in regulated gambling: they enable bonus abuse, multi-accounting, and self-exclusion bypass. Many regulated operators block them at registration.
- **Phone validation architecture**: The use of a separate country code dropdown (France + DOM-TOM) combined with a dedicated phone number field enforces geographic validation and prevents accidental international number entry. However, this design requires the user to know they should **not** include the leading 0 — a common source of user error for French users accustomed to dialing `06` or `07` locally.
- **Phone field restrictions**: The field correctly restricts input to mobile prefixes (6, 7) and validates length automatically. However, this means the field itself prevents "too long" input through client-side constraints rather than explicit error messaging.
- **No SMS verification** appears to be performed on the phone number during the flow, which means an unverified phone number is associated with the account.

**QA Perspective:**

Format validation alone is insufficient in a regulated gambling context. The flow should ideally:

1. **For Email**:
   - Reject syntactically invalid input inline with clear, specific error messages (not a generic "invalid input").
   - Detect common domain typos and suggest corrections (e.g., `gmial.com` → `gmail.com`) — this is a low-effort, high-impact UX improvement.
   - Block or flag disposable email providers, which are a known vector for bonus abuse and multi-accounting fraud.
   - Send a confirmation email code during registration to verify deliverability and ownership.
   - Prioritize error messages by relevance: a character-level error (invalid character, missing `@`) should take priority over a length error.

2. **For Phone**:
   - The separate country code dropdown is good for geographic control, but the requirement to omit the leading 0 is **UX-hostile** for French users. A better approach would accept both formats (`06` and `6`) and normalize internally.
   - Consider adding a label or hint text (e.g., "Enter without the leading 0") to reduce user confusion.
   - The client-side length restriction is helpful but silent — if a user tries to paste a full international number, it silently truncates without feedback. This may not be obvious to the user.
   - Send an SMS verification code to confirm ownership and deliverability of the phone number.
   - If the field rejects landlines (01–05, 09), this should be explicitly stated in the help text, as French landlines are still legitimate contact methods for some users.

---

# 5. Edge Cases Worth Testing

## Edge Case 1 – Multiple First Names

**Why it matters:**

In France, it is common (and legally registered on official ID documents) to have multiple given names — typically up to 5. Since the registration flow explicitly invites the user to enter their name **as shown on their official ID document** (a regulatory requirement for KYC verification), the first name field must accept multiple given names. A user who cannot enter their full official first name(s) will end up with a mismatch between their account and their ID, which can later block KYC verification, deposits, or withdrawals.

This edge case also tests the **stability of the form state** when a user adds and then removes one of multiple values — a common interaction pattern that often reveals validation or state-management bugs.

**Steps to reproduce:**

1. Proceed through the flow up to the first name step.
2. Enter up to 5 first names (e.g., `Jean Pierre Marie Henri Louis`).
3. Validate / proceed to the next step to confirm the input is accepted.
4. Navigate back to the first name step.
5. Remove the 4th first name (`Henri`), leaving `Jean Pierre Marie Louis`.
6. Validate / proceed again.
7. Observe whether the form is still accepted.
   **Expected behavior:**

- The field should accept multiple first names separated by spaces (or via a dedicated "add another" UI control if such a control exists).
- After removing one of the names, the form should remain valid and submission should still be possible.
- No validation error should appear due to the modification, as long as at least one valid first name remains.

---

**Test results:**

| Test case                                            | Expected | Status |
| ---------------------------------------------------- | -------- | ------ |
| 1 first name (`Jean`)                                | Accepted | OK     |
| 2 first names (`Jean Pierre`)                        | Accepted | OK     |
| 3 first names (`Jean Pierre Marie`)                  | Accepted | OK     |
| 5 first names (`Jean Pierre Marie Henri Louis`)      | Accepted | OK     |
| 6 first names (above the typical legal limit)        | Capped   | Ok     |
| Add 5 names → remove the 4th → resubmit              | Accepted | Ok     |
| Hyphenated compound first name (`Jean-Pierre Marie`) | Accepted | OK     |

**Evidence:**

> <img src="images/name1.jpg" width="150">
> <img src="images/name2.jpg" width="150">
> <img src="images/name3.jpg" width="150">>

---

**QA Perspective:**

Multi-value name input is a deceptively simple feature that often hides edge cases:

1. **KYC alignment** — the registered first name must match the ID document exactly. If the form silently truncates at the 3rd name or rejects a 5th name, the resulting account will fail KYC verification when the user later uploads their passport or ID card. This creates a dead-end for legitimate users with long official names.
2. **Form state robustness** — adding then removing a value mid-input is a common user interaction pattern, especially on mobile where typos are frequent. The form must handle this gracefully without losing focus, resetting state, or invalidating other fields.
3. **Localization awareness** — the design assumption that "first name = single word" is incorrect for many European naming conventions. The form should be tested against realistic French civil-status name patterns, not against simplified test data.

---

# Betclic – UI/UX Observations

**Flow:** Account registration / onboarding  
**Device:** iPhone 17 Pro · iOS 26.3.1(a) · App v9.15.0  
**Scope:** 6 issues identified across the registration flow

---

## Issue 1 — No visual differentiation between mandatory and optional toggles

**Severity:** `HIGH`

**Screen:** Final step — "Dernière étape avant de rejoindre la communauté Betclic"

|            All toggles OFF             |            Toggle #1 ON only            |            Both mandatory ON            |
| :------------------------------------: | :-------------------------------------: | :-------------------------------------: |
| <img src="images/img.PNG" width="200"> | <img src="images/img2.PNG" width="200"> | <img src="images/img4.PNG" width="200"> |

**Description:**  
The final consent screen presents three toggles — two mandatory and one optional — that are visually identical. There is no asterisk, "required" label, color distinction, or any other affordance to indicate which toggles must be activated before submission. A user scanning the screen cannot determine at a glance which items are blocking the CTA and which are not.

**Impact:**

- Accessibility: users with cognitive impairments, low literacy, or limited reading time may activate the wrong combination and not understand why the CTA remains disabled.
- Compliance: the ANJ (Autorité Nationale des Jeux) guidance on informed consent assumes users can clearly identify mandatory consent items.

**Recommendation:**  
Add a visual marker (e.g., asterisk + legend, a "Requis" badge, or a distinct border color) to the two mandatory toggles. The optional marketing toggle should be clearly labelled "Optionnel."

---

## Issue 2 — Bundled consent toggle groups three distinct legal items

**Severity:** `HIGH`

**Screen:** Final step — Mandatory toggle #1

<img src="images/img.PNG" width="280">

**Description:**  
Mandatory toggle #1 bundles three legally distinct consent items into a single action:

1. Age certification (18+)
2. Acceptance of the General Terms & Conditions
3. Acceptance of the Privacy & Cookie Policy

These represent three separate legal grounds: a contractual acceptance, a personal declaration, and a data processing consent (GDPR Article 6). Grouping them means a user cannot accept the T&C without simultaneously consenting to data processing — a configuration that GDPR Article 7 and Recital 43 explicitly flag as potentially invalid ("bundled consent").

**Impact:**

- Regulatory exposure: the DPA (CNIL) considers bundled consent invalid when one of the items is a data processing consent and the other is a contractual requirement, as the user has no meaningful choice.
- Audit trail weakness: a single toggle activation cannot prove that the user separately understood and agreed to each item.

**Recommendation:**  
Split into at minimum two separate toggles: one for T&C acceptance (contractual) and one for Privacy & Cookie Policy (data processing consent). The age declaration can remain bundled with the T&C or be a standalone checkbox.

---

## Issue 3 — Phone number field provides no guidance on leading-zero format

**Severity:** `MEDIUM`

**Screen:** Phone number entry — "Et un numéro de mobile ?"

<img src="images/numformat.jpg" width="280">

**Description:**  
The phone number field is split into a country code dropdown (+33) and a digit input field. The field requires the number to **start with 6 or 7, without a leading 0** — but there is no hint text, placeholder, or label instructing the user to omit the leading zero. French users are universally accustomed to writing their number as `06...` or `07...`, and the field silently accepts the leading 0 before triggering the error "Le numéro doit commencer par 6 ou 7."

**Impact:**

- This is a predictable, high-frequency user error with no proactive mitigation. A user who types `0612345678` gets an error that does not explain _why_ they should not include the 0, only that the number "must start with 6 or 7."
- The error message does not mention the leading-zero convention, leaving users confused.

**Recommendation:**  
Add a placeholder (e.g., `6 XX XX XX XX`) and a short hint label below the field (e.g., "Sans le 0 initial"). Alternatively, auto-strip a leading 0 and normalize the input silently.

---

## Issue 4 — Progress bar gives no step count or numerical context

**Severity:** `MEDIUM`

**Screen:** All registration steps (progress bar visible at top of every screen)

|              Early step (~35%)               |              Mid-flow (~75%)               |               Late step (~90%)               |
| :------------------------------------------: | :----------------------------------------: | :------------------------------------------: |
| <img src="images/underDOB1.PNG" width="190"> | <img src="images/imgmail.PNG" width="190"> | <img src="images/numformat.jpg" width="190"> |

**Description:**  
A horizontal progress bar with a flame icon is displayed at the top of every registration screen. The bar fills left-to-right as the user advances, but it shows no numerical indicator — no "Step 6 of 18," no percentage, no remaining step count. The registration flow spans 18 steps (excluding the skipped ID and address verification steps). Without a reference point, the bar is largely decorative: users cannot gauge how long the flow will take or how close they are to finishing.

**Impact:**

- Drop-off risk: long onboarding flows are a known cause of registration abandonment. Giving users a concrete sense of progress ("3 steps left") is a well-documented retention mechanism.
- Accessibility: purely visual progress indicators without text equivalents are not compliant with WCAG 2.1 SC 1.3.1 (Info and Relationships).

**Recommendation:**  
Add a step counter alongside the bar (e.g., "Étape 6 / 14") or a label showing the remaining step count ("Plus que 3 étapes"). This also doubles as an accessible text alternative for the visual bar.

---

## Issue 5 — Underage error message mixes casual tone with abrupt legal threat

**Severity:** `MEDIUM`

**Screen:** Date of birth — underage input

<img src="images/underDOB1.PNG" width="280">

**Description:**  
When a user enters a date of birth that makes them under 18, the error message reads:

> _"Désolé, il va falloir attendre tes 18 ans pour parier 🔞 Pour information si tu rentres de fausses informations lors de ton inscription, ou que tu utilises l'identité d'un tiers, ton compte sera clôturé et ton argent sera bloqué."_

This message has two problems:

1. **Tone inconsistency**: it opens with a casual, friendly register ("Désolé, il va falloir attendre...") then abruptly pivots to a legal warning about account closure and frozen funds — a jarring shift that is inappropriate for a responsible gambling context targeting a potentially vulnerable (underage) user.
2. **Inline emoji in legal text**: the 🔞 emoji is embedded mid-sentence inside a legal warning, which reduces legibility and the perceived seriousness of the message.

**Impact:**

- Responsible gaming: ANJ guidance on minors requires age-gate messaging to be clear, serious, and include a reference to responsible gambling resources or a helpline. A casual tone may not meet this expectation.
- Readability: the inline emoji breaks the sentence flow and can confuse screen readers (VoiceOver will read it as "no one under eighteen sign").

**Recommendation:**  
Separate the two concerns into two distinct messages: a friendly age-gate block ("Tu dois avoir 18 ans pour t'inscrire") and, if the fraud warning is needed, a formal secondary notice. Add a link to responsible gambling resources (e.g., Joueurs Info Service — 09 74 75 13 13).

---

## Issue 6 — Email validation error message is generic and non-actionable

**Severity:** `LOW`

**Screen:** Email entry — "Une adresse email ?"

<img src="images/imgmail.PNG" width="280">

**Description:**  
Regardless of the specific formatting error (missing domain, missing `@`, missing TLD, spaces in input), the app displays a single, identical error message:

> _"Le format de l'adresse mail saisie est incorrect"_

This generic message is shown for every type of invalid input, giving the user no indication of what specifically is wrong or how to fix it. A user who typed `test@` gets the same feedback as one who typed `testmail.com`, which provides no actionable guidance.

**Impact:**

- UX friction: the user must guess which part of their input caused the error.
- Missed opportunity: for a common typo like `test@gmial.com`, a suggestion ("Did you mean `gmail.com`?") would significantly reduce re-entry friction and account creation failure rates.

**Recommendation:**  
Implement contextual inline error messages that identify the specific issue:

- Missing `@` → "Veuillez inclure un '@' dans l'adresse e-mail."
- Missing domain → "Le domaine est manquant (ex. : gmail.com)."
- Common typo → "Vouliez-vous dire `@gmail.com` ?"

---

## Summary Table

| #   | Issue                                                            | Screen               | Severity   |
| --- | ---------------------------------------------------------------- | -------------------- | ---------- |
| 1   | No visual differentiation between mandatory and optional toggles | Final consent screen | **HIGH**   |
| 2   | Bundled consent toggle groups three distinct legal items         | Final consent screen | **HIGH**   |
| 3   | Phone number field provides no guidance on leading-zero format   | Phone number entry   | **MEDIUM** |
| 4   | Progress bar gives no step count or numerical context            | All steps (top bar)  | **MEDIUM** |
| 5   | Underage error mixes casual tone with abrupt legal threat        | Date of birth        | **MEDIUM** |
| 6   | Email validation error is generic and non-actionable             | Email entry          | **LOW**    |

---
