// Unione dello stato di due dispositivi senza perdere nulla (usata dalla sincronizzazione).
const uid = x => x.id || JSON.stringify(x).slice(0, 300);
const unione = (a = [], b = [], key = uid, ord) => {
  const m = new Map(); [...a, ...b].forEach(x => m.set(key(x), { ...(m.get(key(x)) || {}), ...x }));
  const r = [...m.values()]; return ord ? r.sort(ord) : r;
};
const perData = (x, y) => String(x.date || '').localeCompare(String(y.date || ''));
const nuovo = (a, b, f) => { if (!a) return b; if (!b) return a; return f(b) > f(a) ? b : a; };
const chiavi = (a = {}, b = {}) => [...new Set([...Object.keys(a), ...Object.keys(b)])];

export function unisci(a, b) {
  if (!a) return b; if (!b) return a;
  if ((a.resetAt || 0) > (b.mod || 0)) return a; if ((b.resetAt || 0) > (a.mod || 0)) return b; // azzeramento voluntario
  const rec = (b.mod || 0) >= (a.mod || 0) ? b : a, old = rec === b ? a : b;
  const o = { ...old, ...rec, settings: { ...old.settings, ...rec.settings } };
  o.items = {}; chiavi(a.items, b.items).forEach(k => { o.items[k] = nuovo(a.items?.[k], b.items?.[k], r => (r.last || '') + '|' + String((r.h || []).length).padStart(3, '0')); });
  o.lessons = {}; chiavi(a.lessons, b.lessons).forEach(k => {
    const x = a.lessons?.[k], y = b.lessons?.[k]; if (!x || !y) { o.lessons[k] = x || y; return; }
    const n = nuovo(x, y, r => String((r.reviews || []).length).padStart(3, '0') + (r.next || ''));
    o.lessons[k] = { ...n, readAt: [x.readAt, y.readAt].filter(Boolean).sort()[0] };
  });
  o.days = {}; chiavi(a.days, b.days).forEach(d => { const x = a.days?.[d] || {}, y = b.days?.[d] || {}; o.days[d] = {}; chiavi(x, y).forEach(k => { const u = x[k], v = y[k]; o.days[d][k] = typeof u === 'number' || typeof v === 'number' ? Math.max(u || 0, v || 0) : (typeof u === 'object' || typeof v === 'object') ? { ...u, ...v } : (v ?? u); }); });
  for (const k of ['scritto', 'orale', 'sims', 'inglese', 'oraleSim', 'scrittoSim']) o[k] = unione(a[k], b[k], k === 'sims' ? x => x.id || `${x.date}|${x.n}|${x.ok}|${x.sec}` : uid, perData);
  for (const k of ['genQuiz', 'genTracce']) o[k] = unione(a[k], b[k]);
  o.novitaLocal = unione(a.novitaLocal, b.novitaLocal);
  for (const k of ['deep', 'checks', 'novitaSeen', 'mapFinal', 'scenari']) o[k] = { ...(old[k] || {}), ...(rec[k] || {}) };
  const la = a.lampo || {}, lb = b.lampo || {};
  o.lampo = { items: {}, best: {} };
  chiavi(la.items, lb.items).forEach(k => { o.lampo.items[k] = nuovo(la.items?.[k], lb.items?.[k], r => (r.ok || 0) + (r.ko || 0)); });
  chiavi(la.best, lb.best).forEach(k => { o.lampo.best[k] = Math.max(la.best?.[k] || 0, lb.best?.[k] || 0); });
  o.mod = Math.max(a.mod || 0, b.mod || 0);
  return o;
}
