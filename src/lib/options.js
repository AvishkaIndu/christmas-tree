// All customisation options in one place.

export const TREE_COLORS = {
  classic: { label: 'Classic', tiers: ['#1f7a3a', '#238a42', '#289a4a', '#2eaa52', '#36b85b'], trunk: '#6b3e1f' },
  frost: { label: 'Frosty', tiers: ['#5fa8a0', '#72b8b0', '#86c8c0', '#9ad6cf', '#b4e6df'], trunk: '#7a5a43' },
  pine: { label: 'Deep Pine', tiers: ['#0f4d34', '#135a3c', '#176845', '#1b764e', '#208558'], trunk: '#4f2d16' },
  pink: { label: 'Pink', tiers: ['#d9658f', '#e2779c', '#ea8aa9', '#f19db7', '#f6b2c6'], trunk: '#8a5a6a' },
  gold: { label: 'Gold', tiers: ['#b8862b', '#c99633', '#d8a73d', '#e5b84b', '#f0c95e'], trunk: '#6b4a1f' },
  snow: { label: 'Snow White', tiers: ['#dfe8f0', '#e6eef4', '#edf3f8', '#f3f7fb', '#fafcfe'], trunk: '#8a7a6a' },
}

export const LIGHT_SETS = {
  warm: { label: 'Warm', colors: ['#ffd27a', '#ffc35c', '#ffe3a3'] },
  rainbow: { label: 'Rainbow', colors: ['#ff4d4d', '#ffd23f', '#3ddc84', '#3da5ff', '#c06bff'] },
  icy: { label: 'Icy Blue', colors: ['#8fd8ff', '#ffffff', '#5ab8ff'] },
  candy: { label: 'Candy', colors: ['#ff4d6d', '#ffffff', '#ff8fab'] },
  emerald: { label: 'Gold & Green', colors: ['#ffd23f', '#3ddc84'] },
  off: { label: 'Off', colors: [] },
}

export const LIGHT_MODES = {
  twinkle: { label: 'Twinkle' },
  chase: { label: 'Chase' },
  steady: { label: 'Steady' },
}

export const ORNAMENT_SETS = {
  redgold: { label: 'Red & Gold', colors: ['#d62839', '#f2c14e', '#b5121b'] },
  silverblue: { label: 'Silver & Blue', colors: ['#c0c8d8', '#3a6ea5', '#8fb8de'] },
  rainbow: { label: 'Rainbow', colors: ['#e63946', '#f4a261', '#e9c46a', '#2a9d8f', '#4361ee', '#9b5de5'] },
  pastel: { label: 'Pastel', colors: ['#ffc8dd', '#bde0fe', '#cdb4db', '#fdffb6', '#caffbf'] },
  purple: { label: 'Royal', colors: ['#7b2cbf', '#c77dff', '#f2c14e'] },
  none: { label: 'None', colors: [] },
}

export const TOPPERS = {
  star: { label: '⭐ Star' },
  heart: { label: '❤️ Heart' },
  snowflake: { label: '❄️ Snowflake' },
  bow: { label: '🎀 Bow' },
}

export const SCENES = {
  night: { label: 'Starry Night', top: '#050a24', bottom: '#1b2a5c', ground: '#e8f0ff', stars: true, fog: '#16224a' },
  aurora: { label: 'Aurora', top: '#04141f', bottom: '#1f6b62', ground: '#e0fff6', stars: true, fog: '#0f3d3a', aurora: true },
  sunset: { label: 'Winter Dusk', top: '#2a1a4a', bottom: '#f08a7e', ground: '#fff0ec', stars: false, fog: '#7a4a6a' },
  snowy: { label: 'Snow Day', top: '#7fa6c9', bottom: '#dfeaf3', ground: '#ffffff', stars: false, fog: '#b9cfe0' },
  royal: { label: 'Royal Purple', top: '#12002b', bottom: '#4b1d78', ground: '#f1e8ff', stars: true, fog: '#2a1050' },
}

export const DEFAULT_TREE = {
  treeColor: 'classic',
  lights: 'warm',
  lightMode: 'twinkle',
  ornaments: 'redgold',
  garland: true,
  topper: 'star',
  scene: 'night',
  snow: true,
}

export function normalizeConfig(c = {}) {
  const out = { ...DEFAULT_TREE, ...c }
  if (!TREE_COLORS[out.treeColor]) out.treeColor = DEFAULT_TREE.treeColor
  if (!LIGHT_SETS[out.lights]) out.lights = DEFAULT_TREE.lights
  if (!LIGHT_MODES[out.lightMode]) out.lightMode = DEFAULT_TREE.lightMode
  if (!ORNAMENT_SETS[out.ornaments]) out.ornaments = DEFAULT_TREE.ornaments
  if (!TOPPERS[out.topper]) out.topper = DEFAULT_TREE.topper
  if (!SCENES[out.scene]) out.scene = DEFAULT_TREE.scene
  out.garland = !!out.garland
  out.snow = !!out.snow
  return out
}

// ---------------------------------------------------------------------------
// Gifts
// ---------------------------------------------------------------------------
export const GIFT_SHAPES = {
  cube: { label: 'Cube', icon: '◼️' },
  tall: { label: 'Tall', icon: '▮' },
  flat: { label: 'Wide', icon: '▬' },
  round: { label: 'Round', icon: '⬤' },
  heart: { label: 'Heart', icon: '❤' },
}

export const WRAP_COLORS = [
  '#d62839', '#1f7a3a', '#2a5bd7', '#7b2cbf', '#f2c14e',
  '#ff8fab', '#14b8a6', '#f97316', '#f5f5f5', '#1f2937',
]

export const WRAP_PATTERNS = {
  solid: { label: 'Plain' },
  stripes: { label: 'Stripes' },
  dots: { label: 'Dots' },
  stars: { label: 'Stars' },
  checks: { label: 'Checks' },
}

export const RIBBON_STYLES = {
  bow: { label: 'Classic Bow' },
  big: { label: 'Big Bow' },
  curly: { label: 'Curly' },
  star: { label: 'Star' },
  simple: { label: 'Simple' },
}

export const RIBBON_COLORS = ['#f2c14e', '#ffffff', '#d62839', '#c0c8d8', '#1f7a3a', '#ff8fab', '#2a5bd7', '#7b2cbf']

export const GIFT_ITEMS = [
  { id: 'teddy', e: '🧸', label: 'Teddy' },
  { id: 'choco', e: '🍫', label: 'Chocolate' },
  { id: 'cake', e: '🎂', label: 'Cake' },
  { id: 'cookie', e: '🍪', label: 'Cookies' },
  { id: 'candy', e: '🍭', label: 'Candy' },
  { id: 'cane', e: '🍬', label: 'Sweets' },
  { id: 'rose', e: '🌹', label: 'Rose' },
  { id: 'flowers', e: '💐', label: 'Flowers' },
  { id: 'ring', e: '💍', label: 'Ring' },
  { id: 'gem', e: '💎', label: 'Diamond' },
  { id: 'watch', e: '⌚', label: 'Watch' },
  { id: 'phone', e: '📱', label: 'Phone' },
  { id: 'headphones', e: '🎧', label: 'Headphones' },
  { id: 'game', e: '🎮', label: 'Game' },
  { id: 'book', e: '📚', label: 'Books' },
  { id: 'art', e: '🎨', label: 'Art set' },
  { id: 'scarf', e: '🧣', label: 'Scarf' },
  { id: 'shoes', e: '👟', label: 'Sneakers' },
  { id: 'perfume', e: '🧴', label: 'Perfume' },
  { id: 'coffee', e: '☕', label: 'Coffee' },
  { id: 'candle', e: '🕯️', label: 'Candle' },
  { id: 'plant', e: '🪴', label: 'Plant' },
  { id: 'puppy', e: '🐶', label: 'Puppy' },
  { id: 'kitten', e: '🐱', label: 'Kitten' },
  { id: 'hug', e: '🤗', label: 'A big hug' },
  { id: 'kiss', e: '😘', label: 'Kisses' },
  { id: 'heart', e: '💖', label: 'My love' },
  { id: 'luck', e: '🍀', label: 'Good luck' },
  { id: 'money', e: '💸', label: 'Money' },
  { id: 'ticket', e: '✈️', label: 'A trip' },
]
export const itemById = Object.fromEntries(GIFT_ITEMS.map((i) => [i.id, i]))
export const MAX_ITEMS = 4

export const DEFAULT_GIFT = {
  shape: 'cube',
  color: '#d62839',
  pattern: 'stripes',
  ribbon: 'bow',
  ribbonColor: '#f2c14e',
}

export const LETTER_PAPERS = {
  cream: { label: 'Cream', color: '#fbf3df', ink: '#5b3a1e' },
  rose: { label: 'Rose', color: '#ffe3ea', ink: '#7a2e45' },
  sky: { label: 'Sky', color: '#e3f1ff', ink: '#1e3a5f' },
  mint: { label: 'Mint', color: '#e3fbef', ink: '#1e5a3e' },
  kraft: { label: 'Kraft', color: '#d9b88f', ink: '#3e2a14' },
}
export const LETTER_SEALS = ['#b5121b', '#f2c14e', '#1f7a3a', '#2a5bd7', '#7b2cbf', '#ff8fab']

export const DEFAULT_LETTER = { paper: 'cream', seal: '#b5121b' }

export function normalizeLook(kind, look = {}) {
  if (kind === 'letter') {
    const l = { ...DEFAULT_LETTER, ...look }
    if (!LETTER_PAPERS[l.paper]) l.paper = DEFAULT_LETTER.paper
    if (!/^#[0-9a-f]{6}$/i.test(l.seal)) l.seal = DEFAULT_LETTER.seal
    return l
  }
  const g = { ...DEFAULT_GIFT, ...look }
  if (!GIFT_SHAPES[g.shape]) g.shape = DEFAULT_GIFT.shape
  if (!WRAP_PATTERNS[g.pattern]) g.pattern = DEFAULT_GIFT.pattern
  if (!RIBBON_STYLES[g.ribbon]) g.ribbon = DEFAULT_GIFT.ribbon
  if (!/^#[0-9a-f]{6}$/i.test(g.color)) g.color = DEFAULT_GIFT.color
  if (!/^#[0-9a-f]{6}$/i.test(g.ribbonColor)) g.ribbonColor = DEFAULT_GIFT.ribbonColor
  return g
}
