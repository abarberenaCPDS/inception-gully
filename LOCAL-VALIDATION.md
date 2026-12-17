# Gully Storm on the Mac

## Play locally

Double-click [Gully Storm.html](Gully%20Storm.html) for practice with three bots. For a four-seat rehearsal, run `npm start` from the project folder. Use [the root page](http://127.0.0.1:3000/) for practice, or open the private host URL printed at startup for multiplayer. Open the local test invite in three additional tabs on this Mac. Choose distinct heroes, have all three guests select **Ready up**, then select **Start match** as host.

Stop a Terminal session with Control-C. Restart after source changes because the server loads files into memory at launch. Each restart creates new room links. Keep both links out of Git.

## Target selection · v1.2.0

Verified on December 16, 2026 with Chromium 151 and Node.js 26.13.1. Two offline builds produced SHA-256 `e3ae17e11a5499225e5bfcee876b3edc8af7bc356f0c7f479d5315db487a2794`.

- `npm test` passed all 15 checks. The previous build failed the new tests for tracking a runner, bypassing a closer rival and canceling a shot after a ring-out. All eight powers now remember the selected seat. Flick banks first, the fan converges and the kite curves toward its mark. Shots expire on shield contact or target elimination.
- [Practice capture](docs/previews/targeting.mp4) at 1280 × 800 and 20 fps. With the default lineup, Z selects Patang at 0.45 seconds and X fires at 0.90. Z selects Dhol at 2.35 and X fires at 2.70. Both marked portraits lose ground. Network-disabled practice passed with eight heroes, both match rules, rematch, pause and resume. Emulated portrait and landscape touch passed for selection, movement, attack and dash.
- In a four-client room, the host selected Patang with Z, tapped X and immediately switched to Dhol. Only Patang lost a strip. Holding X rang Dhol out and the mark returned to Patang, including after Dhol respawned. Space and T no longer issued game actions. All four sessions agreed on the 19–19 timed draw and Chamak’s last-standing win. Room rotation, readiness, departure and rejoining passed.
- `node scrimmage.js` completed 128 scripted games. Guided shots shortened median last-standing games from 26.3 to 8.1 seconds in pairs and from 21.7 to 7.7 seconds in individual play. Hit thresholds, attack cooldowns and respawn timing stayed the same. Human play, physical phones and cross-continent networking remain untested.

## Monsoon Heights · v1.1.0

Verified locally December 16, 2026 with Node.js 26.13.1 and Chromium 151.0.7922.34. The server listened only on `127.0.0.1`. No tunnel or deployment was used. The game still has one runtime dependency, `ws`.

- `npm test` passed 10 of 10 checks for both formations, rim and sector constraints, dashes, knockback, bots, respawns, prediction, projection, targeting, all eight attacks, carrom reflection, echoes and scoring.
- `node scrimmage.js` finished 128 of 128 matches. The 32 timed games in each formation produced 7 draws in pairs and 13 in individual play. Median last-standing durations were 26.3 and 21.7 seconds respectively. These scripted bot results leave human balance open.
- `npm run build` regenerated the offline file twice with SHA-256 `5e9d03b1a6d085bc4c19bebc974ceebee5a881e31eca8ffcf2ccb82c643fe7ba`. The server returned the same code and art as the working directory. The [v1.0 study](studies/court-readability/README.md) still rebuilds byte for byte.
- With network access disabled in the browser, practice let the player change all four seats and prevented duplicate heroes. All eight heroes could attack and dash. Individual last standing, timed 2v2, pause, resume, rematch and the return to the lineup worked.
- Four independent browser sessions verified host-only settings, seat ownership, distinct picks, partner rotation, three guest ready checks, movement, firing and Echo Dash. Timed 2v2 ended 20–18 for Blaze with ring-outs and returns. After the host returned to the lobby, Chamak won individual last standing in 10 seconds. All four final snapshots matched in both games. Leaving in a third match reopened the seat. Rejoining required fresh readiness. A second run combining two desktop sessions and two emulated phones in portrait and landscape reproduced the outcomes and the rejoin behavior.
- Tested 1440 × 900, 768 × 1024, 574 × 906, 390 × 844, 844 × 390, 360 × 690 and 320 × 568. Phone emulation included simultaneous stick movement, attack and dash, plus pinning and clearing by tapping a rival. Physical phones, Safari and US–India networking remain unverified.

[Lineup](docs/previews/lineup.jpg) · [Hero picker](docs/previews/picker.jpg) · [Arena](docs/previews/arena.jpg) · [Individual landscape](docs/previews/landscape.jpg) · [Live ring-out](docs/previews/ring-out.jpg)

## Checks on the original build

Checked on December 14, 2026 with the supplied v1.0.0 source, Apple silicon, macOS 27.2.1, Node.js 26.13.1, npm 11.20.0 and the bundled `ws` 8.23.2. No packages were installed. The local server only listens on `127.0.0.1`.

- `npm test` passed 6 of 6 tests. `node scrimmage.js` finished 128 of 128 scripted bot matches across both formations and win conditions. Timed individual play had 15 draws in 32 games, compared with 2 in 32 for pairs.
- `npm run build` reproduced the supplied HTML byte for byte. Its SHA-256 is `4657fd9e5eb096781855b012db742f40d26c5681be2672e1b705faa54091df87`.
- In offline Chromium, Metro played Individual / Last standing against three bots. Movement, attack, Echo Dash, pause, resume, the result screen, rematch and exit worked with only the local HTML file loaded.
- Four isolated Chromium sessions joined the same server. The test selected Chamak, Baarish, Dhol and Patang, rotated all three pairings, then moved, dashed and held Space in all four seats. All clients received identical final game states for both rounds. Blaze won timed 2v2 by 20–18 with ring-outs and respawns. Patang won individual last standing. A guest disconnect during a third round returned everyone to the lobby. Rejoining with the same invite worked and required fresh readiness.
- Touch emulation at 844 × 390 and 390 × 844 verified the stick, Dash, Attack and Exit. Physical phones, Safari gameplay and the US–India connection remain untested. No tunnel was started.

The v1.0.0 last-standing timer had a display mismatch, corrected in v1.1.0. The court used to show 0:09 for a finish reported as 10 seconds. Both now round down. All four clients agreed on the winner.
