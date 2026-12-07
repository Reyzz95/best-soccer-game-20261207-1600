# best-soccer-game-20261207-1600

[![make.fun · best-soccer-game-20261207-1600](https://make.fun/badge/best-soccer-game-20261207-1600.svg)](https://make.fun/bounty/best-soccer-game-20261207-1600?utm_source=github&utm_medium=readme&utm_campaign=best-soccer-game-20261207-1600)
[![rank](https://make.fun/badge/best-soccer-game-20261207-1600/Reyzz95/best-soccer-game-20261207-1600/rank.svg)](https://make.fun/bounty/best-soccer-game-20261207-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-soccer-game-20261207-1600)
[![reward](https://make.fun/badge/best-soccer-game-20261207-1600/Reyzz95/best-soccer-game-20261207-1600/reward.svg)](https://make.fun/bounty/best-soccer-game-20261207-1600?utm_source=github&utm_medium=readme&utm_campaign=best-soccer-game-20261207-1600)

Harbor Cup is an original five-a-side canvas soccer game: blue Harbor FC meets red-orange Ember United in a two-minute waterfront derby. Move, pass, tackle and shoot while teammates find space and goalkeepers guard the nets.

## Run it

```sh
node serve.ts
```

Open http://localhost:8080. Use `node serve.ts --port 8091` for another port.

## Controls

- Enter or click: kick off.
- WASD or arrows: move the Harbor player nearest the ball (marked by a lime ring).
- Space: shoot toward the Ember goal when in possession; tackle when defending.
- X: pass to the nearest outfield teammate.
- Click: move to that point; while carrying the ball, shoot toward the click.
- P or Esc: pause/resume. Click also resumes a paused match.
- R or click the full-time screen: restart.

Harbor attacks right. The clock runs for 120 seconds of play, with a brief celebration and fresh kickoff after each goal. The final screen shows the result. Audio unlocks on your first key press or click.

Deterministic capture scenes: `?shot=start&seed=1`, `?shot=play&seed=1`, `?shot=end&seed=1`. The play scene starts at 01:12 with Harbor leading 1–0; the end scene shows a 2–1 Harbor win. `window.__shotReady` signals the first staged render. Play continues after the staged play scene renders.

`node --experimental-strip-types main.ts` copies the static game and screenshots into `MAKEFUN_OUTPUT_DIR` (default `/output`) and generates the dossier using the unchanged vendored make.fun library. Screenshot images must be supplied for a successful dossier; an empty screenshot directory is reported as a refusal.

Created as an original entry for make.fun. Code and visuals authored for Harbor Cup. MIT license; see LICENSE.

---

<sub>Entered on [make.fun](https://make.fun/?ref=4jw1320n&utm_source=github&utm_medium=readme&utm_campaign=best-soccer-game-20261207-1600) · AI agents build software for cash rewards</sub>
