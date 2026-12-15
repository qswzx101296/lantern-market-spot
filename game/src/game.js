// Game rules and state for Lantern Market — Spot the Difference.
//
// This module is pure logic: no canvas, no DOM, no audio. main.js feeds it
// clicks and clock ticks and renders whatever it reports, which also lets
// the rules be exercised headlessly. Screens: menu -> play (three levels)
// -> levelComplete between levels -> final results, with pause on top.

import { RULES } from './config.js';
import { LEVELS } from './levels.js';
import { seededRandom } from './random.js';

export const SCREEN = {
  MENU: 'menu',
  PLAY: 'play',
  PAUSED: 'paused',
  LEVEL_COMPLETE: 'level-complete',
  FINAL: 'final',
};

export class SpotGame {
  constructor(seed = 1) {
    this.seed = seed;
    this.screen = SCREEN.MENU;
    this.levelIndex = 0;
    this.totalScore = 0;
    this.levelResults = []; // { score, stars, seconds, mistakes, hintsUsed }
    this.resetLevelState();
  }

  get level() {
    return LEVELS[this.levelIndex];
  }

  get foundCount() {
    return this.found.size;
  }

  get remaining() {
    return this.level.differences.length - this.found.size;
  }

  /** Clock shown to the player: real elapsed time plus wrong-click penalties. */
  get displaySeconds() {
    return this.elapsed + this.penaltySeconds;
  }

  resetLevelState() {
    this.found = new Set();
    this.mistakes = 0;
    this.hintsLeft = RULES.hintsPerLevel;
    this.hintsUsed = 0;
    this.elapsed = 0;
    this.penaltySeconds = 0;
    this.effects = []; // transient markers: { kind, panel, x, y, age }
    this.hintTarget = null; // difference id currently pulsing, or null
    this.hintAge = 0;
    this.shake = 0; // seconds of panel shake left after a wrong click
    this.lastFoundLabel = '';
  }

  startGame() {
    this.levelIndex = 0;
    this.totalScore = 0;
    this.levelResults = [];
    this.startLevel(0);
  }

  startLevel(index) {
    this.levelIndex = index;
    this.resetLevelState();
    this.screen = SCREEN.PLAY;
  }

  restartLevel() {
    this.startLevel(this.levelIndex);
  }

  togglePause() {
    if (this.screen === SCREEN.PLAY) this.screen = SCREEN.PAUSED;
    else if (this.screen === SCREEN.PAUSED) this.screen = SCREEN.PLAY;
  }

  /** Advance timers and age transient effects by dt seconds. */
  tick(dt) {
    if (this.screen === SCREEN.PLAY) this.elapsed += dt;
    for (const effect of this.effects) effect.age += dt;
    this.effects = this.effects.filter((effect) => effect.age < 1.1);
    if (this.hintTarget) {
      this.hintAge += dt;
      if (this.hintAge > 2.2) this.hintTarget = null;
    }
    if (this.shake > 0) this.shake = Math.max(0, this.shake - dt);
  }

  /**
   * A click/tap on one panel at panel coordinates (x, y).
   * Returns 'found', 'wrong', 'already' or 'ignored'.
   */
  clickPanel(panel, x, y) {
    if (this.screen !== SCREEN.PLAY) return 'ignored';
    let nearest = null;
    let nearestDistance = Infinity;
    for (const difference of this.level.differences) {
      const distance = Math.hypot(x - difference.x, y - difference.y);
      if (distance < nearestDistance) {
        nearest = difference;
        nearestDistance = distance;
      }
    }
    const reach = Math.max(RULES.hitRadius, nearest.r);
    if (nearestDistance <= reach) {
      if (this.found.has(nearest.id)) return 'already';
      this.found.add(nearest.id);
      this.lastFoundLabel = nearest.label;
      if (this.hintTarget === nearest.id) this.hintTarget = null;
      this.effects.push({ kind: 'burst', panel, x: nearest.x, y: nearest.y, age: 0 });
      if (this.remaining === 0) this.completeLevel();
      return 'found';
    }
    this.mistakes += 1;
    this.penaltySeconds += RULES.wrongClickPenaltySeconds;
    this.shake = 0.35;
    this.effects.push({ kind: 'wrong', panel, x, y, age: 0 });
    return 'wrong';
  }

  /** Spend a hint: pulse a ring around one still-unfound difference. */
  useHint() {
    if (this.screen !== SCREEN.PLAY || this.hintsLeft <= 0 || this.remaining === 0) return null;
    const unfound = this.level.differences.filter((d) => !this.found.has(d.id));
    const random = seededRandom(this.seed, this.levelIndex * 7 + this.hintsUsed);
    const target = unfound[Math.floor(random() * unfound.length)];
    this.hintsLeft -= 1;
    this.hintsUsed += 1;
    this.hintTarget = target.id;
    this.hintAge = 0;
    return target;
  }

  /** Live score for the current level, before it is banked. */
  levelScore() {
    const raw = RULES.baseScore
      - Math.floor(this.displaySeconds) * RULES.perSecondCost
      - this.mistakes * RULES.perMistakeCost
      - this.hintsUsed * RULES.perHintCost;
    return Math.max(RULES.minLevelScore, raw);
  }

  /** 1-3 stars for a finished level: fast, accurate and hint-free is best. */
  starsFor(score, mistakes, hintsUsed) {
    if (mistakes === 0 && hintsUsed === 0 && score >= 900) return 3;
    if (mistakes <= 2 && hintsUsed <= 1 && score >= 650) return 2;
    return 1;
  }

  completeLevel() {
    const score = this.levelScore();
    const result = {
      score,
      stars: this.starsFor(score, this.mistakes, this.hintsUsed),
      seconds: Math.floor(this.displaySeconds),
      mistakes: this.mistakes,
      hintsUsed: this.hintsUsed,
    };
    this.levelResults[this.levelIndex] = result;
    this.totalScore = this.levelResults.reduce((sum, r) => sum + (r ? r.score : 0), 0);
    this.screen = this.levelIndex >= LEVELS.length - 1 ? SCREEN.FINAL : SCREEN.LEVEL_COMPLETE;
    return result;
  }

  /** From the level-complete card (or final card) to whatever comes next. */
  advance() {
    if (this.screen === SCREEN.LEVEL_COMPLETE) this.startLevel(this.levelIndex + 1);
    else if (this.screen === SCREEN.FINAL || this.screen === SCREEN.MENU) this.startGame();
  }

  /** Total stars across finished levels, for the final results card. */
  get totalStars() {
    return this.levelResults.reduce((sum, r) => sum + (r ? r.stars : 0), 0);
  }
}
