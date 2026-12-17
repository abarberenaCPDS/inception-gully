# Gully Storm court study

Can you track Yorker and see Dhol’s orange wave in time to dash?

Open [Court Study.html](Court%20Study.html) directly. Try the three court buttons, **Compare all**, or keys 1–3. Select **Contact** and switch between **Echo Dash** and **Hold still** to see the change in territory and strip markers. Arrow keys step one simulation frame. Reduced-motion preferences start the replay paused.

| View | What to watch for |
| --- | --- |
| Baseline | The original renderer draws an aim line, names, shot trails and the full roof. Watch where the nameplate crosses the echo. |
| A · Quiet rooftop | The kite, skyline and team colors stay. The player marker sits to one side and a pair of arcs marks the target. Can you identify your teammate without the nameplate? |
| B · Night court | A dark floor and a shield replace the scenery and ghost sprite. The aiming indicator is absent. Can you still predict where your return shot will go? |

## How the scene was made

This is a scripted 2v2 visual study of v1.0.0. The four original athletes are Yorker, Baarish, Dhol and Patang. [The input script](source/rally.js) drives the shared game logic for 300 ticks at 60 Hz. The v1.0.0 [simulation and Canvas renderer](source/baseline/) are frozen at `5dda807` so the rally still plays on the original rooftop as the live game changes. Both sketches reuse the same player sprites, positions, clocks and hits. The artwork is drawn separately in [concepts.js](source/concepts.js). No game files import the study.

The only input difference is Shift at tick 158. Dhol starts the attack at tick 90. The echo blocks it at tick 179. Without Shift, Yorker takes a hit at tick 180, loses one strip and moves back. The target stays fixed in the input script. The replay does not measure player reaction times, device performance or multiplayer latency.

[Incoming wave](frames/incoming-board.png) · [Dash](frames/dash-board.png) · [Save](frames/save-board.png) · [Hit](frames/hit-board.png)

Each comparison board shows the 1800 × 990 canvas and a 2× nearest-neighbor detail from (54, 185), 990 × 561 pixels. Individual PNGs include the wind-up and return shot. [The short loop](Court%20sketches.gif) shows both proposals. [The 10-second video](Both%20outcomes.mp4) includes the original, both sketches and both outcomes.

## Rebuild this study

From this directory, run `node source/build.mjs` to regenerate only the offline preview. The optional `node source/preview.mjs` serves just that file at [127.0.0.1:3214](http://127.0.0.1:3214/). The main game keeps its own server.

For media export, `node source/export.cjs /path/to/empty-frames-folder` uses an existing Playwright and Chromium installation. Then run `sh source/media.sh /path/to/empty-frames-folder` with FFmpeg. The static boards use the game-art-studies comparison script. No export tools are required to view the study.

The original game bundle has SHA-256 `4657fd9e5eb096781855b012db742f40d26c5681be2672e1b705faa54091df87`. The study HTML has SHA-256 `ef0a4d509c18c44343346ba055cedca561baebfa8b18b6f3cd8f74a86db0652f`.
