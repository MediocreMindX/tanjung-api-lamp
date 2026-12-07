# tanjung-api-lamp

[![make.fun · best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/MediocreMindX/tanjung-api-lamp/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/MediocreMindX/tanjung-api-lamp/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)

**The Lamp of Tanjung Api** — an original point-and-click adventure in one painted scene. Laras, a young lighthouse keeper on a foggy Javanese coast, has five minutes of dusk left to light the great lamp before nightfall, or the fishing boats will miss the cape.

Talk to Pak Darman, the old fisherman on the jetty. Look through his old telescope — a ship waits out at sea for the light. Take the oil can from the porch table and the brass key by the cottage door. Unlock the old chest for the flint. Pour the oil into the lamp, strike the spark — and watch the beam sweep the sea. Six hotspots, one chain of puzzles, and a bonus for spotting the ship.

Everything is drawn in code on a 2D canvas (no images, no WebGL, no network): the dusk sky, the sea, the lighthouse, the cottage, Laras and Pak Darman. Sounds are synthesized with WebAudio. The game is complete: title screen, a 5-minute night deadline, an inventory strip, dialogue, a win screen and a game-over screen.

## Run it

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Play it locally with `node serve.ts`, then open http://localhost:8080. Controls: mouse to click hotspots and inventory, keys 1-4 to hold an inventory item, Space/Enter to start, R to restart, M to mute.

Screenshots are taken with `?shot=start|play|end` — each stages a real scene by playing the game's own rules forward, then exports the rendered frame as a 1280×720 JPEG.
