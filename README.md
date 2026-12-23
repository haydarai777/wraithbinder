# Wraithbinder

A browser gene-card battler: summon Wraiths, build a five-card formation, fight through a ruined city. One page, no framework, no server. The live build is a Claude artifact; its optional shared boards use the artifact's `db` and `user` capabilities, and everything else works offline.

## Build and publish
```bash
node build.js
```
This writes `dist/index.html` (the file to publish) and `dist/wraithbinder.html` (the same page without the document shell). Art sits beside the page in `dist/art`. Republish `index.html` plus any changed art files; files that are not named stay live.

## Layout
| Where | What |
| --- | --- |
| `src/data.js` | Wraiths, skills, sectors, bosses, story, achievements, guide |
| `src/mods.js` | Modifier keys shared by leader skills, Resonance and relics; status reactions |
| `src/engine.js` | Battle rules and the auto-battle planner |
| `src/game.js` | Save state, migration, economy, quests, Rift, Arena |
| `src/expedition.js`, `rivals.js`, `patrol.js`, `events.js`, `bonds.js`, `bondtales.js` | One module per mode, no DOM |
| `src/*-ui.js`, `ui.js`, `social.js` | Screens |
| `tools/unbundle.py` | Recreates `src/` from a published `index.html` |
| `tools/variants.py`, `event_bg.py` | Event creature and backdrop art, made from the base renders |
| `tools/bake.js` | Framed card art (`art/c`) from the sprites (`art/s`) |
| `tools/vouchers.py` | Adds voucher codes; plain codes go to `private/`, which git ignores |

## Tests
Rules run in plain Node, screens in Playwright (Chromium).
```bash
for f in resonance expedition rivals patrol events bonds vouchers; do node test/$f.js; done
```
```bash
node test/e2e-core.js phone
```
Other browser suites: `e2e-exp`, `e2e-rivals`, `e2e-patrol`, `e2e-event`, `e2e-bonds`, `e2e-social`, `e2e-new`, `e2e-scenes`, `legacy`, `monkey`. Most take `phone`, `small` or `desk`. `test/expsim.js` measures Expedition difficulty.

## Rules worth keeping
- Old saves must load: new state fields get a default in `newState` and a cleaner in `migrate`.
- Everything read from the shared store or a Duel Code is untrusted. Pass it through `cleanProfile` / `cleanCard`, and look keys up with `ownKey`.
- Append new species at the end of `SPECIES_RAW`: Duel Codes refer to them by number.
- Never commit voucher codes in plain text.
