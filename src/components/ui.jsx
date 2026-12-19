import { useEffect, useState } from 'react'

export function Chips({ options, value, onChange }) {
  return (
    <div className="chips">
      {Object.entries(options).map(([k, o]) => (
        <button key={k} type="button" className={'chip' + (value === k ? ' on' : '')} onClick={() => onChange(k)}>
          {o.label}
        </button>
      ))}
    </div>
  )
}

export function Swatches({ colors, value, onChange }) {
  return (
    <div className="swatches">
      {colors.map((c) => (
        <button
          key={c}
          type="button"
          aria-label={c}
          className={'swatch' + (value === c ? ' on' : '')}
          style={{ background: c }}
          onClick={() => onChange(c)}
        />
      ))}
    </div>
  )
}

/** Palette chips that show a few colour dots, e.g. lights / ornaments */
export function PaletteChips({ options, value, onChange }) {
  return (
    <div className="chips">
      {Object.entries(options).map(([k, o]) => (
        <button key={k} type="button" className={'chip' + (value === k ? ' on' : '')} onClick={() => onChange(k)}>
          <span className="dots">
            {(o.colors || o.tiers || []).slice(0, 4).map((c, i) => (
              <i key={i} style={{ background: c }} />
            ))}
          </span>
          {o.label}
        </button>
      ))}
    </div>
  )
}

export function Toggle({ label, value, onChange }) {
  return (
    <label className="toggle">
      <span>{label}</span>
      <input type="checkbox" checked={value} onChange={(e) => onChange(e.target.checked)} />
      <i />
    </label>
  )
}

export function Toast({ message, onDone }) {
  useEffect(() => {
    if (!message) return
    const t = setTimeout(onDone, 2600)
    return () => clearTimeout(t)
  }, [message, onDone])
  if (!message) return null
  return <div className="toast" key={message}>{message}</div>
}

export function useNow(offsetMs = 0, every = 1000) {
  const [now, setNow] = useState(() => Date.now() + offsetMs)
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now() + offsetMs), every)
    setNow(Date.now() + offsetMs)
    return () => clearInterval(t)
  }, [offsetMs, every])
  return now
}

export function splitTime(ms) {
  const s = Math.max(0, Math.floor(ms / 1000))
  return { d: Math.floor(s / 86400), h: Math.floor((s % 86400) / 3600), m: Math.floor((s % 3600) / 60), s: s % 60 }
}

export function Countdown({ ms }) {
  const t = splitTime(ms)
  const cell = (v, l) => (
    <div className="cd-cell">
      <b>{String(v).padStart(2, '0')}</b>
      <span>{l}</span>
    </div>
  )
  return (
    <div className="countdown">
      {cell(t.d, 'days')}
      {cell(t.h, 'hrs')}
      {cell(t.m, 'min')}
      {cell(t.s, 'sec')}
    </div>
  )
}

export function Sheet({ title, onClose, children, footer, className = '' }) {
  return (
    <div className={'sheet ' + className}>
      <div className="sheet-head">
        <div className="sheet-grip" />
        <h3>{title}</h3>
        {onClose && (
          <button className="icon-btn" onClick={onClose} aria-label="Close">
            ✕
          </button>
        )}
      </div>
      <div className="sheet-body">{children}</div>
      {footer && <div className="sheet-foot">{footer}</div>}
    </div>
  )
}

export function Modal({ children, onClose, className = '' }) {
  return (
    <div className="modal-back" onClick={onClose}>
      <div className={'modal ' + className} onClick={(e) => e.stopPropagation()}>
        {onClose && (
          <button className="icon-btn modal-x" onClick={onClose} aria-label="Close">
            ✕
          </button>
        )}
        {children}
      </div>
    </div>
  )
}

export async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch {
    const ta = document.createElement('textarea')
    ta.value = text
    document.body.appendChild(ta)
    ta.select()
    const ok = document.execCommand('copy')
    ta.remove()
    return ok
  }
}
