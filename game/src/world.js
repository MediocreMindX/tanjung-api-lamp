// The world of Tanjung Api: one scene, six hotspots, one chain of puzzles.
// Laras must light the great lamp before the 5-minute night deadline:
//   0. look through Pak Darman's old telescope (a ship waits for the light),
//   1. talk to Pak Darman, the old fisherman (he points at the chest),
//   2. take the oil can from the porch table,
//   3. take the brass key by the cottage door,
//   4. unlock the old chest with the key, take the flint inside,
//   5. pour the oil into the lamp, then strike the flint to light it.
// Items are used by selecting them in the inventory strip and clicking a hotspot.
import { INVENTORY_SLOTS, NIGHT_SECONDS } from './config.js';

export const EVENT_PICKUP = 1;
export const EVENT_UNLOCK = 2;
export const EVENT_SPARK = 4;
export const EVENT_POUR = 8;
export const EVENT_WIN = 16;
export const EVENT_OVER = 32;
export const EVENT_TALK = 64;

export const ITEM_OIL = 'oil';
export const ITEM_KEY = 'key';
export const ITEM_FLINT = 'flint';

export const ITEMS = {
  [ITEM_OIL]: { name: 'Oil Can', hint: 'Full of lamp oil' },
  [ITEM_KEY]: { name: 'Brass Key', hint: 'Opens the old chest' },
  [ITEM_FLINT]: { name: 'Flint', hint: 'Strikes a spark' },
};

/** Hotspots in the painted scene: rect, label, and what it is. */
export const HOTSPOTS = [
  { id: 'oil', label: 'Oil Can', x: 268, y: 492, w: 64, h: 58 },
  { id: 'key', label: 'Brass Key', x: 316, y: 436, w: 38, h: 48 },
  { id: 'scope', label: 'Old Telescope', x: 536, y: 420, w: 76, h: 110 },
  { id: 'fisherman', label: 'Pak Darman', x: 812, y: 428, w: 128, h: 128 },
  { id: 'chest', label: 'Old Chest', x: 428, y: 540, w: 96, h: 72 },
  { id: 'lamp', label: 'The Great Lamp', x: 1004, y: 118, w: 96, h: 96 },
];

export function createWorld() {
  const state = freshState();

  function freshState() {
    return {
      screen: 'title',
      timeLeft: NIGHT_SECONDS,
      inventory: [],
      selected: null,
      flags: { talked: false, scoped: false, oilTaken: false, keyTaken: false, chestOpen: false, flintTaken: false, lampOiled: false, lampLit: false },
      dialogue: null,
      hint: 'Light the great lamp before nightfall.',
      steps: 0,
      hover: null,
      anim: 0,
      won: false,
    };
  }

  function say(speaker, text) {
    state.dialogue = { speaker, text };
  }

  function take(item) {
    if (!state.inventory.includes(item)) state.inventory.push(item);
  }

  function has(item) {
    return state.inventory.includes(item);
  }

  /** Click a hotspot; returns an event bitmask for sounds. */
  function clickHotspot(id) {
    let ev = 0;
    state.steps += 1;
    if (id === 'oil') {      if (!state.flags.oilTaken) {
        state.flags.oilTaken = true;
        take(ITEM_OIL);
        ev |= EVENT_PICKUP;
        say('Laras', 'The oil can — full and heavy. The lamp drinks a lot on storm nights.');
      } else {
        say('Laras', 'The table is empty now. The oil is in my bag.');
      }
    } else if (id === 'key') {
      if (!state.flags.keyTaken) {
        state.flags.keyTaken = true;
        take(ITEM_KEY);
        ev |= EVENT_PICKUP;
        say('Laras', 'The brass key. It should open the old chest by the wall.');
      } else {
        say('Laras', 'The hook is bare. The key is with me.');
      }
    } else if (id === 'scope') {
      if (!state.flags.scoped) {
        state.flags.scoped = true;
        ev |= EVENT_TALK;
        say('Laras', 'Through the old telescope — a ship, far out, waiting for our light. One more reason the lamp must burn tonight.');
      } else {
        say('Laras', 'The ship is still out there, waiting for the lamp.');
      }
    } else if (id === 'fisherman') {
      state.flags.talked = true;
      ev |= EVENT_TALK;
      if (!state.flags.chestOpen) {
        say('Pak Darman', 'Night comes fast, Laras. The lamp must burn before dark — or the boats will miss the cape. My flint is in the old chest. The key hangs by the door.');
      } else if (!state.flags.lampLit) {
        say('Pak Darman', 'Oil first, then the spark, child. The lamp is waiting.');
      } else {
        say('Pak Darman', 'There she burns! The cape is safe tonight, Laras.');
      }
    } else if (id === 'chest') {
      if (!state.flags.chestOpen) {
        if (state.selected === ITEM_KEY || has(ITEM_KEY)) {
          state.flags.chestOpen = true;
          ev |= EVENT_UNLOCK;
          say('Laras', 'The key turns! Inside — Pak Darman’s old flint. It still sparks, I can tell.');
        } else {
          say('Laras', 'Locked tight. I need a brass key for this chest.');
        }
      } else if (!state.flags.flintTaken) {
        state.flags.flintTaken = true;
        take(ITEM_FLINT);
        ev |= EVENT_PICKUP;
        say('Laras', 'The flint! Cold, grey and ready. One good strike and the lamp will catch.');
      } else {
        say('Laras', 'The chest is empty now — just old rope and the smell of the sea.');
      }
    } else if (id === 'lamp') {
      if (!state.flags.lampOiled) {
        if (state.selected === ITEM_OIL || has(ITEM_OIL)) {
          state.flags.lampOiled = true;
          state.inventory = state.inventory.filter((i) => i !== ITEM_OIL);
          if (state.selected === ITEM_OIL) state.selected = null;
          ev |= EVENT_POUR;
          say('Laras', 'Oil in the lamp, glug by glug. Now a spark — the flint!');
        } else {
          say('Laras', 'The lamp is dry as bone. It needs oil first — the can is on the porch table.');
        }
      } else if (!state.flags.lampLit) {
        if (state.selected === ITEM_FLINT || has(ITEM_FLINT)) {
          state.flags.lampLit = true;
          state.won = true;
          state.screen = 'win';
          ev |= EVENT_SPARK | EVENT_WIN;
          say('Laras', 'It catches! The lamp of Tanjung Api burns again!');
        } else {
          say('Laras', 'The wick is oiled and waiting. I need the flint to strike a spark.');
        }
      }
    }
    return ev;
  }

  function hotspotAt(x, y) {
    for (const h of HOTSPOTS) {
      if (x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h) return h;
    }
    return null;
  }

  function selectSlot(index) {
    if (index < 0 || index >= INVENTORY_SLOTS) return;
    const item = state.inventory[index];
    if (!item) { state.selected = null; return; }
    state.selected = state.selected === item ? null : item;
  }

  function start() {
    const keep = state;
    Object.assign(state, freshState());
    state.screen = 'play';
    state.anim = keep.anim;
    say('Laras', 'Five minutes of dusk left. Oil, key, flint — then the lamp.');
  }

  function step(dt) {
    state.anim += dt;
    if (state.screen !== 'play') return 0;
    state.timeLeft -= dt;
    if (state.timeLeft <= 0) {
      state.timeLeft = 0;
      state.screen = 'over';
      return EVENT_OVER;
    }
    return 0;
  }

  /** Score: a base for finishing, plus two points per second of dusk spared, plus 25 for spotting the ship through the telescope. */
  function score() {
    return state.won ? 100 + Math.round(state.timeLeft) * 2 + (state.flags.scoped ? 25 : 0) : 0;
  }

  return { state, clickHotspot, hotspotAt, selectSlot, start, step, score, freshState };
}
