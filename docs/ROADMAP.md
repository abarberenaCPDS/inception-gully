# Gully Storm 2.0 release plan

**Release hold** · Keep v1.9.0 as the latest stable release until Abe and the team complete a real cross-country playtest. Keep v2.0.0 unpublished until then.

## Open follow-ups

- [ ] **Deferred by Abe** · Collect Irvine with Teams audio and Chennai with Teams off and on. Compare P95, jitter and unanswered probes before deciding whether to move the West US 2 server. Include this item in future progress reports. [Connection check](https://play.abeisonai.dev/network/)
- [ ] Verify a real US and India match on physical phones and computers with voice and optional screen sharing. Record movement, attack and Brace feel, scores and reconnects.
- [x] Confirm play.abeisonai.dev DNS and bind HTTPS.

## Team playtest · v1.9.0

1. Before the call, run the same connection check on each device you will use. Open the browser directly on the phone or computer. If you also use Windows 365 or Azure Virtual Desktop, record that run separately. It measures the remote browser’s network path and excludes input and display delay between you and the remote desktop. Select your city, keep the tab visible and copy the report once every region shows Complete with 80 replies. Repeat during Teams audio. Mark screen sharing separately.
2. The owner runs `npm run host` and opens the link privately. Share only the guest QR or invitation. Include a physical phone and a computer. Everyone enters a distinct nametag and checks the version.
3. Start a 90-second 2v2 match. Try attack, target switch, dash and Brace. Check whether movement jumps or a timely Brace feels late. Compare winner, team score and individual KOs on all screens.
4. During the next round, reload one guest tab. Rejoin in that same tab within 60 seconds. Check that a bot covers the seat, then the original name, hero and score return.
5. Try individual Last standing with two or three people. Check elimination, watching, session totals and returning to the room. Close the room afterward.

Copy this row per player. Keep invitation URLs, QR images and credentials out of the notes.

| City | Device, browser and local or remote session | Teams and sharing | Region report | Movement, attack and Brace | Score and rejoin | Issues to reproduce |
| --- | --- | --- | --- | --- | --- | --- |
| | | | | | | |

## Irvine baseline

Abe’s desktop, 1728 × 994, Teams off, 2026-12-17 07:29 UTC. The diagnostic page refreshed at 60 fps. Each region answered all 80 probes.

| Endpoint | Median | P95 | Jitter |
| --- | ---: | ---: | ---: |
| West US 2 | 58 ms | 91 ms | 26 ms |
| Chennai | 258 ms | 268 ms | 5 ms |
| Singapore | 205 ms | 213 ms | 5 ms |

## Player requirements

- Require a visible nametag before practice or joining multiplayer. Keep names separate from hero names, remember them locally and prevent duplicate human names in a room.
- Randomize partner and opponent characters without replacement. Preserve the player's hero, explicit human picks, and the lineup during a round. Allow another shuffle in practice.
- Keep eight portraits in two rows of four, team and opponent labels, SemVer on the lineup and HUD, both game modes, and keyboard and touch controls.
- Keep practice public and playable offline. Host private rooms through the owner's GitHub CLI login. Support a maximum of four players, with QR or link invites for guests.
- Target free Azure Consumption usage with the existing USD 5 alert budget. Maintain Terraform, automated releases and Windows and macOS setup.

## Milestones

| Version | Player outcome |
| --- | --- |
| 1.4.2 | Choose a hero on the lineup, hear the approved mix and reduce sound during calls. |
| 1.5 | Measure round trips and jitter in Irvine and Chennai with and without Teams. Compare complete reports before choosing the match region. |
| 1.6 | Use a required nametag and randomized lineups. Start a private four-player room using GitHub CLI and share a guest QR or link. |
| 1.7 | Play with two to four humans. Bots fill empty seats and take over during disconnects. Reclaim a reserved seat and track session results. |
| 1.8 | Smooth remote movement and improve input and Brace fairness. Keep the server authoritative. |
| 1.9 | Run real cross-country sessions on phones and computers, including Teams audio and screen sharing. Track results separately from simulated network and viewport tests. |
| 2.0 | Release the tested multiplayer build and verify the deployed game and rollback path. |

The public arcade runs at https://play.abeisonai.dev. Profiles, historical leaderboards and PWA installation are deferred.
