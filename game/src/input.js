export function createInput(canvas, onGesture) {
  const held = new Set(), pressed = new Set(), clicks = [];
  const controlKeys = new Set(['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space', 'Enter', 'Escape', 'KeyP', 'KeyR', 'KeyX', 'KeyW', 'KeyA', 'KeyS', 'KeyD']);
  window.addEventListener('keydown', e => {
    if (controlKeys.has(e.code)) { e.preventDefault(); onGesture(); }
    if (!held.has(e.code)) pressed.add(e.code);
    held.add(e.code);
  });
  window.addEventListener('keyup', e => held.delete(e.code));
  window.addEventListener('blur', () => {
    held.clear(); pressed.clear(); pressed.add('BlurPause');
  });
  canvas.addEventListener('pointerdown', e => {
    e.preventDefault(); onGesture(); canvas.focus();
    const rect = canvas.getBoundingClientRect();
    clicks.push({ x: (e.clientX - rect.left) * canvas.width / rect.width,
      y: (e.clientY - rect.top) * canvas.height / rect.height });
  });
  return { held, pressed, clicks, flush() { pressed.clear(); clicks.length = 0; } };
}
