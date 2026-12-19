import { useEffect, useState } from 'react'
import { Modal } from './ui'
import { itemById, LETTER_PAPERS } from '../lib/options'

function fmtDate(iso) {
  try {
    return new Date(iso).toLocaleString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })
  } catch {
    return ''
  }
}

function From({ content }) {
  return <div className="from">From: <b>{content.anonymous || !content.name ? 'Secret Santa 🤫' : content.name}</b></div>
}

/** Opening animation + contents of a gift or letter (owner only). */
export default function Reveal({ item, content, onClose, onOpened }) {
  const [stage, setStage] = useState('closed') // closed → shaking → open
  const isLetter = item.kind === 'letter'

  useEffect(() => {
    if (stage === 'shaking') {
      const t = setTimeout(() => {
        setStage('open')
        onOpened?.(item.id)
      }, 900)
      return () => clearTimeout(t)
    }
  }, [stage]) // eslint-disable-line react-hooks/exhaustive-deps

  if (!content) {
    return (
      <Modal onClose={onClose} className="reveal">
        <div className="big-emoji">😕</div>
        <p>This one couldn't be opened. It may have been damaged.</p>
      </Modal>
    )
  }

  if (isLetter) {
    const paper = LETTER_PAPERS[item.look.paper] || LETTER_PAPERS.cream
    return (
      <Modal onClose={onClose} className="reveal">
        {stage !== 'open' ? (
          <div className={'env-wrap ' + stage} onClick={() => stage === 'closed' && setStage('shaking')}>
            <div className="env" style={{ '--paper': paper.color, '--seal': item.look.seal }}>
              <div className="env-flap" />
              <div className="env-seal">❤</div>
            </div>
            <p className="tap-hint">Tap to open ✉️</p>
          </div>
        ) : (
          <div className="letter-paper" style={{ background: paper.color, color: paper.ink }}>
            <div className="letter-text">{content.message}</div>
            <From content={content} />
            <div className="letter-date">{fmtDate(content.sentAt || item.created_at)}</div>
          </div>
        )}
      </Modal>
    )
  }

  const items = (content.items || []).map((id) => itemById[id]).filter(Boolean)
  return (
    <Modal onClose={onClose} className="reveal">
      <div
        className={'css-gift ' + stage}
        style={{ '--wrap': item.look.color, '--ribbon': item.look.ribbonColor }}
        onClick={() => stage === 'closed' && setStage('shaking')}
      >
        <div className="burst">
          {stage === 'open' &&
            items.map((it, i) => (
              <span key={it.id} style={{ '--i': i, '--n': items.length }} title={it.label}>
                {it.e}
              </span>
            ))}
        </div>
        <div className="lid">
          <div className="bow" />
        </div>
        <div className="box" />
      </div>
      {stage === 'closed' && <p className="tap-hint">Tap the gift to open 🎁</p>}
      {stage === 'open' && (
        <div className="gift-card">
          {items.length > 0 && (
            <div className="gift-items">
              {items.map((it) => (
                <span key={it.id}>
                  {it.e} {it.label}
                </span>
              ))}
            </div>
          )}
          {content.message && <p className="gift-msg">{content.message}</p>}
          <From content={content} />
        </div>
      )}
    </Modal>
  )
}
