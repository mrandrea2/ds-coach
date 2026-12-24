import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useContent, go } from '../App.jsx';
import { useStore, update, logDay } from '../lib/store.js';
import { itDate, today, shuffle, mancano } from '../lib/util.js';
import { Md, Timer, Confetti } from '../components.jsx';
import { Icona } from '../components/Icone.jsx';
import Correzione from '../components/Correzione.jsx';
import Prossima from '../components/Prossima.jsx';
import { parla, stop, puoParlare, puoDettare, detta } from '../lib/voce.js';

export const tuttiICasi = content => [...content.casi.map(c => ({ ...c, src: 'svolto' })), ...(content.prove?.casi || []).map(c => ({ ...c, src: 'lezione' }))];

// Risposta a voce: registrazione da riascoltare e, dove il browser la offre, trascrizione.
export function Voce({ text, setText, secondi = 300 }) {
  const [reg, setReg] = useState(false), [int, setInt] = useState(''), [url, setUrl] = useState(''), [err, setErr] = useState('');
  const base = useRef(''), fermaD = useRef(null), mr = useRef(null);
  const ferma = () => { fermaD.current?.(); fermaD.current = null; try { mr.current?.state !== 'inactive' && mr.current?.stop(); } catch {} setReg(false); setInt(''); };
  useEffect(() => () => { fermaD.current?.(); try { mr.current?.stop(); } catch {} }, []);
  const avvia = async () => {
    stop(); setErr(''); base.current = text ? text.trim() + ' ' : '';
    try {
      const st = await navigator.mediaDevices.getUserMedia({ audio: true }); const ch = []; const m = new MediaRecorder(st); mr.current = m;
      m.ondataavailable = e => ch.push(e.data); m.onstop = () => { st.getTracks().forEach(t => t.stop()); setUrl(u => { if (u) URL.revokeObjectURL(u); return URL.createObjectURL(new Blob(ch, { type: m.mimeType })); }); }; m.start();
    } catch { if (!puoDettare()) { setErr('Il microfono non è disponibile: controlla i permessi del browser oppure scrivi la risposta.'); return; } }
    setReg(true);
    fermaD.current = detta((f, i) => { setText(base.current + f); setInt(i); }, e => { if (e === 'not-allowed') setErr('Trascrizione non consentita: puoi comunque registrare e riascoltarti.'); });
  };
  return (
    <div className="voce">
      <div className="row">{!reg ? <button className="btn primary" onClick={avvia}><Icona n="mic" size={18} /> {url || text ? 'Continua a voce' : 'Rispondi a voce'}</button> : <button className="btn reg" onClick={ferma}><Icona n="stop" size={18} /> Fine</button>}{reg && <Timer seconds={secondi} running onEnd={ferma} />}</div>
      {err && <p className="small err">{err}</p>}
      {reg && !puoDettare() && <p className="small muted">Questo browser registra ma non trascrive. Dopo potrai riascoltarti, oppure dettare con il microfono della tastiera.</p>}
      <textarea className="essay" rows={7} value={text + (int ? ' ' + int : '')} onChange={e => setText(e.target.value)} placeholder="La trascrizione compare qui. Puoi anche scrivere." />
      {url && !reg && <div className="riascolta"><span className="small">Riascoltati: ritmo, pause, incertezze.</span><audio controls src={url} /></div>}
    </div>
  );
}

export function OraleList() {
  const content = useContent(), s = useStore(); const casi = tuttiICasi(content); const [area, setArea] = useState('tutte');
  const tried = id => s.orale.filter(x => x.casoId === id);
  const lista = casi.filter(c => c.src === 'svolto' ? area === 'tutte' : area === 'tutte' ? false : String(c.area) === area);
  const caso = () => { const pool = casi.filter(c => !tried(c.id).length && (!c.lesson || s.lessons[c.lesson]?.readAt)); go('/orale/' + shuffle(pool.length ? pool : casi)[0].id); };
  return (
    <div>
      <h1>Prova orale</h1>
      <p className="lead">Almeno 30 minuti: materie e caso (82 punti), inglese (12), informatica (6). Si passa con 70. Allenati a voce: è l'unico modo per scoprire se una cosa la sai dire.</p>
      <a className="busta-cta" href="#/prova-orale"><Icona n="busta" size={34} /><span><b>Estrai la busta</b><span>Simulazione completa: caso, domanda, inglese e informatica, con voto su 100.</span></span></a>
      <button className="btn big" onClick={caso}>Solo un caso a sorpresa, 8 minuti</button>
      <h2>{casi.length} casi</h2>
      <select value={area} onChange={e => setArea(e.target.value)} aria-label="Area"><option value="tutte">Casi con soluzione completa</option>{Object.entries(content.areas).map(([a, n]) => <option key={a} value={a}>{n}</option>)}</select>
      <div className="righe testo">{lista.map(c => { const t = tried(c.id); return <a key={c.id} href={`#/orale/${c.id}`}><b>{c.title}</b><span>{c.scenario.slice(0, 130)}…</span><em>{t.length ? `ultimo ${t[t.length - 1].score ?? '?'}/10` : 'da fare'}</em></a>; })}</div>
      <details className="card"><summary>150 titoli di casi (volume di Giannelli, 2019)</summary><p className="small muted">Titoli senza scenario: usali per improvvisare. Per ognuno dì a voce i cinque passi in due minuti.</p><ul className="tracce small">{content.tracce.map(t => <li key={t.id}>{t.title}</li>)}</ul></details>
    </div>
  );
}

export function OraleDo({ id }) {
  const content = useContent(), s = useStore(); const caso = tuttiICasi(content).find(c => c.id === id);
  const [fase, setFase] = useState('leggi'), [text, setText] = useState(''), [sol, setSol] = useState(false);
  useEffect(() => stop, []);
  if (!caso) return <p>Caso non trovato. <a href="#/orale">Torna alla prova orale</a></p>;
  const tries = s.orale.filter(x => x.casoId === id), schema = caso.lesson ? content.prove.schemi[caso.lesson] : null;
  const voto = v => { update(x => { x.orale.push({ id: Date.now().toString(36), casoId: id, text, date: today(), score: v.score, feedback: v.feedback || '' }); }); logDay(d => { d.prova = (d.prova || 0) + 1; }); };
  return (
    <div>
      <a className="back" href="#/orale">Prova orale</a><h1>{caso.title}</h1>
      <div className="card traccia"><p>{caso.scenario}</p>{puoParlare() && <button className="btn quieto" onClick={() => parla(caso.scenario)}><Icona n="cuffie" size={18} /> Ascolta il caso</button>}</div>
      {fase === 'leggi' && <div className="avvio"><p>Tre minuti per pensare, senza scrivere una risposta: solo cinque parole chiave, una per passo. Inquadramento, competenze, azioni, tutele, monitoraggio.</p><button className="btn primary big" onClick={() => setFase('pensa')}>Avvia i 3 minuti</button></div>}
      {fase === 'pensa' && <div className="pensa"><Timer seconds={180} running onEnd={() => setFase('parla')} /><ol>{['Inquadramento', 'Competenze', 'Azioni del dirigente', 'Tutele e garanzie', 'Monitoraggio'].map(x => <li key={x}>{x}</li>)}</ol><button className="btn primary big" onClick={() => setFase('parla')}>Sono pronto</button></div>}
      {fase === 'parla' && <><p className="lead">Parla per 3-5 minuti, in piedi se puoi. Apri così: "La situazione chiama in causa, sul piano normativo…"</p><Voce text={text} setText={setText} /><button className="btn primary big" disabled={text.trim().length < 60} onClick={() => { setFase('valuta'); window.scrollTo(0, 0); }}>Valuta la risposta</button><button className="btn quieto" onClick={() => { setText(text || '(risposta solo a voce)'); setFase('valuta'); }}>Ho risposto solo a voce</button></>}
      {fase === 'valuta' && <><p className="pre card">{text}</p><Correzione tipo="orale" traccia={`${caso.title}\n${caso.scenario}`} testo={text} schema={schema} modello={caso.soluzione} lesson={caso.lesson} onVoto={voto} />{caso.soluzione && <button className="btn" onClick={() => setSol(!sol)}>{sol ? 'Nascondi la soluzione' : 'Confronta con la soluzione'}</button>}{sol && <div className="card model"><Md src={caso.soluzione} />{caso.punto && <p><b>Il punto.</b> {caso.punto}</p>}</div>}<Prossima /></>}
      {tries.length > 0 && fase === 'leggi' && <><h2>Tentativi precedenti</h2>{[...tries].reverse().map(t => <details key={t.id} className="card"><summary>{itDate(t.date)}, {t.score ?? '?'}/10</summary>{t.feedback && <Md src={t.feedback} />}<p className="pre">{t.text}</p></details>)}</>}
    </div>
  );
}

// Simulazione completa: si estrae la busta davanti alla commissione.
const PASSI = ['Caso', 'Domanda', 'Inglese', 'Informatica', 'Voto'];
export function OraleProva() {
  const content = useContent(), s = useStore(); const [scelta, setScelta] = useState(null), [aperta, setAperta] = useState(false), [passo, setPasso] = useState(0), [risp, setRisp] = useState({}), [mostra, setMostra] = useState({}), [v, setV] = useState({ col: 57, ing: 8, tic: 4 }), [salvato, setSalvato] = useState(false), [voceOn, setVoceOn] = useState(true);
  const buste = useMemo(() => {
    const fatti = new Set((s.oraleSim || []).flatMap(x => x.ids || [])); const f = a => shuffle(a).sort((x, y) => fatti.has(x.id) - fatti.has(y.id));
    const casi = f(tuttiICasi(content)), dom = f(content.prove.tracce), en = shuffle(content.inglese.testi), tic = f(content.prove.tic);
    return [0, 1, 2].map(i => ({ caso: casi[i], dom: dom.find((d, k) => k >= i * 7 && d.area !== casi[i].area) || dom[i], en: en[i], par: 1 + (i % 2), tic: tic[i] }));
  }, []);
  const b = scelta != null ? buste[scelta] : null;
  useEffect(() => stop, []);
  const apri = i => { setScelta(i); setTimeout(() => setAperta(true), 1100); };
  const testo = b && [/\?\s*$/.test(b.caso.scenario) ? b.caso.scenario : `${b.caso.scenario} Come agisce il dirigente scolastico?`, b.dom.traccia.replace(/^Il candidato (illustri|descriva|analizzi)/, (_, x) => ({ illustri: 'Ci illustri', descriva: 'Ci descriva', analizzi: 'Analizzi' }[x])), null, b.tic.q][passo];
  useEffect(() => { if (aperta && testo && voceOn && passo < 4) parla(testo); return stop; }, [aperta, passo]);
  if (!aperta) return (
    <div className="aula">
      <a className="back" href="#/orale">Esci</a>
      <h1>{scelta == null ? 'Buongiorno, professor Bertelli. Scelga una busta.' : 'Vediamo che cosa le è capitato.'}</h1>
      <div className="buste">{buste.map((_, i) => <button key={i} disabled={scelta != null} className={scelta === i ? 'scelta' : scelta != null ? 'via' : ''} onClick={() => apri(i)} aria-label={`Busta ${i + 1}`}><svg viewBox="0 0 120 84"><rect x="6" y="14" width="108" height="64" rx="5" className="b-foglio-r" /><rect x="16" y="20" width="88" height="50" rx="2" className="b-foglio" /><path d="M6 17L60 53L114 17V73a5 5 0 0 1-5 5H11a5 5 0 0 1-5-5z" className="b-corpo" /><path d="M6 19a5 5 0 0 1 5-5h98a5 5 0 0 1 5 5L60 54z" className="b-lembo" /></svg><span>{i + 1}</span></button>)}</div>
      <p className="small muted">Quattro parti: caso, domanda, inglese, informatica. Circa 30 minuti. {puoParlare() && <label className="inline"><input type="checkbox" checked={voceOn} onChange={e => setVoceOn(e.target.checked)} /> La commissione legge le domande ad alta voce</label>}</p>
    </div>);
  const avanti = () => { stop(); setPasso(passo + 1); window.scrollTo(0, 0); };
  const tot = v.col + v.ing + v.tic;
  const salva = () => { update(x => { x.oraleSim = [...(x.oraleSim || []), { id: Date.now().toString(36), date: today(), tot, ...v, ids: [b.caso.id, b.dom.id, b.tic.id] }]; }); logDay(d => { d.prova = (d.prova || 0) + 1; }); setSalvato(true); };
  return (
    <div className="aula aperta">
      <ol className="passi">{PASSI.map((p, i) => <li key={p} className={i === passo ? 'on' : i < passo ? 'ok' : ''}>{p}</li>)}</ol>
      {passo < 4 && passo !== 2 && <div className="card traccia"><p>{testo}</p></div>}
      {passo === 0 && <p className="small muted">Prenditi un paio di minuti, poi 6-8 minuti di risposta con i cinque passi.</p>}
      {passo === 2 && <><p className="lead">Leggi ad alta voce, traduci a voce, poi rispondi in inglese.</p><article className="entext"><p lang="en">{b.en.text.split('\n\n')[b.par]}</p></article>{puoParlare() && <button className="btn quieto" onClick={() => parla(b.en.text.split('\n\n')[b.par], { lang: 'en-GB', rate: 0.92 })}><Icona n="cuffie" size={18} /> Ascolta la pronuncia dopo aver letto</button>}<ul className="conv">{b.en.conv.map(c => <li key={c} lang="en">{c}</li>)}</ul></>}
      {passo < 4 && <><Voce key={passo} text={risp[passo] || ''} setText={t => setRisp(r => ({ ...r, [passo]: t }))} secondi={passo === 0 ? 480 : 300} />
        {passo === 3 && <details className="card" open={mostra[3]} onToggle={e => setMostra({ ...mostra, 3: e.target.open })}><summary>Risposta attesa</summary><p>{b.tic.a}</p></details>}
        {(passo === 0 || passo === 1) && <details className="card"><summary>Dopo aver risposto: che cosa si aspettava la commissione</summary>{passo === 0 && b.caso.soluzione ? <Md src={b.caso.soluzione} /> : <ul className="small">{(content.prove.schemi[(passo === 0 ? b.caso : b.dom).lesson] || []).map((x, i) => <li key={i}>{x}</li>)}</ul>}</details>}
        <button className="btn primary big" onClick={avanti}>{passo === 3 ? 'Vai al voto' : `Prosegui: ${PASSI[passo + 1].toLowerCase()}`}</button></>}
      {passo === 4 && <>{salvato && tot >= 70 && <Confetti />}<div className="esito"><p className="big-n">{tot}<small>/100</small></p><h1>{tot >= 70 ? 'Prova superata' : mancano(70 - tot)}</h1><p>Assegnati i punti con onestà: una risposta corretta ma incerta vale circa due terzi del massimo.</p></div>
        <div className="card griglia">{[['col', 'Caso e domanda', 82], ['ing', 'Inglese', 12], ['tic', 'Informatica', 6]].map(([k, t, m]) => <label key={k} className="slid"><span><b>{t}</b><em>{v[k]}/{m}</em></span><input type="range" min="0" max={m} value={v[k]} disabled={salvato} onChange={e => setV({ ...v, [k]: +e.target.value })} /></label>)}</div>
        {!salvato ? <button className="btn primary big" onClick={salva}>Salva il risultato</button> : <Prossima />}</>}
    </div>);
}
