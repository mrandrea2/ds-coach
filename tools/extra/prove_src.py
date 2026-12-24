"""Raccoglie dalle lezioni estese i quesiti aperti, gli spunti di caso e gli schemi di ripasso -> content/prove.json"""
import json,re,glob,os
c=json.load(open('content/content.json',encoding='utf8')); L={l['id']:l for l in c['lessons']}
A2={'M2-04','M2-06','M2-07','M2-08'}; A3={'M3-04','M3-05','M3-07','M3-08','M3-09','M3-11'}
AREA=lambda i:(6 if i in A2 else 3) if i[:2]=='M2' else (4 if i in A3 else 2) if i[:2]=='M3' else {'M1':1,'M4':5,'M5':7,'M6':8,'M7':9}[i[:2]]
cl=lambda s:re.sub(r'\s+',' ',s.replace('**','').replace('*','')).strip()
tr=[];ca=[];sc={}
for f in sorted(glob.glob('content/estese/*.md')):
    i=os.path.basename(f)[:-3]; t=open(f,encoding='utf8').read()
    if i not in L: continue
    m=re.search(r"\*\*Quesiti aperti[^*]*\*\*\s*\n(.*?)(?=\n\*\*Spunt|\Z)",t,re.S)
    for k,q in enumerate(re.findall(r'^\d+\.\s+(.+)$',m[1] if m else '',re.M),1): tr.append({'id':f'L{i}-{k}','lesson':i,'area':AREA(i),'traccia':cl(q)})
    m=re.search(r"\*\*Spunt[oi][^*]*\*\*\s*\n+(.+?)\s*\Z",t,re.S)
    if m: ca.append({'id':f'S{i}','lesson':i,'area':AREA(i),'title':L[i]['title'].replace('Dal corso: ',''),'scenario':cl(m[1])})
    else: print('no caso',i)
    m=re.search(r'### Schema di ripasso\s*\n(.*?)(?=\n### |\Z)',t,re.S)
    if m: sc[i]=[cl(re.sub(r'^\s*(?:[-*]|\d+\.)\s+','',x)) for x in m[1].split('\n') if x.strip()]
MIM=[(8,'M6-02','Con riferimento al D.I. 129/2018, competenze e responsabilità del dirigente nella gestione amministrativo-contabile, per assicurare la gestione unitaria della scuola.','2024, prova ordinaria'),
(5,'M4-02','Disciplina dei permessi brevi per il personale docente e ATA, a tempo indeterminato e determinato.','2024, prova ordinaria'),
(5,'M4-11','Attività dei docenti comprese nel potenziamento dell\'offerta formativa e relativo trattamento economico.','2024, prova ordinaria'),
(5,'M4-03','Principali azioni del dirigente per garantire ai docenti un\'adeguata formazione in servizio.','2024, prova ordinaria'),
(3,'M2-05','Principali azioni del dirigente per la costituzione di reti di scuole.','2024, prova ordinaria'),
(1,'M1-05','Condizioni di ammissione dei candidati interni all\'esame di Stato conclusivo del secondo ciclo.','2024, tracce pubblicate dal Ministero'),
(1,'M1-05','Funzione e struttura del curriculum dello studente e adempimenti della scuola per predisporlo.','2024, tracce pubblicate dal Ministero'),
(4,'M3-09','Azioni del dirigente per attivare l\'insegnamento di una disciplina non linguistica in lingua straniera (CLIL) nell\'istruzione tecnica.','2024, tracce pubblicate dal Ministero'),
(1,'M1-08','Responsabilità e competenze del dirigente negli esami di idoneità nel primo ciclo.','2024, tracce pubblicate dal Ministero'),
(1,'M1-02','Individuazione dei docenti a cui affidare l\'educazione civica nel secondo ciclo e docente con compiti di coordinamento.','2024, tracce pubblicate dal Ministero')]
mim=[{'id':f'MIM{k+1}','area':a,'lesson':l,'traccia':q,'fonte':s} for k,(a,l,q,s) in enumerate(MIM)]
TIC=[("Che differenza c'è tra firma elettronica semplice, avanzata, qualificata e digitale?","La semplice è un insieme di dati connessi ad altri dati (es. credenziali). L'avanzata è collegata in modo unico al firmatario e rileva le modifiche. La qualificata usa un certificato qualificato e un dispositivo sicuro. La digitale è un tipo di firma qualificata basata su chiavi crittografiche asimmetriche: ha lo stesso valore della firma autografa (CAD, D.lgs. 82/2005; Reg. eIDAS)."),
("PEC ed e-mail ordinaria: che cosa cambia per la scuola?","La PEC fornisce ricevute di accettazione e consegna con data e ora certe ed equivale alla raccomandata con avviso di ricevimento. La mail ordinaria non prova la consegna. Le comunicazioni tra amministrazioni avvengono per posta elettronica o cooperazione applicativa, con protocollo."),
("Che cos'è il protocollo informatico e chi ne risponde?","È il sistema che registra, classifica e assegna i documenti in entrata e in uscita con numero, data, mittente, oggetto e impronta. Serve un manuale di gestione documentale e un responsabile (di norma il DSGA o un suo delegato), secondo le Linee guida AgID."),
("Conservazione digitale e backup sono la stessa cosa?","No. Il backup è una copia di sicurezza per ripristinare i dati. La conservazione a norma garantisce nel tempo autenticità, integrità, leggibilità e reperibilità del documento informatico, tramite un conservatore qualificato."),
("SPID, CIE e CNS: a che cosa servono a scuola?","Sono gli strumenti di identità digitale per accedere ai servizi: iscrizioni, piattaforma Unica, pagamenti, istanze online. Le scuole non possono chiedere credenziali diverse per i servizi rivolti ai cittadini."),
("Che cos'è pagoPA e perché la scuola deve usarlo?","È la piattaforma nazionale per i pagamenti verso la pubblica amministrazione. Le famiglie pagano contributi, viaggi e assicurazione con un avviso tracciato; l'incasso è riconciliato e la ricevuta è liberatoria."),
("Come riconosci e gestisci un messaggio di phishing arrivato alla segreteria?","Segnali: mittente anomalo, urgenza, link o allegati inattesi, richiesta di credenziali. Non si clicca, si segnala, si cambia la password se è stata inserita, si informa il responsabile e il DPO. Se sono coinvolti dati personali si valuta la notifica al Garante entro 72 ore."),
("In un foglio di calcolo: riferimento relativo e assoluto. Fai un esempio.","A1 è relativo: copiando la formula cambia. $A$1 è assoluto: resta fisso. Esempio: per calcolare la percentuale di ogni progetto sul totale in B10 si scrive =B2/$B$10 e si trascina."),
("Come useresti una tabella pivot per il RAV?","Con una riga per studente e le colonne classe, indirizzo, esito e debiti, la pivot riassume in pochi clic i non ammessi per classe o indirizzo e confronta gli anni. Aiuta a individuare priorità basate sui dati, usando dati anonimi o aggregati."),
("Quali formati useresti per pubblicare documenti sul sito della scuola?","Formati aperti e accessibili: PDF/A testuale (non scansioni), CSV o ODS per i dati, HTML per le pagine. Le regole di accessibilità (L. 4/2004 e Linee guida AgID) chiedono testo selezionabile, struttura dei titoli, testo alternativo per le immagini."),
("Che cosa deve garantire il registro elettronico?","Accessi personali e profilati, tracciamento delle operazioni, protezione dei dati particolari, informativa alle famiglie, nomina del fornitore come responsabile del trattamento (art. 28 GDPR). Le note su salute e disabilità non devono essere visibili a tutti."),
("Cloud a scuola: quali cautele?","Fornitori qualificati dall'Agenzia per la cybersicurezza nazionale, contratto con nomina a responsabile del trattamento, localizzazione dei dati, autenticazione a più fattori, politica di condivisione dei file, chiusura degli account di chi lascia la scuola."),
("Quali strumenti digitali proporresti per una riunione collegiale a distanza valida?","Un sistema che identifichi i partecipanti, consenta di intervenire e votare in modo riconoscibile o segreto quando serve, con regolamento approvato dal Consiglio, convocazione nei termini, verbale. Lo svolgimento a distanza va previsto dalla regolamentazione interna e dal CCNL."),
("Che cosa sono DigComp 2.2 e DigCompEdu?","DigComp descrive le competenze digitali dei cittadini in cinque aree. DigCompEdu riguarda gli educatori: sei aree e sei livelli, da A1 a C2. Servono per l'autovalutazione e per progettare la formazione dei docenti."),
("Come introdurresti l'intelligenza artificiale generativa nella tua scuola?","Prima le regole: Linee guida D.M. 166/2025, valutazione d'impatto quando serve, nessun dato personale nei sistemi non valutati, supervisione umana. Poi formazione, sperimentazione limitata, policy condivisa con docenti, studenti e famiglie, verifica degli esiti."),
("Che cos'è un data breach e che cosa fa il dirigente nelle prime ore?","È una violazione che comporta perdita, modifica, divulgazione o accesso non autorizzato a dati personali. Contiene l'incidente, coinvolge il DPO, valuta il rischio, notifica al Garante entro 72 ore se il rischio non è improbabile, informa gli interessati se è elevato, registra tutto nel registro delle violazioni.")]
json.dump({'tracce':tr,'casi':ca,'schemi':sc,'mim':mim,'tic':[{'id':f'TIC{i+1}','q':a,'a':b} for i,(a,b) in enumerate(TIC)]},open('content/prove.json','w',encoding='utf8'),ensure_ascii=False)
print(len(tr),len(ca),len(sc),len(TIC), os.path.getsize('content/prove.json')//1024,'KB'); print(tr[5],ca[30],sc['M4-02'][:4])
