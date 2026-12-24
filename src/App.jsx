import React, { createContext, useContext, useEffect, useState } from 'react';
import { fetchContent } from './lib/api.js';
import { getKey, setKey, useStore } from './lib/store.js';
import Today from './pages/Today.jsx';
import Percorso from './pages/Percorso.jsx';
import Lezione from './pages/Lezione.jsx';
import { Ripasso, Flashcards, QuizArea, Errori } from './pages/Allenamento.jsx';
import Allenamento from './pages/AllenamentoHome.jsx';
import Simulazione from './pages/Simulazione.jsx';
import Palestra from './pages/Palestra.jsx';
import Inglese from './pages/Inglese.jsx';
import Cuffia from './pages/Cuffia.jsx';
import { Icona } from './components/Icone.jsx';
import { avviaSync } from './lib/sync.js';
import { ScrittoList, ScrittoDo, ScrittoProva } from './pages/Scritto.jsx';
import { OraleList, OraleDo, OraleProva } from './pages/Orale.jsx';
import Coach from './pages/Coach.jsx';
import Novita from './pages/Novita.jsx';
import Progressi from './pages/Progressi.jsx';
import Impostazioni from './pages/Impostazioni.jsx';
import Prove from './pages/Prove.jsx';
import { MappaPage } from './components/MappaVisiva.jsx';

const Ctx = createContext(null);

// Avvisa quando è uscita una nuova versione (l'app installata su PC resta aperta e non si ricarica da sola)
function useNewVersion() {
  const [nv, setNv] = useState(false);
  useEffect(() => {
    const cur = document.querySelector('script[src*="/assets/index-"]')?.getAttribute('src');
    if (!cur) return;
    const check = async () => {
      try {
        const html = await (await fetch('/?v=' + Date.now(), { cache: 'no-store' })).text();
        const m = html.match(/\/assets\/index-[^"']+\.js/);
        if (m && !cur.endsWith(m[0])) setNv(true);
      } catch {}
    };
    check();
    const t = setInterval(check, 15 * 60 * 1000);
    const vis = () => document.visibilityState === 'visible' && check();
    document.addEventListener('visibilitychange', vis); window.addEventListener('focus', vis);
    return () => { clearInterval(t); document.removeEventListener('visibilitychange', vis); window.removeEventListener('focus', vis); };
  }, []);
  return nv;
}
export const useContent = () => useContext(Ctx);

export function useRoute() {
  const [h, setH] = useState(window.location.hash.slice(1) || '/');
  useEffect(() => {
    const f = () => { setH(window.location.hash.slice(1) || '/'); window.scrollTo(0, 0); };
    window.addEventListener('hashchange', f);
    return () => window.removeEventListener('hashchange', f);
  }, []);
  return h;
}
export const go = path => { window.location.hash = path; };

function Login({ onOk, error }) {
  const [k, setK] = useState('');
  const [err, setErr] = useState(error || '');
  const [busy, setBusy] = useState(false);
  const submit = async e => {
    e.preventDefault(); setBusy(true); setErr('');
    try { const c = await fetchContent(k); setKey(k); onOk(c); } catch (x) { setErr(x.message); }
    setBusy(false);
  };
  return (
    <div className="login">
      <form onSubmit={submit} className="card">
        <div className="brand big">DS Coach</div>
        <p className="muted">Preparazione al concorso per dirigente scolastico</p>
        <input type="password" placeholder="Password dell'app" value={k} onChange={e => setK(e.target.value)} autoFocus />
        <button className="btn primary" disabled={busy || !k}>{busy ? 'Verifico…' : 'Entra'}</button>
        {err && <p className="err">{err}</p>}
      </form>
    </div>
  );
}

const NAV = [
  ['/', 'Oggi', 'oggi'], ['/percorso', 'Studia', 'percorso'], ['/allenamento', 'Allenati', 'allena'],
  ['/prove', 'Prove', 'prove'], ['/coach', 'Coach', 'coach'],
];

export default function App() {
  const [content, setContent] = useState(null);
  const [needLogin, setNeedLogin] = useState(false);
  const [loadErr, setLoadErr] = useState('');
  const route = useRoute();
  const st = useStore();
  const newVersion = useNewVersion();
  useEffect(() => { document.documentElement.style.setProperty('--fs', st.settings.fontScale || 1.12); }, [st.settings.fontScale]);

  useEffect(() => {
    if (!getKey()) { setNeedLogin(true); return; }
    fetchContent().then(setContent).catch(e => { setLoadErr(e.message); setNeedLogin(true); });
  }, []);

  useEffect(() => { if (content) avviaSync(); }, [content]);
  if (needLogin && !content) return <Login onOk={c => { setContent(c); setNeedLogin(false); }} error={loadErr} />;
  if (!content) return <div className="loading">Carico i contenuti…</div>;

  const [path, query = ''] = route.split('?');
  const [, p1, p2] = path.split('/');
  let page;
  switch (p1) {
    case '': case undefined: page = <Today />; break;
    case 'percorso': page = <Percorso mod={p2} />; break;
    case 'mappa': page = <MappaPage key={p2 + query} mod={p2} flag={query} />; break;
    case 'lezione': page = <Lezione key={p2 + query} id={p2} flag={query} />; break;
    case 'allenamento': page = <Allenamento />; break;
    case 'ripasso': page = <Ripasso query={query} />; break;
    case 'flashcard': page = <Flashcards />; break;
    case 'quiz': page = <QuizArea key={p2} area={p2} />; break;
    case 'errori': page = <Errori />; break;
    case 'sim': page = <Simulazione />; break;
    case 'palestra': page = <Palestra g={p2} />; break;
    case 'inglese': page = <Inglese id={p2} />; break;
    case 'cuffia': page = <Cuffia />; break;
    case 'prova-scritta': page = <ScrittoProva />; break;
    case 'prova-orale': page = <OraleProva />; break;
    case 'prove': page = <Prove />; break;
    case 'scritto': page = p2 ? <ScrittoDo key={p2} id={p2} /> : <ScrittoList />; break;
    case 'orale': page = p2 ? <OraleDo key={p2} id={p2} /> : <OraleList />; break;
    case 'coach': page = <Coach key={query} query={query} />; break;
    case 'novita': page = <Novita />; break;
    case 'progressi': page = <Progressi />; break;
    case 'impostazioni': page = <Impostazioni />; break;
    default: page = <Today />;
  }
  const FAM = { lezione: 'percorso', mappa: 'percorso', ripasso: 'allenamento', flashcard: 'allenamento', quiz: 'allenamento', errori: 'allenamento', palestra: 'allenamento', cuffia: 'allenamento', sim: 'prove', scritto: 'prove', orale: 'prove', inglese: 'prove', 'prova-scritta': 'prove', 'prova-orale': 'prove' };
  const active = '/' + (FAM[p1] || p1 || '');
  const immerso = (p1 === 'palestra' && p2) || p1 === 'prova-orale';
  return (
    <Ctx.Provider value={content}>
      <header className={'top' + (immerso ? ' via-su' : '')}>
        <a href="#/" className="brand">DS Coach</a>
        <nav className="topnav">
          {NAV.map(([p, l]) => <a key={p} href={'#' + p} className={active === p ? 'on' : ''}>{l}</a>)}
          <a href="#/progressi" className={active === '/progressi' ? 'on' : ''}>Progressi</a>
          <a href="#/novita" className={active === '/novita' ? 'on' : ''}>Novità</a>
          <a href="#/impostazioni" className={active === '/impostazioni' ? 'on' : ''} aria-label="Impostazioni"><Icona n="ingranaggio" size={18} /></a>
        </nav>
        <a href="#/impostazioni" className="gear" aria-label="Impostazioni"><Icona n="ingranaggio" size={20} /></a>
      </header>
      {newVersion && (
        <div className="newver">È uscita una nuova versione dell'app. <button className="btn primary" onClick={() => window.location.reload()}>Aggiorna ora</button></div>
      )}
      <main className={'wrap' + (immerso ? ' immerso' : '')} key={p1 || 'oggi'}>{page}</main>
      <nav className={'bottomnav' + (immerso ? ' via-giu' : '')}>
        {NAV.map(([p, l, i]) => <a key={p} href={'#' + p} className={active === p ? 'on' : ''}><Icona n={i} />{l}</a>)}
      </nav>
    </Ctx.Provider>
  );
}
