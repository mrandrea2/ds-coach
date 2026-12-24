"""Estrae i quesiti a risposta multipla in fondo alle lezioni estese e li aggiunge alla banca (id Exxx).
La spiegazione e' la frase della lezione piu' vicina a domanda + risposta corretta."""
import re, glob, json, os
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity
P='content/content.json'
c=json.load(open(P,encoding='utf8'))
mods={m['id']:m for m in c['modules']}; less={l['id']:l for l in c['lessons']}
c['quiz']=[q for q in c['quiz'] if not q['id'].startswith('E')]
clean=lambda s: re.sub(r'\s+',' ',re.sub(r'[*_`]|⚠️','',s)).strip()
norm=lambda s: re.sub(r'\W+',' ',s.lower()).strip()
seen={norm(q['q']) for q in c['quiz']}
out=[];skipped=[]
A2={'M2-04','M2-06','M2-07','M2-08'}; A3={'M3-04','M3-05','M3-07','M3-08','M3-09','M3-11'}
AREA=lambda i: (6 if i in A2 else 3) if i[:2]=='M2' else (4 if i in A3 else 2) if i[:2]=='M3' else {'M1':1,'M4':5,'M5':7,'M6':8,'M7':9}[i[:2]]
for f in sorted(glob.glob('content/estese/*.md')):
    lid=os.path.basename(f)[:-3]
    if lid not in less: skipped.append((lid,'no lesson')); continue
    t=open(f,encoding='utf8').read(); i=t.find("### Domande d'esame"); body=t[:i]; sec=t[i:]
    sec=sec.split('**Quesiti aperti')[0]
    # frasi della lezione
    sents=[]
    for b in body.split('\n'):
        b=b.strip()
        if not b or b.startswith(('#',':::','|:','| :')): continue
        if b.startswith('|'):
            r=clean(' · '.join(x.strip() for x in b.strip('|').split('|'))); 
            if len(r)>30: sents.append(r); 
            continue
        b=clean(re.sub(r'^[-\d.]+\s','',b))
        for x in re.split(r'(?<=[.;])\s+(?=[A-ZÈ"«])',b):
            if len(x)>35: sents.append(x)
    qs=re.findall(r'^\d+\.\s+(.+)$',sec,re.M)
    for k,line in enumerate(qs,1):
        m=re.match(r'(.+?)[:?]?\s*a\)\s*(.+?);?\s*b\)\s*(.+?);?\s*c\)\s*(.+?);?\s*d\)\s*(.+?)\s*\*\(([a-d])\)?(.*)$',line)
        if not m: skipped.append((lid,line[:150])); continue
        q=clean(m[1]); punct='?' if re.search(r'\?\s*a\)',line) else ':'
        o=[clean(x).rstrip('.;') for x in m.groups()[1:5]]; ci='abcd'.index(m[6]); note=clean(m[7]).strip('();, *').strip()
        if norm(q+punct) in seen: skipped.append((lid,'dup '+q)); continue
        seen.add(norm(q))
        v=TfidfVectorizer(ngram_range=(1,2),sublinear_tf=True); X=v.fit_transform(sents+[q+' '+o[ci]+' '+o[ci]])
        sim=cosine_similarity(X[-1],X[:-1])[0]; j=sim.argmax(); ok=sum(w in sents[j].lower() for w in re.findall(r'\w{5,}',o[ci].lower()))>=1; e=sents[j] if (sim[j]>.3 or (sim[j]>.2 and ok)) else ''
        if len(e)>330: e=e[:330].rsplit(' ',1)[0]+'…'
        out.append({'id':f'E{lid}-{k}'.replace('E','E',1),'area':AREA(lid),'mod':less[lid]['mod'],'q':q+punct,'o':o,'c':ci,'e':(note[0].upper()+note[1:]+'. ' if note else '')+(('Dalla lezione: «'+e+'»') if e else ''),'t':'','lesson':lid,'_s':float(sim[j])})
for x in out:
    x.pop('_s')
    if not x['e']: x['e']='Ripassa la lezione «'+less[x['lesson']]['title']+'».'
# quesiti nuovi sullo stile della preselettiva 2024
new=[]
for f in sorted(glob.glob('tools/extra/quiz_n24_*.txt')):
    for r in open(f,encoding='utf8').read().splitlines():
        if not r.strip() or r.startswith('#'): continue
        p=[y.strip() for y in r.split('|')]; assert len(p)==9,(len(p),r[:90])
        assert p[0] in less,p[0]; assert len(set(p[3:7]))==4,r
        new.append({'id':f'N{len(new)+1:03d}','area':int(p[1]),'mod':less[p[0]]['mod'],'q':p[2],'o':p[3:7],'c':0,'e':p[7],'t':p[8],'lesson':p[0],'s24':True})
c['quiz']=[q for q in c['quiz'] if not re.match(r'N\d{3}$',q['id'])]
# elimina i quasi-doppioni (stessa domanda e stessa risposta)
allq=c['quiz']+new+out
v=TfidfVectorizer(sublinear_tf=True); X=v.fit_transform([q['q']+' '+q['o'][q['c']] for q in allq]); S=cosine_similarity(X)
drop=set()
for a in range(len(allq)):
    for b in range(a+1,len(allq)):
        if S[a,b]>.82 and b not in drop and a not in drop:
            k=b if not allq[b].get('s24') else a
            drop.add(k); print('doppione',round(float(S[a,b]),2),allq[a]['id'],'~',allq[b]['id'],'| via',allq[k]['id'],'|',allq[k]['q'][:80])
c['quiz']=[q for i,q in enumerate(allq) if i not in drop]
import collections
print(len(c['quiz']),collections.Counter(q['area'] for q in c['quiz']),collections.Counter(q['id'][0] for q in c['quiz']))
json.dump(c,open(P,'w',encoding='utf8'),ensure_ascii=False,separators=(', ',': '))
