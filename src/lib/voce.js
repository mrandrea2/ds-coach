// Lettura ad alta voce con le voci del dispositivo: nessun costo, nessun servizio esterno.
let voices = [];
const load = () => { voices = window.speechSynthesis?.getVoices?.() || []; };
if (typeof window !== 'undefined' && window.speechSynthesis) { load(); window.speechSynthesis.onvoiceschanged = load; }
export const puoParlare = () => typeof window !== 'undefined' && 'speechSynthesis' in window;
function pick(lang) {
  const c = voices.filter(v => v.lang.replace('_', '-').toLowerCase().startsWith(lang.slice(0, 2)));
  const good = /natural|premium|enhanced|neural|google|siri|federica|alice|elsa|isabella/i;
  return c.find(v => good.test(v.name)) || c[0];
}
const SOST = [[/\bD\.\s?lgs\.?/gi, 'decreto legislativo '], [/\bD\.\s?L\.\s?(?=\d)/g, 'decreto legge '], [/\bD\.\s?M\.?\s?(?=\d)/g, 'decreto ministeriale '], [/\bD\.\s?I\.?\s?(?=\d)/g, 'decreto interministeriale '], [/\bD\.?P\.?R\.?/g, 'D P R'], [/\bL\.\s?(?=\d)/g, 'legge '], [/\bartt?\.\s?/gi, 'articolo '], [/\bcc?\.\s?(?=\d)/g, 'comma '], [/\bCost\./g, 'della Costituzione'], [/\bc\.c\./g, 'del codice civile'], [/\bc\.p\.p\./g, 'del codice di procedura penale'], [/\bc\.p\./g, 'del codice penale'], [/\bDS\b/g, 'dirigente scolastico'], [/\bCdI\b/g, "Consiglio d'istituto"], [/\bPdM\b/g, 'piano di miglioramento'], [/\bUSR\b/g, 'U S R'], [/(\d+)\/(\d{4})/g, '$1 del $2'], [/→/g, ', poi '], [/≥/g, ' almeno '], [/≤/g, ' al massimo '], [/·/g, ', '], [/⚠️/g, 'da verificare: ']];
export const perVoce = t => SOST.reduce((s, [a, b]) => s.replace(a, b), t.replace(/\*\*|__|`|#+ |\|/g, ' ')).replace(/\s+/g, ' ').trim();
function pezzi(t) {
  const out = []; let cur = '';
  for (const f of t.match(/[^.;:!?]+[.;:!?]*\s*/g) || [t]) { if ((cur + f).length > 190 && cur) { out.push(cur); cur = f; } else cur += f; }
  if (cur.trim()) out.push(cur);
  return out;
}
let turno = 0;
export function stop() { turno++; try { window.speechSynthesis.cancel(); } catch {} }
export function parla(testo, { lang = 'it-IT', rate = 1 } = {}) {
  if (!puoParlare()) return Promise.resolve(false);
  stop(); const mio = turno; const v = pick(lang);
  const ps = pezzi(lang.startsWith('it') ? perVoce(testo) : testo);
  return new Promise(res => {
    let i = 0;
    const avanti = () => {
      if (mio !== turno) return res(false);
      if (i >= ps.length) return res(true);
      const u = new SpeechSynthesisUtterance(ps[i++]); u.lang = lang; if (v) u.voice = v; u.rate = rate;
      u.onend = avanti; u.onerror = () => (mio === turno ? avanti() : res(false));
      window.speechSynthesis.speak(u);
    };
    avanti();
  });
}
export const pausa = ms => new Promise(r => setTimeout(r, ms));
let lock = null;
export async function schermoAcceso(on) { try { if (on) lock = await navigator.wakeLock?.request('screen'); else { await lock?.release(); lock = null; } } catch {} }

// Dettatura (dove il browser la supporta)
export const puoDettare = () => typeof window !== 'undefined' && !!(window.SpeechRecognition || window.webkitSpeechRecognition);
export function detta(onText, onEnd, lang = 'it-IT') {
  const R = window.SpeechRecognition || window.webkitSpeechRecognition; if (!R) return null;
  const r = new R(); r.lang = lang; r.continuous = true; r.interimResults = true; let attivo = true, finale = '';
  r.onresult = e => { let int = ''; for (let i = e.resultIndex; i < e.results.length; i++) { const t = e.results[i][0].transcript; if (e.results[i].isFinal) finale += t.trim() + ' '; else int += t; } onText(finale, int); };
  r.onerror = e => { if (['not-allowed', 'service-not-allowed', 'audio-capture'].includes(e.error)) { attivo = false; onEnd?.(e.error); } };
  r.onend = () => { if (attivo) { try { r.start(); } catch {} } else onEnd?.(); };
  try { r.start(); } catch { return null; }
  return () => { attivo = false; try { r.stop(); } catch {} };
}
