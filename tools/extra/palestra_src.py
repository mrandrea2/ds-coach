import json
ORG="""Dirigente scolastico
definisce gli indirizzi per l'elaborazione del PTOF|c. 14 L. 107/2015
assegna i docenti alle classi|art. 25 D.lgs. 165/2001, art. 396 TU
firma i contratti e svolge l'attività negoziale|art. 44 D.I. 129/2018
predispone il programma annuale|art. 5 D.I. 129/2018
è titolare delle relazioni sindacali d'istituto|art. 25 D.lgs. 165/2001
è datore di lavoro ai fini della sicurezza|art. 2 D.lgs. 81/2008
convoca e presiede il Collegio dei docenti|art. 7 TU
autorizza la libera professione dei docenti|art. 508 TU
impartisce al DSGA le direttive di massima|art. 25 c. 5 D.lgs. 165/2001
emana il decreto di costituzione del GLO|D.lgs. 66/2017
decreta la variazione di bilancio per entrate finalizzate|art. 10 c. 5 D.I. 129/2018
Collegio dei docenti
elabora il PTOF|art. 3 DPR 275/1999
adotta i libri di testo|art. 7 TU
delibera la suddivisione dell'anno in trimestri o quadrimestri|art. 7 TU
elegge i docenti del Comitato di valutazione (due dei tre)|c. 129 L. 107/2015
approva il piano annuale delle attività dei docenti|art. 28 CCNL 2006/09
delibera i criteri di valutazione degli apprendimenti e del comportamento|D.lgs. 62/2017
delibera il piano di formazione dei docenti|c. 124 L. 107/2015
individua le funzioni strumentali al PTOF|art. 33 CCNL 2006/09
approva il Piano per l'inclusione proposto dal GLI|D.lgs. 66/2017
Consiglio di istituto
approva il PTOF|art. 3 DPR 275/1999
approva il programma annuale|art. 5 D.I. 129/2018
approva il conto consuntivo|art. 23 D.I. 129/2018
adotta il regolamento di istituto|art. 10 TU
adatta il calendario scolastico alle esigenze ambientali|art. 10 TU
indica i criteri generali per la formazione delle classi|art. 10 TU
delibera i criteri per i viaggi di istruzione|art. 10 TU
fissa la consistenza massima del fondo economale|art. 21 D.I. 129/2018
delibera sull'accettazione di donazioni e legati|art. 45 D.I. 129/2018
delibera i criteri e i limiti per l'attività negoziale oltre 10.000 euro|art. 45 c. 2 D.I. 129/2018
delibera l'adesione a reti di scuole|art. 45 D.I. 129/2018
delibera le sanzioni di allontanamento oltre 15 giorni|art. 4 DPR 249/1998
Giunta esecutiva
propone al Consiglio il programma annuale|art. 5 D.I. 129/2018
prepara i lavori del Consiglio di istituto|art. 10 TU
cura l'esecuzione delle delibere del Consiglio|art. 10 TU
DSGA
predispone il conto consuntivo entro il 15 marzo|art. 23 D.I. 129/2018
gestisce il fondo economale per le minute spese|art. 21 D.I. 129/2018
è consegnatario dei beni inventariati|art. 30 D.I. 129/2018
propone il piano delle attività del personale ATA|CCNL
firma i mandati di pagamento insieme al dirigente|art. 17 D.I. 129/2018
Consiglio di classe
redige il PDP dell'alunno con DSA|L. 170/2010, D.M. 5669/2011
delibera l'ammissione alla classe successiva|D.lgs. 62/2017, DPR 122/2009
delibera l'allontanamento dell'alunno fino a 15 giorni|art. 4 DPR 249/1998
elabora il documento del 15 maggio|art. 17 D.lgs. 62/2017
Comitato di valutazione
esprime il parere sul superamento dell'anno di prova|c. 129 L. 107/2015
GLO
elabora e approva il PEI|D.lgs. 66/2017
Revisori dei conti
esprimono il parere di regolarità contabile sul programma annuale|art. 5 D.I. 129/2018
certificano la compatibilità dei costi della contrattazione d'istituto|art. 40-bis D.lgs. 165/2001
Ufficio scolastico regionale
irroga le sanzioni superiori alla competenza del dirigente (UPD)|art. 55-bis D.lgs. 165/2001
valuta il dirigente scolastico e gli assegna l'incarico|artt. 19 e 25 D.lgs. 165/2001
nomina il commissario ad acta se il programma annuale non è approvato|art. 6 D.I. 129/2018
Regione
approva il calendario scolastico|D.lgs. 112/1998
approva il piano di dimensionamento della rete scolastica|D.lgs. 112/1998
Ente locale
fornisce e mantiene gli edifici scolastici|L. 23/1996"""
ORGS=['Dirigente scolastico','Collegio dei docenti','Consiglio di istituto','Giunta esecutiva','DSGA','Consiglio di classe','Comitato di valutazione','GLO','Revisori dei conti','Ufficio scolastico regionale','Regione','Ente locale']
chi=[];cur=None
for r in ORG.split('\n'):
    if r in ORGS: cur=r; continue
    t,n=r.split('|'); chi.append({'id':f'PC{len(chi)+1}','t':t,'a':cur,'n':n})
NUM="""Termine per approvare il programma annuale|31 dicembre|30 novembre;31 gennaio;31 ottobre
Proposta del programma annuale al Consiglio|30 novembre|31 ottobre;31 dicembre;15 dicembre
Verifica del programma annuale da parte del Consiglio|30 giugno|31 maggio;31 agosto;30 aprile
Conto consuntivo: predisposizione del DSGA|15 marzo|30 aprile;31 marzo;15 aprile
Conto consuntivo: approvazione del Consiglio|30 aprile|31 maggio;15 aprile;30 giugno
Fondo di riserva, percentuale massima della dotazione ordinaria|10%|5%;15%;20%
Esercizio provvisorio della scuola, limite mensile|1/12|1/10;1/6;1/4
Ricognizione dei beni inventariati|ogni 5 anni|ogni 10 anni;ogni 3 anni;ogni anno
Affidamento diretto, servizi e forniture: sotto|140.000 euro|150.000 euro;40.000 euro;215.000 euro
Affidamento diretto, lavori: sotto|150.000 euro|140.000 euro;200.000 euro;1.000.000 euro
Procedimento amministrativo, termine generale|30 giorni|60 giorni;90 giorni;20 giorni
Preavviso di rigetto: tempo per le osservazioni|10 giorni|15 giorni;30 giorni;5 giorni
Annullamento d'ufficio che attribuisce vantaggi economici: entro|6 mesi|12 mesi;18 mesi;3 mesi
Accesso agli atti: silenzio-rigetto dopo|30 giorni|60 giorni;90 giorni;10 giorni
Ricorso al TAR|60 giorni|120 giorni;30 giorni;90 giorni
Ricorso straordinario al Presidente della Repubblica|120 giorni|60 giorni;90 giorni;180 giorni
Contestazione disciplinare dalla notizia dei fatti|30 giorni|20 giorni;60 giorni;10 giorni
Preavviso minimo per l'audizione disciplinare|20 giorni|10 giorni;30 giorni;15 giorni
Conclusione del procedimento disciplinare|120 giorni|90 giorni;60 giorni;180 giorni
Sospensione cautelare per falsa presenza in flagranza|48 ore|24 ore;72 ore;5 giorni
Notifica al Garante di una violazione dei dati|72 ore|48 ore;24 ore;5 giorni
Durata del Consiglio di istituto|3 anni|1 anno;5 anni;2 anni
Componenti del Consiglio di istituto oltre 500 alunni|19|14;21;16
Componenti del Consiglio di istituto fino a 500 alunni|14|19;12;16
Frequenza minima per la validità dell'anno|3/4 del monte ore|2/3 del monte ore;4/5 del monte ore;1/2 del monte ore
Educazione civica, ore annue minime|33|30;40;66
Orientamento nella secondaria, ore annue|30|33;20;15
Formazione scuola-lavoro nei licei, ore minime nel triennio|90|150;210;200
Formazione scuola-lavoro nei tecnici, ore minime nel triennio|150|90;210;400
Formazione scuola-lavoro nei professionali, ore minime nel triennio|210|150;400;180
Anno di prova: giorni di servizio|180|120;150;200
Anno di prova: giorni di attività didattica|120|180;90;150
Anno di prova: ore di formazione|50|40;25;100
Attività funzionali collegiali: ore massime per ciascuno dei due blocchi|40|80;20;50
Permessi per lutto, per evento|3 giorni|5 giorni;2 giorni;8 giorni
Permesso per matrimonio|15 giorni|10 giorni;30 giorni;8 giorni
Permesso breve del docente, massimo al giorno|2 ore|1 ora;3 ore;4 ore
Recupero dei permessi brevi entro|2 mesi|1 mese;3 mesi;fine anno scolastico
Staff del dirigente nell'organico dell'autonomia|fino al 10%|fino al 5%;fino al 15%;fino al 20%
Quota di curricolo rimessa all'autonomia|20%|10%;30%;15%
Credito scolastico massimo nel triennio|40 punti|25 punti;30 punti;60 punti
Quota di alunni non italiani per classe, limite orientativo|30%|20%;25%;50%
Livelli EQF|8|6;7;10
Competenze chiave europee|8|6;5;7
Abbandono precoce: traguardo UE 2030|sotto il 9%|sotto il 10%;sotto il 15%;sotto il 5%
Istruzione obbligatoria in Francia da|3 anni|6 anni;5 anni;4 anni
Istruzione obbligatoria in Spagna fino a|16 anni|18 anni;15 anni;14 anni
Preselettiva 2024: minuti per 50 quesiti|75|60;90;100
Preselettiva 2024: ultimo punteggio ammesso in Veneto|35|30;40;38
Prova scritta: punteggio minimo|70/100|60/100;75/100;80/100"""
num=[]
for r in NUM.split('\n'):
    q,a,d=r.split('|'); d=d.split(';'); assert len(d)==3 and a not in d,r; num.append({'id':f'PN{len(num)+1}','t':q,'a':a,'d':d})
NOR="""DPR 275/1999|Autonomia delle istituzioni scolastiche
L. 59/1997, art. 21|Attribuzione dell'autonomia e della personalità giuridica alle scuole
L. 107/2015|La "Buona Scuola": organico dell'autonomia e PTOF triennale
D.lgs. 165/2001|Testo unico del pubblico impiego
D.lgs. 165/2001, art. 25|Compiti del dirigente scolastico
D.lgs. 297/1994|Testo unico della scuola: organi collegiali
D.I. 129/2018|Gestione amministrativo-contabile delle scuole
D.lgs. 36/2023|Codice dei contratti pubblici
D.lgs. 81/2008|Sicurezza nei luoghi di lavoro
D.lgs. 62/2017|Valutazione degli apprendimenti ed esami di Stato
D.lgs. 66/2017|Inclusione degli studenti con disabilità
D.lgs. 61/2017|Istruzione professionale
D.lgs. 65/2017|Sistema integrato da zero a sei anni
D.lgs. 60/2017|Promozione della cultura umanistica e della creatività
D.lgs. 63/2017|Diritto allo studio
D.lgs. 59/2017|Formazione iniziale e accesso al ruolo dei docenti della secondaria
L. 104/1992|Diritti delle persone con disabilità
L. 170/2010|Disturbi specifici di apprendimento
L. 92/2019|Educazione civica
L. 71/2017|Contrasto al bullismo e al cyberbullismo
L. 62/2000|Parità scolastica
L. 296/2006, c. 622|Obbligo di istruzione per dieci anni
L. 53/2003|Riforma Moratti: norme generali sull'istruzione
D.lgs. 226/2005|Secondo ciclo e percorsi di istruzione e formazione professionale
DPR 80/2013|Sistema nazionale di valutazione
DPR 249/1998|Statuto delle studentesse e degli studenti
DPR 263/2012|Centri provinciali per l'istruzione degli adulti
DPR 81/2009|Formazione delle classi e dimensionamento
DPR 89/2009|Ordinamenti di infanzia e primo ciclo
DPR 87/2010|Primo riordino degli istituti professionali
DPR 88/2010|Riordino degli istituti tecnici
DPR 89/2010|Riordino dei licei
DPR 52/2013|Sezioni a indirizzo sportivo del liceo scientifico
DPR 62/2013|Codice di comportamento dei dipendenti pubblici
L. 241/1990|Procedimento amministrativo e accesso agli atti
D.lgs. 33/2013|Trasparenza e accesso civico
L. 190/2012|Prevenzione della corruzione
D.lgs. 24/2023|Tutela di chi segnala illeciti
Reg. UE 2016/679|Protezione dei dati personali
L. 146/1990|Sciopero nei servizi pubblici essenziali
D.lgs. 151/2001|Tutela della maternità e della paternità
D.M. 328/2022|Linee guida per l'orientamento
D.M. 161/2022|Piano Scuola 4.0
D.M. 47/2025|Valutazione dei dirigenti scolastici
D.M. 194/2022|Regolamento del concorso per dirigenti scolastici
L. 150/2024|Voto di comportamento e giudizi sintetici alla primaria
L. 121/2024|Filiera tecnologico-professionale 4+2
L. 99/2022|ITS Academy
L. 22/2025|Competenze non cognitive e trasversali
L. 182/2025|Annullamento d'ufficio ridotto a sei mesi
L. 312/1980, art. 61|Responsabilità del personale scolastico solo per dolo o colpa grave
Art. 2048 c.c.|Responsabilità di genitori e precettori
Art. 2043 c.c.|Risarcimento per fatto illecito
Art. 331 c.p.p.|Obbligo di denuncia del pubblico ufficiale
Art. 33 Cost.|Libertà di insegnamento e scuole paritarie
Art. 34 Cost.|Scuola aperta a tutti, capaci e meritevoli
Art. 97 Cost.|Buon andamento e imparzialità dell'amministrazione
Art. 117 Cost.|Riparto delle competenze tra Stato e Regioni
Art. 118 Cost.|Sussidiarietà, differenziazione, adeguatezza
Artt. 165-166 TFUE|Competenza di sostegno dell'UE su istruzione e formazione"""
nor=[{'id':f'PR{i+1}','t':a,'a':b} for i,(a,b) in enumerate(r.split('|') for r in NOR.split('\n'))]
AUT="""Taylor|Organizzazione scientifica del lavoro, one best way
Fayol|Le funzioni della direzione amministrativa
Weber|Burocrazia e potere legale-razionale
Mayo|Esperimenti di Hawthorne e relazioni umane
Maslow|Gerarchia dei bisogni
Herzberg|Fattori igienici e motivanti
McGregor|Teoria X e teoria Y
McClelland|Bisogni di successo, affiliazione e potere
Vroom|Teoria dell'aspettativa
Adams|Teoria dell'equità
Deci e Ryan|Autodeterminazione: autonomia, competenza, relazione
Locke e Latham|Definizione degli obiettivi (goal setting)
Simon|Razionalità limitata
Cohen, March e Olsen|Modello del bidone della spazzatura
Weick|Legami deboli e sensemaking
Mintzberg|Burocrazia professionale e configurazioni organizzative
Schein|Cultura organizzativa su tre livelli
Senge|Learning organization e quinta disciplina
Lewin|Stili autoritario, democratico, permissivo; dinamica dei gruppi
Tuckman|Forming, storming, norming, performing
Blake e Mouton|Griglia persone-produzione
Hersey e Blanchard|Leadership situazionale
Fiedler|Modello della contingenza
Burns e Bass|Leadership trasformazionale
Goleman|Intelligenza emotiva e sei stili di leadership
Greenleaf|Servant leadership
Spillane|Leadership distribuita
Hallinger e Murphy|Leadership per l'apprendimento (instructional)
Deming|Ciclo PDCA e 14 punti della qualità
Thomas e Kilmann|Cinque stili di gestione del conflitto
Watzlawick|Assiomi della comunicazione
Maslach|Dimensioni del burnout
Selye|Sindrome generale di adattamento
Karasek|Modello richieste-controllo"""
aut=[{'id':f'PA{i+1}','t':b,'a':a} for i,(a,b) in enumerate(r.split('|') for r in AUT.split('\n'))]
json.dump({'chi':{'nome':'Chi decide?','desc':'Riconosci l\'organo competente','items':chi},'numeri':{'nome':'Numeri e termini','desc':'Scadenze, soglie, percentuali','items':num},'norme':{'nome':'Norma lampo','desc':'Abbina la fonte al contenuto','items':nor},'autori':{'nome':'Chi l\'ha detto?','desc':'Teorie organizzative e autori','items':aut}},open('content/palestra.json','w',encoding='utf8'),ensure_ascii=False,indent=0)
print(len(chi),len(num),len(nor),len(aut))
