import * as THREE from 'three'

export function mulberry32(seed) {
  let a = seed >>> 0
  return function () {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export function hashString(s) {
  let h = 2166136261
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return h >>> 0
}

// Tree tiers: radius, height, centre y
export const TIERS = [
  { r: 1.75, h: 1.6, y: 1.55 },
  { r: 1.45, h: 1.45, y: 2.3 },
  { r: 1.15, h: 1.25, y: 2.95 },
  { r: 0.85, h: 1.05, y: 3.5 },
  { r: 0.52, h: 0.85, y: 3.98 },
]
export const TREE_TOP = TIERS[4].y + TIERS[4].h / 2
export const TREE_BOTTOM = TIERS[0].y - TIERS[0].h / 2

export function treeRadiusAt(y) {
  let best = 0
  for (const t of TIERS) {
    const top = t.y + t.h / 2
    const bottom = t.y - t.h / 2
    if (y >= bottom && y <= top) best = Math.max(best, (t.r * (top - y)) / t.h)
  }
  return best
}

export function heartShape(size = 1) {
  const s = new THREE.Shape()
  const k = size
  s.moveTo(0, -0.9 * k)
  s.bezierCurveTo(-0.35 * k, -0.6 * k, -1.0 * k, -0.25 * k, -1.0 * k, 0.25 * k)
  s.bezierCurveTo(-1.0 * k, 0.75 * k, -0.4 * k, 0.95 * k, 0, 0.55 * k)
  s.bezierCurveTo(0.4 * k, 0.95 * k, 1.0 * k, 0.75 * k, 1.0 * k, 0.25 * k)
  s.bezierCurveTo(1.0 * k, -0.25 * k, 0.35 * k, -0.6 * k, 0, -0.9 * k)
  return s
}

export function starShape(outer = 1, inner = 0.45, points = 5) {
  const s = new THREE.Shape()
  for (let i = 0; i < points * 2; i++) {
    const r = i % 2 === 0 ? outer : inner
    const a = (Math.PI / points) * i + Math.PI / 2
    const x = Math.cos(a) * r
    const y = Math.sin(a) * r
    if (i === 0) s.moveTo(x, y)
    else s.lineTo(x, y)
  }
  s.closePath()
  return s
}

/** Positions for gifts spread around the outside of the tree, front-first. */
export function giftSlot(index) {
  let ring = 0
  let start = 0
  for (;;) {
    const baseRadius = 1.9 + ring * 0.75
    const count = Math.floor((2 * Math.PI * baseRadius) / 0.88)
    if (index < start + count) {
      const j = index - start
      const step = (2 * Math.PI) / count
      // 0, +1, -1, +2, -2 ... around the front (+z)
      const k = j === 0 ? 0 : j % 2 ? Math.ceil(j / 2) : -j / 2
      const jitterR = (((index * 37) % 11) - 5) * 0.035
      const jitterA = (((index * 53) % 11) - 5) * 0.025
      const radius = baseRadius + jitterR
      const angle = Math.PI / 2 + k * step + (ring % 2) * step * 0.5 + jitterA
      return { x: Math.cos(angle) * radius, z: Math.sin(angle) * radius, angle, radius, ring }
    }
    start += count
    ring++
  }
}

/** Positions for letters hanging on the tree. */
export function letterSlot(index) {
  const golden = 2.39996323
  const angle = Math.PI / 2 + ((index * golden) % (Math.PI * 2)) - (index % 2 ? 0.5 : -0.4)
  const y = 1.15 + ((index * 0.61803398875) % 1) * 2.35
  const r = treeRadiusAt(y) + 0.1
  return { x: Math.cos(angle) * r, y, z: Math.sin(angle) * r, angle }
}
