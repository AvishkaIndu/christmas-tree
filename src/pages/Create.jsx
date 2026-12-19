import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import TreeEditor from '../components/TreeEditor'
import { api, saveOwned } from '../lib/api'
import { generateOwnerKeys, ownerHash, hasCrypto } from '../lib/crypto'
import { DEFAULT_TREE } from '../lib/options'

export default function Create() {
  const nav = useNavigate()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  async function create(name, config) {
    if (!hasCrypto()) {
      setError('Your browser does not support secure encryption. Please open this site over https in Chrome/Safari.')
      return
    }
    setBusy(true)
    setError('')
    try {
      const keys = await generateOwnerKeys()
      const hash = await ownerHash(keys.d)
      const id = await api.createTree(name, config, keys.publicKey, hash)
      saveOwned(id, keys.d, name)
      nav(`/t/${id}`, { replace: true, state: { created: true } })
    } catch (e) {
      setError(e.message || 'Could not create the tree. Please try again.')
      setBusy(false)
    }
  }

  return (
    <TreeEditor
      initialConfig={DEFAULT_TREE}
      submitLabel="Create my tree 🎄"
      busy={busy}
      error={error}
      onSubmit={create}
      onCancel={() => nav('/')}
    />
  )
}
