# Repository Guidelines

## Project Structure

Offline practice and `room/engine.js` share the 60 Hz simulation in `public/game.js` and geometry in `public/arena.js`. Keep gameplay rules in those shared modules.

In `public/`, `client.js` handles input, menus, and networking. `art.js` renders the court on canvas. The HTML, CSS, fonts, and WebP images live alongside them. Font licenses are in `assets/`. See `docs/` for design references and previews, and `studies/` for court experiments.

## Build, Test, and Development Commands

Run these commands from the repository root with Node.js 24.

- `npm ci --ignore-scripts --no-audit --no-fund` installs locked dependencies.
- `npm start` serves practice at `http://127.0.0.1:3000/` and prints private multiplayer links. Restart after edits because the server caches files at startup. Keep room links out of Git.
- `npm test` runs simulation, arcade and room tests.
- `npm run host` uses the owner’s GitHub CLI login to generate a private link. Follow [PLAYTEST.md](PLAYTEST.md).
- `node scrimmage.js` runs 128 bot matches across both formations and win conditions.
- `npm run build` regenerates the tracked `Gully Storm.html` after changes to browser sources or SemVer.

## Coding Style and Naming

Use JavaScript ES modules, single quotes, and camelCase names such as `cycleTarget`. Match local indentation, generally two spaces in simulation code. Omit trailing semicolons. No formatter or linter is configured.

Keep imports on one line and start exports at column one. The offline bundler strips these declarations and concatenates modules into one scope. Avoid duplicate top-level names and update `bundle.js` when adding browser modules.

## Testing Guidelines

Add regression cases to `checks.js`, `arcade.test.js` or `room/engine.test.js` using `node:test` and `node:assert/strict`. Name tests after observable behavior, such as `brace halves an impact`. Advance the simulation with fixed inputs. No coverage threshold is configured.

Run `npm run test:practice` offline and `npm run test:room -- --jitter --full` for four browsers. See [local validation](LOCAL-VALIDATION.md). Keep completed feedback and QR images private.

## Commits and Pull Requests

Use imperative Conventional Commits such as `docs: add playtest guide`. Describe the player-visible change, link relevant issues, and report checks run. Include screenshots or clips for visual changes and distinguish emulated touch from physical phone testing.

## Releases

Keep SemVer synchronized in both package files and rebuild the offline HTML. Pushing to `main` runs CI. Publishing a stable release deploys Azure. Hold v2.0.0 until the real US–India team playtest.
