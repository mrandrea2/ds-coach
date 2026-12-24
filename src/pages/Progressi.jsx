import React from 'react';
import { useContent } from '../App.jsx';
import { useStore } from '../lib/store.js';
import { lessonPace } from '../lib/planner.js';
import { stimaPreselettiva, stimaScritto, stimaOrale, soglia, PESI } from '../lib/stima.js';
import { addDays, today, itDate } from '../lib/util.js';

export default function Progressi() {
  const content = useContent(), s = useStore(); const p = lessonPace(content, s), pre = stimaPreselettiva(content, s), scr = stimaScritto(s), ora = stimaOrale(s), so = soglia(s);
  const days = Array.from({ length: 84 }, (_, i) => addDays(today(), i - 83)), liv = d => { const x = s.days[d]; if (!x) return 0; const v = (x.ans || 0) + (x.lessons || 0) * 15 + (x.prova || 0) * 15 + (x.lampo || 0) * 5 + (x.reviews || 0) * 5; return v === 0 ? 0 : v < 15 ? 1 : v < 40 ? 2 : 3; };
  let streak = 0; for (let i = 0; i < 400; i++) { if (liv(addDays(today(), -i))) streak++; else if (i > 0) break; }
  const ore = Math.round(Object.values(s.days).reduce((a, d) => a + (d.sec || 0), 0) / 360) / 10, cons = Object.values(s.items).filter(r => r.iv >= 21).length;
  const aree = Object.entries(pre.aree).map(([a, v]) => ({ a, ...v })).sort((x, y) => y.persi - x.persi);
  return (
    <div>
      <h1>Progressi</h1>
      <p className="lead">{pre.pronta ? <>Se la preselettiva fosse oggi prenderesti circa <b>{pre.punti} punti su 50</b>, tra {pre.min} e {pre.max}. Nel 2024 in {s.settings.regione} l'ultimo ammesso ne aveva {so}.</> : <>Rispondi ad almeno 40 quesiti, oppure fai una simulazione, per vedere la prima stima del punteggio.</>}</p>
      <h2>Dove si perdono i punti</h2>
      <div className="righe aree">{aree.map(x => <a key={x.a} href={`#/quiz/${x.a}`}><b>{content.areas[x.a]}</b><span className="barra"><i style={{ width: x.p * 100 + '%' }} /></span><span>{x.n} quesiti visti su {x.tot}</span><em><b>{(PESI[x.a] * x.p).toFixed(1).replace('.', ',')}</b> punti su {PESI[x.a]}</em></a>)}</div>
      <h2>Scritto e orale</h2>
      <div className="righe">
        <a href="#/scritto"><b>Quesiti aperti</b><span>In media serve 11,2 su 16, meno se vai forte in inglese</span><em>{scr.medio != null ? `media ${scr.medio.toFixed(1).replace('.', ',')}/16` : 'nessun voto'}</em></a>
        <a href="#/inglese"><b>Inglese</b><span>Dieci domande, venti punti</span><em>{scr.ing != null ? `media ${Math.round(scr.ing)}/20` : 'nessun voto'}</em></a>
        <a href="#/orale"><b>Orale</b><span>Si passa con 70 su 100</span><em>{ora.punti != null ? `media ${ora.punti}/100` : ora.medio != null ? `casi: ${ora.medio.toFixed(1).replace('.', ',')}/10` : 'nessun voto'}</em></a>
      </div>
      <h2>Costanza</h2>
      <div className="calore" role="img" aria-label={`Attività delle ultime 12 settimane, ${streak} giorni di fila`}>{days.map(d => <i key={d} className={'l' + liv(d)} title={itDate(d)} />)}</div>
      <p>{streak === 1 ? 'Un giorno' : `${streak} giorni`} di fila, {ore} ore registrate, {p.read} lezioni su {p.total}, {cons} quesiti consolidati (li ricordi da almeno tre settimane).</p>
      <p className="small muted">La stima incrocia risposte, tempo passato dall'ultimo ripasso, quesiti mai visti e simulazioni degli ultimi 30 giorni. È un'indicazione per decidere dove lavorare, non una previsione. Scritto e orale usano i voti che ti assegni o che ricevi in correzione: più sei severo, più sono utili.</p>
    </div>
  );
}
