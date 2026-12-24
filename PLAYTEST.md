# :video_game: Gully Storm team playtest

**30 minutes · 2 to 4 people · Irvine and Chennai · West US 2**

Use **v1.11.0** for the hosted playtest and offline practice. Confirm the version on the lineup screen.

**Host shortcut** · `npm run host` → **Open room** → **QR code** or **Copy team invite** → guests **Ready up** → **Start match**.

[Controls](#controls) · [Agenda](#agenda) · [Checklist](#checklist) · [Feedback template](#feedback-template)

## Before the call

- [ ] Include a physical phone and a computer. Use a local browser where permitted. Label Windows 365 or Azure Virtual Desktop runs separately. Their browser measurements exclude the trip between the remote desktop and the player.
- [ ] Run the same connection check in both cities before Teams and again with Teams audio. For a surprise, use the standalone diagnostics link already shared with the team. The [arcade check](https://play.abeisonai.dev/network/) reveals the game. Keep results from the two services separate.
- [ ] Select the city and actual call settings. Keep the tab visible until each region shows **Complete** with 80 replies. Copy each report. Retry incomplete runs after a minute. If testing screen sharing, record it separately.
- [ ] Copy the [feedback template](#feedback-template) to private notes. Ask permission before recording. Keep invitation links, QR images and credentials out of recordings and Git. Avoid deploying during play because a new revision can end the room.

## Open the room

On Windows, open PowerShell.

```powershell
Set-Location D:\src\inception-gully
npm run host
```

On macOS, open Terminal in your repository folder and run `npm run host`. The owner needs Node.js 24, npm and GitHub CLI signed in to the owner's account. For first-time setup see [Start here](START%20HERE.md#host-the-four-person-session). Azure already runs the game. No local server, Docker or Terraform is needed during the session.

1. Wait for GitHub confirmation. **Keep the terminal private.** Open the host URL within 10 minutes. Enter a nametag and select **Open room**. If the unused link expires, run the command again.
2. Select **QR code** and share only the game window in Teams. Phone users scan the code. For desktop or same-device users, select **Copy team invite** and paste it in the private meeting chat. Anyone with the guest link can claim an open seat.
3. Guests open the invite, enter a unique nametag of up to 16 characters and select **Join room**. No installation or account is required. Stop sharing once everyone joins. Check the version on each screen.
4. Choose **2v2** and **90 seconds**. Keep the random heroes for round one. Empty seats get bots. Have everyone enable **Meeting Mode** in the sound settings and leave Teams audio on.
5. Guests select **Ready up**. The host selects **Start match**. If the host sees **Waiting for players**, check that at least one guest has joined and all guests are ready. Changing settings or rotating partners resets readiness.

**If someone lands in practice**, resend the complete guest invitation, including the `#join=` portion. If a managed device blocks access, follow company policy and use an approved device or ask IT. Record whether the page failed to load or joining failed.

## Switch the host computer

1. Open the hosted room on the first computer. Leave the second computer out of the lobby. You can run this check with just the host.
2. In the lobby, select **Manage room → Switch device → Copy private link**. During a match, use **Room** to open the same panel. The clock keeps running.
3. Send the one-use link privately to your other computer. Keep the original tab connected. Open the link in a new tab on the second computer and select **Take my seat** within two minutes. Never share the original host URL or the transfer link with the group.
4. Check for **Host transferred** on the first computer. On the second, verify your nametag, hero, host controls and unchanged player count. During play, check that the score and timer continue. Reload and select **Rejoin game** within 60 seconds to test recovery.

If the other computer already occupies a guest seat, **Make host** promotes that guest and releases the previous host seat. To preserve the original host's identity, use **Switch device** with a fresh tab instead.

## Controls

> Knock rivals over the rim. Hits build strain, so the next impact pushes farther. Find **YOU**, follow the gold target marker and hold **Shield** when the cue turns mint green. Release to attack or dash.

| Action | Computer | Phone |
| --- | --- | --- |
| Move | WASD or arrows | Left stick |
| Attack | X, hold to repeat | Attack, hold to repeat |
| Shield | Hold C | Hold Shield |
| Echo Dash | Shift | Dash |
| Pick a rival | Click rival | Tap rival |
| Cycle targets | Z | Target |

Repeated hits weaken the shield. Two seconds without a hit restore it. Raising it just before impact earns a perfect block. Dash to dodge a shot or reduce a late hit.

## Agenda

| Minutes | Activity | Watch for |
| --- | --- | --- |
| 0–5 | Reveal, scan and join | Where do players need help? |
| 5–10 | Play timed 2v2 | Let everyone discover the controls before coaching. |
| 10–15 | Return to room and rotate partners | Check team labels and ready up again. Test a guest reload mid-round. |
| 15–20 | Choose Individual and 90 seconds | Try target switching and simultaneous movement and attack. |
| 20–25 | Choose Last standing | Watch elimination, spectator view and final results. |
| 25–30 | Compare feedback and close | Capture session totals before closing. |

## Checklist

### Connection and results

- [ ] Note each player's in-game latency in milliseconds. Record sudden jumps, freezes, teleporting, delayed shots or a well-timed block that felt late.
- [ ] Compare the winner, team scores and each player's knockouts across all screens. Check wins, losses and draws after returning to the room.
- [ ] If everyone agrees, repeat a round with Teams screen sharing. Record any difference in responsiveness.

### Phone, gameplay and sound

- [ ] Try portrait and landscape. Check stick reach, button spacing, simultaneous actions, accidental browser gestures and readability of names and scores.
- [ ] Can players identify their partner, rivals and current target? Is defending fair? Which heroes feel too strong or weak? Is 90 seconds enough?
- [ ] Listen for attack, hit, shield and result cues. Can everyone hear the conversation in Meeting Mode? Which sounds are distracting or missing?

### Reconnect and finish

- [ ] During a match, note one guest's hero and score. Have that guest **reload the same tab**. Verify a bot takes over and everyone else keeps playing.
- [ ] Rejoin within **60 seconds** using the same tab. Check the original nametag, seat, hero and continuing score, including any points the bot earned.
- [ ] Keep playing through ring-outs. After the round, the winner selects **Return to room**. When both winning teammates are connected, the first selects **Ready** and the second selects **Return to room**. The host handles draws and bot victories. Save feedback, then select **Manage room → Close room** and confirm. Session totals disappear. Rooms expire after 90 minutes and a deployment can interrupt play.

## Feedback template

Copy this into private notes. Repeat the player row for each participant. Rate 1 as poor and 10 as excellent. Use N/A for anything untested.

```text
Gully Storm | Date and time zone _____ | Version shown _____
Players _____ | Modes played _____ | Teams audio _____ | Screen sharing _____

Player alias / city / device / browser / local or virtual desktop /
network (Wi-Fi, wired, mobile) / typical and highest in-game latency (ms)
1.
2.
3.
4.
Connection reports before and during Teams (paste or attach privately)

Movement __/10   Attack __/10   Defense __/10   Mobile controls __/10
Sound __/10      Visual clarity __/10            Fun __/10

Winner, scores and individual KOs matched on all screens?
Disconnects, bot takeover and same-tab rejoin outcome?
Freezes, jumps, late inputs or changes during screen sharing?
Strongest hero / least enjoyable hero / favorite mode / preferred round length?
What was confusing? What would you change first? Would you play again?

For each bug: round and time remaining, device, steps, expected result,
actual result, how often it happened and optional consented screenshot or clip.
```

Use the findings to review region choice, movement and shield timing, balance, phone controls, sound and reliability before the [v2.0.0 release decision](docs/ROADMAP.md).
