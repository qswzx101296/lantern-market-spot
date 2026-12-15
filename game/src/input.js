// Pointer and keyboard input, translated into the game's 1280x720 logical
// coordinates. The canvas is letterboxed to fit the window, so a click's
// client position is mapped back through the same fit transform main.js
// uses to draw — what you click is exactly what you see.

import { PANEL, VIEW } from './config.js';

/** Scale + offset that fit the logical view into a canvas of cssW x cssH. */
export function fitTransform(cssWidth, cssHeight) {
  const scale = Math.min(cssWidth / VIEW.width, cssHeight / VIEW.height);
  return {
    scale,
    offsetX: (cssWidth - VIEW.width * scale) / 2,
    offsetY: (cssHeight - VIEW.height * scale) / 2,
  };
}

/** Which panel a logical point falls in, and where inside it (or null). */
export function panelAt(x, y) {
  if (y < PANEL.y || y > PANEL.y + PANEL.height) return null;
  if (x >= PANEL.leftX && x <= PANEL.leftX + PANEL.width) {
    return { panel: 'left', x: x - PANEL.leftX, y: y - PANEL.y };
  }
  if (x >= PANEL.rightX && x <= PANEL.rightX + PANEL.width) {
    return { panel: 'right', x: x - PANEL.rightX, y: y - PANEL.y };
  }
  return null;
}

/** The topmost button containing a logical point, or null. */
export function buttonAt(buttons, x, y) {
  for (let i = buttons.length - 1; i >= 0; i -= 1) {
    const b = buttons[i];
    if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) return b;
  }
  return null;
}

/**
 * Wire pointer + keyboard events to handlers:
 *   onPointer(logicalX, logicalY) for clicks/taps anywhere on the canvas
 *   onKey(key) for keydown, with the raw KeyboardEvent.key
 */
export function attachInput(canvas, { onPointer, onKey }) {
  canvas.addEventListener('pointerdown', (event) => {
    const rect = canvas.getBoundingClientRect();
    const fit = fitTransform(rect.width, rect.height);
    const x = (event.clientX - rect.left - fit.offsetX) / fit.scale;
    const y = (event.clientY - rect.top - fit.offsetY) / fit.scale;
    onPointer(x, y);
  });
  window.addEventListener('keydown', (event) => {
    if (event.key === ' ') event.preventDefault(); // keep Space from scrolling
    onKey(event.key);
  });
}
