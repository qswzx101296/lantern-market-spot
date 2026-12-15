// The three scenes and their seven planted differences each.
//
// A scene is painted from a parameter object (see scene.js): moon phase,
// sign glyph, jar colour, cat tail, and so on. The left panel uses the
// level's `base` parameters; the right panel uses `base` with `alt`
// overrides applied. Each entry in `differences` names the spot a player
// must click (panel coordinates) and describes what changed, so the data
// here is the single source of truth for both painting and hit-testing.

import { lanternCentre } from './config.js';

const missingLantern = lanternCentre(0, 5); // big string, sixth lantern
const recolouredLantern = lanternCentre(1, 2); // small string, third lantern

export const LEVELS = [
  {
    id: 'lantern-market',
    name: 'Lantern Market',
    subtitle: 'Festival night on Lantern Street',
    kind: 'market',
    palette: {
      skyTop: '#1b2350', skyMid: '#3a2a63', skyLow: '#8a4a6b',
      hill: '#2a2450',
      buildings: ['#4a3560', '#573d63', '#43305c', '#503a66'],
      roof: '#2e2148', roofEdge: '#6b4a7a',
      windowLit: '#ffd98a', windowDark: '#2c2748',
      ground: '#4c3a5e', groundDark: '#3c2d4e', cobble: '#5d4a70',
      stallWood: '#7a4b32', stallDark: '#5d3826',
      awningA: '#c8434f', awningB: '#f3e3c2',
      curtain: '#2e7f7a', signBoard: '#8a2f3a', signInk: '#ffe9b8',
      lanterns: ['#e84a4a', '#f28c3c', '#e8b84a', '#d94f70'],
      accent: '#ffd166',
    },
    base: {
      moon: 'full', lanternMissing: -1, lanternRecolour: -1,
      signGlyph: '茶', jarColour: '#2e9e97', catTail: 'up', catBell: true,
      windowDark: false, flagAlt: false, bird: true, clockHour: 7,
      sailColour: '#f3e3c2', beam: true, buoyStripe: '#e84a4a',
      blossom: '#f2a7c3', stoneLit: true, koiColour: '#e8703c',
    },
    alt: {
      moon: 'crescent', lanternMissing: 5, signGlyph: '酒',
      jarColour: '#c04a9e', catTail: 'curl', windowDark: true, flagAlt: true,
    },
    differences: [
      { id: 'moon', label: 'The moon turned into a crescent', x: 498, y: 76, r: 40 },
      { id: 'lantern', label: 'A lantern is missing from the big string', x: missingLantern.x, y: missingLantern.y, r: 34 },
      { id: 'sign', label: 'The hanging sign changed its character', x: 86, y: 290, r: 42 },
      { id: 'window', label: 'One upstairs window went dark', x: 222, y: 216, r: 34 },
      { id: 'jar', label: 'The middle jar changed colour', x: 128, y: 368, r: 34 },
      { id: 'flag', label: 'The middle bunting flag changed colour', x: 300, y: 258, r: 32 },
      { id: 'cat-tail', label: "The cat's tail curled down", x: 332, y: 338, r: 38 },
    ],
  },
  {
    id: 'harbor-dusk',
    name: 'Harbor at Dusk',
    subtitle: 'Fishing boats coming home',
    kind: 'harbor',
    palette: {
      skyTop: '#173a5e', skyMid: '#2a5a7a', skyLow: '#d97a52',
      hill: '#1d3a52',
      buildings: ['#33566e', '#3d6076', '#2e4e66', '#385a72'],
      roof: '#1e3648', roofEdge: '#4a7086',
      windowLit: '#ffe3a1', windowDark: '#22384a',
      ground: '#2a5a72', groundDark: '#1f465c', cobble: '#3a708a',
      stallWood: '#6e4a30', stallDark: '#543824',
      awningA: '#2e7f8f', awningB: '#f0e6cc',
      curtain: '#c86a3c', signBoard: '#24506b', signInk: '#ffe9b8',
      lanterns: ['#f28c3c', '#e8b84a', '#e84a4a', '#f2d06b'],
      accent: '#ffd166',
    },
    base: {
      moon: 'crescent', lanternMissing: -1, lanternRecolour: -1,
      signGlyph: '魚', jarColour: '#3c7ac8', catTail: 'up', catBell: true,
      windowDark: false, flagAlt: false, bird: true, clockHour: 6,
      sailColour: '#f3e3c2', beam: true, buoyStripe: '#e84a4a',
      blossom: '#f2a7c3', stoneLit: true, koiColour: '#e8703c',
    },
    alt: {
      signGlyph: '船', lanternRecolour: 2, bird: false,
      sailColour: '#d94f4f', beam: false, buoyStripe: '#f2d06b', windowDark: true,
    },
    differences: [
      { id: 'sail', label: "The boat's sail turned red", x: 334, y: 410, r: 44 },
      { id: 'beam', label: 'The lighthouse beam went out', x: 512, y: 138, r: 42 },
      { id: 'gull', label: 'The gull on the roof flew away', x: 375, y: 184, r: 34 },
      { id: 'sign', label: 'The dock sign changed its character', x: 86, y: 290, r: 42 },
      { id: 'lantern', label: 'A small lantern changed colour', x: recolouredLantern.x, y: recolouredLantern.y, r: 32 },
      { id: 'window', label: 'One upstairs window went dark', x: 222, y: 216, r: 34 },
      { id: 'buoy', label: "The buoy's stripe changed colour", x: 118, y: 472, r: 36 },
    ],
  },
  {
    id: 'garden-tea-house',
    name: 'Garden Tea House',
    subtitle: 'Blossom, koi and quiet tea',
    kind: 'garden',
    palette: {
      skyTop: '#2a2a5e', skyMid: '#5a3a6e', skyLow: '#c87a7a',
      hill: '#2e3a4a',
      buildings: ['#4e4460', '#584a66', '#463c58', '#52466a'],
      roof: '#33284a', roofEdge: '#7a5a86',
      windowLit: '#ffd98a', windowDark: '#2e2a44',
      ground: '#3a5240', groundDark: '#2e4234', cobble: '#4a6a52',
      stallWood: '#7a5238', stallDark: '#5d3e2a',
      awningA: '#7a9e4f', awningB: '#f3e9c8',
      curtain: '#b85a7a', signBoard: '#3f6b4f', signInk: '#ffeec2',
      lanterns: ['#f2a7c3', '#e8b84a', '#f28c3c', '#d94f70'],
      accent: '#ffd166',
    },
    base: {
      moon: 'crescent', lanternMissing: -1, lanternRecolour: -1,
      signGlyph: '茶', jarColour: '#7a9e4f', catTail: 'curl', catBell: true,
      windowDark: false, flagAlt: false, bird: true, clockHour: 5,
      sailColour: '#f3e3c2', beam: true, buoyStripe: '#e84a4a',
      blossom: '#f2a7c3', stoneLit: true, koiColour: '#e8703c',
    },
    alt: {
      moon: 'full', signGlyph: '花', jarColour: '#c86a3c', catTail: 'up',
      blossom: '#f6f0e6', stoneLit: false, koiColour: '#f6f0e6',
    },
    differences: [
      { id: 'blossom', label: 'The blossom turned white', x: 112, y: 196, r: 52 },
      { id: 'moon', label: 'The crescent moon became full', x: 498, y: 76, r: 40 },
      { id: 'sign', label: 'The tea-house sign changed its character', x: 86, y: 290, r: 42 },
      { id: 'jar', label: 'The middle jar changed colour', x: 128, y: 368, r: 34 },
      { id: 'stone-lantern', label: 'The stone lantern went out', x: 540, y: 440, r: 38 },
      { id: 'koi', label: 'The koi turned white', x: 196, y: 480, r: 40 },
      { id: 'cat-tail', label: "The cat's tail stood up", x: 332, y: 338, r: 38 },
    ],
  },
];

/** Parameters for one panel: the original, or the altered copy. */
export function panelParams(level, altered) {
  return altered ? { ...level.base, ...level.alt } : { ...level.base };
}
