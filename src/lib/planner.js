import { today, daysBetween, addDays } from './util.js';
import { isDue } from './srs.js';

// Coppie di moduli studiati in parallelo (alternanza), poi ripasso misto di tutto (interleaving).
const PAIRS = [['M1', 'M3'], ['M2', 'M4'], ['M5', 'M6'], ['M7']];
const START = ['M0-00', 'M0-01', 'M0-03'];
const EXTRA = ['M0-02', 'M0-04', 'M0-05', 'M8-01', 'M8-02', 'M9-01', 'M9-02', 'M0-06', 'M8-04', 'M9-04'];

export function curriculum(content) {
  const byMod = {};
  content.lessons.forEach(l => { (byMod[l.mod] = byMod[l.mod] || []).push(l.id); });
  const order = [...START];
  let extraI = 0, count = 0;
  for (const pair of PAIRS) {
    const qs = pair.map(m => [...(byMod[m] || [])]);
    while (qs.some(q => q.length)) {
      for (const q of qs) {
        if (q.length) { order.push(q.shift()); count++; }
        if (count % 6 === 0 && extraI < EXTRA.length) order.push(EXTRA[extraI++]);
      }
    }
  }
  while (extraI < EXTRA.length) order.push(EXTRA[extraI++]);
  const all = new Set(order);
  content.lessons.forEach(l => { if (!all.has(l.id)) order.push(l.id); });
  return order.filter((id, i) => order.indexOf(id) === i && content.lessons.some(l => l.id === id));
}

// Lezioni che entrano nel ripasso: solo teoria dei moduli 1-7 (niente metodo, mappe, checklist).
export const NO_REVIEW_KINDS = ['mappa', 'checklist', 'metodo'];
export const isCoreMod = m => /^M[1-7]$/.test(m || '');
export const isStudyLesson = l => !!l && isCoreMod(l.mod) && !NO_REVIEW_KINDS.includes(l.kind);

export function unlockedModules(content, s) {
  const set = new Set();
  content.lessons.forEach(l => { if (isStudyLesson(l) && s.lessons[l.id]?.readAt) set.add(l.mod); });
  return set;
}

// Un quesito/flashcard è "pronto" solo se la sua lezione è stata studiata.
// fresh=true: per i nuovi serve che sia stata studiata almeno dal giorno prima (prima studi, poi richiami).
export function itemReady(it, s, d = today(), fresh = false) {
  if (it.lesson === 'metodo' || (it.mod && !isCoreMod(it.mod))) return false;
  if (it.novita) return true;
  if (!it.lesson) return false;
  const r = s.lessons[it.lesson]?.readAt;
  return !!r && (!fresh || r < d);
}

export function allItems(content, s) {
  const quiz = [...content.quiz, ...(s.genQuiz || [])].map(q => ({ ...q, type: 'quiz' }));
  const cards = content.cards.map(c => ({ ...c, type: 'card' }));
  const nov = (content.aggiornamenti?.items || []).concat(s.novitaLocal || [])
    .filter(n => n.flashcard?.f).map(n => ({ id: 'NV-' + (n.id || n.titolo), f: n.flashcard.f, b: n.flashcard.b, type: 'card', novita: true }));
  return [...quiz, ...cards, ...nov].filter(it => it.lesson !== 'metodo');
}

// Mappe di sintesi: riproposte quando il modulo è (quasi) completato.
export function mapReviews(content, s) {
  const out = [];
  for (const m of content.modules) {
    if (!isCoreMod(m.id)) continue;
    const study = content.lessons.filter(l => l.mod === m.id && isStudyLesson(l));
    const read = study.filter(l => s.lessons[l.id]?.readAt).length;
    if (!study.length || read / study.length < 0.8) continue;
    if (s.mapFinal?.[m.id]) continue;
    out.push({ mod: m.id, read, total: study.length });
  }
  return out;
}

// Coda del ripasso misto di oggi: dovuti + nuovi dai moduli sbloccati (interleaving)
export function reviewQueue(content, s, { limitNew } = {}) {
  const d = today();
  const unlocked = unlockedModules(content, s);
  const items = allItems(content, s);
  const due = items.filter(it => isDue(s.items[it.id], d) && itemReady(it, s, d));
  const introducedToday = s.days[d]?.newIntro || 0;
  const maxNew = Math.max(0, (limitNew ?? s.settings.quizNewPerDay) - introducedToday);
  const fresh = items.filter(it => !s.items[it.id] && itemReady(it, s, d, true)).slice(0, 400);
  // mescola i nuovi per modulo per avere interleaving
  const byMod = {};
  fresh.forEach(it => { const k = it.mod || 'card'; (byMod[k] = byMod[k] || []).push(it); });
  const mods = Object.keys(byMod);
  const news = [];
  let i = 0;
  while (news.length < maxNew && mods.some(m => byMod[m].length)) {
    const m = mods[i++ % mods.length];
    if (byMod[m].length) news.push(byMod[m].splice(Math.floor(Math.random() * byMod[m].length), 1)[0]);
  }
  return { due, news };
}

export function lessonPace(content, s) {
  const read = content.lessons.filter(l => s.lessons[l.id]?.readAt).length;
  const remaining = content.lessons.length - read;
  const exam = s.settings.examDate;
  const target = addDays(exam, -45); // ultime 6 settimane: solo ripasso e simulazioni
  const daysLeft = Math.max(1, daysBetween(today(), target));
  const studyDaysPerWeek = (s.settings.studyDays || []).length || 6;
  const studyDaysLeft = Math.max(1, Math.round(daysLeft * studyDaysPerWeek / 7));
  const auto = Math.max(1, Math.ceil(remaining / studyDaysLeft));
  const perDay = s.settings.newPerDay > 0 ? s.settings.newPerDay : auto;
  return { read, remaining, total: content.lessons.length, perDay, auto, daysToExam: daysBetween(today(), exam), target };
}

export function todayPlan(content, s) {
  const d = today();
  const order = curriculum(content);
  const pace = lessonPace(content, s);
  const doneToday = content.lessons.filter(l => s.lessons[l.id]?.readAt === d).length;
  const nextNew = order.filter(id => !s.lessons[id]?.readAt).slice(0, Math.max(0, pace.perDay - doneToday));
  const lessonReviews = content.lessons.filter(l => isStudyLesson(l) && s.lessons[l.id]?.next && s.lessons[l.id].next <= d && s.lessons[l.id].readAt !== d);
  const maps = mapReviews(content, s);
  const { due, news } = reviewQueue(content, s);
  const unlocked = unlockedModules(content, s);
  const lastScritto = s.scritto.length ? s.scritto[s.scritto.length - 1].date : null;
  const lastOrale = s.orale.length ? s.orale[s.orale.length - 1].date : null;
  const lastSim = s.sims.length ? s.sims[s.sims.length - 1].date : null;
  const studyDay = (s.settings.studyDays || []).includes(new Date().getDay() === 0 ? 7 : new Date().getDay());
  const weekly = [];
  const coreUnlocked = [...unlocked].filter(m => /^M[1-7]$/.test(m)).length;
  if (coreUnlocked >= 1 && (!lastOrale || daysBetween(lastOrale, d) >= 4)) weekly.push({ kind: 'orale', label: 'Un caso concreto per l\'orale', why: 'Due volte a settimana: allena il trasferimento della norma all\'azione (5 passi).' });
  if (coreUnlocked >= 2 && (!lastScritto || daysBetween(lastScritto, d) >= 7)) weekly.push({ kind: 'scritto', label: 'Un quesito della prova scritta (35 minuti)', why: 'Una volta a settimana: scrittura a tempo con le quattro mosse.' });
  if (coreUnlocked >= 3 && (!lastSim || daysBetween(lastSim, d) >= 14)) weekly.push({ kind: 'sim', label: 'Simulazione a tempo', why: 'Ogni due settimane: misura i progressi e abitua alla pressione del tempo.' });
  const minutes = Math.round((due.length + news.length) * 0.6 + nextNew.length * 25 + lessonReviews.length * 8);
  return { pace, nextNew, lessonReviews, maps, due, news, weekly, minutes, studyDay, order };
}

export function areaStats(content, s) {
  const out = {};
  for (const a of Object.keys(content.areas)) out[a] = { n: 0, ok: 0, seen: 0, mastered: 0, total: 0 };
  [...content.quiz, ...(s.genQuiz || [])].forEach(q => {
    const st = out[q.area]; if (!st) return;
    st.total++;
    const r = s.items[q.id];
    if (r) { st.seen++; st.n += r.h.length; st.ok += r.h.reduce((a, b) => a + b, 0); if (r.iv >= 21) st.mastered++; }
  });
  return out;
}


// ---- Piano del giorno a tappe, in base al tempo che hai ----
export const MINUTI = [15, 30, 60];
const giorniDa = (arr, d) => (arr && arr.length ? daysBetween(arr[arr.length - 1].date, d) : 99);

export function provaDelGiorno(s, lunga) {
  const d = today();
  const c = [
    { k: 'inglese', t: 'Un testo in inglese', p: '5 domande, 12 minuti. Vale fino a 20 punti su 100 allo scritto.', href: '#/inglese', x: giorniDa(s.inglese, d) / 4 },
    { k: 'orale', t: 'Un caso per l\'orale', p: '3 minuti per pensare, 5 per rispondere ad alta voce.', href: '#/orale', x: giorniDa(s.orale, d) / 4 - 0.01 },
  ];
  if (lunga) {
    c.push({ k: 'scritto', t: 'Un quesito dello scritto', p: '30 minuti a tempo, poi la griglia vera da 16 punti.', href: '#/scritto', x: giorniDa(s.scritto, d) / 7 });
    c.push({ k: 'sim', t: 'Simulazione da 50 quesiti', p: '75 minuti, ripartizione del bando.', href: '#/sim', x: giorniDa(s.sims, d) / 14 });
  }
  return c.sort((a, b) => b.x - a.x)[0];
}

export function tappe(content, s, plan = todayPlan(content, s)) {
  const d = today(), g = s.days[d] || {}, min = s.settings.minutiOggi || 30;
  const L = id => content.lessons.find(l => l.id === id);
  const out = [];
  out.push({ k: 'lampo', t: 'Riscaldamento lampo', p: 'Un minuto su chi decide, numeri, norme e autori.', min: 2, href: '#/palestra', done: (g.lampo || 0) > 0 });
  const obiettivo = min === 15 ? 20 : min === 30 ? 12 : 25, coda = plan.due.length + plan.news.length;
  if (coda || g.ans) out.push({ k: 'ripasso', t: 'Ripasso misto', p: coda ? `${plan.due.length} da consolidare, ${plan.news.length} nuovi` : 'Coda vuota', min: Math.max(3, Math.round(Math.min(coda, obiettivo) * 0.6)), href: `#/ripasso?n=${obiettivo}`, done: !coda || (g.ripasso || 0) >= obiettivo });
  const pr = min >= 60 ? provaDelGiorno(s, true) : null, lunga = pr && !g.prova && (pr.k === 'scritto' || pr.k === 'sim');
  if (min >= 60 && !lunga) {
    const r = plan.lessonReviews[0];
    if (r && !(g.reviews > 0)) out.push({ k: 'richiamo', t: 'Richiama una lezione', p: r.title, min: 6, href: `#/lezione/${r.id}?ripasso`, done: false });
    else if (g.reviews > 0) out.push({ k: 'richiamo', t: 'Richiama una lezione', p: 'Fatto', min: 6, href: '#/percorso', done: true });
  }
  if (min >= 30 && !lunga) {
    const nx = curriculum(content).find(id => !s.lessons[id]?.readAt), l = nx && L(nx);
    if ((g.lessons || 0) > 0) out.push({ k: 'lezione', t: 'Lezione nuova', p: 'Fatta', min: 25, href: '#/percorso', done: true });
    else if (l) out.push({ k: 'lezione', t: 'Lezione nuova', p: l.title, min: Math.max(5, Math.round((content.ext?.[nx] || l.words) / 180)), href: `#/lezione/${nx}`, done: false });
  }
  if (pr) out.push({ k: 'prova', t: g.prova ? 'Prova del giorno' : pr.t, p: g.prova ? 'Fatta' : pr.p, min: pr.k === 'sim' ? 75 : pr.k === 'scritto' ? 30 : 12, href: pr.href, done: !!g.prova });
  return out;
}
export const prossimaTappa = (content, s) => tappe(content, s).find(t => !t.done);
