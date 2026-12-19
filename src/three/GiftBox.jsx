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
  const mat = <meshStandardMaterial color={color} roughness={0.3} metalness={0.35} />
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

/** A wrapped (or unwrapped when `opened` is true) gift. Origin at bottom centre. */
export default function GiftBox({ look, opened = false, ...props }) {
  const dims = GIFT_DIMS[look.shape] || GIFT_DIMS.cube
  const [w, h, d] = dims
  const tex = wrapTexture(look.color, look.pattern)
  const bw = 0.085
  const bowSize = Math.min(w, d) / 0.6
  const ribbonMat = <meshStandardMaterial color={look.ribbonColor} roughness={0.3} metalness={0.35} />

  if (opened) {
    const baseH = h * 0.82
    const lidH = Math.max(0.09, h * 0.18)
    const isRound = look.shape === 'round'
    const isHeart = look.shape === 'heart'

    return (
      <group {...props}>
        {/* Open box base */}
        {isRound ? (
          <>
            <mesh position={[0, baseH / 2, 0]}>
              <cylinderGeometry args={[w / 2, w / 2, baseH, 32]} />
              <meshStandardMaterial map={tex} roughness={0.55} />
            </mesh>
            <mesh position={[0, baseH + 0.004, 0]} rotation={[-Math.PI / 2, 0, 0]}>
              <circleGeometry args={[w * 0.43, 28]} />
              <meshStandardMaterial color="#181210" roughness={0.95} />
            </mesh>
          </>
        ) : isHeart ? (
          <mesh position={[0, baseH / 2, 0]} geometry={heartGeometry([w, baseH, d])}>
            <meshStandardMaterial map={tex} roughness={0.55} />
          </mesh>
        ) : (
          <>
            <mesh position={[0, baseH / 2, 0]}>
              <boxGeometry args={[w, baseH, d]} />
              <meshStandardMaterial map={tex} roughness={0.55} />
            </mesh>
            {/* Dark hollow opening */}
            <mesh position={[0, baseH + 0.004, 0]} rotation={[-Math.PI / 2, 0, 0]}>
              <planeGeometry args={[w * 0.84, d * 0.84]} />
              <meshStandardMaterial color="#181210" roughness={0.95} />
            </mesh>
          </>
        )}

        {/* Tissue paper peeking out of the open box */}
        <mesh position={[-w * 0.12, baseH + 0.05, -d * 0.05]} rotation={[0.25, 0.3, 0.35]}>
          <planeGeometry args={[w * 0.48, w * 0.36]} />
          <meshStandardMaterial color="#faf3e3" side={THREE.DoubleSide} roughness={0.9} />
        </mesh>
        <mesh position={[w * 0.12, baseH + 0.04, d * 0.06]} rotation={[-0.2, -0.4, -0.3]}>
          <planeGeometry args={[w * 0.44, w * 0.32]} />
          <meshStandardMaterial color="#f5e9d0" side={THREE.DoubleSide} roughness={0.9} />
        </mesh>

        {/* Lid resting tilted off to the side on the snow */}
        <group position={[w * 0.62, lidH * 0.75, d * 0.24]} rotation={[0.22, 0.45, -0.48]}>
          {isRound ? (
            <mesh>
              <cylinderGeometry args={[w / 2 + 0.02, w / 2 + 0.02, lidH, 32]} />
              <meshStandardMaterial map={tex} roughness={0.55} />
            </mesh>
          ) : isHeart ? (
            <mesh geometry={heartGeometry([w * 0.95, lidH * 1.4, d * 0.95])}>
              <meshStandardMaterial map={tex} roughness={0.55} />
            </mesh>
          ) : (
            <mesh>
              <boxGeometry args={[w + 0.03, lidH, d + 0.03]} />
              <meshStandardMaterial map={tex} roughness={0.55} />
            </mesh>
          )}
        </group>

        {/* Untied ribbon & bow lying loosely beside the box */}
        <group position={[-w * 0.56, 0.015, d * 0.34]} rotation={[0, 0.7, 0]}>
          <mesh rotation={[-Math.PI / 2, 0, 0.18]}>
            <planeGeometry args={[w * 0.85, 0.07]} />
            <meshStandardMaterial color={look.ribbonColor} side={THREE.DoubleSide} roughness={0.35} metalness={0.3} />
          </mesh>
          <mesh position={[0.14, 0.004, 0.08]} rotation={[-Math.PI / 2, 0, -0.55]}>
            <planeGeometry args={[w * 0.55, 0.065]} />
            <meshStandardMaterial color={look.ribbonColor} side={THREE.DoubleSide} roughness={0.35} metalness={0.3} />
          </mesh>
          <group position={[-0.1, 0.01, -0.02]} rotation={[0.3, 0.4, 0.2]} scale={0.75}>
            <Bow style={look.ribbon} color={look.ribbonColor} size={bowSize} />
          </group>
        </group>
      </group>
    )
  }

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
