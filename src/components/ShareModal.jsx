import { useState } from 'react'
import { Modal, copyText } from './ui'
import { shareUrl, ownerUrl } from '../lib/api'

export default function ShareModal({ id, d, name, created, onClose }) {
  const [copied, setCopied] = useState('')
  const link = shareUrl(id)
  const secret = d ? ownerUrl(id, d) : null
  const text = `🎄 I decorated my Christmas tree! Present me a gift 🎁 or leave me a letter under it:\n${link}`

  async function copy(what, value) {
    if (await copyText(value)) {
      setCopied(what)
      setTimeout(() => setCopied(''), 1800)
    }
  }
  async function nativeShare() {
    try {
      await navigator.share({ title: `${name}'s Christmas Tree`, text, url: link })
    } catch {
      /* cancelled */
    }
  }

  return (
    <Modal onClose={onClose} className="share">
      <div className="big-emoji">{created ? '🎉' : '🎁'}</div>
      <h2>{created ? 'Your tree is ready!' : 'Share your tree'}</h2>
      <p className="muted">Send this link to friends and family. They can leave gifts and letters under your tree.</p>

      <div className="link-box">
        <span>{link.replace(/^https?:\/\//, '')}</span>
        <button className="btn small" onClick={() => copy('share', link)}>
          {copied === 'share' ? 'Copied ✓' : 'Copy'}
        </button>
      </div>

      <div className="share-row">
        <a className="btn whatsapp" href={`https://wa.me/?text=${encodeURIComponent(text)}`} target="_blank" rel="noreferrer">
          WhatsApp
        </a>
        <a
          className="btn facebook"
          href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(link)}`}
          target="_blank"
          rel="noreferrer"
        >
          Facebook
        </a>
        {typeof navigator !== 'undefined' && navigator.share && (
          <button className="btn ghost" onClick={nativeShare}>
            More…
          </button>
        )}
      </div>

      {secret && (
        <div className={'secret-box' + (created ? ' pulse' : '')}>
          <h4>🔑 Your secret owner link</h4>
          <p>
            This is the <b>only</b> key that can open your gifts. It's saved on this phone, but save a copy too
            (e.g. send it to yourself). <b>Don't share it!</b>
          </p>
          <button className="btn gold" onClick={() => copy('secret', secret)}>
            {copied === 'secret' ? 'Copied ✓ Keep it safe!' : 'Copy my secret link'}
          </button>
        </div>
      )}
    </Modal>
  )
}
