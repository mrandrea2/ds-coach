import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useContent } from '../App.jsx';
import { useStore, logDay, update } from '../lib/store.js';
import { allItems, itemReady } from '../lib/planner.js';
import { schedule, isDue } from '../lib/srs.js';
import { shuffle } from '../lib/util.js';
import { Icona } from '../components/Icone.jsx';
import { parla, stop, pausa, puoParlare, schermoAcceso } from '../lib/voce.js';

const FONTI = [['misto', 'Ripasso misto'], ['lampo', 'Numeri e organi'], ['schemi', 'Schemi delle lezioni studiate']];
export default function Cuffia() {
  const content = useContent(), s = useStore();
  const [fonte, setFonte] = useState('misto'), [att, setAtt] = useState(6), [vel, setVel] = useState(s.settings.velocita || 1), [i, setI] = useState(0), [on, setOn] = useState(false), [fase, setFase] = useState(''), [detto, setDetto] = useState({});
  const giro = useRef(0);
  const lista = useMemo(() => {
    if (fonte === 'schemi') return shuffle(Object.entries(content.prove?.schemi || {}).filter(([id]) => s.lessons[id]?.readAt)).flatMap(([id, r]) => { const t = content.lessons.find(l => l.id === id)?.title; return [{ id: 'sc' + id, q: `Lezione: ${t}. Che cosa ricordi?`, a: r.slice(0, 6).join('. ') }]; });
    const p = content.palestra; const lampo = p ? [...p.numeri.items.map(x => ({ id: x.id, q: x.t, a: x.a })), ...p.chi.items.map(x => ({ id: x.id, q: `Chi ${x.t}?`, a: x.a }))] : [];
    if (fonte === 'lampo') return shuffle(lampo).slice(0, 40);
    const it = allItems(content, s).filter(x => itemReady(x, s) && !/seguenti|affermazione|NON/.test(x.q || ''));
    const due = it.filter(x => isDue(s.items[x.id])), altri = it.filter(x => !isDue(s.items[x.id]) && s.items[x.id]);
    const m = [...shuffle(due), ...shuffle(altri)].slice(0, 40).map(x => ({ id: x.id, vero: true, q: x.type === 'quiz' ? x.q : x.f, a: x.type === 'quiz' ? x.o[x.c] : x.b }));
    return m.length >= 8 ? m : [...m, ...shuffle(lampo).slice(0, 30)];
  }, [fonte]);
  const c = lista[i];
  const ferma = () => { giro.current++; stop(); setOn(false); setFase(''); schermoAcceso(false); };
  useEffect(() => () => { giro.current++; stop(); schermoAcceso(false); }, []);
  useEffect(() => { ferma(); setI(0); }, [fonte]);
  const vai = async da => {
    const g = ++giro.current; setOn(true); schermoAcceso(true); const t0 = Date.now(); let k = da;
    for (; k < lista.length && g === giro.current; k++) {
      setI(k); setFase('domanda'); await parla(lista[k].q, { rate: vel }); if (g !== giro.current) break;
      setFase('pensa'); await pausa(att * 1000); if (g !== giro.current) break;
      setFase('risposta'); await parla(lista[k].a, { rate: vel }); if (g !== giro.current) break; await pausa(1200);
    }
    const sec = Math.round((Date.now() - t0) / 1000); if (sec > 20) logDay(d => { d.sec += sec; d.cuffia = (d.cuffia || 0) + sec; });
    if (g === giro.current) { setOn(false); setFase('fine'); schermoAcceso(false); }
  };
  const segna = good => { if (c.vero && detto[c.id] == null) { update(x => { x.items[c.id] = schedule(x.items[c.id], good ? 4 : 1); }); logDay(d => { d.ans++; if (good) d.ok++; d.ripasso = (d.ripasso || 0) + 1; }); } setDetto({ ...detto, [c.id]: good }); vai(i + 1); };
  if (!puoParlare()) return <p>Questo browser non sa leggere ad alta voce. Prova con Chrome, Edge o Safari.</p>;
  return (
    <div className="cuffia">
      <h1>Ripasso in cuffia</h1>
      <p className="lead">Domanda, pausa per rispondere a voce, risposta. Avvia e metti via il telefono, ma lascia lo schermo acceso: se si blocca, la voce si ferma.</p>
      <div className="seg">{FONTI.map(([k, t]) => <button key={k} className={fonte === k ? 'on' : ''} onClick={() => setFonte(k)}>{t}</button>)}</div>
      {!lista.length ? <p className="muted">Qui trovi gli schemi delle lezioni che hai studiato. Leggi la prima lezione e torna.</p> : <>
        <div className={'radio ' + fase}>
          <div className="onda" aria-hidden="true">{Array.from({ length: 21 }, (_, k) => <i key={k} style={{ animationDelay: (k % 7) * -0.13 + 's' }} />)}</div>
          <span className="small">{i + 1} di {lista.length}{fase === 'pensa' ? ', tocca a te' : ''}</span>
          <p className="rq">{c.q}</p>
          <p className="ra" style={{ visibility: fase === 'risposta' || fase === 'fine' ? 'visible' : 'hidden' }}>{c.a}</p>
          <div className="rc"><button aria-label={on ? 'Pausa' : 'Avvia'} className="gira" onClick={() => (on ? ferma() : vai(i >= lista.length - 1 && fase === 'fine' ? 0 : i))}><Icona n={on ? 'pausa' : 'play'} size={34} /></button><button aria-label="Successiva" onClick={() => vai(Math.min(lista.length - 1, i + 1))}><Icona n="avanti" size={24} /></button></div>
        </div>
        {c.vero && <div className="row due"><button className="btn" onClick={() => segna(false)}>Non la sapevo</button><button className="btn" onClick={() => segna(true)}>La sapevo</button></div>}
        <div className="row small"><label>Pausa <select value={att} onChange={e => setAtt(+e.target.value)}>{[3, 6, 10, 15].map(x => <option key={x} value={x}>{x} secondi</option>)}</select></label><label>Velocità <select value={vel} onChange={e => { setVel(+e.target.value); update(x => { x.settings.velocita = +e.target.value; }); }}>{[0.85, 1, 1.15, 1.3].map(x => <option key={x} value={x}>{x}×</option>)}</select></label></div>
        <p className="small muted">Alla guida ascolta soltanto: niente tocchi sullo schermo.</p></>}
    </div>
  );
}
