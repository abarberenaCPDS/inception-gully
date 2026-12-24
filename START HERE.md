# Gully Storm

## Start on Windows or macOS

Open [practice](https://play.abeisonai.dev/gully-storm/) or double-click **Gully Storm.html** for offline play. Enter a nametag and choose a hero. Shuffle bots randomizes your partner and rivals. The sound menu includes quiet Meeting Mode.

## Host the four-person session

Keep [PLAYTEST.md](PLAYTEST.md) open during the call. It includes the QR steps, controls, 30-minute agenda and feedback form.

1. The owner installs Node.js 24 and GitHub CLI, signs in with `gh auth login` and runs `npm ci --ignore-scripts --no-audit --no-fund` in the repository.
2. Run `npm run host`. Open the private host link within ten minutes. Keep this link to yourself, including during screen sharing.
3. Enter a nametag and use **Copy team invite** or **QR code** to invite one to three guests. Anyone with the guest link can take an open seat. Guests only need a browser and a unique nametag.
4. Choose 2v2 or individual and a win condition. Rotate partners to play together or against each other. Guests select **Ready up** after settings changes. Bots fill empty seats.
5. If disconnected during the match, select **Rejoin game** in the same tab within one minute. A bot plays in the meantime. Return to the lobby for a rematch or select **Manage room → Close room** to end the session. Rooms expire after 90 minutes and reset on deployment.

For local rehearsal use `npm start` and open the printed host and guest links on the same computer. Stop with Ctrl+C. The optional `npm run share` development tunnel requires cloudflared and a running host computer.

To [manage a room](README.md#manage-a-room), select **Manage room** in the lobby or **Room** during a match. Use **Switch device** to keep your own host seat, **Make host** to promote a guest, or **Remove** to release a guest seat. See [Switch the host computer](PLAYTEST.md#switch-the-host-computer) for a two-device rehearsal.

## Play

| Action | Keyboard | Phone |
| --- | --- | --- |
| Move | WASD or arrows | Left stick |
| Attack | X, hold to repeat | Attack, hold to repeat |
| Shield | Hold C | Hold Shield |
| Echo Dash | Shift | Dash |
| Select a rival | Click a rival | Tap a rival |
| Cycle targets | Z | Target |

The nearest rival starts marked with a gold arrow, foot ring and portrait frame. The mark stays until you switch or that rival goes out. Press Z to switch and X to attack. Each shot follows the rival marked when you fired. Switching targets affects the next attack. Other rivals cannot take the hit. [Watch a practice rally](docs/previews/ground-play.mp4).

Hold C or **Shield** to soften attacks. You move at 40% speed and must release to attack or dash. A fresh shield lets through 15% of a hit. Repeated hits raise that to 30%, 45% and finally 65%. Two seconds without a hit restore the shield. Raising it within 0.2 seconds before impact halves the remaining push and strain, with a minimum of one point of strain.

Dash while moving or stand still and dash vertically. Dodge for 0.2 seconds, then take one quarter of the impact for another 0.2 seconds. Dash recharges in 2.5 seconds. The echo can block one shot meant for you or your teammate for 0.8 seconds. Metro passes through. Escape pauses offline practice. In the team room the host can end a round. The circular button rims show cooldowns.

Strain builds with each hit and makes future hits push harder. Move toward the gold line to leave room behind you. Only a hit that knocks you over the rim scores. In pairs, the diagonal slides in the scoring team’s favor. The tinted band shows captured space. A counterattack can win it back. In individual play the two gold lines divide the arena into four sectors. A ring-out moves the line or lines separating the two rivals. Each divider can move two steps either way.

In 90-second matches each ring-out scores one point. Return after two seconds with zero strain and a brief shield. Last standing uses one life with no respawns. A tied high score or simultaneous final elimination is a draw. An eliminated player watches the ongoing round. Ring-outs never pause the clock. Once the round ends, the winner or winning team returns everyone to the room when ready. The host handles draws and bot victories. A separate viewer invite is future work.

## Vibe coding

Try the prompt in the playbook. For a smaller edit, ask your editor to change the echo duration from 0.8 to 1.1 seconds and update the help text. Ask everyone to count successful saves in two rounds with the same partners.

- `public/game.js` holds the rules, bot movement, hero stats, powers and fixed 60 Hz simulation. `scrimmage.js` runs the 128 deterministic bot matches used in the playbook. Each hero appears in each seat. These small scripted tests do not establish competitive balance.
- `public/art.js` draws the tilted stone arena, animated athletes and power effects. `public/arena.js` defines the rim, diagonal dividers, projection and carrom reflection. `public/client.js` handles controls, practice and the lobby. Edit UI copy in `public/index.html` and `public/style.css`.
- `server.js` runs one four-seat room over WebSockets. The host validates actions and computes hits. Clients predict movement between updates. No database is needed. The match footer shows approximate round-trip time during a match.
- Run `npm test`, `node scrimmage.js` and `npm run build` after edits. The last command regenerates the double-click HTML. Restart the server after changes. Restarting a shared server changes the invite. Plan one batch of changes, then send the new link.

## Why these mechanics

[Home Ground’s sparring guide](https://home-ground-arena.pages.dev/spar) inspired automatic facing, growing strain and team ring-outs. The moving line gives partners a shared reason to save each other. Limiting the travel gives the trailing side room to fight back. The solo cross keeps every matchup possible.

The shield helps you give up less ground against a big hit. Echo Dash can cover a teammate or stop a shot completely if the echo is in its path. The timing cue estimates arrival from the last known speed and distance. Curves, acceleration, movement and network delay can change the actual timing. The server decides whether you blocked in time. Try both locations before the team session.

Use the art as a conversation starter. Ask which names, regional sports or everyday details feel personal to your team. The fictional roster avoids religious figures and sacred powers.

The browser controls use [Pointer Events](https://developer.mozilla.org/en-US/docs/Web/API/Pointer_events). The simulation applies [client prediction and server reconciliation](https://www.gabrielgambetta.com/client-side-prediction-server-reconciliation.html). Cloudflare documents [WebSocket support](https://developers.cloudflare.com/cloudflare-one/faq/cloudflare-tunnels-faq/). Barlow and Barlow Condensed use the SIL Open Font License in assets. The ws license is inside node_modules/ws.

