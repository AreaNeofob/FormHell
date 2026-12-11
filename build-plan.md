# Form Hell — Build Plan

## Concept

**Form Hell** is a one-page, HTML-and-CSS-only escape-room game. The player wakes inside an endless corporate onboarding form. Each field is a supernatural puzzle: rather than entering ordinary information, the player interprets bureaucratic wording, exploits form rules, and provides the valid answer that unlocks the next section.

Tone: Kafkaesque, funny, and slightly unsettling.

Goal: complete the final **Exit Interview** and escape the form.

## Technical approach

The game uses no JavaScript.

- Each room is a `<fieldset>` containing native form inputs.
- Typed answers are `required` text inputs with an exact, case-insensitive `pattern`. Never use `min`/`max`/`step` to give a single answer (see Implementation refinements).
- Choice puzzles use one-way radio buttons ("rejected submissions") and checkboxes, read through `:checked` on the specific correct element.
- CSS uses `:valid`, `:checked` and `:has()` to reveal the next room, and `:invalid` / wrong-option IDs for inline error messages.
- `<details>` holds lore, fake policy documents and hidden violations. Hints are one-way radio buttons, so they cannot be closed again.
- A progress rail shows "n / 5" and lights a dot as each room is cleared.
- CSS counters build the end-of-game scorecard.
- Reset and "Begin again" links reload the page.

Target modern browsers: Chromium, Safari, and Firefox, all of which support the required CSS features.

## Player flow

```text
Arrival
  ↓
1. Identity Verification
  ↓
2. Temporal Compliance
  ↓
3. Emergency Contact
  ↓
4. Consent to Be Processed
  ↓
5. Exit Interview
  ↓
Escape / ending
```

Every room appears only when *all* earlier rooms are solved, so un-solving an earlier room hides everything after it. It is still one document; it unfolds vertically as the player succeeds.

The page holds five tracks (Intern, Standard, Management, Legal and HR, see below) and a final disposition for finishing the three main ones (Standard, Management and Legal).

## Visual direction

- Near-black blue-gray background.
- Off-white form panels, with an aged-paper texture made from CSS gradients.
- Red for errors and threats; sickly green for valid states; amber for warnings.
- System sans-serif for interface text, monospace for system messages, and a restrained serif for uncanny narrative passages.
- Small CSS-only effects: blinking cursor, almost-complete loading bar, invalid-panel jitter, and a stamp effect on completion.
- No images required; the game is fully self-contained.

## Opening screen

**Title:** `FORM HELL`

**Subtitle:** `There is no cancel button.`

Copy:

> Welcome, Applicant. Your exit request has been received. Please complete the following mandatory fields to demonstrate eligibility for release.

Below the copy:

- A "Processing exit request" loading bar that counts up to 99% and stays there.
- The track choice: five cards (Intern, Standard escape, Management, Legal, HR). On screens at least 46rem wide they sit three across, then two wider cards; narrower screens use as many columns as fit.
- A Begin anchor that matches the chosen track: `BEGIN COMPLIANCE` scrolls to Room 1, `BEGIN MANAGEMENT ONBOARDING` to M1.
- The `*Terms apply.` fine print, which hides the first policy violation.

## Room 1 — Identity Verification

**Prompt:**

> Please enter your legal name exactly as it appeared before you were born.

### Puzzle

A nearby policy excerpt says that all employees are registered before acquiring a body, and that initial identity is recorded as `UNASSIGNED`. The required answer is therefore `UNASSIGNED`.

### Form rule

```html
<input
  type="text"
  required
  pattern="[Uu][Nn][Aa][Ss][Ss][Ii][Gg][Nn][Ee][Dd]"
  autocapitalize="off" autocorrect="off" spellcheck="false"
>
```

### Feedback and reward

- Invalid: `No living identity found in our records.`
- Valid: `Identity temporarily accepted. Please do not become attached to it.`
- Completion stamp: `EXISTENCE ACKNOWLEDGED`

## Room 2 — Temporal Compliance

**Prompt:**

> State the date you began working here.

### Puzzle

The employee profile lists:

- Date of birth: `21 August 1996`
- Contract commencement: `Immediately`
- Orientation status: `Ongoing`
- Employment duration: `Before`

The player submits **Before**. Only that option clears the room. Wrong options are rejected submissions.

### Feedback and reward

> Thank you. Seniority has been adjusted retroactively.

Wrong answers:

- `21 August 1996`: "That is the date you began existing. Employment began earlier."

**Alternative disposition — Perpetual orientation:** `Immediately` is not wrong, since the profile does say contract commencement was immediate. Combined with an ongoing orientation, it means you are still starting the job. Room 2 shows "Commencement confirmed as immediate. Orientation will therefore never end." and the stamp `PERPETUALLY ONBOARDING`. The rest of the track is replaced by the *Perpetual orientation* ending (see Alternative dispositions).

The progress rail advances to `2 / 5 COMPLIANCE EVENTS RESOLVED`.

## Room 3 — Emergency Contact

**Prompt:**

> In the event of an emergency, whom should we notify?

### Options

- My family
- Local authorities
- Myself
- The emergency

### Puzzle

An expandable policy note says that emergencies are autonomous corporate stakeholders and must be informed of changes to their operational environment. The correct answer is **The emergency**.

### Feedback and reward

> Emergency notified. It appreciates the courtesy.

Wrong answers:

- My family: "Your family has been notified that they are not an emergency. They took it well."
- Local authorities: "Local authorities have no jurisdiction here. Nobody does."

**Alternative disposition — You are the emergency:** listing yourself as your emergency contact makes you the emergency. Room 3 shows "Contact registered. You will be notified of yourself." and the stamp `SELF-ESCALATED`. The rest of the track is replaced by the *You are the emergency* ending.

After completion, the background gains a brief red-alert pulse and settles.

## Room 4 — Consent to Be Processed

This is the game’s main form-state puzzle.

**Prompt:**

> To continue, confirm all statements that are true.

### Checkboxes

- I have read the terms.
- I understand the terms.
- I have agreed to the terms.
- I am the terms.
- I waive my right to be a person.
- I acknowledge that this acknowledgment is non-binding.

### Puzzle

A legal note explains that understanding is not required, agreement cannot be verified, and the company recognizes only documents—not people.

The player must select exactly:

- `I am the terms.`
- `I acknowledge that this acknowledgment is non-binding.`

All other checkboxes must remain clear.

### CSS gate

Use `:has()` to show the next room only when the two correct boxes are checked and no prohibited box is checked.

### Feedback and reward

> Consent has been extracted. Thank you for volunteering it.

A faux-PDF stamp appears: `PERSONHOOD ARCHIVED`.

Checking any forbidden box shows "Over-consent detected", except when all six are checked, which is the secret path.

## Room 5 — Exit Interview

**Prompt:**

> Complete the following statement to confirm your departure: “I, ________, who began ________, authorize ________ to notify ________ that I am ________.”

### Puzzle

The player combines the answers already given:

- Identity: `UNASSIGNED`
- Began: `BEFORE`
- Authorize: `THE TERMS`
- Notify: `THE EMERGENCY`
- Am: `NON-BINDING`

The completed statement reads:

> I, UNASSIGNED, who began BEFORE, authorize THE TERMS to notify THE EMERGENCY that I am NON-BINDING.

### Form rule

Use five required text fields, each with an exact `pattern` value. The fieldset becomes valid only when all five entries are correct.

### Feedback

> Departure request received. Reviewing your eligibility to have ever been here.

The ending appears below. While any of the five fields is wrong, the room says "Statement does not match our records of you. Your records are correct."

## Ending — Release Granted

The final link targets an ending panel.

**Heading:** `EXIT APPROVED`

Copy:

> Congratulations, Applicant. You have successfully escaped Form Hell.
>
> Your replacement has been created from the information you provided.

Final controls:

- `Return to Form Hell` — reset/reload link.
- `Close this tab and pretend it was voluntary` — deliberately nonfunctional styled text; HTML cannot close a browser tab.

## Difficulty and replayability

The base game should take 8–15 minutes. All answers are fairly clued in visible material, but close reading is rewarded.

Implemented additions:

- **Hidden policy violations (3).** Each sits in an easily overlooked `<details class="violation">` and contains a confession checkbox. Ticking it commits the violation and shows a violation note.
  - Masthead fine print `*Terms apply.` → Clause 0.3 → `#v-clause` ("I confirm that I have not read Clause 0.3.")
  - Room 2 redacted profile line `Termination date: ██████████` → `#v-redacted` ("I did not see that.")
  - Room 3 footnote marker `¹` → `#v-footnote` ("I would have called for help anyway.")
- **Assistance requests (3).** A "Request assistance" control in Rooms 2, 4 and 5 gives a direct nudge. Opening one logs the request permanently: it counts against the player and cannot be withdrawn (see "Hints are one-way" below).
- **Alternative disposition — Terms assumed.** In Room 4, checking *all six* statements is philosophically consistent: if you are the terms, you have read, understood and agreed to yourself, and personhood was never needed. Room 4 shows the red stamp `TERMS ASSUMED`. Room 5 stays hidden, the secret ending appears instead, the whole progress rail turns red, and its label becomes `YOU ARE THE COMPLIANCE EVENTS`.
- **More alternative dispositions and a case file.** See "Alternative dispositions" below.
- **Scorecard.** Every ending shows an "Applicant performance review": assistance requests logged (n / 3), violations confessed (n / 3), alternative disposition (`Unclaimed` / `Claimed`) and a rating:
  - `Exemplary compliance` — no hints opened and no violations.
  - `Repeat offender` — all three violations confessed.
  - `Adequately processed` — everything else.

## Management Track

A second, harder route through the form. The player picks it on the opening screen. It reuses the room, policy, hint, violation, stamp, feedback, scorecard and ending components, and adds a `<select>`, which the standard track does not use.

### Track selection

Two radios in the masthead (`#mode-standard`, checked by default, and `#mode-management`) choose the track. `body:has(#mode-management:checked)` hides `<main id="compliance">` and its Begin button, and shows `<main id="management">` and its own Begin button. Each track keeps its state when the player switches back and forth.

### M1 — Headcount planning

> Enter your team's current headcount.

The org chart lists: Manages: You (applicant), You (reviewer), Your replacement (pending). Interns: 2, unpaid, therefore not headcount. Contractors: 4, documents, not people. The methodology says headcount counts roles, not people, and that a budgeted role held by nobody still counts. **Answer: 3** (text input, `pattern="3|three"`, case-insensitive).

### M2 — Budget allocation

> Submit the quarter in which your departure will be budgeted.

The memo says Q1–Q4 are fully allocated, unbudgeted departures roll into the next available quarter, and Q0 is reserved for things that never happened. **Answer: Q5.** A list of rejected-submission options (see "Rejected submissions"), gated by `#q5` being `:checked` while Q0 is unticked.

**Alternative disposition — Departure never happened:** choosing `Q0` follows the memo literally. Q0 holds things that never happened, so your departure, and with it your employment, never happened. M2 shows "Departure budgeted in Q0. It has been retroactively prevented." and the stamp `NEVER HAPPENED`. The rest of the track is replaced by the *Departure never happened* ending.

### M3 — Delegation

> Delegate your departure.

The policy says tasks may be delegated only to a direct report, and to the one with the least seniority. **Answer: Your replacement** (still pending). HR and Your manager are upward delegation and get a wrong-answer message.

**Alternative disposition — Self-management achieved:** choosing *Yourself* is wrong but consistent, since you do report to yourself. Like every alternative disposition, it replaces the rest of the track: M4–M5 stay hidden, the rail turns red and its label becomes `YOU ARE THE MANAGEMENT OBJECTIVES`.

### M4 — Termination effective date

> Enter the effective date of your termination.

The personnel file shows Date of birth: 21 August 1996, Hire date: Before, Last day: Pending. The guideline says terminations take effect on the earliest entry that is actually a date. **Answer: 1996-08-21.** This is a text input whose pattern accepts common formats: `1996-08-21`, `19960821`, `21/08/1996`, `21.8.1996`, `21-08-1996`, `08/21/1996`, `21 August 1996`, `21 Aug 1996` and `August 21, 1996`.

### M5 — Sign-off

> Enter the authorization code for your departure.

The format is `HEADCOUNT-QUARTER-YEAR-DELEGATE`, where YEAR is the effective year and DELEGATE is the last word of the delegate. **Answer: `3-Q5-1996-REPLACEMENT`** (case-insensitive `pattern`).

### Endings

- **Exit approved, with severance:** the amber standard Management ending.
- **Self-management achieved** (M3) and **Departure never happened** (M2): red alternative endings.

Both have a scorecard with Management-specific ratings: `Adequately managed`, `Exemplary leadership` and `Repeat offender`.

### Management violations and hints

- **Violations:** the masthead `#v-clause` (shared with the standard track), the M1 intern wellbeing report `#v-interns`, and the M4 disciplinary record `#v-record`.
- **Hints:** in M2, M4 and M5.

## Legal Track

A third route, chosen on the opening screen ("For applicants who would like to read the contract first. Hard. Everything is in writing."). Every answer comes from reading the Agreement's fine print literally. It reuses all the shared components and has its own ink-blue ending style. IDs start with `l-`, conditions with `LEG_`, and the rooms are `#room-l1` … `#room-l5`.

### The Agreement and its Schedules

The track opens with an always-visible **Agreement** panel (`#agreement`, not a room) holding the general clauses and three collapsed Schedules. The rooms quote individual clauses as originally written, and **Schedule C's amendments change most of them**. So the obvious answer in each room is wrong, and players have to connect two or three pieces of text. Clause 13 makes the Schedules prevail over the clauses, and Schedule C over everything.

- **Clause 2.1 — Names:** the Agreement uses the name given in Schedule A.
- **Clause 2.2 — Place of signature:** signed in the signature block (L2), which forms part of Schedule A.
- **Schedule A:** Name of the Applicant: THE APPLICANT. Signature block: L2.
- **Schedule B:** in clauses 4, 9 and 11, "You" means the Company.
- **Schedule C — Amendments:**
  - C1 deletes "4, " from Schedule B.
  - C2 renames the Applicant THE UNDERSIGNED.
  - C3 changes "read" to "signed" in clause 11.
  - C4 replaces "5" with "7" in clause 15.
  - C5 deletes a clause 16 that never existed, as a precaution. This one is a red herring.

### L1 — Definitions

> Clause 4. You may terminate this Agreement at any time… Who may terminate this Agreement?

Clause 1 says "You" means the Applicant except where Schedule B says otherwise. Schedule B lists clause 4, but amendment C1 deletes it. **Answer: The Applicant** (`#l-applicant`). The Company is the naive answer and is wrong, as are Both parties and Nobody. Each is a rejected submission (see below) with its own message. A redacted definition hides the violation `#v-definition`.

### L2 — Signature

> Sign the Agreement below.

Clause 2.1 points to Schedule A (THE APPLICANT), and amendment C2 renames you. **Answer: `THE UNDERSIGNED`** (text, case-insensitive). `THE APPLICANT` is rejected.

### L3 — Governing law

> Submit the law that governs this Agreement.

Clause 11 says "the laws of the place where it is read". C3 makes that "signed", and clause 2.2 says it's signed in Schedule A. **Answer: The laws of Schedule A** (`#lq-schedule`). L3 is a list of submissions, not a dropdown, because a dropdown option can't be made permanent. The other options are plausible but wrong, and each is a rejected submission: the laws of this form (the naive answer), Swedish law, the laws of the Department.

**Alternative disposition — Self-governing agreement:** clause 12 (no law → clause 12 governs) is unchanged. **No law** (`#lq-none`) is a checkbox, not a submission, so it can be ticked and unticked freely, even after the correct answer. While it's ticked, it overrides the answer and leads to *Self-governing agreement*.

### L4 — Survival

> Tick everything that survives termination of this Agreement.

Clause 15 as written lists clauses 3, 5 and 9, but C4 replaces 5 with 7. **Answer: clauses 3, 7 and 9 only** (checkboxes). Clause 5 (the naive answer) and clause 15 itself (it survives nothing, itself included) are rejected. So is ticking "You" without exactly 3, 7 and 9. The footnote `†` hides the violation `#v-dagger`.

**Alternative disposition — You are Clause 10:** clauses 3, 7 and 9 *and* "You".

### L5 — Execution

> Signed by ________ (the Applicant, as named in Schedule A), on behalf of ________ (the party who may terminate under clause 4), under the laws of ________ (clause 11).

**Answers: `THE UNDERSIGNED` / `THE APPLICANT` / `SCHEDULE A`** (`THE LAWS OF SCHEDULE A` is also accepted). The pre-amendment answers are rejected.

### Wrong-answer replies

Every wrong option in a choice room has its own reply: the game's easter eggs. A few examples:

- **M2:** "Q3 is when Finance is on holiday. Nothing leaves in Q3."
- **L3:** "Sweden has reviewed your case and would prefer not to be involved."
- **I2:** "Human Resources drinks tea. This has been noted on your file."
- **H2:** "Nobody has served exactly as long as you. Not even you."
- **H3:** "The applicant’s line manager is the reviewer. You have notified yourself."
- **Room 4:** "You have not read the terms. Nobody has. Claiming otherwise is over-consent."

How it works:

- **Single-choice rooms** (Room 2, Room 3, M2, M3, L1, L3, I2, I4, H2, H4): each rejectable option has a `.feedback--bad.feedback--<slug>` message, shown by `.room--<room>:not(:has(<answer>)):has(#<option>:checked) .feedback--<slug>`. Rejections stay on file, so each further wrong answer adds its reply to the ones already showing. They all disappear once the room is solved.
- **Checkbox rooms** (Room 4, L4, I3, H3): each forbidden box has its own reply while it is ticked. In L4, "You" without the right clauses keeps the general "Survival claim rejected" message (`.feedback--you`).
- **Text rooms** have one reply for any wrong answer. CSS can't tell *which* wrong text was typed: a text box has one `pattern`, so it is only valid or invalid, and the `value` attribute CSS can match doesn't follow typing. A reply for, say, `CANCEL` in Room 1 would need JavaScript.
- Reply classes are only unique within a room (Room 3 and M3 both have `.feedback--manager`), so CSS rules and tests always scope them to their room.

## Rejected submissions

L1 and L3 use rejected submissions; see "Rejected submissions" below.

### Endings, ratings, violations and hints

- **Agreement executed:** the normal ending (ink blue). Clauses 3, 7 and 9 "will follow you at a respectful distance".
- **Self-governing agreement** (L3) and **You are Clause 10** (L4): red alternative endings.
- **Ratings:** `Adequately drafted`, `Exemplary diligence` and `Repeat offender. You are now a precedent.`
- **Violations:** the masthead `#v-clause` (shared), `#v-definition` (L1) and `#v-dagger` (L4).
- **Hints:** in L2, L3 and L5 (`hint-7` … `hint-9`).

## Intern Track

A tutorial track for first-time players. Its card is **first** on the opening screen ("New here? Start with this one."), though Standard stays selected by default. Each room is easy and teaches one mechanic with an **Orientation note** (`.orientation`, a dashed teal box). The Intern track is **optional**: the final disposition doesn't require it, but its endings count towards a complete case file. IDs start with `i-`, conditions with `INT_`, and the rooms are `#room-i1` … `#room-i5`.

| Room | Teaches | Puzzle | Answer |
|---|---|---|---|
| I1 Orientation | Answers hide in policies; hints are logged | The Intern Handbook: interns are addressed as "Intern" | **`INTERN`** (text) |
| I2 Coffee | Rejected submissions | Coffee goes to the most senior member of staff, the coffee machine (here since 1987) | **The coffee machine** |
| I3 Name tag | Tick-all-that-apply | Name tags show title and start date; names come after probation | **Title + start date** (checkboxes) |
| I4 Probation | Alternative dispositions | Probation lasts until the intern stops asking; until then, "not yet" | **Not yet** |
| I5 Sign-out | Recap rooms | Your title; first coffee served to | **`INTERN` / `THE COFFEE MACHINE`** (`COFFEE MACHINE` also accepted) |

- **Alternative disposition — Probation ended** (I4, *I have stopped asking*, an amendable checkbox): you stopped asking, so probation is over and you're an employee, which makes you eligible to apply for an exit via the Standard escape.
- **Normal ending — Orientation complete** (teal): "You are not headcount, so nobody will notice when you leave."
- **Violations:** the masthead `#v-clause` (shared), `#v-handbook` (I1, "Interns may not read page 0"; its note explains that violations are optional) and `#v-salary` (I3, a redacted salary).
- **Hints:** in I1, I2 and I5 (`hint-10` … `hint-12`). They're deliberately explicit, since this is a tutorial.
- **Ratings:** `Adequately oriented`, `Exemplary intern. You will be given more coffee to fetch.` and `Repeat offender. Promising.`

## HR Track

An optional track, like Intern, for players who have played the Standard escape. Its card is **last** on the opening screen ("For applicants who would rather process someone else. Hard: everything is in the Handbook. Best after the Standard escape, whose answers it uses."). You are the HR reviewer of applicant 4471, whose personnel file holds the Standard track's answers, and the twist is that the applicant is you. IDs start with `h-`, conditions with `HR_`, and the rooms are `#room-h1` … `#room-h5`. It has a plum ending style.

The track opens with two always-visible panels, styled like the Legal Agreement:

- The **personnel file** (`#hr-file`), "Personnel file no. 0-0/4471": Name UNASSIGNED, Start date Before, Emergency contact The emergency, Consent on file ("I am the terms." "I acknowledge that this acknowledgment is non-binding."), Exit Interview Unsigned, Photograph "Not attached. Please refer to the nearest reflective surface.", Line manager The reviewer, Reviewer You.
- The **HR Handbook** (`#hr-handbook`), in collapsible sections: 1 Files, 2 Service, 3 Notification, 4 Decisions, 5 Return slips, 6 Conduct (filler), and 9 Amendments. The amendments take precedence over the policies they amend: **1.3a** labels may not contain slashes, so write only what follows the last one; **3.2a** a party named in the consent who is the applicant counts as the applicant; **4.3a** where the line manager is the reviewer, incomplete requests go back to the sender.

The rooms don't quote policies; each says "according to the Handbook". The difficulty is finding the right policy, noticing its amendment, and checking who each party really is against the file.

| Room | Policies | Answer |
|---|---|---|
| H1 File label | 1.2: "UNASSIGNED" is a status, not a name. 1.3: a nameless file is labelled with its file number. 1.3a: nothing up to the last slash | **`4471`** (text; `0-0/4471` is rejected) |
| H2 Length of service | 2.2: if the start date isn't a date, compare with the reviewer's; Before means longer than whoever reviews them | **Longer than you** (rejected submissions: 0 years, 30 years, Since 21 August 1996, Exactly as long as you, Not applicable) |
| H3 Notification | 3.1: the emergency contact. 3.2 + 3.2a + 3.4: the consent names the terms, but "I am the terms", so the terms are the applicant, who is never notified. 3.5: the line manager is the reviewer, who is processing the request. 3.3, 3.6: never family, authorities are "informed by not being informed" | **The emergency only** (checkboxes; family, local authorities, the terms, the applicant and the line manager are forbidden) |
| H4 Decision | 4.1: no approving or denying. 4.2: an unsigned Exit Interview means incomplete. 4.3: incomplete requests go to the line manager, but 4.3a: the line manager is the reviewer, so they go to the sender. 4.5: escalating and deferring are decisions | **Return to sender** (rejected submissions: Approve, Deny, Return to the line manager, Escalate to management, Defer to Q5) |
| H5 Return slip | 5.1: label, length of service, party notified, return code, reason. 5.2: the return code is the label backwards followed by the number of parties notified | **`4471` / `LONGER THAN YOU` / `THE EMERGENCY` / `17441` / `UNSIGNED`** ("the" is optional; the code may have a space or hyphen before the last digit) |

- **Alternative disposition — Conflict of interest** (H4, *Declare a conflict of interest*, an amendable checkbox): Policy 4.4 says a reviewer who recognises the applicant must declare it, and the file (reviewer: you; photograph: the nearest mirror) is yours. The file is reassigned to your replacement.
- **Normal ending — Returned to sender** (plum): the file comes straight back to your own inbox, unsigned, in your handwriting. "Perhaps you should complete it: try the Standard escape."
- **Violations:** the masthead `#v-clause` (shared), `#v-reason` (the personnel file's confidential "Reason for leaving: the reviewer") and `#v-envelope` (H4, a sealed envelope addressed to the reviewer, holding your own file).
- **Hints:** in H2, H3 and H5 (`hint-13` … `hint-15`). They only point the way: "Section 2. Is the start date on file a date?", "Section 3, then Section 9. Check who each party really is, using the file." and "Policy 5.2 builds the return code from two earlier answers."
- **Ratings:** `Adequately resourced`, `Exemplary human resource. You have been allocated.` and `Repeat offender. A file has been opened. It is yours.`
- **Regulation time:** 6 minutes. HR is not part of the final disposition or the regulation-time objective.
- **Case file and references:** two endings (`HR1`, `HR2`) and a commendation (`HRC`), listed last, in card order.

## File structure

```text
FormHell/
├── index.html      # The game, GENERATED by scripts/build.js; never edit it by hand
├── src/
│   ├── index.html  # Source of the game: markup, CSS with {{NAME}} conditions, favicon
│   └── conditions.js  # The named CSS conditions, defined once
├── scripts/build.js   # Expands the conditions and writes index.html (no dependencies)
├── scripts/screenshots.js  # Regenerates preview.png and docs/screenshot-*.png (npm run screenshots)
├── preview.png     # Link-preview image (1200 x 630), referenced only by the meta tags
├── docs/           # README screenshots
├── tests/          # Playwright test suite (see Testing); references.json and par-times.json hold the case references and regulation times
├── .github/workflows/tests.yml  # Runs the tests in Chromium, Firefox and WebKit
├── package.json, playwright.config.js  # Build and test tooling only; the game has no dependencies
├── CLAUDE.md       # Working rules for AI assistants: tests, version bump, docs
├── build-plan.md   # This document — the source of truth for design and implementation
├── roadmap.md      # Plans and ideas not yet built; move an item here once it's implemented
└── README.md       # Player-facing overview
```

The published `index.html` is self-contained: it works offline, uses no libraries, stores no data, makes no network requests and contains no JavaScript. `preview.png` is the one exception to "one file": it exists only for link previews (see Sharing), and the game never loads it. Ordinary `<a>` links to the repository are allowed: following one is the player's choice, not something the page loads.

The game is published with GitHub Pages from `main` (root folder) at <https://areaneofob.github.io/FormHell/>. Every merge to `main` redeploys it automatically. An empty `.nojekyll` file tells Pages to serve the files as they are, without running them through Jekyll, which would otherwise treat the double braces in `src/` and the docs as template code.

## Implementation refinements

These rules came out of feasibility review and later bug fixes. Keep to them when changing the game:

- **Edit `src/index.html`, never `index.html`.** Then run `npm run build`. A test (and a CI step) fails if `index.html` doesn't match the build output.
- Room gates are cumulative: each room, ending and progress dot requires *every* earlier room's solution selector, tested on `form`/`body` with chained `:has()` (the `STD_12`, `STD_123` … conditions). (The earlier adjacent-sibling gates only checked the immediately preceding room, so un-solving Room 1 after finishing left Rooms 4–5 and the ending visible.) Flat ID conditions are used because `:has()` cannot be nested inside `:has()`.
- Do not rely on a `<fieldset>` itself becoming `:valid`; CSS instead tests the required descendant input states with `:has(...)`.
- A radio group is not sufficient by itself for Rooms 2 and 3 because any selected required radio is valid. Gate those rooms by the ID of the specific correct radio being `:checked`.
- Gate Room 4 by requiring both correct checkbox IDs to be checked and explicitly excluding every forbidden checkbox ID via `:not(:has(...))`.
- The final room uses five `required` text inputs with exact `pattern` values. The ending appears only when all five individual inputs are `:valid`.
- Completion messages and stamps must use the same exact solution selectors as their room gates. A generic `input:valid` selector is not sufficient because any selected required radio is valid, even when it is the wrong answer.
- Text-answer patterns accept either letter case while CSS presents answers in uppercase, so the puzzle is about the words rather than keyboard capitalization.
- The implementation is a single `index.html` with embedded CSS so it can be opened offline. `build-plan.md` remains the source of truth for future changes.
- The Terms assumed ending (`.ending--assumed`) is gated by Rooms 1–3 plus all six Room 4 checkbox IDs being `:checked`. It is mutually exclusive with the standard Room 4 gate, which excludes the four extra boxes. Each alternative ending has its own class (`.ending--assumed`, `.ending--perpetual`, `.ending--escalation`, `.ending--selfmanaged`, `.ending--neverhappened`). Never gate on the shared `.ending--secret` class, which only provides the red styling.
- A room with an alternative answer has two stamps. Its normal stamp rule must use `.stamp:not(.stamp--secret)`, so the red stamp only appears for the alternative answer.
- Scorecard numbers use CSS counters: `counter-reset: hints violations` on `body`, `counter-increment` on `.hint:has(input:checked)` and on `.violation:has(input:checked)`, displayed with `counter()` in `::before`. The scorecard is later in document order than every counted element, so it shows final totals. 
- Ratings are mutually exclusive `:has()` conditions on `body`: no hint or violation checked (`.rank--exemplary`), or all three of the track's violation IDs checked (`.rank--offender`). `.rank--adequate` is the default.
- Each track's ratings are scoped to its own `<main>` (`#compliance …` / `#management …` / `#legal …`) and its own violation IDs. The masthead violation `#v-clause` counts for all three. Counters need no scoping, because `counter-increment` ignores elements inside the hidden track.
- The standard track's progress rail and secret-rail rules are scoped to `#compliance`, and the Management ones to `#management`.
- Never nest `:has()` inside `:has()`: an invalid selector drops the *whole* selector list it is in.
- **Wrong-answer messages:** each wrong radio in Rooms 2–3 has its own message, gated by that radio's ID. Room 4 shows "over-consent" when any forbidden box is checked, unless all six are (the secret path). Room 5 and M5 show a message while any field is invalid and non-empty, like Room 1.
- **Panel jitter:** only wrong *choices* (radios and the Room 4 checkboxes) shake their panel. Text fields don't, so they don't shake while being typed in. A CSS animation replays only when its name changes, so wrong radios cycle between the identical keyframes `jitter-1`, `jitter-2` and `jitter-3`, and switching from one wrong option to another replays the shake.
- **Red alert after Room 3:** a fixed `body::after` overlay plays `redalert` once whenever Rooms 1–3 become solved, in the standard track only. Switching to Management and back replays it; this is intended.
- **Progress count:** "n / 5" uses a `resolved` counter that is reset on `.progress` and incremented by the same cumulative rules that light each dot. The count element sits *after* the dots in the markup, because counters follow document order.
- **Loading bar:** the masthead bar animates a registered `@property --pct` integer and its own width to 99% over 7 s, then pulses forever. With reduced motion it jumps straight to 99%.
- **Never give a single answer as a range or step limit.** Number and date inputs let the player step with arrow keys, the scroll wheel or the spinner, and stepping always lands on a value the field accepts. `min="3" max="3"` therefore hands out the answer. Exact-value answers must be text inputs with a `pattern`. (M1 and M4 originally used `type="number"` and `type="date"` and could be solved by pressing an arrow key.)
- **Hints are one-way.** Each hint is a visually hidden radio button with its own `name` (`hint-1` … `hint-6`), inside a "Request assistance" label. A checked radio cannot be unchecked by clicking, Space or arrow keys, so the request stays logged until the page is reloaded. Once checked, the label is hidden. Don't use a checkbox here: a hidden checkbox keeps keyboard focus, and a second Space press unchecks it. (Hints were originally `<details>`, and closing one un-logged it.)
- Text answers have `autocapitalize="off" autocorrect="off" spellcheck="false"`, so phone keyboards don't rewrite answers. Inputs outside the forms (the track radios and `#v-clause`) have `autocomplete="off"`, so "Return to Form Hell" (a reload) starts fresh in Firefox too.

## Alternative dispositions

Some answers are wrong but philosophically consistent. Choosing one ends the track early with its own red ending, and the case file collects every ending you file. Together they make up most of the game's replay value.

| Track | Room | Answer | Ending |
|---|---|---|---|
| Standard | 2 | Immediately | **Perpetual orientation.** You began immediately and orientation is ongoing, so you are still starting the job and cannot leave it. |
| Standard | 3 | Myself | **You are the emergency.** Listing yourself as your emergency contact gets you reclassified as the emergency. |
| Standard | 4 | All six statements | **Terms assumed.** You are the terms and have agreed to yourself. |
| Management | M2 | Q0 | **Departure never happened.** Q0 holds things that never happened, so neither did your departure or your employment. |
| Management | M3 | Yourself | **Self-management achieved.** The task circulates between you forever. |
| Legal | L3 | No law | **Self-governing agreement.** Clause 12 governs the Agreement if no law does, and now governs you. |
| Legal | L4 | Clauses 3, 7, 9 and You | **You are Clause 10.** Only clauses survive termination, so you've been written into the Agreement. |
| HR | H4 | Declare a conflict of interest | **Conflict of interest.** You recognised the applicant, who is you, so the file goes to your replacement. |
| Intern | I4 | I have stopped asking | **Probation ended.** Probation lasts until you stop asking, so you're now an employee, and eligible to apply to leave. |

Every alternative ending:

- Replaces the rest of its track. Later rooms stay hidden, the rail turns red with all five dots lit, and its label becomes `YOU ARE THE COMPLIANCE EVENTS` / `YOU ARE THE MANAGEMENT OBJECTIVES`.
- Has its own room feedback and red stamp, and a scorecard with `Alternative disposition: Claimed`.
- Reminds the player that answers can be amended: "Answers on file may be amended at any time. Amendments are also final." Changing the answer back resumes the normal route.

### Case file

Every ending, normal or alternative, has a **File this disposition** button. Pressing it stamps the ending "Disposition filed" and adds it to the **case file**, a panel below the tracks that appears once anything has been filed:

- It lists all fourteen dispositions, grouped by track in the same order as the opening screen (Intern, Standard, Management, Legal, HR), normal ending first. A test keeps the two orders in step. Unfiled ones are redacted (`██████████████`), so players can see how many remain without learning what they are.
- It counts "n / 14 dispositions filed". When all fourteen are filed, it adds "Case file complete. The Department has nothing left to learn about you, which it finds suspicious."
- It says it's kept for the current visit only, which is true: a reload clears it, because no data is saved. Case references (below) can restore it.

Implementation notes:

- Each File button is a lone radio button, `#file-<ending>` (`#file-approved`, `#file-oriented` and so on). A filed ending stays filed when the player amends answers and the ending itself is hidden again, which is what lets the case file collect endings from different runs within one visit.
- The case file's list items are always displayed, so they can carry `counter-increment: filed` when `body:has(#file-…:checked)`. Don't put the counter on the File radios themselves: they sit inside endings that may be `display: none`, and hidden elements don't increment counters.
- Like the File buttons, every ending has a lone "Claim commendation" radio (`#claim-<ending>`), described under Commendations below.
- The secret rails, the finale gate and the "both alternatives" line use the `…_ALT` and `…_ANY_ENDING` conditions of each track (see Build step). These are `:is()` lists of the individual endings' conditions.

### Commendations

A track finished **flawlessly** earns a commendation. Flawless is the same rule as the "Exemplary" rating: no assistance requested, no policy violation confessed (the masthead violation counts against every track) and no rejected submission on that track.

- Each ending has a stamp, "Commended · No assistance · No violations · No rejections", and a one-way **Claim commendation** button. Both show only while the track is flawless.
- Claiming stamps the ending "Commendation claimed" and makes the case file appear, even if nothing has been filed yet. A claim is permanent for the visit: a later hint or violation doesn't take it back, and the stamp stays on that ending.
- The case file has a **Commendations** list, one row per track in card order (Intern, Standard, Management, Legal, HR), each "Commended" or "Not commended". It counts "n / 5 tracks commended". Claiming two endings on the same track counts once. When all five are commended, it adds "Commended on every track. You have been made an example of, in the good sense…".
- Text answers aren't part of the rule. CSS can't tell a typo from a word that's still being typed, and it can't remember that a field was once wrong, so a commendation can't depend on typing.

Implementation notes:

- Each claim is a lone radio, `#claim-<ending>`, inside `.commendation`. The commendation is shown with `body:not(:has(<track's flaws>)) #<track> .commendation` or `.commendation:has(input:checked)`, which keeps a claimed one visible.
- As with the filed counter, `counter-increment: commended` sits on the always-displayed case-file rows (`.comm--intern` and so on), triggered by `body:has(#claim-…:checked)` for any of that track's endings.

### Case references

The case file forgets everything on reload, because no data is saved. **Case references** let players carry it to a later visit, or another device, anyway. It's the classic video-game password save, in bureaucratic form: the player keeps the numbers ("Keep your case references: the Department will not").

- There are 22 fixed references: one per ending (`IN1`–`IN2`, `ST1`–`ST4`, `MG1`–`MG3`, `LG1`–`LG3`, `HR1`–`HR2`, in case-file order), one per track's commendation (`INC`, `STC`, `MGC`, `LGC`, `HRC`), and three for departmental objectives (`FIN`, `VIO`, `PAR`, see below). Each is the slot code plus four random characters, e.g. `ST1-KFPC`, from an alphabet without look-alikes (no `0`/`O`, `1`/`I`, `5`/`S`).
- A reference is shown on the "Disposition filed" or "Commendation claimed" stamp, and next to its entry in the case file, so all of them can be copied from one place.
- **Returning applicant?**, a collapsed panel at the bottom of the form, has a text field for each reference, labelled with its slot code. A field accepts only its own reference: in any letter case, with a hyphen, a space or nothing after the slot code, or the four characters alone. Accepted fields say "Restored"; a wrong one says "Not recognised" once the player leaves the field.
- A restored reference counts exactly like pressing the File or Claim button: it un-redacts the entry, counts toward "n / 14" and "n / 5", the complete messages, and makes the case file appear. An ending that is both filed and restored counts once. Restoring doesn't reach an ending, finish a track or unlock the final disposition.
- Anyone who reads the source can find the references in the `pattern` attributes. That's fine: it's the same for every answer in the game.

Implementation notes:

- Each restore field is `required` (an empty field with only a `pattern` would count as valid) with a `pattern` like `([Ss][Tt]1(-| )?)?[Kk][Ff][Pp][Cc]`. Letter case is spelled out per character, as in the rooms.
- Every case-file condition takes both: `body:has(#file-approved:checked, #ref-approved:valid)` for endings, and the track's claim radios plus `#ref-<track>:valid` for commendations. These are selector lists inside one `:has()`, not nested `:has()`.
- The references live in the markup only. `tests/references.json` holds the same list for the tests, which check that the two agree.

- The objective references (`FIN`, `VIO`, `PAR`) are in their own "Objectives" group in the restore panel. They tick their objectives but don't make the case file appear: its visibility rule only looks at `.ref-group--case` fields.

Rejected alternatives: `:visited` links (browsers limit `:visited` to colour changes, so it can't drive a count, and clearing history wipes it) and `localStorage` (needs JavaScript).

### Departmental objectives

A collapsed **Departmental objectives** panel on the opening screen, below the Begin button, lists five optional goals so players know what to replay for ("Optional, and therefore expected."):

| Objective | Met when | Reference |
|---|---|---|
| Reach the final disposition. | The final disposition shows (an ending on each main track) | `FIN`, shown on the final disposition and next to the objective |
| File all fourteen dispositions. | The case file is complete | None: the fourteen ending references restore it |
| Be commended on every track. | All five commendations are in the case file | None: the five commendation references restore it |
| Finish the Standard, Management and Legal tracks within regulation time. | An ending on each main track, each reached within its track's regulation time (see Regulation times) | `PAR`, shown on the final disposition and next to the objective |
| Confess every policy violation. | All eleven violations are ticked | `VIO`, shown in the last violation's note ("That was the last one…") and next to the objective |

- Each objective has an empty box that becomes a ticked one, plus screen-reader text "Met" or "Not met". The ticks use `U+FE0E` so iOS shows them as text, not emoji.
- The panel counts "n / 5 objectives met". With all five met, it adds "All objectives met. Your performance review has been cancelled for lack of anything to review."
- Objectives last for the visit, and the references restore them on a later one. Restoring `FIN`, `VIO` or `PAR` ticks the objective only: it doesn't show the final disposition or confess anything.

Implementation notes:

- The conditions are named in `src/conditions.js`: `ALL_FILED` and `ALL_COMMENDED` (also used by the case file's complete messages), `ALL_VIOLATIONS` (all eleven actually confessed, used for the "last one" note), and `OBJ_FINAL`, `OBJ_VIOLATIONS` and `OBJ_ALL`. The `OBJ_` ones accept a restored reference through `:is(<real condition>, :has(#ref-…:valid))`.
- `counter-increment: objectives` sits on the met list items. The count is only visible while the panel is open, which is also when the items are rendered.

## Processing-time clock


A clock counts the player's time in the form ("Time in system", `MM:SS`). It shows in three places:

- next to the dots in both progress bars, ticking live;
- as a "Time in system" row on every scorecard;
- in the final disposition, as "Total time in system: 12:41. Your processing time has been noted."

It starts at page load and freezes while the selected track shows any of its endings. It resumes when the player amends an answer or switches to another track, so the time adds up across the whole visit, and the final disposition shows the total for the whole visit. It stops at 99 minutes.

Implementation notes:

- Two registered integer properties, `--clock-m` and `--clock-s` (`@property`, `inherits: true`), are animated on `<body>`: `clock-s 60s steps(60) infinite` and `clock-m 5940s steps(99) forwards`. Because they inherit, any `.clock` element can show them: `counter-reset: clock-m var(--clock-m) clock-s var(--clock-s)` and `counter(…, decimal-leading-zero)` in `::before`.
- The animations must live on an element that is always rendered. An element inside a hidden ending would only start its animation when it appears.
- Pausing is `animation-play-state: paused` on `body`, when `#mode-standard` is checked with any standard ending condition, or `#mode-management` with any Management one. These are the same `:is()` condition lists as the final disposition gate.
- Both animations pause and resume together, so minutes and seconds stay in step.
- The reduced-motion rule (`animation-duration: .01ms !important` on everything) would fast-forward the clock to 99 minutes. A second reduced-motion rule restores `body { animation-duration: 60s, 5940s !important; }`; the clock isn't motion.

### Regulation times

Each track has a **regulation time** (par): Intern 3 minutes, Standard 5, Management 6, Legal 8, HR 6. The main clock counts the whole visit, so each track also has its own timer.

- A track's timer runs only while that track is selected and not showing one of its endings. Time spent on other tracks, or looking at an ending, doesn't count. Amending an answer on a finished track restarts its timer from where it stopped.
- Every scorecard gets two rows: **Time on this track** (`MM:SS`) and **Regulation time (05:00)**, which says "Met" if the track's timer is under its regulation time and "Exceeded" from that minute on. A browser without style queries shows "Not assessed".
- The departmental objective "Finish the Standard, Management and Legal tracks within regulation time" needs an ending on each main track, each within its regulation time. The final disposition then says "Processed within regulation time on every main track" with the `PAR` case reference. Intern has a regulation time on its scorecard but isn't part of the objective, as it isn't part of the final disposition.

Implementation notes:

- `<body>` carries twelve animations: `clock-s`, `clock-m`, then `track-<int|std|mgt|leg|hr>-s` and `-m`, animating registered integers `--int-m`, `--int-s` and so on, like the main clock. `animation-play-state` is a list in that order. `body:has(#mode-<track>:checked)` sets "running" for the clock and the selected track's pair and "paused" for the others. The existing ending rules (`animation-play-state: paused`, one value) pause all ten. The reduced-motion rule restores all twelve durations.
- Animation names for the track timers must not start with `clock`: the tests find the main clock by that prefix.
- CSS can't compare numbers, so the verdicts use container style queries with equality only: `@container style(--std-m: 0) or … or style(--std-m: 4)` shows "Met", and `@container not (…)` shows "Exceeded". Every element is a style container for custom properties, and the timers inherit from `<body>`, so no `container-type` is needed. A browser that doesn't understand the queries skips both rules, so "Not assessed" stays.
- Style queries on custom properties need Chrome/Edge 111, Safari 18 or Firefox 151.
- Firefox doesn't re-check a style query when an animated value changes under an element that is already displayed. That doesn't matter here: a track's timer is paused whenever its ending (or the final disposition) is visible, and newly displayed elements are evaluated fresh. The tests therefore set a timer before the ending is reached, never while it shows.
- The objective and the final-disposition line use one `@container` rule combining the three main tracks' conditions with `and`. The `PAR` reference ticks the objective outside it.
- `tests/par-times.json` holds the regulation times for the tests.


When the three main tracks (Standard, Management and Legal) have reached an ending, in any combination of their endings, a final section appears below the current track: **"Nothing further is required."** The form has nothing left to ask. If an alternative disposition is showing on every track, an extra red line reads "Alternative dispositions claimed on every track. The Department no longer knows what you are, and has filed you under “Other”."

The section offers the one thing the tagline promised did not exist: a **Cancel** button. Pressing it hides the entire page and leaves a black screen reading "Application withdrawn. You were never here." with a "Begin again" link, which reloads the page.

Implementation notes:

- The gate is `body{{STD_ANY_ENDING}}{{MGT_ANY_ENDING}}{{LEG_ANY_ENDING}}` (each an `:is()` list of that track's endings), using the same flat ID conditions as the track gates. `:has()` may sit inside `:is()`; only `:has()` inside `:has()` is forbidden.
- The section sits outside the five `<main>` elements, so it shows whichever track is selected, and it hides again if either track is un-solved.
- Cancel is a lone radio button, so it cannot be undone. `body:has(#cancel:checked) > :not(.withdrawn)` hides everything else, including the red-alert overlay.
- The finale also has the `.shell` class, so its margin must keep `auto` on the sides (`margin: 0 auto 4rem`); otherwise it loses the centring.

## Sharing

- **Link previews:** the `<head>` has Open Graph tags (`og:title`, `og:description`, `og:url`, `og:image` with width, height and alt text) and `twitter:card` set to `summary_large_image`. Chat apps and social sites read them to show a card with the title, description and image when the link is pasted. The description doubles as the page's `<meta name="description">`.
- **Preview image:** `preview.png`, 1200 x 630, at the root of the site, so its URL is `https://areaneofob.github.io/FormHell/preview.png`. Preview services need an absolute URL. The image is the opening screen's title block (eyebrow, FORM HELL, tagline, intro and the 99% loading bar), without the track cards or the control number, so it doesn't go stale with every version.
- **Meta tags aren't network requests:** the page never fetches `og:image`; only the sites showing the link do. The "loads nothing from the network" test checks `src`/`href` attributes, which these tags don't use.
- **README screenshots:** `docs/screenshot-room.png` (Room 1 rejecting a wrong name, so no answers are shown) and `docs/screenshot-ending.png` (the Intern ending, with the clock wound forward to a plausible time). They sit side by side at the top of the README.
- **Regenerating:** `npm run screenshots` (`scripts/screenshots.js`) rebuilds all three images from the built `index.html` with reduced motion. It hides the sticky progress rail for the shots. Run it after visual changes to the opening screen, Room 1 or the endings.
- **Links to the repository**, so players can report problems:
  - In the masthead corner, after the control number: `Control No. DEA-0-0-NNNN · Complaints`, linking to the repository's issues.
  - A **Complaints Department** footer at the bottom of the page: "Found a bug, a typo or a loophole? File a complaint" (links to a new issue). "Form Hell is open source: read the source, at your own risk; it contains the answers." The cancel ending hides it with everything else.
  - Every outside link must go to `https://github.com/AreaNeofob/FormHell`; a test checks this.
- **Caching:** preview services cache the image for a while, so a new `preview.png` can take days to show up in existing shares.

## Printing (removed)

Endings used to have a "View print-ready …" button and a print stylesheet that printed only the unlocked ending as a certificate. HTML can't open the print dialog without JavaScript, so the button could only scroll down to an instruction to press Cmd/Ctrl+P, which looked broken. Printing was dropped in version `0005`: no print buttons, no `@media print` styles, and a source test keeps it that way. Each ending's last line keeps its "Return to Form Hell" link and closing joke.

## Version number

The top-right corner of the opening screen shows `Control No. DEA-0-0-0001` in small, muted monospace. To players it's one more piece of bureaucratic decoration, like the control numbers printed on real government forms. The last group is actually the game's version number, so the owner can check which version GitHub Pages is serving.

- **Bump it by one in every pull request that changes the game** (`0001` → `0002` …), keeping four digits. Docs-only and test-only changes don't bump it.
- The number lives in one place: `<p class="control-no">` in the masthead of `src/index.html`, followed by the "Complaints" link (see Sharing).
- Version history: `0001` is the release after the processing-time clock (PR #13). `0002` introduced the build step. `0003` is the accessibility pass. `0004` adds the Legal track. `0005` removes printing from the endings. `0006` fixes the layout on iPhone Safari. `0007` makes the Legal track harder (Agreement panel, Schedules and amendments). `0008` adds rejected submissions to Legal L1 and L3. `0009` rolls them out to Rooms 2–3 and M2–M3. `0010` adds the Intern track. `0011` gives every single-answer room five or six options with identical markers. `0012` orders the case file like the track cards. `0013` adds commendations for flawless tracks. `0014` adds case references. `0015` adds departmental objectives. `0016` adds regulation (par) times. `0017` adds the HR track. `0018` adds link-preview tags. `0019` adds the links to the repository. `0020` gives every wrong option its own reply. `0021` makes the HR track harder (the Handbook).

## Rejected submissions

"Submissions are final." In every choice room with a single answer, every option is a one-way submission:

| Room | Wrong options (rejectable) | Answer | Alternative (amendable checkbox) |
|---|---|---|---|
| Room 2 | 21 August 1996, The first day of the fiscal year, Tomorrow | Before | Immediately |
| Room 3 | My family, Local authorities, My manager, Human Resources | The emergency | Myself |
| M2 | Q1, Q2, Q3, Q4 | Q5 | Q0 |
| M3 | Human Resources, Your manager, Legal, The previous applicant | Your replacement | Yourself |
| L1 | The Company, Both parties, Nobody, Whoever signs first, The Schedules | The Applicant | — |
| L3 | Swedish law, the laws of the Department, the laws of this form, International law | The laws of Schedule A | No law |
| I2 | Your manager, Yourself, The other interns, The newest employee, Human Resources | The coffee machine | — |
| I4 | Yes, It ended on day one, It never started | Not yet | I have stopped asking |
| H2 | 0 years, 30 years, Since 21 August 1996, Exactly as long as you, Not applicable | Longer than you | — |
| H4 | Approve, Deny, Return to the line manager, Escalate to management, Defer to Q5 | Return to sender | Declare a conflict of interest |

- **One-way:** each wrong option and each correct answer is its own **lone radio button** with a unique `name`, so once chosen it can never be unchosen, by click or keyboard.
- **Wrong options** are `.rejectable` labels. Once chosen, they're stamped **REJECTED**: struck through, red, `pointer-events: none`. They stay on file after the room is solved.
- **Wrong-answer messages:** they show while the room is unresolved and hide once the right answer (or the alternative) is chosen. The stamps stay.
- **Scoring:** each rejection increments the `rejected` counter (`.rejectable:has(input:checked)`; rejections in the hidden tracks don't count). Every scorecard shows "Rejected submissions: n", and Exemplary requires zero on that track.
- **Alternative dispositions are never submissions,** so exploring for endings isn't punished. Each is a **checkbox** that can be ticked and unticked freely, even after the correct answer. While ticked, it overrides the answer: the conditions for the normal route require it to be unticked (`STD_12`, `STD_123`, `MGT_12`, `MGT_123`, `LEG_123` in `src/conditions.js`), and the room-local stamps and messages do the same.
- **Dropdowns became lists** (M2, L3), because a dropdown option can't be made permanent. The game has no `<select>` any more.
- **Nothing about an option gives it away:**
  - **Same markers:** these rooms' lists have the class `choice-set--single`, and every input in them (one-way radios and the amendable alternative checkbox alike) is drawn with the same round marker (`appearance: none`). The shape doesn't reveal which option is the alternative.
  - **At least five options:** every single-answer room has five or six options.
  - **Mixed order:** the correct answer is never the last option.
  - **Tests:** `rejections.spec.js` checks all three rules.
- **Not covered:** the multi-checkbox puzzles (Room 4, L4) and the text rooms. See the roadmap.

## Build step

The CSS repeats the same room conditions in many rules: room gates, progress bars, alternative endings, the final disposition and the clock. To keep them consistent, each condition is written once in `src/conditions.js` and referred to by name in `src/index.html`. `scripts/build.js` expands the names and writes the playable `index.html`, which is committed so GitHub Pages can serve it.

```css
/* src/index.html */
form{{STD_12}} .room--emergency { display: block; }
body{{STD_ANY_ENDING}}{{MGT_ANY_ENDING}} .finale { display: block; }
```

- **Commands:** `npm run build` writes `index.html`; `npm run check` fails if it's out of date. The check runs in CI, and `tests/build.spec.js` checks the same thing.
- **Naming:** `STD_`/`MGT_`/`LEG_`/`INT_` for the track, and the digits for the solved rooms (`STD_123` = Rooms 1–3 solved). `STD_DONE`/`MGT_DONE` is the normal ending. `STD_ALT`/`MGT_ALT` is any alternative ending. `STD_ANY_ENDING`/`MGT_ANY_ENDING` is any ending at all. Each alternative also has its own name (`STD_PERPETUAL`, `MGT_NEVERHAPPENED` …).
- **Conditions can use other conditions,** so cumulative ones are built from shorter ones (`STD_123` = `STD_12` + Room 3).
- **The build refuses** unknown names, circular definitions, unused definitions, and leftover `{{`/`}}` in the output. Comments in `src/index.html` therefore can't contain double braces.
- **Short room-local conditions stay inline** (for example `.room--budget:has(#q5:checked)`), where a name would add nothing.
- **Adding a room or ending:** define its condition in `src/conditions.js`, use the name in the gates and rails, add it to the relevant `…_ANY_ENDING`/`…_ALT` lists, and add it to `ENDINGS` in `tests/helpers.js`.
- The generated file starts with a comment saying it's generated.
- **Line endings:** `.gitattributes` (`* text=auto eol=lf`) makes Git check files out with LF on every platform. Without it, Git on Windows converts to CRLF, and the build failed with "src/index.html must start with <!doctype html>". The build script also converts CRLF to LF itself, and `--check` compares with line endings ignored, so an old Windows checkout still builds. The output always uses LF.

## Accessibility

- **Announcements:** each room's feedback messages and stamps sit together in one `<div class="room-status" role="status">`, a polite live region. Screen readers therefore announce the result of an answer, whether wrong-answer message, completion, alternative disposition or stamp, when it appears.
- **Proceed links:** every completion message ends with a "Proceed to the next section ↓" link to the next room. Alternative answers link to their ending ("Proceed to your disposition"), and the last room links to the track's ending. Rooms have ids for this (`#room-1` … `#room-5`, `#room-m1` … `#room-m5`, `#room-l1` … `#room-l5`, `#room-i1` … `#room-i5`, `#room-h1` … `#room-h5`). Keyboard and screen-reader users can jump straight to newly revealed content.
- **Sibling selectors:** because feedback now sits inside the status region, feedback rules test the room with `:has()` (`.room--identity:has(.identity-input:valid) .feedback--good`) instead of using `~` from the input.
- **Hidden text:** decorative or visual-only text has a screen-reader equivalent. The progress dots are `aria-hidden` (the "n / 5" count carries the information), the clock has a visually hidden "Time in system" label, and redacted case-file entries read as "Not yet filed" instead of a row of block characters. `.visually-hidden` hides text visually while keeping it readable.
- **Labels:** `aria-label` only goes on elements with a role (landmarks, groups, radio groups, inputs). The Room 4 checkboxes are a `role="group"`.
- **Withdrawn screen:** it's a `<main>` with an `<h1>`, because it is the whole page once everything else is hidden.
- **Red alert flash:** two brightness peaks within 1.6 s, so at most two flashes in any second. That's within WCAG 2.3.1 (no more than three flashes per second). With reduced motion it is effectively off. A test checks the keyframes stay within the limit.
- **Opened violations:** their heading turns red. Inside a track (on paper) that is a darker red, `#a3261d`; the bright `--red` is only for the dark masthead, where it has enough contrast.
- **Deliberate exception:** the hidden violations are designed to be easy to overlook visually, but they're ordinary `<details>` elements, so keyboard and screen-reader users can reach them like anything else.
- **Automated checks:** `tests/accessibility.spec.js` runs axe (`@axe-core/playwright`) on the opening screen, mid-game (including an opened violation in a room and the HR personnel file), a normal and an alternative ending with the case file, the final disposition, and the withdrawn screen, in all three browsers. It runs with reduced motion, so text isn't measured mid-fade.
- **Not yet done:** testing with real screen readers (VoiceOver, NVDA). See the roadmap.

## Testing

An automated Playwright test suite in `tests/` plays the game in real browsers. GitHub Actions (`.github/workflows/tests.yml`) runs it in Chromium, Firefox and WebKit (Safari's engine) on every pull request and every push to `main`. A failing run uploads an HTML report as an artifact. The jobs run inside Playwright's Docker image (`mcr.microsoft.com/playwright:v<version>-noble`), which has all three browsers and their system packages preinstalled; installing WebKit's packages on a plain runner used to take up to 17 minutes. The image tag must match the pinned `@playwright/test` version in `package.json`, and a test in `build.spec.js` fails if they differ, so updating Playwright means updating both. Each job may take up to 30 minutes. WebKit tests get 60 seconds each instead of the default 30 (`timeout` on the `webkit` project in `playwright.config.js`): Playwright's WebKit build is much slower on Windows, and with many parallel workers the longest tests timed out there (issue #45). Long tests also call `test.slow()`, which triples whatever the limit is. The seven longest, which play several whole tracks in one page, are tagged `@long`, and WebKit **on Windows** skips them (`grepInvert` on the `webkit` project): with many parallel workers they stalled there for minutes, yet passed when run alone (1.9 minutes). Everywhere else, including CI's WebKit, they run. Safari doesn't exist for Windows, so no player is affected.

**Rule: always expand the tests.** Every new feature, room, ending, rule or bug fix gets tests, and existing tests are updated when behaviour changes on purpose. A bug fix should come with a test that would have caught it. A pull request that changes the game without touching `tests/` needs a reason.

What the suite covers:

| File | Covers |
|---|---|
| `accessibility.spec.js` | axe scans of key states (including a claimed commendation, the restore panel and the objectives), status regions in every room, proceed links and their targets, readable text for the clock and case file, the red-flash limit. |
| `build.spec.js` | `index.html` is up to date with `src/`, plus the build script's expansion and error handling, the same output from a CRLF (Windows) checkout, and `.gitattributes` forcing LF, and the CI image matching the Playwright version, WebKit's longer time limit, and the `@long` tags. |
| `static.spec.js` | Ground rules checked in the source: no JavaScript, no network loads, no `:has()` inside `:has()`, no `min`/`max`/`step` or number/date inputs, autocorrect off on text answers, the control number, outside links only to the repository, unique one-way radios (hints, filing, commendation claims, cancel), link-preview tags with a 1200 x 630 `preview.png`, and the README's screenshots existing. |
| `standard.spec.js` | Standard route, every wrong answer, letter case, un-solving, red alert. |
| `management.spec.js` | Management route, every wrong answer, M4 date formats, arrow keys, un-solving. |
| `dispositions.spec.js` | All fourteen endings (rail, scorecard), alternative answers, amending, the case file. |
| `layout.spec.js` | At iPhone width (390 px): nothing is wider than the screen on the opening screen or on any track and its ending; the restore panel and the objectives; the case file follows an ending without a large gap; the loading percentage reaches 99. |
| `replies.spec.js` | Every wrong option in a single-choice room has its own reply, and they add up; every forbidden box in a checkbox room has its own reply while ticked. |
| `rejections.spec.js` | Rejected submissions in Rooms 2–3 and M2–M3: permanent, counted, messages hide once solved; each alternative is free and can be taken back either way; Exemplary lost; hidden tracks not counted. |
| `hr.spec.js` | HR route, the personnel file matching the Standard answers, the Handbook (rooms don't quote it), H1 with amendment 1.3a, H3's emergency-only answer, H5's return code, the alternative ending, ratings. (Its rejected submissions are in `rejections.spec.js`.) |
| `intern.spec.js` | Intern route, orientation notes, wrong answers, the alternative ending, ratings. (Its rejected submissions are in `rejections.spec.js`.) |
| `legal.spec.js` | Legal route, the Agreement, every naive and wrong answer, accepted spellings, un-solving, rejected submissions (permanent, counted, cost Exemplary; "No law" stays free), the clock on a legal ending. |
| `scoring.spec.js` | Hints (click and keyboard), violations, ratings per track, hidden-track counting. |
| `commendations.spec.js` | The commendation stamp and claim on a flawless track; a hint, rejection or violation rules it out; claims are permanent, per track, counted once per track, listed in card order, and all five complete the set. |
| `objectives.spec.js` | Departmental objectives: none met at the start; confessing all eleven violations (and not just one) with its reference; the final disposition and its reference; filing and commendation objectives through the case file; objective references tick without unlocking anything; all four met. |
| `par.spec.js` | Regulation times: only the selected track's timer runs and endings pause it; each track's verdict when finished just under and at its regulation time; other tracks' time doesn't count; every ending has the rows; the objective needs all three main tracks within time; `PAR` restores the objective only; reduced motion. |
| `references.spec.js` | Case references: unique, shown on stamps and in the case file; accepted spellings and wrong ones; "Not recognised" only after leaving a field; restoring one, all of them, and a filed-and-restored ending counting once; objective references don't open the case file; restoring finishes nothing. |
| `finale.spec.js` | Final disposition for all 12 ending combinations, the both-alternatives line, un-solving, Cancel. |
| `clock.spec.js` | Clock runs, freezes, resumes on amend and track switch, `MM:SS`, reduced motion. |
| `tracks.spec.js` | Track switching, kept answers, red-alert replay, control number. |

Tests that play through many endings call `test.slow()` (triple timeout), because WebKit on GitHub's runners is noticeably slower than the other browsers.

`tests/helpers.js` has shared helpers. `ENDINGS` lists every ending with the steps to reach it, so a new ending added there is automatically covered by the ending, finale and case-file tests.

Counter values live in `::before` content, which browsers don't expose as numbers. Tests therefore count the elements whose computed `counter-increment` uses the counter (`countIncrements`). The clock is read from the `--clock-m`/`--clock-s` custom properties and its animations' `playState`. A play-state change takes effect asynchronously, so wait for `clockSettled` (every clock animation's `ready` promise) before reading a frozen value. Otherwise the clock can tick once more on a fast machine.

Running locally: `npm install`, `npx playwright install`, then `npm test` (all three browsers) or `npm run test:chromium`. To use an already-installed Chromium, set `CHROMIUM_PATH` to its executable. On macOS, `playwright.config.js` starts Firefox with `CFFIXED_USER_HOME` pointing at an empty temporary folder. macOS 27 protects `~/Library/Application Support/Firefox`, which Playwright's Firefox still reads, and without the workaround every Firefox test fails with "Could not find profile folder" (microsoft/playwright#42768).

## Favicon

An inline SVG data URI in `<link rel="icon">`, so the game stays a single file: a cream checkbox on the dark ink background with a red-and-amber flame burning out of it. The palette is the game's own (`--ink`, `--paper`, `--red`, `--amber`). `<meta name="theme-color">` tints the browser UI to match.
- **Fieldsets need `min-inline-size: 0`.** Browsers give a `<fieldset>` a minimum width equal to its content, and Safari enforces it inside grid layouts. The three track cards (a `fieldset.tracks` grid) therefore stayed side by side and stretched the whole page to 714 px on a 390 px iPhone. All fieldsets now allow shrinking, and the track grid uses `minmax(min(14rem, 100%), 1fr)`. `tests/layout.spec.js` checks phone width in all three browsers. Chromium never showed the bug; WebKit did.
- **Space at the end of the page** belongs on `body` (`padding-bottom`), not on the track `<main>`s. Otherwise it ends up between the last ending and the case file.
- **The loading percentage is fixed text ("… 99%")**; only the bar animates. WebKit never applied an animated `@property` counter there, not on the pseudo-element, not on its parent and not on `<body>`, and iPhone Safari showed a stuck "0%". The clock still uses an animated counter on `<body>`, which does work in Safari.
- **Stamp animations stay on screen:** the "Disposition filed" stamp scales in from 115%, not more, so it never pokes past a phone screen while it animates.
