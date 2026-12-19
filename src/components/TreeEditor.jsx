import { useState } from 'react'
import Scene from '../three/Scene'
import { PaletteGrid, Segmented, Toggle } from './ui'
import { IconBack, IconTree, IconLights, IconBauble, IconStar, IconScene, IconHeart, IconSnow, IconBow, IconLock } from './Icons'
import { TREE_COLORS, LIGHT_SETS, LIGHT_MODES, ORNAMENT_SETS, TOPPERS, SCENES, normalizeConfig } from '../lib/options'

const TABS = [
  { id: 'tree', label: 'Tree', Icon: IconTree },
  { id: 'lights', label: 'Lights', Icon: IconLights },
  { id: 'deco', label: 'Baubles', Icon: IconBauble },
  { id: 'top', label: 'Topper', Icon: IconStar },
  { id: 'scene', label: 'Scene', Icon: IconScene },
]

const TOPPER_ICONS = {
  star: IconStar,
  heart: IconHeart,
  snowflake: IconSnow,
  bow: IconBow,
}

/** Clean, responsive tree designer used for both "create" and "edit". */
export default function TreeEditor({ initialName = '', initialConfig, submitLabel, busy, onSubmit, onCancel, error }) {
  const [name, setName] = useState(initialName)
  const [config, setConfig] = useState(() => normalizeConfig(initialConfig))
  const [tab, setTab] = useState('tree')
  const set = (k) => (v) => setConfig((c) => ({ ...c, [k]: v }))

  return (
    <div className="editor">
      <div className="editor-canvas">
        <Scene config={config} autoRotate />
        <div className="editor-topbar">
          {onCancel ? (
            <button className="icon-btn" onClick={onCancel} aria-label="Back">
              <IconBack size={18} />
            </button>
          ) : (
            <span />
          )}
          <span className="canvas-pill">Drag to rotate · Pinch to zoom</span>
        </div>
      </div>

      <div className="editor-panel">
        <nav className="dock-tabs" aria-label="Customize tree">
          {TABS.map(({ id, label, Icon }) => (
            <button key={id} type="button" className={'dock-tab' + (tab === id ? ' on' : '')} onClick={() => setTab(id)}>
              <Icon size={18} />
              <span>{label}</span>
            </button>
          ))}
        </nav>

        <div className="editor-body">
          {tab === 'tree' && (
            <div className="section">
              <div className="sec-label">Tree colour</div>
              <PaletteGrid options={TREE_COLORS} value={config.treeColor} onChange={set('treeColor')} />
              <Toggle label="Golden garland" value={config.garland} onChange={set('garland')} />
            </div>
          )}

          {tab === 'lights' && (
            <div className="section">
              <div className="sec-label">Fairy lights</div>
              <PaletteGrid options={LIGHT_SETS} value={config.lights} onChange={set('lights')} />
              <div className="sec-label">Effect</div>
              <Segmented options={LIGHT_MODES} value={config.lightMode} onChange={set('lightMode')} />
            </div>
          )}

          {tab === 'deco' && (
            <div className="section">
              <div className="sec-label">Ornaments</div>
              <PaletteGrid options={ORNAMENT_SETS} value={config.ornaments} onChange={set('ornaments')} />
            </div>
          )}

          {tab === 'top' && (
            <div className="section">
              <div className="sec-label">Tree topper</div>
              <div className="icon-grid">
                {Object.entries(TOPPERS).map(([k, o]) => {
                  const Icon = TOPPER_ICONS[k] || IconStar
                  return (
                    <button key={k} type="button" className={'icard' + (config.topper === k ? ' on' : '')} onClick={() => set('topper')(k)}>
                      <Icon size={22} />
                      <span>{o.label}</span>
                    </button>
                  )
                })}
              </div>
            </div>
          )}

          {tab === 'scene' && (
            <div className="section">
              <div className="sec-label">Backdrop</div>
              <PaletteGrid options={SCENES} value={config.scene} onChange={set('scene')} kind="scene" />
              <Toggle label="Falling snow" value={config.snow} onChange={set('snow')} />
            </div>
          )}

          {error && <div className="error">{error}</div>}
        </div>

        <div className="editor-foot">
          <div className="editor-privacy">
            <IconLock size={12} />
            <span>100% private · End-to-end encrypted — not even admins can read gifts</span>
          </div>
          <div className="name-row">
            <input
              className="name-input"
              value={name}
              maxLength={30}
              placeholder="Your name (e.g. Kasun)"
              aria-label="Your name"
              onChange={(e) => setName(e.target.value)}
            />
            <button
              type="button"
              className="btn primary"
              disabled={busy || !name.trim()}
              onClick={() => onSubmit(name.trim(), config)}
            >
              {busy ? 'Saving…' : submitLabel}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
