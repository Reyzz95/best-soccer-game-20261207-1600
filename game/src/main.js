import { createInput } from './input.js';
import { handleActions, updateWorld, togglePause } from './world.js';
import { render } from './render.js';
import { stagedWorld } from './shots.js';

const canvas = document.querySelector('#game');
const ctx = canvas.getContext('2d');
const { world, staged } = stagedWorld();
let audio;
function unlockAudio() {
  const Audio = window.AudioContext || window.webkitAudioContext;
  if (!Audio) return;
  if (!audio) audio = new Audio();
  if (audio.state === 'suspended') audio.resume().catch(() => {});
}
function tone(frequency, at, duration, volume = 0.08, type = 'sine') {
  const oscillator = audio.createOscillator(), gain = audio.createGain();
  oscillator.type = type; oscillator.frequency.setValueAtTime(frequency, at);
  gain.gain.setValueAtTime(0.0001, at);
  gain.gain.exponentialRampToValueAtTime(volume, at + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, at + duration);
  oscillator.connect(gain); gain.connect(audio.destination);
  oscillator.start(at); oscillator.stop(at + duration + 0.02);
}
function sounds() {
  for (const event of world.events.splice(0)) {
    if (!audio || audio.state !== 'running') continue;
    const now = audio.currentTime;
    if (event === 'kick') tone(155, now, 0.085, 0.12, 'triangle');
    if (event === 'whistle') {
      tone(1760, now, 0.15, 0.045); tone(2093, now + 0.18, 0.28, 0.045);
    }
    if (event === 'goal') [392, 494, 587, 784, 988].forEach((f, i) => tone(f, now + i * 0.11, 0.3, 0.075, 'triangle'));
  }
}
const input = createInput(canvas, unlockAudio);
let last = null, accumulator = 0;
// Render staging before simulation advances, including before the first animation frame.
render(ctx, world);
if (staged) window.__shotReady = true;
function frame(now) {
  const dt = last === null ? 0 : Math.min((now - last) / 1000, 0.08); last = now;
  if (input.pressed.has('BlurPause') && ['playing', 'goal'].includes(world.phase)) togglePause(world);
  handleActions(world, input); input.flush();
  accumulator += dt;
  while (accumulator >= 1 / 120) { updateWorld(world, 1 / 120, input.held); accumulator -= 1 / 120; }
  sounds(); render(ctx, world); requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
