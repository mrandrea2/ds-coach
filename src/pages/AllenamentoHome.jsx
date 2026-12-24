import React from 'react';
import { useContent } from '../App.jsx';
import { useStore } from '../lib/store.js';
import { reviewQueue, areaStats, allItems, itemReady } from '../lib/planner.js';
import { stimaPreselettiva } from '../lib/stima.js';
import { pct } from '../lib/util.js';
import { Icona } from '../components/Icone.jsx';

export default function Allenamento() {
  const content = useContent(), s = useStore();
  const { due, news } = reviewQueue(content, s), st = areaStats(content, s), sti = stimaPreselettiva(content, s);
  const errs = allItems(content, s).filter(it => { const r = s.items[it.id]; return r && itemReady(it, s) && (r.h[r.h.length - 1] === 0 || r.lapses >= 2); }).length;
  const carte = allItems(content, s).filter(c => c.type === 'card' && itemReady(c, s)).length;
  const R = ({ h, t, p, e }) => <a href={h}><b>{t}</b><span>{p}</span><em>{e}</em></a>;
  const aree = Object.entries(content.areas).map(([a, n]) => ({ a, n, ...sti.aree[a], st: st[a] })).sort((x, y) => y.persi - x.persi);
  return (
    <div>
      <h1>Allenati</h1>
      <h2>Ogni giorno</h2>
      <div className="righe">
        <R h="#/ripasso" t="Ripasso misto" p="Torna ciò che stai per dimenticare" e={`${due.length} da consolidare, ${news.length} nuovi`} />
        <R h="#/palestra" t="Riscaldamento lampo" p="Un minuto: organi, numeri, norme, autori" e={s.lampo?.best?.misto ? `record ${s.lampo.best.misto}` : 'da provare'} />
        <R h="#/cuffia" t="Ripasso in cuffia" p="Per la macchina, la corsa, la palestra" e="senza schermo" />
        <R h="#/errori" t="I miei errori" p="Solo i quesiti che sbagli" e={errs ? `${errs} da riparare` : 'nessuno'} />
        <R h="#/flashcard" t="Flashcard" p="Domanda e risposta secca" e={`${carte} carte`} />
      </div>
      <h2>Le prove vere</h2>
      <div className="righe">
        <R h="#/sim" t="Preselettiva" p="50 quesiti, 75 minuti, ripartizione del bando" e={s.sims.length ? `${s.sims.length} fatte` : 'da fare'} />
        <R h="#/scritto" t="Prova scritta" p="Un quesito da 30 minuti o la prova intera da 180" e={`${s.scritto.length} svolti`} />
        <R h="#/inglese" t="Inglese" p="Testi B2 con domande e lessico" e={`${(s.inglese || []).length} fatti`} />
        <R h="#/orale" t="Prova orale" p="Un caso o la simulazione con la busta" e={`${s.orale.length + (s.oraleSim || []).length} fatti`} />
      </div>
      <h2>Quiz per area, da dove si recupera di più</h2>
      <div className="righe aree">
        {aree.map(x => <a key={x.a} href={`#/quiz/${x.a}`}><b>{x.n}</b><span className="barra"><i style={{ width: x.p * 100 + '%' }} /></span><em>{x.st.n ? `${pct(x.st.ok, x.st.n)}% giuste su ${x.st.seen} visti` : 'mai provata'}</em></a>)}
      </div>
      <p className="small muted">Ripasso, flashcard e quiz per area usano solo le lezioni che hai già studiato; le simulazioni usano tutti i {content.quiz.length} quesiti. <a href="#/coach"><Icona n="coach" size={16} /> Chiedi al coach</a></p>
    </div>
  );
}
