import React, { useEffect, useMemo, useState } from 'react';
import { useContent } from '../App.jsx';
import { useStore, update } from '../lib/store.js';
import { today } from '../lib/util.js';

const COLORS = ['#24345a', '#e76f51', '#2a9d8f', '#d98e04', '#7b5ea7', '#2e7d4f', '#577590', '#b5485d'];
const W = 360, C = 180;

function wrap(text, max = 14, maxLines = 3) {
  const words = String(text).split(/\s+/);
  const lines = [];
  let cur = '';
  for (const w of words) {
    if ((cur + ' ' + w).trim().length > max && cur) { lines.push(cur); cur = w; } else cur = (cur + ' ' + w).trim();
  }
  if (cur) lines.push(cur);
  if (lines.length > maxLines) { const l = lines.slice(0, maxLines); l[maxLines - 1] = l[maxLines - 1].replace(/.{0,2}$/, '…'); return l; }
  return lines;
}

const polar = (i, n, r) => {
  const a = -Math.PI / 2 + (2 * Math.PI * i) / n;
  return [C + r * Math.cos(a), C + r * Math.sin(a)];
};

function Box({ x, y, label, color, w = 104, state = 'on', active, onClick, badge, k, fs = 11 }) {
  const lines = wrap(label, w > 100 ? 15 : 13);
  const h = 14 + lines.length * (fs + 2);
  if (state === 'hidden') return null;
  return (
    <g key={k} className={'mv-node' + (active ? ' mv-active' : '') + (state === 'dim' ? ' mv-dim' : '') + (onClick ? ' mv-click' : '')} onClick={onClick}>
      {active && <rect x={x - w / 2 - 6} y={y - h / 2 - 6} width={w + 12} height={h + 12} rx={14} className="mv-halo" style={{ stroke: color }} />}
      <rect x={x - w / 2} y={y - h / 2} width={w} height={h} rx={10} className="mv-box" style={{ stroke: color, fill: state === 'ok' ? '#e3f1e8' : state === 'ko' ? '#fbe5e1' : '#fffdf8' }} />
      <text x={x} y={y - ((lines.length - 1) * (fs + 2)) / 2 + fs / 3} textAnchor="middle" fontSize={fs} className="mv-text" style={{ fill: state === 'dim' ? '#9aa0aa' : '#14213d' }}>
        {lines.map((l, i) => <tspan key={i} x={x} dy={i ? fs + 2 : 0}>{l}</tspan>)}
      </text>
      {badge && <text x={x + w / 2 - 4} y={y - h / 2 - 4} textAnchor="end" fontSize={10} className="mv-badge" style={{ fill: color }}>{badge}</text>}
    </g>
  );
}

const Line = ({ to, color, k, dim }) => (
  <path key={k} d={`M${C},${C} Q${(C + to[0]) / 2 + (to[1] - C) * 0.12},${(C + to[1]) / 2 - (to[0] - C) * 0.12} ${to[0]},${to[1]}`} pathLength="1" className={'mv-line' + (dim ? ' mv-dimline' : '')} style={{ stroke: color }} />
);

export default function MappaVisiva({ mod, sintesi = false, compact = false }) {
  const content = useContent();
  const s = useStore();
  const map = content.mappe?.[mod];
  const [mode, setMode] = useState(sintesi ? 'prova' : 'guida');
  const [focus, setFocus] = useState(null);
  const [sel, setSel] = useState(null);
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(!sintesi);
  const [rated, setRated] = useState({});
  const [shown, setShown] = useState(false);

  const steps = useMemo(() => {
    if (!map) return [];
    const st = [{ t: 'center' }, ...map.branches.map((b, i) => ({ t: 'branch', i }))];
    map.branches.forEach((b, i) => { st.push({ t: 'focus', i }); b.nodes.forEach((n, j) => st.push({ t: 'node', i, j })); });
    st.push({ t: 'end' });
    return st;
  }, [mod]);

  useEffect(() => {
    if (mode !== 'guida' || !playing) return;
    const cur = steps[step];
    if (!cur || cur.t === 'end') { setPlaying(false); return; }
    const ms = cur.t === 'node' ? 4200 : cur.t === 'focus' ? 2200 : cur.t === 'center' ? 2600 : 1900;
    const tm = setTimeout(() => setStep(v => Math.min(v + 1, steps.length - 1)), ms);
    return () => clearTimeout(tm);
  }, [mode, playing, step]);

  if (!map) return null;
  const B = map.branches;
  const read = id => !!s.lessons[id]?.readAt;
  const unlocked = n => sintesi || mode !== 'prova' || read(n.lesson);
  const key = (i, j) => `${i}.${j}`;
  const provaNodes = B.flatMap((b, i) => b.nodes.map((n, j) => ({ n, i, j }))).filter(x => read(x.n.lesson) || sintesi);
  const nOk = Object.values(rated).filter(v => v === 'ok').length;
  const nDone = Object.keys(rated).length;
  const allDone = provaNodes.length > 0 && provaNodes.every(x => rated[key(x.i, x.j)]);

  // --- cosa disegnare ---
  let view, fIdx, visB = B.length, visN = 99, activeB = -1, activeN = -1, caption = null;
  if (mode === 'guida') {
    const cur = steps[step] || { t: 'end' };
    if (cur.t === 'center') { view = 'over'; visB = 0; caption = { h: map.center, p: map.sub || 'Ecco il cuore del modulo. Ora i rami, uno alla volta.' }; }
    else if (cur.t === 'branch') { view = 'over'; visB = cur.i + 1; activeB = cur.i; caption = { h: `Ramo ${cur.i + 1} di ${B.length}`, p: B[cur.i].label, c: COLORS[cur.i % COLORS.length] }; }
    else if (cur.t === 'focus') { view = 'focus'; fIdx = cur.i; visN = 0; caption = { h: B[cur.i].label, p: `${B[cur.i].nodes.length} concetti da agganciare a questo ramo.`, c: COLORS[cur.i % COLORS.length] }; }
    else if (cur.t === 'node') { view = 'focus'; fIdx = cur.i; visN = cur.j + 1; activeN = cur.j; const n = B[cur.i].nodes[cur.j]; caption = { h: n.t, p: n.d, c: COLORS[cur.i % COLORS.length], lesson: n.lesson }; }
    else { view = 'over'; caption = { h: 'Panoramica completa', p: 'Chiudi gli occhi e ripercorri i rami in senso orario. Poi passa a "Mettimi alla prova".' }; }
  } else {
    view = focus === null ? 'over' : 'focus'; fIdx = focus;
    if (view === 'focus' && sel !== null) {
      const n = B[fIdx].nodes[sel];
      activeN = sel;
      if (mode === 'esplora') caption = { h: n.t, p: n.d, c: COLORS[fIdx % COLORS.length], lesson: n.lesson };
      else caption = { h: n.t, p: n.d, c: COLORS[fIdx % COLORS.length], lesson: n.lesson, prova: true };
    }
  }

  const rate = v => {
    const k = key(fIdx, sel);
    const nx = { ...rated, [k]: v };
    setRated(nx); setShown(false);
    const rest = B[fIdx].nodes.map((n, j) => j).filter(j => !nx[key(fIdx, j)] && (read(B[fIdx].nodes[j].lesson) || sintesi));
    setSel(rest.length ? rest[0] : null);
    if (!rest.length) setTimeout(() => { setFocus(null); setSel(null); }, 500);
    if (sintesi && provaNodes.every(x => nx[key(x.i, x.j)])) update(x => { x.mapFinal = { ...(x.mapFinal || {}), [mod]: today() }; });
  };

  const switchMode = m => { setMode(m); setFocus(null); setSel(null); setShown(false); if (m === 'guida') { setStep(0); setPlaying(true); } else setPlaying(false); };

  // --- SVG ---
  let svg;
  if (view === 'over') {
    const R = 122;
    svg = (
      <svg viewBox={`0 0 ${W} ${W}`} className="mv-svg" key={'o' + visB + mode}>
        {B.map((b, i) => i < visB && <Line k={'l' + i} to={polar(i, B.length, R)} color={COLORS[i % COLORS.length]} />)}
        <g className={'mv-center' + (mode === 'guida' && steps[step]?.t === 'center' ? ' mv-active' : '')}>
          <circle cx={C} cy={C} r={50} className="mv-ccircle" />
          <text x={C} y={C - (wrap(map.center, 12).length - 1) * 7 + 4} textAnchor="middle" fontSize={12} className="mv-ctext">
            {wrap(map.center, 12).map((l, i) => <tspan key={i} x={C} dy={i ? 14 : 0}>{l}</tspan>)}
          </text>
        </g>
        {B.map((b, i) => {
          if (i >= visB) return null;
          const [x, y] = polar(i, B.length, R);
          const tot = b.nodes.filter(n => read(n.lesson) || sintesi).length;
          const done = b.nodes.filter((n, j) => rated[key(i, j)]).length;
          const badge = mode === 'prova' ? (tot ? `${done}/${tot}` : '🔒') : null;
          return <Box k={'b' + i} key={'b' + i} x={x} y={y} label={b.label} color={COLORS[i % COLORS.length]} active={i === activeB}
            state={mode === 'prova' && !tot ? 'dim' : 'on'} badge={badge}
            onClick={mode !== 'guida' && (mode !== 'prova' || tot) ? () => { setFocus(i); setSel(null); setShown(false); } : undefined} />;
        })}
      </svg>
    );
  } else {
    const b = B[fIdx]; const col = COLORS[fIdx % COLORS.length]; const R = 118;
    svg = (
      <svg viewBox={`0 0 ${W} ${W}`} className="mv-svg" key={'f' + fIdx + mode}>
        {b.nodes.map((n, j) => j < visN && <Line k={'n' + j} to={polar(j, b.nodes.length, R)} color={col} dim={!unlocked(n)} />)}
        <Box x={C} y={C} label={b.label} color={col} w={118} fs={12} onClick={mode !== 'guida' ? () => { setFocus(null); setSel(null); } : undefined} />
        {b.nodes.map((n, j) => {
          if (j >= visN) return null;
          const [x, y] = polar(j, b.nodes.length, R);
          const k = key(fIdx, j);
          const st = !unlocked(n) ? 'dim' : rated[k] || 'on';
          return <Box k={'n' + j} key={'n' + j} x={x} y={y} label={(unlocked(n) ? '' : '🔒 ') + n.t} color={col} active={j === activeN} state={st}
            badge={read(n.lesson) && mode !== 'prova' ? '✓' : null}
            onClick={mode !== 'guida' && unlocked(n) ? () => { setSel(j); setShown(false); } : undefined} />;
        })}
      </svg>
    );
  }

  return (
    <div className={'mv' + (compact ? ' mv-compact' : '')}>
      <div className="seg mv-seg">
        <button className={mode === 'guida' ? 'on' : ''} onClick={() => switchMode('guida')}>▶ Guidami</button>
        <button className={mode === 'esplora' ? 'on' : ''} onClick={() => switchMode('esplora')}>Esplora</button>
        {!compact && <button className={mode === 'prova' ? 'on' : ''} onClick={() => switchMode('prova')}>Mettimi alla prova</button>}
      </div>

      <div className="mv-stage">{svg}</div>

      {caption && (
        <div className="card mv-caption" key={caption.h + mode + step} style={{ borderLeftColor: caption.c || 'var(--coral)' }}>
          <div className="mv-cap-h" style={{ color: caption.c || 'var(--navy)' }}>{caption.h}</div>
          {caption.prova && !shown
            ? <>
                <p className="small muted">Cosa sai dire su questo punto? Dillo ad alta voce (norma, chi decide, numeri), poi gira.</p>
                <button className="btn primary" onClick={() => setShown(true)}>Gira la carta</button>
              </>
            : <>
                <p className="mv-cap-p">{caption.p}</p>
                {caption.prova && (
                  <div className="grades">
                    <button className="btn g1" onClick={() => rate('ko')}>Non lo sapevo</button>
                    <button className="btn g5" onClick={() => rate('ok')}>Lo sapevo</button>
                  </div>
                )}
                {caption.lesson && !compact && <a className="small" href={`#/lezione/${caption.lesson}`}>{read(caption.lesson) ? 'Rivedi la lezione →' : 'Vai alla lezione →'}</a>}
              </>}
        </div>
      )}


      {mode === 'guida' && (
        <div className="mv-controls">
          <button className="btn" onClick={() => { setPlaying(false); setStep(v => Math.max(0, v - 1)); }}>◀</button>
          <button className="btn primary" onClick={() => { if (steps[step]?.t === 'end') { setStep(0); setPlaying(true); } else setPlaying(p => !p); }}>
            {steps[step]?.t === 'end' ? '↺ Ripeti' : playing ? '❚❚ Pausa' : '▶ Avanti auto'}
          </button>
          <button className="btn" onClick={() => { setPlaying(false); setStep(v => Math.min(steps.length - 1, v + 1)); }}>▶</button>
          <div className="mv-progress"><div style={{ width: (100 * step) / Math.max(1, steps.length - 1) + '%' }} /></div>
        </div>
      )}

      {mode === 'esplora' && !caption && <p className="small muted mv-hint">{focus === null ? 'Tocca un ramo per aprirlo.' : 'Tocca un concetto per leggerne il dettaglio · tocca il centro per tornare.'}</p>}

      {mode === 'prova' && (
        <div className="mv-score small">
          {provaNodes.length
            ? <>Richiamati <b>{nDone}/{provaNodes.length}</b> · sapevi <b>{nOk}</b>{!sintesi && provaNodes.length < B.reduce((a, b) => a + b.nodes.length, 0) && <> · i concetti con 🔒 si sbloccano quando studi la lezione</>}</>
            : <>Nessun concetto ancora sbloccato: studia almeno una lezione del modulo.</>}
          {!caption && provaNodes.length > 0 && !allDone && <div className="muted">{focus === null ? 'Scegli un ramo: prima di aprirlo, prova a dire a voce i suoi concetti.' : 'Tocca un concetto e spiegalo a voce prima di girarlo.'}</div>}
        </div>
      )}

      {mode === 'prova' && allDone && (
        <div className="card done-box">
          <h3>✓ Mappa richiamata: {nOk}/{provaNodes.length}</h3>
          <p className="small muted">{nOk / provaNodes.length >= 0.8 ? 'Struttura solida: i dettagli hanno dove agganciarsi.' : 'Rivedi i rami rossi: riapri le lezioni collegate e ripeti la prova tra qualche giorno.'}</p>
          <button className="btn" onClick={() => { setRated({}); setFocus(null); setSel(null); }}>Ripeti la prova</button>
        </div>
      )}
    </div>
  );
}

export function MappaPage({ mod, flag }) {
  const content = useContent();
  const m = content.modules.find(x => x.id === mod);
  const sintesi = (flag || '').includes('sintesi');
  if (!content.mappe?.[mod]) return <p>Mappa non disponibile. <a href="#/percorso">Torna al percorso</a></p>;
  return (
    <div>
      <a href={`#/percorso/${mod}`} className="back">← {m?.title}</a>
      <div className="tag" style={{ color: m?.color }}>{m?.short} · mappa visiva</div>
      <h1>{sintesi ? 'Mappa di sintesi' : 'Mappa visiva'}: {content.mappe[mod].center}</h1>
      <p className="small muted">
        {sintesi
          ? 'Hai studiato quasi tutto il modulo: ora ricostruisci la mappa a memoria. Per ogni concetto spiega a voce, poi gira e valuta con onestà.'
          : '"Guidami" la costruisce passo passo (lasciati guidare, segui il punto che si illumina). "Esplora" per navigarla liberamente. "Mettimi alla prova" chiede solo i concetti delle lezioni che hai già studiato.'}
      </p>
      <MappaVisiva mod={mod} sintesi={sintesi} />
    </div>
  );
}
