// Lantern Market — Spot the Difference: shared layout constants.
//
// The whole game is drawn on one 1280x720 logical canvas (scaled to fit the
// window, letterboxed). Two picture panels sit side by side under a HUD bar;
// every scene is drawn inside a 600x512 panel coordinate space, so a
// difference is just a point + radius in that space, identical on both sides.

export const VIEW = { width: 1280, height: 720 };

/** The two picture panels: left is the original, right is the altered copy. */
export const PANEL = {
  width: 600,
  height: 512,
  y: 112,
  leftX: 24,
  rightX: 656,
  radius: 18,
};

/** HUD bar across the top and the instruction strip across the bottom. */
export const HUD = { height: 96, footerY: 640 };

export const RULES = {
  differencesPerLevel: 7,
  hintsPerLevel: 3,
  /** A click counts as finding a difference within this many panel pixels. */
  hitRadius: 36,
  /** Seconds added to the clock for a wrong click. */
  wrongClickPenaltySeconds: 5,
  /** Score costs, subtracted from a level's base score. */
  baseScore: 1200,
  perSecondCost: 2,
  perMistakeCost: 40,
  perHintCost: 75,
  minLevelScore: 150,
};

/** System font stacks only — the game loads nothing from the network. */
export const FONTS = {
  title: '"Georgia", "Times New Roman", serif',
  ui: '"Segoe UI", "Helvetica Neue", Arial, sans-serif',
  sign: '"Georgia", serif',
};

/**
 * Point on a sagging lantern string (a quadratic curve from (x0,y0) to
 * (x1,y1) whose control point hangs `sag` pixels below the midpoint).
 * Shared by the scene painter and the level data so difference markers land
 * exactly on the lanterns they describe.
 */
export function stringPoint(x0, y0, x1, y1, sag, t) {
  const cx = (x0 + x1) / 2;
  const cy = (y0 + y1) / 2 + sag * 2;
  const u = 1 - t;
  return {
    x: u * u * x0 + 2 * u * t * cx + t * t * x1,
    y: u * u * y0 + 2 * u * t * cy + t * t * y1,
  };
}

/** The two lantern strings that cross every scene, and where lanterns hang. */
export const LANTERN_STRINGS = [
  { x0: -12, y0: 92, x1: 612, y1: 80, sag: 40, size: 17, ts: [0.07, 0.19, 0.31, 0.43, 0.55, 0.67, 0.79, 0.91] },
  { x0: -12, y0: 162, x1: 612, y1: 150, sag: 32, size: 13, ts: [0.05, 0.16, 0.27, 0.38, 0.49, 0.6, 0.71, 0.82, 0.93] },
];

/** Centre of lantern `index` on string `stringIndex`, in panel coordinates. */
export function lanternCentre(stringIndex, index) {
  const s = LANTERN_STRINGS[stringIndex];
  const p = stringPoint(s.x0, s.y0, s.x1, s.y1, s.sag, s.ts[index]);
  return { x: p.x, y: p.y + s.size + 8 };
}

/** Format a number of seconds as m:ss for the HUD clock. */
export function formatClock(totalSeconds) {
  const s = Math.max(0, Math.floor(totalSeconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}
