// Mouse + keyboard input for the game: clicks (with the canvas position),
// number keys 1-4 to pick an inventory slot, Space/Enter to confirm,
// Escape to close a dialogue or clear a selection, R to restart, M to mute.
export const ACTION_CONFIRM = 1;
export const ACTION_RESTART = 2;
export const ACTION_PAUSE = 4;
export const ACTION_MUTE = 8;
export const ACTION_DISMISS = 16;

export function createInput(canvas) {
  let actions = 0;
  let click = null;
  let slot = -1;
  let mouse = { x: 0, y: 0, inside: false };

  function toGame(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((clientX - rect.left) / rect.width) * 1280,
      y: ((clientY - rect.top) / rect.height) * 720,
    };
  }

  canvas.addEventListener('click', (e) => {
    click = toGame(e.clientX, e.clientY);
  });
  canvas.addEventListener('mousemove', (e) => {
    mouse = { ...toGame(e.clientX, e.clientY), inside: true };
  });
  canvas.addEventListener('mouseleave', () => { mouse.inside = false; });

  window.addEventListener('keydown', (e) => {
    if (e.key === ' ' || e.key === 'Enter') actions |= ACTION_CONFIRM;
    else if (e.key === 'r' || e.key === 'R') actions |= ACTION_RESTART;
    else if (e.key === 'p' || e.key === 'P' || e.key === 'Escape') actions |= ACTION_PAUSE;
    else if (e.key === 'm' || e.key === 'M') actions |= ACTION_MUTE;
    else if (e.key === 'Escape') actions |= ACTION_DISMISS;
    else if (e.key >= '1' && e.key <= '4') slot = Number(e.key) - 1;
    if (e.key === ' ') e.preventDefault();
  });

  return {
    takeActions() { const a = actions; actions = 0; return a; },
    takeClick() { const c = click; click = null; return c; },
    takeSlot() { const s = slot; slot = -1; return s; },
    mouse() { return mouse; },
  };
}
