import { useMemo, useRef, useLayoutEffect } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { TREE_COLORS, LIGHT_SETS, ORNAMENT_SETS } from '../lib/options'
import { TIERS, TREE_TOP, treeRadiusAt, mulberry32, heartShape, starShape } from './geometry'
import { glowTexture } from './textures'

const tmpObj = new THREE.Object3D()
const tmpColor = new THREE.Color()

function Tiers({ colors, trunk }) {
  return (
    <group>
      <mesh position={[0, 0.45, 0]}>
        <cylinderGeometry args={[0.2, 0.28, 0.9, 8]} />
        <meshStandardMaterial color={trunk} roughness={0.9} flatShading />
      </mesh>
      {TIERS.map((t, i) => (
        <mesh key={i} position={[0, t.y, 0]} rotation={[0, i * 0.35, 0]}>
          <coneGeometry args={[t.r, t.h, 11, 1]} />
          <meshStandardMaterial color={colors[i]} roughness={0.75} flatShading />
        </mesh>
      ))}
      {/* tree skirt */}
      <mesh position={[0, 0.015, 0]}>
        <cylinderGeometry args={[1.15, 1.2, 0.03, 32]} />
        <meshStandardMaterial color="#9b1c2c" roughness={0.8} />
      </mesh>
      <mesh position={[0, 0.032, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[1.02, 1.1, 40]} />
        <meshStandardMaterial color="#f2c14e" roughness={0.4} metalness={0.5} />
      </mesh>
    </group>
  )
}

function Ornaments({ colors }) {
  const ref = useRef()
  const data = useMemo(() => {
    const rnd = mulberry32(42)
    const list = []
    for (let i = 0; list.length < 46 && i < 200; i++) {
      const y = 0.95 + Math.pow(rnd(), 1.25) * 3.2
      const r = treeRadiusAt(y)
      if (r < 0.18) continue
      const a = i * 2.39996 + rnd() * 0.4
      const s = 0.075 + rnd() * 0.05
      list.push({ p: [Math.cos(a) * (r * 0.96 + 0.04), y, Math.sin(a) * (r * 0.96 + 0.04)], s, c: i })
    }
    return list
  }, [])

  useLayoutEffect(() => {
    const m = ref.current
    if (!m || !colors.length) return
    data.forEach((o, i) => {
      tmpObj.position.set(...o.p)
      tmpObj.scale.setScalar(o.s)
      tmpObj.updateMatrix()
      m.setMatrixAt(i, tmpObj.matrix)
      m.setColorAt(i, tmpColor.set(colors[o.c % colors.length]))
    })
    m.instanceMatrix.needsUpdate = true
    if (m.instanceColor) m.instanceColor.needsUpdate = true
  }, [data, colors])

  if (!colors.length) return null
  return (
    <instancedMesh ref={ref} args={[null, null, data.length]} key={colors.join()}>
      <sphereGeometry args={[1, 16, 12]} />
      <meshStandardMaterial roughness={0.22} metalness={0.45} />
    </instancedMesh>
  )
}

function Lights({ colors, mode }) {
  const bulbs = useRef()
  const halo = useRef()
  const N = 120
  const data = useMemo(() => {
    const pos = []
    for (let i = 0; i < N; i++) {
      const s = i / (N - 1)
      const y = 0.85 + s * 3.45
      const a = s * Math.PI * 2 * 7.5
      const r = treeRadiusAt(y) + 0.03
      pos.push([Math.cos(a) * r, y, Math.sin(a) * r])
    }
    return pos
  }, [])
  const haloGeo = useMemo(() => {
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.Float32BufferAttribute(data.flat(), 3))
    g.setAttribute('color', new THREE.Float32BufferAttribute(new Float32Array(N * 3), 3))
    return g
  }, [data])
  const base = useMemo(() => colors.map((c) => new THREE.Color(c)), [colors])

  useLayoutEffect(() => {
    const m = bulbs.current
    if (!m) return
    data.forEach((p, i) => {
      tmpObj.position.set(...p)
      tmpObj.scale.setScalar(0.045)
      tmpObj.updateMatrix()
      m.setMatrixAt(i, tmpObj.matrix)
      m.setColorAt(i, tmpColor.set('#fff'))
    })
    m.instanceMatrix.needsUpdate = true
  }, [data, colors])

  useFrame(({ clock }) => {
    const m = bulbs.current
    if (!m || !base.length) return
    const t = clock.elapsedTime
    const hc = haloGeo.attributes.color
    for (let i = 0; i < N; i++) {
      let k = 1
      if (mode === 'twinkle') k = 0.45 + 0.55 * Math.max(0, Math.sin(t * 2.2 + i * 1.7) * 0.5 + Math.sin(t * 3.1 + i * 0.9) * 0.5)
      else if (mode === 'chase') k = 0.18 + 0.82 * Math.pow(Math.max(0, Math.sin(t * 3 - i * 0.35)), 3)
      tmpColor.copy(base[i % base.length]).multiplyScalar(0.35 + k * 1.4)
      m.setColorAt(i, tmpColor)
      hc.setXYZ(i, tmpColor.r * k * 0.8, tmpColor.g * k * 0.8, tmpColor.b * k * 0.8)
    }
    m.instanceColor.needsUpdate = true
    hc.needsUpdate = true
  })

  if (!base.length) return null
  return (
    <group>
      <instancedMesh ref={bulbs} args={[null, null, N]} key={colors.join()}>
        <sphereGeometry args={[1, 8, 6]} />
        <meshBasicMaterial toneMapped={false} />
      </instancedMesh>
      <points ref={halo} geometry={haloGeo}>
        <pointsMaterial
          size={0.42}
          map={glowTexture()}
          vertexColors
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          toneMapped={false}
        />
      </points>
    </group>
  )
}

function Garland() {
  const geo = useMemo(() => {
    const pts = []
    for (let i = 0; i <= 200; i++) {
      const s = i / 200
      const y = 0.9 + s * 3.2
      const a = s * Math.PI * 2 * 4 + 1.3
      const r = treeRadiusAt(y) + 0.04
      pts.push(new THREE.Vector3(Math.cos(a) * r, y, Math.sin(a) * r))
    }
    return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 500, 0.026, 6, false)
  }, [])
  return (
    <mesh geometry={geo}>
      <meshStandardMaterial color="#f2c14e" metalness={0.8} roughness={0.25} emissive="#7a5a10" emissiveIntensity={0.4} />
    </mesh>
  )
}

function Topper({ type }) {
  const ref = useRef()
  useFrame(({ clock }) => {
    if (!ref.current) return
    ref.current.rotation.y = clock.elapsedTime * 0.8
    ref.current.position.y = TREE_TOP + 0.28 + Math.sin(clock.elapsedTime * 1.5) * 0.03
  })
  const extrude = { depth: 0.08, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.025, bevelSegments: 2 }
  const starGeo = useMemo(() => new THREE.ExtrudeGeometry(starShape(0.34, 0.15), extrude).center(), [])
  const heartGeo = useMemo(() => new THREE.ExtrudeGeometry(heartShape(0.3), extrude).center(), [])
  let body = null
  let glow = '#ffd76a'
  if (type === 'star') {
    body = (
      <mesh geometry={starGeo}>
        <meshStandardMaterial color="#ffd23f" emissive="#ffb300" emissiveIntensity={1.2} metalness={0.6} roughness={0.25} />
      </mesh>
    )
  } else if (type === 'heart') {
    glow = '#ff6b8a'
    body = (
      <mesh geometry={heartGeo}>
        <meshStandardMaterial color="#ff2e5b" emissive="#d10f3d" emissiveIntensity={0.9} metalness={0.4} roughness={0.3} />
      </mesh>
    )
  } else if (type === 'snowflake') {
    glow = '#a8e6ff'
    body = (
      <group>
        {[0, 1, 2].map((i) => (
          <group key={i} rotation={[0, 0, (i * Math.PI) / 3]}>
            <mesh>
              <boxGeometry args={[0.7, 0.06, 0.05]} />
              <meshStandardMaterial color="#e6f7ff" emissive="#7fd3ff" emissiveIntensity={1} />
            </mesh>
            {[-1, 1].map((sx) =>
              [-1, 1].map((sy) => (
                <mesh key={`${sx}${sy}`} position={[sx * 0.22, sy * 0.05, 0]} rotation={[0, 0, sx * sy * 0.9]}>
                  <boxGeometry args={[0.16, 0.04, 0.04]} />
                  <meshStandardMaterial color="#e6f7ff" emissive="#7fd3ff" emissiveIntensity={1} />
                </mesh>
              ))
            )}
          </group>
        ))}
      </group>
    )
  } else {
    glow = '#ff6b6b'
    body = (
      <group>
        {[-1, 1].map((s) => (
          <mesh key={s} position={[s * 0.15, 0.02, 0]} rotation={[0, 0, s * 0.35]} scale={[1.3, 0.8, 1]}>
            <torusGeometry args={[0.12, 0.045, 10, 20]} />
            <meshStandardMaterial color="#d62839" roughness={0.35} metalness={0.2} emissive="#5a0010" emissiveIntensity={0.5} />
          </mesh>
        ))}
        {[-1, 1].map((s) => (
          <mesh key={'t' + s} position={[s * 0.09, -0.17, 0]} rotation={[0, 0, s * 0.4]}>
            <boxGeometry args={[0.07, 0.26, 0.03]} />
            <meshStandardMaterial color="#d62839" roughness={0.35} />
          </mesh>
        ))}
        <mesh>
          <sphereGeometry args={[0.065, 12, 10]} />
          <meshStandardMaterial color="#b5121b" />
        </mesh>
      </group>
    )
  }
  return (
    <group ref={ref} position={[0, TREE_TOP + 0.28, 0]}>
      {body}
      <sprite scale={[1.4, 1.4, 1]}>
        <spriteMaterial map={glowTexture()} color={glow} transparent depthWrite={false} blending={THREE.AdditiveBlending} opacity={0.75} toneMapped={false} />
      </sprite>
      <pointLight color={glow} intensity={2} distance={4} decay={2} />
    </group>
  )
}

export default function Tree({ config }) {
  const tc = TREE_COLORS[config.treeColor]
  const lights = LIGHT_SETS[config.lights].colors
  const orn = ORNAMENT_SETS[config.ornaments].colors
  return (
    <group>
      <Tiers colors={tc.tiers} trunk={tc.trunk} />
      {config.garland && <Garland />}
      <Ornaments colors={orn} />
      <Lights colors={lights} mode={config.lightMode} />
      <Topper type={config.topper} />
    </group>
  )
}
