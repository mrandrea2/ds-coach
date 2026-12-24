import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useContent } from '../App.jsx';
import { useStore, update, logDay, getState } from '../lib/store.js';
import { shuffle } from '../lib/util.js';
import Prossima from '../components/Prossima.jsx';

const DUR = 60;
// Ogni gioco usa le stesse carte: priorità a sbagliate e mai viste.
function mazzo(p, g, lampo) {
  const uno = k => p[k].items.map(x => ({ ...x, g: k }));
  const all = g === 'misto' ? [...uno('chi'), ...uno('numeri'), ...uno('norme'), ...uno('autori')] : uno(g);
  const peso = x => { const r = lampo[x.id]; if (!r) return 1.2 + Math.random(); return (r.ko || 0) * 1.2 - (r.ok || 0) * 0.5 + (r.last === 0 ? 2.5 : 0) + Math.random(); };
  return all.map(x => [peso(x), x]).sort((a, b) => b[0] - a[0]).slice(0, 80).map(x => x[1]);
}
const VICINI = { 'Dirigente scolastico': ['Consiglio di istituto', 'Collegio dei docenti', 'DSGA'], 'Collegio dei docenti': ['Consiglio di istituto', 'Dirigente scolastico', 'Consiglio di classe'], 'Consiglio di istituto': ['Collegio dei docenti', 'Giunta esecutiva', 'Dirigente scolastico'], 'Giunta esecutiva': ['Consiglio di istituto', 'DSGA', 'Revisori dei conti'], DSGA: ['Dirigente scolastico', 'Giunta esecutiva', 'Revisori dei conti'], 'Consiglio di classe': ['Collegio dei docenti', 'Dirigente scolastico', 'Consiglio di istituto'], 'Comitato di valutazione': ['Collegio dei docenti', 'Dirigente scolastico', 'Ufficio scolastico regionale'], GLO: ['Consiglio di classe', 'Collegio dei docenti', 'Dirigente scolastico'], 'Revisori dei conti': ['Giunta esecutiva', 'DSGA', 'Consiglio di istituto'], 'Ufficio scolastico regionale': ['Dirigente scolastico', 'Regione', 'Consiglio di istituto'], Regione: ['Ente locale', 'Ufficio scolastico regionale', 'Consiglio di istituto'], 'Ente locale': ['Regione', 'Ufficio scolastico regionale', 'Dirigente scolastico'] };
function carta(p, x) {
  let q = x.t, a = x.a, d;
  if (x.g === 'chi') { d = VICINI[x.a]; }
  else if (x.g === 'numeri') d = x.d;
  else {
    const inv = x.g === 'norme' && Math.random() < 0.5; if (inv) { q = x.a; a = x.t; }
    d = shuffle(p[x.g].items.filter(y => y.id !== x.id)).slice(0, 3).map(y => (inv ? y.t : y.a));
  }
  return { ...x, q, a, o: shuffle([a, ...d]) };
}
const DOM = { chi: 'Chi lo fa?', numeri: 'Quanto?', norme: 'Abbina', autori: 'Di chi è?' };

function Gioco({ g, onEsci }) {
  const p = useContent().palestra;
  const [giro, setGiro] = useState(0);
  const coda = useMemo(() => mazzo(p, g, getState().lampo?.items || {}).map(x => carta(p, x)), [giro]);
  const [i, setI] = useState(0), [ok, setOk] = useState(0), [serie, setSerie] = useState(0), [sel, setSel] = useState(null), [err, setErr] = useState([]);
  const [left, setLeft] = useState(DUR), [via, setVia] = useState(3);
  const fine = left <= 0 || i >= coda.length; const rec = getState().lampo?.best?.[g] || 0; const prima = useRef(rec), t0 = useRef(0);
  useEffect(() => { if (via <= 0) return; const t = setTimeout(() => setVia(via - 1), 600); return () => clearTimeout(t); }, [via]);
  useEffect(() => { if (via > 0 || fine) return; if (!t0.current) t0.current = Date.now(); const t = setInterval(() => setLeft(Math.max(0, DUR - (Date.now() - t0.current) / 1000)), 100); return () => clearInterval(t); }, [via, fine]);
  useEffect(() => { if (!fine || via > 0) return; update(s => { s.lampo = s.lampo || { items: {}, best: {} }; s.lampo.best[g] = Math.max(s.lampo.best[g] || 0, ok); }); logDay(d => { d.lampo = (d.lampo || 0) + 1; d.sec += DUR; }); }, [fine]);
  const c = coda[i];
  const scegli = useCallback(o => {
    if (sel != null || fine || via > 0) return; const good = o === c.a; setSel(o);
    update(s => { s.lampo = s.lampo || { items: {}, best: {} }; const r = s.lampo.items[c.id] || { ok: 0, ko: 0 }; s.lampo.items[c.id] = { ok: r.ok + (good ? 1 : 0), ko: r.ko + (good ? 0 : 1), last: good ? 1 : 0 }; });
    if (good) { setOk(v => v + 1); setSerie(v => v + 1); } else { setSerie(0); setErr(e => [...e, c]); navigator.vibrate?.(40); }
    setTimeout(() => { setSel(null); setI(v => v + 1); }, good ? 260 : 1300);
  }, [sel, fine, via, c]);
  useEffect(() => { const f = e => { const n = '1234'.indexOf(e.key); if (n >= 0 && c) scegli(c.o[n]); }; window.addEventListener('keydown', f); return () => window.removeEventListener('keydown', f); }, [scegli, c]);

  if (via > 0) return <div className="lampo conto" aria-live="assertive"><span key={via}>{via}</span></div>;
  if (fine) return (
    <div className="lampo-fine">
      <p className="big-n">{ok}</p>
      <h1>{ok > prima.current ? 'Nuovo record' : ok >= 15 ? 'Ottimo ritmo' : 'Riscaldamento fatto'}</h1>
      <p className="muted">{ok > prima.current ? (prima.current ? `Il precedente era ${prima.current}.` : 'È il tuo primo punteggio.') : `Il tuo record è ${Math.max(prima.current, ok)}.`} {err.length ? `${err.length} ${err.length === 1 ? 'errore: torna' : 'errori: tornano'} per primi al prossimo giro.` : 'Nessun errore.'}</p>
      {err.length > 0 && <ul className="err-l">{err.map((e, k) => <li key={k}><span>{e.q}</span><b>{e.a}</b>{e.n && <small>{e.n}</small>}</li>)}</ul>}
      <button className="btn" onClick={() => { prima.current = Math.max(prima.current, ok); t0.current = 0; setGiro(giro + 1); setI(0); setOk(0); setSerie(0); setErr([]); setLeft(DUR); setVia(3); }}>Un altro minuto</button>
      <Prossima />
    </div>
  );
  return (
    <div className="lampo">
      <div className="lampo-h"><button className="btn quieto" onClick={onEsci}>Esci</button><b className="punti-n">{ok}</b><span className={'serie' + (serie >= 5 ? ' calda' : '')}>{serie >= 3 ? `${serie} di fila` : ''}</span></div>
      <div className="miccia"><i style={{ transform: `scaleX(${left / DUR})` }} className={left < 10 ? 'poco' : ''} /></div>
      <div className="lampo-q" key={c.id + i}><span>{DOM[c.g]}</span><p>{c.q}</p></div>
      <div className={'lampo-o ' + (c.o.some(x => x.length > 34) ? 'lunghe' : '')}>
        {c.o.map((o, k) => <button key={o} className={sel != null ? (o === c.a ? 'si' : o === sel ? 'no' : 'spenta') : ''} onClick={() => scegli(o)}><small>{k + 1}</small>{o}</button>)}
      </div>
      {sel != null && sel !== c.a && c.n && <p className="fonte">{c.n}</p>}
    </div>
  );
}

export default function Palestra({ g }) {
  const p = useContent().palestra, s = useStore();
  if (!p) return <p>Contenuti non disponibili: aggiorna l'app.</p>;
  if (g) return <Gioco key={g} g={g} onEsci={() => { window.location.hash = '#/palestra'; }} />;
  const st = k => { const it = p[k].items; return it.filter(x => { const r = s.lampo?.items?.[x.id]; return r && r.last === 1 && r.ok >= 2; }).length; };
  return (
    <div>
      <h1>Riscaldamento lampo</h1>
      <p className="lead">Sessanta secondi, quattro risposte, nessun ragionamento lungo. Allena il riconoscimento immediato di organi, numeri e fonti: nella preselettiva del 2024 circa 20 quesiti su 50 chiedevano proprio questo.</p>
      <a className="btn primary big" href="#/palestra/misto">Un minuto misto{s.lampo?.best?.misto ? `, record ${s.lampo.best.misto}` : ''}</a>
      <div className="righe">
        {Object.entries(p).map(([k, v]) => <a key={k} href={`#/palestra/${k}`}><b>{v.nome}</b><span>{v.desc}</span><em>{st(k)}/{v.items.length} sicuri{s.lampo?.best?.[k] ? `, record ${s.lampo.best[k]}` : ''}</em></a>)}
      </div>
    </div>
  );
}
