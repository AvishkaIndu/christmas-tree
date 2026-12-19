import { useEffect, useState } from 'react'
import { Chips, Swatches, Sheet } from './ui'
import {
  GIFT_SHAPES, WRAP_COLORS, WRAP_PATTERNS, RIBBON_STYLES, RIBBON_COLORS, GIFT_ITEMS, MAX_ITEMS,
  DEFAULT_GIFT, LETTER_PAPERS, LETTER_SEALS, DEFAULT_LETTER,
} from '../lib/options'

const NAME_KEY = 'pmag_sender_name'

/**
 * Step-by-step sheet to build a gift or write a letter.
 * onPreview(look) updates the 3D preview, onSend(look, content) does the work.
 */
export default function GiftWizard({ kind, ownerName, onPreview, onSend, onClose }) {
  const isLetter = kind === 'letter'
  const steps = isLetter ? ['Paper', 'Write'] : ['Wrap', 'Ribbon', 'Inside', 'Message']
  const [step, setStep] = useState(0)
  const [look, setLook] = useState(() => (isLetter ? { ...DEFAULT_LETTER } : { ...DEFAULT_GIFT }))
  const [items, setItems] = useState([])
  const [name, setName] = useState(() => localStorage.getItem(NAME_KEY) || '')
  const [anonymous, setAnonymous] = useState(false)
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => onPreview?.(look), [look]) // eslint-disable-line react-hooks/exhaustive-deps

  const set = (k) => (v) => setLook((l) => ({ ...l, [k]: v }))
  const toggleItem = (id) =>
    setItems((cur) => (cur.includes(id) ? cur.filter((x) => x !== id) : cur.length >= MAX_ITEMS ? cur : [...cur, id]))

  const maxLen = isLetter ? 1500 : 300
  const last = step === steps.length - 1
  const canNext =
    !last ||
    ((anonymous || name.trim().length > 0) && (isLetter ? message.trim().length > 0 : items.length > 0 || message.trim().length > 0))

  async function send() {
    setBusy(true)
    setError('')
    try {
      if (!anonymous && name.trim()) localStorage.setItem(NAME_KEY, name.trim())
      await onSend(look, {
        name: anonymous ? '' : name.trim().slice(0, 40),
        anonymous,
        message: message.trim().slice(0, maxLen),
        items: isLetter ? [] : items,
        sentAt: new Date().toISOString(),
      })
    } catch (e) {
      setError(e.message || 'Something went wrong. Please try again.')
      setBusy(false)
    }
  }

  const footer = (
    <>
      <div className="steps-dots">
        {steps.map((s, i) => (
          <i key={s} className={i <= step ? 'on' : ''} />
        ))}
      </div>
      <div className="row">
        {step > 0 && (
          <button className="btn ghost" onClick={() => setStep(step - 1)} disabled={busy}>
            Back
          </button>
        )}
        {!last ? (
          <button className="btn primary grow" onClick={() => setStep(step + 1)}>
            Next · {steps[step + 1]}
          </button>
        ) : (
          <button className="btn primary grow" onClick={send} disabled={!canNext || busy}>
            {busy ? 'Wrapping…' : isLetter ? 'Hang it on the tree ✉️' : 'Place under the tree 🎁'}
          </button>
        )}
      </div>
    </>
  )

  return (
    <Sheet
      title={isLetter ? `A letter for ${ownerName}` : `A gift for ${ownerName}`}
      onClose={busy ? undefined : onClose}
      footer={footer}
      className="wizard"
    >
      {!isLetter && step === 0 && (
        <>
          <h4>Box shape</h4>
          <Chips options={GIFT_SHAPES} value={look.shape} onChange={set('shape')} />
          <h4>Wrapping paper</h4>
          <Swatches colors={WRAP_COLORS} value={look.color} onChange={set('color')} />
          <h4>Pattern</h4>
          <Chips options={WRAP_PATTERNS} value={look.pattern} onChange={set('pattern')} />
        </>
      )}
      {!isLetter && step === 1 && (
        <>
          <h4>Ribbon style</h4>
          <Chips options={RIBBON_STYLES} value={look.ribbon} onChange={set('ribbon')} />
          <h4>Ribbon colour</h4>
          <Swatches colors={RIBBON_COLORS} value={look.ribbonColor} onChange={set('ribbonColor')} />
        </>
      )}
      {!isLetter && step === 2 && (
        <>
          <h4>
            What's inside? <small>({items.length}/{MAX_ITEMS})</small>
          </h4>
          <div className="items-grid">
            {GIFT_ITEMS.map((it) => (
              <button
                key={it.id}
                className={'item' + (items.includes(it.id) ? ' on' : '')}
                onClick={() => toggleItem(it.id)}
              >
                <span>{it.e}</span>
                <small>{it.label}</small>
              </button>
            ))}
          </div>
          <p className="hint">🔒 Only {ownerName} can see what's inside, on Christmas Day.</p>
        </>
      )}
      {isLetter && step === 0 && (
        <>
          <h4>Paper</h4>
          <div className="chips">
            {Object.entries(LETTER_PAPERS).map(([k, p]) => (
              <button
                key={k}
                className={'chip' + (look.paper === k ? ' on' : '')}
                onClick={() => set('paper')(k)}
              >
                <span className="dots">
                  <i style={{ background: p.color }} />
                </span>
                {p.label}
              </button>
            ))}
          </div>
          <h4>Wax seal</h4>
          <Swatches colors={LETTER_SEALS} value={look.seal} onChange={set('seal')} />
        </>
      )}
      {last && (
        <>
          <label className="field">
            <span>Your name</span>
            <input
              value={anonymous ? '' : name}
              disabled={anonymous}
              maxLength={40}
              placeholder={anonymous ? 'Secret Santa 🤫' : 'Your name'}
              onChange={(e) => setName(e.target.value)}
            />
          </label>
          <label className="check">
            <input type="checkbox" checked={anonymous} onChange={(e) => setAnonymous(e.target.checked)} />
            <span>Send anonymously 🤫</span>
          </label>
          <label className="field">
            <span>
              {isLetter ? 'Your letter' : 'Message'} <small>{message.length}/{maxLen}</small>
            </span>
            <textarea
              className={isLetter ? 'letter-input' : ''}
              value={message}
              maxLength={maxLen}
              rows={isLetter ? 8 : 4}
              placeholder={isLetter ? `Dear ${ownerName},\n\n…` : 'Merry Christmas! 🎄 (සිංහලෙන් ලියන්නත් පුළුවන්)'}
              onChange={(e) => setMessage(e.target.value)}
            />
          </label>
          <p className="hint">🔐 End-to-end encrypted. Only {ownerName} can read this, from Dec 25.</p>
          {error && <div className="error">{error}</div>}
        </>
      )}
    </Sheet>
  )
}
