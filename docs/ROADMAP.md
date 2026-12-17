# Gully Storm 2.0 release plan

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

Use play.abeisonai.dev after DNS validation and HTTPS binding. Profiles, historical leaderboards and PWA installation are deferred.
