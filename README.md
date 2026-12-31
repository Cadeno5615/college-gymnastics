# College Gymnastics: The Ultimate NCAA Simulator

A 3D browser game. Choose one of 25 college programs (fictional gymnasts), build every routine skill by skill, set lineups, and play a full season. Fan-made. Not affiliated with the NCAA or any school.

## Run it
- **Online:** put this folder in a GitHub repository and turn on Pages (Settings, Pages, Deploy from a branch, main, / root). There is no build step.
- **On a computer:** run `python3 -m http.server` in this folder and open http://localhost:8000
- **Tests:** `node tests/run.js`

## Structure
| File | Job |
|---|---|
| `js/rules-2027.js` | NCAA scoring numbers. Copy and edit it for a new season |
| `js/skills-db.js` | Skill names, values, categories, sources |
| `js/scoring.js` | Start values, judging, team totals, NQS |
| `js/performance.js` | Turns ratings into specific mistakes (repeatable, no dice rolls) |
| `js/season.js`, `teams.js`, `routines.js` | Rosters, schedule, rankings, postseason, recruiting, computer teams' routines |
| `js/body.js` | One skinned gymnast mesh, leotard and skin shader, face |
| `js/controls.js` | Touch, swipe and keyboard input, saved key bindings |
| `js/challenges.js` | Turns the exact routine into the inputs for each event, with the state of each phase |
| `js/evaluate.js` | Timing grades, gymnast ability, graduated deductions and falls |
| `js/play.js` | The live routine: one clock for animation, inputs, music and balance |
| `js/hud.js`, `perform.js` | Instruments for each event, introduction, tutorials, score, replay, practice |
| `js/figure.js`, `moves.js`, `stage.js` | 3D gymnast, skill animations, routine composer, arena, music |
| `js/ui.js`, `builder.js`, `meet.js`, `store.js` | Screens, saving, friend codes |

Plain JavaScript and Three.js are used instead of React and Vite so it can be edited and deployed from a phone.

## Rules sources
NCAA 2026-27 Women's Gymnastics Rules Modifications (September 2026), NCAA NQS detail (2025-26), College Gym News code of points pages. Values marked `P` in `skills-db.js` are provisional and are labelled in the game.

## Not built yet
Shared online leagues with accounts and standings, live meets, moderation tools. Friend dual meets work now by swapping team codes.

## Gameplay tests

`node tests/play.js` plays every built-in routine through the real input code with good, sloppy and absent players.
