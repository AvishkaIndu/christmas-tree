import { useMemo } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import Scene from '../three/Scene'
import { DEFAULT_TREE } from '../lib/options'
import { getOwned, isDemo } from '../lib/api'

const DEMO_GIFTS = [
  { id: 'd1', kind: 'gift', look: { shape: 'cube', color: '#d62839', pattern: 'stripes', ribbon: 'bow', ribbonColor: '#f2c14e' } },
  { id: 'd2', kind: 'gift', look: { shape: 'tall', color: '#2a5bd7', pattern: 'stars', ribbon: 'curly', ribbonColor: '#ffffff' } },
  { id: 'd3', kind: 'gift', look: { shape: 'heart', color: '#ff8fab', pattern: 'dots', ribbon: 'big', ribbonColor: '#d62839' } },
  { id: 'd4', kind: 'gift', look: { shape: 'flat', color: '#1f7a3a', pattern: 'checks', ribbon: 'big', ribbonColor: '#f2c14e' } },
  { id: 'd5', kind: 'gift', look: { shape: 'round', color: '#7b2cbf', pattern: 'solid', ribbon: 'star', ribbonColor: '#f2c14e' } },
  { id: 'd6', kind: 'letter', look: { paper: 'cream', seal: '#b5121b' } },
  { id: 'd7', kind: 'letter', look: { paper: 'rose', seal: '#f2c14e' } },
]

export default function Home() {
  const nav = useNavigate()
  const owned = useMemo(() => Object.entries(getOwned()).sort((a, b) => b[1].at - a[1].at), [])
  const gifts = useMemo(() => DEMO_GIFTS.map((g, i) => ({ ...g, delay: 0.8 + i * 0.35 })), [])

  return (
    <div className="stage">
      <div className="canvas-wrap">
        <Scene config={{ ...DEFAULT_TREE }} gifts={gifts} />
      </div>
      <div className="overlay home">
        <div className="home-top">
          <h1 className="title">Present me a gift</h1>
          <p className="tagline">Decorate your own Christmas tree, share the link, and let everyone leave gifts &amp; letters under it. 🎄</p>
        </div>
        <div className="home-bottom">
          <button className="btn primary big" onClick={() => nav('/create')}>
            ✨ Create your Christmas tree
          </button>
          {owned.length > 0 && (
            <div className="my-trees">
              <span>Your trees:</span>
              {owned.map(([id, o]) => (
                <Link key={id} to={`/t/${id}`} className="chip on">
                  🎄 {o.name || id}
                </Link>
              ))}
            </div>
          )}
          <p className="fineprint">
            🔐 Messages are end-to-end encrypted · 🎁 Gifts open on Dec 25
            {isDemo && <><br />⚠️ Demo mode: data is stored only in this browser.</>}
          </p>
        </div>
      </div>
    </div>
  )
}
