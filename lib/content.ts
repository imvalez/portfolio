export type ProjectLink = { label: string; href?: string; note?: string };
export type Project = {
  slug: string;
  title: string;
  category: string;
  summary: string;
  /** What the app really does, each item backed by the code or the demo. */
  features: string[];
  context: string;
  contribution: string;
  approach: string[];
  /** "How it works" schema: ordered steps (short label + one sentence), drawn as a flow */
  howItWorks?: { steps: { label: string; text: string }[]; note?: string };
  currentState: string;
  nextSteps: string[];
  stack: string[];
  links: ProjectLink[];
  status: "in-development" | "prototype" | "completed";
  visibility: "public-demo" | "private";
  featured: boolean;
  accent: string;
  cover?: { src: string; alt: string; width: number; height: number };
};

export const siteUrl = "https://valeriobottari.dev";
export const profile = {
  name: "Valerio Bottari",
  headline: "Junior Full-stack Developer.",
  description:
    "Sono diplomato in Grafica Pubblicitaria e ho completato un ITS in sviluppo software. Lavoro a siti e applicazioni web, dai flussi d’uso alle interfacce e ai dati.",
  siteDescription:
    "Il portfolio di Valerio Bottari: diploma in Grafica Pubblicitaria, sviluppo software, tirocinio e progetti web in evoluzione. Contatti per collaborazioni e opportunità di lavoro.",
  location: "Palermo, Italia",
  email: "valeriobottari99@gmail.com",
  github: "https://github.com/imvalez",
  linkedin: "https://www.linkedin.com/in/valeriobottari/",
  domain: "valeriobottari.dev",
};

export const projects: Project[] = [
  {
    slug: "hrm-gestionale",
    title: "PDM System",
    category: "Gestionale del personale",
    summary:
      "Il frontend in React di un gestionale del personale, rifatto durante il tirocinio. Due aree, amministratore e dipendente: anagrafiche, ferie e permessi, trasferte, timbrature, report mensili e calendario.",
    features: [
      "Due aree separate: il dipendente ha un menu più corto e non può aprire le pagine dell’amministratore.",
      "Anagrafica del personale: elenco con ricerca e filtri per ruolo e team, ferie e permessi residui, scheda del dipendente e inserimento di un nuovo dipendente.",
      "Richieste di ferie, permessi e malattia con date, note e allegato; l’amministratore le filtra e le approva o rifiuta dalla dashboard.",
      "Trasferte con destinazione, commessa, periodo e costi, totali per stato e approvazione in due passaggi: responsabile, poi travel manager.",
      "Timbrature di entrata e uscita dalla dashboard e storico con durata e anomalie, come un’uscita non registrata.",
      "Dashboard con presenti, assenti, saldi di ferie e permessi e calendario del mese.",
      "Report mensili di presenze e assenze, giorno per giorno, con ore lavorate e sigle per ferie, malattia e festività.",
      "Configurazioni aziendali: festività e chiusure, team con responsabile, tipologie di permesso e ruoli.",
    ],
    context:
      "Da luglio 2025 a gennaio 2026 sono stato tirocinante in PDM System. Anagrafiche, presenze e richieste del personale giravano su WordPress. Il mio compito era riscrivere in React l’area amministratore e l’area dipendente.",
    contribution:
      "Spesso ero da solo. Le regole erano tante e stavano nel vecchio sistema: le ho ricostruite e ho chiesto conferma al team su requisiti e usabilità. Il backend non c’era e non l’ho aspettato. Simulare dati realistici con chiamate API vere è stata un’idea mia: le schermate si comportano come il prodotto finito. L’ho realizzato con l’AI. Provando l’app e facendo audit su chi vede cosa nei due ruoli sono saltati fuori errori e doppioni. Li ho corretti.",
    approach: [
      "Dati simulati con chiamate API vere: un interruttore passa dai dati di prova a un server reale senza riscrivere le schermate.",
      "Menu, pagine e permessi diversi per i due ruoli, con componenti riutilizzabili.",
      "Prove dell’app e audit su chi vede cosa, fino a togliere errori e doppioni.",
    ],
    currentState:
      "La demo è online e non serve un login: con un clic entri come amministratore o come dipendente. Usa dati di prova, quindi le modifiche spariscono quando ricarichi. Backend e accesso reale sono il passo successivo.",
    nextSteps: [
      "Collegare il backend e l’accesso reale.",
      "Esportazione dei report in PDF ed Excel e notifiche vere, oggi solo nell’interfaccia.",
    ],
    howItWorks: {
      steps: [
        { label: "Due ruoli", text: "Schermate React per due ruoli: amministratore e dipendente." },
        { label: "Servizio dati", text: "Un solo servizio dati fa chiamate API reali." },
        { label: "Dati simulati", text: "Oggi risponde con dati simulati realistici. Un interruttore lo porta su un server reale senza riscrivere le schermate." },
        { label: "Permessi", text: "I permessi decidono chi vede cosa." },
      ],
    },
    stack: ["React", "TypeScript", "Vite", "Material UI", "Redux Toolkit"],
    links: [
      { label: "Apri la demo", href: "http://vb.pdmsystem.surge.sh/" },
      { label: "Codice", note: "Codice non pubblico" },
    ],
    status: "in-development",
    visibility: "public-demo",
    featured: true,
    accent: "#a5bdff",
    cover: {
      src: "/projects/pdm-dashboard.jpg",
      alt: "Dashboard amministratore della demo PDM System, con dati dimostrativi su dipendenti e richieste.",
      width: 1440,
      height: 900,
    },
  },
  {
    slug: "matchpro",
    title: "MatchPro",
    category: "Organizzare il calcetto",
    summary:
      "Un’app web per il calcetto a 5, 7 o 11. Crei la partita e mandi il link. I giocatori si iscrivono e confermano, li trascini in squadra sul campo e la chat resta legata alla partita. Progetto personale in React e Supabase.",
    features: [
      "Crei una partita a 5, 7 o 11 con data, ora e campo cercato su OpenStreetMap; privata (solo con link) o pubblica.",
      "Inviti con un link: chi lo apre vede la partita anche senza account, entra con Google e si iscrive; si condivide su WhatsApp o con un tocco.",
      "Iscrizione diretta o richiesta approvata dall’organizzatore; ogni giocatore conferma la presenza, e se la partita cambia le conferme ripartono.",
      "L’organizzatore modifica, chiude o annulla la partita, aggiunge giocatori senza account e registra il risultato; se esce, il ruolo passa al primo iscritto.",
      "Due squadre e formazioni costruite trascinando i giocatori sul campo, con un pulsante per il posizionamento automatico.",
      "Chat della partita tra i partecipanti.",
      "«Scopri»: partite pubbliche vicine su elenco e mappa, con filtri per data, distanza, livello e formato.",
      "Profilo con ruolo e livello, statistiche, badge, amici e giocatori suggeriti della stessa zona; si installa sul telefono come app.",
    ],
    context:
      "Scegliere campo e orario. Rincorrere le conferme nel gruppo. Avvisare tutti quando qualcosa cambia. MatchPro mette tutto in un’unica app web.",
    contribution:
      "È nato da una mia esigenza: organizzare le partite con gli amici. Lo sviluppo con strumenti AI, in React, TypeScript e Supabase. I problemi li ho trovati provandolo su vari dispositivi, anche con gli amici. Ho corretto accesso, inviti, codici partita e primo ingresso.",
    approach: [
      "Creazione, consultazione e partecipazione alle partite come percorsi centrali del prodotto.",
      "Ogni azione passa da funzioni del database con regole di accesso (RLS) su tutte le tabelle: l’app non scrive direttamente sui dati.",
      "Esportazione dei propri dati, eliminazione dell’account e cinque temi grafici nelle impostazioni.",
    ],
    currentState:
      "Ancora nessun utente reale. L’avevo messo in pausa perché lavoravo da solo e senza fondi. Ora lo sto riprendendo. La versione di prova online non ha ancora le ultime correzioni né la nuova pagina iniziale, e notifiche, email e piano a pagamento non sono attivi.",
    nextSteps: [
      "Pubblicare le correzioni di accesso e inviti e la nuova pagina iniziale.",
      "Costruire notifiche vere per nuove partite e messaggi.",
    ],
    stack: ["React", "TypeScript", "Vite", "Supabase", "Tailwind CSS", "MapLibre", "PWA"],
    links: [
      { label: "Apri la versione di prova", href: "https://matchprotesting.vercel.app" },
      { label: "Codice", note: "Codice non pubblico" },
    ],
    status: "in-development",
    visibility: "public-demo",
    featured: true,
    accent: "#9de0ba",
    cover: {
      src: "/projects/matchpro-landing.jpg",
      alt: "Nuova pagina iniziale di MatchPro, non ancora online: un campo da calcetto in 3D accanto al titolo sull’organizzazione della partita.",
      width: 1425,
      height: 900,
    },
  },
  {
    slug: "sito-vivo",
    title: "Sito Vivo",
    category: "Strumenti per attività locali",
    summary:
      "Sito, prenotazioni e assistente vocale per attività locali. Il primo pilota è un barbiere: un caso concreto per provare conversazione e appuntamenti.",
    features: [
      "Pagina pubblica dell’attività creata dai dati del database: servizi con durata e prezzo, orari, indirizzo, telefono e mappa.",
      "Un assistente AI risponde solo con servizi, prezzi e orari pubblicati; se un dato manca, dice che non può confermarlo.",
      "L’assistente controlla gli orari liberi nel database e propone solo quelli.",
      "Prenotazione guidata con riepilogo e conferma: la chat non può scrivere prenotazioni da sola e una richiesta incerta si verifica prima di riprovare, senza doppioni.",
      "Nome, telefono ed email restano fuori dalla chat: l’assistente rimanda al modulo di prenotazione.",
      "Voce nel browser, sempre avviata dall’utente: dettatura con revisione del testo e lettura della risposta su richiesta.",
      "Agenda del barbiere: appuntamenti presi di persona, sposta, annulla e blocca orari, anche con comandi vocali, sempre con anteprima prima di applicare.",
      "Area riservata con accesso: ogni negozio è visibile solo a chi è autorizzato, e la pagina si pubblica solo dopo l’approvazione del titolare.",
    ],
    context:
      "Sito Vivo collega la presentazione di un’attività ai suoi servizi e agli appuntamenti. Il pilota è per un barbiere e per ora usa solo dati di prova.",
    contribution:
      "Decido cosa costruire e come deve comportarsi l’assistente, lo realizzo con strumenti AI, poi provo e correggo: interfacce, dialogo con il cliente e passaggi tra scelta del servizio, disponibilità e conferma dell’appuntamento.",
    approach: [
      "Servizi, disponibilità e riepilogo prima della conferma della prenotazione.",
      "Dettatura della domanda e lettura della risposta avviate dall’utente.",
      "Un pilota privato con dati sintetici per verificare conversazione e prenotazione.",
    ],
    currentState:
      "L’anteprima è privata e usa dati di prova. È un prototipo che funziona, ma l’esperienza va semplificata e la voce non è ancora stata provata con un microfono vero.",
    nextSteps: [
      "Rifinire il passaggio dalla conversazione alla prenotazione.",
      "Verificare l’esperienza vocale e il percorso completo nel pilota.",
    ],
    stack: ["Next.js", "TypeScript", "Supabase", "Tailwind CSS", "Web Speech API"],
    links: [],
    status: "in-development",
    visibility: "private",
    featured: false,
    accent: "#c5b7f2",
  },
  {
    slug: "fitness-intelligence",
    title: "Fitness Intelligence",
    category: "Coach di allenamento con agenti AI",
    summary:
      "Un coach di allenamento personale costruito con agenti AI. Script Python fanno i calcoli, un agente valuta ogni seduta e ogni consiglio rimanda a una fonte controllata e dice quanto è certo.",
    features: [
      "Dopo l’allenamento basta un comando: la nota scritta in palestra entra nello storico, il coach dà il suo parere e la nota della seduta successiva compare in Apple Notes.",
      "Le note di Apple Notes, scritte in formati diversi, diventano un unico storico ordinato.",
      "Un agente coach valuta la seduta e propone carico, ripetizioni e sforzo della volta dopo, motivando ogni proposta con i dati e con una fonte.",
      "Record, volume settimanale, stima del massimale, durata delle sedute e stalli li calcolano script Python, sempre uguali, mai l’AI a mente.",
      "Una base scientifica di 21 temi, ognuno rivisto da due revisori indipendenti, con 465 DOI verificati su Crossref.",
      "Regole di allenamento scritte (progressione, scarico, rientro dopo una pausa): nessuna vale senza la mia approvazione.",
      "Una dashboard in React con dieci schermate: esercizi, calendario, volume per muscolo su una sagoma del corpo, record, pagina del coach e report stampabile su un periodo.",
    ],
    context:
      "Mi alleno circa 4 volte a settimana e volevo seguire i miei progressi senza pagare un coach. Gli allenamenti stavano in Apple Notes, scritti in formati diversi. Mi serviva un unico storico e un coach che proponesse la seduta successiva partendo dai miei dati e da studi che chiunque può controllare.",
    contribution:
      "L’idea è mia, revisori indipendenti compresi. Ho deciso cosa deve fare il coach e dove si ferma: dati solo sul mio Mac, costi minimi, nessuna regola senza la mia approvazione. Lo sviluppo con agenti AI. Lo provo, controllo i risultati e approvo ogni modifica.",
    approach: [
      "Calcoli di volume, record e stalli affidati a script Python, mai all’AI a mente.",
      "Ogni tema scientifico passa da due revisori indipendenti e le fonti si controllano su Crossref.",
      "L’agente propone e io decido: ha l’istruzione di non modificare i file.",
    ],
    currentState:
      "Lo uso per i miei allenamenti. Resta privato perché contiene dati personali, quindi le immagini mostrano dati di prova inventati.",
    nextSteps: [
      "Approvare le regole di progressione e di scarico.",
      "In futuro, aprirlo ad altre persone con i loro dati.",
    ],
    howItWorks: {
      steps: [
        { label: "Apple Notes", text: "Dopo l’allenamento scrivo la seduta in Apple Notes." },
        { label: "Uno storico", text: "Un comando trasforma le note in un unico storico ordinato." },
        { label: "Calcoli in Python", text: "Script Python calcolano volume, record, massimale stimato e stalli. Mai l’AI." },
        { label: "Agente coach", text: "Un agente coach valuta la seduta su una base scientifica di 21 temi, ognuno controllato da due revisori indipendenti, con 465 DOI verificati su Crossref." },
        { label: "Seduta successiva", text: "Scrive la seduta successiva in Apple Notes." },
        { label: "Il mio ok", text: "Le regole di allenamento cambiano solo dopo la mia approvazione." },
      ],
      note: "Una dashboard React locale mostra lo storico.",
    },
    stack: ["Claude Code", "Python", "React", "TypeScript", "Vite", "Tailwind CSS", "Recharts", "Apple Notes"],
    links: [{ label: "Codice", note: "Privato: contiene dati personali" }],
    status: "in-development",
    visibility: "private",
    featured: true,
    accent: "#e0c58e",
    cover: {
      src: "/projects/coach-volume.jpg",
      alt: "Dashboard di Fitness Intelligence con dati di prova inventati: volume settimanale per gruppo muscolare.",
      width: 1440,
      height: 900,
    },
  },
  {
    slug: "portfolio-tattoo",
    title: "Portfolio per una tattoo artist",
    category: "Portfolio tattoo artist",
    summary:
      "Portfolio per una tattoo artist: galleria filtrabile, immagini ingrandite e una richiesta di consulenza guidata verso Instagram.",
    features: [
      "Galleria filtrabile per stile (fineline, microrealism, blackwork) con il contatore dei lavori.",
      "Ogni lavoro si ingrandisce a tutto schermo e si chiude con un clic fuori o con Esc.",
      "Un modulo chiede idea, zona del corpo e dimensione, controlla i campi e prepara il messaggio.",
      "Un pulsante copia il messaggio da incollare in DM su Instagram: il sito non invia e non prenota nulla.",
      "Menu per il telefono, link per saltare ai contenuti e animazioni spente con «riduci movimento».",
    ],
    context:
      "Il sito presenta i lavori di una tattoo artist e accompagna il primo contatto via Instagram. Galleria e richiesta di consulenza sono i due percorsi principali.",
    contribution:
      "Ho deciso cosa serviva alla pagina e l’ho costruita con strumenti AI, poi ho provato galleria e modulo. Il percorso di contatto raccoglie idea, zona del corpo e dimensioni per preparare un messaggio da inviare su Instagram.",
    approach: [
      "Galleria filtrabile e immagini ingrandite per esplorare i lavori.",
      "Richiesta guidata che prepara il messaggio per Instagram.",
      "Menu per il telefono, ingrandimento chiudibile con Esc, animazioni spente con «riduci movimento».",
    ],
    currentState:
      "Il sito è in lavorazione: una sola pagina statica, senza backend né calendario. La richiesta di consulenza viene preparata per l’invio manuale su Instagram.",
    nextSteps: ["Rifinire la galleria e preparare un’anteprima pubblica."],
    stack: ["HTML", "CSS", "JavaScript", "Motion", "Lenis"],
    links: [],
    status: "in-development",
    visibility: "private",
    featured: false,
    accent: "#e4b2b0",
  },
];

export const featuredProjects = projects.filter((project) => project.featured);
export const currentProjects = projects.filter((project) => !project.featured);
export const projectStatus = {
  "in-development": "In sviluppo",
  prototype: "Prototipazione",
  completed: "Completato",
};

export const story = [
  {
    id: "grafica",
    period: "2019",
    title: "Diplomato in Grafica Pubblicitaria",
    organization: "IIS Einaudi Pareto, Palermo",
    body: "Diploma con indirizzo grafico pubblicitario, livello EQF 4.",
  },
  {
    id: "glovo",
    period: "2019",
    title: "Rider per Glovo",
    organization: "Glovo, Palermo",
    body: "Consegne in moto a Palermo: restare calmo, anche sotto la pioggia, e risolvere i problemi con clienti e assistenza.",
  },
  {
    id: "esercito",
    period: "2020–2023",
    title: "Servizio nell’Esercito",
    organization: "Ministero della Difesa, Messina e Venzone (Udine)",
    body: "Tre anni di servizio, dal novembre 2020 al luglio 2023: logistica e magazzino (inventario, manutenzione, carico e scarico merci), presidio di luoghi sensibili e mansioni che cambiavano quasi ogni giorno, sempre in squadra.",
  },
  {
    id: "its",
    period: "2023–2026",
    title: "Formazione in sviluppo software",
    organization: "Steve Jobs Academy, Palermo",
    body: "Ho completato il percorso ITS in sviluppo software: 1080 ore di formazione e 720 di tirocinio, con voto finale 107/110. Durante il percorso, una settimana a Dublino e il certificato B1 di inglese.",
  },
  {
    id: "pdm",
    period: "2025–2026",
    title: "Frontend in PDM System",
    organization: "PDM System, Bagheria",
    body: "Ho lavorato al frontend in React di un gestionale del personale, confrontandomi con il team su requisiti e usabilità.",
  },
  {
    id: "oggi",
    period: "Oggi",
    title: "Siti, applicazioni e prototipi",
    organization: "Web, sport e attività locali",
    body: "Porto avanti MatchPro per il calcetto, Sito Vivo per le attività locali, il coach Fitness Intelligence e un portfolio per tattoo artist.",
  },
];
export const resumeExperiences = [
  {
    role: "Tirocinio nello sviluppo software",
    company: "PDM System S.r.l.",
    period: "Luglio 2025 – gennaio 2026",
    location: "Bagheria",
    details:
      "Progettazione e sviluppo del frontend in React per la riscrittura di un gestionale WordPress. Lavoro con il team su requisiti e usabilità, organizzazione dei flussi e uso di dati simulati. Preparazione dell’accesso ai dati per la futura integrazione con API e database.",
  },
  {
    role: "Militare",
    company: "Ministero della Difesa",
    period: "Novembre 2020 – luglio 2023",
    location: "Messina e Venzone (Udine)",
    details: "Logistica e magazzino: inventario, manutenzione, carico e scarico merci. Presidio di luoghi sensibili e lavoro di squadra.",
  },
  {
    role: "Rider",
    company: "Glovo",
    period: "Aprile – giugno 2019",
    location: "Palermo",
    details: "Consegne in moto. Gestione dei problemi con clienti e assistenza, mantenendo la calma.",
  },
];
export const resumeEducation = [
  {
    title: "Diploma ITS in sviluppo software",
    school: "Steve Jobs Academy",
    period: "Novembre 2023 – gennaio 2026",
    location: "Palermo",
    details:
      "Tecnico superiore per i metodi e le tecnologie per lo sviluppo di sistemi software. 1080 ore di formazione, 720 ore di tirocinio. Voto finale 107/110, livello EQF 5.",
  },
  {
    title: "Diplomato in Grafica Pubblicitaria",
    school: "IIS Einaudi Pareto",
    period: "Luglio 2019",
    location: "Palermo",
    details: "Diploma con indirizzo grafico pubblicitario, livello EQF 4.",
  },
];
export const technicalSkillGroups = [
  {
    category: "Tecnologie usate nei progetti",
    items: ["React", "TypeScript", "JavaScript", "HTML", "CSS"],
  },
  {
    category: "Tipi di progetto",
    items: ["Applicazioni web", "Gestionali", "Siti portfolio", "Prototipazione"],
  },
  {
    category: "Attività e strumenti",
    items: [
      "Requisiti e flussi d’uso",
      "Componenti e accesso ai dati",
      "Sviluppo assistito dall’AI",
    ],
  },
];
export const languageSkills = ["Italiano madrelingua", "Inglese B1"];
export const drivingLicenses = ["Patente A", "Patente B"];
