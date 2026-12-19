import * as THREE from 'three'

const cache = new Map()

function canvasTex(key, w, h, draw, { repeat = 1 } = {}) {
  if (cache.has(key)) return cache.get(key)
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  const ctx = c.getContext('2d')
  draw(ctx, w, h)
  const tex = new THREE.CanvasTexture(c)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.anisotropy = 4
  if (repeat !== 1) {
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping
    tex.repeat.set(repeat, repeat)
  }
  cache.set(key, tex)
  return tex
}

export function shade(hex, amt) {
  const c = new THREE.Color(hex)
  const hsl = {}
  c.getHSL(hsl)
  c.setHSL(hsl.h, hsl.s, Math.max(0, Math.min(1, hsl.l + amt)))
  return '#' + c.getHexString()
}

function isLight(hex) {
  const c = new THREE.Color(hex)
  return c.r * 0.299 + c.g * 0.587 + c.b * 0.114 > 0.7
}

export function starPath(ctx, cx, cy, outer, inner, points = 5) {
  ctx.beginPath()
  for (let i = 0; i < points * 2; i++) {
    const r = i % 2 === 0 ? outer : inner
    const a = (Math.PI / points) * i - Math.PI / 2
    ctx.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r)
  }
  ctx.closePath()
}

/** Wrapping paper texture */
export function wrapTexture(color, pattern) {
  return canvasTex(`wrap:${color}:${pattern}`, 256, 256, (ctx, w, h) => {
    ctx.fillStyle = color
    ctx.fillRect(0, 0, w, h)
    const accent = isLight(color) ? shade(color, -0.25) : shade(color, 0.22)
    ctx.fillStyle = accent
    ctx.strokeStyle = accent
    if (pattern === 'stripes') {
      ctx.lineWidth = 22
      for (let i = -w; i < w * 2; i += 64) {
        ctx.beginPath()
        ctx.moveTo(i, 0)
        ctx.lineTo(i + h, h)
        ctx.stroke()
      }
    } else if (pattern === 'dots') {
      for (let y = 0; y < h; y += 42) {
        for (let x = (y / 42) % 2 ? 21 : 0; x < w + 21; x += 42) {
          ctx.beginPath()
          ctx.arc(x, y + 21, 8, 0, Math.PI * 2)
          ctx.fill()
        }
      }
    } else if (pattern === 'stars') {
      ctx.fillStyle = isLight(color) ? shade(color, -0.3) : '#ffe7a0'
      const pts = [[40, 40], [150, 70], [220, 30], [90, 140], [200, 170], [30, 210], [140, 225]]
      pts.forEach(([x, y], i) => {
        starPath(ctx, x, y, 14 + (i % 3) * 3, 6 + (i % 3))
        ctx.fill()
      })
    } else if (pattern === 'checks') {
      ctx.globalAlpha = 0.55
      for (let i = 0; i < w; i += 64) ctx.fillRect(i, 0, 28, h)
      for (let j = 0; j < h; j += 64) ctx.fillRect(0, j, w, 28)
      ctx.globalAlpha = 1
    } else {
      // subtle paper sheen
      const g = ctx.createLinearGradient(0, 0, w, h)
      g.addColorStop(0, 'rgba(255,255,255,0.10)')
      g.addColorStop(0.5, 'rgba(255,255,255,0)')
      g.addColorStop(1, 'rgba(0,0,0,0.10)')
      ctx.fillStyle = g
      ctx.fillRect(0, 0, w, h)
    }
  })
}

/** Soft round glow used for lights, snow and halos */
export function glowTexture() {
  return canvasTex('glow', 128, 128, (ctx, w, h) => {
    const g = ctx.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2)
    g.addColorStop(0, 'rgba(255,255,255,1)')
    g.addColorStop(0.25, 'rgba(255,255,255,0.75)')
    g.addColorStop(0.6, 'rgba(255,255,255,0.15)')
    g.addColorStop(1, 'rgba(255,255,255,0)')
    ctx.fillStyle = g
    ctx.fillRect(0, 0, w, h)
  })
}

export function snowTexture() {
  return canvasTex('snow', 64, 64, (ctx, w, h) => {
    const g = ctx.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2)
    g.addColorStop(0, 'rgba(255,255,255,1)')
    g.addColorStop(0.5, 'rgba(255,255,255,0.8)')
    g.addColorStop(1, 'rgba(255,255,255,0)')
    ctx.fillStyle = g
    ctx.fillRect(0, 0, w, h)
  })
}

/** Envelope texture for letters hanging on the tree */
export function envelopeTexture(paper, seal) {
  return canvasTex(`env:${paper}:${seal}`, 256, 180, (ctx, w, h) => {
    ctx.fillStyle = paper
    ctx.fillRect(0, 0, w, h)
    ctx.strokeStyle = shade(paper, -0.18)
    ctx.lineWidth = 5
    ctx.strokeRect(3, 3, w - 6, h - 6)
    // flap
    ctx.fillStyle = shade(paper, -0.06)
    ctx.beginPath()
    ctx.moveTo(0, 0)
    ctx.lineTo(w / 2, h * 0.58)
    ctx.lineTo(w, 0)
    ctx.closePath()
    ctx.fill()
    ctx.stroke()
    ctx.beginPath()
    ctx.moveTo(0, h)
    ctx.lineTo(w * 0.42, h * 0.5)
    ctx.moveTo(w, h)
    ctx.lineTo(w * 0.58, h * 0.5)
    ctx.stroke()
    // wax seal
    ctx.fillStyle = seal
    ctx.beginPath()
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * Math.PI * 2
      const r = i % 2 ? 26 : 30
      ctx.lineTo(w / 2 + Math.cos(a) * r, h * 0.58 + Math.sin(a) * r)
    }
    ctx.closePath()
    ctx.fill()
    ctx.fillStyle = shade(seal, -0.15)
    ctx.beginPath()
    ctx.arc(w / 2, h * 0.58, 18, 0, Math.PI * 2)
    ctx.fill()
    // heart on seal
    ctx.fillStyle = shade(seal, 0.25)
    const cx = w / 2, cy = h * 0.58 - 2
    ctx.beginPath()
    ctx.moveTo(cx, cy + 9)
    ctx.bezierCurveTo(cx - 14, cy - 2, cx - 6, cy - 12, cx, cy - 4)
    ctx.bezierCurveTo(cx + 6, cy - 12, cx + 14, cy - 2, cx, cy + 9)
    ctx.fill()
  })
}
