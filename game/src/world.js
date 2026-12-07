import { CONFIG as C } from './config.js';
import { makeRandom, between, clamp, distance } from './random.js';

const P = C.pitch;
const cx = P.x + P.width / 2;
const cy = P.y + P.height / 2;
export function createWorld(seed = 1) {
  const w = { rng: makeRandom(seed), seed, players: [], ball: {}, score: [0, 0], clock: C.matchLength,
    phase: 'title', previousPhase: 'playing', events: [], selected: null, goalTeam: 0,
    goalTimer: 0, elapsed: 0, clickTarget: null, lastTouch: 0, tackleFlash: 0 };
  for (let team = 0; team < 2; team++) {
    for (let i = 0; i < C.playersPerTeam; i++) {
      w.players.push({ id: team * 5 + i, team, number: i === 0 ? 1 : i + 6, keeper: i === 0,
        x: 0, y: 0, vx: 0, vy: 0, cooldown: 0, think: between(w.rng, 0.4, 1), flair: between(w.rng, -1, 1) });
    }
  }
  resetKickoff(w, 0);
  return w;
}
export function resetKickoff(w, team = 0) {
  const spots = [[0.045, 0.5], [0.25, 0.24], [0.25, 0.76], [0.43, 0.36], [0.43, 0.64]];
  for (const p of w.players) {
    const spot = spots[p.id % 5];
    p.x = P.x + (p.team === 0 ? spot[0] : 1 - spot[0]) * P.width;
    p.y = P.y + spot[1] * P.height;
    p.vx = p.vy = p.cooldown = 0;
  }
  const kicker = w.players[team * 5 + 3];
  kicker.x = cx + (team === 0 ? -24 : 24); kicker.y = cy;
  w.ball = { x: cx, y: cy, vx: 0, vy: 0, owner: null, lock: 0.35, spin: 0 };
  w.selected = w.players[3]; w.clickTarget = null;
}
export function startMatch(w) {
  w.score = [0, 0]; w.clock = C.matchLength; w.elapsed = 0;
  resetKickoff(w); w.phase = 'playing'; w.events.push('whistle');
}
export function togglePause(w) {
  if (w.phase === 'paused') w.phase = w.previousPhase;
  else if (w.phase === 'playing' || w.phase === 'goal') {
    w.previousPhase = w.phase; w.phase = 'paused';
  }
}
function nearest(w, team, point, exclude = null, outfield = false) {
  return w.players.filter(p => p.team === team && p !== exclude && (!outfield || !p.keeper))
    .sort((a, b) => distance(a, point) - distance(b, point))[0];
}
function move(p, target, speed, dt) {
  const dx = target.x - p.x, dy = target.y - p.y, d = Math.hypot(dx, dy);
  const step = Math.min(d, speed * dt);
  p.vx = d > 1 ? dx / d * step / dt : 0;
  p.vy = d > 1 ? dy / d * step / dt : 0;
  p.x += p.vx * dt; p.y += p.vy * dt;
}
function kick(w, p, target, speed) {
  const b = w.ball, dx = target.x - p.x, dy = target.y - p.y;
  const d = Math.hypot(dx, dy) || 1;
  b.owner = null; b.lock = 0.24;
  b.x = p.x + dx / d * 24; b.y = p.y + dy / d * 24;
  b.vx = dx / d * speed; b.vy = dy / d * speed;
  p.cooldown = 0.4; w.lastTouch = p.team; w.events.push('kick');
}
function action(w, passing = false, target = null) {
  const p = w.selected, b = w.ball;
  if (!p || p.cooldown > 0) return;
  if (b.owner === p || (!b.owner && distance(p, b) < 35)) {
    if (passing) {
      const mate = nearest(w, 0, p, p, true);
      kick(w, p, { x: mate.x + mate.vx * 0.25, y: mate.y + mate.vy * 0.25 }, C.passSpeed);
    } else kick(w, p, target || { x: P.x + P.width + 25, y: cy }, C.shotSpeed);
    w.clickTarget = null;
  } else if (!passing) {
    p.cooldown = 0.65; w.tackleFlash = 0.2;
    if (distance(p, b) < 58 && (!b.owner || b.owner.team !== 0)) {
      b.owner = p; b.lock = 0; w.events.push('kick');
    }
  }
}
export function handleActions(w, input) {
  if (input.pressed.has('Enter') && w.phase === 'title') startMatch(w);
  if (input.pressed.has('KeyR') && w.phase === 'fulltime') startMatch(w);
  if (input.pressed.has('KeyP') || input.pressed.has('Escape')) togglePause(w);
  for (const click of input.clicks) {
    if (w.phase === 'title' || w.phase === 'fulltime') startMatch(w);
    else if (w.phase === 'paused') togglePause(w);
    else if (w.phase === 'playing') {
      if (w.ball.owner === w.selected) action(w, false, click);
      else w.clickTarget = click;
    }
  }
  if (w.phase !== 'playing') return;
  if (input.pressed.has('Space')) action(w);
  if (input.pressed.has('KeyX')) action(w, true);
}
export function updateWorld(w, dt, keys) {
  if (w.phase === 'goal') {
    w.goalTimer -= dt;
    if (w.goalTimer <= 0) {
      resetKickoff(w, 1 - w.goalTeam); w.phase = 'playing'; w.events.push('whistle');
    }
    return;
  }
  if (w.phase !== 'playing') return;
  w.elapsed += dt; w.clock = Math.max(0, w.clock - dt);
  if (w.clock <= 0) { w.phase = 'fulltime'; w.events.push('whistle'); return; }
  w.tackleFlash = Math.max(0, w.tackleFlash - dt);
  const b = w.ball;
  b.lock = Math.max(0, b.lock - dt);
  const selected = b.owner?.team === 0 ? b.owner : nearest(w, 0, b);
  if (selected !== w.selected) w.clickTarget = null;
  w.selected = selected;
  const chasers = [nearest(w, 0, b, null, true), nearest(w, 1, b, null, true)];
  const mx = Number(keys.has('KeyD') || keys.has('ArrowRight')) - Number(keys.has('KeyA') || keys.has('ArrowLeft'));
  const my = Number(keys.has('KeyS') || keys.has('ArrowDown')) - Number(keys.has('KeyW') || keys.has('ArrowUp'));
  for (const p of w.players) {
    p.cooldown = Math.max(0, p.cooldown - dt); p.think -= dt;
    p.vx = p.vy = 0;
    const dir = p.team === 0 ? 1 : -1;
    if (p === selected && (mx || my)) {
      w.clickTarget = null;
      move(p, { x: p.x + mx * 100, y: p.y + my * 100 }, C.playerSpeed, dt);
    } else if (p === selected && w.clickTarget) {
      move(p, w.clickTarget, C.playerSpeed, dt);
      if (distance(p, w.clickTarget) < 5) w.clickTarget = null;
    } else if (p === selected && !p.keeper) {
      // The selected outfield player is entirely under the human's control.
    } else if (p.keeper) {
      const goalX = p.team === 0 ? P.x + 24 : P.x + P.width - 24;
      const danger = Math.abs(b.x - goalX) < 190;
      move(p, { x: goalX + (danger ? dir * 25 : 0), y: clamp(b.y, cy - 62, cy + 62) },
        danger ? C.keeperSpeed * 1.5 : C.keeperSpeed * 0.65, dt);
      if (danger && b.owner?.team !== p.team && b.lock <= 0 && distance(p, b) < 29 && p.cooldown <= 0) {
        b.owner = p; b.lock = 0.15; p.cooldown = 0.6; p.think = 0.45;
      }
      if (b.owner === p && p.think <= 0) {
        kick(w, p, nearest(w, p.team, { x: cx, y: cy }, p, true), C.passSpeed * 1.2); p.think = 1;
      }
    } else if (b.owner === p) {
      move(p, { x: p.team === 0 ? P.x + P.width : P.x, y: cy + p.flair * 45 }, C.aiSpeed, dt);
      if (p.think <= 0) {
        const nearGoal = p.team === 0 ? p.x > cx + 180 : p.x < cx - 180;
        if (nearGoal) kick(w, p, { x: p.team === 0 ? P.x + P.width + 30 : P.x - 30,
          y: cy + between(w.rng, -48, 48) }, C.shotSpeed * 0.9);
        else {
          const mate = nearest(w, p.team, p, p, true);
          const pressure = distance(nearest(w, 1 - p.team, p), p) < 100;
          if (pressure || w.rng() < 0.35) kick(w, p, mate, C.passSpeed);
        }
        p.think = between(w.rng, 0.65, 1.25);
      }
    } else if (p === chasers[p.team] && b.owner?.team !== p.team) {
      move(p, { x: b.x + b.vx * 0.15, y: b.y + b.vy * 0.15 }, C.aiSpeed, dt);
      if (b.owner && b.owner.team !== p.team && distance(p, b) < 30 && p.cooldown <= 0) {
        b.owner = p; b.lock = 0.1; p.cooldown = 0.8;
      }
    } else {
      const lane = (p.id % 5) % 2 === 0 ? 1 : -1;
      const supportX = b.owner?.team === p.team ? b.x + dir * (85 + (p.id % 3) * 50) : b.x - dir * 170;
      move(p, { x: clamp(supportX, P.x + 125, P.x + P.width - 125),
        y: cy + lane * (100 + 35 * Math.sin(w.elapsed * 0.5 + p.id)) }, C.aiSpeed * 0.76, dt);
    }
    p.x = clamp(p.x, P.x + 15, P.x + P.width - 15);
    p.y = clamp(p.y, P.y + 15, P.y + P.height - 15);
  }
  // Separate bodies so players cannot pile up on the ball.
  for (let i = 0; i < w.players.length; i++) for (let j = i + 1; j < w.players.length; j++) {
    const a = w.players[i], q = w.players[j], d = distance(a, q);
    if (d > 0 && d < 29) {
      const push = (29 - d) / 2, dx = (a.x - q.x) / d, dy = (a.y - q.y) / d;
      a.x += dx * push; a.y += dy * push; q.x -= dx * push; q.y -= dy * push;
    }
  }
  if (b.owner) {
    const p = b.owner;
    const mag = Math.hypot(p.vx, p.vy);
    const dx = mag > 1 ? p.vx / mag : (p.team === 0 ? 1 : -1);
    const dy = mag > 1 ? p.vy / mag : 0;
    b.x = p.x + dx * 22; b.y = p.y + dy * 22; b.vx = p.vx; b.vy = p.vy;
  } else {
    b.x += b.vx * dt; b.y += b.vy * dt;
    const drag = Math.pow(C.friction, dt * 60);
    b.vx *= drag; b.vy *= drag;
    for (const p of w.players) {
      const d = distance(p, b);
      if (d < C.playerRadius + C.ballRadius && b.lock <= 0) {
        if (Math.hypot(b.vx, b.vy) < 425 || p.keeper) {
          b.owner = p; w.lastTouch = p.team; p.think = Math.max(p.think, 0.3); break;
        }
        const dx = (b.x - p.x) / (d || 1), dy = (b.y - p.y) / (d || 1);
        b.x = p.x + dx * 23; b.y = p.y + dy * 23;
        b.vx += dx * 65; b.vy += dy * 65; b.lock = 0.08;
      }
    }
  }
  b.spin += Math.hypot(b.vx, b.vy) * dt / 30;
  const r = C.ballRadius, mouth = Math.abs(b.y - cy) < P.goalWidth / 2 - r;
  if (mouth && (b.x + r < P.x || b.x - r > P.x + P.width)) {
    w.goalTeam = b.x > cx ? 0 : 1; w.score[w.goalTeam]++;
    w.phase = 'goal'; w.goalTimer = C.goalPause; b.owner = null; w.events.push('goal'); return;
  }
  if (b.y < P.y + r || b.y > P.y + P.height - r) {
    b.y = clamp(b.y, P.y + r, P.y + P.height - r); b.vy *= -C.bounce;
    if (b.owner) b.owner = null;
  }
  if (!mouth && (b.x < P.x + r || b.x > P.x + P.width - r)) {
    b.x = clamp(b.x, P.x + r, P.x + P.width - r); b.vx *= -C.bounce;
    if (b.owner) b.owner = null;
  }
}
