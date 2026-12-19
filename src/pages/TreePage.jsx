import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom'
import Scene from '../three/Scene'
import GiftWizard from '../components/GiftWizard'
import Reveal from '../components/Reveal'
import ShareModal from '../components/ShareModal'
import TreeEditor from '../components/TreeEditor'
import { Countdown, Sheet, Toast, useNow, splitTime } from '../components/ui'
import { api, getOwned, saveOwned, isDemo } from '../lib/api'
import { decryptWith, encryptFor, ownerToken, verifyOwnerKey, hasCrypto } from '../lib/crypto'
import { normalizeConfig, normalizeLook } from '../lib/options'

const OPENED_KEY = 'pmag_opened'
const getOpened = () => {
  try {
    return new Set(JSON.parse(localStorage.getItem(OPENED_KEY)) || [])
  } catch {
    return new Set()
  }
}

export default function TreePage() {
  const { id } = useParams()
  const location = useLocation()
  const nav = useNavigate()

  const [tree, setTree] = useState(null)
  const [status, setStatus] = useState('loading') // loading | ready | missing | error
  const [gifts, setGifts] = useState([])
  const [offset, setOffset] = useState(0)
  const [ownerD, setOwnerD] = useState(null)
  const [contents, setContents] = useState(null) // id -> decrypted content
  const [sheet, setSheet] = useState(location.state?.created ? 'share' : null)
  const [created] = useState(!!location.state?.created)
  const [preview, setPreview] = useState(null)
  const [reveal, setReveal] = useState(null)
  const [toast, setToast] = useState('')
  const [highlight, setHighlight] = useState(null)
  const [sentCount, setSentCount] = useState(0)
  const [opened, setOpened] = useState(getOpened)
  const [editBusy, setEditBusy] = useState(false)
  const [editError, setEditError] = useState('')
  const hlTimer = useRef()

  const now = useNow(offset)
  const unlockAt = tree ? new Date(tree.unlock_at).getTime() : Infinity
  const unlocked = now >= unlockAt
  const isOwner = !!ownerD
  const ownerName = tree?.name || ''

  // ---- load tree ---------------------------------------------------------
  useEffect(() => {
    let alive = true
    setStatus('loading')
    api
      .getTree(id)
      .then((t) => {
        if (!alive) return
        if (!t) return setStatus('missing')
        t.config = normalizeConfig(t.config)
        setTree(t)
        setOffset(new Date(t.now).getTime() - Date.now())
        setGifts(
          t.gifts.map((g, i) => ({
            ...g,
            look: normalizeLook(g.kind, g.look),
            delay: i < 40 ? 0.7 + i * 0.12 : -1,
          }))
        )
        setStatus('ready')
      })
      .catch((e) => {
        if (!alive) return
        setStatus(e.message?.includes('does not exist') ? 'missing' : 'error')
      })
    return () => {
      alive = false
    }
  }, [id])

  // ---- figure out if this device is the owner ------------------------------
  useEffect(() => {
    if (!tree || !hasCrypto()) return
    let alive = true
    const fromHash = (location.hash.match(/k=([\w-]+)/) || [])[1]
    const stored = getOwned()[id]?.d
    const candidate = fromHash || stored
    if (!candidate) return
    verifyOwnerKey(candidate, tree.public_key).then((ok) => {
      if (!alive) return
      if (ok) {
        setOwnerD(candidate)
        saveOwned(id, candidate, tree.name)
      } else if (fromHash) {
        setToast('That owner link is not valid for this tree.')
      }
      // remove the secret from the address bar so it isn't shared by accident
      if (fromHash) history.replaceState(null, '', location.pathname)
    })
    return () => {
      alive = false
    }
  }, [tree?.id]) // eslint-disable-line react-hooks/exhaustive-deps

  // ---- owner: fetch + decrypt contents once unlocked ------------------------
  useEffect(() => {
    if (!isOwner || !unlocked || !tree || contents) return
    let alive = true
    ;(async () => {
      try {
        const token = await ownerToken(ownerD)
        const rows = await api.getGifts(id, token)
        const map = {}
        await Promise.all(
          rows.map(async (r) => {
            try {
              map[r.id] = await decryptWith(ownerD, tree.public_key, r.payload)
            } catch {
              map[r.id] = null
            }
          })
        )
        if (alive) setContents(map)
      } catch (e) {
        if (alive && e.message !== 'LOCKED') setToast(e.message)
      }
    })()
    return () => {
      alive = false
    }
  }, [isOwner, unlocked, tree, ownerD, contents, id])

  const flash = useCallback((gid) => {
    setHighlight(gid)
    clearTimeout(hlTimer.current)
    hlTimer.current = setTimeout(() => setHighlight(null), 700)
  }, [])

  // ---- interactions ----------------------------------------------------------
  const onItemTap = useCallback(
    (g) => {
      flash(g.id)
      if (!isOwner) {
        setToast(g.kind === 'letter' ? `✉️ Sealed! Only ${ownerName} can read this.` : `🔒 Only ${ownerName} can open this on Christmas Day.`)
        return
      }
      if (!unlocked) {
        const t = splitTime(unlockAt - now)
        setToast(`🔒 Opens on Christmas Day · ${t.d}d ${t.h}h to go!`)
        return
      }
      if (!contents) {
        setToast('Unwrapping… one sec 🎁')
        return
      }
      setReveal(g)
    },
    [isOwner, unlocked, contents, ownerName, unlockAt, now, flash]
  )

  async function sendGift(kind, look, content) {
    const payload = await encryptFor(tree.public_key, content)
    const row = await api.sendGift(id, kind, look, payload)
    setGifts((gs) => [...gs, { ...row, look: normalizeLook(kind, row.look || look), delay: 0.15 }])
    setSheet(null)
    setPreview(null)
    setSentCount((c) => c + 1)
    setTimeout(() => setSheet('sent'), kind === 'letter' ? 1700 : 1900)
  }

  function markOpened(gid) {
    setOpened((prev) => {
      const next = new Set(prev)
      next.add(gid)
      localStorage.setItem(OPENED_KEY, JSON.stringify([...next]))
      return next
    })
  }

  async function saveEdit(name, config) {
    setEditBusy(true)
    setEditError('')
    try {
      await api.updateTree(id, await ownerToken(ownerD), name, config)
      setTree((t) => ({ ...t, name, config: normalizeConfig(config) }))
      saveOwned(id, ownerD, name)
      setSheet(null)
      setToast('Tree updated ✨')
    } catch (e) {
      setEditError(e.message)
    }
    setEditBusy(false)
  }

  const counts = useMemo(
    () => ({ gifts: gifts.filter((g) => g.kind === 'gift').length, letters: gifts.filter((g) => g.kind === 'letter').length }),
    [gifts]
  )

  // ---- render ------------------------------------------------------------------
  if (status === 'loading') {
    return (
      <div className="center-screen">
        <div className="spinner">🎄</div>
        <p>Finding the tree…</p>
      </div>
    )
  }
  if (status === 'missing' || status === 'error') {
    return (
      <div className="center-screen">
        <div className="big-emoji">{status === 'missing' ? '🌲' : '⚠️'}</div>
        <h2>{status === 'missing' ? "This tree doesn't exist" : 'Could not load the tree'}</h2>
        <p className="muted">
          {status === 'missing'
            ? isDemo
              ? 'Demo mode only stores trees in the browser where they were made.'
              : 'Check the link and try again.'
            : 'Please check your connection and try again.'}
        </p>
        <Link className="btn primary" to="/create">
          ✨ Create your own tree
        </Link>
      </div>
    )
  }

  if (sheet === 'edit') {
    return (
      <TreeEditor
        initialName={tree.name}
        initialConfig={tree.config}
        submitLabel="Save changes ✨"
        busy={editBusy}
        error={editError}
        onSubmit={saveEdit}
        onCancel={() => setSheet(null)}
      />
    )
  }

  const wizardOpen = sheet === 'gift' || sheet === 'letter'
  const unopened = gifts.filter((g) => !opened.has(g.id)).length

  return (
    <div className={'stage' + (wizardOpen ? ' has-sheet' : '')}>
      <div className="canvas-wrap">
        <Scene
          config={tree.config}
          gifts={gifts}
          onItemTap={onItemTap}
          highlight={highlight}
          preview={wizardOpen && preview ? { kind: sheet, look: preview } : null}
        />
      </div>

      {!wizardOpen && (
        <div className="overlay">
          <header className="topbar">
            <div className="topbar-title">
              <h1>{ownerName}'s Christmas Tree</h1>
              <div className="counts">
                <span>🎁 {counts.gifts}</span>
                <span>✉️ {counts.letters}</span>
              </div>
            </div>
            {isOwner && (
              <button className="icon-btn" onClick={() => setSheet('menu')} aria-label="Menu">
                ☰
              </button>
            )}
          </header>

          <div className="bottom">
            {!unlocked ? (
              <div className="glass countdown-card">
                <div className="cd-label">{isOwner ? 'Your gifts open in' : 'Gifts open on Christmas Day'}</div>
                <Countdown ms={unlockAt - now} />
              </div>
            ) : (
              <div className="glass xmas-card">
                🎄 <b>Merry Christmas!</b>{' '}
                {isOwner ? (unopened ? `Tap a gift or letter to open it (${unopened} unopened)` : 'All opened! 💖') : `It's Christmas Day!`}
              </div>
            )}

            {isOwner ? (
              <div className="row">
                <button className="btn primary grow" onClick={() => setSheet('share')}>
                  📤 Share my tree
                </button>
                <button className="btn ghost" onClick={() => setSheet('list')}>
                  📜 List
                </button>
              </div>
            ) : (
              <>
                <div className="row">
                  <button className="btn primary grow" onClick={() => setSheet('gift')}>
                    🎁 Present a gift
                  </button>
                  <button className="btn red grow" onClick={() => setSheet('letter')}>
                    ✉️ Write a letter
                  </button>
                </div>
                <Link to="/create" className="link-cta">
                  ✨ Create your own Christmas tree
                </Link>
              </>
            )}
          </div>
        </div>
      )}

      {wizardOpen && (
        <GiftWizard
          key={sheet + sentCount}
          kind={sheet}
          ownerName={ownerName}
          onPreview={setPreview}
          onSend={(look, content) => sendGift(sheet, look, content)}
          onClose={() => {
            setSheet(null)
            setPreview(null)
          }}
        />
      )}

      {sheet === 'share' && (
        <ShareModal id={id} d={ownerD || getOwned()[id]?.d} name={ownerName} created={created} onClose={() => setSheet(null)} />
      )}

      {sheet === 'sent' && (
        <div className="modal-back" onClick={() => setSheet(null)}>
          <div className="modal sent" onClick={(e) => e.stopPropagation()}>
            <div className="big-emoji">🎉</div>
            <h2>Delivered!</h2>
            <p className="muted">
              Your surprise is waiting under {ownerName}'s tree. They'll open it on Christmas Day.
            </p>
            <button className="btn ghost" onClick={() => setSheet(null)}>
              Send another
            </button>
            <button className="btn primary big" onClick={() => nav('/create')}>
              ✨ Create your own tree
            </button>
          </div>
        </div>
      )}

      {sheet === 'menu' && (
        <div className="modal-back" onClick={() => setSheet(null)}>
          <div className="sheet menu" onClick={(e) => e.stopPropagation()}>
            <button className="menu-item" onClick={() => setSheet('share')}>📤 Share link &amp; secret key</button>
            <button className="menu-item" onClick={() => setSheet('edit')}>🎨 Edit my tree</button>
            <button className="menu-item" onClick={() => setSheet('list')}>📜 All gifts &amp; letters</button>
            <button className="menu-item" onClick={() => nav('/create')}>➕ Make another tree</button>
            <button className="menu-item muted" onClick={() => setSheet(null)}>Close</button>
          </div>
        </div>
      )}

      {sheet === 'list' && (
        <div className="modal-back" onClick={() => setSheet(null)}>
          <div onClick={(e) => e.stopPropagation()} className="list-wrap">
            <Sheet title={`Gifts & letters (${gifts.length})`} onClose={() => setSheet(null)}>
              {gifts.length === 0 && <p className="muted center">No gifts yet. Share your link! 📤</p>}
              <ul className="gift-list">
                {gifts.map((g, i) => {
                  const c = contents?.[g.id]
                  const fromName = c ? (c.anonymous || !c.name ? 'Secret Santa 🤫' : c.name) : null
                  return (
                    <li key={g.id}>
                      <button
                        onClick={() => {
                          setSheet(null)
                          onItemTap(g)
                        }}
                      >
                        <span className="gl-icon" style={{ background: g.kind === 'gift' ? g.look.color : '#fbf3df' }}>
                          {g.kind === 'gift' ? '🎁' : '✉️'}
                        </span>
                        <span className="gl-text">
                          <b>{fromName || (g.kind === 'gift' ? `Gift #${i + 1}` : `Letter #${i + 1}`)}</b>
                          <small>{unlocked ? (opened.has(g.id) ? 'Opened' : 'Tap to open') : '🔒 Sealed until Dec 25'}</small>
                        </span>
                        {unlocked && !opened.has(g.id) && <span className="gl-new">NEW</span>}
                      </button>
                    </li>
                  )
                })}
              </ul>
            </Sheet>
          </div>
        </div>
      )}

      {reveal && (
        <Reveal item={reveal} content={contents?.[reveal.id]} onClose={() => setReveal(null)} onOpened={markOpened} />
      )}

      <Toast message={toast} onDone={() => setToast('')} />
    </div>
  )
}
