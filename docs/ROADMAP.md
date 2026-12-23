# Gully Storm 2.0 release plan

**Release hold** · Keep v2.0.0 unpublished until Abe and the team complete a real cross-country playtest.

## Open follow-ups

- [ ] Compare matched Irvine and Chennai reports before and during Teams audio. Separate virtual desktops from local browsers and note screen sharing. Review P95, jitter and unanswered probes before moving the server.
- [ ] Verify a real US and India match on physical phones and computers with voice and optional screen sharing. Record movement, attack and shield feel, scores and reconnects.
- [x] Confirm play.abeisonai.dev DNS and bind HTTPS.

## Team playtest · v1.10.0

Use [PLAYTEST.md](../PLAYTEST.md) for hosting, invitations, session checks and the [feedback template](../PLAYTEST.md#feedback-template). Record the version shown in the live room. The v1.10.0 playtest includes held shields, dash dodges, longer exchanges and a celebration at the end of each round.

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
| 1.10 | Test the new defenses, knockback and end-of-round flow with the team. |
| 2.0 | Release the tested multiplayer build and verify the deployed game and rollback path. |

The public arcade runs at https://play.abeisonai.dev. Profiles, historical leaderboards and PWA installation are deferred.
