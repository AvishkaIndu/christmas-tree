import { useMemo } from 'react'
import * as THREE from 'three'
import { wrapTexture } from './textures'
import { heartShape, starShape, mulberry32, hashString } from './geometry'

export const GIFT_DIMS = {
  cube: [0.6, 0.55, 0.6],
  tall: [0.44, 0.82, 0.44],
  flat: [0.82, 0.34, 0.62],
  round: [0.62, 0.55, 0.62],
  heart: [0.72, 0.62, 0.34],
}

const heartGeoCache = {}
function heartGeometry([w, h, d]) {
  const key = `${w}${h}${d}`
  if (heartGeoCache[key]) return heartGeoCache[key]
  const g = new THREE.ExtrudeGeometry(heartShape(1), {
    depth: 1,
    bevelEnabled: true,
    bevelThickness: 0.12,
    bevelSize: 0.08,
    bevelSegments: 3,
    curveSegments: 18,
  })
  g.center()
  g.computeBoundingBox()
  const bb = g.boundingBox
  const sx = w / (bb.max.x - bb.min.x)
  const sy = h / (bb.max.y - bb.min.y)
  const sz = d / (bb.max.z - bb.min.z)
  g.scale(sx, sy, sz)
  // normalise UVs so the paper pattern looks right
  const uv = g.attributes.uv
  for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * sx * 1.6, uv.getY(i) * sy * 1.6)
  heartGeoCache[key] = g
  return g
}

const starGeo = new THREE.ExtrudeGeometry(starShape(1, 0.45), {
  depth: 0.25,
  bevelEnabled: true,
  bevelThickness: 0.08,
  bevelSize: 0.08,
  bevelSegments: 1,
}).center()

function Bow({ style, color, size }) {
  const mat = (
    <meshStandardMaterial color={color} roughness={0.3} metalness={0.35} />
  )
  const loops = useMemo(() => {
    const rnd = mulberry32(hashString(color + style))
    return Array.from({ length: 8 }, () => [rnd() * Math.PI, rnd() * Math.PI, rnd() * Math.PI, (rnd() - 0.5) * 0.08, (rnd() - 0.5) * 0.08])
  }, [color, style])

  if (style === 'simple') {
    return (
      <mesh position={[0, 0.012, 0]} scale={size}>
        <cylinderGeometry args={[0.06, 0.06, 0.025, 16]} />
        {mat}
      </mesh>
    )
  }
  if (style === 'star') {
    return (
      <mesh position={[0, 0.1 * size, 0]} scale={0.1 * size}>
        <primitive object={starGeo} attach="geometry" />
        {mat}
      </mesh>
    )
  }
  if (style === 'curly') {
    return (
      <group scale={size} position={[0, 0.05, 0]}>
        {loops.map(([a, b, c, x, z], i) => (
          <mesh key={i} rotation={[a, b, c]} position={[x, 0.02, z]}>
            <torusGeometry args={[0.065, 0.014, 6, 18]} />
            {mat}
          </mesh>
        ))}
      </group>
    )
  }
  const big = style === 'big'
  const s = size * (big ? 1.35 : 1)
  return (
    <group scale={s} position={[0, 0.05 * s, 0]}>
      {[-1, 1].map((d) => (
        <mesh key={d} position={[d * 0.085, 0.02, 0]} rotation={[0, 0, d * 0.5]} scale={[1.25, 0.75, 1]}>
          <torusGeometry args={[0.07, 0.022, 8, 18]} />
          {mat}
        </mesh>
      ))}
      {big &&
        [-1, 1].map((d) => (
          <mesh key={'z' + d} position={[0, 0.02, d * 0.085]} rotation={[0, Math.PI / 2, d * 0.5]} scale={[1.25, 0.75, 1]}>
            <torusGeometry args={[0.07, 0.022, 8, 18]} />
            {mat}
          </mesh>
        ))}
      <mesh position={[0, 0, 0]}>
        <sphereGeometry args={[0.035, 10, 8]} />
        {mat}
      </mesh>
    </group>
  )
}

/** A wrapped gift. Origin is at the bottom centre of the box. */
export default function GiftBox({ look, ...props }) {
  const dims = GIFT_DIMS[look.shape] || GIFT_DIMS.cube
  const [w, h, d] = dims
  const tex = wrapTexture(look.color, look.pattern)
  const bw = 0.085
  const bowSize = Math.min(w, d) / 0.6
  const ribbonMat = <meshStandardMaterial color={look.ribbonColor} roughness={0.3} metalness={0.35} />

  let body
  if (look.shape === 'round') {
    body = (
      <mesh position={[0, h / 2, 0]}>
        <cylinderGeometry args={[w / 2, w / 2, h, 32]} />
        <meshStandardMaterial map={tex} roughness={0.55} />
      </mesh>
    )
  } else if (look.shape === 'heart') {
    body = (
      <mesh position={[0, h / 2, 0]} geometry={heartGeometry(dims)}>
        <meshStandardMaterial map={tex} roughness={0.55} />
      </mesh>
    )
  } else {
    body = (
      <mesh position={[0, h / 2, 0]}>
        <boxGeometry args={dims} />
        <meshStandardMaterial map={tex} roughness={0.55} />
      </mesh>
    )
  }

  return (
    <group {...props}>
      {body}
      {look.shape !== 'heart' ? (
        <>
          <mesh position={[0, h / 2, 0]}>
            <boxGeometry args={[w + 0.012, h + 0.012, bw]} />
            {ribbonMat}
          </mesh>
          <mesh position={[0, h / 2, 0]}>
            <boxGeometry args={[bw, h + 0.012, d + 0.012]} />
            {ribbonMat}
          </mesh>
          <group position={[0, h, 0]}>
            <Bow style={look.ribbon} color={look.ribbonColor} size={bowSize} />
          </group>
        </>
      ) : (
        <>
          <mesh position={[0, h * 0.42, 0]} rotation={[0, 0, 0]}>
            <boxGeometry args={[bw, h * 0.6, d + 0.04]} />
            {ribbonMat}
          </mesh>
          <group position={[0, h * 0.78, 0]}>
            <Bow style={look.ribbon} color={look.ribbonColor} size={0.9} />
          </group>
        </>
      )}
    </group>
  )
}
