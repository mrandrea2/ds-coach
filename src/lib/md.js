import { marked } from 'marked';
import DOMPurify from 'dompurify';

marked.setOptions({ gfm: true, breaks: false });
const LABEL = { attenzione: 'Attenzione', memoria: 'Da ricordare', metodo: 'Metodo', aggiornamento: 'Aggiornamento 2026', analisi: 'Analisi', punto: 'Il punto', orale: "Uso all'orale", nota: 'Nota' };

export function renderMd(src = '') {
  const pre = src.replace(/:::(\w+)\n([\s\S]*?)\n:::/g, (_, k, body) =>
    `<div class="callout ${k}"><b>${LABEL[k] || k}</b><div>${marked.parseInline(body)}</div></div>`);
  const parts = pre.split(/^(?=### )/m);
  if (parts.length < 2) return DOMPurify.sanitize(marked.parse(pre));
  let n = 0;
  const html = parts.map(ch => {
    const h = (ch.match(/^### (.+)$/m) || [])[1] || '';
    if (!/^### /.test(ch)) return `<div class="mintro">${marked.parse(ch)}</div>`;
    let kind = 'std';
    if (/schema di ripasso/i.test(h)) kind = 'schema';
    else if (/domande d.esame/i.test(h)) kind = 'domande';
    else { n++; ch = ch.replace(/^### \d+\.\s+/m, '### '); }
    return `<section class="msec ${kind}" data-n="${kind === 'std' ? n : ''}">${marked.parse(ch)}</section>`;
  }).join('');
  return DOMPurify.sanitize(html, { ADD_ATTR: ['data-n'] });
}
