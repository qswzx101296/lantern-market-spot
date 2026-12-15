// Screenshot staging behind ?shot=start|play|play2|end (see shots.json).
// Each scene puts the real game into a representative state — menu over the
// first picture, mid-hunt with three differences ringed and four remaining,
// the harbour level in progress, and the final results card — then freezes
// the animation clock so the same seed always renders the same frame.

import { SCREEN } from './game.js';
import { LEVELS } from './levels.js';

/** Mark differences found by id, as if the player had clicked them. */
function markFound(game, ids) {
  for (const id of ids) game.found.add(id);
  const last = game.level.differences.find((d) => d.id === ids[ids.length - 1]);
  if (last) game.lastFoundLabel = last.label;
}

/**
 * Stage `name` on `game` and return the frozen animation time to render at.
 * Unknown names fall back to the start (menu) scene.
 */
export function stageShot(name, game) {
  if (name === 'play') {
    game.startGame();
    markFound(game, ['moon', 'lantern', 'sign']);
    game.elapsed = 78;
    game.mistakes = 1;
    game.penaltySeconds = 5;
    game.hintsLeft = 2;
    game.hintsUsed = 1;
    return 2.4;
  }
  if (name === 'play2') {
    game.startLevel(1);
    markFound(game, ['sail', 'sign', 'lantern']);
    game.elapsed = 54;
    game.mistakes = 0;
    return 3.1;
  }
  if (name === 'end') {
    game.levelIndex = LEVELS.length - 1;
    game.resetLevelState();
    markFound(game, LEVELS[2].differences.map((d) => d.id));
    game.levelResults = [
      { score: 905, stars: 3, seconds: 96, mistakes: 1, hintsUsed: 1 },
      { score: 968, stars: 3, seconds: 81, mistakes: 0, hintsUsed: 1 },
      { score: 842, stars: 2, seconds: 124, mistakes: 2, hintsUsed: 1 },
    ];
    game.totalScore = game.levelResults.reduce((sum, r) => sum + r.score, 0);
    game.elapsed = 119;
    game.mistakes = 2;
    game.penaltySeconds = 10;
    game.hintsLeft = 2;
    game.hintsUsed = 1;
    game.screen = SCREEN.FINAL;
    return 4.2;
  }
  // start: the menu card over the first scene, counter at 0 / 7.
  game.screen = SCREEN.MENU;
  game.levelIndex = 0;
  game.resetLevelState();
  return 1.6;
}
