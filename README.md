# Gully Storm · Monsoon Heights

**v1.4.0 · Abe’s Arcade** — Run `npm run build` and `npm run arcade` to preview the public practice site at [localhost](http://127.0.0.1:8080/). For Windows and Mac setup, Docker, Terraform, and GitHub releases, see [Deployment](docs/DEPLOYMENT.md). Private multiplayer still runs separately with `npm start`.

Four players compete in an elevated stone arena, in pairs or individually. Choose from eight heroes. Build up a rival’s strain, knock them over the rim and claim more of the court. Only powers cross the gold dividers.

## Choose your lineup

Click any portrait in practice to change that hero. Each card opens an [eight-hero picker](docs/previews/picker.jpg) with the move, weakness and counter. In a room, choose your own hero and ready up. The host sets the formation and win condition.

![Practice lineup on a desktop and portrait phone](docs/previews/lineup.jpg)

## Play

Find **YOU**. Move with WASD, the arrows or the left stick. The gold arrow, ring and portrait frame mark one opponent. You start with the nearest rival.

- **Z** cycles through active rivals. On touch, use **Target** or tap a rival.
- **X** fires at the marked rival. Hold X or **Attack** to repeat. Each shot follows its original target, even when another rival gets between you.
- **C** or **Brace** softens one hit. When **YOU** and the button turn mint green, press once. You get 0.6 seconds to catch the blow. It adds about half the strain and pushes half as far. You slow down and cannot start another attack or dash while bracing. The bar refills in 2.2 seconds.
- **Shift** or **Dash** leaves an echo for 0.8 seconds that absorbs one shot, including a teammate’s incoming shot. Metro’s bolt pierces echoes. Brace works against all eight powers.

[Watch 12 seconds of practice](docs/previews/ground-play.mp4). See the timing cue and Brace at about 1.5 seconds, then watch Dhol go over the rim and the gold divider slide at 9.5 seconds.

![Brace on desktop and phone, with extra ground won by Tide on desktop](docs/previews/arena.jpg)

## Holding ground

The percentage by each portrait shows strain. Higher strain makes the next hit push farther. There is no fixed knockout percentage. A single strong hit at the rim can send you out. Move back toward the divider between hits to give yourself room to land. Walking and dashing stop safely at the edge.

Each [ring-out](docs/previews/ring-out.jpg) moves the divider toward the defeated player, up to two steps from center. In 2v2 the whole team gains the tinted band. The bar under the score shows each side’s share of the court. In [individual play](docs/previews/landscape.jpg) only the lines separating the scorer and victim move. Knock a rival out to reclaim ground.

In **90 seconds** mode, the side with the most ring-outs wins. A player returns after two seconds with zero strain and a brief shield. **Last standing** eliminates a player for the rest of the match. A ring-out cancels incoming shots and the eliminated hero’s unfinished wind-ups. Shots they already launched keep flying. The mark switches to a remaining rival.

## Run locally

Double-click **Gully Storm.html** in Finder to practice offline with three bots. No installation is needed for practice.

For a four-player rehearsal from a fresh Git clone, use a current Node.js LTS and run these commands in the project folder.

```sh
npm ci --ignore-scripts --no-audit --no-fund
npm test
npm run build
npm start
```

Open the host URL printed in Terminal, then open the local invite in three other tabs. Stop the server with Control-C. Keep room links private.

See [Mac validation notes](LOCAL-VALIDATION.md), the [team session playbook](Playbook.pdf) and the [hosting guide](START%20HERE.md#host-the-four-person-session) for the remote playtest.

## How it works

- [arena.js](public/arena.js) maps world coordinates to the screen and back. It constrains movement to a disk and each player's remaining territory. Flick's carrom disc reflects off the curved rim.
- [game.js](public/game.js) runs the same 60 Hz movement, bots, powers and scoring in offline practice and on the multiplayer server. Tune `attacks` for individual powers, `rules` for Brace, strain and recovery, and `groundStep` in arena.js for territory. [server.js](server.js) validates inputs and owns room and match state. Clients predict their own motion between server updates.
- [client.js](public/client.js) connects input, the lineup, room controls and the scoreboard. [art.js](public/art.js) caches stonework and animated character frames and draws the arena, powers and hit effects.
- [bundle.js](bundle.js) embeds the scripts, fonts and three WebP images in the offline HTML. The checked-in images are ready to use. To regenerate the art from the project root with an existing `@napi-rs/canvas` installation (tested with 0.1.100), run `node tools/art/valley.cjs` followed by `node tools/art/portraits.cjs`. Rebuild the HTML and restart the server after edits.

See the [design brief](docs/Gully-Storm-Mac-Layout.md), [original rooftop](docs/Gully-Storm-Court.png) and [v1.0 court readability study](studies/court-readability/README.md) for the visual history. The four [reference screenshots](docs/references/) informed the composition. All playable art is original.
