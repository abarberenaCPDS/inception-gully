# Gully Storm on the Mac

Checked on December 14, 2026 with the supplied v1.0.0 source, Apple silicon, macOS 27.2.1, Node.js 26.13.1, npm 11.20.0 and the bundled `ws` 8.23.2. No packages were installed. The local server only listens on `127.0.0.1`.

## Play locally

Double-click [Gully Storm.html](Gully%20Storm.html) for practice with three bots. For a four-seat rehearsal, run `npm start` from the project folder. Use [the root page](http://127.0.0.1:3000/) for practice, or open the private host URL printed at startup for multiplayer. Open the local test invite in three additional tabs on this Mac. Choose distinct heroes, have all three guests select **Ready up**, then select **Start match** as host.

Stop a Terminal session with Control-C. Restart after source changes because the server loads files into memory at launch. Each restart creates new room links. Keep both links out of Git.

## Checks on the original build

- `npm test` passed 6 of 6 tests. `node scrimmage.js` finished 128 of 128 scripted bot matches across both formations and win conditions. Timed individual play had 15 draws in 32 games, compared with 2 in 32 for pairs.
- `npm run build` reproduced the supplied HTML byte for byte. Its SHA-256 is `4657fd9e5eb096781855b012db742f40d26c5681be2672e1b705faa54091df87`.
- In offline Chromium, Metro played Individual / Last standing against three bots. Movement, attack, Echo Dash, pause, resume, the result screen, rematch and exit worked with only the local HTML file loaded.
- Four isolated Chromium sessions joined the same server. The test selected Chamak, Baarish, Dhol and Patang, rotated all three pairings, then moved, dashed and held Space in all four seats. All clients received identical final game states for both rounds. Blaze won timed 2v2 by 20–18 with ring-outs and respawns. Patang won individual last standing. A guest disconnect during a third round returned everyone to the lobby. Rejoining with the same invite worked and required fresh readiness.
- Touch emulation at 844 × 390 and 390 × 844 verified the stick, Dash, Attack and Exit. Physical phones, Safari gameplay and the US–India connection remain untested. No tunnel was started.

One display detail to review later is the last-standing timer. The court rounds elapsed time down and the result rounds it up, so the same finish showed 0:09 and 10 seconds. All four clients agreed on the winner.
