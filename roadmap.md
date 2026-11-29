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
Each solution condition (S1–S5, S4x, M1–M5, M3x) is written out in full wherever it's used. The longest selectors repeat ten or more `:has()` clauses, and the final disposition repeats them all. Options:

- A small build script that expands named conditions from a template into the shipped `index.html`. The output stays a single file; only the source changes.
- At minimum, a check (part of the tests) that every gate, rail and finale selector uses the same condition text as the condition table in the CSS comments.

### Accessibility pass
- Newly revealed rooms aren't announced to screen readers. Try `role="status"` or `aria-live` on completion messages, and test with VoiceOver and NVDA.
- Add a visible "Continue to the next room" anchor after each completion, so keyboard and screen-reader users can jump straight to the new room.
- Check that the red-alert flash stays under photosensitivity limits. It currently peaks twice in 1.6 s.

## 2. New content

### Processing-time clock
A CSS-only timer on the scorecard, for example "Time in system: 12:41":

- Animate a registered `@property` integer from 0 upwards over a long duration, and display it with `counter()`.
- `body:has(<ending>) .clock { animation-play-state: paused; }` freezes it when an ending is reached.
- Gives speedrunners something to compete on, and fits the bureaucratic tone ("Your processing time has been noted").

### Third track
Possible themes, each with five rooms and its own secret ending, violations and hints:

- **Intern track (tutorial):** easier, with heavy hints, aimed at first-time players. The punchline is that interns are not headcount.
- **Legal track:** contracts, clauses, indemnities. Answers come from reading fine print literally.
- **HR track:** processing *other* applicants, with the player's own earlier answers coming back as someone else's file.

The final disposition would then need all three tracks, or a separate ending for each combination.

### More hidden content
- Easter-egg answers with their own feedback. For example, typing `CANCEL` in Room 1 could get "Cancellation is not a name. Yet." (a second `pattern`-matched input state).
- A fourth hidden violation per track, or one that only appears after another has been confessed.
- An "achievements" list in the final disposition: every violation, both secret endings, every hint avoided. It only lasts for the current visit, since no data is saved.

### Personalized certificate
Fold the scorecard rating and the player's answers into the printable ending, so the printout differs between runs.

### Swedish edition
*Formulärhelvetet*: a translated `sv/index.html` with its own patterns, since answers are language-specific. The masthead could link between the two.

## 3. Sharing

- **Link previews:** add Open Graph and Twitter meta tags with a title and description. A preview image needs a separate PNG, a small exception to the single-file rule (the game itself doesn't need it).
- **Repo page:** add a screenshot or GIF of a room and an ending to the README.
- **Short URL or custom domain** for the GitHub Pages site, if wanted.

## Non-goals

These are deliberately out of scope because they break the ground rules:

- Saved progress or high scores. These need storage or a server.
- Analytics or tracking. These need network requests.
- Sound effects on state changes. CSS can't play audio.
- Random or daily puzzles. CSS can't generate randomness. (Several fixed variants as separate pages would still be possible.)
