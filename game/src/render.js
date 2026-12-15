// Rendering the whole 1280x720 frame: HUD, the two picture panels with
// their found-difference rings, and the menu / pause / results cards.
// paintScene (scene.js) paints the pictures themselves; this module owns
// everything around them. It returns the clickable buttons it drew, so
// input.js can hit-test against exactly what is on screen.

import { FONTS, PANEL, VIEW, formatClock } from './config.js';
import { SCREEN } from './game.js';
import { LEVELS, panelParams } from './levels.js';
import { paintScene } from './scene.js';

const INK = '#f7ecd2';
const INK_DIM = '#c9bce0';
const GOLD = '#ffd166';
const CARD = 'rgba(34,24,58,0.92)';
const CARD_EDGE = 'rgba(255,209,102,0.45)';

function roundedRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function text(ctx, value, x, y, { font, colour = INK, align = 'left', baseline = 'middle' } = {}) {
  ctx.font = font;
  ctx.fillStyle = colour;
  ctx.textAlign = align;
  ctx.textBaseline = baseline;
  ctx.fillText(value, x, y);
}

/** A pill button; registers itself in `buttons` under `id`. */
function button(ctx, buttons, id, x, y, w, h, label, { primary = false, disabled = false } = {}) {
  ctx.save();
  if (disabled) ctx.globalAlpha = 0.45;
  ctx.shadowColor = 'rgba(0,0,0,0.45)';
  ctx.shadowBlur = 8;
  ctx.shadowOffsetY = 3;
  roundedRect(ctx, x, y, w, h, h / 2);
  ctx.fillStyle = primary ? '#c8434f' : 'rgba(74,56,110,0.95)';
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;
  ctx.strokeStyle = primary ? '#ffb3a0' : CARD_EDGE;
  ctx.lineWidth = 1.8;
  ctx.stroke();
  text(ctx, label, x + w / 2, y + h / 2 + 1, {
    font: `bold ${h > 44 ? 21 : 17}px ${FONTS.ui}`,
    colour: '#fff6e0',
    align: 'center',
  });
  ctx.restore();
  if (!disabled) buttons.push({ id, x, y, w, h });
}

/** The little lantern logo beside the title. */
function paintLogoLantern(ctx, x, y, time) {
  const sway = Math.sin(time * 0.9) * 1.6;
  ctx.strokeStyle = 'rgba(247,236,210,0.7)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x, y - 30);
  ctx.lineTo(x + sway, y - 17);
  ctx.stroke();
  const gradient = ctx.createRadialGradient(x + sway, y, 2, x + sway, y, 34);
  gradient.addColorStop(0, 'rgba(255,190,90,0.55)');
  gradient.addColorStop(1, 'rgba(255,190,90,0)');
  ctx.fillStyle = gradient;
  ctx.fillRect(x - 36, y - 36, 72, 72);
  ctx.beginPath();
  ctx.ellipse(x + sway, y, 15, 18, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#e84a4a';
  ctx.fill();
  ctx.save();
  ctx.globalAlpha = 0.4;
  ctx.strokeStyle = '#7a2a2a';
  for (const f of [-0.55, 0, 0.55]) {
    ctx.beginPath();
    ctx.ellipse(x + sway, y, Math.abs(f) * 15 + 1, 18, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
  ctx.fillStyle = '#8a6a2a';
  ctx.fillRect(x + sway - 6, y - 21, 12, 5);
  ctx.fillRect(x + sway - 6, y + 16, 12, 5);
  ctx.strokeStyle = '#e8b84a';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(x + sway, y + 21);
  ctx.lineTo(x + sway, y + 30);
  ctx.stroke();
}

function paintBackground(ctx) {
  const gradient = ctx.createLinearGradient(0, 0, 0, VIEW.height);
  gradient.addColorStop(0, '#171233');
  gradient.addColorStop(0.6, '#241a45');
  gradient.addColorStop(1, '#31204f');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
}

function paintHud(ctx, game, buttons, time, muted) {
  paintLogoLantern(ctx, 46, 44, time);
  text(ctx, 'Spot the Difference', 76, 34, { font: `bold 31px ${FONTS.title}` });
  text(ctx, `Level ${game.levelIndex + 1} of ${LEVELS.length} · ${game.level.name}`,
    78, 66, { font: `16px ${FONTS.ui}`, colour: INK_DIM });

  // The big counter pill in the middle: found, total, and how many remain.
  const pillX = 452;
  const pillW = 376;
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.5)';
  ctx.shadowBlur = 12;
  ctx.shadowOffsetY = 4;
  roundedRect(ctx, pillX, 12, pillW, 74, 20);
  ctx.fillStyle = 'rgba(46,32,78,0.96)';
  ctx.fill();
  ctx.restore();
  ctx.strokeStyle = CARD_EDGE;
  ctx.lineWidth = 2;
  roundedRect(ctx, pillX, 12, pillW, 74, 20);
  ctx.stroke();
  text(ctx, `Found ${game.foundCount} / ${game.level.differences.length} · ${game.remaining} remaining`,
    pillX + pillW / 2, 38, { font: `bold 27px ${FONTS.ui}`, colour: '#fff3d6', align: 'center' });
  // One dot per difference, gold when found.
  const total = game.level.differences.length;
  for (let i = 0; i < total; i += 1) {
    const dx = pillX + pillW / 2 + (i - (total - 1) / 2) * 30;
    ctx.beginPath();
    ctx.arc(dx, 68, 8, 0, Math.PI * 2);
    if (i < game.foundCount) {
      ctx.fillStyle = GOLD;
      ctx.fill();
      text(ctx, '✓', dx, 69, { font: `bold 11px ${FONTS.ui}`, colour: '#5a3a10', align: 'center' });
    } else {
      ctx.strokeStyle = 'rgba(247,236,210,0.55)';
      ctx.lineWidth = 2;
      ctx.stroke();
    }
  }

  // Right-hand stats and controls.
  text(ctx, `Time ${formatClock(game.displaySeconds)}`, 862, 30, { font: `bold 21px ${FONTS.ui}` });
  text(ctx, `Mistakes ${game.mistakes}`, 862, 60, { font: `17px ${FONTS.ui}`, colour: INK_DIM });
  text(ctx, `Score ${game.totalScore + (game.screen === SCREEN.PLAY || game.screen === SCREEN.PAUSED ? game.levelScore() : 0)}`,
    1256, 30, { font: `bold 21px ${FONTS.ui}`, colour: GOLD, align: 'right' });
  button(ctx, buttons, 'hint', 1036, 48, 104, 38, `Hint ×${game.hintsLeft}`, {
    disabled: game.screen !== SCREEN.PLAY || game.hintsLeft <= 0,
  });
  button(ctx, buttons, 'pause', 1148, 48, 52, 38, game.screen === SCREEN.PAUSED ? '▶' : '❚❚', {
    disabled: game.screen !== SCREEN.PLAY && game.screen !== SCREEN.PAUSED,
  });
  button(ctx, buttons, 'mute', 1206, 48, 50, 38, muted ? '✕♪' : '♪');
}

function paintFooter(ctx, game) {
  text(ctx, 'Click a difference in either picture. Wrong clicks add 5 seconds.',
    24, 664, { font: `17px ${FONTS.ui}`, colour: INK_DIM });
  text(ctx, 'H hint · R restart level · P pause',
    24, 692, { font: `15px ${FONTS.ui}`, colour: 'rgba(201,188,224,0.75)' });
  if (game.lastFoundLabel && game.screen === SCREEN.PLAY) {
    text(ctx, `✓ ${game.lastFoundLabel}`, VIEW.width / 2, 678, {
      font: `italic 19px ${FONTS.title}`, colour: GOLD, align: 'center',
    });
  }
  if (game.screen === SCREEN.PLAY || game.screen === SCREEN.PAUSED) {
    text(ctx, `Level score ${game.levelScore()}`, 1256, 678, {
      font: `17px ${FONTS.ui}`, colour: INK_DIM, align: 'right',
    });
  }
}

/** Gold ring + tick badge marking a found difference, on both panels. */
function paintFoundRing(ctx, difference) {
  const r = Math.max(25, difference.r * 0.74);
  ctx.beginPath();
  ctx.arc(difference.x, difference.y, r, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(24,12,36,0.65)';
  ctx.lineWidth = 9;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(difference.x, difference.y, r, 0, Math.PI * 2);
  ctx.strokeStyle = GOLD;
  ctx.lineWidth = 4.5;
  ctx.stroke();
  const bx = difference.x + r * 0.72;
  const by = difference.y - r * 0.72;
  ctx.beginPath();
  ctx.arc(bx, by, 11, 0, Math.PI * 2);
  ctx.fillStyle = '#3f9e5f';
  ctx.fill();
  ctx.strokeStyle = '#fff6e0';
  ctx.lineWidth = 2;
  ctx.stroke();
  text(ctx, '✓', bx, by + 1, { font: `bold 14px ${FONTS.ui}`, colour: '#ffffff', align: 'center' });
}

function paintPanel(ctx, game, altered, time) {
  const x = altered ? PANEL.rightX : PANEL.leftX;
  const shakeX = game.shake > 0 ? Math.sin(game.shake * 55) * 5 * game.shake : 0;
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.55)';
  ctx.shadowBlur = 22;
  ctx.shadowOffsetY = 8;
  roundedRect(ctx, x + shakeX, PANEL.y, PANEL.width, PANEL.height, PANEL.radius);
  ctx.fillStyle = '#1b2350';
  ctx.fill();
  ctx.restore();

  ctx.save();
  roundedRect(ctx, x + shakeX, PANEL.y, PANEL.width, PANEL.height, PANEL.radius);
  ctx.clip();
  ctx.translate(x + shakeX, PANEL.y);
  paintScene(ctx, game.level, panelParams(game.level, altered), game.seed + game.levelIndex * 101, time);

  // Hint pulse around one unfound difference.
  if (game.hintTarget) {
    const target = game.level.differences.find((d) => d.id === game.hintTarget);
    if (target) {
      const pulse = 30 + Math.sin(game.hintAge * 7) * 9;
      ctx.beginPath();
      ctx.arc(target.x, target.y, pulse + 16, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(120,220,255,0.9)';
      ctx.lineWidth = 4;
      ctx.setLineDash([10, 8]);
      ctx.stroke();
      ctx.setLineDash([]);
    }
  }
  // Found rings on both pictures.
  for (const difference of game.level.differences) {
    if (game.found.has(difference.id)) paintFoundRing(ctx, difference);
  }
  // Transient effects: burst on a find, red X on a wrong click.
  for (const effect of game.effects) {
    if ((effect.panel === 'right') !== altered) continue;
    const fade = 1 - effect.age / 1.1;
    ctx.save();
    ctx.globalAlpha = Math.max(0, fade);
    if (effect.kind === 'burst') {
      const r = 18 + effect.age * 64;
      ctx.beginPath();
      ctx.arc(effect.x, effect.y, r, 0, Math.PI * 2);
      ctx.strokeStyle = GOLD;
      ctx.lineWidth = 4;
      ctx.stroke();
      for (let i = 0; i < 10; i += 1) {
        const a = (i / 10) * Math.PI * 2 + effect.age * 2;
        ctx.beginPath();
        ctx.arc(effect.x + Math.cos(a) * r, effect.y + Math.sin(a) * r, 3.4, 0, Math.PI * 2);
        ctx.fillStyle = '#ffe9a8';
        ctx.fill();
      }
    } else {
      ctx.strokeStyle = '#ff5a5a';
      ctx.lineWidth = 6;
      ctx.lineCap = 'round';
      const s = 15;
      ctx.beginPath();
      ctx.moveTo(effect.x - s, effect.y - s);
      ctx.lineTo(effect.x + s, effect.y + s);
      ctx.moveTo(effect.x + s, effect.y - s);
      ctx.lineTo(effect.x - s, effect.y + s);
      ctx.stroke();
    }
    ctx.restore();
  }
  ctx.restore();

  // Frame and corner label.
  ctx.strokeStyle = 'rgba(255,209,102,0.5)';
  ctx.lineWidth = 2.5;
  roundedRect(ctx, x + shakeX, PANEL.y, PANEL.width, PANEL.height, PANEL.radius);
  ctx.stroke();
  const label = altered ? 'SPOT THE CHANGES' : 'ORIGINAL';
  ctx.font = `bold 14px ${FONTS.ui}`;
  const labelW = ctx.measureText(label).width + 26;
  roundedRect(ctx, x + shakeX + 14, PANEL.y + 12, labelW, 28, 14);
  ctx.fillStyle = 'rgba(24,16,48,0.72)';
  ctx.fill();
  text(ctx, label, x + shakeX + 14 + labelW / 2, PANEL.y + 27, {
    font: `bold 14px ${FONTS.ui}`, colour: '#ffe9b8', align: 'center',
  });
}

function paintCard(ctx, w, h) {
  const x = (VIEW.width - w) / 2;
  const y = (VIEW.height - h) / 2 + 18;
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.6)';
  ctx.shadowBlur = 34;
  ctx.shadowOffsetY = 12;
  roundedRect(ctx, x, y, w, h, 26);
  ctx.fillStyle = CARD;
  ctx.fill();
  ctx.restore();
  ctx.strokeStyle = CARD_EDGE;
  ctx.lineWidth = 2.5;
  roundedRect(ctx, x, y, w, h, 26);
  ctx.stroke();
  return { x, y, w, h };
}

function paintStars(ctx, cx, y, earned, size = 30) {
  for (let i = 0; i < 3; i += 1) {
    const x = cx + (i - 1) * (size * 2.1);
    ctx.beginPath();
    for (let point = 0; point < 10; point += 1) {
      const r = point % 2 ? size * 0.46 : size;
      const a = -Math.PI / 2 + (point / 10) * Math.PI * 2;
      const px = x + Math.cos(a) * r;
      const py = y + Math.sin(a) * r;
      if (point === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fillStyle = i < earned ? GOLD : 'rgba(201,188,224,0.28)';
    ctx.fill();
    ctx.strokeStyle = i < earned ? '#b8860b' : 'rgba(201,188,224,0.5)';
    ctx.lineWidth = 2;
    ctx.stroke();
  }
}

function paintMenu(ctx, game, buttons) {
  ctx.fillStyle = 'rgba(14,9,32,0.42)';
  ctx.fillRect(0, 96, VIEW.width, VIEW.height - 96);
  const card = paintCard(ctx, 620, 452);
  const cx = VIEW.width / 2;
  text(ctx, 'Lantern Market', cx, card.y + 58, { font: `bold 52px ${FONTS.title}`, colour: '#fff3d6', align: 'center' });
  text(ctx, 'S P O T   T H E   D I F F E R E N C E', cx, card.y + 102, {
    font: `bold 19px ${FONTS.ui}`, colour: GOLD, align: 'center',
  });
  const lines = [
    'Two pictures, seven sneaky changes in each scene.',
    'Click a difference in either picture to ring it on both.',
    'Wrong clicks add 5 seconds — hints are precious.',
  ];
  lines.forEach((lineText, i) => {
    text(ctx, lineText, cx, card.y + 146 + i * 30, { font: `19px ${FONTS.ui}`, colour: INK, align: 'center' });
  });
  LEVELS.forEach((level, i) => {
    const y = card.y + 258 + i * 38;
    text(ctx, `${i + 1}.  ${level.name}`, card.x + 92, y, { font: `bold 20px ${FONTS.ui}` });
    text(ctx, level.subtitle, card.x + card.w - 92, y, {
      font: `16px ${FONTS.ui}`, colour: INK_DIM, align: 'right',
    });
  });
  button(ctx, buttons, 'start', cx - 130, card.y + card.h - 76, 260, 56, '▶  Start playing', { primary: true });
}

function paintLevelComplete(ctx, game, buttons) {
  ctx.fillStyle = 'rgba(14,9,32,0.38)';
  ctx.fillRect(0, 96, VIEW.width, VIEW.height - 96);
  const card = paintCard(ctx, 540, 404);
  const cx = VIEW.width / 2;
  const result = game.levelResults[game.levelIndex];
  text(ctx, `${game.level.name} complete!`, cx, card.y + 54, {
    font: `bold 38px ${FONTS.title}`, colour: '#fff3d6', align: 'center',
  });
  paintStars(ctx, cx, card.y + 122, result.stars);
  const rows = [
    ['Time', formatClock(result.seconds)],
    ['Mistakes', String(result.mistakes)],
    ['Hints used', String(result.hintsUsed)],
    ['Level score', String(result.score)],
    ['Total score', String(game.totalScore)],
  ];
  rows.forEach(([label, value], i) => {
    const y = card.y + 182 + i * 34;
    text(ctx, label, card.x + 110, y, { font: `19px ${FONTS.ui}`, colour: INK_DIM });
    text(ctx, value, card.x + card.w - 110, y, { font: `bold 20px ${FONTS.ui}`, align: 'right' });
  });
  button(ctx, buttons, 'next', cx - 140, card.y + card.h - 74, 280, 54,
    `Next: ${LEVELS[game.levelIndex + 1].name} ▶`, { primary: true });
}

function paintFinal(ctx, game, buttons) {
  ctx.fillStyle = 'rgba(14,9,32,0.38)';
  ctx.fillRect(0, 96, VIEW.width, VIEW.height - 96);
  const card = paintCard(ctx, 580, 452);
  const cx = VIEW.width / 2;
  text(ctx, 'Festival complete!', cx, card.y + 54, {
    font: `bold 42px ${FONTS.title}`, colour: '#fff3d6', align: 'center',
  });
  text(ctx, `You found all ${LEVELS.length * 7} differences`, cx, card.y + 96, {
    font: `19px ${FONTS.ui}`, colour: INK_DIM, align: 'center',
  });
  paintStars(ctx, cx, card.y + 150, Math.min(3, Math.round(game.totalStars / LEVELS.length)), 34);
  LEVELS.forEach((level, i) => {
    const result = game.levelResults[i];
    const y = card.y + 216 + i * 40;
    text(ctx, level.name, card.x + 84, y, { font: `bold 20px ${FONTS.ui}` });
    text(ctx, `${'★'.repeat(result.stars)}${'☆'.repeat(3 - result.stars)}`, cx + 60, y, {
      font: `20px ${FONTS.ui}`, colour: GOLD, align: 'center',
    });
    text(ctx, `${result.score} pts · ${formatClock(result.seconds)}`, card.x + card.w - 84, y, {
      font: `18px ${FONTS.ui}`, colour: INK_DIM, align: 'right',
    });
  });
  text(ctx, `Total score  ${game.totalScore}`, cx, card.y + 352, {
    font: `bold 30px ${FONTS.ui}`, colour: GOLD, align: 'center',
  });
  button(ctx, buttons, 'restart', cx - 130, card.y + card.h - 72, 260, 54, '↻  Play again', { primary: true });
}

function paintPaused(ctx, game, buttons) {
  ctx.fillStyle = 'rgba(14,9,32,0.55)';
  ctx.fillRect(0, 96, VIEW.width, VIEW.height - 96);
  const card = paintCard(ctx, 420, 300);
  const cx = VIEW.width / 2;
  text(ctx, 'Paused', cx, card.y + 62, { font: `bold 42px ${FONTS.title}`, colour: '#fff3d6', align: 'center' });
  text(ctx, `${game.remaining} differences still hiding…`, cx, card.y + 112, {
    font: `18px ${FONTS.ui}`, colour: INK_DIM, align: 'center',
  });
  button(ctx, buttons, 'resume', cx - 110, card.y + 148, 220, 52, '▶  Keep looking', { primary: true });
  button(ctx, buttons, 'restart-level', cx - 110, card.y + 216, 220, 48, '↻  Restart level');
}

/**
 * Draw one frame and return the buttons on it: [{ id, x, y, w, h }].
 * `time` is seconds since load (frozen for screenshot staging).
 */
export function renderFrame(ctx, game, time, muted) {
  const buttons = [];
  paintBackground(ctx);
  paintPanel(ctx, game, false, time);
  paintPanel(ctx, game, true, time);
  paintHud(ctx, game, buttons, time, muted);
  paintFooter(ctx, game);
  if (game.screen === SCREEN.MENU) paintMenu(ctx, game, buttons);
  else if (game.screen === SCREEN.LEVEL_COMPLETE) paintLevelComplete(ctx, game, buttons);
  else if (game.screen === SCREEN.FINAL) paintFinal(ctx, game, buttons);
  else if (game.screen === SCREEN.PAUSED) paintPaused(ctx, game, buttons);
  return buttons;
}
