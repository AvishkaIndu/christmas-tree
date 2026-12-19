import { useState } from 'react'
import Scene from '../three/Scene'
import { Chips, PaletteChips, Toggle } from './ui'
import { TREE_COLORS, LIGHT_SETS, LIGHT_MODES, ORNAMENT_SETS, TOPPERS, SCENES, normalizeConfig } from '../lib/options'

const TABS = [
  { id: 'tree', label: '🎄 Tree' },
  { id: 'lights', label: '✨ Lights' },
  { id: 'deco', label: '🔴 Baubles' },
  { id: 'top', label: '⭐ Topper' },
  { id: 'scene', label: '🌌 Scene' },
]

/** Tree designer used for both "create" and "edit". */
export default function TreeEditor({ initialName = '', initialConfig, submitLabel, busy, onSubmit, onCancel, error }) {
  const [name, setName] = useState(initialName)
  const [config, setConfig] = useState(() => normalizeConfig(initialConfig))
  const [tab, setTab] = useState('tree')
  const set = (k) => (v) => setConfig((c) => ({ ...c, [k]: v }))

  return (
    <div className="editor">
      <div className="editor-canvas">
        <Scene config={config} autoRotate />
        {onCancel && (
          <button className="icon-btn floating-back" onClick={onCancel} aria-label="Back">
            ←
          </button>
        )}
        <div className="editor-hint">Drag to spin · pinch to zoom</div>
      </div>

      <div className="editor-panel">
        <label className="field">
          <span>Your name</span>
          <input
            value={name}
            maxLength={30}
            placeholder="e.g. Kasun"
            onChange={(e) => setName(e.target.value)}
          />
        </label>

        <div className="tabs">
          {TABS.map((t) => (
            <button key={t.id} className={'tab' + (tab === t.id ? ' on' : '')} onClick={() => setTab(t.id)}>
              {t.label}
            </button>
          ))}
        </div>

        <div className="tab-body">
          {tab === 'tree' && (
            <>
              <h4>Tree colour</h4>
              <PaletteChips options={TREE_COLORS} value={config.treeColor} onChange={set('treeColor')} />
              <Toggle label="Golden garland" value={config.garland} onChange={set('garland')} />
            </>
          )}
          {tab === 'lights' && (
            <>
              <h4>Fairy lights</h4>
              <PaletteChips options={LIGHT_SETS} value={config.lights} onChange={set('lights')} />
              <h4>Light effect</h4>
              <Chips options={LIGHT_MODES} value={config.lightMode} onChange={set('lightMode')} />
            </>
          )}
          {tab === 'deco' && (
            <>
              <h4>Baubles</h4>
              <PaletteChips options={ORNAMENT_SETS} value={config.ornaments} onChange={set('ornaments')} />
            </>
          )}
          {tab === 'top' && (
            <>
              <h4>Tree topper</h4>
              <Chips options={TOPPERS} value={config.topper} onChange={set('topper')} />
            </>
          )}
          {tab === 'scene' && (
            <>
              <h4>Background</h4>
              <Chips options={SCENES} value={config.scene} onChange={set('scene')} />
              <Toggle label="Falling snow" value={config.snow} onChange={set('snow')} />
            </>
          )}
        </div>

        {error && <div className="error">{error}</div>}
        <button
          className="btn primary big"
          disabled={busy || !name.trim()}
          onClick={() => onSubmit(name.trim(), config)}
        >
          {busy ? 'Saving…' : submitLabel}
        </button>
      </div>
    </div>
  )
}
