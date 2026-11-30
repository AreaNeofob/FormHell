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

Tooling outside `index.html` (tests, scripts, CI) may use anything. Every idea that gets built also gets tests (see "Testing" in the build plan).

## 1. Quality and maintenance

These are the most useful next steps. They protect what already works.

### Real-device checks
The automated tests run Chromium, Firefox and WebKit headless on Linux. That covers the browser engines, but not real devices. Still to do by hand:

- Safari on iPhone and macOS, and Firefox on Android.
- Phone keyboards with long answers (`3-Q5-1996-REPLACEMENT`, `non-binding`).
- Screen readers: play all three tracks with VoiceOver (macOS/iOS) and NVDA (Windows), checking that results are announced and the "Proceed" links land on the new room. The accessibility pass (see the build plan) was only checked with automated tools.

## 2. New content

### More tracks
The Legal track was built (see the build plan). Two more themes from the original list, each with five rooms, its own alternative dispositions, violations, hints and endings:

- **Intern track (favourite):** an easier tutorial track with heavy hints, aimed at first-time players. It could be the recommended starting point on the opening screen, teaching how rooms, policies, hints, violations and alternative answers work before the harder tracks. The punchline is that interns are not headcount (see M1).
- **HR track:** processing *other* applicants, with the player's own earlier answers coming back as someone else's file. It works best for players who have finished the Standard track.

Open questions:
- **Final disposition:** should it still require every track? With an easy Intern track, requiring it costs little. With five tracks, "all tracks" may be too much, and "the three main tracks" or "any three" could work instead.
- **Opening screen:** the track cards need to stay readable with four or five options.
- **Adding a track:** follow the Legal track as the pattern. Conditions go in `src/conditions.js`, endings in `ENDINGS` in `tests/helpers.js`, and the case-file count, finale gate, clock pause and ratings each need the new track.

### More hidden content
- Easter-egg answers with their own feedback. For example, typing `CANCEL` in Room 1 could get "Cancellation is not a name. Yet." (a second `pattern`-matched input state).
- A fourth hidden violation per track, or one that only appears after another has been confessed.
- Extend the case file with achievements beyond endings: every violation confessed, finishing with no assistance, all tracks under par time. Like the case file, it would only last for the current visit.

### Making the Legal track harder still
The Legal track was reworked around cross-references and amendments (see the build plan). Further ideas, roughly in order:

- **Suggested next: the guessing penalty (below), starting with the Legal track.** Its choice rooms (L1, L3) are still the easiest to brute-force, and "submissions are final" fits a contract.
- **Answers behind violations:** put a needed fact in a footnote that is also a violation. Players then choose between reading it (and losing "Exemplary") and working it out another way.
- **A derived answer in L5:** instead of repeating earlier answers, ask for something computed from them, e.g. the exact clause reference that governs your exit ("15, as amended by C4").
- **Vaguer hints:** Legal hints could just point to a clause or Schedule ("See Schedule C") instead of nearly giving the answer.

### A penalty for guessing ("rejected submissions")
Today a choice room can be solved by clicking every option until one works, at no cost. A penalty would make guessing a decision. It also fits the theme: submissions are final.

- **How it could work without JavaScript:** wrong options in choice rooms become one-way, like hints. Choosing one stamps it `REJECTED`, it can't be unselected, and it stays on file even after the right answer is chosen. Technically the options would be checkboxes (or lone radios) styled as a choice list, and the room is solved when the correct option is checked, whatever else is.
- **Scoring:** the scorecard gets an "Incorrect submissions: n" row (CSS counters), and "Exemplary" requires zero. Possibly a new rating for many rejections ("Persistent applicant").
- **Constraints:**
  - Alternative-disposition answers (Immediately, Myself, Q0, Yourself, No law, ticking yourself in L4) are not wrong, so they must stay penalty-free and amendable. Otherwise exploring for endings gets punished.
  - Text rooms can't count attempts without JavaScript (every keystroke changes the value), so the penalty covers choice rooms only: Rooms 2–3, M2–M3, L1, L3.
  - Room 4 and L4 are multi-checkbox puzzles. There, a penalty would mean any forbidden box ticked is logged permanently, which needs separate design.
- **Open question:** a gentler alternative is to count wrong answers without making them permanent. But CSS can only see the current state, so a count that disappears when corrected wouldn't stop guessing.

## 3. Replayability

The case file, the alternative dispositions and the processing-time clock are built (see the build plan). Further ideas:

### Par times
Reward fast runs on top of the clock: "Processed within regulation time" on the scorecard when a track is finished under, say, 5 minutes. CSS can't compare numbers in a selector, but container style queries can test a custom property's value. `@container style(--clock-m: 0)` through `style(--clock-m: 4)` would cover "under 5 minutes" with equality checks only. Browser support for style queries on custom properties needs checking first (Firefox especially). The clock's `--clock-m`/`--clock-s` properties already inherit, so any element can be the query container.

### Form revisions
"Form 0-0, Rev. A / B / C": each revision swaps the clue documents and answers (a different birth date, headcount or quarter rule) while keeping the rooms and jokes, so solving one revision doesn't solve the others. Two ways to pick one without JavaScript:

- **CSS "slot machine":** stack the revision labels and cycle them with a fast `steps()` animation. Whichever label is on top when the player clicks Begin gets selected, so the pick is effectively random.
- **Daily form:** a scheduled GitHub Action republishes the site each day with that day's revision. The randomness happens at build time, and the game stays JS-free.

### Remembering endings across visits
The case file forgets everything on reload, because no data is saved. **Case reference numbers** would let players carry progress between visits without breaking that rule. It's the classic video-game password save, in bureaucratic form:

- Filing an ending shows a reference number on its stamp, e.g. `REF 0-0/PO-4471`, one fixed number per ending.
- The case file gets a "Restore from case references" area with ten short text fields. Each field's `pattern` accepts only its own ending's reference.
- A valid reference marks that ending as filed, exactly like pressing its File button. The redaction, the "n / 10" count and the "complete" message all count either one.
- Works across devices and browsers, and needs no storage. The player keeps the numbers ("Keep your case references. The Department will not.").

To build: each list item's condition becomes `body:is(:has(#file-x:checked), :has(#ref-x:valid))`. The references should be hard to guess but easy to type, and accepted in either letter case.

Rejected alternatives:
- **`:visited` links:** browsers limit `:visited` to colour changes, so it can't drive the count, and clearing history wipes it.
- **`localStorage`:** needs JavaScript.

### Departmental objectives
List challenge goals on the opening screen so players know what to replay for: finish with no assistance, confess every violation, file all ten dispositions, finish all three tracks under par time. The scorecards and case file already detect most of these (par time needs the "Par times" idea above).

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
