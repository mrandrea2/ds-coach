import React from 'react';
const P = {
  oggi: 'M5 21V4m0 1c4-2.5 7 2.5 13 0v8c-6 2.5-9-2.5-13 0',
  percorso: 'M5 5h14M5 12h14M5 19h9',
  allena: 'M4 9v6M7 6.5v11M17 6.5v11M20 9v6M7 12h10',
  prove: 'M7 4h10v16H7zM10 8.5h4M10 12h4M10 15.500h2',
  coach: 'M4 5h16v11H10l-4 4v-4H4z',
  cuffie: 'M4 15v-2a8 8 0 0 1 16 0v2M4 14.500h3V20H5.500A1.500 1.500 0 0 1 4 18.500zM20 14.500h-3V20h1.500a1.500 1.500 0 0 0 1.500-1.500z',
  play: 'M8 5l11 7-11 7z', pausa: 'M8 5v14M16 5v14', stop: 'M7 7h10v10H7z', avanti: 'M6 5l8 7-8 7zM18 5v14',
  mic: 'M12 3a3 3 0 0 1 3 3v5a3 3 0 0 1-6 0V6a3 3 0 0 1 3-3zM6 11a6 6 0 0 0 12 0M12 17v4',
  ok: 'M5 12.500l4.500 4.500L19 7.500', no: 'M6 6l12 12M18 6L6 18', bandiera: 'M6 21V4h11l-2 4 2 4H6',
  ingranaggio: 'M4 7h9M19 7h1M16 4.500a2.500 2.500 0 1 0 0 5 2.500 2.500 0 0 0 0-5zM4 17h1M11 17h9M8 14.500a2.500 2.500 0 1 0 0 5 2.500 2.500 0 0 0 0-5z',
  copia: 'M9 9h11v11H9zM15 9V4H4v11h5', busta: 'M3 6h18v12H3zM3 7l9 7 9-7',
};
export const Icona = ({ n, size = 22, className = '' }) => (
  <svg viewBox="0 0 24 24" width={size} height={size} className={'ico ' + className} fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={P[n]} /></svg>
);
