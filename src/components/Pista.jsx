import React, { useEffect, useRef, useState } from 'react';
// Pista di atletica: una corsia per prova, il giro si chiude alla soglia di superamento.
const CY = 100, X1 = 98, X2 = 262, XF = 232;
const via = r => `M${XF},${CY + r}H${X2}A${r} ${r} 0 0 0 ${X2},${CY - r}H${X1}A${r} ${r} 0 0 0 ${X1},${CY + r}H${XF}`;
const R = [86, 71, 56];
export default function Pista({ corsie, giorni }) {
  const refs = useRef([]); const [t, setT] = useState(0);
  const quiete = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  useEffect(() => {
    if (quiete) { setT(1); return; }
    let id, t0; const f = now => { t0 = t0 || now; const x = Math.min(1, (now - t0) / 1500); setT(1 - Math.pow(1 - x, 3)); if (x < 1) id = requestAnimationFrame(f); };
    id = requestAnimationFrame(f); return () => cancelAnimationFrame(id);
  }, []);
  const punto = i => { const p = refs.current[i]; const fr = Math.min(1, corsie[i].fr || 0) * t; if (!p) return [XF, CY + R[i]]; const q = p.getPointAtLength(p.getTotalLength() * fr); return [q.x, q.y]; };
  return (
    <svg viewBox="0 0 360 200" className="pista" role="img" aria-label={corsie.map(c => `${c.nome}: ${c.testo}`).join('. ')}>
      {corsie.map((c, i) => (
        <g key={c.nome}>
          <path ref={el => { refs.current[i] = el; }} d={via(R[i])} className="corsia" />
          <path d={via(R[i])} pathLength="100" className="giro" style={{ stroke: c.col, strokeDasharray: `${Math.min(1, c.fr || 0) * 100 * t} 100` }} />
        </g>
      ))}
      <path d={`M${XF},${CY + R[2] - 7}V${CY + R[0] + 7}`} className="traguardo" />
      {corsie.map((c, i) => { const [x, y] = punto(i); return <g key={i}><circle cx={x} cy={y} r="6.500" fill="#fffdf8" stroke={c.col} strokeWidth="3.500" />{(c.fr || 0) >= 1 && t >= 1 && <circle cx={x} cy={y} r="6.500" className="arrivo" stroke={c.col} />}</g>; })}
      <text x="180" y="112" textAnchor="middle" className="pett">{giorni > 0 ? giorni : '0'}</text>
      <text x="180" y="131" textAnchor="middle" className="pett-s">giorni alla data obiettivo</text>
    </svg>
  );
}
