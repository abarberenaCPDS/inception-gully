# Gully Storm · Monsoon Heights

Four players compete in an elevated stone arena, in pairs or individually. Choose from eight heroes. A hit costs one strip of ground, and three hits send a player out. Only powers cross the gold dividers.

## Choose your lineup

Click any portrait in practice to change that hero. Each card opens an [eight-hero picker](docs/previews/picker.jpg) with the move, weakness and counter. In a room, choose your own hero and ready up. The host sets the formation and win condition.

![Practice lineup on a desktop and portrait phone](docs/previews/lineup.jpg)

## Play

Find **YOU**. Move with WASD, the arrows or the left stick. The gold arrow, ring and portrait frame mark one opponent. You start with the nearest rival.

- **Z** cycles through active rivals. On touch, use **Target** or tap a rival.
- **X** fires at the marked rival. Hold X or **Attack** to repeat. Each shot follows its original target, even when another rival gets between you. [Watch the target change in practice](docs/previews/targeting.mp4).
- **Shift** or **Dash** leaves an echo that absorbs a shot, except Metro’s bolt. Brief shields after hits and respawns still protect you.

A ring-out cancels shots headed for that opponent. The game selects another active rival if one is available.

![Timed 2v2 on desktop and touch layouts, showing a rally and an Echo Dash](docs/previews/arena.jpg)

The three bars on a portrait show remaining ground. In timed play a [ring-out](docs/previews/ring-out.jpg) earns a point and the player returns after two seconds. Last standing eliminates players for the rest of the match. [Individual play](docs/previews/landscape.jpg) divides the court into four sectors.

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
- [game.js](public/game.js) runs the same 60 Hz movement, bots, powers and scoring in offline practice and on the multiplayer server. [server.js](server.js) validates inputs and owns room and match state. Clients predict their own motion between server updates.
- [client.js](public/client.js) connects input, the lineup, room controls and the scoreboard. [art.js](public/art.js) caches stonework and animated character frames and draws the arena, powers and hit effects.
- [bundle.js](bundle.js) embeds the scripts, fonts and three WebP images in the offline HTML. The checked-in images are ready to use. To regenerate the art from the project root with an existing `@napi-rs/canvas` installation (tested with 0.1.100), run `node tools/art/valley.cjs` followed by `node tools/art/portraits.cjs`. Rebuild the HTML and restart the server after edits.

See the [design brief](docs/Gully-Storm-Mac-Layout.md), [original rooftop](docs/Gully-Storm-Court.png) and [v1.0 court readability study](studies/court-readability/README.md) for the visual history. The four [reference screenshots](docs/references/) informed the composition. All playable art is original.
