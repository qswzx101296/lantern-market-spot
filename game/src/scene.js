// Painting one picture panel: a cosy festival street at dusk, drawn entirely
// with Canvas 2D vector shapes — no images, no network, system fonts only.
//
// paintScene(ctx, level, params, seed, time) draws into a 600x512 panel.
// The left panel gets the level's base parameters and the right panel the
// altered ones (see levels.js); everything else — seeded stars, cobbles,
// window lights — is identical between the two, so the only differences on
// screen are the seven planted ones. `time` drives gentle animation
// (lantern sway, star twinkle, the cat blinking) that never moves a
// difference target by more than a couple of pixels.

import { LANTERN_STRINGS, PANEL, stringPoint } from './config.js';
import { range, seededRandom } from './random.js';

const W = PANEL.width; // 600
const H = PANEL.height; // 512
const GROUND_Y = 448;

/** Buildings behind the stalls: x, width, and the y of their top floor. */
const BUILDINGS = [
  { x: -8, w: 152, top: 196 },
  { x: 140, w: 164, top: 158 },
  { x: 300, w: 152, top: 202 },
  { x: 448, w: 164, top: 174 },
];

// ---------- small drawing helpers ----------

function roundedRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function ellipse(ctx, x, y, rx, ry, colour) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fillStyle = colour;
  ctx.fill();
}

function circle(ctx, x, y, r, colour) {
  ellipse(ctx, x, y, r, r, colour);
}

function polygon(ctx, points, colour) {
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i += 1) ctx.lineTo(points[i][0], points[i][1]);
  ctx.closePath();
  ctx.fillStyle = colour;
  ctx.fill();
}

function line(ctx, x0, y0, x1, y1, colour, width) {
  ctx.beginPath();
  ctx.moveTo(x0, y0);
  ctx.lineTo(x1, y1);
  ctx.strokeStyle = colour;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.stroke();
}

/** A soft radial glow (lantern light, lamp light) centred on a point. */
function glow(ctx, x, y, radius, colour, alpha) {
  const gradient = ctx.createRadialGradient(x, y, 0, x, y, radius);
  gradient.addColorStop(0, colour);
  gradient.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = gradient;
  ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
  ctx.restore();
}

// ---------- sky ----------

function paintSky(ctx, palette) {
  const gradient = ctx.createLinearGradient(0, 0, 0, GROUND_Y);
  gradient.addColorStop(0, palette.skyTop);
  gradient.addColorStop(0.55, palette.skyMid);
  gradient.addColorStop(1, palette.skyLow);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, W, H);
  // Drifting cloud bands, darker than the sky.
  ctx.save();
  ctx.globalAlpha = 0.16;
  for (const [x, y, rx] of [[120, 58, 130], [380, 40, 160], [250, 118, 110], [540, 128, 90]]) {
    ellipse(ctx, x, y, rx, 13, '#10102e');
    ellipse(ctx, x + 40, y + 10, rx * 0.7, 10, '#10102e');
  }
  ctx.restore();
}

function paintStars(ctx, seed, time) {
  const random = seededRandom(seed, 11);
  for (let i = 0; i < 90; i += 1) {
    const x = random() * W;
    const y = random() * 250;
    const r = range(random, 0.7, 2.1);
    const phase = random() * Math.PI * 2;
    const twinkle = 0.55 + 0.45 * Math.sin(time * 1.7 + phase);
    ctx.save();
    ctx.globalAlpha = Math.max(0.12, twinkle) * (1 - y / 320);
    circle(ctx, x, y, r, '#fff6dd');
    ctx.restore();
  }
  // A few four-point sparkle stars.
  const sparkles = seededRandom(seed, 12);
  for (let i = 0; i < 7; i += 1) {
    const x = 30 + sparkles() * (W - 60);
    const y = 24 + sparkles() * 150;
    const s = range(sparkles, 5, 9);
    ctx.save();
    ctx.globalAlpha = 0.8;
    polygon(ctx, [[x, y - s], [x + s * 0.22, y - s * 0.22], [x + s, y], [x + s * 0.22, y + s * 0.22],
      [x, y + s], [x - s * 0.22, y + s * 0.22], [x - s, y], [x - s * 0.22, y - s * 0.22]], '#ffeec2');
    ctx.restore();
  }
}

function paintMoon(ctx, params) {
  const x = 498;
  const y = 76;
  const r = 32;
  glow(ctx, x, y, 86, '#ffe9b8', 0.35);
  circle(ctx, x, y, r, '#f7e7bd');
  circle(ctx, x - 11, y - 8, 6, '#ecd9a8');
  circle(ctx, x + 9, y + 12, 4.5, '#ecd9a8');
  circle(ctx, x + 14, y - 14, 3.5, '#ecd9a8');
  if (params.moon === 'crescent') {
    // Bite a shadow disc out of the full moon to leave a crescent.
    ctx.save();
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.clip();
    circle(ctx, x + 19, y - 9, r * 0.92, '#2c2a5c');
    ctx.restore();
  }
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(255,233,184,0.55)';
  ctx.lineWidth = 2;
  ctx.stroke();
}

function paintHills(ctx, palette, seed) {
  // Distant rooftops and a little pagoda silhouette on the horizon.
  ctx.fillStyle = palette.hill;
  ctx.beginPath();
  ctx.moveTo(0, 300);
  const random = seededRandom(seed, 21);
  for (let x = 0; x <= W; x += 60) ctx.lineTo(x + 30, 268 + random() * 26), ctx.lineTo(x + 60, 300);
  ctx.lineTo(W, GROUND_Y);
  ctx.lineTo(0, GROUND_Y);
  ctx.closePath();
  ctx.fill();
  const px = 336;
  for (let tier = 0; tier < 3; tier += 1) {
    const w = 54 - tier * 13;
    const y = 262 - tier * 30;
    polygon(ctx, [[px - w / 2 - 8, y], [px + w / 2 + 8, y], [px + w / 2, y - 11], [px - w / 2, y - 11]], palette.hill);
    ctx.fillRect(px - w / 2 + 5, y, w - 10, 20);
  }
  line(ctx, px, 196, px, 178, palette.hill, 3);
}

// ---------- buildings ----------

/** The window grid of one building; returns the centre of each window. */
function windowCentres(building) {
  const centres = [];
  const cols = 3;
  for (let row = 0; row < 3; row += 1) {
    for (let col = 0; col < cols; col += 1) {
      centres.push({
        x: building.x + (building.w / cols) * (col + 0.5),
        y: building.top + 58 + row * 52,
        col,
        row,
      });
    }
  }
  return centres;
}

function paintWindow(ctx, palette, x, y, lit, seedKey) {
  const w = 26;
  const h = 34;
  ctx.fillStyle = '#241c3e';
  ctx.fillRect(x - w / 2 - 2, y - h / 2 - 2, w + 4, h + 4);
  ctx.fillStyle = lit ? palette.windowLit : palette.windowDark;
  ctx.fillRect(x - w / 2, y - h / 2, w, h);
  if (lit) {
    glow(ctx, x, y, 30, '#ffd98a', 0.28);
    // A curtain edge and, in one window, a plant silhouette.
    ctx.fillStyle = 'rgba(184,90,90,0.75)';
    ctx.fillRect(x - w / 2, y - h / 2, 6, h);
    if (seedKey % 5 === 0) {
      ellipse(ctx, x + 5, y + 9, 6, 8, 'rgba(62,90,52,0.9)');
      ctx.fillStyle = '#8a4a3a';
      ctx.fillRect(x + 1, y + 13, 8, 5);
    }
  }
  line(ctx, x, y - h / 2, x, y + h / 2, 'rgba(36,28,62,0.8)', 2);
  line(ctx, x - w / 2, y, x + w / 2, y, 'rgba(36,28,62,0.8)', 2);
}

function paintRoof(ctx, palette, building) {
  const { x, w, top } = building;
  // Tiled hip roof with upturned eaves.
  polygon(ctx, [
    [x - 14, top + 16], [x + 18, top - 22], [x + w - 18, top - 22], [x + w + 14, top + 16],
    [x + w - 6, top + 8], [x + 6, top + 8],
  ], palette.roof);
  ctx.strokeStyle = palette.roofEdge;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(x - 14, top + 16);
  ctx.quadraticCurveTo(x + w / 2, top + 26, x + w + 14, top + 16);
  ctx.stroke();
  // Tile ridges.
  ctx.save();
  ctx.globalAlpha = 0.35;
  for (let i = 1; i < 7; i += 1) {
    const tx = x + (w / 7) * i;
    line(ctx, tx, top - 18, tx + (i - 3.5) * 3, top + 10, palette.roofEdge, 1.6);
  }
  ctx.restore();
  // Ridge beam.
  ctx.fillStyle = palette.roofEdge;
  roundedRect(ctx, x + 14, top - 27, w - 28, 7, 3);
  ctx.fill();
}

function paintBuildings(ctx, level, params, seed) {
  const { palette } = level;
  BUILDINGS.forEach((building, index) => {
    if (level.kind === 'harbor' && index === 3) return; // lighthouse stands here
    ctx.fillStyle = palette.buildings[index];
    ctx.fillRect(building.x, building.top, building.w, GROUND_Y - building.top);
    // Plaster banding.
    ctx.save();
    ctx.globalAlpha = 0.18;
    ctx.fillStyle = '#ffffff';
    for (let y = building.top + 34; y < GROUND_Y; y += 52) ctx.fillRect(building.x, y, building.w, 3);
    ctx.restore();
    const random = seededRandom(seed, 30 + index);
    for (const win of windowCentres(building)) {
      let lit = random() < 0.62;
      // The planted difference: building 2, middle window, top row.
      if (index === 1 && win.col === 1 && win.row === 0 && params.windowDark) lit = false;
      if (win.y < 338) paintWindow(ctx, palette, win.x, win.y, lit, index * 9 + win.row * 3 + win.col);
    }
    paintRoof(ctx, palette, building);
  });
  // A round clock on the right-hand building (not in the harbour scene).
  if (level.kind !== 'harbor') paintClock(ctx, palette, params, 525, 232);
  if (params.bird) paintBird(ctx, level.kind === 'harbor' ? '#e8eef2' : '#2c2444', 375, 184);
}

function paintClock(ctx, palette, params, x, y) {
  circle(ctx, x, y, 21, '#f3e3c2');
  ctx.beginPath();
  ctx.arc(x, y, 21, 0, Math.PI * 2);
  ctx.strokeStyle = palette.stallDark;
  ctx.lineWidth = 3.5;
  ctx.stroke();
  for (let i = 0; i < 12; i += 1) {
    const a = (i / 12) * Math.PI * 2;
    circle(ctx, x + Math.sin(a) * 16, y - Math.cos(a) * 16, 1.6, palette.stallDark);
  }
  const hourAngle = ((params.clockHour % 12) / 12) * Math.PI * 2;
  line(ctx, x, y, x + Math.sin(hourAngle) * 11, y - Math.cos(hourAngle) * 11, '#33284a', 3.5);
  line(ctx, x, y, x + 13, y - 6, '#33284a', 2.5);
  circle(ctx, x, y, 2.6, '#c8434f');
}

/** A little bird (or gull) perched on a roof ridge. */
function paintBird(ctx, colour, x, y) {
  ellipse(ctx, x, y, 13, 9, colour);
  circle(ctx, x + 11, y - 7, 6.5, colour);
  polygon(ctx, [[x + 17, y - 8], [x + 25, y - 5], [x + 17, y - 3]], '#e8a13c');
  polygon(ctx, [[x - 12, y - 2], [x - 24, y - 9], [x - 20, y + 3]], colour);
  circle(ctx, x + 12.5, y - 8.5, 1.5, '#1c1830');
  line(ctx, x - 2, y + 8, x - 2, y + 14, '#e8a13c', 2);
  line(ctx, x + 4, y + 8, x + 4, y + 14, '#e8a13c', 2);
}

// ---------- lanterns & bunting ----------

function paintLantern(ctx, x, y, size, colour, time, index) {
  const sway = Math.sin(time * 0.9 + index * 1.3) * 2;
  const cx = x + sway;
  glow(ctx, cx, y, size * 2.6, colour, 0.32);
  line(ctx, x, y - size - 8, cx, y - size, 'rgba(20,16,40,0.8)', 1.6);
  ellipse(ctx, cx, y, size * 0.82, size, colour);
  // Ribs and caps.
  ctx.save();
  ctx.globalAlpha = 0.35;
  ctx.strokeStyle = '#7a2a2a';
  ctx.lineWidth = 1.4;
  for (const f of [-0.55, -0.28, 0, 0.28, 0.55]) {
    ctx.beginPath();
    ctx.ellipse(cx, y, Math.abs(f) * size * 0.82 + 1, size, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
  ellipse(ctx, cx, y, size * 0.42, size * 0.62, 'rgba(255,240,200,0.55)');
  ctx.fillStyle = '#8a6a2a';
  ctx.fillRect(cx - size * 0.34, y - size - 3, size * 0.68, 5);
  ctx.fillRect(cx - size * 0.34, y + size - 2, size * 0.68, 5);
  // Tassel.
  line(ctx, cx, y + size + 3, cx, y + size + 13, '#e8b84a', 2.4);
  circle(ctx, cx, y + size + 15, 2.4, '#e84a4a');
}

function paintLanternStrings(ctx, level, params, time) {
  const { palette } = level;
  LANTERN_STRINGS.forEach((string, stringIndex) => {
    ctx.beginPath();
    for (let i = 0; i <= 40; i += 1) {
      const p = stringPoint(string.x0, string.y0, string.x1, string.y1, string.sag, i / 40);
      if (i === 0) ctx.moveTo(p.x, p.y);
      else ctx.lineTo(p.x, p.y);
    }
    ctx.strokeStyle = 'rgba(18,14,38,0.85)';
    ctx.lineWidth = 2;
    ctx.stroke();
    string.ts.forEach((t, index) => {
      if (stringIndex === 0 && params.lanternMissing === index) return;
      const p = stringPoint(string.x0, string.y0, string.x1, string.y1, string.sag, t);
      let colour = palette.lanterns[(index + stringIndex * 2) % palette.lanterns.length];
      if (stringIndex === 1 && params.lanternRecolour === index) colour = '#4a7ad9';
      paintLantern(ctx, p.x, p.y + string.size + 8, string.size, colour, time, index + stringIndex * 10);
    });
  });
}

function paintBunting(ctx, palette, params) {
  const x0 = 248;
  const x1 = 356;
  const y = 228;
  ctx.beginPath();
  for (let i = 0; i <= 24; i += 1) {
    const p = stringPoint(x0, y, x1, y, 22, i / 24);
    if (i === 0) ctx.moveTo(p.x, p.y);
    else ctx.lineTo(p.x, p.y);
  }
  ctx.strokeStyle = 'rgba(18,14,38,0.85)';
  ctx.lineWidth = 2;
  ctx.stroke();
  const colours = ['#e84a4a', '#f2d06b', '#2e9e97', '#e84a4a', '#f28c3c', '#d94f70', '#2e9e97'];
  for (let i = 0; i < 7; i += 1) {
    const t = (i + 0.5) / 7;
    const p = stringPoint(x0, y, x1, y, 22, t);
    let colour = colours[i];
    if (i === 3 && params.flagAlt) colour = '#4a7ad9';
    polygon(ctx, [[p.x - 10, p.y], [p.x + 10, p.y], [p.x, p.y + 24]], colour);
    ctx.save();
    ctx.globalAlpha = 0.25;
    polygon(ctx, [[p.x, p.y], [p.x + 10, p.y], [p.x, p.y + 24]], '#000000');
    ctx.restore();
  }
}

// ---------- stalls, sign, goods ----------

function paintSign(ctx, palette, params) {
  // Vertical hanging sign at x 62..110, y 230..350, glyph in the middle.
  line(ctx, 86, 214, 86, 232, 'rgba(18,14,38,0.9)', 3);
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  roundedRect(ctx, 66, 236, 48, 120, 8);
  ctx.fill();
  ctx.fillStyle = palette.signBoard;
  roundedRect(ctx, 62, 230, 48, 120, 8);
  ctx.fill();
  ctx.strokeStyle = palette.signInk;
  ctx.lineWidth = 2.5;
  roundedRect(ctx, 68, 236, 36, 108, 6);
  ctx.stroke();
  ctx.fillStyle = palette.signInk;
  ctx.font = 'bold 40px "Noto Serif CJK SC", "Noto Sans CJK SC", Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(params.signGlyph, 86, 292);
  circle(ctx, 86, 248, 3, palette.signInk);
  circle(ctx, 86, 332, 3, palette.signInk);
}

function paintAwning(ctx, palette, x0, x1) {
  // Striped scalloped awning: top edge y 282, front edge y 318.
  const stripes = 9;
  for (let i = 0; i < stripes; i += 1) {
    const fx0 = x0 + ((x1 - x0) / stripes) * i;
    const fx1 = x0 + ((x1 - x0) / stripes) * (i + 1);
    const tx0 = x0 + 16 + ((x1 - x0 - 32) / stripes) * i;
    const tx1 = x0 + 16 + ((x1 - x0 - 32) / stripes) * (i + 1);
    polygon(ctx, [[fx0, 318], [fx1, 318], [tx1, 282], [tx0, 282]], i % 2 ? palette.awningB : palette.awningA);
    // Scallop along the front edge.
    ctx.beginPath();
    ctx.arc((fx0 + fx1) / 2, 318, (fx1 - fx0) / 2, 0, Math.PI);
    ctx.fillStyle = i % 2 ? palette.awningB : palette.awningA;
    ctx.fill();
  }
  ctx.save();
  ctx.globalAlpha = 0.22;
  ctx.fillStyle = '#000000';
  ctx.fillRect(x0, 310, x1 - x0, 8);
  ctx.restore();
}

function paintJar(ctx, x, baseY, colour, scale = 1) {
  const w = 30 * scale;
  const h = 46 * scale;
  ellipse(ctx, x, baseY - 2, w * 0.55, 4, 'rgba(0,0,0,0.3)');
  ctx.beginPath();
  ctx.moveTo(x - w * 0.32, baseY - h);
  ctx.bezierCurveTo(x - w * 0.62, baseY - h * 0.72, x - w * 0.58, baseY - h * 0.2, x - w * 0.4, baseY);
  ctx.lineTo(x + w * 0.4, baseY);
  ctx.bezierCurveTo(x + w * 0.58, baseY - h * 0.2, x + w * 0.62, baseY - h * 0.72, x + w * 0.32, baseY - h);
  ctx.closePath();
  ctx.fillStyle = colour;
  ctx.fill();
  ctx.save();
  ctx.globalAlpha = 0.3;
  ellipse(ctx, x - w * 0.22, baseY - h * 0.58, w * 0.13, h * 0.3, '#ffffff');
  ctx.restore();
  ctx.fillStyle = '#8a6a4a';
  roundedRect(ctx, x - w * 0.36, baseY - h - 7 * scale, w * 0.72, 9 * scale, 3);
  ctx.fill();
  // Painted band.
  ctx.save();
  ctx.globalAlpha = 0.5;
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(x - w * 0.52, baseY - h * 0.42, w * 1.04, 5 * scale);
  ctx.restore();
}

function paintTeapot(ctx, x, baseY, colour) {
  ellipse(ctx, x, baseY - 16, 24, 17, colour);
  polygon(ctx, [[x + 18, baseY - 22], [x + 36, baseY - 32], [x + 20, baseY - 10]], colour);
  ctx.beginPath();
  ctx.arc(x - 24, baseY - 18, 10, Math.PI * 0.5, Math.PI * 1.55);
  ctx.strokeStyle = colour;
  ctx.lineWidth = 5;
  ctx.stroke();
  circle(ctx, x, baseY - 35, 5, colour);
  ctx.save();
  ctx.globalAlpha = 0.35;
  ellipse(ctx, x - 8, baseY - 24, 7, 10, '#ffffff');
  ctx.restore();
  // Steam curls.
  ctx.save();
  ctx.globalAlpha = 0.55;
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 2.4;
  for (const dx of [-4, 6]) {
    ctx.beginPath();
    ctx.moveTo(x + dx, baseY - 44);
    ctx.bezierCurveTo(x + dx - 6, baseY - 56, x + dx + 6, baseY - 64, x + dx, baseY - 76);
    ctx.stroke();
  }
  ctx.restore();
}

function paintStallShell(ctx, palette, x0, x1) {
  // Posts, counter and shadowed interior shared by both stalls.
  ctx.fillStyle = 'rgba(24,16,40,0.55)';
  ctx.fillRect(x0 + 12, 318, x1 - x0 - 24, 76);
  ctx.fillStyle = palette.stallDark;
  ctx.fillRect(x0 + 8, 300, 9, 150);
  ctx.fillRect(x1 - 17, 300, 9, 150);
  // Counter with plank lines.
  ctx.fillStyle = palette.stallWood;
  ctx.fillRect(x0 + 12, 392, x1 - x0 - 24, 58);
  ctx.save();
  ctx.globalAlpha = 0.3;
  for (let x = x0 + 34; x < x1 - 16; x += 26) line(ctx, x, 396, x, 446, '#000000', 2);
  ctx.restore();
  ctx.fillStyle = palette.stallDark;
  ctx.fillRect(x0 + 6, 386, x1 - x0 - 12, 10);
  paintAwning(ctx, palette, x0, x1);
  // String of warm bulbs under the awning edge.
  for (let i = 0; i < 7; i += 1) {
    const bx = x0 + 24 + ((x1 - x0 - 48) / 6) * i;
    glow(ctx, bx, 334, 16, '#ffd98a', 0.5);
    circle(ctx, bx, 334, 3.6, '#ffe9b8');
  }
}

function paintLeftStall(ctx, level, params) {
  const { palette } = level;
  paintStallShell(ctx, palette, 24, 252);
  // Hanging strings of peppers and garlic.
  for (const [hx, colour] of [[58, '#d94f3c'], [216, '#e8dcc0']]) {
    line(ctx, hx, 330, hx, 386, 'rgba(18,14,38,0.8)', 1.8);
    for (let i = 0; i < 4; i += 1) {
      ellipse(ctx, hx + (i % 2 ? 5 : -5), 342 + i * 12, 6, 8, colour);
    }
  }
  // Shelf of bottles behind the jars.
  ctx.fillStyle = palette.stallDark;
  ctx.fillRect(66, 356, 150, 6);
  const bottleColours = ['#7ab86a', '#c86a3c', '#4a7ad9', '#b85a7a', '#e8b84a'];
  bottleColours.forEach((colour, i) => {
    const bx = 84 + i * 29;
    roundedRect(ctx, bx - 7, 330, 14, 26, 4);
    ctx.fillStyle = colour;
    ctx.fill();
    ctx.fillRect(bx - 3, 322, 6, 9);
  });
  // The three jars on the counter — the middle one is a difference.
  paintJar(ctx, 84, 392, '#c86a3c');
  paintJar(ctx, 128, 392, params.jarColour, 1.12);
  paintJar(ctx, 172, 392, '#7a5aa8');
  // Basket of oranges.
  polygon(ctx, [[196, 372], [240, 372], [232, 392], [204, 392]], '#a8763e');
  for (const [ox, oy] of [[206, 366], [220, 362], [232, 367], [214, 356]]) circle(ctx, ox, oy, 8, '#f28c3c');
}

function paintRightStall(ctx, level, params) {
  const { palette } = level;
  paintStallShell(ctx, palette, 356, 584);
  // Split curtain (noren) across the back of the stall.
  for (let i = 0; i < 4; i += 1) {
    const cx = 386 + i * 44;
    ctx.fillStyle = palette.curtain;
    roundedRect(ctx, cx, 326, 38, 52, 4);
    ctx.fill();
    circle(ctx, cx + 19, 348, 8, 'rgba(255,240,210,0.85)');
  }
  paintTeapot(ctx, 428, 392, '#b8433c');
  // Stack of bowls and a row of cups.
  for (let i = 0; i < 3; i += 1) {
    ctx.beginPath();
    ctx.arc(512, 384 - i * 9, 17, 0, Math.PI);
    ctx.fillStyle = ['#4a7ad9', '#e8e0cc', '#2e9e97'][i];
    ctx.fill();
  }
  ctx.fillStyle = '#e8e0cc';
  roundedRect(ctx, 546, 376, 17, 15, 3);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(566, 383, 5, -Math.PI / 2, Math.PI / 2);
  ctx.strokeStyle = '#e8e0cc';
  ctx.lineWidth = 3;
  ctx.stroke();
  // Menu board with chalk lines.
  ctx.fillStyle = '#2e2a3a';
  roundedRect(ctx, 462, 336, 40, 50, 4);
  ctx.fill();
  ctx.strokeStyle = '#a8763e';
  ctx.lineWidth = 3;
  roundedRect(ctx, 462, 336, 40, 50, 4);
  ctx.stroke();
  ctx.save();
  ctx.globalAlpha = 0.8;
  for (let i = 0; i < 4; i += 1) line(ctx, 470, 348 + i * 10, 494 - (i % 2) * 8, 348 + i * 10, '#f3e9c8', 2.4);
  ctx.restore();
}

// ---------- cat, crates, plant ----------

function paintCrate(ctx, palette, x, y, w, h) {
  ctx.fillStyle = '#9a6c40';
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = palette.stallDark;
  ctx.lineWidth = 3;
  ctx.strokeRect(x + 2, y + 2, w - 4, h - 4);
  line(ctx, x + 2, y + 2, x + w - 2, y + h - 2, 'rgba(93,56,38,0.55)', 3);
  line(ctx, x + w - 2, y + 2, x + 2, y + h - 2, 'rgba(93,56,38,0.55)', 3);
}

/**
 * The market cat, sitting with its base at (x, baseY). Its tail is a planted
 * difference in two levels: standing up, or curled around its feet.
 */
function paintCat(ctx, params, x, baseY, time) {
  const fur = '#e8e2d4';
  const patch = '#d98a4a';
  ellipse(ctx, x, baseY - 2, 34, 6, 'rgba(0,0,0,0.3)');
  // Tail first, behind the body.
  ctx.strokeStyle = patch;
  ctx.lineWidth = 11;
  ctx.lineCap = 'round';
  ctx.beginPath();
  if (params.catTail === 'up') {
    ctx.moveTo(x + 24, baseY - 14);
    ctx.bezierCurveTo(x + 46, baseY - 30, x + 44, baseY - 62, x + 36, baseY - 82);
  } else {
    ctx.moveTo(x + 24, baseY - 10);
    ctx.bezierCurveTo(x + 48, baseY - 6, x + 40, baseY + 2, x + 12, baseY + 1);
  }
  ctx.stroke();
  ctx.strokeStyle = 'rgba(120,70,30,0.6)';
  ctx.lineWidth = 11;
  ctx.beginPath();
  if (params.catTail === 'up') {
    ctx.moveTo(x + 41, baseY - 52);
    ctx.lineTo(x + 38, baseY - 64);
  }
  ctx.stroke();
  // Body and haunches.
  ellipse(ctx, x, baseY - 30, 27, 32, fur);
  ellipse(ctx, x - 20, baseY - 12, 14, 16, fur);
  ellipse(ctx, x + 20, baseY - 12, 14, 16, fur);
  ellipse(ctx, x + 16, baseY - 40, 10, 15, patch);
  // Front legs and paws.
  ctx.fillStyle = fur;
  roundedRect(ctx, x - 14, baseY - 34, 10, 32, 5);
  ctx.fill();
  roundedRect(ctx, x + 4, baseY - 34, 10, 32, 5);
  ctx.fill();
  ellipse(ctx, x - 9, baseY - 2, 8, 4.5, fur);
  ellipse(ctx, x + 9, baseY - 2, 8, 4.5, fur);
  // Head with ears.
  const headY = baseY - 78;
  polygon(ctx, [[x - 20, headY - 12], [x - 16, headY - 32], [x - 4, headY - 18]], fur);
  polygon(ctx, [[x + 20, headY - 12], [x + 16, headY - 32], [x + 4, headY - 18]], fur);
  polygon(ctx, [[x - 16, headY - 16], [x - 14, headY - 27], [x - 7, headY - 18]], '#e8a7b8');
  polygon(ctx, [[x + 16, headY - 16], [x + 14, headY - 27], [x + 7, headY - 18]], '#e8a7b8');
  circle(ctx, x, headY, 23, fur);
  ellipse(ctx, x + 13, headY - 12, 10, 8, patch);
  // Face: blinking eyes, nose, whiskers.
  const blinking = time % 3.7 < 0.13;
  ctx.strokeStyle = '#33284a';
  ctx.lineWidth = 2.6;
  for (const dx of [-9, 9]) {
    ctx.beginPath();
    if (blinking) {
      ctx.moveTo(x + dx - 4, headY - 1);
      ctx.lineTo(x + dx + 4, headY - 1);
    } else {
      ctx.arc(x + dx, headY - 1, 3.4, 0, Math.PI * 2);
      ctx.fillStyle = '#33284a';
      ctx.fill();
      continue;
    }
    ctx.stroke();
  }
  polygon(ctx, [[x - 3.5, headY + 6], [x + 3.5, headY + 6], [x, headY + 10]], '#d96a7a');
  ctx.save();
  ctx.globalAlpha = 0.65;
  for (const side of [-1, 1]) {
    for (let i = 0; i < 3; i += 1) {
      line(ctx, x + side * 12, headY + 6 + i * 3, x + side * 30, headY + 2 + i * 5, '#ffffff', 1.4);
    }
  }
  ctx.restore();
  // Collar and bell.
  ctx.beginPath();
  ctx.arc(x, headY + 20, 16, Math.PI * 0.15, Math.PI * 0.85);
  ctx.strokeStyle = '#c8434f';
  ctx.lineWidth = 5;
  ctx.stroke();
  if (params.catBell) {
    circle(ctx, x, headY + 37, 5.5, '#f2c14e');
    circle(ctx, x - 1.5, headY + 35, 1.8, '#ffe9a8');
  }
}

function paintPlant(ctx, x, baseY, flowerColour) {
  polygon(ctx, [[x - 20, baseY - 30], [x + 20, baseY - 30], [x + 14, baseY], [x - 14, baseY]], '#b85a3c');
  ctx.fillStyle = '#9a4a30';
  ctx.fillRect(x - 22, baseY - 38, 44, 10);
  for (let i = 0; i < 7; i += 1) {
    const a = -Math.PI / 2 + (i - 3) * 0.42;
    const tipX = x + Math.cos(a) * 34;
    const tipY = baseY - 38 + Math.sin(a) * 34;
    line(ctx, x, baseY - 36, tipX, tipY, '#3f7a4a', 4);
    ellipse(ctx, tipX, tipY, 9, 5, '#4a8a56');
  }
  for (const [fx, fy] of [[-18, -66], [4, -78], [20, -60], [-4, -56]]) {
    for (let petal = 0; petal < 5; petal += 1) {
      const a = (petal / 5) * Math.PI * 2;
      circle(ctx, x + fx + Math.cos(a) * 5, baseY + fy + Math.sin(a) * 5, 4.6, flowerColour);
    }
    circle(ctx, x + fx, baseY + fy, 3.4, '#f2d06b');
  }
}

// ---------- ground variants ----------

function paintGround(ctx, level, seed) {
  const { palette } = level;
  ctx.fillStyle = palette.ground;
  ctx.fillRect(0, GROUND_Y, W, H - GROUND_Y);
  ctx.fillStyle = palette.groundDark;
  ctx.fillRect(0, GROUND_Y, W, 8);
  const random = seededRandom(seed, 41);
  for (let row = 0; row < 3; row += 1) {
    const y = GROUND_Y + 18 + row * 19;
    for (let x = 14 + (row % 2) * 26; x < W; x += 52) {
      ctx.save();
      ctx.globalAlpha = 0.5 + random() * 0.4;
      ellipse(ctx, x + range(random, -5, 5), y, 23, 7.5, palette.cobble);
      ctx.restore();
    }
  }
  // A puddle catching the moonlight.
  ellipse(ctx, 168, 486, 74, 11, 'rgba(140,170,230,0.35)');
  ellipse(ctx, 196, 484, 22, 4, 'rgba(255,233,184,0.5)');
  ellipse(ctx, 448, 494, 52, 8, 'rgba(140,170,230,0.28)');
}

function paintWater(ctx, level, seed, time) {
  const { palette } = level;
  const gradient = ctx.createLinearGradient(0, GROUND_Y, 0, H);
  gradient.addColorStop(0, palette.ground);
  gradient.addColorStop(1, palette.groundDark);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, GROUND_Y, W, H - GROUND_Y);
  // Dock planks along the top of the water.
  ctx.fillStyle = '#6e4a30';
  ctx.fillRect(0, GROUND_Y - 6, W, 14);
  ctx.save();
  ctx.globalAlpha = 0.35;
  for (let x = 20; x < W; x += 44) line(ctx, x, GROUND_Y - 6, x, GROUND_Y + 8, '#000000', 2.5);
  ctx.restore();
  // Shimmering wavelets.
  const random = seededRandom(seed, 43);
  ctx.strokeStyle = 'rgba(220,240,255,0.5)';
  ctx.lineWidth = 2.2;
  for (let i = 0; i < 26; i += 1) {
    const x = random() * W;
    const y = GROUND_Y + 20 + random() * 38;
    const drift = Math.sin(time * 1.2 + i) * 3;
    ctx.beginPath();
    ctx.moveTo(x + drift, y);
    ctx.quadraticCurveTo(x + 9 + drift, y - 3.5, x + 18 + drift, y);
    ctx.stroke();
  }
  ellipse(ctx, 492, 484, 30, 4.5, 'rgba(255,233,184,0.45)');
}

function paintPond(ctx, level, params, seed) {
  const { palette } = level;
  ctx.fillStyle = palette.ground;
  ctx.fillRect(0, GROUND_Y, W, H - GROUND_Y);
  // Stepping stones and grass tufts.
  const random = seededRandom(seed, 47);
  for (let i = 0; i < 16; i += 1) {
    const x = random() * W;
    const y = GROUND_Y + 10 + random() * 48;
    for (let blade = -1; blade <= 1; blade += 1) {
      line(ctx, x, y, x + blade * 4, y - 11, '#4a8a56', 2.2);
    }
  }
  // The pond, with lily pads and one koi (a planted difference).
  ellipse(ctx, 200, 484, 158, 25, '#2e5a6e');
  ellipse(ctx, 200, 482, 150, 21, '#3a708a');
  for (const [lx, ly, lr] of [[96, 478, 17], [300, 488, 14], [140, 494, 12]]) {
    ctx.beginPath();
    ctx.ellipse(lx, ly, lr, lr * 0.42, 0, 0.5, Math.PI * 2 - 0.5);
    ctx.lineTo(lx, ly);
    ctx.closePath();
    ctx.fillStyle = '#4a8a56';
    ctx.fill();
  }
  circle(ctx, 96, 472, 6, '#f2a7c3');
  // Koi: body, tail, fin, eye.
  const kx = 196;
  const ky = 480;
  ellipse(ctx, kx, ky, 30, 9.5, params.koiColour);
  polygon(ctx, [[kx - 28, ky], [kx - 46, ky - 11], [kx - 44, ky + 11]], params.koiColour);
  ellipse(ctx, kx + 2, ky - 8, 10, 4.5, params.koiColour);
  circle(ctx, kx + 20, ky - 2, 2.4, '#1c1830');
  ctx.save();
  ctx.globalAlpha = 0.35;
  ellipse(ctx, kx - 4, ky - 3, 12, 4, '#ffffff');
  ctx.restore();
  ctx.beginPath();
  ctx.ellipse(kx + 6, ky, 44, 13, 0, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(220,240,255,0.4)';
  ctx.lineWidth = 2;
  ctx.stroke();
}

// ---------- level-specific scenery ----------

function paintLighthouse(ctx, palette, params, time) {
  const x = 539;
  if (params.beam) {
    // Sweeping beam, gently breathing with time.
    ctx.save();
    ctx.globalAlpha = 0.32 + 0.06 * Math.sin(time * 0.8);
    polygon(ctx, [[x - 8, 132], [x - 250, 196], [x - 250, 258], [x - 8, 148]], '#ffe9a8');
    ctx.restore();
    glow(ctx, x, 138, 54, '#ffe9a8', 0.55);
  }
  // Tapered striped tower.
  for (let i = 0; i < 5; i += 1) {
    const y0 = 158 + i * 44;
    const half0 = 21 + i * 2.4;
    const half1 = 21 + (i + 1) * 2.4;
    polygon(ctx, [[x - half0, y0], [x + half0, y0], [x + half1, y0 + 44], [x - half1, y0 + 44]],
      i % 2 ? '#e8e0cc' : '#c8434f');
  }
  // Gallery, lamp room and cap.
  ctx.fillStyle = '#2e3648';
  ctx.fillRect(x - 27, 150, 54, 9);
  ctx.fillStyle = params.beam ? '#ffe9a8' : '#5a6474';
  ctx.fillRect(x - 15, 122, 30, 28);
  ctx.strokeStyle = '#2e3648';
  ctx.lineWidth = 3;
  ctx.strokeRect(x - 15, 122, 30, 28);
  line(ctx, x, 122, x, 150, '#2e3648', 2.5);
  polygon(ctx, [[x - 22, 122], [x + 22, 122], [x, 98]], '#2e3648');
  circle(ctx, x, 94, 4, '#2e3648');
  // Door and windows up the tower.
  roundedRect(ctx, x - 9, 336, 18, 34, 8);
  ctx.fillStyle = '#2e3648';
  ctx.fill();
  for (const wy of [206, 282]) {
    ctx.fillStyle = palette.windowLit;
    roundedRect(ctx, x - 7, wy, 14, 19, 6);
    ctx.fill();
  }
}

function paintBoat(ctx, palette, params, time) {
  const bob = Math.sin(time * 1.1) * 2;
  const cx = 300;
  const hullY = 468 + bob;
  ellipse(ctx, cx, hullY + 22, 108, 7, 'rgba(10,30,50,0.4)');
  // Mast, boom and rigging.
  line(ctx, cx, hullY - 8, cx, 348 + bob, '#5d4028', 6);
  line(ctx, cx, 356 + bob, cx - 74, hullY - 16, 'rgba(30,30,50,0.7)', 2);
  line(ctx, cx, 356 + bob, cx + 84, hullY - 14, 'rgba(30,30,50,0.7)', 2);
  // Main sail (a planted difference: its colour) and a small jib.
  polygon(ctx, [[cx + 7, 356 + bob], [cx + 7, hullY - 22], [cx + 78, hullY - 22]], params.sailColour);
  ctx.save();
  ctx.globalAlpha = 0.18;
  polygon(ctx, [[cx + 7, 356 + bob], [cx + 40, hullY - 22], [cx + 78, hullY - 22]], '#7a4a2a');
  ctx.restore();
  polygon(ctx, [[cx - 7, 364 + bob], [cx - 7, hullY - 22], [cx - 62, hullY - 22]], '#e8e0cc');
  // Pennant at the masthead.
  polygon(ctx, [[cx, 348 + bob], [cx + 30, 354 + bob], [cx, 362 + bob]], '#c8434f');
  // Hull with a painted stripe and portholes.
  polygon(ctx, [[cx - 104, hullY - 18], [cx + 104, hullY - 18], [cx + 76, hullY + 16], [cx - 76, hullY + 16]], '#7a4b32');
  polygon(ctx, [[cx - 104, hullY - 18], [cx + 104, hullY - 18], [cx + 98, hullY - 4], [cx - 98, hullY - 4]], '#2e7f8f');
  for (let i = 0; i < 5; i += 1) circle(ctx, cx - 56 + i * 28, hullY + 5, 4.5, '#ffe9a8');
  // Lantern on the stern.
  paintLantern(ctx, cx - 92, hullY - 34, 11, palette.lanterns[0], time, 4);
  // Crates and a coiled rope on deck; the cat rides along.
  paintCrate(ctx, palette, cx - 66, hullY - 46, 34, 28);
  ctx.beginPath();
  ctx.ellipse(cx + 52, hullY - 20, 15, 5, 0, 0, Math.PI * 2);
  ctx.strokeStyle = '#c8a876';
  ctx.lineWidth = 4;
  ctx.stroke();
}

function paintBuoy(ctx, params, time) {
  const x = 118;
  const y = 472 + Math.sin(time * 1.3 + 1) * 2.5;
  ellipse(ctx, x, y + 16, 30, 5, 'rgba(10,30,50,0.4)');
  polygon(ctx, [[x - 17, y + 14], [x + 17, y + 14], [x + 10, y - 16], [x - 10, y - 16]], '#e8e0cc');
  // The stripe is a planted difference.
  polygon(ctx, [[x - 14.5, y + 3], [x + 14.5, y + 3], [x + 12.5, y - 7], [x - 12.5, y - 7]], params.buoyStripe);
  line(ctx, x, y - 16, x, y - 30, '#5a6474', 4);
  glow(ctx, x, y - 34, 20, '#ffd98a', 0.6);
  circle(ctx, x, y - 34, 5, '#ffe9a8');
}

function paintTree(ctx, params, seed) {
  const x = 108;
  // Trunk and branches.
  ctx.strokeStyle = '#4a3428';
  ctx.lineCap = 'round';
  ctx.lineWidth = 17;
  ctx.beginPath();
  ctx.moveTo(x, 452);
  ctx.bezierCurveTo(x - 8, 380, x + 10, 320, x - 2, 258);
  ctx.stroke();
  ctx.lineWidth = 9;
  for (const [bx, by] of [[52, 216], [160, 204], [86, 168], [140, 150]]) {
    ctx.beginPath();
    ctx.moveTo(x - 2, 262);
    ctx.quadraticCurveTo(x + (bx - x) * 0.4, 232, bx, by);
    ctx.stroke();
  }
  // Blossom canopy: clusters of petals (their colour is a difference).
  const random = seededRandom(seed, 51);
  const blobs = [[66, 196, 52], [118, 168, 60], [164, 202, 48], [96, 224, 46], [146, 140, 40], [58, 150, 38]];
  for (const [bx, by, br] of blobs) {
    circle(ctx, bx, by, br, params.blossom);
  }
  for (let i = 0; i < 130; i += 1) {
    const blob = blobs[Math.floor(random() * blobs.length)];
    const a = random() * Math.PI * 2;
    const d = random() * blob[2] * 0.92;
    ctx.save();
    ctx.globalAlpha = 0.35 + random() * 0.45;
    circle(ctx, blob[0] + Math.cos(a) * d, blob[1] + Math.sin(a) * d * 0.82, range(random, 3, 7),
      random() < 0.5 ? '#ffffff' : '#d97aa8');
    ctx.restore();
  }
  // Falling petals.
  for (let i = 0; i < 14; i += 1) {
    const px = 30 + random() * 220;
    const py = 240 + random() * 190;
    ctx.save();
    ctx.globalAlpha = 0.75;
    ellipse(ctx, px, py, 4.5, 2.8, params.blossom);
    ctx.restore();
  }
}

function paintStoneLantern(ctx, params) {
  const x = 540;
  const baseY = 500;
  const stone = '#8a8fa0';
  const stoneDark = '#6a6f82';
  ellipse(ctx, x, baseY - 2, 30, 6, 'rgba(0,0,0,0.3)');
  ctx.fillStyle = stoneDark;
  ctx.fillRect(x - 20, baseY - 14, 40, 12);
  ctx.fillStyle = stone;
  ctx.fillRect(x - 8, baseY - 52, 16, 38);
  ctx.fillRect(x - 17, baseY - 60, 34, 9);
  // Fire box: lit or dark is a planted difference.
  if (params.stoneLit) glow(ctx, x, baseY - 76, 46, '#ffd98a', 0.65);
  ctx.fillStyle = stone;
  roundedRect(ctx, x - 16, baseY - 92, 32, 32, 4);
  ctx.fill();
  ctx.fillStyle = params.stoneLit ? '#ffe9a8' : '#3a3e4e';
  roundedRect(ctx, x - 9, baseY - 86, 18, 20, 3);
  ctx.fill();
  line(ctx, x, baseY - 86, x, baseY - 66, stoneDark, 2.5);
  // Roof and jewel.
  polygon(ctx, [[x - 27, baseY - 92], [x + 27, baseY - 92], [x + 13, baseY - 108], [x - 13, baseY - 108]], stoneDark);
  circle(ctx, x, baseY - 114, 6, stone);
}

// ---------- the whole panel ----------

/**
 * Paint one 600x512 picture. `params` decides the planted differences;
 * `seed` fixes every decorative scatter; `time` animates the gentle bits.
 */
export function paintScene(ctx, level, params, seed, time) {
  const { palette } = level;
  paintSky(ctx, palette);
  paintStars(ctx, seed, time);
  paintMoon(ctx, params);
  paintHills(ctx, palette, seed);
  paintBuildings(ctx, level, params, seed);
  if (level.kind === 'harbor') paintLighthouse(ctx, palette, params, time);
  if (level.kind === 'garden') paintTree(ctx, params, seed);
  if (level.kind === 'harbor') paintWater(ctx, level, seed, time);
  else if (level.kind === 'garden') paintPond(ctx, level, params, seed);
  else paintGround(ctx, level, seed);

  paintLanternStrings(ctx, level, params, time);
  paintLeftStall(ctx, level, params);
  paintRightStall(ctx, level, params);
  paintSign(ctx, palette, params);
  paintBunting(ctx, palette, params);

  if (level.kind === 'harbor') {
    paintBoat(ctx, palette, params, time);
    paintBuoy(ctx, params, time);
    paintCat(ctx, params, 252, 452 + Math.sin(time * 1.1) * 2, time);
    paintPlant(ctx, 40, 500, '#f28c8c');
  } else {
    // Crates in the alley between the stalls, cat on top.
    paintCrate(ctx, palette, 258, 420, 76, 52);
    paintCrate(ctx, palette, 268, 376, 58, 46);
    paintCat(ctx, params, 296, 378, time);
    paintPlant(ctx, 40, 502, '#f28c8c');
    if (level.kind === 'garden') paintStoneLantern(ctx, params);
    else paintPlant(ctx, 564, 502, '#b8a7e8');
  }

  // Warm vignette to settle the picture into its frame.
  const vignette = ctx.createRadialGradient(W / 2, H / 2, H * 0.42, W / 2, H / 2, H * 0.95);
  vignette.addColorStop(0, 'rgba(0,0,0,0)');
  vignette.addColorStop(1, 'rgba(10,6,26,0.34)');
  ctx.fillStyle = vignette;
  ctx.fillRect(0, 0, W, H);
}
