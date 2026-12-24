// Sincronizzazione tra dispositivi: legge, unisce, riscrive. Se l'archivio non è attivo su Vercel resta spenta.
import { getKey, getState, replaceState, onChange } from './store.js';
import { unisci } from './unisci.js';
const L = 'dscoach.sync';
let stato = { on: null, at: localStorage.getItem(L) || null, err: '' }; const subs = new Set();
const set = x => { stato = { ...stato, ...x }; if (x.at) localStorage.setItem(L, x.at); subs.forEach(f => f()); };
export const syncStato = () => stato; export const syncSub = f => { subs.add(f); return () => subs.delete(f); };
const H = () => ({ 'x-app-key': getKey(), 'content-type': 'application/json' });
let corsa = false, ancora = false, timer = null;
export async function sincronizza() {
  if (stato.on === false || !getKey()) return; if (corsa) { ancora = true; return; } corsa = true;
  try {
    const r = await fetch('/api/sync', { headers: H() });
    if (r.status === 501) { set({ on: false }); return; }
    if (!r.ok) throw new Error('Sincronizzazione non riuscita (' + r.status + ')');
    const { state } = await r.json();
    const u = unisci(state, getState());
    replaceState(u);
    const w = await fetch('/api/sync', { method: 'PUT', headers: H(), body: JSON.stringify({ state: u }) });
    if (!w.ok) throw new Error('Salvataggio non riuscito (' + w.status + ')');
    set({ on: true, at: new Date().toISOString(), err: '' });
  } catch (e) { set({ err: e.message }); } finally { corsa = false; if (ancora) { ancora = false; programma(4000); } }
}
const programma = ms => { clearTimeout(timer); timer = setTimeout(sincronizza, ms); };
let avviata = false;
export function avviaSync() {
  if (avviata) return; avviata = true; sincronizza();
  onChange(() => programma(12000));
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') programma(300); else if (timer) { clearTimeout(timer); sincronizza(); } });
}
