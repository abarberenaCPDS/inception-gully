# Repository Guidelines

## Project Structure

Offline practice and `room/engine.js` share the 60 Hz simulation in `public/game.js` and geometry in `public/arena.js`. Keep gameplay rules in those shared modules.

In `public/`, `client.js` handles input, menus and networking. `art.js` renders the court. Browser assets live alongside them. See `assets/` for font licenses, `docs/` for previews and `studies/` for court experiments.

## Switching Computers

Check `git status -sb`. Preserve local work and archive conflicting files outside the checkout. On clean `main`, run `git pull --ff-only origin main`. Run `npm run sync:check` after pulling and pushing to verify GitHub parity, media and offline output without writing files.

Keep one deck at `docs/My Journey to AZ-204 - Team Session.pptx`. Generate drafts outside Git. Version captures like `docs/previews/practice-v1.9.1.mp4`. Update README links and `capture` in `scripts/check-sync.js` together.

## Build, Test, and Development Commands

Use Node.js 24 at the repository root.

- `npm ci --ignore-scripts --no-audit --no-fund` installs locked dependencies.
- `npm start` serves `http://127.0.0.1:3000/`. Restart after edits to refresh cached files. Keep printed multiplayer links private.
- `npm test` runs simulation, arcade and room tests.
- `npm run host` uses the owner’s GitHub CLI login to generate a private link. Follow [PLAYTEST.md](PLAYTEST.md).
- `node scrimmage.js` runs 128 bot matches across both formations and win conditions.
- `npm run build` regenerates the tracked `Gully Storm.html` after changes to browser sources or SemVer.

## Coding Style and Naming

Use ES modules, single quotes, camelCase and no trailing semicolons. Match local indentation, generally two spaces. No formatter or linter is configured.

Keep imports on one line and exports at column one. The bundler combines scopes. Avoid duplicate top-level names and register browser modules in `bundle.js`.

## Testing Guidelines

Use `node:test` and `node:assert/strict` in `checks.js`, `arcade.test.js` or `room/engine.test.js`. Name tests after behavior, like `brace halves an impact`. Use fixed inputs. No coverage threshold applies.

Run `npm run test:practice` offline and `npm run test:room -- --jitter --full` for four browsers. See [local validation](LOCAL-VALIDATION.md). Keep completed feedback and QR images private.

## Commits and Pull Requests

Use imperative Conventional Commits like `docs: add playtest guide`. Describe player-visible changes, link issues and report checks. Include screenshots or clips for visual changes. Distinguish emulated touch from physical phones.

## Releases

Keep SemVer synchronized in both package files and rebuild the offline HTML. Pushing to `main` runs CI. Publishing a stable release deploys Azure. Hold v2.0.0 until the real US–India team playtest.
