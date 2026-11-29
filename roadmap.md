# Form Hell — Roadmap

Plans and ideas for future development. Nothing here is committed to or built yet.

- **This file** holds what *could* be done.
- **[build-plan.md](build-plan.md)** describes what the game *does*. When an idea is built, document it there and remove it here.

## Ground rules for any new idea

These come from the build plan and still apply:

- One self-contained `index.html`, playable offline.
- No JavaScript, libraries, network requests or saved data.
- Every answer is fairly clued in visible material.
- Never give a single answer as a `min`/`max`/`step` limit. Use text inputs with a `pattern`.
- Never nest `:has()` inside `:has()`.

Tooling outside `index.html` (tests, scripts, CI) may use anything.

## 1. Quality and maintenance

These are the most useful next steps. They protect what already works.

### Automated tests
Every change so far has been checked with throwaway Playwright scripts. Keep them in the repo instead:

- A `tests/` folder with a script that plays every path: both tracks, all four endings, the final disposition, Cancel, every wrong answer, un-solving a room, the scorecard counts and ratings, and print.
- A GitHub Actions workflow that runs it on every pull request, in Chromium, Firefox and WebKit.

This also covers most of the manual browser checks below.

### Real-device checks
Never done systematically:

- Safari on iPhone and macOS, and Firefox on desktop and Android.
- Phone keyboards with long answers (`3-Q5-1996-REPLACEMENT`, `non-binding`).
- Printing all four endings.
- The reduced-motion setting.
- Keyboard-only play.

### Keep the CSS conditions manageable
Each solution condition (S1–S5, S2x, S3x, S4x, M1–M5, M2x, M3x) is written out in full wherever it's used. The longest selectors repeat ten or more `:has()` clauses, and the final disposition repeats them all. Options:

- A small build script that expands named conditions from a template into the shipped `index.html`. The output stays a single file; only the source changes.
- At minimum, a check (part of the tests) that every gate, rail and finale selector uses the same condition text as the condition table in the CSS comments.

### Accessibility pass
- Newly revealed rooms aren't announced to screen readers. Try `role="status"` or `aria-live` on completion messages, and test with VoiceOver and NVDA.
- Add a visible "Continue to the next room" anchor after each completion, so keyboard and screen-reader users can jump straight to the new room.
- Check that the red-alert flash stays under photosensitivity limits. It currently peaks twice in 1.6 s.

## 2. New content

### Third track
Possible themes, each with five rooms and its own alternative dispositions, violations and hints:

- **Intern track (tutorial):** easier, with heavy hints, aimed at first-time players. The punchline is that interns are not headcount.
- **Legal track:** contracts, clauses, indemnities. Answers come from reading fine print literally.
- **HR track:** processing *other* applicants, with the player's own earlier answers coming back as someone else's file.

The final disposition would then need all three tracks, or a separate ending for each combination.

### More hidden content
- Easter-egg answers with their own feedback. For example, typing `CANCEL` in Room 1 could get "Cancellation is not a name. Yet." (a second `pattern`-matched input state).
- A fourth hidden violation per track, or one that only appears after another has been confessed.
- Extend the case file with achievements beyond endings: every violation confessed, finishing with no assistance, both tracks under par time. Like the case file, it would only last for the current visit.

### Personalized certificate
Fold the scorecard rating and the player's answers into the printable ending, so the printout differs between runs.

### Swedish edition
*Formulärhelvetet*: a translated `sv/index.html` with its own patterns, since answers are language-specific. The masthead could link between the two.

## 3. Replayability

The case file, the alternative dispositions and the processing-time clock are built (see the build plan). A third track (above) would also add replay value. Further ideas:

### Par times
Reward fast runs on top of the clock: "Processed within regulation time" on the scorecard when a track is finished under, say, 5 minutes. CSS can't compare numbers in a selector, but container style queries can test a custom property's value. `@container style(--clock-m: 0)` through `style(--clock-m: 4)` would cover "under 5 minutes" with equality checks only. Browser support for style queries on custom properties needs checking first (Firefox especially). The clock's `--clock-m`/`--clock-s` properties already inherit, so any element can be the query container.

### Form revisions
"Form 0-0, Rev. A / B / C": each revision swaps the clue documents and answers (a different birth date, headcount or quarter rule) while keeping the rooms and jokes, so solving one revision doesn't solve the others. Two ways to pick one without JavaScript:

- **CSS "slot machine":** stack the revision labels and cycle them with a fast `steps()` animation. Whichever label is on top when the player clicks Begin gets selected, so the pick is effectively random.
- **Daily form:** a scheduled GitHub Action republishes the site each day with that day's revision. The randomness happens at build time, and the game stays JS-free.

### Remembering endings across visits
The case file forgets everything on reload, because no data is saved. **Case reference numbers** would let players carry progress between visits without breaking that rule. It's the classic video-game password save, in bureaucratic form:

- Filing an ending shows a reference number on its stamp, e.g. `REF 0-0/PO-4471`, one fixed number per ending.
- The case file gets a "Restore from case references" area with seven short text fields. Each field's `pattern` accepts only its own ending's reference.
- A valid reference marks that ending as filed, exactly like pressing its File button. The redaction, the "n / 7" count and the "complete" message all count either one.
- Works across devices and browsers, and needs no storage. The player keeps the numbers ("Keep your case references. The Department will not.").

To build: each list item's condition becomes `body:is(:has(#file-x:checked), :has(#ref-x:valid))`. The references should be hard to guess but easy to type, and accepted in either letter case.

Rejected alternatives:
- **`:visited` links:** browsers limit `:visited` to colour changes, so it can't drive the count, and clearing history wipes it.
- **`localStorage`:** needs JavaScript.

### Departmental objectives
List challenge goals on the opening screen so players know what to replay for: finish with no assistance, confess every violation, file all seven dispositions, finish both tracks under par time. The scorecards and case file already detect most of these (par time needs the "Par times" idea above).

### New Game+ ("Reapply")
After Cancel, a "Reapply" link opens a second version where the form recognises the player ("Welcome back, UNASSIGNED") and twists old answers (Room 1 now wants `PREVIOUSLY UNASSIGNED`). It needs a second HTML file, which bends the one-file rule.

## 4. Sharing

- **Link previews:** add Open Graph and Twitter meta tags with a title and description. A preview image needs a separate PNG, a small exception to the single-file rule (the game itself doesn't need it).
- **Repo page:** add a screenshot or GIF of a room and an ending to the README.
- **Short URL or custom domain** for the GitHub Pages site, if wanted.

## Non-goals

These are deliberately out of scope because they break the ground rules:

- Saved progress or high scores. These need storage or a server.
- Analytics or tracking. These need network requests.
- Random or daily puzzles. CSS can't generate randomness. (Several fixed variants as separate pages would still be possible.)
