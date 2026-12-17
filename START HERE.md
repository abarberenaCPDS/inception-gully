# Gully Storm
## Start on your Mac

1. Open the **Gully-Storm-Mac** folder in Finder. If you received a ZIP file, double-click it to extract the folder.
2. Double-click **Gully Storm.html** for immediate offline practice. Click a lineup card to change any of the four heroes, then press **Start practice**. This file contains the artwork, game, fonts and three bots. Chrome or Safari should work. No account, packages, API key or internet connection are needed for practice.
3. Read **Playbook.pdf** for the illustrated pitch, all eight heroes, the 45-minute team session and the future viewer design. Its illustrations and key bindings describe the original rooftop. The current controls are below. See the [updated screenshots](README.md) for Monsoon Heights.
4. For ongoing edits, open the **Gully-Storm-Mac** folder as a local project on your Mac in Codex or your preferred editor. Game sessions send no requests to AI services. Using an AI coding assistant still consumes that assistant's allowance.

## Host the four-person session

Only the host needs setup. The three guests use their browsers. Try a round before the call.

**One-time tools.** Use a current Node.js LTS, with npm, and the Cloudflare Tunnel client, cloudflared. If you use [Homebrew](https://brew.sh) and need both, run `brew install node cloudflared` in Terminal. You can also get [Node.js](https://nodejs.org/en/download) and [cloudflared](https://developers.cloudflare.com/cloudflare-one/connections/connect-networks/downloads/) directly. For a fresh clone, install the ws dependency from the lockfile. In Terminal, run `npm ci --ignore-scripts --no-audit --no-fund` in the project directory.

Open Terminal. Type `cd ` with a trailing space, drag the extracted project folder from Finder into Terminal, and press Return. If you used the default Downloads folder you can also run the following.

```sh
cd ~/Downloads/Gully-Storm-Mac
npm run share
```

- **Open the host address yourself.** Use the full local URL from the Terminal line beginning with “Open only on the host Mac”. Keep this link private.
- **Share the Team invite** from Terminal or the **Copy team invite** button with your three teammates. Include the entire link through the end of the room key. Each guest claims a seat by opening it. If someone sees practice mode, check for the missing `#join=` suffix.
- **Pick heroes and ready up.** Everyone gets a different hero. The host selects formation and win condition. The other three click Ready up. The host clicks Start match. Rotate partners cycles through all three pairings with the host in the first seat. A rotation or settings change resets readiness.
- **Stay connected.** Leave Terminal running and the Mac awake throughout. If a player leaves, the round returns to the lobby. Reopen the same invite and ready up again. If the host stops the process, the room disappears.
- **End the session.** Press Control-C in the Terminal window. A later launch gets a new link.

**Access and cost.** Sharing uses a temporary [Cloudflare Quick Tunnel](https://developers.cloudflare.com/tunnel/get-started/quick-tunnels/) for development. It requires no Cloudflare account or purchased domain. No paid hosting or AI service is wired into the game. This uses the host's internet connection and computer. The temporary URL makes this game service publicly reachable via Cloudflare. The random room key is required to play. Anyone with the full team invite can take an open guest seat. Share only with your group. There is no persistent storage or sign-in. Quick Tunnels offer no uptime guarantee. Check organizational rules before using a tunnel on a work device.

**Local rehearsal.** Run `npm start` instead of the share command to test without a tunnel. Open the host URL once and the local invite in three other tabs on the same computer. This only serves the game on 127.0.0.1. If port 3000 is occupied, use `PORT=3300 npm run share` or `PORT=3300 npm start`. If a tunnel never connects, check that cloudflared runs and your network permits it. A pre-existing configuration in ~/.cloudflared can interfere with Quick Tunnels. Consult Cloudflare's documentation before changing existing settings. Stay in practice or share the screen if the route is unavailable.

## Play

| Action | Keyboard | Phone |
| --- | --- | --- |
| Move | WASD or arrows | Left stick |
| Attack | X, hold to repeat | Attack, hold to repeat |
| Brace | C, press once | Brace |
| Echo Dash | Shift | Dash |
| Select a rival | Click a rival | Tap a rival |
| Cycle targets | Z | Target |

The nearest rival starts marked with a gold arrow, foot ring and portrait frame. The mark stays until you switch or that rival goes out. Press Z to switch and X to attack. Each shot follows the rival marked when you fired. Switching targets affects the next attack. Other rivals cannot take the hit. [Watch a practice rally](docs/previews/ground-play.mp4).

Press C when the **YOU** label and **Brace** button light up. Brace lasts up to 0.6 seconds, slows your movement and prevents new attacks and dashes. The first impact ends the brace and applies half the push and about half the strain, rounded up. You can still fall. The bar takes 2.2 seconds to refill from activation.

Dash while moving or stand still and dash vertically. The echo can block one shot meant for you or your teammate for 0.8 seconds. Metro passes through. Escape pauses offline practice. In the team room the host can end a round. The circular button rims show cooldowns.

Strain builds with each hit and makes future hits push harder. Move toward the gold line to leave room behind you. Only a hit that knocks you over the rim scores. In pairs, the diagonal slides in the scoring team’s favor. The tinted band shows captured space. A counterattack can win it back. In individual play the two gold lines divide the arena into four sectors. A ring-out moves the line or lines separating the two rivals. Each divider can move two steps either way.

In 90-second matches each ring-out scores one point. Return after two seconds with zero strain and a brief shield. Last standing uses one life with no respawns. A tied high score or simultaneous final elimination is a draw. An eliminated player watches the ongoing round. A separate viewer invite is future work.

## Vibe coding

Try the prompt in the playbook. For a smaller edit, ask your editor to change the echo duration from 0.8 to 1.1 seconds and update the help text. Ask everyone to count successful saves in two rounds with the same partners.

- `public/game.js` holds the rules, bot movement, hero stats, powers and fixed 60 Hz simulation. `scrimmage.js` runs the 128 deterministic bot matches used in the playbook. Each hero appears in each seat. These small scripted tests do not establish competitive balance.
- `public/art.js` draws the tilted stone arena, animated athletes and power effects. `public/arena.js` defines the rim, diagonal dividers, projection and carrom reflection. `public/client.js` handles controls, practice and the lobby. Edit UI copy in `public/index.html` and `public/style.css`.
- `server.js` runs one four-seat room over WebSockets. The host validates actions and computes hits. Clients predict movement between updates. No database is needed. The match footer shows approximate round-trip time during a match.
- Run `npm test`, `node scrimmage.js` and `npm run build` after edits. The last command regenerates the double-click HTML. Restart the server after changes. Restarting a shared server changes the invite. Plan one batch of changes, then send the new link.

## Why these mechanics

[Home Ground’s sparring guide](https://home-ground-arena.pages.dev/spar) inspired automatic facing, growing strain and team ring-outs. The moving line gives partners a shared reason to save each other. Limiting the travel gives the trailing side room to fight back. The solo cross keeps every matchup possible.

Brace helps you give up less ground against a big hit. Echo Dash can cover a teammate or stop a shot completely if the echo is in its path. The timing cue estimates arrival from the last known speed and distance. Curves, acceleration, movement and network delay can change the actual timing. The server decides whether you braced in time. Try both locations before the team session.

Use the art as a conversation starter. Ask which names, regional sports or everyday details feel personal to your team. The fictional roster avoids religious figures and sacred powers.

The browser controls use [Pointer Events](https://developer.mozilla.org/en-US/docs/Web/API/Pointer_events). The simulation applies [client prediction and server reconciliation](https://www.gabrielgambetta.com/client-side-prediction-server-reconciliation.html). Cloudflare documents [WebSocket support](https://developers.cloudflare.com/cloudflare-one/faq/cloudflare-tunnels-faq/). Barlow and Barlow Condensed use the SIL Open Font License in assets. The ws license is inside node_modules/ws.

