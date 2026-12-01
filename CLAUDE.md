# Working on Form Hell

Read `build-plan.md` before changing the game. Its "Implementation refinements" are rules, not suggestions.

**Edit `src/index.html` (and `src/conditions.js`), never `index.html`.** `index.html` is generated: run `npm run build` after every change and commit both. `npm run check` and the tests fail if it's out of date.

For every change:

- **Tests:** every new feature, room, ending, rule or bug fix gets tests in `tests/`, and existing tests are updated when behaviour changes on purpose. Run `npm test` (or `npm run test:chromium`) before opening a pull request. A bug fix should come with a test that would have caught it.
- **Version number:** bump the last group of `Control No. DEA-0-0-NNNN` in `src/index.html` in every pull request that changes the game.
- **Screenshots:** after visual changes to the opening screen, Room 1 or the endings, run `npm run screenshots` to regenerate `preview.png` (link previews) and the README images in `docs/`.
- **Docs:** describe built behaviour in `build-plan.md`, keep `README.md` accurate, and move ideas out of `roadmap.md` when they're built.
- **Ground rules:** the generated `index.html` stays one self-contained file with no JavaScript, network requests or saved data. Tooling outside it (tests, CI) may use anything.
