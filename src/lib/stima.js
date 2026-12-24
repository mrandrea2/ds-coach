// Stima di preparazione alle tre prove, dal formato del bando 2023 (DDG 2788/2023) e dai dati di Andrea.
import { today, daysBetween } from './util.js';

export const PESI = { 1: 6, 2: 6, 3: 6, 4: 6, 5: 6, 6: 6, 7: 6, 8: 6, 9: 2 }; // 50 quesiti
// Punteggio dell'ultimo ammesso allo scritto, maggio 2024 (fonte: Tecnica della Scuola, dati USR)
export const SOGLIE = { Veneto: 35, 'Friuli Venezia Giulia': 35, Piemonte: 35, 'Emilia-Romagna': 36, Lombardia: 36, Toscana: 36, Abruzzo: 37, Calabria: 37, Lazio: 37, Sardegna: 37, Umbria: 37, Liguria: 38, Marche: 38, Puglia: 38, Sicilia: 39, Campania: 40 };
export const soglia = s => SOGLIE[s.settings.regione] || 35;

// probabilità di rispondere bene oggi a un quesito già visto
export function pItem(r, d = today()) {
  const h = r.h || []; if (!h.length) return 0.4;
  let w = 1, sw = 0, so = 0;
  for (let i = h.length - 1; i >= 0; i--) { sw += w; so += w * h[i]; w *= 0.6; }
  const know = (so + 0.3) / (sw + 0.6);
  const el = r.last ? Math.max(0, daysBetween(r.last, d)) : 0;
  const ret = Math.pow(0.9, el / Math.max(1, r.iv || 1));
  const k = know * Math.max(0.35, ret);
  return k + (1 - k) * 0.25;
}

export function stimaPreselettiva(content, s) {
  const d = today(); const aree = {}; let tot = 0, visti = 0;
  const letti = {}; const lez = {};
  content.quiz.forEach(q => { if (!q.lesson) return; (lez[q.area] = lez[q.area] || new Set()).add(q.lesson); });
  for (const a in lez) letti[a] = [...lez[a]].filter(id => s.lessons[id]?.readAt).length / lez[a].size;
  for (const a of Object.keys(PESI)) {
    const qs = content.quiz.filter(q => String(q.area) === a);
    const seen = qs.filter(q => s.items[q.id]);
    const base = 0.32 + 0.18 * (letti[a] || 0); // quesito mai visto: esperienza + lezioni lette
    const cov = Math.min(1, seen.length / Math.max(1, qs.length * 0.85));
    const avg = seen.length ? seen.reduce((x, q) => x + pItem(s.items[q.id], d), 0) / seen.length : base;
    const p = cov * avg + (1 - cov) * base;
    aree[a] = { p, cov: seen.length / Math.max(1, qs.length), avg, n: seen.length, tot: qs.length, persi: PESI[a] * (1 - p) };
    tot += PESI[a] * p; visti += seen.length;
  }
  const sims = s.sims.filter(x => x.n >= 50 && daysBetween(x.date, d) <= 30).slice(-3);
  if (sims.length) { const m = sims.reduce((a, x) => a + (x.ok / x.n) * 50, 0) / sims.length; tot = tot * 0.5 + m * 0.5; }
  const sd = visti < 100 ? 5 : visti < 250 ? 4 : 3;
  return { punti: Math.round(tot), min: Math.max(0, Math.round(tot - sd)), max: Math.min(50, Math.round(tot + sd)), visti, pronta: visti >= 40 || sims.length > 0, aree };
}

const media = a => a.reduce((x, y) => x + y, 0) / a.length;
export const voto16 = x => x.score == null ? null : (x.max === 16 ? x.score : (x.score / (x.max || 20)) * 16);
export function stimaScritto(s) {
  const t = s.scritto.map(voto16).filter(x => x != null).slice(-6); const e = (s.inglese || []).slice(-4);
  const a = t.length ? media(t) : null; const i = e.length ? media(e.map(x => x.ok / x.n)) * 20 : null;
  const pronta = t.length >= 3 && e.length >= 2;
  return { pronta, n: t.length, ne: e.length, medio: a, ing: i, punti: pronta ? Math.round(a * 5 + i) : null };
}
export function stimaOrale(s) {
  const sim = (s.oraleSim || []).slice(-3);
  if (sim.length) return { pronta: true, n: sim.length, punti: Math.round(media(sim.map(x => x.tot))) };
  const t = s.orale.filter(x => x.score != null).slice(-6);
  return { pronta: false, n: t.length, punti: null, medio: t.length ? media(t.map(x => x.score)) : null };
}

// Le tre fasi: prima si costruisce, poi si consolida, poi si gareggia.
export function fase(pace) {
  const g = pace.daysToExam;
  if (g <= 45) return { k: 3, nome: 'Rifinitura', cosa: 'solo ripasso e simulazioni intere' };
  if (pace.read / pace.total > 0.75 || g <= 110) return { k: 2, nome: 'Consolidamento', cosa: 'chiudere le aree deboli, una prova a settimana' };
  return { k: 1, nome: 'Costruzione', cosa: 'una lezione nuova al giorno e ripasso quotidiano' };
}
