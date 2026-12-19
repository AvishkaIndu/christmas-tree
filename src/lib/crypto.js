// End-to-end encryption helpers (WebCrypto, no dependencies).
//
// Owner keeps an ECDH P-256 private key. Only the private scalar "d" is put
// in the owner link (#k=...). The public key (x, y) is stored with the tree.
// Senders encrypt with an ephemeral ECDH key + AES-256-GCM, so the server
// only ever stores ciphertext.

const enc = new TextEncoder()
const dec = new TextDecoder()
const CURVE = { name: 'ECDH', namedCurve: 'P-256' }

export function hasCrypto() {
  return typeof window !== 'undefined' && !!window.crypto?.subtle
}

export function b64url(bytes) {
  let s = ''
  const arr = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes)
  for (let i = 0; i < arr.length; i++) s += String.fromCharCode(arr[i])
  return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}

export function unb64url(str) {
  const s = str.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((str.length + 3) % 4)
  const bin = atob(s)
  const out = new Uint8Array(bin.length)
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i)
  return out
}

async function sha256hex(text) {
  const buf = await crypto.subtle.digest('SHA-256', enc.encode(text))
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('')
}

/** Create a fresh owner key pair. */
export async function generateOwnerKeys() {
  const kp = await crypto.subtle.generateKey(CURVE, true, ['deriveKey'])
  const jwk = await crypto.subtle.exportKey('jwk', kp.privateKey)
  return { d: jwk.d, publicKey: { x: jwk.x, y: jwk.y } }
}

/** Token sent to the server to prove ownership (server stores sha256(token)). */
export async function ownerToken(d) {
  return sha256hex('present-me-a-gift:owner:' + d)
}

export async function ownerHash(d) {
  return sha256hex(await ownerToken(d))
}

async function importPublic(pub) {
  return crypto.subtle.importKey(
    'jwk',
    { kty: 'EC', crv: 'P-256', x: pub.x, y: pub.y, ext: true },
    CURVE,
    false,
    []
  )
}

async function importPrivate(d, pub) {
  return crypto.subtle.importKey(
    'jwk',
    { kty: 'EC', crv: 'P-256', x: pub.x, y: pub.y, d, ext: true },
    CURVE,
    false,
    ['deriveKey']
  )
}

/** Encrypt any JSON value for the tree owner. */
export async function encryptFor(pub, value) {
  const ownerPub = await importPublic(pub)
  const eph = await crypto.subtle.generateKey(CURVE, true, ['deriveKey'])
  const aes = await crypto.subtle.deriveKey(
    { name: 'ECDH', public: ownerPub },
    eph.privateKey,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt']
  )
  const iv = crypto.getRandomValues(new Uint8Array(12))
  const ct = await crypto.subtle.encrypt(
    { name: 'AES-GCM', iv },
    aes,
    enc.encode(JSON.stringify(value))
  )
  const epk = await crypto.subtle.exportKey('jwk', eph.publicKey)
  return { v: 1, epk: { x: epk.x, y: epk.y }, iv: b64url(iv), ct: b64url(ct) }
}

/** Decrypt a payload with the owner's private scalar. */
export async function decryptWith(d, pub, payload) {
  const priv = await importPrivate(d, pub)
  const ephPub = await importPublic(payload.epk)
  const aes = await crypto.subtle.deriveKey(
    { name: 'ECDH', public: ephPub },
    priv,
    { name: 'AES-GCM', length: 256 },
    false,
    ['decrypt']
  )
  const pt = await crypto.subtle.decrypt(
    { name: 'AES-GCM', iv: unb64url(payload.iv) },
    aes,
    unb64url(payload.ct)
  )
  return JSON.parse(dec.decode(pt))
}

/** Check that a private scalar really belongs to this public key. */
export async function verifyOwnerKey(d, pub) {
  try {
    const probe = await encryptFor(pub, 'ok')
    return (await decryptWith(d, pub, probe)) === 'ok'
  } catch {
    return false
  }
}
