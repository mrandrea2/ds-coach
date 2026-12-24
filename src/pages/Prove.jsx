import React from 'react';
import { useContent } from '../App.jsx';
import { useStore } from '../lib/store.js';
import { stimaPreselettiva, stimaScritto, stimaOrale, soglia } from '../lib/stima.js';
// Le tre prove del concorso, nell'ordine in cui si affrontano davvero.
export default function Prove() {
  const content = useContent(), s = useStore(); const pre = stimaPreselettiva(content, s), scr = stimaScritto(s), ora = stimaOrale(s), so = soglia(s);
  const P = ({ n, t, tu, serve, max, dove, children, href, cta }) => (
    <section className="prova-r"><div className="pr-h"><h2>{n}. {t}</h2><p className="pr-v">{tu != null ? <><b>{tu}</b><span>/{max}</span></> : <span>da misurare</span>}</p></div>
      <div className="asta"><i style={{ width: ((tu || 0) / max) * 100 + '%' }} className={tu >= serve ? 'ok' : ''} /><u style={{ left: (serve / max) * 100 + '%' }}><em>{serve}</em></u></div>
      <p>{children}</p><div className="row"><a className="btn primary" href={href}>{cta}</a>{dove}</div></section>);
  return (
    <div>
      <h1>Le tre prove</h1>
      <p className="lead">Formato del concorso 2023, l'ultimo bandito con il regolamento in vigore (D.M. 194/2022). Quando esce il nuovo bando si aggiornano numeri e tempi.</p>
      <P n={1} t="Preselettiva" tu={pre.pronta ? pre.punti : null} serve={so} max={50} href="#/sim" cta="Simula: 50 quesiti" dove={<a className="btn" href="#/allenamento">Quiz per area</a>}>50 quesiti in 75 minuti, sei per ogni area e due sui sistemi europei. Passano tre candidati per ogni posto: in {s.settings.regione}, nel 2024, bastavano {so} punti. Il voto non fa media.</P>
      <P n={2} t="Scritto" tu={scr.punti} serve={70} max={100} href="#/prova-scritta" cta="Simula: 180 minuti" dove={<><a className="btn" href="#/scritto">Un quesito</a><a className="btn" href="#/inglese">Inglese</a></>}>Cinque quesiti aperti da 16 punti e due testi in inglese da 10, al computer. Contano il ruolo del dirigente (6 punti su 16) e la norma (4).</P>
      <P n={3} t="Orale" tu={ora.punti} serve={70} max={100} href="#/prova-orale" cta="Estrai la busta" dove={<a className="btn" href="#/orale">Un caso</a>}>Almeno 30 minuti: materie e caso (82), inglese (12), informatica (6).</P>
      <section className="prova-r"><h2>Titoli</h2><p>Fino a 30 punti, valutati dopo l'orale e sommati ai 200 delle prove. Lauree, abilitazioni, certificazioni linguistiche e incarichi seguono la Tabella A del D.M. 194/2022: conviene raccogliere adesso attestati e nomine, compresi quelli da referente di succursale e coordinatore di dipartimento, e controllare quali sono valutabili.</p></section>
    </div>
  );
}
