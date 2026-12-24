import React, { useMemo, useState } from 'react';
import { useContent } from '../App.jsx';
import { useStore, update, logDay } from '../lib/store.js';
import { shuffle, today, itDate } from '../lib/util.js';
import { Timer } from '../components.jsx';
import { Icona } from '../components/Icone.jsx';
import { parla, stop, puoParlare } from '../lib/voce.js';
import Prossima from '../components/Prossima.jsx';

export function DomandeInglese({ t, risp, setRisp, corretto }) {
  const ord = useMemo(() => t.qs.map(q => shuffle(q.o.map((_, i) => i))), [t.id]);
  return t.qs.map((q, i) => (
    <fieldset key={i} className="enq"><legend>{i + 1}. {q.q}</legend>
      {ord[i].map(k => <label key={k} className={(risp[i] === k ? 'on ' : '') + (corretto ? (k === q.c ? 'si' : risp[i] === k ? 'no' : '') : '')}><input type="radio" name={t.id + i} checked={risp[i] === k} disabled={corretto} onChange={() => setRisp({ ...risp, [i]: k })} />{q.o[k]}</label>)}
      {corretto && <p className="small">{q.e}</p>}
    </fieldset>
  ));
}
export const Testo = ({ t }) => <article className="entext"><h2>{t.title}</h2>{t.text.split('\n\n').map((p, i) => <p key={i} lang="en">{p}</p>)}</article>;

function Prova({ t }) {
  const [risp, setRisp] = useState({}), [fatto, setFatto] = useState(null), [t0] = useState(Date.now());
  const consegna = () => { if (fatto) return; const ok = t.qs.filter((q, i) => risp[i] === q.c).length; setFatto({ ok }); const sec = Math.round((Date.now() - t0) / 1000); update(s => { s.inglese = [...(s.inglese || []), { id: Date.now().toString(36), testo: t.id, ok, n: t.qs.length, sec, date: today() }]; }); logDay(d => { d.prova = (d.prova || 0) + 1; d.sec += sec; }); };
  return (
    <div>
      <div className="simhead"><a className="back" href="#/inglese">Esci</a>{!fatto && <Timer seconds={12 * 60} running onEnd={consegna} />}</div>
      {fatto && <div className="esito"><p className="big-n">{fatto.ok * 2}<small>/10</small></p><p>{fatto.ok >= 4 ? 'Così l\'inglese ti porta punti sicuri.' : 'Rileggi le spiegazioni: di solito l\'errore sta in una parola del testo.'}</p></div>}
      <div className="enlay"><Testo t={t} /><div><DomandeInglese t={t} risp={risp} setRisp={setRisp} corretto={!!fatto} />
        {!fatto ? <button className="btn primary big" disabled={Object.keys(risp).length < t.qs.length} onClick={consegna}>Consegna</button> : <Prossima />}</div></div>
    </div>
  );
}

function Glossario() {
  const g = useContent().inglese.glossario; const [ap, setAp] = useState({});
  return <div className="gloss">{g.map((x, i) => <button key={i} className={ap[i] ? 'on' : ''} onClick={() => { setAp({ ...ap, [i]: !ap[i] }); if (!ap[i] && puoParlare()) parla(x.en, { lang: 'en-GB', rate: 0.9 }); }}><b lang="en">{x.en}</b><span>{ap[i] ? x.it : 'Tocca per il significato'}</span></button>)}</div>;
}

export default function Inglese({ id }) {
  const c = useContent().inglese, s = useStore();
  React.useEffect(() => stop, []);
  if (!c) return <p>Contenuti non disponibili: aggiorna l'app.</p>;
  const t = c.testi.find(x => x.id === id); if (t) return <Prova key={id} t={t} />;
  const fatti = k => (s.inglese || []).filter(x => x.testo === k);
  return (
    <div>
      <h1>Inglese</h1>
      <p className="lead">Allo scritto trovi due testi B2 con cinque domande ciascuno: 20 punti su 100, i più rapidi da conquistare. Gli argomenti sono sempre due, ambienti di apprendimento e sistemi educativi europei.</p>
      <div className="righe">
        {c.testi.map(x => { const f = fatti(x.id), u = f[f.length - 1]; return <a key={x.id} href={`#/inglese/${x.id}`}><b lang="en">{x.title}</b><span>{x.area === 'D' ? 'Ambienti di apprendimento' : 'Sistemi educativi europei'}</span><em>{u ? `${u.ok * 2}/10, ${itDate(u.date)}` : 'da fare'}</em></a>; })}
      </div>
      <h2>Lessico della scuola</h2>
      <p className="small muted">Prova a tradurre a voce prima di toccare. {puoParlare() && <>Sentirai anche la pronuncia. <Icona n="cuffie" size={16} /></>}</p>
      <Glossario />
    </div>
  );
}
