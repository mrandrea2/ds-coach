import React, { useEffect, useMemo, useState } from 'react';
import { useContent, go } from '../App.jsx';
import { useStore, update, logDay } from '../lib/store.js';
import { itDate, today, shuffle } from '../lib/util.js';
import { Md, Timer, Confetti } from '../components.jsx';
import Correzione, { GRIGLIA_SCRITTO, Griglia, analizza } from '../components/Correzione.jsx';
import { DomandeInglese, Testo } from './Inglese.jsx';
import { voto16 } from '../lib/stima.js';
import Prossima from '../components/Prossima.jsx';
import { mancano } from '../lib/util.js';

export function tutteLeTracce(content, s) {
  const p = content.prove || { tracce: [], mim: [] };
  return [
    ...p.mim.map(q => ({ ...q, src: 'mim' })),
    ...content.scritto.map(q => ({ ...q, src: 'modello' })),
    ...p.tracce.map(q => ({ ...q, src: 'lezione' })),
    ...(s.genTracce || []).filter(q => !q.eng).map(q => ({ ...q, src: 'coach' })),
  ];
}
const FILTRI = [['mim', 'Uscite nel 2024'], ['modello', 'Con svolgimento'], ['lezione', 'Per area']];

export function ScrittoList() {
  const content = useContent(), s = useStore();
  const all = tutteLeTracce(content, s); const [f, setF] = useState('mim'), [area, setArea] = useState('5');
  const tries = id => s.scritto.filter(x => x.tracciaId === id);
  const lista = all.filter(q => (f === 'lezione' ? (q.src === 'lezione' || q.src === 'coach') && String(q.area) === area : q.src === f));
  const caso = () => { const pool = all.filter(q => !tries(q.id).length && (!q.lesson || s.lessons[q.lesson]?.readAt)); go('/scritto/' + shuffle(pool.length ? pool : all)[0].id); };
  return (
    <div>
      <h1>Prova scritta</h1>
      <p className="lead">Al computer, 180 minuti: cinque quesiti aperti da 16 punti e due testi in inglese da 10. Si passa con 70. Nel 2024 sono usciti temi stretti e operativi, come i permessi brevi o la costituzione delle reti.</p>
      <div className="row"><button className="btn primary big" onClick={caso}>Un quesito a sorpresa, 30 minuti</button><a className="btn" href="#/prova-scritta">Prova intera, 180 minuti</a><a className="btn" href="#/inglese">Testi in inglese</a></div>
      <div className="seg">{FILTRI.map(([k, t]) => <button key={k} className={f === k ? 'on' : ''} onClick={() => setF(k)}>{t}</button>)}</div>
      {f === 'lezione' && <select value={area} onChange={e => setArea(e.target.value)} aria-label="Area">{Object.entries(content.areas).map(([a, n]) => <option key={a} value={a}>{n}</option>)}</select>}
      {f === 'mim' && <p className="small muted">Argomenti dei quesiti della prova del 30 ottobre 2024 e delle altre tracce pubblicate dal Ministero, in forma sintetica.</p>}
      <div className="righe testo">{lista.map(q => { const t = tries(q.id), b = t.map(voto16).filter(x => x != null); return <a key={q.id} href={`#/scritto/${q.id}`}><b>{q.traccia.replace(/^Il candidato,? /, '').replace(/^./, c => c.toUpperCase())}</b><em>{b.length ? `migliore ${Math.max(...b).toFixed(0)}/16` : t.length ? 'svolta' : 'da fare'}</em></a>; })}</div>
    </div>
  );
}

const BOZZA = 'dscoach.bozza.';
export function ScrittoDo({ id }) {
  const content = useContent(), s = useStore();
  const q = tutteLeTracce(content, s).find(x => x.id === id);
  const [text, setText] = useState(() => localStorage.getItem(BOZZA + id) || ''), [run, setRun] = useState(false), [t0, setT0] = useState(null), [cons, setCons] = useState(false), [modello, setModello] = useState(false);
  useEffect(() => { const t = setTimeout(() => (text ? localStorage.setItem(BOZZA + id, text) : localStorage.removeItem(BOZZA + id)), 400); return () => clearTimeout(t); }, [text]);
  if (!q) return <p>Traccia non trovata. <a href="#/scritto">Torna alla prova scritta</a></p>;
  const words = text.trim() ? text.trim().split(/\s+/).length : 0, tries = s.scritto.filter(x => x.tracciaId === id);
  const schema = q.lesson ? content.prove?.schemi?.[q.lesson] : q.scaletta;
  const consegna = () => { setRun(false); setCons(true); if (t0) logDay(d => { d.sec += Math.round((Date.now() - t0) / 1000); }); logDay(d => { d.prova = (d.prova || 0) + 1; }); window.scrollTo(0, 0); };
  const voto = v => { update(x => { x.scritto.push({ id: Date.now().toString(36), tracciaId: id, traccia: q.traccia, text, date: today(), score: v.score, max: 16, voci: v.voci, feedback: v.feedback || '' }); }); localStorage.removeItem(BOZZA + id); };
  return (
    <div>
      <div className="simhead"><a className="back" href="#/scritto">Esci</a>{run && <Timer seconds={30 * 60} running onEnd={consegna} />}{run && <span className="small muted">{words} parole</span>}</div>
      <div className="card traccia"><p>{q.traccia}</p>{q.fonte && <span className="small muted">{q.fonte}</span>}</div>
      {!run && !cons && <div className="avvio"><p>Hai 30 minuti. Usa i primi tre per la scaletta: quale norma, che cosa fa il dirigente, quali azioni, come verifichi. Poi scrivi 350-550 parole.</p>
        <button className="btn primary big" onClick={() => { setRun(true); setT0(Date.now()); }}>{text ? 'Riprendi la bozza' : 'Avvia i 30 minuti'}</button></div>}
      {(run || cons) && <textarea className="essay" rows={cons ? 10 : 18} spellCheck={false} value={text} onChange={e => setText(e.target.value)} placeholder="Scrivi qui. All'esame non c'è il correttore: qui è spento." />}
      {run && <button className="btn primary big" disabled={words < 40} onClick={consegna}>Consegna e valuta</button>}
      {cons && <><Correzione tipo="scritto" traccia={q.traccia} testo={text} schema={schema} modello={q.modello} lesson={q.lesson} onVoto={voto} />
        {q.modello && <button className="btn" onClick={() => setModello(!modello)}>{modello ? 'Nascondi lo svolgimento' : 'Confronta con lo svolgimento modello'}</button>}<Prossima /></>}
      {modello && <div className="card model"><Md src={q.modello} />{q.analisi && <p className="small"><b>Perché funziona.</b> {q.analisi}</p>}</div>}
      {tries.length > 0 && <><h2>Tentativi precedenti</h2>{[...tries].reverse().map(t => <details key={t.id} className="card"><summary>{itDate(t.date)}, {t.score != null ? `${voto16(t).toFixed(0)}/16` : 'senza voto'}</summary>{t.feedback && <Md src={t.feedback} />}<p className="pre">{t.text}</p></details>)}</>}
    </div>
  );
}

// Prova intera: 5 quesiti + 2 testi, 180 minuti, una sola consegna.
const KP = 'dscoach.provascritta';
const apri = () => { try { return JSON.parse(localStorage.getItem(KP)); } catch { return null; } };
export function ScrittoProva() {
  const content = useContent(), s = useStore();
  const [p, setP] = useState(apri), [tab, setTab] = useState(0), [val, setVal] = useState({}), [conf, setConf] = useState(false);
  const all = useMemo(() => tutteLeTracce(content, s), []);
  useEffect(() => { if (p) localStorage.setItem(KP, JSON.stringify(p)); }, [p]);
  const start = () => {
    const pool = shuffle(all.filter(q => (q.src === 'mim' || q.src === 'lezione') && !s.scritto.some(x => x.tracciaId === q.id)));
    const sc = []; const aree = new Set(); for (const q of pool) { if (sc.length < 5 && !aree.has(q.area)) { sc.push(q.id); aree.add(q.area); } }
    const T = content.inglese.testi, u = k => (s.inglese || []).filter(x => x.testo === k).length;
    const en = ['D', 'I'].map(a => shuffle(T.filter(t => t.area === a)).sort((x, y) => u(x.id) - u(y.id))[0].id);
    setP({ q: sc, en, testi: {}, risp: {}, t0: Date.now(), fine: Date.now() + 180 * 60000, cons: false }); setTab(0);
  };
  if (!p) return (
    <div><a className="back" href="#/scritto">Prova scritta</a><h1>Prova intera</h1>
      <p className="lead">Cinque quesiti di aree diverse e due testi in inglese, 180 minuti, una sola consegna. Come il 30 ottobre 2024.</p>
      <ul className="consigli"><li>Comincia dall'inglese: 20-25 minuti per 20 punti.</li><li>Poi 30 minuti a quesito, partendo da quello che conosci meglio.</li><li>Non lasciare nessun quesito vuoto: poche righe ordinate valgono più di zero.</li><li>Le bozze si salvano da sole su questo dispositivo, ma il tempo continua a scorrere.</li></ul>
      <button className="btn primary big" onClick={start}>Inizia i 180 minuti</button>
      {(s.scrittoSim || []).length > 0 && <><h2>Prove fatte</h2><div className="righe">{[...s.scrittoSim].reverse().map(x => <div key={x.id}><b>{x.tot}/100</b><span>{itDate(x.date)}</span><em>{x.tot >= 70 ? 'superata' : 'sotto soglia'}</em></div>)}</div></>}
    </div>);
  const qs = p.q.map(id => all.find(x => x.id === id)).filter(Boolean), en = p.en.map(id => content.inglese.testi.find(t => t.id === id));
  const parole = i => (p.testi[i] || '').trim().split(/\s+/).filter(Boolean).length;
  const consegna = () => { if (p.cons) return; setP({ ...p, cons: true, sec: Math.round((Math.min(Date.now(), p.fine) - p.t0) / 1000) }); setTab(0); window.scrollTo(0, 0); };
  const okEn = i => en[i].qs.filter((q, k) => p.risp[i]?.[k] === q.c).length;
  if (p.cons) {
    const v = i => Object.values(val[i] || {}).reduce((a, b) => a + b, 0), fatti = qs.every((_, i) => GRIGLIA_SCRITTO.every(c => val[i]?.[c.k] != null));
    const ing = (okEn(0) + okEn(1)) * 2, tot = qs.reduce((a, _, i) => a + v(i), 0) + ing;
    const salva = () => {
      const d = today();
      update(x => { qs.forEach((q, i) => x.scritto.push({ id: Date.now().toString(36) + i, tracciaId: q.id, traccia: q.traccia, text: p.testi[i] || '', date: d, score: v(i), max: 16, voci: val[i], feedback: '' })); x.inglese = [...(x.inglese || []), ...en.map((t, i) => ({ id: Date.now().toString(36) + 'e' + i, testo: t.id, ok: okEn(i), n: 5, date: d }))]; x.scrittoSim = [...(x.scrittoSim || []), { id: Date.now().toString(36), tot, ing, date: d }]; });
      logDay(g => { g.prova = (g.prova || 0) + 1; g.sec += p.sec; }); localStorage.removeItem(KP); setP(null); setVal({});
    };
    return (
      <div>
        {fatti && tot >= 70 && <Confetti />}
        <div className="esito"><p className="big-n">{fatti ? tot : ing}<small>/{fatti ? 100 : 20}</small></p><h1>{fatti ? (tot >= 70 ? 'Prova superata' : mancano(70 - tot)) : 'L\'inglese è corretto. Ora valuta i cinque quesiti'}</h1><p>{fatti ? `Aperti ${tot - ing}/80, inglese ${ing}/20.` : 'Rileggi ogni risposta come farebbe la commissione, poi assegna i punti con la griglia del 2024.'}</p></div>
        {qs.map((q, i) => { const a = analizza(p.testi[i] || '', (content.prove.schemi[q.lesson] || []).join(' ')); return (
          <details key={q.id} className="card" open={i === 0}><summary>Quesito {i + 1}{val[i] ? `: ${v(i)}/16` : ''}</summary><p className="traccia-s">{q.traccia}</p><p className="pre">{p.testi[i] || 'Risposta vuota'}</p>
            <p className="small muted">{a.parole} parole. Norme citate: {a.citate.join(', ') || 'nessuna'}. {a.mancano.length > 0 && `Nella lezione trovi anche ${a.mancano.slice(0, 5).join(', ')}.`} {!a.monitor && 'Manca il monitoraggio.'}</p>
            <details><summary className="small">Punti attesi</summary><ul className="small">{(content.prove.schemi[q.lesson] || []).map((x, k) => <li key={k}>{x}</li>)}</ul></details>
            <div className="griglia"><Griglia voci={GRIGLIA_SCRITTO} val={val[i] || {}} set={w => setVal({ ...val, [i]: w })} /></div></details>); })}
        {en.map((t, i) => <details key={t.id} className="card"><summary>Inglese {i + 1}: {okEn(i) * 2}/10</summary><Testo t={t} /><DomandeInglese t={t} risp={p.risp[i] || {}} setRisp={() => {}} corretto /></details>)}
        <button className="btn primary big" disabled={!fatti} onClick={salva}>Salva il risultato</button>
      </div>);
  }
  return (
    <div className="esame">
      <div className="simhead"><Timer key={p.fine} seconds={Math.max(0, Math.round((p.fine - Date.now()) / 1000))} fine={p.fine} running onEnd={consegna} /><button className="btn" onClick={() => setConf(true)}>Consegna</button></div>
      {conf && <div className="striscia fissa"><b>Consegni la prova?</b><span>{[0, 1, 2, 3, 4].filter(i => !parole(i)).length} quesiti aperti vuoti, {en.reduce((a, _, i) => a + 5 - Object.keys(p.risp[i] || {}).length, 0)} domande in inglese senza risposta.</span><div className="row"><button className="btn primary" onClick={() => { setConf(false); consegna(); }}>Consegna</button><button className="btn quieto" onClick={() => setConf(false)}>Continua a scrivere</button></div></div>}
      <div className="schede" role="tablist">{[...qs.map((_, i) => `${i + 1}`), 'EN 1', 'EN 2'].map((t, i) => <button key={t} role="tab" aria-selected={tab === i} className={(tab === i ? 'on ' : '') + ((i < 5 ? parole(i) > 40 : Object.keys(p.risp[i - 5] || {}).length === 5) ? 'pieno' : '')} onClick={() => setTab(i)}>{t}</button>)}</div>
      {tab < 5 ? <><div className="card traccia"><p>{qs[tab].traccia}</p></div><textarea className="essay" rows={18} spellCheck={false} value={p.testi[tab] || ''} onChange={e => setP({ ...p, testi: { ...p.testi, [tab]: e.target.value } })} aria-label={`Risposta al quesito ${tab + 1}`} /><p className="small muted">{parole(tab)} parole</p></>
        : <div className="enlay"><Testo t={en[tab - 5]} /><div><DomandeInglese key={tab} t={en[tab - 5]} risp={p.risp[tab - 5] || {}} setRisp={r => setP({ ...p, risp: { ...p.risp, [tab - 5]: r } })} /></div></div>}
    </div>);
}
