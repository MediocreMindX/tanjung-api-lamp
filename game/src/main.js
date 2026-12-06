// Boot and the one loop: the world advances in fixed 1/60 s steps, input is
// read every frame, and the renderer paints what is there. The game moves
// between four screens: title, play, win and game over.
//
// ?shot=start|play|end stages that scene instead of running the loop, paints
// it twice, exports the frame as a 1280x720 JPEG download and sets
// window.__shotReady for a screenshot.
import { BEST_KEY, STEP } from './config.js';
import { createWorld, EVENT_OVER, EVENT_PICKUP, EVENT_POUR, EVENT_SPARK, EVENT_TALK, EVENT_UNLOCK, EVENT_WIN } from './world.js';
import { ACTION_CONFIRM, ACTION_MUTE, ACTION_RESTART, createInput } from './input.js';
import { createRenderer, SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE, SCREEN_WIN } from './render.js';
import { createAudio } from './audio.js';
import { stageShot } from './shots.js';

const MAX_FRAME = 0.25;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const world = createWorld();
const renderer = createRenderer(canvas);
const audio = createAudio();

function readBest() {
  try {
    return Number.parseInt(window.localStorage.getItem(BEST_KEY) ?? '0', 10) || 0;
  } catch {
    return 0;
  }
}

function saveBest(value) {
  try {
    window.localStorage.setItem(BEST_KEY, String(value));
  } catch {
    // Storage can be off (private windows): the best then lasts this visit only.
  }
}

const SHOT_FILES = { start: '1-start.jpg', play: '2-play.jpg', end: '3-end.jpg' };

/** Export the rendered frame as a 1280x720 JPEG download, so the maker can
 *  capture the shot in a real browser: the pixels are the browser's own
 *  render of the game canvas, downscaled to exactly 1280x720. */
function exportShot(name) {
  try {
    const out = document.createElement('canvas');
    out.width = 1280;
    out.height = 720;
    const octx = out.getContext('2d');
    octx.drawImage(canvas, 0, 0, 1280, 720);
    out.toBlob((blob) => {
      if (!blob) return;
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = SHOT_FILES[name] || 'shot.jpg';
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 5000);
    }, 'image/jpeg', 0.85);
  } catch {
    // Download unavailable: the frame is still on screen.
  }
}

function runShot(name) {
  const scene = stageShot(name, world);
  let painted = 0;
  function paint() {
    renderer.draw(world.state, scene.screen, scene.screen === 'win' ? world.score() : readBest());
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else {
      exportShot(name);
      window.__shotReady = true;
    }
  }
  requestAnimationFrame(paint);
}

function runGame() {
  const input = createInput(canvas);
  let screen = SCREEN_TITLE;
  let best = readBest();
  let accumulator = 0;
  let last = performance.now();

  function announce(message) {
    status.textContent = message;
  }

  function startGame() {
    world.start();
    accumulator = 0;
    screen = SCREEN_PLAY;
    announce('Playing. Light the great lamp before nightfall.');
  }

  function endGame(won) {
    screen = won ? SCREEN_WIN : SCREEN_OVER;
    if (won) {
      const left = Math.round(world.state.timeLeft);
      if (left > best) {
        best = left;
        saveBest(best);
      }
      audio.win();
      announce(`The lamp burns! Finished with ${left} seconds of dusk to spare.`);
    } else {
      audio.lose();
      announce('Night fell. The lamp stayed cold. Press R to try again.');
    }
  }

  function playEvent(ev) {
    if (ev & EVENT_PICKUP) audio.pickup();
    if (ev & EVENT_UNLOCK) audio.unlockChest();
    if (ev & EVENT_POUR) audio.pour();
    if (ev & EVENT_SPARK) audio.spark();
    if (ev & EVENT_TALK) audio.click();
  }

  function handleClick(click) {
    if (!click) return;
    audio.unlock();
    if (screen === SCREEN_TITLE) { startGame(); return; }
    if (screen === SCREEN_WIN || screen === SCREEN_OVER) { startGame(); return; }
    if (screen !== SCREEN_PLAY) return;
    const state = world.state;
    // Inventory strip first (bottom 64 px, slots from x=180).
    if (click.y >= 656) {
      for (let i = 0; i < 4; i += 1) {
        const x = 180 + i * 84;
        if (click.x >= x && click.x <= x + 68 && click.y >= 666 && click.y <= 710) {
          world.selectSlot(i);
          audio.click();
          return;
        }
      }
      state.dialogue = null;
      return;
    }
    const hot = world.hotspotAt(click.x, click.y);
    if (hot) {
      const ev = world.clickHotspot(hot.id);
      playEvent(ev);
      if (ev & EVENT_WIN) endGame(true);
      return;
    }
    // Clicking empty scenery dismisses the dialogue.
    state.dialogue = null;
  }

  function frame(now) {
    requestAnimationFrame(frame);
    accumulator += Math.min((now - last) / 1000, MAX_FRAME);
    last = now;
    const actions = input.takeActions();
    const click = input.takeClick();
    const slot = input.takeSlot();
    if (slot >= 0 && screen === SCREEN_PLAY) world.selectSlot(slot);
    if (click) handleClick(click);
    if (actions & ACTION_MUTE) audio.toggleMute();
    if (actions & ACTION_RESTART && screen !== SCREEN_TITLE) startGame();
    else if (actions & ACTION_CONFIRM && (screen === SCREEN_TITLE || screen === SCREEN_WIN || screen === SCREEN_OVER)) {
      audio.unlock();
      startGame();
    }
    // Hover tracking for hotspot glow.
    const m = input.mouse();
    const state = world.state;
    state.hover = m.inside && screen === SCREEN_PLAY ? (world.hotspotAt(m.x, m.y) || {}).id || null : null;
    if (screen === SCREEN_TITLE || screen === SCREEN_PLAY) {
      while (accumulator >= STEP && (screen === SCREEN_TITLE || screen === SCREEN_PLAY)) {
        const ev = world.step(STEP);
        accumulator -= STEP;
        if (ev & EVENT_OVER) endGame(false);
      }
    } else accumulator = 0;
    renderer.draw(state, screen, screen === SCREEN_WIN ? world.score() : best);
  }

  document.addEventListener('visibilitychange', () => {
    if (document.hidden && screen === SCREEN_PLAY) {
      // The clock keeps running in real play; nothing to pause for a
      // point-and-click game, so the tab simply stops painting.
    }
  });

  announce('The Lamp of Tanjung Api. Press Space or click to begin.');
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();
