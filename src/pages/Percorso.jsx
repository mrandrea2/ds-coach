import React from 'react';
import { useContent } from '../App.jsx';
import { useStore } from '../lib/store.js';
import { Bar } from '../components.jsx';
import { itDate, pct, today } from '../lib/util.js';

const KIND = { mappa: 'Mappa', teoria: 'Teoria', dossier: 'Dossier', approfondimento: 'Approfondimento', checklist: 'Checklist', metodo: 'Metodo' };

export default function Percorso({ mod }) {
  const content = useContent();
  const s = useStore();
  if (mod) {
    const m = content.modules.find(x => x.id === mod);
    const ls = content.lessons.filter(l => l.mod === mod);
    const read = ls.filter(l => s.lessons[l.id]?.readAt).length;
    return (
      <div>
        <a href="#/percorso" className="back">Tutti i moduli</a>
        <h1 style={{ color: m.color }}>{m.title}</h1>
        <p className="muted">{m.desc}</p>
        <Bar v={pct(read, ls.length)} color={m.color} />
        <p className="small muted">{read} lezioni studiate su {ls.length}</p>
        <div className="row">
          {content.mappe?.[mod] && <a className="btn primary" href={`#/mappa/${mod}`}>Mappa visiva animata</a>}
          {content.mappe?.[mod] && read / ls.length >= 0.8 && <a className="btn" href={`#/mappa/${mod}?sintesi`}>Prova di sintesi</a>}
          {m.areas.map(a => <a key={a} className="btn" href={`#/quiz/${a}`}>Quiz: {content.areas[a]}</a>)}
          {mod === 'M8' && <a className="btn" href="#/scritto">Esercitati sullo scritto</a>}
          {mod === 'M9' && <a className="btn" href="#/orale">Esercitati sui casi</a>}
        </div>
        <ol className="lessons">
          {ls.map(l => {
            const st = s.lessons[l.id];
            const due = st?.next && st.next <= today();
            return (
              <li key={l.id}>
                <a href={`#/lezione/${l.id}`} className={'lrow' + (st?.readAt ? ' done' : '')}>
                  <span className="kind">{KIND[l.kind] || l.kind}</span>
                  <span className="lt">{l.title}</span>
                  <span className="ls small">
                    {st?.readAt ? (due ? <b className="due">da richiamare</b> : <>✓ ripasso {itDate(st.next)}</>) : `${Math.max(3, Math.round((content.ext?.[l.id] || l.words) / 180))} min`}
                    {content.ext?.[l.id] ? ' · completa' : ''}{s.deep[l.id] ? ' · approfondita' : ''}
                  </span>
                </a>
              </li>
            );
          })}
        </ol>
      </div>
    );
  }
  const fatte = content.lessons.filter(l => s.lessons[l.id]?.readAt).length;
  return (
    <div>
      <h1>Studia</h1>
      <p className="lead">Nove aree del programma (art. 7 del D.M. 194/2022) più metodo, scritto e orale. Ogni modulo si apre con una mappa: guardala per orientarti, non per impararla.</p>
      <div className="righe moduli">
        {content.modules.map(m => {
          const ls = content.lessons.filter(l => l.mod === m.id), r = ls.filter(l => s.lessons[l.id]?.readAt).length;
          return <a key={m.id} href={`#/percorso/${m.id}`}><b>{m.title}</b><span>{m.desc}</span><span className="mbar"><i style={{ width: pct(r, ls.length) + '%', background: m.color }} /></span><em>{r === ls.length ? 'completo' : `${r} di ${ls.length}`}</em></a>;
        })}
      </div>
      <p className="small muted">{fatte} lezioni su {content.lessons.length}.</p>
    </div>
  );
}
