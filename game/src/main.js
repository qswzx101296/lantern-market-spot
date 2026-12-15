// Lantern Market — Spot the Difference: entry point.
//
// Wires the pure game logic (game.js) to the canvas renderer (render.js),
// pointer/keyboard input (input.js) and synthesized sound (audio.js), and
// runs the animation loop. URL parameters: ?seed=N fixes the decorative
// scatter, ?shot=start|play|play2|end stages a frozen screenshot scene.

import { SoundBank } from './audio.js';
import { SCREEN, SpotGame } from './game.js';
import { attachInput, buttonAt, fitTransform, panelAt } from './input.js';
import { renderFrame } from './render.js';
import { stageShot } from './shots.js';

const params = new URLSearchParams(window.location.search);
const seed = Number.parseInt(params.get('seed') ?? '1', 10) || 1;
const shot = params.get('shot');

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');
const game = new SpotGame(seed);
const sound = new SoundBank();
let buttons = [];
let frozenTime = null;

if (shot) frozenTime = stageShot(shot, game);

/** Announce progress to screen readers via the polite live region. */
function announce(message) {
  status.textContent = message;
}

function announceProgress() {
  announce(`Found ${game.foundCount} of ${game.level.differences.length}. `
    + `${game.remaining} remaining. ${game.lastFoundLabel}`);
}

/** Size the canvas backing store to the window, capped for performance. */
function resize() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.round(window.innerWidth * dpr);
  canvas.height = Math.round(window.innerHeight * dpr);
  canvas.style.width = `${window.innerWidth}px`;
  canvas.style.height = `${window.innerHeight}px`;
}

function draw(time) {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const fit = fitTransform(window.innerWidth, window.innerHeight);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = '#120d2a';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.setTransform(dpr * fit.scale, 0, 0, dpr * fit.scale, dpr * fit.offsetX, dpr * fit.offsetY);
  buttons = renderFrame(ctx, game, time, sound.muted);
}

/** What each on-screen button does. */
function pressButton(id) {
  sound.unlock();
  if (id === 'start' || id === 'restart') {
    game.startGame();
    sound.click();
    announce(`${game.level.name}. Find ${game.remaining} differences.`);
  } else if (id === 'next') {
    game.advance();
    sound.click();
    announce(`${game.level.name}. Find ${game.remaining} differences.`);
  } else if (id === 'hint') {
    if (game.useHint()) sound.hint();
  } else if (id === 'pause' || id === 'resume') {
    game.togglePause();
    sound.click();
  } else if (id === 'restart-level') {
    game.restartLevel();
    sound.click();
  } else if (id === 'mute') {
    sound.toggleMute();
    if (!sound.muted) sound.click();
  }
}

function onPointer(x, y) {
  sound.unlock();
  const button = buttonAt(buttons, x, y);
  if (button) {
    pressButton(button.id);
    return;
  }
  const hit = panelAt(x, y);
  if (!hit) return;
  const before = game.screen;
  const result = game.clickPanel(hit.panel, hit.x, hit.y);
  if (result === 'found') {
    sound.found(game.foundCount - 1);
    announceProgress();
    if (game.screen !== before) {
      if (game.screen === SCREEN.FINAL) sound.finalFanfare();
      else sound.levelComplete();
      announce(game.screen === SCREEN.FINAL
        ? `Festival complete. Total score ${game.totalScore}.`
        : `${game.level.name} complete.`);
    }
  } else if (result === 'wrong') {
    sound.wrong();
    announce(`Not a difference. ${game.remaining} still remaining.`);
  }
}

function onKey(key) {
  const lower = key.toLowerCase();
  if (lower === 'h') pressButton('hint');
  else if (lower === 'm') pressButton('mute');
  else if (lower === 'p' || key === 'Escape') pressButton('pause');
  else if (lower === 'r' && (game.screen === SCREEN.PLAY || game.screen === SCREEN.PAUSED)) {
    pressButton('restart-level');
  } else if (key === 'Enter' || key === ' ') {
    if (game.screen === SCREEN.MENU) pressButton('start');
    else if (game.screen === SCREEN.LEVEL_COMPLETE) pressButton('next');
    else if (game.screen === SCREEN.FINAL) pressButton('restart');
    else if (game.screen === SCREEN.PAUSED) pressButton('resume');
  }
}

attachInput(canvas, { onPointer, onKey });
window.addEventListener('resize', () => {
  resize();
  if (frozenTime !== null) draw(frozenTime);
});
resize();

if (frozenTime !== null) {
  // Screenshot mode: one deterministic frame, no clock.
  draw(frozenTime);
  window.__shotReady = true;
} else {
  let last = performance.now();
  let elapsed = 0;
  const frame = (now) => {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    elapsed += dt;
    game.tick(dt);
    draw(elapsed);
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}

// Exposed for automated checks (clicking a known difference, and so on).
window.__spotGame = game;
