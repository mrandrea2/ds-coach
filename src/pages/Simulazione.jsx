import React, { useEffect, useState } from 'react';
import { useContent } from '../App.jsx';
import { useStore, update, logDay } from '../lib/store.js';
import { schedule } from '../lib/srs.js';
import { shuffle, today, itDate, pct, mancano } from '../lib/util.js';
import { PESI, SOGLIE, soglia } from '../lib/stima.js';
import { Timer, Bar, Confetti } from '../components.jsx';
import { Icona } from '../components/Icone.jsx';
import Prossima from '../components/Prossima.jsx';

const K = 'dscoach.sim';
const leggi = () => { try { const r = JSON.parse(localStorage.getItem(K)); return r && r.fine > Date.now() ? r : null; } catch { return null; } };

export default function Simulazione() {
  const content = useContent(), s = useStore();
  const [run, setRun] = useState(null), [i, setI] = useState(0), [fine, setFine] = useState(null), [sospesa, setSospesa] = useState(leggi), [conf, setConf] = useState(false);
  const Q = id => content.quiz.find(q => q.id === id) || s.genQuiz.find(q => q.id === id);
  const so = soglia(s);
  useEffect(() => { if (run) localStorage.setItem(K, JSON.stringify(run)); }, [run]);

  const start = mezza => {
    const usati = new Set(s.sims.slice(-4).flatMap(x => x.ids || []));
    const ids = [];
    for (const a of Object.keys(PESI)) {
      const pool = shuffle(content.quiz.filter(q => String(q.area) === a)).sort((x, y) => usati.has(x.id) - usati.has(y.id));
      ids.push(...pool.slice(0, mezza ? Math.round(PESI[a] / 2) : PESI[a]).map(q => q.id));
    }
    const min = mezza ? 38 : 75;
    setRun({ ids: shuffle(ids), ord: Object.fromEntries(ids.map(id => [id, shuffle([0, 1, 2, 3].slice(0, Q(id).o.length))])), risp: {}, dub: {}, t0: Date.now(), fine: Date.now() + min * 60000 }); setI(0); setFine(null); window.scrollTo(0, 0);
  };
  const consegna = () => {
    const r = run; if (!r || fine) return; const byArea = {}; let ok = 0;
    r.ids.forEach(id => { const q = Q(id); const g = r.risp[id] === q.c; if (g) ok++; const b = byArea[q.area] = byArea[q.area] || { n: 0, ok: 0 }; b.n++; if (g) b.ok++; });
    const sec = Math.round((Math.min(Date.now(), r.fine) - r.t0) / 1000), dubOk = r.ids.filter(id => r.dub[id] && r.risp[id] === Q(id).c).length, nd = Object.values(r.dub).filter(Boolean).length;
    update(x => {
      r.ids.forEach(id => { if (id in r.risp) x.items[id] = schedule(x.items[id], r.risp[id] === Q(id).c ? (r.dub[id] ? 3 : 4) : 1); });
      x.sims.push({ id: Date.now().toString(36), date: today(), n: r.ids.length, ok, sec, byArea, ids: r.ids });
    });
    logDay(d => { d.sec += sec; d.ans += Object.keys(r.risp).length; d.ok += ok; d.prova = (d.prova || 0) + 1; });
    localStorage.removeItem(K); setFine({ ok, n: r.ids.length, byArea, sec, dubOk, nd }); window.scrollTo(0, 0);
  };

  if (!run) return (
    <div>
      <h1>Simulazione della preselettiva</h1>
      <p className="lead">50 quesiti in 75 minuti, ripartiti come nel bando 2023: sei per ciascuna delle prime otto aree, due sui sistemi europei. Un punto per ogni risposta giusta, zero per gli errori: quindi si risponde sempre, anche nel dubbio.</p>
      {sospesa && <div className="striscia fissa"><b>Hai una simulazione aperta</b><span>{Object.keys(sospesa.risp).length} risposte date, il tempo sta ancora scorrendo.</span><div className="row"><button className="btn primary" onClick={() => { setRun(sospesa); setSospesa(null); }}>Riprendi</button><button className="btn quieto" onClick={() => { localStorage.removeItem(K); setSospesa(null); }}>Annullala</button></div></div>}
      <div className="row"><button className="btn primary big" onClick={() => start(false)}>Inizia: 50 quesiti, 75 minuti</button><button className="btn" onClick={() => start(true)}>Mezza prova: 25 quesiti, 38 minuti</button></div>
      <p className="small muted">Ultimo ammesso allo scritto nel 2024 in <select value={s.settings.regione} onChange={e => update(x => { x.settings.regione = e.target.value; })}>{Object.keys(SOGLIE).sort().map(r => <option key={r}>{r}</option>)}</select>: <b>{so}/50</b>. La soglia dipende da quanti candidati e posti ci sono: punta a 40.</p>
      {s.sims.length > 0 && <><h2>Le tue simulazioni</h2>
        <div className="storia">{s.sims.slice(-12).map((x, k) => { const v = Math.round((x.ok / x.n) * 50); return <div key={k} title={itDate(x.date)}><b>{v}</b><i style={{ height: v * 2.2 + 'px' }} className={v >= so ? 'sopra' : ''} /><span>{x.date.slice(8)}/{x.date.slice(5, 7)}</span></div>; })}<hr style={{ bottom: so * 2.2 + 24 + 'px' }} /></div>
        <p className="small muted">Punteggi riportati a 50. La linea è la soglia di {s.settings.regione}.</p></>}
    </div>
  );

  if (fine) {
    const v = Math.round((fine.ok / fine.n) * 50), sbag = run.ids.map(Q).filter(q => run.risp[q.id] !== q.c);
    const peggio = Object.entries(fine.byArea).sort((a, b) => a[1].ok / a[1].n - b[1].ok / b[1].n)[0];
    return (
      <div>
        {v >= so && <Confetti />}
        <div className="esito"><p className="big-n">{fine.ok}<small>/{fine.n}</small></p>
          <h1>{v >= so + 3 ? 'Ammesso, con margine' : v >= so ? 'Ammesso, di misura' : mancano(so - v) + ' alla soglia'}</h1>
          <p>{fine.n < 50 && `Equivale a ${v}/50. `}Nel 2024 in {s.settings.regione} l'ultimo ammesso aveva {so}. Hai impiegato {Math.max(1, Math.round(fine.sec / 60))} min{fine.nd > 0 && `; dei ${fine.nd} quesiti segnati come dubbi ne hai presi ${fine.dubOk}`}.</p></div>
        <div className="card">{Object.entries(fine.byArea).sort((a, b) => a[0] - b[0]).map(([a, x]) => <div key={a} className="arow"><span>{content.areas[a]}</span><Bar v={pct(x.ok, x.n)} /><span className="small">{x.ok}/{x.n}</span></div>)}</div>
        {peggio && peggio[1].ok < peggio[1].n && <a className="striscia" href={`#/quiz/${peggio[0]}`}><b>Da qui recuperi di più: {content.areas[peggio[0]]}</b><span>Fai un quiz mirato oppure apri il modulo.</span></a>}
        {sbag.length > 0 && <><h2>{sbag.length === 1 ? 'Rivedi l\'errore' : `Rivedi i ${sbag.length} errori`}</h2>
          {sbag.map(q => <details key={q.id} className="card small"><summary>{q.q}</summary><p>{run.risp[q.id] != null ? <>Hai risposto: {q.o[run.risp[q.id]]}</> : 'Non hai risposto'}<br /><b>Giusta: {q.o[q.c]}</b></p><p className="muted">{q.e}</p>{q.lesson && <a href={`#/lezione/${q.lesson}`}>Apri la lezione</a>}</details>)}</>}
        <Prossima />
      </div>
    );
  }

  const id = run.ids[i], q = Q(id), date = Object.keys(run.risp).length, vuote = run.ids.length - date;
  return (
    <div className="esame">
      <div className="simhead"><b>{i + 1}/{run.ids.length}</b><Timer key={run.fine} seconds={Math.round((run.fine - Date.now()) / 1000)} fine={run.fine} running onEnd={consegna} /><button className="btn" onClick={() => setConf(true)}>Consegna</button></div>
      {conf && <div className="striscia fissa"><b>{vuote ? (vuote === 1 ? 'Un quesito senza risposta' : `${vuote} quesiti senza risposta`) : 'Consegni la prova?'}</b><span>{vuote ? 'Un errore non toglie punti: conviene rispondere a tutto.' : 'Dopo la consegna vedi punteggio ed errori.'}</span><div className="row"><button className="btn primary" onClick={consegna}>Consegna</button><button className="btn quieto" onClick={() => { setConf(false); if (vuote) setI(run.ids.findIndex(x => !(x in run.risp))); }}>{vuote ? 'Torna ai vuoti' : 'Continua'}</button></div></div>}
      <div className="card quiz" key={id}><p className="qtext">{q.q}</p>
        <div className="opts">{run.ord[id].map(o => <button key={o} className={'opt' + (run.risp[id] === o ? ' picked' : '')} onClick={() => setRun({ ...run, risp: { ...run.risp, [id]: o } })}>{q.o[o]}</button>)}</div></div>
      <div className="row nav-q"><button className="btn" disabled={!i} onClick={() => setI(i - 1)}>Indietro</button><button className={'btn' + (run.dub[id] ? ' segnato' : '')} aria-pressed={!!run.dub[id]} onClick={() => setRun({ ...run, dub: { ...run.dub, [id]: !run.dub[id] } })}><Icona n="bandiera" size={18} /> Dubbio</button><button className="btn primary" onClick={() => (i + 1 < run.ids.length ? setI(i + 1) : setConf(true))}>{i + 1 < run.ids.length ? 'Avanti' : 'Fine'}</button></div>
      <div className="mappa-q">{run.ids.map((x, k) => <button key={x} aria-label={`Quesito ${k + 1}`} className={(k === i ? 'qui ' : '') + (x in run.risp ? 'ok ' : '') + (run.dub[x] ? 'dub' : '')} onClick={() => setI(k)}>{k + 1}</button>)}</div>
    </div>
  );
}
