# Form Hell

> There is no cancel button.

**Form Hell** is a short, one-page escape game built with HTML and CSS only. You are trapped inside a corporate exit form. Read the policies, answer its increasingly unreasonable questions, and prove that you are eligible to leave.

No JavaScript, external assets, libraries, network requests, or saved data are used.

Found a bug, a typo or a loophole? [File a complaint](https://github.com/AreaNeofob/FormHell/issues/new): the game's footer links here too.

<p>
  <img src="docs/screenshot-room.png" alt="Room 1, Identity Verification: a wrong name is rejected with “No living identity found in our records.”" width="49%">
  <img src="docs/screenshot-ending.png" alt="The Intern track's ending, Orientation complete, with a commendation and the performance review" width="49%">
</p>

## Play

**[Play Form Hell online](https://areaneofob.github.io/FormHell/)**, or download [index.html](index.html) and open it in a current browser. The game works offline.

Modern versions of Chrome, Edge, Firefox, and Safari are supported. The game relies on the CSS `:has()` selector to reveal each completed stage.

## How it works

The game unfolds down a single page. Each cleared room reveals the next one. Choose a track on the opening screen:

- **Intern track:** new here? Start with this one. An easy tutorial whose orientation notes explain how Form Hell works.
- **Standard escape:** Identity Verification, Temporal Compliance, Emergency Contact, Consent to Be Processed and the Exit Interview.
- **Management track:** a harder route with headcount planning, budget allocation, delegation, a backdated termination and sign-off.
- **Legal track:** read the contract first, including its Schedules and their amendments. Definitions, a signature, governing law, a survival clause and execution, all decided by the fine print.
- **HR track:** process someone else's exit request by the Handbook, amendments and all. Best after the Standard escape: the applicant's file looks familiar.

Each track has its own endings, hints and hidden violations.

Look closely at the expandable policy notes. They contain everything needed to solve the puzzles.

There is more on the page than the main route:

- **Assistance** is available in some rooms. It is logged.
- **Three policy violations** per track are hidden in places a careful applicant would not look.
- **Wrong answers talk back:** every wrong option in a choice room gets its own reply.
- **Alternative dispositions:** nine answers across the five tracks are wrong in exactly the right way, and each leads to its own ending. Amend your answers to find the others.
- **A case file** collects every ending you file during your visit: fourteen in total, redacted until found.
- **Commendations:** finish a track with no assistance, no violations and no rejected submissions, and you can claim a commendation for your case file.
- **Departmental objectives** on the opening screen list five optional goals to replay for.
- **Case references** on every filed ending, commendation and met objective restore your progress on a later visit. Nothing is saved: you keep the numbers.

In choice rooms, submissions are final: a wrong answer is stamped REJECTED and stays on file. Answers that lead to alternative endings can always be taken back.

Every ending shows a performance review with your assistance requests, confessed violations, time in system and a rating. The clock runs from the moment you open the form and stops whenever you reach an ending, so it's there for anyone who wants to speedrun. Each track also has a regulation time (3 to 8 minutes), and the scorecard says whether you made it.

Finish the Standard, Management and Legal tracks, and the form will finally have nothing left to ask you. (The Intern track is optional.)

## Implementation notes

- Native form validation (`required` and exact, case-insensitive `pattern`s) checks typed answers.
- Radio buttons, checkboxes and a `<select>` hold choice answers.
- Masthead radio buttons switch between the Intern, Standard, Management and Legal tracks.
- CSS `:valid`, `:checked` and `:has()` control the progression, feedback, endings and progress rail.
- `<details>` elements hold policy documents and hidden violations. Hints are radio buttons, so once requested they stay logged.
- CSS counters show "n / 5" progress, tally hints and violations for the scorecard, and count filed dispositions and commended tracks in the case file.
- Filing an ending is a lone radio button, so it stays filed for the rest of the visit.
- The clock is two registered `@property` integers animated on `<body>` and shown with counters. It pauses on endings with `animation-play-state`.
- The favicon is an inline SVG, so the game stays a single file.
- Room results are announced to screen readers through live regions, and each completion message has a "Proceed" link to the next room. Automated accessibility checks (axe) run with the tests.

## Files

```text
FormHell/
├── index.html      # The complete playable game (generated from src/ — don't edit by hand)
├── src/            # Game source: index.html with named CSS conditions, and conditions.js
├── scripts/        # build.js, which generates index.html
├── tests/          # Automated Playwright tests
├── .github/        # GitHub Actions workflow that runs the tests
├── package.json    # Build and test tooling (with playwright.config.js and package-lock.json)
├── CLAUDE.md       # Working rules for AI assistants
├── build-plan.md   # Design plan and implementation decisions
├── roadmap.md      # Plans and ideas for future development
└── README.md       # This file
```

## Development

The playable `index.html` is generated. Edit `src/index.html` (and `src/conditions.js`, where the room conditions are defined once), then run `npm run build` and commit both. `npm run check`, the tests and CI all fail if `index.html` is out of date. The generated file is intentionally self-contained: keep it free of JavaScript and external dependencies. If the game design changes, update `build-plan.md` alongside the implementation. Every change to the game also bumps the version number (see "Version number" in the build plan). Ideas that are not yet built go in `roadmap.md`.

### Tests

An automated Playwright suite in `tests/` plays every route, wrong answer and ending. It runs in Chromium, Firefox and WebKit on every pull request (see the Actions tab). New features and bug fixes should always come with new tests.

```sh
npm install
npx playwright install
npm run build            # regenerate index.html after editing src/
npm test                 # all three browsers
npm run test:chromium    # quicker, Chromium only
npm run screenshots      # regenerate preview.png and the README screenshots in docs/
```

**After pulling changes, run `npm install` again whenever `package.json` or `package-lock.json` changed.** `git pull` updates the list of tools but doesn't download them, so a newly added test tool is missing until you do. The symptom is every test failing with `Error: Cannot find module '…'`.

On Windows, `.gitattributes` makes Git check files out with LF line endings. A clone made before it was added still has CRLF files; the build copes with that, but to convert the files, run `git rm -r --cached -q .` and then `git reset --hard` (this discards uncommitted changes).

On Windows, WebKit skips the seven longest tests (tagged `@long`): Playwright's WebKit build stalls on them there when many browsers run at once, though they pass alone. They still run in Chromium and Firefox on Windows, and in all three browsers on a Mac and in CI.

On macOS 27, Playwright's Firefox can't start by default ("Could not find profile folder"); the test config works around this automatically. If a browser still fails to start (every test for that browser fails at `browserType.launch`), reinstall it with `npx playwright install --force firefox` (or `chromium`/`webkit`). To skip it locally, run the others, e.g. `npx playwright test --project=chromium --project=webkit`. CI always runs all three.

The build script, tests and their tooling are separate from the game, which still has no dependencies.
