// Progressi sincronizzati tra dispositivi, su Vercel Blob privato. Senza archivio collegato risponde 501 e l'app lavora in locale.
import fs from 'node:fs';
import { checkAuth, readBody } from './_lib.js';
const PATH = 'dscoach/stato.json';
const attivo = () => !!(process.env.BLOB_READ_WRITE_TOKEN || process.env.BLOB_STORE_ID);
const locale = process.env.SYNC_FILE; // solo per le prove in locale

export default async function handler(req, res) {
  if (!checkAuth(req, res)) return;
  res.setHeader('Cache-Control', 'private, no-store');
  if (!locale && !attivo()) return res.status(501).json({ error: 'Archivio non collegato' });
  try {
    if (req.method === 'GET') {
      if (locale) return res.status(200).json({ state: fs.existsSync(locale) ? JSON.parse(fs.readFileSync(locale, 'utf8')) : null });
      const { get } = await import('@vercel/blob');
      const b = await get(PATH, { access: 'private', useCache: false });
      return res.status(200).json({ state: b?.stream ? JSON.parse(await new Response(b.stream).text()) : null });
    }
    if (req.method === 'PUT') {
      const { state } = readBody(req);
      if (!state || typeof state !== 'object' || !state.settings) return res.status(400).json({ error: 'Stato non valido' });
      const txt = JSON.stringify(state);
      if (locale) { fs.writeFileSync(locale, txt); return res.status(200).json({ ok: true }); }
      const { put } = await import('@vercel/blob');
      await put(PATH, txt, { access: 'private', addRandomSuffix: false, allowOverwrite: true, contentType: 'application/json', cacheControlMaxAge: 60 });
      return res.status(200).json({ ok: true });
    }
    res.status(405).json({ error: 'GET o PUT' });
  } catch (e) { res.status(500).json({ error: String(e.message || e) }); }
}
