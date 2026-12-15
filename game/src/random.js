// A tiny deterministic random generator (mulberry32). Every decorative
// scatter in the scenes — stars, cobbles, window lights — is seeded, so the
// left and right panels match pixel for pixel except for the seven planted
// differences, and a given ?seed= always paints the same pictures.

export function makeRandom(seed) {
  let state = (seed >>> 0) || 1;
  return function next() {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** A generator seeded from several numbers at once (level, panel, purpose). */
export function seededRandom(...parts) {
  let hash = 2166136261;
  for (const part of parts) {
    hash ^= (part | 0) + 0x9e3779b9;
    hash = Math.imul(hash, 16777619);
  }
  return makeRandom(hash >>> 0);
}

/** Pick a value in [min, max) from a generator. */
export function range(random, min, max) {
  return min + random() * (max - min);
}
