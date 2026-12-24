import React, { useEffect } from 'react';
import { useContent } from '../App.jsx';
import { useStore, update, logDay } from '../lib/store.js';
import { todayPlan, tappe, MINUTI } from '../lib/planner.js';
import { stimaPreselettiva, stimaScritto, stimaOrale, soglia, fase } from '../lib/stima.js';
import { itDate, today, addDays } from '../lib/util.js';
import { Confetti } from '../components.jsx';
import { Icona } from '../components/Icone.jsx';
import Pista from '../components/Pista.jsx';

export const COL = ['#ef8468', '#f2b84b', '#8fb8e8'];

export default function Today() {
  const content = useContent(), s = useStore();
  const plan = todayPlan(content, s), ts = tappe(content, s, plan);
  const d = today(), g = s.days[d] || {};
  const pre = stimaPreselettiva(content, s), scr = stimaScritto(s), ora = stimaOrale(s), so = soglia(s), fs = fase(plan.pace);
  const fatte = ts.filter(t => t.done).length, tutte = ts.length > 0 && fatte === ts.length, prox = ts.find(t => !t.done);
  const nov = (content.aggiornamenti?.items || []).filter(n => !s.novitaSeen[n.id]);
  const mod = id => content.modules.find(m => m.id === id);
  const festa = tutte && !g.festa;
  useEffect(() => { if (festa) { const t = setTimeout(() => logDay(x => { x.festa = true; }), 3500); return () => clearTimeout(t); } }, [festa]);
  const lun = addDays(d, -((new Date().getDay() + 6) % 7));
  const sett = Array.from({ length: 7 }, (_, i) => addDays(lun, i));
  const attivo = x => { const v = s.days[x]; return v && (v.ans || v.lessons || v.reviews || v.prova || v.lampo); };

  const corsie = [
    { nome: 'Preselettiva', href: '#/progressi', col: COL[0], fr: pre.pronta ? pre.punti / so : pre.visti / 160, testo: pre.pronta ? <><b>{pre.punti}</b>/50</> : <>{40 - pre.visti} risposte</>, nota: pre.pronta ? `tra ${pre.min} e ${pre.max}; nel 2024 in ${s.settings.regione} ne servivano ${so}` : 'e hai la prima stima del punteggio' },
    { nome: 'Scritto', href: '#/scritto', col: COL[1], fr: scr.pronta ? scr.punti / 70 : (Math.min(3, scr.n) + Math.min(2, scr.ne)) / 14, testo: scr.pronta ? <><b>{scr.punti}</b>/100</> : <>{Math.min(3, scr.n) + Math.min(2, scr.ne)} prove su 5</>, nota: scr.pronta ? 'si passa con 70' : '3 quesiti e 2 testi in inglese per la stima' },
    { nome: 'Orale', href: '#/orale', col: COL[2], fr: ora.pronta ? ora.punti / 70 : Math.min(3, ora.n) / 12, testo: ora.pronta ? <><b>{ora.punti}</b>/100</> : <>{ora.n} casi</>, nota: ora.pronta ? 'si passa con 70' : 'fai una simulazione con la busta' },
  ];

  return (
    <div className="oggi">
      {festa && <Confetti />}
      <section className="stadio">
        <Pista corsie={corsie} giorni={plan.pace.daysToExam} />
        <div className="legenda">
          {corsie.map(c => <a key={c.nome} href={c.href}><i style={{ background: c.col }} /><span className="ln">{c.nome}</span><span className="lv">{c.testo}</span><span className="lt">{c.nota}</span></a>)}
        </div>
      </section>

      <section className="piano">
        <div className="piano-h">
          <h1>{tutte ? 'Fatto, Andrea' : fatte ? 'Riprendi da qui' : 'Quanto tempo hai?'}</h1>
          <div className="tempo" role="radiogroup" aria-label="Tempo a disposizione">{MINUTI.map(m => <button key={m} role="radio" aria-checked={(s.settings.minutiOggi || 30) === m} className={(s.settings.minutiOggi || 30) === m ? 'on' : ''} onClick={() => update(x => { x.settings.minutiOggi = m; })}>{m === 60 ? '1 ora' : m + ' min'}</button>)}</div>
        </div>
        <ol className="tappe">
          {ts.map((t, i) => (
            <li key={t.k} className={t.done ? 'fatta' : t === prox ? 'ora' : ''}>
              <a href={t.href.startsWith('#') ? t.href : '#' + t.href}>
                <span className="num">{t.done ? <Icona n="ok" size={18} /> : i + 1}</span>
                <span className="tt"><b>{t.t}</b><span>{t.p}</span></span>
                <span className="tm">{t.done ? '' : t.min + ' min'}</span>
              </a>
            </li>
          ))}
        </ol>
        {prox ? <a className="btn primary big via" href={prox.href.startsWith('#') ? prox.href : '#' + prox.href}>{fatte ? 'Continua' : 'Comincia'}</a>
          : <p className="fine">Hai chiuso tutte le tappe di oggi. Il resto lo fa il sonno: domani ritrovi al momento giusto ciò che rischi di dimenticare.</p>}
        <div className="sett" aria-label="Questa settimana">{sett.map((x, i) => <span key={x} className={(attivo(x) ? 'si ' : '') + (x === d ? 'oggi' : '')}><i />{'LMMGVSD'[i]}</span>)}</div>
      </section>

      {!s.sims.length && (
        <a className="striscia forte" href="#/sim"><b>Fai un test d'ingresso</b><span>50 quesiti come alla preselettiva, anche su temi mai studiati. Sbagliare prima di studiare aiuta a ricordare dopo, e l'app capisce subito da dove partire.</span></a>
      )}
      {nov.length > 0 && <a className="striscia" href="#/novita"><b>{nov.length === 1 ? 'Una novità normativa' : `${nov.length} novità normative`} da leggere</b><span>{nov[0].titolo}</span></a>}
      {plan.maps.slice(0, 1).map(x => <a key={x.mod} className="striscia" href={`#/mappa/${x.mod}?sintesi`}><b>Ricostruisci la mappa: {mod(x.mod)?.title}</b><span>Hai studiato {x.read} lezioni su {x.total}: è il momento di collegarle.</span></a>)}
      <a className="striscia" href="#/cuffia"><b>In macchina o in palestra?</b><span>Ripasso in cuffia: domanda, pausa per rispondere, risposta. Senza toccare lo schermo.</span></a>

      <section className="rotta">
        <h2>Fase {fs.k} di 3: {fs.nome.toLowerCase()}</h2>
        <p>{fs.cosa[0].toUpperCase() + fs.cosa.slice(1)}. Hai studiato {plan.pace.read} lezioni su {plan.pace.total}; con {plan.pace.perDay === 1 ? 'una lezione' : plan.pace.perDay + ' lezioni'} al giorno finisci il primo giro entro il {itDate(plan.pace.target)}.</p>
        <p className="small muted">Il bando non è ancora uscito: il {itDate(s.settings.examDate)} è una data di lavoro, modificabile nelle <a href="#/impostazioni">impostazioni</a>.</p>
      </section>
    </div>
  );
}
