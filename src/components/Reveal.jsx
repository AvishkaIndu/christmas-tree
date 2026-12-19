import { useEffect, useState } from 'react'
import { Modal } from './ui'
import { IconGift, IconMail } from './Icons'
import { itemById, LETTER_PAPERS } from '../lib/options'

function fmtDate(iso) {
  try {
    return new Date(iso).toLocaleString(undefined, {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    })
  } catch {
    return ''
  }
}

/** Opening animation + refined contents view of a gift or letter (owner only). */
export default function Reveal({ item, content, alreadyOpened = false, remainingCount = 0, onNext, onClose, onOpened }) {
  const [stage, setStage] = useState(alreadyOpened ? 'open' : 'closed') // closed -> shaking -> open
  const isLetter = item.kind === 'letter'

  useEffect(() => {
    if (stage === 'shaking') {
      const t = setTimeout(() => {
        setStage('open')
        onOpened?.(item.id)
      }, 750)
      return () => clearTimeout(t)
    }
  }, [stage]) // eslint-disable-line react-hooks/exhaustive-deps

  if (!content) {
    return (
      <Modal onClose={onClose} className="reveal">
        <div className="modal-icon">
          {isLetter ? <IconMail size={22} /> : <IconGift size={22} />}
        </div>
        <h2>Could not open</h2>
        <p className="muted">This item could not be decrypted. It may have been damaged.</p>
      </Modal>
    )
  }

  const sender = content.anonymous || !content.name ? 'Secret Santa' : content.name
  const dateStr = fmtDate(content.sentAt || item.created_at)

  if (isLetter) {
    const paper = LETTER_PAPERS[item.look.paper] || LETTER_PAPERS.cream
    return (
      <Modal onClose={onClose} className={'reveal' + (stage === 'open' ? ' reveal-letter-open' : '')}>
        {stage !== 'open' ? (
          <div className="unwrap-stage" onClick={() => stage === 'closed' && setStage('shaking')}>
            <div className={'env-card ' + stage} style={{ '--paper': paper.color, '--seal': item.look.seal }}>
              <div className="env-body">
                <div className="env-flap-top" />
                <div className="env-fold-left" />
                <div className="env-fold-right" />
                <div className="env-fold-bottom" />
                <div className="env-wax">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                    <path d="M12 21s-7-4.5-9.5-8.5C.5 9.2 2.4 5 6.2 5c2.2 0 3.8 1.2 4.8 2.6C12 6.2 13.6 5 15.8 5c3.8 0 5.7 4.2 3.7 7.5C19 16.5 12 21 12 21z" />
                  </svg>
                </div>
              </div>
            </div>
            <div className="unwrap-meta">
              <h3>A sealed letter</h3>
              <p className="muted">Tap the wax seal to open and read</p>
            </div>
            <button
              type="button"
              className="btn primary"
              onClick={(e) => {
                e.stopPropagation()
                if (stage === 'closed') setStage('shaking')
              }}
            >
              Open letter
            </button>
          </div>
        ) : (
          <div className="stationery" style={{ '--paper': paper.color, '--ink': paper.ink, '--seal': item.look.seal }}>
            <div className="stationery-inner">
              <div className="stationery-head">
                <span className="mini-seal" aria-hidden="true">
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M12 21s-7-4.5-9.5-8.5C.5 9.2 2.4 5 6.2 5c2.2 0 3.8 1.2 4.8 2.6C12 6.2 13.6 5 15.8 5c3.8 0 5.7 4.2 3.7 7.5C19 16.5 12 21 12 21z" />
                  </svg>
                </span>
                <span className="stationery-date">{dateStr}</span>
              </div>
              <div className="stationery-body">{content.message}</div>
              <div className="stationery-foot">
                <span className="stationery-label">From</span>
                <b>{sender}</b>
              </div>
              {onNext && remainingCount > 0 && (
                <button type="button" className="btn primary big stationery-next" onClick={onNext}>
                  Next unopened ({remainingCount} left)
                </button>
              )}
            </div>
          </div>
        )}
      </Modal>
    )
  }

  const items = (content.items || []).map((id) => itemById[id]).filter(Boolean)

  return (
    <Modal onClose={onClose} className="reveal">
      {stage !== 'open' ? (
        <div className="unwrap-stage" onClick={() => stage === 'closed' && setStage('shaking')}>
          <div
            className={'gift-stage ' + stage}
            style={{ '--wrap': item.look.color, '--ribbon': item.look.ribbonColor }}
          >
            <div className="gift-glow" />
            <div className="gift-lid">
              <div className="gift-bow">
                <span />
                <span />
              </div>
            </div>
            <div className="gift-body" />
          </div>
          <div className="unwrap-meta">
            <h3>You received a gift</h3>
            <p className="muted">Tap the box to untie the ribbon</p>
          </div>
          <button
            type="button"
            className="btn primary"
            onClick={(e) => {
              e.stopPropagation()
              if (stage === 'closed') setStage('shaking')
            }}
          >
            Unwrap gift
          </button>
        </div>
      ) : (
        <div className="opened-gift">
          <div className="opened-header">
            <span className="opened-tag" style={{ '--wrap': item.look.color, '--ribbon': item.look.ribbonColor }}>
              <IconGift size={15} />
            </span>
            <div>
              <div className="opened-from">
                From <b>{sender}</b>
              </div>
              <div className="opened-date">{dateStr}</div>
            </div>
          </div>

          {items.length > 0 && (
            <div className="opened-items">
              {items.map((it, i) => (
                <div key={it.id} className="opened-tile" style={{ animationDelay: `${i * 70}ms` }}>
                  <span className="opened-emoji">{it.e}</span>
                  <span className="opened-label">{it.label}</span>
                </div>
              ))}
            </div>
          )}

          {content.message && <div className="opened-msg">{content.message}</div>}

          <div className="row">
            <button type="button" className="btn ghost grow" onClick={onClose}>
              Done
            </button>
            {onNext && remainingCount > 0 && (
              <button type="button" className="btn primary grow" onClick={onNext}>
                Next ({remainingCount} left)
              </button>
            )}
          </div>
        </div>
      )}
    </Modal>
  )
}
