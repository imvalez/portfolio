export type ProjectLink = { label: string; href?: string; note?: string };
export type Project = {
  slug: string;
  title: string;
  category: string;
  summary: string;
  /** Card line: why a recruiter should open it. */
  why?: string;
  /** Three or four short facts read in seconds (who it is for, my role, where it stands). */
  glance?: { label: string; value: string }[];
  /** One concrete use, step by step, for someone who has never seen the project. */
  example?: { title: string; steps: string[] };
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
    "Valerio Bottari, junior full-stack developer di Palermo: il tirocinio in PDM System, MatchPro, il coach Fitness Intelligence e il CV.",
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
      "Un gestionale per il personale di un’azienda: i dipendenti timbrano e chiedono ferie e permessi, l’amministratore vede anagrafiche, richieste, trasferte e report. In tirocinio ne ho rifatto il frontend in React.",
    why: "Demo online senza login, nata in un tirocinio di 720 ore.",
    glance: [
      { label: "Per chi", value: "Amministratori e dipendenti di un’azienda" },
      { label: "Il mio ruolo", value: "Frontend in React, tirocinio di 720 ore" },
      { label: "Stato", value: "Demo online, dati di prova" },
      { label: "Demo", value: "Senza login, un clic" },
    ],
    example: {
      title: "Una richiesta di ferie, dall’invio alla lista dell’amministratore",
      steps: [
        "Dalla demo entro con un clic come dipendente.",
        "Apro «Nuova richiesta» e scelgo ferie, permesso o malattia.",
        "Metto le date, una nota e, se serve, un allegato in PNG, JPG o PDF.",
        "Invio. La richiesta compare con lo stato «Inviata».",
        "Nella lista dell’amministratore la richiesta si filtra per stato e se ne apre il dettaglio.",
      ],
    },
    features: [
      "2 aree separate: il dipendente non può aprire le pagine dell’amministratore.",
      "Anagrafica del personale: elenco con ricerca e filtri per ruolo e team, ferie residue, scheda del dipendente e inserimento di un nuovo dipendente.",
      "Richieste di ferie, permessi e malattia con date, note e allegato, in una lista con filtro per stato.",
      "Trasferte con destinazione, commessa, periodo e costi. Mostrano i due passaggi di approvazione, responsabile e poi travel manager; nella demo l’approvazione cambia solo lo stato sullo schermo.",
      "Timbrature di entrata e uscita dalla dashboard del dipendente e storico con durata e anomalie, come un’uscita non registrata.",
      "Report mensili di presenze e assenze, giorno per giorno, con ore lavorate e sigle per ferie, malattia e altre assenze.",
    ],
    context:
      "Da luglio 2025 a gennaio 2026 sono stato tirocinante in PDM System. Anagrafiche, presenze e richieste del personale giravano su WordPress. Il mio compito era riscrivere in React l’area amministratore e l’area dipendente.",
    contribution:
      "Spesso ero da solo, per 720 ore di tirocinio. Le regole erano tante e stavano nel vecchio WordPress: le ho ricostruite e ho chiesto conferma al team su requisiti e usabilità. Il backend non c’era e non l’ho aspettato. Simulare dati realistici con chiamate API vere è stata un’idea mia: le schermate si comportano come il prodotto finito. L’ho realizzato con l’AI. Provando l’app e facendo audit su chi vede cosa nei due ruoli sono saltati fuori errori e doppioni. Li ho corretti.",
    approach: [
      "Dati simulati con chiamate API vere: un interruttore passa dai dati di prova a un server reale senza riscrivere le schermate.",
      "Menu, pagine e permessi diversi per i due ruoli, con componenti riutilizzabili.",
      "Prove dell’app e audit su chi vede cosa, fino a togliere errori e doppioni.",
    ],
    currentState:
      "La demo è online e non serve un login: con un clic entri come amministratore o come dipendente. Usa dati di prova, quindi le modifiche spariscono quando ricarichi. I contatori della dashboard sono valori fissi e i pulsanti di approvazione e rifiuto non sono ancora collegati. Backend e accesso reale sono il passo successivo.",
    nextSteps: [
      "Collegare il backend e l’accesso reale, e con loro l’approvazione e il rifiuto delle richieste.",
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
    accent: "#a6c1f9",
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
      "Un’app web per organizzare le partite di calcetto a 5, 7 o 11. Crei la partita e mandi un link, i giocatori si iscrivono e confermano, e tu li metti in squadra sul campo. Progetto personale, nato da un problema mio.",
    why: "Versione di prova online, con database Supabase e regole di accesso su ogni tabella.",
    glance: [
      { label: "Per chi", value: "Chi organizza il calcetto con gli amici" },
      { label: "Il mio ruolo", value: "Idea, prove e correzioni, con strumenti AI" },
      { label: "Stato", value: "Prototipo, nessun utente reale" },
      { label: "Demo", value: "Versione di prova online" },
    ],
    example: {
      title: "Una partita a 5, dall’invito alla formazione",
      steps: [
        "L’organizzatore crea la partita: formato 5 contro 5, data, ora e campo cercato su OpenStreetMap.",
        "Manda il link su WhatsApp al gruppo.",
        "Un amico apre il link, vede la partita anche senza account ed entra con Google.",
        "Si iscrive, oppure chiede di entrare e l’organizzatore approva. Poi conferma la presenza.",
        "L’organizzatore trascina i giocatori nelle due squadre sul campo, o usa il posizionamento automatico.",
        "Prima della partita i giocatori si scrivono nella chat della partita.",
      ],
    },
    features: [
      "Crei una partita a 5, 7 o 11 con data, ora e campo cercato su OpenStreetMap; privata o pubblica. La condividi con un link: chi lo apre la vede anche senza account.",
      "Iscrizione diretta o su richiesta approvata dall’organizzatore. Ogni giocatore conferma la presenza e, se la partita cambia, le conferme ripartono.",
      "L’organizzatore modifica, chiude o annulla la partita, aggiunge giocatori senza account e registra il risultato.",
      "Due squadre e formazioni costruite trascinando i giocatori sul campo, con un pulsante per il posizionamento automatico.",
      "«Scopri»: partite pubbliche vicine, in elenco o su mappa, con filtri per data, distanza, livello e formato.",
      "Chat della partita, profilo con livello, statistiche e badge, amici e giocatori suggeriti. Si installa sul telefono come app.",
    ],
    context:
      "Chi organizza il calcetto deve scegliere campo e orario, rincorrere le conferme nel gruppo e avvisare tutti quando qualcosa cambia. MatchPro mette tutto in un’unica app web.",
    contribution:
      "È nato da una mia esigenza: organizzare le partite con gli amici. Lo costruisco con strumenti AI, in React, TypeScript e Supabase. I problemi li ho trovati provandolo su vari dispositivi, anche con gli amici. Ho corretto accesso, inviti, codici partita e primo ingresso.",
    approach: [
      "Al centro ci sono tre cose: creare una partita, trovarla e partecipare.",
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
    accent: "#90d2ae",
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
      "Una pagina per un’attività locale dove il cliente vede servizi, prezzi e orari e prenota parlando con un assistente. Lo provo su un caso concreto, un barbiere, con dati di prova.",
    why: "L’assistente risponde solo con i dati pubblicati e non prenota senza il «confermo» del cliente.",
    glance: [
      { label: "Per chi", value: "Attività locali, pilota con un barbiere" },
      { label: "Il mio ruolo", value: "Decido, provo e correggo, con strumenti AI" },
      { label: "Stato", value: "Prototipo privato, dati di prova" },
      { label: "Demo", value: "Nessuna demo pubblica" },
    ],
    example: {
      title: "Prenotare un taglio con l’assistente",
      steps: [
        "Il cliente apre la pagina del negozio: servizi con durata e prezzo, orari, indirizzo e telefono.",
        "Avvia «Prenota con l’assistente» e indica servizio, giorno e fascia oraria, scrivendo o dettando.",
        "L’assistente controlla gli orari liberi nel database e mostra solo quelli.",
        "Il cliente sceglie un orario e dà nome e numero di telefono.",
        "L’assistente mostra il riepilogo. La prenotazione parte solo con il «confermo» del cliente.",
        "Se l’esito è incerto, lo verifica prima di riprovare: niente doppioni. Il barbiere trova l’appuntamento nella sua agenda.",
      ],
    },
    features: [
      "Pagina pubblica dell’attività creata dai dati del database: servizi con durata e prezzo, orari, indirizzo, telefono e link alle mappe.",
      "Un assistente AI risponde solo con servizi, prezzi e orari pubblicati e propone solo gli orari liberi. Se un dato manca, dice che non può confermarlo.",
      "Prenotazione guidata con riepilogo e conferma: la chat non scrive prenotazioni da sola.",
      "Voce nel browser, sempre avviata dall’utente: dettatura con revisione del testo e lettura della risposta su richiesta.",
      "Agenda del barbiere: appuntamenti presi di persona, sposta, annulla e blocca orari, anche con comandi vocali, sempre con anteprima prima di applicare.",
      "Area riservata con accesso: ogni negozio è visibile solo a chi è autorizzato, e la pagina si pubblica solo dopo l’approvazione.",
    ],
    context:
      "Un negozio locale ha servizi, prezzi e orari da far conoscere, e il cliente vuole prenotare. Con Sito Vivo il cliente vede cosa offre il negozio, chiede e prenota nello stesso posto. Il pilota è per un barbiere e usa solo dati di prova.",
    contribution:
      "Decido cosa costruire e come deve comportarsi l’assistente, lo realizzo con strumenti AI, poi provo e correggo: interfacce, dialogo con il cliente e passaggi tra scelta del servizio, disponibilità e conferma dell’appuntamento.",
    approach: [
      "Prima di confermare vedi servizio, orario libero e riepilogo.",
      "La voce parte solo se la avvii tu: dettatura e lettura della risposta.",
      "Un pilota privato con dati sintetici per verificare conversazione e prenotazione.",
    ],
    currentState:
      "L’anteprima è privata e usa dati di prova. Il prototipo funziona. L’esperienza va semplificata. La voce non l’ho ancora provata con un microfono vero.",
    nextSteps: [
      "Rifinire il passaggio dalla conversazione alla prenotazione.",
      "Verificare l’esperienza vocale e il percorso completo nel pilota.",
    ],
    stack: ["Next.js", "TypeScript", "Supabase", "Tailwind CSS", "Web Speech API"],
    links: [],
    status: "in-development",
    visibility: "private",
    featured: false,
    accent: "#7bd0df",
  },
  {
    slug: "fitness-intelligence",
    title: "Fitness Intelligence",
    category: "Coach di allenamento con agenti AI",
    summary:
      "Un coach di allenamento personale, per me. Dopo la seduta lancio un comando e ricevo il parere sulla seduta e i carichi della volta dopo. Script Python fanno i calcoli, un agente AI valuta e ogni consiglio rimanda a una fonte.",
    why: "Lo uso per i miei allenamenti: i calcoli li fanno script Python, non l’AI.",
    glance: [
      { label: "Per chi", value: "Per me, uso personale" },
      { label: "Il mio ruolo", value: "Idea e decisioni mie, costruito con Claude Code" },
      { label: "Stato", value: "In uso da ottobre 2026, privato" },
      { label: "Demo", value: "Nessuna, schermate con dati inventati" },
    ],
    example: {
      title: "Dopo una seduta in palestra",
      steps: [
        "In palestra scrivo la seduta in Apple Notes, nella cartella Gym.",
        "Finito, dico «ho finito» in Claude Code: parte il comando.",
        "La seduta entra nello storico e i dati si rigenerano.",
        "Script Python calcolano volume, record e massimale stimato.",
        "L’agente coach confronta quello che era previsto con quello che ho fatto. Per ogni esercizio propone carico, ripetizioni e sforzo della volta dopo, con i dati e la fonte.",
        "La nota della seduta successiva compare in Apple Notes. Le regole cambiano solo se le approvo io.",
      ],
    },
    features: [
      "Dopo l’allenamento basta un comando: la seduta entra nello storico, il coach dà il suo parere e la nota della seduta successiva compare in Apple Notes.",
      "Un agente coach valuta la seduta e propone carico, ripetizioni e sforzo della volta dopo, motivando ogni proposta con i dati e con una fonte.",
      "Record, volume settimanale, stima del massimale, durata delle sedute e stalli li calcolano script Python, sempre uguali, mai l’AI a mente.",
      "Una base scientifica di 36 temi, controllati da revisori indipendenti (modelli AI), con i DOI delle fonti controllati su Crossref con uno script.",
      "Regole di allenamento scritte (progressione, scarico, rientro dopo una pausa): nessuna vale senza la mia approvazione.",
      "Una dashboard in React con 9 schermate, tra cui esercizi, calendario, volume per muscolo su una sagoma del corpo, record, pagina del coach e report stampabile.",
    ],
    context:
      "Mi alleno circa 4 volte a settimana e volevo seguire i miei progressi senza pagare un coach. Gli allenamenti stavano in Apple Notes, scritti in formati diversi. Mi serviva un unico storico e un coach che proponesse la seduta successiva partendo dai miei dati e da studi che chiunque può controllare.",
    contribution:
      "L’idea è mia, revisori indipendenti compresi. Ho deciso cosa deve fare il coach e dove si ferma: dati solo sul mio Mac, costi minimi, nessuna regola senza la mia approvazione. Lo costruisco con gli agenti di Claude Code. Lo provo, controllo i risultati e approvo ogni modifica.",
    approach: [
      "Calcoli di volume, record e stalli affidati a script Python, mai all’AI a mente.",
      "I temi scientifici passano da revisori indipendenti e le fonti si controllano su Crossref.",
      "L’agente propone e io decido: ha l’istruzione di non modificare i file.",
    ],
    currentState:
      "Ci lavoro da ottobre 2026 e lo uso per i miei allenamenti. Resta privato perché contiene dati personali, quindi le immagini mostrano dati di prova inventati.",
    nextSteps: [
      "Approvare le regole di progressione e di scarico.",
      "In futuro, aprirlo ad altre persone con i loro dati.",
    ],
    howItWorks: {
      steps: [
        { label: "Apple Notes", text: "Dopo l’allenamento scrivo la seduta in Apple Notes." },
        { label: "Uno storico", text: "Un comando trasforma le note in un unico storico ordinato." },
        { label: "Calcoli in Python", text: "Script Python calcolano volume, record, massimale stimato e stalli. Mai l’AI." },
        { label: "Agente coach", text: "Un agente coach valuta la seduta su una base scientifica di 36 temi, controllati da revisori indipendenti (modelli AI), con i DOI delle fonti controllati su Crossref con uno script." },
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
    accent: "#ddaedf",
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
      "Un sito di una pagina per una tattoo artist: chi lo apre guarda i lavori, li filtra per stile e prepara il primo messaggio di consulenza, da inviare su Instagram.",
    why: "Una pagina sola, senza backend: il modulo prepara il messaggio e il visitatore lo copia su Instagram.",
    glance: [
      { label: "Per chi", value: "Una tattoo artist e i suoi clienti" },
      { label: "Il mio ruolo", value: "Decido cosa serve, con strumenti AI" },
      { label: "Stato", value: "In lavorazione, anteprima non pubblica" },
      { label: "Formato", value: "Una pagina statica, senza backend" },
    ],
    example: {
      title: "Dalla galleria al primo messaggio",
      steps: [
        "Il visitatore apre la pagina e guarda la galleria.",
        "Filtra per stile, per esempio fineline: il contatore dice quanti lavori restano.",
        "Apre un lavoro per vederlo ingrandito.",
        "Nel modulo scrive l’idea e sceglie zona del corpo e dimensione. Se manca un campo, il modulo lo segnala.",
        "Il sito prepara il messaggio.",
        "Il visitatore lo copia con un pulsante e lo incolla in un DM su Instagram. Il sito non invia e non prenota nulla.",
      ],
    },
    features: [
      "Galleria filtrabile per stile (fineline, microrealism, blackwork) con il contatore dei lavori.",
      "Ogni lavoro si apre ingrandito e si chiude con il pulsante o con un clic fuori.",
      "Un modulo chiede idea, zona del corpo e dimensione, controlla i campi e prepara il messaggio.",
      "Un pulsante copia il messaggio da incollare in DM su Instagram: il sito non invia e non prenota nulla.",
      "Menu per il telefono, link per saltare ai contenuti e animazioni spente con «riduci movimento».",
    ],
    context:
      "Chi visita il sito guarda i lavori di una tattoo artist e prepara il primo messaggio per Instagram. Il modulo gli chiede le tre cose che servono: idea, zona del corpo e dimensione.",
    contribution:
      "Ho deciso cosa serviva alla pagina e l’ho costruita con strumenti AI, poi ho provato galleria e modulo. Il percorso di contatto raccoglie idea, zona del corpo e dimensioni per preparare un messaggio da inviare su Instagram.",
    approach: [
      "Galleria filtrabile e immagini ingrandite per esplorare i lavori.",
      "Richiesta guidata che prepara il messaggio per Instagram.",
      "Una sola pagina statica, senza backend né calendario.",
    ],
    currentState:
      "Ci sto lavorando. È una sola pagina statica, senza backend né calendario. La richiesta la invii tu, a mano, su Instagram.",
    nextSteps: ["Rifinire la galleria e preparare un’anteprima pubblica."],
    stack: ["HTML", "CSS", "JavaScript", "Motion", "Lenis"],
    links: [],
    status: "in-development",
    visibility: "private",
    featured: false,
    accent: "#f1aab9",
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
    body: "Tre mesi di consegne a Palermo. Se c’era un problema contattavo l’assistenza, lo spiegavo e restavo calmo.",
  },
  {
    id: "esercito",
    period: "2020–2023",
    title: "Servizio nell’Esercito",
    organization: "Ministero della Difesa, Messina e Venzone (Udine)",
    body: "Tre anni di lavoro in squadra, da novembre 2020 a luglio 2023: logistica, consegne e presidio di luoghi sensibili.",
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
    body: "Ho rifatto in React il frontend di un gestionale del personale e ho discusso requisiti e usabilità con il team.",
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
      "Ho riscritto in React e TypeScript il frontend di un gestionale WordPress. Ho confermato le regole con il team. Senza backend, ho proposto dati simulati con vere chiamate API, pronte per quello futuro.",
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
    details: "Consegne a Palermo. Problemi di consegna gestiti con l’assistenza.",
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
