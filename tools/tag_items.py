"""Assegna a ogni quiz e flashcard la lezione di provenienza (campo 'lesson').
Similarità TF-IDF tra il testo dell'item e il testo delle lezioni (sintesi + lezione completa)."""
import json, os, re, sys
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity

P = 'content/content.json'
c = json.load(open(P))
EST = 'content/estese'
alias = json.load(open(f'{EST}/_alias.json')) if os.path.exists(f'{EST}/_alias.json') else {}
STOP = "il lo la i gli le un uno una di a da in con su per tra fra e o ma che non si del della dei delle degli al alla ai alle allo nel nella nei nelle sul sulla è sono come anche più entro dal dalla quale quali cui essere ha hanno art comma c l d lgs n".split()

def ltext(l):
    t = l['md']
    f = f"{EST}/{l['id']}.md"
    if os.path.exists(f): t += '\n' + open(f).read()
    return t

def eligible(l):
    return re.match(r'^M[1-7]$', l['mod']) and l.get('kind') not in ('mappa', 'checklist')

lessons = [l for l in c['lessons'] if eligible(l)]
docs = [l['title'] + ' ' + l['title'] + '\n' + ltext(l) for l in lessons]
METHOD = re.compile(r'prova scritta|caso orale|4 mosse|quattro mosse|5 passi|cinque passi|Concorso DS|metodo di studio', re.I)

def itext(x):
    if 'q' in x: return ' '.join([x['q'], ' '.join(x.get('o', [])), x.get('e', '')])
    return x['f'] + ' ' + x['b']

vec = TfidfVectorizer(stop_words=STOP, ngram_range=(1, 2), sublinear_tf=True, min_df=1, token_pattern=r'(?u)\b[\w\.\-/]{2,}\b')
M = vec.fit_transform(docs)
stats = {}
for kind in ('quiz', 'cards'):
    for x in c[kind]:
        if kind == 'cards' and METHOD.search(x['f'] + ' ' + x['b'][:80]):
            x['lesson'] = 'metodo'; x['mod'] = 'M0'; stats['metodo'] = stats.get('metodo', 0) + 1; continue
        v = vec.transform([itext(x)])
        sims = cosine_similarity(v, M)[0]
        cand = [i for i, l in enumerate(lessons) if kind == 'cards' or l['mod'] == x.get('mod')]
        if not cand: cand = list(range(len(lessons)))
        best = max(cand, key=lambda i: sims[i])
        x['lesson'] = lessons[best]['id']
        if kind == 'cards': x['mod'] = lessons[best]['mod']
        stats[x['lesson']] = stats.get(x['lesson'], 0) + 1
json.dump(c, open(P, 'w'), ensure_ascii=False, separators=(', ', ': '))
print(sorted(stats.items()))
