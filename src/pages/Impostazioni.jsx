import React, { useState } from 'react';
import { useStore, update, exportData, importData, resetAll, setKey } from '../lib/store.js';
import { useContent } from '../App.jsx';
import { lessonPace } from '../lib/planner.js';
import { FontSize } from '../components.jsx';
import { SOGLIE } from '../lib/stima.js';
import { syncStato, syncSub, sincronizza } from '../lib/sync.js';

const GG = ['', 'Lun', 'Mar', 'Mer', 'Gio', 'Ven', 'Sab', 'Dom'];

export default function Impostazioni() {
  const s = useStore();
  const content = useContent();
  const p = lessonPace(content, s);
  const [msg, setMsg] = useState('');
  const sy = React.useSyncExternalStore(syncSub, syncStato);
  const set = (k, v) => update(x => { x.settings[k] = v; });
  const download = () => {
    const blob = new Blob([exportData()], { type: 'application/json' });
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = `ds-coach-backup-${new Date().toISOString().slice(0, 10)}.json`; a.click();
  };
  const upload = e => {
    const f = e.target.files[0]; if (!f) return;
    f.text().then(t => { try { importData(t); setMsg('Progressi del file uniti a quelli di questo dispositivo.'); } catch { setMsg('File non valido.'); } });
  };
  return (
    <div>
      <h1>Impostazioni</h1>
      <div className="card form">
        <div className="fsrow">Dimensione del testo <FontSize value={s.settings.fontScale || 1.12} onChange={v => set('fontScale', v)} /></div>
        <label>Data obiettivo della prova (stima, finché non esce il bando)
          <input type="date" value={s.settings.examDate} onChange={e => set('examDate', e.target.value)} />
        </label>
        <label>Regione del concorso (per la soglia della preselettiva)
          <select value={s.settings.regione} onChange={e => set('regione', e.target.value)}>{Object.keys(SOGLIE).sort().map(r => <option key={r}>{r}</option>)}</select>
        </label>
        <label>Lezioni nuove al giorno (0 = automatico: ora {p.auto})
          <input type="number" min="0" max="6" value={s.settings.newPerDay} onChange={e => set('newPerDay', +e.target.value)} />
        </label>
        <label>Nuovi quesiti al giorno nel ripasso misto
          <input type="number" min="0" max="60" value={s.settings.quizNewPerDay} onChange={e => set('quizNewPerDay', +e.target.value)} />
        </label>
        <div>Giorni di studio
          <div className="row">{[1, 2, 3, 4, 5, 6, 7].map(d => (
            <label key={d} className="chip"><input type="checkbox" checked={s.settings.studyDays.includes(d)} onChange={e => set('studyDays', e.target.checked ? [...s.settings.studyDays, d] : s.settings.studyDays.filter(x => x !== d))} /> {GG[d]}</label>
          ))}</div>
        </div>
      </div>
      <h2>PC e telefono</h2>
      {sy.on
        ? <div className="card"><b>Progressi sincronizzati</b><p className="small muted">Ultimo aggiornamento: {sy.at ? new Date(sy.at).toLocaleString('it-IT', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : 'in corso'}. Quello che fai su un dispositivo compare anche sull'altro.</p><button className="btn" onClick={sincronizza}>Sincronizza adesso</button></div>
        : <div className="card"><b>Sincronizzazione spenta</b><p className="small muted">Adesso PC e telefono hanno progressi separati. Per unirli serve un archivio privato su Vercel: progetto ds-coach, scheda Storage, crea un Blob con accesso privato e collegalo al progetto, poi rilancia il deploy. Da lì in avanti l'app fa tutto da sola.</p></div>}
      {sy.err && <p className="err small">{sy.err}</p>}
      <h2>Copia di sicurezza</h2>
      <p className="small muted">Un file con tutti i tuoi progressi. {!sy.on && 'Puoi anche usarlo per portarli su un altro dispositivo.'}</p>
      <div className="row">
        <button className="btn" onClick={download}>Scarica backup</button>
        <label className="btn">Carica backup<input type="file" accept="application/json" onChange={upload} hidden /></label>
        <button className="btn" onClick={() => { setKey(''); location.reload(); }}>Esci (cambia password)</button>
        <button className="btn danger" onClick={() => { if (confirm('Cancellare tutti i progressi su questo dispositivo?')) resetAll(); }}>Azzera progressi</button>
      </div>
      {msg && <p>{msg}</p>}
      <p className="small muted">Contenuti: {content.lessons.length} lezioni · {content.quiz.length} quiz · {content.cards.length} flashcard · versione del {content.built}.</p>
    </div>
  );
}
