import React from 'react';
import { useContent } from '../App.jsx';
import { useStore } from '../lib/store.js';
import { prossimaTappa } from '../lib/planner.js';
// Collega un'attività alla successiva, così la sessione scorre senza dover decidere.
export default function Prossima() {
  const content = useContent(), s = useStore(); const t = prossimaTappa(content, s);
  return (
    <div className="prossima">
      {t ? <><a className="btn primary big" href={'#' + t.href.replace(/^#/, '')}>Continua: {t.t.toLowerCase()}, {t.min} min</a><a className="btn quieto" href="#/">Mi fermo qui</a></>
        : <a className="btn primary big" href="#/">Piano di oggi completato</a>}
    </div>
  );
}
