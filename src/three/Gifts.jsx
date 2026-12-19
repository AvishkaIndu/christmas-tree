import { useRef, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import GiftBox from './GiftBox'
import { giftSlot, letterSlot, hashString, mulberry32 } from './geometry'
import { envelopeTexture } from './textures'
import { LETTER_PAPERS } from '../lib/options'

function tapHandler(cb) {
  return (e) => {
    e.stopPropagation()
    if (e.delta > 8) return // was a drag, not a tap
    cb?.()
  }
}

/** One gift resting under the tree; falls from the sky if `delay` >= 0. */
export function FallingGift({ gift, index, delay = -1, onTap, highlight }) {
  const ref = useRef()
  const slot = useMemo(() => giftSlot(index), [index])
  const rnd = useMemo(() => mulberry32(hashString(gift.id)), [gift.id])
  const restRotY = useMemo(() => -slot.angle + Math.PI / 2 + (rnd() - 0.5) * 0.7, [slot, rnd])
  const scale = useMemo(() => 0.82 + rnd() * 0.25, [rnd])
  const st = useRef({
    t: -Math.max(delay, 0),
    y: delay >= 0 ? 7.5 + rnd() * 2 : 0,
    r: delay >= 0 ? slot.radius + 0.9 + rnd() * 0.55 : slot.radius,
    vy: 0,
    spin: (rnd() - 0.5) * 6,
    done: delay < 0,
    pulse: 0,
  })

  useFrame((_, dtRaw) => {
    const g = ref.current
    if (!g) return
    const dt = Math.min(dtRaw, 1 / 30)
    const s = st.current
    if (!s.done) {
      s.t += dt
      if (s.t < 0) {
        g.visible = false
        return
      }
      g.visible = true
      s.vy -= 20 * dt
      s.y += s.vy * dt
      s.r += (slot.radius - s.r) * Math.min(1, dt * 3.6)
      if (s.y <= 0) {
        s.y = 0
        s.vy = -s.vy * 0.36
        s.spin *= 0.4
        if (Math.abs(s.vy) < 0.8) {
          s.vy = 0
          s.r = slot.radius
          s.done = true
        }
      }
      g.position.set(Math.cos(slot.angle) * s.r, s.y, Math.sin(slot.angle) * s.r)
      g.rotation.y = restRotY + s.spin * Math.max(0, s.y) * 0.25
      g.rotation.z = Math.sin(s.t * 9) * 0.12 * Math.min(1, s.y)
      g.rotation.x = Math.cos(s.t * 7) * 0.1 * Math.min(1, s.y)
    } else {
      g.visible = true
      g.position.set(slot.x, 0, slot.z)
      g.rotation.set(0, restRotY, 0)
    }
    // tap wiggle
    if (highlight === gift.id) s.pulse = Math.min(1, s.pulse + dt * 4)
    else s.pulse = Math.max(0, s.pulse - dt * 3)
    if (s.pulse > 0) {
      const k = performance.now() / 1000
      g.rotation.z = Math.sin(k * 30) * 0.08 * s.pulse
      g.position.y += Math.abs(Math.sin(k * 10)) * 0.08 * s.pulse
    }
  })

  return (
    <group
      ref={ref}
      position={[Math.cos(slot.angle) * st.current.r, st.current.y, Math.sin(slot.angle) * st.current.r]}
      scale={scale}
      onClick={tapHandler(() => onTap?.(gift))}
    >
      <GiftBox look={gift.look} />
    </group>
  )
}

/** A sealed envelope hanging on the tree. */
export function HangingLetter({ letter, index, delay = -1, onTap, highlight }) {
  const ref = useRef()
  const swing = useRef()
  const slot = useMemo(() => letterSlot(index), [index])
  const paper = LETTER_PAPERS[letter.look.paper]?.color || '#fbf3df'
  const tex = envelopeTexture(paper, letter.look.seal)
  const st = useRef({ t: -Math.max(delay, 0), done: delay < 0, pulse: 0 })
  const rotY = Math.PI / 2 - slot.angle

  useFrame(({ clock }, dtRaw) => {
    const g = ref.current
    if (!g) return
    const dt = Math.min(dtRaw, 1 / 30)
    const s = st.current
    if (!s.done) {
      s.t += dt
      if (s.t < 0) {
        g.visible = false
        return
      }
      g.visible = true
      const k = Math.min(1, s.t / 1.4)
      const e = 1 - Math.pow(1 - k, 3)
      g.position.set(slot.x * (1 + (1 - e) * 1.5), slot.y + (1 - e) * 5, slot.z * (1 + (1 - e) * 1.5))
      g.rotation.y = rotY + (1 - e) * 6
      if (k >= 1) s.done = true
    } else {
      g.visible = true
      g.position.set(slot.x, slot.y, slot.z)
      g.rotation.y = rotY
    }
    if (highlight === letter.id) s.pulse = Math.min(1, s.pulse + dt * 4)
    else s.pulse = Math.max(0, s.pulse - dt * 3)
    if (swing.current) {
      swing.current.rotation.z = Math.sin(clock.elapsedTime * 1.6 + index) * 0.09 + Math.sin(clock.elapsedTime * 25) * 0.15 * s.pulse
    }
  })

  return (
    <group ref={ref} position={[slot.x, slot.y, slot.z]} rotation={[0, rotY, 0]} onClick={tapHandler(() => onTap?.(letter))}>
      <group ref={swing}>
        <mesh position={[0, -0.06, 0]}>
          <cylinderGeometry args={[0.004, 0.004, 0.12, 4]} />
          <meshBasicMaterial color="#f2c14e" />
        </mesh>
        <mesh position={[0, -0.24, 0.01]} rotation={[-0.08, 0, 0]}>
          <planeGeometry args={[0.36, 0.25]} />
          <meshStandardMaterial map={tex} side={THREE.DoubleSide} roughness={0.8} emissive="#ffffff" emissiveIntensity={0.08} emissiveMap={tex} />
        </mesh>
      </group>
    </group>
  )
}

/** Big letter shown while writing (follows the camera). */
export function LetterPreview({ look }) {
  const paper = LETTER_PAPERS[look.paper]?.color || '#fbf3df'
  const tex = envelopeTexture(paper, look.seal)
  return (
    <mesh>
      <planeGeometry args={[0.9, 0.63]} />
      <meshStandardMaterial map={tex} side={THREE.DoubleSide} roughness={0.8} emissive="#ffffff" emissiveIntensity={0.15} emissiveMap={tex} />
    </mesh>
  )
}
