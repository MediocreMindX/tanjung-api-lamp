// The screenshot scenes behind ?shot=start|play|end. Each one drives the real
// game forward with the same clicks a player would make, so every frame is
// what a short game really looks like, and the same seed always gives the
// same frame.
import { NIGHT_SECONDS } from './config.js';

function act(world, id) {
  world.clickHotspot(id);
}

export function stageShot(name, world) {
  const state = world.state;
  if (name === 'play') {
    world.start();
    // Mid-game: oil can and brass key in the bag, the telescope's ship
    // spotted, Pak Darman's hint on screen, hovering over the telescope.
    act(world, 'oil');
    act(world, 'key');
    act(world, 'fisherman');
    act(world, 'scope');
    state.hover = 'scope';
    state.timeLeft = 232;
    return { screen: 'play' };
  }
  if (name === 'end') {
    world.start();
    // The full winning path, played for real: talk, oil, key, unlock the
    // chest, take the flint, pour the oil, strike the flint.
    act(world, 'fisherman');
    act(world, 'oil');
    act(world, 'key');
    world.selectSlot(1);
    act(world, 'chest');
    act(world, 'chest');
    world.selectSlot(0);
    act(world, 'lamp');
    world.selectSlot(1);
    act(world, 'lamp');
    state.timeLeft = 187;
    return { screen: 'win' };
  }
  // Start: the title screen over the painted scene, dusk just settling.
  world.start();
  state.screen = 'title';
  state.timeLeft = NIGHT_SECONDS;
  return { screen: 'title' };
}
