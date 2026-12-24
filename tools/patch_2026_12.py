"""Correzioni dicembre 2026: formato reale delle prove (DM 194/2022 artt. 6-9, DDG 2788/2023) e L. 182/2025 (21-nonies: 6 mesi)."""
import json,re
def sub(t,a,b,n=None):
    assert a in t, a[:70]
    return t.replace(a,b) if n is None else t.replace(a,b,n)
E='content/estese/'
def f(p,pairs):
    t=open(p,encoding='utf8').read()
    for a,b in pairs: t=sub(t,a,b)
    open(p,'w',encoding='utf8').write(t)
f(E+'M5-03.md',[('comunque **non superiore a 12 mesi** dall\'adozione','comunque **non superiore a 6 mesi** dall\'adozione'),
 ('(termine ridotto da 18 a 12 mesi dal D.L. 77/2021)','(erano 18 mesi, ridotti a 12 dal D.L. 77/2021 e a **6** dalla **L. 182/2025**, art. 1, in vigore dal 18/12/2025)'),
 ("annullamento d'ufficio, 12 mesi","annullamento d'ufficio, 6 mesi"),("annullamento d'ufficio (12 mesi)","annullamento d'ufficio (6 mesi)"),
 ('a) 6 mesi; b) 12 mesi; c) 18 mesi; d) 5 anni. *(b)*','a) 6 mesi; b) 12 mesi; c) 18 mesi; d) 5 anni. *(a; L. 182/2025, prima erano 12)*')])
f(E+'M5-08.md',[('(12 mesi se ha attribuito vantaggi economici)','(6 mesi se ha attribuito vantaggi economici, dopo la L. 182/2025)')])
f(E+'M5-12.md',[('non oltre **12 mesi**','non oltre **6 mesi** (L. 182/2025; prima 12)'),('il limite dei **12 mesi** (non più 18)','il limite dei **6 mesi** (non più 12 né 18: L. 182/2025)'),("12 mesi annullamento d'ufficio","6 mesi annullamento d'ufficio")])
f('content/mappe.json',[("annullamento d'ufficio entro 12 mesi","annullamento d'ufficio entro 6 mesi (L. 182/2025)")])
f(E+'M4-01.md',[('Rinnovo per il triennio successivo, con aumenti e code normative ⚠️ verifica lo stato di sottoscrizione e i contenuti al momento dell\'esame','Sottoscritto in via definitiva il **23 dicembre 2025**: aumenti e alcune modifiche; per quanto non disciplinato continua ad applicarsi il CCNL 2019-21 (18/1/2024). Per i **dirigenti** (Area Istruzione e Ricerca) il CCNL 2022-24 è stato firmato il **6 agosto 2026**')])

P='content/content.json'; c=json.load(open(P,encoding='utf8'))
L={l['id']:l for l in c['lessons']}
def lf(i,pairs):
    for a,b in pairs: L[i]['md']=sub(L[i]['md'],a,b)
lf('M0-00',[('**un quesito scritto** (35 minuti)','**un quesito scritto** (30 minuti)')])
lf('M0-01',[
 ("Al termine viene pubblicata la banca dati ufficiale (nel 2017: 4.000 quesiti; nel 2023: analoga logica).","Nel bando 2023: 50 quesiti in 75 minuti, sei per ciascuna delle aree A-H e due per l'area I; 1 punto per risposta esatta, 0 per errore o risposta omessa. La banca dati **non** viene pubblicata (art. 6 D.M. 194/2022)."),
 ("Il punteggio non concorre al voto finale.","Il punteggio non concorre al voto finale. In Veneto, nel 2024, l'ultimo ammesso aveva 35/50."),
 ("5 quesiti a risposta aperta, di cui 2 in lingua inglese (livello B2), da svolgere in 180 minuti. Verte sulle aree tematiche del programma (art. 10).","Al computer, 180 minuti: **5 quesiti a risposta aperta** (massimo 16 punti ciascuno) **più 2 quesiti in inglese**, ognuno con un testo di livello B2 e 5 domande a risposta multipla (2 punti l'una, massimo 20 in tutto). Le aree sono quelle dell'art. 7 c. 2."),
 ("Minimo 70/100 (i due quesiti in inglese pesano complessivamente fino a 20 punti).","Minimo 70/100. L'inglese vale 20 punti: con 18/20 in inglese bastano 52/80 sugli aperti."),
 ("Le aree tematiche del programma (art. 10, D.M. 194/2022)","Le aree tematiche del programma (art. 7 c. 2, D.M. 194/2022)")])
i=L['M0-01']['md']; L['M0-01']['md']=re.sub(r"\| Prova orale \|.*?\| Minimo 70/100\. \|","| Prova orale | Colloquio sulle aree del programma con un **caso** sulla funzione dirigenziale (massimo **82** punti); verifica di informatica e TIC (massimo **6**); lettura e traduzione di un testo e conversazione in **inglese** B2 (massimo **12**). Nel 2023: almeno 30 minuti. | Minimo 70/100. |",i,flags=re.S)
assert L['M0-01']['md']!=i
lf('M0-03',[("(5 quesiti aperti in 180 minuti, 36 minuti a quesito, due in inglese)","(5 quesiti aperti più 2 testi in inglese in 180 minuti: circa 30 minuti a quesito aperto)"),("un quesito aperto a settimana svolto in 35 minuti","un quesito aperto a settimana svolto in 30 minuti")])
lf('M0-04',[("scritto 5 quesiti di cui 2 in inglese","scritto 5 quesiti aperti più 2 quesiti di comprensione in inglese")])
lf('M0-05',[("annullamento d'ufficio entro 12 mesi","annullamento d'ufficio entro 6 mesi (L. 182/2025)"),("5 quesiti (2 in inglese), 180 minuti, minimo 70/100","5 aperti (16 punti l'uno) + 2 testi in inglese (10 domande, 20 punti), 180 minuti, minimo 70/100")])
for k in ('M5-007','M5-03','M5-08','M5-12'): L[k]['md']=L[k]['md'].replace('entro 12 mesi','entro 6 mesi').replace('non oltre 12 mesi','non oltre 6 mesi').replace('Non oltre 12 mesi','Non oltre 6 mesi')
L['M8-01']['md']="""La prova scritta (art. 7 D.M. 194/2022) si svolge **al computer** e dura **180 minuti**. È fatta di due parti che si allenano in modo diverso.

| Parte | Che cosa chiede | Punti | Tempo consigliato |
| :-: | :-: | :-: | :-: |
| 5 quesiti a risposta aperta | Un tema delle aree del programma, da trattare dal punto di vista del dirigente | 16 ciascuno, 80 in tutto | 30 minuti ciascuno |
| 2 quesiti in inglese | Un testo di livello B2 con 5 domande a risposta multipla, sulle aree D (ambienti di apprendimento) e I (sistemi educativi UE) | 10 ciascuno, 20 in tutto | 10-12 minuti ciascuno |

Si passa con **70/100**. I conti aiutano a decidere dove investire: con 18/20 in inglese bastano 52/80 sui quesiti aperti, cioè poco più di 10 su 16 a quesito. Con 10/20 in inglese ne servono 60/80, cioè 12 su 16. L'inglese è la parte che si migliora più in fretta.

### Come correggono

La griglia usata nel 2024 da più commissioni (fra cui la Lombardia) distribuisce così i 16 punti:

| Criterio | Punti |
| :-: | :-: |
| Conoscenza della materia, collegata a funzioni, competenze e responsabilità del dirigente | 6 |
| Inquadramento normativo pertinente | 4 |
| Aderenza alla traccia e organizzazione della risposta | 3 |
| Correttezza ed efficacia linguistica | 3 |

Le griglie possono cambiare da una regione all'altra: la Campania, per esempio, ha usato quattro criteri da 4 punti. Ma il messaggio è lo stesso: la norma da sola vale un quarto del voto, il resto lo fanno il ruolo del dirigente e il modo in cui rispondi.

### Che cosa è uscito nel 2024

Prova ordinaria: competenze del dirigente nella gestione amministrativo-contabile, permessi brevi di docenti e ATA, attività di potenziamento e relativo trattamento economico, formazione in servizio, costituzione delle reti di scuole. Altri quesiti pubblicati dal Ministero riguardano l'ammissione all'esame di Stato, il curriculum dello studente, il CLIL nei tecnici, gli esami di idoneità nel primo ciclo e l'individuazione dei docenti di educazione civica.

:::attenzione
Sono temi **stretti e operativi**, non grandi temi generali. Chi aveva preparato solo "l'autonomia" o "la leadership" si è trovato scoperto sui permessi brevi. Durante la prova si possono consultare solo leggi e atti con forza di legge, non commentati.
:::

Il quesito aperto resta la richiesta di dimostrare che ragioni da dirigente: conosci la norma, sai a chi competono le decisioni e sai tradurla in azioni verificabili."""
L['M8-01']['words']=len(L['M8-01']['md'].split())
lf('M8-02',[("Primi 10 minuti: leggi tutti e cinque i quesiti e decidi l'ordine.","Primi 5 minuti: leggi tutti i quesiti e decidi l'ordine. Un'idea che funziona: fai subito i due testi in inglese (20-25 minuti), a mente fresca, e metti al sicuro i loro punti."),
 ("Per ogni quesito in italiano: 3 minuti di scaletta, 28-30 di scrittura, 2-3 di rilettura. Non di più.","Per ogni quesito aperto: 3 minuti di scaletta, 24-25 di scrittura, 2 di rilettura. 30 minuti in tutto, non di più."),
 ("Tieni 15 minuti finali","Tieni 5 minuti finali")])
lf('M8-04',[("scrivilo in 35 minuti","scrivilo in 30 minuti"),("Allena la mano: la prova è a penna, su carta. Scrivere per tre ore di seguito è anche una prova fisica; abituati per tempo a produrre a mano, non solo a tastiera.","Allena la tastiera: la prova è **al computer** (nel 2024 era così in tutte le sedi). Scrivi direttamente a schermo, senza correttore ortografico e senza copia-incolla da appunti; tre ore di concentrazione sono anche una prova fisica, quindi fai almeno due o tre simulazioni intere.")])
lf('M9-01',[("(art. 11 D.M. 194/2022)","(art. 8 D.M. 194/2022)")])
L['M9-01']['md']+="""

### I punti dell'orale

| Parte | Punti massimi |
| :-: | :-: |
| Colloquio sulle materie e **caso** sulla funzione dirigenziale | 82 |
| Lingua inglese B2: lettura e traduzione di un testo, conversazione | 12 |
| Informatica e tecnologie dell'informazione e della comunicazione | 6 |

Si passa con 70/100. Senza inglese e informatica si arriva al massimo a 82: chi li trascura deve essere quasi perfetto sul colloquio. Nel 2023 la prova durava almeno 30 minuti."""
for q in c['quiz']:
    if q['id'] in ('Q705','Q732','X702'):
        assert q['o'][0]=='12 mesi' and q['c']==0
        q['o']=['6 mesi']+['12 mesi' if o=='6 mesi' else o for o in q['o'][1:]]
        if '12 mesi' not in q['o']: q['o'][3]='12 mesi'
        q['e']="Art. 21-nonies L. 241/1990: illegittimità, interesse pubblico attuale, termine ragionevole e comunque non oltre 6 mesi per autorizzazioni e vantaggi economici (L. 182/2025, in vigore dal 18/12/2025)."
        q['t']="Erano 18 mesi, poi 12 (D.L. 77/2021), oggi 6: manuali e banche dati vecchi riportano ancora 12."
        print(q['o'])
# Q732 e X702 duplicano Q705
c['quiz']=[q for q in c['quiz'] if q['id'] not in ('Q732',)]
for k in c['cards']:
    if k['id']=='K016': k['b']=k['b'].replace("entro 12 mesi","entro 6 mesi (L. 182/2025)")
    if k['id']=='K032': k['b']="5 quesiti aperti (16 punti l'uno) + 2 testi in inglese B2 con 5 domande chiuse ciascuno (20 punti) · 180 minuti · minimo 70/100."
for fl in c['flash']:
    s=json.dumps(fl,ensure_ascii=False)
    if '12 mesi per pentirsi' in s: c['flash'][c['flash'].index(fl)]=json.loads(s.replace('12 mesi per pentirsi','6 mesi per pentirsi'))
json.dump(c,open(P,'w',encoding='utf8'),ensure_ascii=False,separators=(', ',': '))
