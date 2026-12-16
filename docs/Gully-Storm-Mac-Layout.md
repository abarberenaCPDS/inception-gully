# Gully Storm | Local project handoff

Implement this redesign in my existing Gully Storm project on this Mac. Work locally in the current folder. Preserve my changes, keep multiplayer working, and update the existing offline build in place. No new project, cloud deployment, public tunnel, paid services or remote pushes. Inspect the current app, project instructions and Git status first. Adapt these instructions if the code has moved since the original handoff.

## Design direction

Open all four [Home Ground](https://home-ground-arena.pages.dev/spar) screenshots in `docs/references/` before editing. Use them as visual references for composition. Keep Gully Storm’s original characters and abilities, plus its name and lightning emblem. Aim for a hand-illustrated mountain sports arena above the monsoon clouds, with warm sandstone, misty blue ridges, bright kites and distant waterfalls. Use a dark charcoal selection screen, ivory condensed headings, warm brass outlines, Tide blue and Blaze coral. Keep all artwork original. Keep religious figures and sacred imagery out of competition.

| Reference | What to study |
| --- | --- |
| [Lineup](references/home-ground-lineup.jpg) | The two rows of portrait cards, team headings and bottom actions. |
| [Round start](references/home-ground-round-start.jpg) | The projected stone circle, diagonal divider, corner portraits and centered clock. |
| [Mid-match](references/home-ground-mid-match.jpg) | The spacing between fighters, effects, movement cues and thumb controls. |
| [Ring-out](references/home-ground-ring-out.jpg) | The dimmed player panel and the announcement above the court. |

## 1. Lineup screen

Use a slim brand bar, a short scenic banner titled “Choose your lineup”, compact mode and win-condition controls, and four large illustrated portrait cards. Give the cards the most space. On a phone, use two columns.

    GULLY STORM                              PRACTICE
    Choose your lineup
    [ 2v2 | Individual ]    [ 90s | Last standing ]
    YOUR TEAM
    [ You       ▾ ]         [ Partner   ▾ ]
    OPPONENTS
    [ Rival 1   ▾ ]         [ Rival 2   ▾ ]
    [ How to play ]         [ Start match → ]

Put a role tag at the upper left, a large portrait across the card and the signature move and hero name over a dark lower gradient. In practice, tapping a card opens an eight-hero picker for that seat with ability, weakness and counter. Prevent duplicate heroes. In a live room, allow each guest to choose only their own hero. Keep the host’s invite, settings, partner rotation and ready checks. Show open, picking and ready states. In individual mode show You and three rivals without team labels. Keep the bottom actions reachable above phone safe areas. Use the current desktop width for a landscape lineup without stretching portraits.

## 2. Arena screen

Start match should give the whole viewport to play. Remove the lineup and its settings from the fight. In portrait, use a composition like this.

    [ You     ••• ]     [ Time ]     [ ••• Rival 1 ]
    [ Partner ••• ]     [ 0–0  ]     [ ••• Rival 2 ]

                    Brief event text
                  Cloud valley skyline
              .-------------------------.
            /         ╲        Rival 1    \
           |    You     ╲                  |
           |              ╲      Rival 2   |
            \   Partner     ╲             /
              '-------------------------'
                                     Target
      Movement stick            Dash    Attack
      Exit / Lineup

Put the four portrait panels in the upper corners with names, three remaining ground markers and score. Dim eliminated heroes and show respawn seconds where applicable. Put the clock and team score at top center. For individual play, show individual scores. Preserve the existing timed and last-standing rules. Only show a round number if the project actually tracks rounds. Briefly announce starts, saves and ring-outs in the sky without hiding active players.

Use an elevated circular stone platform viewed from a three-quarter angle. In portrait, start with the center near 57% of screen height, width about 88–92% of screen width, and projected depth about 65–72% of its width. Adjust for available space. Add concentric stone paving, a visible cliff edge, player shadows, team-color foot markers and a clear YOU tag. Anchor a gold diagonal divider at the rim. In individual play, add a perpendicular divider to make four sectors. Powers cross the dividers. Players and dashes stay in their assigned sector. Keep the current three-hit ground-loss mechanic, and show the player how much territory remains.

## 3. Controls and implementation

Keep WASD or arrows, Space to attack and Shift for Echo Dash. Keep nearest-target auto-aim, tapping a rival to pin, and add a small Target button to cycle eligible opponents. On touch, use a left movement stick and two large right-side circular buttons for Attack and Echo Dash with visible cooldown arcs. Keep the controls clear of the arena. On desktop and landscape use the extra horizontal space to keep the court large.

In the original project, public/index.html and public/style.css handle layout, public/client.js handles input and room state, public/art.js handles drawing, public/game.js owns shared simulation, and server.js hosts the room. Check the current files before editing. Use one world-to-screen projection for heroes, shots, echoes, shadows and effects. Map taps back through that projection. Keep screen directions intuitive. Enforce the circular rim and divider in shared simulation, including knockback, bots, respawns, prediction and dashes. Adapt Flick’s carrom ricochet to the curved rim. Preserve the existing server authority and room permissions. Keep fonts and art available offline through the existing bundler.

## 4. Verify and show me

Run the project tests and build. In the original project these are npm test and npm run build. Add tests for the circular edge, diagonal divider, all four individual sectors and target selection. Verify practice, all eight heroes and both victory rules. Use four local browser sessions to confirm lobby ownership, ready checks, shared scoring and rematch. Test phone portrait, phone landscape and desktop. Open the updated game locally, show me lineup and in-match screenshots, and summarize changed files, what passed and anything still unverified. Do not expose the game to the internet.
