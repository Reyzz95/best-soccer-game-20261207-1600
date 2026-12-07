import { CONFIG as C } from './config.js';
const P = C.pitch;
const ink = '#102e36', paper = '#f1f0dc', mint = '#c7f37c', muted = '#91acae';
function rect(ctx, x, y, w, h, fill, radius = 0) {
  ctx.fillStyle = fill; ctx.beginPath(); ctx.roundRect(x, y, w, h, radius); ctx.fill();
}
function text(ctx, value, x, y, size = 16, color = paper, weight = 500, align = 'left') {
  ctx.font = `${weight} ${size}px "Arial", sans-serif`; ctx.fillStyle = color;
  ctx.textAlign = align; ctx.textBaseline = 'middle'; ctx.fillText(value, x, y);
}
function line(ctx, x1, y1, x2, y2, color, width = 1) {
  ctx.strokeStyle = color; ctx.lineWidth = width; ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
}
function circle(ctx, x, y, r, fill, stroke, width = 1) {
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = width; ctx.stroke(); }
}
function crest(ctx, x, y, team, scale = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(scale, scale);
  const color = C.teams[team].color;
  ctx.beginPath(); ctx.moveTo(-18, -23); ctx.lineTo(18, -23); ctx.lineTo(18, 4);
  ctx.quadraticCurveTo(18, 17, 0, 25); ctx.quadraticCurveTo(-18, 17, -18, 4); ctx.closePath();
  ctx.fillStyle = color; ctx.fill();
  if (team === 0) {
    line(ctx, 0, -14, 0, 13, ink, 3); line(ctx, -10, -3, 10, -3, ink, 3);
    ctx.beginPath(); ctx.arc(0, 2, 11, 0.1, Math.PI - 0.1); ctx.strokeStyle = ink; ctx.lineWidth = 3; ctx.stroke();
    circle(ctx, 0, -14, 3, color, ink, 2);
  } else {
    ctx.beginPath(); ctx.moveTo(2, -15); ctx.lineTo(-11, 4); ctx.lineTo(-2, 3);
    ctx.lineTo(-4, 16); ctx.lineTo(12, -5); ctx.lineTo(3, -4); ctx.closePath(); ctx.fillStyle = ink; ctx.fill();
  }
  ctx.restore();
}
function trophy(ctx, x, y, scale = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(scale, scale);
  circle(ctx, 0, 0, 100, '#254b4d');
  for (let i = 0; i < 12; i++) {
    const a = i * Math.PI / 6;
    line(ctx, Math.cos(a) * 115, Math.sin(a) * 115, Math.cos(a) * 122, Math.sin(a) * 122, '#628079', 2);
  }
  ctx.strokeStyle = mint; ctx.lineWidth = 8;
  ctx.beginPath(); ctx.moveTo(-44, -45); ctx.lineTo(-66, -45); ctx.quadraticCurveTo(-76, 12, -34, 15);
  ctx.moveTo(44, -45); ctx.lineTo(66, -45); ctx.quadraticCurveTo(76, 12, 34, 15); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-43, -60); ctx.lineTo(43, -60); ctx.lineTo(35, 4);
  ctx.quadraticCurveTo(30, 30, 0, 34); ctx.quadraticCurveTo(-30, 30, -35, 4); ctx.closePath(); ctx.fillStyle = mint; ctx.fill();
  rect(ctx, -6, 27, 12, 30, mint); rect(ctx, -31, 55, 62, 11, mint, 3);
  text(ctx, '★', 0, -17, 36, ink, 800, 'center');
  ctx.restore();
}
function pitch(ctx) {
  rect(ctx, 0, 137, 1280, 510, '#143c40');
  // Abstract terrace seats, drawn from a fixed grid with no visual randomness.
  for (let y = 145; y < 645; y += 17) for (let x = 18; x < 1270; x += 17) {
    if (x < 65 || x > 1215) rect(ctx, x, y, 8, 5, (x + y) % 3 === 0 ? '#426160' : '#264d4e', 1);
  }
  rect(ctx, 86, 156, 1108, 478, '#092c30', 5);
  rect(ctx, P.x, P.y, P.width, P.height, '#2d796b');
  for (let i = 0; i < 10; i++) if (i % 2 === 0) rect(ctx, P.x + i * 108, P.y, 108, P.height, '#32816f');
  const white = '#a7cfb2';
  ctx.strokeStyle = white; ctx.lineWidth = 2; ctx.strokeRect(P.x, P.y, P.width, P.height);
  line(ctx, 640, P.y, 640, 620, white, 2);
  circle(ctx, 640, 395, 65, null, white, 2); circle(ctx, 640, 395, 3, white);
  for (const left of [true, false]) {
    const gx = left ? 70 : 1180;
    rect(ctx, gx, 324, 30, 142, '#bcc9bb');
    for (let xx = gx + 4; xx < gx + 30; xx += 7) line(ctx, xx, 325, xx, 465, '#617d76');
    for (let yy = 329; yy < 466; yy += 9) line(ctx, gx + 1, yy, gx + 29, yy, '#617d76');
    ctx.strokeStyle = '#ecf0d7'; ctx.lineWidth = 3; ctx.strokeRect(gx, 324, 30, 142);
    ctx.strokeStyle = white; ctx.lineWidth = 2;
    ctx.strokeRect(left ? 100 : 1035, 267, 145, 256);
    ctx.strokeRect(left ? 100 : 1124, 326, 56, 138);
    circle(ctx, left ? 204 : 1076, 395, 3, white);
    ctx.beginPath(); ctx.arc(left ? 204 : 1076, 395, 65, left ? -1.0 : Math.PI - 1, left ? 1.0 : Math.PI + 1); ctx.stroke();
  }
  for (const x of [100, 1180]) for (const y of [170, 620]) {
    ctx.beginPath(); ctx.arc(x, y, 12, x === 100 ? (y === 170 ? 0 : -Math.PI / 2) : (y === 170 ? Math.PI / 2 : Math.PI),
      x === 100 ? (y === 170 ? Math.PI / 2 : 0) : (y === 170 ? Math.PI : Math.PI * 1.5)); ctx.stroke();
  }
}
function player(ctx, p, selected, w) {
  const colors = C.teams[p.team];
  ctx.save(); ctx.translate(p.x, p.y);
  ctx.beginPath(); ctx.ellipse(2, 12, 18, 7, 0, 0, Math.PI * 2); ctx.fillStyle = '#133f3c80'; ctx.fill();
  if (selected) {
    circle(ctx, 0, 0, w.tackleFlash > 0 ? 32 : 23, null, mint, 2);
    ctx.beginPath(); ctx.moveTo(-5, -34); ctx.lineTo(5, -34); ctx.lineTo(0, -27); ctx.closePath(); ctx.fillStyle = mint; ctx.fill();
  }
  circle(ctx, 0, 0, C.playerRadius, p.keeper ? colors.keeper : colors.color, '#113c46', 2.5);
  line(ctx, -10, -8, -6, -12, '#ffffff80', 2);
  text(ctx, p.number, 0, 1, 12, ink, 800, 'center');
  ctx.restore();
}
function ball(ctx, b) {
  ctx.save(); ctx.translate(b.x, b.y);
  circle(ctx, 2, 5, 8, '#12382f75'); circle(ctx, 0, 0, 7, '#fffbe3', '#153c3c', 1.5);
  ctx.rotate(b.spin); ctx.beginPath();
  for (let i = 0; i < 5; i++) { const a = i * Math.PI * 2 / 5; ctx.lineTo(Math.cos(a) * 3.1, Math.sin(a) * 3.1); }
  ctx.closePath(); ctx.fillStyle = ink; ctx.fill(); ctx.restore();
}
function chrome(ctx, w) {
  rect(ctx, 0, 0, 1280, 137, '#0e282f');
  rect(ctx, 40, 32, 40, 40, mint, 10); text(ctx, 'H', 60, 53, 27, ink, 900, 'center');
  text(ctx, 'HARBOR CUP', 94, 47, 20, paper, 800);
  text(ctx, 'FIVE A SIDE. ALL TO PLAY FOR.', 94, 70, 10, muted, 700);
  rect(ctx, 412, 24, 456, 72, '#193941', 12);
  crest(ctx, 447, 60, 0, 0.6); text(ctx, 'HARBOR', 476, 60, 14, paper, 700);
  text(ctx, `${w.score[0]}  :  ${w.score[1]}`, 640, 60, 32, paper, 800, 'center');
  text(ctx, 'EMBER', 804, 60, 14, paper, 700, 'right'); crest(ctx, 834, 60, 1, 0.6);
  const seconds = Math.max(0, Math.ceil(w.clock));
  rect(ctx, 920, 32, 116, 52, mint, 8);
  text(ctx, `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`, 978, 59, 27, ink, 800, 'center');
  circle(ctx, 1080, 49, 3, mint); text(ctx, 'LOCAL MATCH', 1092, 49, 11, muted, 700);
  text(ctx, 'P  /  PAUSE', 1077, 72, 11, paper, 700);
  text(ctx, 'HARBOR ARENA', 100, 119, 11, muted, 700);
  text(ctx, 'BLUE ATTACKS →', 640, 119, 11, '#86c6d2', 700, 'center');
  text(ctx, '02 MIN  /  05 A SIDE', 1180, 119, 11, muted, 700, 'right');
  rect(ctx, 0, 647, 1280, 73, '#0e282f');
  const keys = [['WASD / ↑↓←→', 'MOVE', 100], ['SPACE', 'SHOOT / TACKLE', 359], ['X', 'PASS', 657], ['CLICK', 'MOVE / AIM SHOT', 828]];
  for (const [key, label, x] of keys) {
    const size = key.length > 9 ? 126 : key.length * 8 + 20;
    rect(ctx, x, 669, size, 27, '#25434a', 5); text(ctx, key, x + size / 2, 683, 11, paper, 700, 'center');
    text(ctx, label, x + size + 11, 683, 10, muted, 700);
  }
  text(ctx, '01', 1180, 683, 12, mint, 700, 'right');
}
function scrim(ctx) { rect(ctx, 0, 137, 1280, 510, '#061f29bb'); }
function title(ctx) {
  scrim(ctx);
  rect(ctx, 174, 189, 932, 410, '#071f2855', 18);
  rect(ctx, 166, 181, 948, 410, paper, 16);
  rect(ctx, 768, 181, 346, 410, '#173b42', 16);
  rect(ctx, 768, 181, 20, 410, '#173b42');
  text(ctx, 'THE WATERFRONT DERBY', 208, 222, 12, '#52716f', 800);
  text(ctx, 'HARBOR', 204, 283, 67, ink, 900);
  text(ctx, 'CUP', 204, 348, 67, ink, 900);
  rect(ctx, 397, 326, 73, 27, '#d9e2c4', 4); text(ctx, '5 v 5', 433, 340, 14, ink, 800, 'center');
  text(ctx, 'Small pitch. Big moments.', 208, 404, 23, ink, 600);
  text(ctx, 'Two minutes to make the harbor yours.', 208, 436, 16, '#58716c');
  rect(ctx, 208, 476, 512, 62, ink, 8);
  text(ctx, 'Press Enter to kick off', 464, 507, 19, mint, 700, 'center');
  text(ctx, 'OR CLICK TO PLAY  ·  CONTROLS BELOW', 464, 559, 10, '#658079', 700, 'center');
  trophy(ctx, 941, 343, 0.84);
  line(ctx, 806, 466, 1075, 466, '#3d5d5d');
  crest(ctx, 823, 510, 0, 0.56); text(ctx, 'Harbor FC', 847, 501, 15, paper, 700);
  text(ctx, 'YOU', 847, 522, 9, mint, 700);
  crest(ctx, 823, 556, 1, 0.56); text(ctx, 'Ember United', 847, 550, 15, paper, 700);
  text(ctx, 'THE RIVAL', 847, 571, 9, '#abbfba', 700);
}
function end(ctx, w) {
  scrim(ctx);
  rect(ctx, 282, 181, 716, 410, paper, 16);
  text(ctx, 'HARBOR CUP  /  FULL TIME', 640, 218, 12, '#5b7770', 800, 'center');
  const win = w.score[0] > w.score[1], draw = w.score[0] === w.score[1];
  text(ctx, draw ? 'HONORS EVEN.' : win ? 'THE HARBOR IS YOURS.' : 'EMBER TAKES THE CUP.', 640, 270, 32, ink, 900, 'center');
  crest(ctx, 415, 359, 0, 1.15); crest(ctx, 865, 359, 1, 1.15);
  text(ctx, `${w.score[0]}  :  ${w.score[1]}`, 640, 357, 72, ink, 800, 'center');
  text(ctx, 'HARBOR FC', 415, 411, 13, ink, 800, 'center'); text(ctx, 'EMBER UNITED', 865, 411, 13, ink, 800, 'center');
  text(ctx, draw ? 'A point of pride for both sides.' : win ? 'A little teamwork. A lot of heart.' : 'There is always another derby.', 640, 453, 17, '#5b7770', 500, 'center');
  rect(ctx, 443, 487, 394, 57, ink, 8);
  text(ctx, 'PLAY AGAIN   →', 640, 516, 17, mint, 800, 'center');
  text(ctx, 'PRESS R OR CLICK TO RESTART', 640, 568, 10, '#658079', 700, 'center');
}
export function render(ctx, w) {
  ctx.clearRect(0, 0, C.width, C.height); pitch(ctx);
  if (w.clickTarget && w.phase === 'playing') {
    circle(ctx, w.clickTarget.x, w.clickTarget.y, 8, null, mint, 1.5);
    line(ctx, w.selected.x, w.selected.y, w.clickTarget.x, w.clickTarget.y, '#c7f37c55');
  }
  for (const p of [...w.players].sort((a, b) => a.y - b.y)) player(ctx, p, p === w.selected, w);
  ball(ctx, w.ball); chrome(ctx, w);
  if (w.phase === 'title') title(ctx);
  if (w.phase === 'fulltime') end(ctx, w);
  if (w.phase === 'paused') {
    scrim(ctx); rect(ctx, 420, 276, 440, 235, paper, 14);
    text(ctx, 'TAKE A BREATHER', 640, 320, 12, '#5b7770', 800, 'center');
    text(ctx, 'PAUSED', 640, 375, 52, ink, 900, 'center');
    text(ctx, 'P, Esc or click to get back on the pitch', 640, 455, 16, '#5b7770', 500, 'center');
  }
  if (w.phase === 'goal') {
    rect(ctx, 0, 137, 1280, 510, w.goalTimer > 1.8 ? '#c7f37c55' : '#071f2855');
    rect(ctx, 369, 306, 542, 179, ink, 12);
    text(ctx, 'GOOOAL!', 640, 365, 57, mint, 900, 'center');
    text(ctx, `${C.teams[w.goalTeam].name.toUpperCase()}  ·  ${w.score[0]} – ${w.score[1]}`, 640, 439, 19, paper, 700, 'center');
  }
}
