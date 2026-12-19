# 🎁 Present me a gift: 3D Christmas Tree

Decorate your own 3D Christmas tree, share the link, and let friends leave **gifts** and **letters** under it.
Only the owner can open them, and only from **Dec 25** (Sri Lanka time).

- 📱 Mobile-first (React + Three.js / react-three-fiber)
- 🔐 End-to-end encrypted gifts and letters (WebCrypto ECDH P-256 + AES-GCM)
- 🚫 No login. The owner gets a secret owner link.
- 🗄️ Supabase backend (falls back to a localStorage demo mode when not configured)
- ✍️ Messages can be in Sinhala or English

---

## 1. Run locally

```bash
npm install
npm run dev
```

Open http://localhost:5173. With no `.env` file it runs in **demo mode**, where data stays in your browser.
Add `?unlock=1` to a tree URL to test opening gifts before Christmas (demo mode only).

> ⚠️ Encryption needs a secure context (`https://` or `localhost`). If you open the dev server from your phone
> using `http://192.168.x.x`, encryption won't work. Deploy it (step 3) to test on a phone.

## 2. Set up Supabase

1. Create a free project at https://supabase.com
2. Go to **SQL Editor → New query**, paste the whole of [`supabase/schema.sql`](supabase/schema.sql), and click **Run**.
3. Go to **Project Settings → API**, then copy the **Project URL** and the **anon public** key.
4. Copy `.env.example` to `.env` and fill them in:

```
VITE_SUPABASE_URL=https://xxxx.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOi...
```

5. Restart `npm run dev`.

Optional auto-delete: enable the `pg_cron` extension, then run the `cron.schedule` line at the bottom of `schema.sql`.

## 3. Deploy (Vercel, free)

1. Push this folder to GitHub.
2. Go to https://vercel.com, choose **Add New → Project**, and import the repo (it detects Vite).
3. Add the two `VITE_SUPABASE_*` environment variables, then deploy.

`vercel.json` (Vercel) and `public/_redirects` (Netlify) make `/t/<id>` links work.

---

## How privacy works

| Data | Who can see it |
|---|---|
| Tree name and decorations | Everyone with the link |
| Gift box look (shape, colours), letter envelope colour | Everyone with the link |
| Sender name, message, gift items, letter text | **Only the owner, from Dec 25.** Encrypted in the sender's browser. |

- The owner's private key lives only in the owner link fragment (`#k=…`) and in the owner's browser storage.
  URL fragments are never sent to servers, so **not even the database admin can read messages**.
- The server only stores `sha256(owner token)`, and returns ciphertext only to the owner, on or after Dec 25 00:00 Asia/Colombo.
- Tables have RLS enabled with no policies. The public key can only call the five `SECURITY DEFINER` functions.
- ⚠️ If the owner loses the secret link **and** clears the browser, gifts can't be opened. The app reminds owners to save it.

## Project structure

```
src/
  lib/       api.js (Supabase + demo backend), crypto.js (E2E), options.js (all customisation options)
  three/     Scene, Tree, GiftBox, Gifts (falling gifts, hanging letters), textures, geometry
  components/ TreeEditor, GiftWizard, Reveal (opening animation), ShareModal, ui
  pages/     Home, Create, TreePage
supabase/schema.sql
```
