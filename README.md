# :cloud_with_lightning_and_rain: Gully Storm · Monsoon Heights

[![Latest release](https://img.shields.io/github/v/release/abarberenaCPDS/inception-gully?sort=semver&label=release)](https://github.com/abarberenaCPDS/inception-gully/releases/latest)
[![Arcade CI](https://github.com/abarberenaCPDS/inception-gully/actions/workflows/arcade.yml/badge.svg?branch=main)](https://github.com/abarberenaCPDS/inception-gully/actions/workflows/arcade.yml)
[![Desktop sync](https://github.com/abarberenaCPDS/inception-gully/actions/workflows/sync.yml/badge.svg?branch=main)](https://github.com/abarberenaCPDS/inception-gully/actions/workflows/sync.yml)
[![Node.js 24](https://img.shields.io/badge/Node.js-24-339933)](package.json)
[![SemVer 2.0.0](https://img.shields.io/badge/SemVer-2.0.0-blue)](https://semver.org/)

**[Play Gully Storm](https://play.abeisonai.dev/gully-storm/)** · [Abe’s Arcade](https://play.abeisonai.dev/) · [Release notes](https://github.com/abarberenaCPDS/inception-gully/releases/latest)

Four players compete in an elevated stone arena, in pairs or individually. Choose from eight heroes. Build up a rival’s strain, knock them over the rim and claim more of the court. Only powers cross the gold dividers.

## :clipboard: Run a team playtest

**[Team presentation](docs/My%20Journey%20to%20AZ-204%20-%20Team%20Session.pptx)** · [20-second gameplay recording](docs/previews/practice-v1.9.1.mp4)

Open **[PLAYTEST.md](PLAYTEST.md)** for hosting, QR invites, the 30-minute agenda, controls, the reconnect drill and a [feedback template](PLAYTEST.md#feedback-template). Record the version shown on each screen.

## :satellite: Check your connection

Compare matching Irvine and Chennai runs on local devices. Record virtual desktop sessions separately. See the [release plan](docs/ROADMAP.md).

Open the [connection check](https://play.abeisonai.dev/network/) on your playing device. Keep the page visible for the entire test. Copy one report before joining Teams and one with Teams audio active. Compare the highest player P95 and jitter across regions with complete results. Treat a disconnected or partial run as a reason to retest. Browser refresh rate is measured on the test page, outside a match.

## :headphones: Audition sound effects

[Open Sound Check](https://play.abeisonai.dev/sfx/) or open `sfx/index.html` locally. Compare Courtyard, Arcade and Neon with **A/B/C**. Star one take per cue, then use **My picks** to copy or download your shortlist. Picks stay in this browser and do not override the game mix.

Open **Sound** on the lineup to adjust volume, test the shield sound or mute all effects. **Meeting Mode** lowers playback to 30% of the chosen volume and filters out distant attacks. Your browser remembers these preferences.

## :video_game: Choose a mode

| Mode | Players | How to start |
| --- | --- | --- |
| Public practice | You and three bots | Open the game link above on a phone or computer. |
| Offline practice | You and three bots | Open [Gully Storm.html](Gully%20Storm.html) from your local copy. No installation required. |
| Private multiplayer | One host and one to three guests | The owner runs `npm run host` and shares the guest link or QR code. |

## Manage a room

The **v1.11.0-local.1** preview adds host controls. Use `npm start` for a local rehearsal in separate tabs or browser profiles on one computer. The hosted v1.10.0 release has the earlier controls. Check the version on the lineup screen.

Select **Manage room** in the lobby or **Room** during play. Opening the panel leaves the clock running.

| Goal | What to do |
| --- | --- |
| Keep hosting from another computer | Select **Switch device → Copy private link**. Open it privately on the other device within two minutes and select **Take my seat**. Leave the first tab connected until then. Your name, hero, team, score and host controls move together, even in a full or locked match. |
| Give a guest control | In the lobby, select **Make host** beside a connected guest and confirm. You leave, the guest becomes host and everyone checks teams and readies up again. Use this if the other computer already joined as a guest. |
| Remove a guest | Select **Remove** beside their name and confirm. During play a bot finishes the round. The old guest invite and QR expire. Share the replacement from the lobby with the people you want to invite. |
| Control admission | **Lock room** blocks new arrivals. Returning players can still recover their seats. **Replace invite** invalidates the guest link and QR without disconnecting anyone. |
| Rejoin | Use **Rejoin game** in the same tab within 60 seconds of disconnecting. Guests can also choose **Step away** during play. A bot covers the seat until you return. |
| Recover a guest who lost their tab | While they show as disconnected, choose **Rejoin link → Copy private link** beside their name. Send it only to that player. They select **Take my seat** within the remaining 60-second window. |

**Keep private links out of group chat.** Whoever opens one and claims the seat gets its privileges. Only one private link is valid at a time. It expires after use, cancellation or replacement. In the lobby, an open seat can be filled by another guest or assigned to a bot at the next start. The local loopback address works only on the computer running the server. Switching physical computers requires both to reach the same server running the preview.

See the [desktop and mobile controls](LOCAL-VALIDATION.md#room-management-preview).

## :busts_in_silhouette: Choose your lineup

Run **npm run host** with the owner’s GitHub CLI login. Open the private host link within ten minutes. Use **Copy team invite** or show the QR code to teammates. Anyone with that invitation can claim a seat. Close the room when finished. Rooms expire after 90 minutes and reset on deployment. Bots fill open seats. If you disconnect during play, return in the same tab within 60 seconds to reclaim your seat. Wins, losses, draws and knockouts last for your current session.

Enter a required nametag of up to 16 characters. Each human needs a distinct name. Select a portrait in practice. Your partner and opponents start with random heroes. **Shuffle bots** keeps your hero. Picking a bot’s hero swaps your two heroes. Use the team list to change any seat or open **Hero info** for the move, weakness and counter. In a room, choose your own hero and ready up. The host sets the formation and win condition.

![Eight-hero lineup with your team and opponents in v1.9.1](docs/previews/lineup-v1.9.1.png)

## :joystick: Controls

Find **YOU**. Move with WASD, the arrows or the left stick. The gold arrow, ring and portrait frame mark one opponent. You start with the nearest rival.

- **Z** cycles through active rivals. On touch, use **Target** or tap a rival.
- **X** fires at the marked rival. Hold X or **Attack** to repeat. Each shot follows its original target, even when another rival gets between you.
- Hold **C** or **Shield** to block. Repeated hits weaken the shield. Two seconds without a hit restore it. Raise it just before impact for a perfect block. Release to attack or dash.
- **Shift** or **Dash** dodges for 0.2 seconds, then reduces incoming strain and push by 75% for another 0.2 seconds. The echo can intercept one shot for you or a teammate for 0.8 seconds. Metro’s bolt pierces echoes.

[Watch 20 seconds of v1.9.1 practice](docs/previews/practice-v1.9.1.mp4). Follow the gold marker and watch how strain changes during the rally.

![Monsoon Heights arena during v1.9.1 practice](docs/previews/arena-v1.9.1.png)

## :trophy: Hold ground and win

In [controlled tests](LOCAL-VALIDATION.md#durability), heroes at their starting positions took about two more clean hits in v1.10.0. The percentage by each portrait shows strain. Higher strain makes the next hit push farther. There is no fixed knockout percentage. A single strong hit at the rim can send you out. Move back toward the divider between hits to give yourself room to land. Walking and dashing stop safely at the edge.

Each [ring-out](docs/previews/ring-out.jpg) moves the divider toward the defeated player, up to two steps from center. In 2v2 the whole team gains the tinted band. The bar under the score shows each side’s share of the court. In [individual play](docs/previews/landscape.jpg) only the lines separating the scorer and victim move. Knock a rival out to reclaim ground.

In **90 seconds** mode, the side with the most ring-outs wins. A player returns after two seconds with zero strain and a brief shield. **Last standing** eliminates a player for the rest of the match. A ring-out cancels incoming shots and the eliminated hero’s unfinished wind-ups. Shots they already launched keep flying. The mark switches to a remaining rival.

Ring-outs keep the clock running. At the [end of the round](LOCAL-VALIDATION.md#round-flow), the winning player or team returns everyone to the lobby when ready. The host handles draws and bot victories.

## :arrows_counterclockwise: Switch between Windows and Mac

GitHub `main` is the shared baseline. Open PowerShell in `D:\src\inception-gully` on ROG750 or Terminal in `/Users/abe/src/abeisonai-dev/Gully-Storm-Mac` on the Mac.

**Before starting**, save and close PowerPoint. Run `git status -sb` and confirm you are on `main`. Preserve any changes or conflicting untracked files before continuing. With a clean checkout, run these commands one at a time. Stop if either fails.

```sh
git pull --ff-only origin main
npm run sync:check
```

**Before switching computers**, review `git status -sb` and `git diff`. Rebuild and test any game changes. Stage only intended files, review `git diff --cached`, commit and push to `origin main`. Run `npm run sync:check` again and check [GitHub Actions](https://github.com/abarberenaCPDS/inception-gully/actions).

The check needs Git, Node.js 24 and network access. It reads GitHub's current `main` directly, checks the branch and working tree, verifies the deck, three media files and offline HTML byte-for-byte, checks package versions and rebuilds in memory. It never pulls, pushes or rewrites files. Ignored files and unsaved edits on another computer are outside its scope.

If commits differ, run `git fetch origin main` and `git log --left-right --oneline HEAD...origin/main`. Review local commits before integrating. A failed fast-forward needs review. Avoid force resets.

## :file_folder: Maintain presentation assets

Keep one team deck at `docs/My Journey to AZ-204 - Team Session.pptx`. Generate drafts, frames and alternate decks in a sibling folder outside the checkout. Archive superseded local copies there before syncing. PowerPoint lock files and the old `.az204-work/` directory are ignored.

Name captures `arena-vX.Y.Z.png`, `lineup-vX.Y.Z.png` and `practice-vX.Y.Z.mp4` under `docs/previews/`. When replacing a set, update the links here and `capture` in [the verifier](scripts/check-sync.js). Open the deck in PowerPoint, play slide 4 and review slides 5 and 6 and the speaker notes. Keep the [earlier recording](docs/previews/ground-play.mp4) and [historical screenshots](LOCAL-VALIDATION.md) for comparison.

## :computer: Run locally

Use Node.js 24 and npm. From the repository root on Windows or macOS, install dependencies, run the tests and rebuild the standalone game.

```sh
npm ci --ignore-scripts --no-audit --no-fund
npm test
npm run build
```

- `npm run arcade` previews the public practice site at [localhost:8080](http://127.0.0.1:8080/).
- `npm start` opens a private room on port 3000. Open the host URL printed in your terminal, then open the local invite in three other tabs. Keep both links private.
- `node scrimmage.js` runs 128 bot matches across both formations and win conditions.
- `npm run test:practice` exercises the offline game at four viewport sizes in installed Chrome. Set `BROWSER_CHANNEL=chromium` for Playwright Chromium. Captures go to `test-results/`.
- `npm run test:room -- --jitter` checks room access, simulated delay, touch input and reconnects. Append `--full` to compare the final scoreboard in all four browsers.
- `npm run test:management` checks private seat moves, guest recovery, removal, promotion and closure in separate local Chrome sessions.
- `npm run doctor` checks local tools and cloud sign-ins. Practice works without Azure or GitHub credentials.

Stop either server with Ctrl+C. Rebuild the bundle after browser edits and restart the server to pick up changes.

See [Windows and Mac validation](LOCAL-VALIDATION.md) for automated checks and [Start here](START%20HERE.md#host-the-four-person-session) for first-time setup.

## :gear: How it works

- [arena.js](public/arena.js) maps world coordinates to the screen and back. It constrains movement to a disk and each player's remaining territory. Flick's carrom disc reflects off the curved rim.
- [game.js](public/game.js) runs the same 60 Hz movement, bots, powers and scoring in offline practice and on the multiplayer server. Tune `attacks` for individual powers, `rules` for shield wear, dash, strain and knockback, and `groundStep` in arena.js for territory. [engine.js](room/engine.js) validates inputs and owns room and match state. Clients predict their own motion and blend remote walking and projectiles over one snapshot interval. The defense warning accounts for up to 280 ms of measured round-trip delay. Hit resolution and cooldowns stay on the server.
- [client.js](public/client.js) connects input, the lineup, room controls and the scoreboard. [art.js](public/art.js) caches stonework and animated character frames and draws the arena, powers and hit effects.
- [bundle.js](bundle.js) embeds the scripts, fonts and three WebP images in the offline HTML. The checked-in images are ready to use. To regenerate the art from the project root with an existing `@napi-rs/canvas` installation (tested with 0.1.100), run `node tools/art/valley.cjs` followed by `node tools/art/portraits.cjs`. Rebuild the HTML and restart the server after edits.

## :rocket: Releases and deployment

Use [Semantic Versioning](https://semver.org/) for the package and release tags. Use v1.10.0 for the team playtest. Keep [v2.0.0 on hold](docs/ROADMAP.md) until the real cross-country session.

1. Run `npm version patch --no-git-tag-version` with `patch`, `minor` or `major` as appropriate. Commit both package files and the rebuilt game if it changed.
2. Push to `main` and check [GitHub Actions](.github/workflows/arcade.yml). CI checks the bundle, tests, Terraform and Docker image.
3. Publish a stable GitHub release tagged `vMAJOR.MINOR.PATCH` matching the package version, such as `v1.10.0`. The workflow publishes the tested image, updates Azure Container Apps and verifies the live revision.

See [Deployment](docs/DEPLOYMENT.md) for Docker, Terraform state, Azure access and rollback.

## :art: Design references

See the [design brief](docs/Gully-Storm-Mac-Layout.md), [original rooftop](docs/Gully-Storm-Court.png) and [v1.0 court readability study](studies/court-readability/README.md) for the visual history. The four [reference screenshots](docs/references/) informed the composition. All playable art is original.
