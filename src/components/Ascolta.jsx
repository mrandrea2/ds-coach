import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Icona } from './Icone.jsx';
import { parla, stop, puoParlare, schermoAcceso } from '../lib/voce.js';
import { useStore, update } from '../lib/store.js';
// Legge la lezione un paragrafo alla volta, evidenziando la sezione in corso.
export default function Ascolta({ md, titolo }) {
  const s = useStore(); const [k, setK] = useState(-1), [on, setOn] = useState(false); const giro = useRef(0); const vel = s.settings.velocita || 1;
  const sez = useMemo(() => {
    const t = (md || '').split(/### Domande d.esame/)[0].replace(/:::\w+\n?|:::/g, '\n').replace(/^\|[\s:|-]+\|\s*$/gm, '');
    return t.split(/^(?=### )/m).map(x => ({ t: (x.match(/^### (.+)$/m) || [])[1] || titolo, x: x.replace(/^\|(.+)\|\s*$/gm, (_, r) => r.split('|').map(y => y.trim()).filter(Boolean).join(': ') + '.').replace(/^\s*[-*]\s+/gm, '') })).filter(x => x.x.trim().length > 20);
  }, [md]);
  const ferma = () => { giro.current++; stop(); setOn(false); schermoAcceso(false); };
  useEffect(() => () => { giro.current++; stop(); schermoAcceso(false); }, []);
  if (!puoParlare() || !sez.length) return null;
  const segna = j => { const e = document.querySelectorAll('.lesson .msec'); e.forEach(x => x.classList.remove('leggo')); const off = sez[0]?.x.startsWith('###') ? 0 : 1; const el = e[j - off]; if (el) { el.classList.add('leggo'); el.scrollIntoView({ behavior: 'smooth', block: 'start' }); } };
  const vai = async da => { const g = ++giro.current; setOn(true); schermoAcceso(true); for (let j = Math.max(0, da); j < sez.length; j++) { setK(j); segna(j); await parla(sez[j].x, { rate: vel }); if (g !== giro.current) return; } setOn(false); setK(-1); schermoAcceso(false); };
  return (
    <div className="ascolta"><button className="btn" onClick={() => (on ? ferma() : vai(k))}><Icona n={on ? 'pausa' : 'cuffie'} size={18} /> {on ? 'Pausa' : k > 0 ? 'Riprendi l\'ascolto' : 'Ascolta la lezione'}</button>
      {(on || k > 0) && <><button className="btn" aria-label="Paragrafo successivo" onClick={() => vai(Math.min(sez.length - 1, k + 1))}><Icona n="avanti" size={18} /></button><button className="btn" aria-label="Velocità di lettura" onClick={() => { const V = [0.85, 1, 1.15, 1.3]; update(x => { x.settings.velocita = V[(V.indexOf(vel) + 1) % 4]; }); if (on) ferma(); }}>{vel}×</button><span className="small muted">{k + 1}/{sez.length}</span></>}</div>
  );
}
