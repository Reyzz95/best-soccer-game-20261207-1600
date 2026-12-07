import { createWorld } from './world.js';
export function stagedWorld(search = window.location.search) {
  const params = new URLSearchParams(search);
  const seed = Number(params.get('seed') ?? 1) >>> 0;
  const shot = params.get('shot');
  const w = createWorld(seed);
  if (shot === 'play') {
    w.phase = 'playing'; w.clock = 72; w.score = [1, 0]; w.elapsed = 48;
    const positions = [[132, 393], [345, 275], [396, 531], [592, 399], [734, 515],
      [1148, 389], [897, 269], [962, 506], [765, 354], [551, 255]];
    w.players.forEach((p, i) => { p.x = positions[i][0]; p.y = positions[i][1]; });
    w.ball.x = 628; w.ball.y = 410; w.ball.vx = 95; w.ball.vy = -25;
    w.selected = w.players[3];
  } else if (shot === 'end') {
    w.phase = 'fulltime'; w.clock = 0; w.score = [2, 1];
  }
  return { world: w, staged: ['start', 'play', 'end'].includes(shot) };
}
