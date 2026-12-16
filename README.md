# Gully Storm

Four players compete on a rooftop court in pairs or individually. Choose from eight heroes. A hit costs one strip of ground, and three hits send a player out. Only powers can cross the divider.

## Resume on your Mac

The [mobile layout handoff](docs/Gully-Storm-Mac-Layout.md) is the next design step. It includes sketches for a four-card lineup and a tilted circular arena, plus checks for movement, touch controls and multiplayer. The playable build still uses the rectangular court shown below.

Open this repository in local Codex and use this prompt when you're ready to implement the redesign.

> Read docs/Gully-Storm-Mac-Layout.md, open all four JPEGs in docs/references/ and review the existing court readability study. Implement the lineup and arena in this project using Gully Storm’s original heroes and artwork. Preserve local edits and multiplayer, run the tests, rebuild the offline game, and show me both screens on phone and desktop.

The [four mobile screenshots](docs/references/) show the lineup and match layout in [Home Ground](https://home-ground-arena.pages.dev/spar). The [court readability study](studies/court-readability/README.md) shows how targeting, echoes and hits appear in the current game and two alternative court designs.

![Gully Storm rooftop court with Tide facing Blaze in a timed 2v2 match](docs/Gully-Storm-Court.png)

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
