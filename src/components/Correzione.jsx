import React, { useMemo, useState } from 'react';
import { Md, useCoach, Spinner } from '../components.jsx';
import { Icona } from './Icone.jsx';

export const GRIGLIA_SCRITTO = [
  { k: 'mat', t: 'Conoscenza della materia e ruolo del dirigente', max: 6, h: 'Contenuti corretti e collegati a funzioni, competenze e responsabilità del dirigente.' },
  { k: 'nor', t: 'Inquadramento normativo', max: 4, h: 'Norme pertinenti, citate giuste e usate, non elencate.' },
  { k: 'ade', t: 'Aderenza e organizzazione', max: 3, h: 'Rispondi proprio alla domanda, con un ordine riconoscibile.' },
  { k: 'lin', t: 'Correttezza ed efficacia linguistica', max: 3, h: 'Frasi chiare, lessico tecnico, niente refusi.' },
];
export const GRIGLIA_ORALE = [
  { k: 'inq', t: 'Inquadramento', max: 2, h: 'Hai detto di che istituto si tratta e quali fonti lo regolano?' },
  { k: 'com', t: 'Competenze', max: 2, h: 'Hai distinto chi decide che cosa?' },
  { k: 'azi', t: 'Azioni del dirigente', max: 2, h: 'Passi concreti, in ordine, proporzionati?' },
  { k: 'tut', t: 'Tutele e garanzie', max: 2, h: 'Minore, famiglia, contraddittorio, riservatezza?' },
  { k: 'mon', t: 'Monitoraggio', max: 2, h: 'Come verifichi l\'esito e previeni il ripetersi?' },
];

// Riscontro immediato, senza intelligenza artificiale
export function analizza(text, fonte) {
  const nrm = t => [...new Set((t.match(/\b\d{1,4}\/(?:19|20)\d{2}\b/g) || []))];
  const attese = nrm(fonte || '').slice(0, 12), citate = nrm(text);
  const ha = re => re.test(text);
  const parole = text.trim() ? text.trim().split(/\s+/).length : 0;
  return {
    parole, citate, mancano: attese.filter(n => !citate.includes(n)), centrate: attese.filter(n => citate.includes(n)),
    ruolo: ha(/dirigente/i), organi: ha(/collegio|consiglio d|consiglio di|giunta|dsga|glo\b|rsu/i),
    azioni: (text.match(/\b(convoc|predispon|adott|nomin|emana|individu|incaric|inform|verific|promuov|organizz|assegn|coordin|deleg|garanti)\w*/gi) || []).length,
    monitor: ha(/monitor|verific|indicator|esit|rendicont|valutazione degli esiti|riesame/i),
  };
}
const Voce = ({ ok, children }) => <li className={ok ? 'si' : 'no'}><Icona n={ok ? 'ok' : 'no'} size={18} /> <span>{children}</span></li>;

export function Griglia({ voci, val, set }) {
  return voci.map(v => (
    <div key={v.k} className="gv">
      <div><b>{v.t}</b><span className="small muted">{v.h}</span></div>
      <div className="punti" role="radiogroup" aria-label={v.t}>
        {Array.from({ length: v.max + 1 }, (_, i) => <button key={i} role="radio" aria-checked={val[v.k] === i} className={val[v.k] === i ? 'on' : ''} onClick={() => set({ ...val, [v.k]: i })}>{i}</button>)}
      </div>
    </div>
  ));
}

export function promptClaude({ tipo, traccia, testo, schema, modello }) {
  const g = tipo === 'scritto'
    ? 'griglia da 16 punti usata nel 2024 (conoscenza della materia collegata al ruolo del dirigente 0-6; inquadramento normativo 0-4; aderenza alla traccia e organizzazione 0-3; correttezza ed efficacia linguistica 0-3)'
    : 'griglia da 10 punti (inquadramento, competenze, azioni del dirigente, tutele e garanzie, monitoraggio: 0-2 ciascuno)';
  return `Sei un commissario esigente del concorso per dirigente scolastico (D.M. 194/2022). Correggi la mia risposta con la ${g}.\nDammi: punteggio per criterio e totale; errori normativi (se una norma è cambiata o non sei sicuro, verificala online); che cosa avrebbe alzato il voto; una versione migliorata delle prime righe; una domanda di approfondimento.\n\nTRACCIA\n${traccia}\n\nLA MIA RISPOSTA\n${testo}\n${schema?.length ? '\nPUNTI ATTESI (dai miei appunti)\n- ' + schema.join('\n- ') : ''}${modello ? '\n\nSVOLGIMENTO DI RIFERIMENTO\n' + modello.slice(0, 5000) : ''}`;
}

export default function Correzione({ tipo = 'scritto', traccia, testo, schema, modello, lesson, onVoto }) {
  const voci = tipo === 'scritto' ? GRIGLIA_SCRITTO : GRIGLIA_ORALE; const max = voci.reduce((a, v) => a + v.max, 0);
  const [val, setVal] = useState({}); const [copiato, setCopiato] = useState(''); const [fb, setFb] = useState(''); const [salvato, setSalvato] = useState(false);
  const { busy, err, run } = useCoach();
  const a = useMemo(() => analizza(testo, (schema || []).join(' ') + ' ' + (modello || '')), [testo]);
  const tot = Object.values(val).reduce((x, y) => x + y, 0), completo = voci.every(v => val[v.k] != null);
  const copia = async () => {
    const p = promptClaude({ tipo, traccia, testo, schema, modello });
    try { await navigator.clipboard.writeText(p); setCopiato('Richiesta copiata. Incollala in Claude, poi riporta il punteggio nella griglia qui sopra.'); window.open('https://claude.ai/new', '_blank', 'noopener'); } catch { setCopiato('Il browser non permette di copiare: seleziona il testo e copialo a mano.'); }
  };
  const coach = async () => {
    const r = await run(tipo === 'scritto' ? 'scritto' : 'caso', { context: { traccia, modello: modello || (schema || []).join('\n') }, messages: [{ role: 'user', content: 'RISPOSTA DI ANDREA:\n\n' + testo }] });
    if (!r) return; setFb(r.text);
    const m = r.text.match(new RegExp('(?:Punteggio|Valutazione):\\s*\\**\\s*(\\d+(?:[.,]\\d+)?)\\s*/\\s*' + max, 'i'));
    if (m) { onVoto({ score: parseFloat(m[1].replace(',', '.')), max, feedback: r.text, come: 'coach' }); setSalvato(true); }
  };
  return (
    <section className="correz">
      <h2>Riscontro immediato</h2>
      <ul className="risc">
        <Voce ok={a.citate.length > 0}>{a.citate.length ? `Norme citate: ${a.citate.join(', ')}.` : 'Nessuna norma citata con numero e anno.'}{a.mancano.length > 0 && <span className="muted"> Nella lezione trovi anche {a.mancano.slice(0, 6).join(', ')}: valuta se servivano.</span>}</Voce>
        <Voce ok={a.ruolo && a.azioni >= 3}>{a.ruolo ? `Il dirigente c'è, con ${a.azioni} verbi d'azione` : 'Non hai nominato il dirigente: è il criterio che pesa di più'}</Voce>
        <Voce ok={a.organi}>{a.organi ? 'Hai coinvolto gli organi collegiali o altri soggetti' : 'Manca chi decide insieme al dirigente (Collegio, Consiglio, DSGA…)'}</Voce>
        <Voce ok={a.monitor}>{a.monitor ? 'C\'è la verifica degli esiti' : 'Manca il monitoraggio: aggiungi come verifichi che abbia funzionato'}</Voce>
        {tipo === 'scritto' && <Voce ok={a.parole >= 300 && a.parole <= 650}>{a.parole} parole{a.parole < 300 ? ': rischia di sembrare incompleta' : a.parole > 650 ? ': in 30 minuti difficilmente ci starai' : ', misura sostenibile in 30 minuti'}</Voce>}
      </ul>
      {schema?.length > 0 && <details className="card" open><summary>I punti che la commissione si aspetta</summary><ul className="small">{schema.map((x, i) => <li key={i}>{x}</li>)}</ul>{lesson && <a href={`#/lezione/${lesson}`}>Apri la lezione</a>}</details>}
      <h2>{tipo === 'scritto' ? 'La griglia usata nel 2024' : 'La griglia dei cinque passi'}</h2>
      <div className="card griglia">
        <Griglia voci={voci} val={val} set={v => { setVal(v); setSalvato(false); }} />
        <div className="gtot"><span>Totale</span><b>{tot}<small>/{max}</small></b><button className="btn primary" disabled={!completo || salvato} onClick={() => { onVoto({ score: tot, max, voci: val, come: 'griglia' }); setSalvato(true); }}>{salvato ? 'Salvato' : 'Salva il voto'}</button></div>
        {tipo === 'scritto' && completo && <p className="small muted">{tot >= 11.2 ? 'Sopra la media che serve per il 70/100.' : 'Per il 70/100 serve in media 11,2 su 16, oppure meno se in inglese sei forte.'}</p>}
      </div>
      <div className="row">
        <button className="btn" onClick={copia}><Icona n="copia" size={18} /> Correggi con Claude</button>
        <button className="btn" disabled={busy} onClick={coach}>Correggi con il coach dell'app</button>
      </div>
      <p className="small muted">"Correggi con Claude" copia traccia, risposta e griglia e apre la chat: usa il tuo abbonamento, non il credito API.</p>
      {copiato && <p className="small"><b>{copiato}</b> <a href="https://claude.ai/new" target="_blank" rel="noreferrer">Apri Claude</a></p>}
      {busy && <Spinner label="Correzione in corso, fino a un minuto…" />}
      {err && <p className="err">{err}</p>}
      {fb && <div className="card"><Md src={fb} /></div>}
    </section>
  );
}
