/* Copy of the 3D flythrough home, English first, then Italian.
   Facts only from ../cv/Profilo.md and linkedin/docs/incarichi/_risposte-29-11.md:
   AI is described as the way Valerio builds (he decides, tests, checks and fixes),
   never as code written by hand. The coach shows invented demo data only. */

export type Lang = "en" | "it";

export type Station = {
  id: string;
  accent: string;
  image: { src: string; alt: string; width: number; height: number };
  /** 1024 px copy for the 3D screen: about half the GPU memory of the full screenshot */
  texture: string;
  /** Two more real screens: smaller 3D screens next to the main one, thumbnails in the plain page */
  extras: { src: string; texture: string; alt: string; width: number; height: number }[];
  kicker: string;
  title: string;
  lead: string;
  blocks: { label: string; text: string }[];
  /** 2-3 short verifiable facts shown in evidence */
  proof: string[];
  stack: string[];
  status: string;
  links: { label: string; href?: string; note?: string }[];
};

type Copy = {
  lang: Lang;
  other: { href: string; label: string };
  meta: { title: string; description: string };
  intro: { kicker: string; name: string; role: string; lead: string; method: string; facts: string[]; cta: string; hint: string };
  stations: Station[];
  about: { kicker: string; title: string; paragraphs: string[] };
  contact: { kicker: string; title: string; text: string; email: string; cv: string; projects: string };
  /** label of the PDF résumé download, in the hero and in the contact section */
  cvDownload: string;
  /** accessible name of the compact "how it works" steps in a station card */
  flow: string;
  fallbackNote: string;
};

const images = {
  pdm: { src: "/projects/pdm-dashboard.jpg", width: 1440, height: 900 },
  matchpro: { src: "/projects/matchpro-landing.jpg", width: 1425, height: 900 },
  coach: { src: "/projects/coach-volume.jpg", width: 1440, height: 900 },
};
/* extra screens: full image for the HTML thumbnails, 1024 px copy for the 3D */
const extra = (name: string, width = 1440) => ({ src: `/projects/${name}.jpg`, texture: `/projects/3d/${name}.jpg`, width, height: 900 });

const textures = {
  pdm: "/projects/3d/pdm-dashboard.jpg",
  matchpro: "/projects/3d/matchpro-landing.jpg",
  coach: "/projects/3d/coach-volume.jpg",
};

const en: Copy = {
  lang: "en",
  other: { href: "/it", label: "Italiano" },
  meta: {
    title: "Valerio Bottari | Junior Full-stack Developer",
    description:
      "Junior full-stack developer from Palermo, EU citizen, open to relocating abroad. I rebuilt an HR app in React during my internship, and the demo is live.",
  },
  intro: {
    kicker: "Palermo, Italy · available now",
    name: "Valerio Bottari",
    role: "Junior Full-stack Developer.",
    lead: "I build web apps in React and TypeScript. During my internship I rebuilt the frontend of an HR app, and the demo is still online.",
    method: "I build with AI tools: I decide what to build, then test, check and fix.",
    facts: ["EU citizen, ready to relocate", "ITS diploma, 107/110", "Live demo, no login"],
    cta: "See the projects",
    hint: "Scroll",
  },
  stations: [
    {
      id: "pdm",
      accent: "#a5bdff",
      texture: textures.pdm,
      image: { ...images.pdm, alt: "Admin dashboard of the PDM System demo, with demo data about employees and requests." },
      extras: [
        { ...extra("pdm-richieste"), alt: "PDM System demo, leave requests: counters, filters and a table of demo requests with dates, notes and actions." },
        { ...extra("pdm-trasferte"), alt: "PDM System demo, business trips: approved, pending and rejected totals and a table with destination, job code, cost and approval steps." },
      ],
      kicker: "01 · Internship · PDM System",
      title: "Rebuild an HR app before its backend exists.",
      lead: "At my internship I rebuilt the React frontend of a staff management system: attendance, leave, business trips. Admins and employees each get their own area.",
      blocks: [
        {
          label: "Rules buried in the old system",
          text: "The company rules were many, and they lived inside the old WordPress app. I was often on my own, so I pieced them together and checked them with the team before building.",
        },
        {
          label: "Fake data, real calls",
          text: "There was no backend yet. My idea: realistic simulated data served through real API calls, so the screens behave like the finished product. One switch moves them to a real server.",
        },
      ],
      proof: ["Admin and employee, two separate areas", "One click to enter, no credentials", "Errors and duplicates found by testing and audits"],
      stack: ["React", "TypeScript", "Vite", "Material UI", "Redux Toolkit"],
      status: "Demo data for now. Backend and real sign-in come next.",
      links: [
        { label: "Try the demo", href: "http://vb.pdmsystem.surge.sh/" },
        { label: "How it works", href: "/projects/hrm-gestionale" },
      ],
    },
    {
      id: "matchpro",
      accent: "#9de0ba",
      texture: textures.matchpro,
      image: { ...images.matchpro, alt: "MatchPro's new landing page, not online yet: a 3D five-a-side pitch next to the headline about organising the weekly match." },
      extras: [
        { ...extra("matchpro-2", 1425), alt: "MatchPro landing page, not online yet: the new match form with date, time, pitch and the 5, 7 or 11-a-side format." },
        { ...extra("matchpro-3", 1425), alt: "MatchPro landing page, not online yet: two teams placed on the pitch, with a button to save the line-up." },
      ],
      kicker: "02 · Personal project · MatchPro",
      title: "Five-a-side football, without a hundred messages in the group chat.",
      lead: "Organising matches with friends was my own problem first. Create the match and send one link: players join, confirm and end up in a team on the pitch.",
      blocks: [
        {
          label: "Tested on phones, with friends",
          text: "I found the problems by using the app on different devices, with friends too. Then I fixed sign-in, invites, match codes and the first visit, one flow at a time.",
        },
        {
          label: "The rules live in the database",
          text: "Every action goes through database functions, with access rules (RLS) on every table. The app never writes to the data directly.",
        },
      ],
      proof: ["Invite by link, join with Google", "Teams built by dragging players onto the pitch", "5, 7 or 11 a side, with a map of public matches"],
      stack: ["React", "TypeScript", "Vite", "Supabase"],
      status: "A prototype, no real users yet. I paused it while working alone with no funding, and now I'm picking it back up.",
      links: [
        { label: "Open the test version", href: "https://matchprotesting.vercel.app" },
        { label: "How it works", href: "/projects/matchpro" },
      ],
    },
    {
      id: "coach",
      accent: "#e0c58e",
      texture: textures.coach,
      image: { ...images.coach, alt: "Fitness Intelligence dashboard with invented demo data: weekly training volume per muscle group." },
      extras: [
        { ...extra("coach-calendario"), alt: "Fitness Intelligence calendar with invented demo data: a year of sessions as a heatmap and streak counters." },
        { ...extra("coach-esercizio"), alt: "Fitness Intelligence exercise page with invented demo data: bench press records, estimated one-rep max and a load chart." },
      ],
      kicker: "03 · Personal project · Fitness Intelligence",
      title: "I train about 4 times a week and wanted a coach I didn't have to pay.",
      lead: "So I built one. After a workout I run one command, the session joins my history and the next one shows up in Apple Notes.",
      blocks: [
        {
          label: "The AI never does the maths",
          text: "Records, weekly volume, estimated 1RM and plateaus come from Python scripts. Same result every time. The agent reviews the session and proposes load, reps and effort, each backed by data and a source.",
        },
        {
          label: "Two reviewers per topic was my idea",
          text: "Each of the 21 scientific topics behind the advice went through 2 independent reviewers. No rule changes until I approve it.",
        },
      ],
      proof: ["465 DOIs checked on Crossref", "I use it for my own training"],
      stack: ["Claude Code", "Python", "React", "TypeScript"],
      status: "Private, because it holds my personal data: the screenshots show invented demo data.",
      links: [
        { label: "How it works", href: "/projects/fitness-intelligence" },
      ],
    },
  ],
  about: {
    kicker: "04 · About me",
    title: "Before software, a warehouse and a motorbike.",
    paragraphs: [
      "I spent 3 years in the Italian Army. Logistics, a field warehouse, counting tents for the camps, moving goods with a pallet truck, guarding sensitive sites. Tasks changed almost every day. Before that I delivered for Glovo. When a customer sent me somewhere with nobody there, I called support, explained and kept calm. Sometimes in the rain, on a motorbike.",
      "I'm Sicilian and I like being around people. I'm good at working out what someone actually wants, and I like helping them get there. In a group I support or lead, and if someone is better at something I'm glad to let them lead. The coach was born in the gym. Now I want to build my career abroad, with new challenges and another culture to live in.",
    ],
  },
  contact: {
    kicker: "05 · Contact",
    title: "Looking for a junior full-stack role abroad.",
    text: "I want a junior full-stack or software developer job abroad, and I can start now. At first I'd like to work next to someone more experienced. I'm comfortable talking with clients, too.",
    email: "Email me",
    cv: "Résumé",
    projects: "See all projects",
  },
  cvDownload: "Download CV",
  flow: "How it works, step by step",
  fallbackNote: "3D is off on this device, so here's the same story without the camera.",
};

const it: Copy = {
  lang: "it",
  other: { href: "/", label: "English" },
  meta: {
    title: "Valerio Bottari | Junior Full-stack Developer",
    description:
      "Junior full-stack developer di Palermo, cittadino UE, disposto a trasferirmi all'estero. Nel tirocinio ho rifatto in React un gestionale del personale, e la demo è online.",
  },
  intro: {
    kicker: "Palermo · disponibile da subito",
    name: "Valerio Bottari",
    role: "Junior Full-stack Developer.",
    lead: "Sviluppo app web in React e TypeScript. Nel tirocinio ho rifatto il frontend di un gestionale del personale, e la demo è ancora online.",
    method: "Sviluppo con strumenti AI: decido cosa costruire, poi provo, controllo e correggo.",
    facts: ["Cittadino UE, pronto a trasferirmi", "Diploma ITS, 107/110", "Demo aperta, senza login"],
    cta: "Guarda i progetti",
    hint: "Scorri",
  },
  stations: [
    {
      id: "pdm",
      accent: "#a5bdff",
      texture: textures.pdm,
      image: { ...images.pdm, alt: "Dashboard amministratore della demo PDM System, con dati dimostrativi su dipendenti e richieste." },
      extras: [
        { ...extra("pdm-richieste"), alt: "Demo PDM System, richieste di ferie e permessi: contatori, filtri e una tabella di richieste dimostrative con date, note e azioni." },
        { ...extra("pdm-trasferte"), alt: "Demo PDM System, trasferte: totali approvate, in attesa e respinte e una tabella con destinazione, commessa, costo e passaggi di approvazione." },
      ],
      kicker: "01 · Tirocinio · PDM System",
      title: "Rifare un gestionale prima che esista il backend.",
      lead: "Nel tirocinio ho rifatto in React il frontend di un gestionale del personale: presenze, ferie, trasferte. Amministratore e dipendente hanno ciascuno la propria area.",
      blocks: [
        {
          label: "Regole nascoste nel vecchio sistema",
          text: "Le regole aziendali erano tante e stavano dentro il vecchio gestionale WordPress. Spesso ero da solo: le ho ricostruite pezzo per pezzo e le ho fatte confermare al team prima di costruire.",
        },
        {
          label: "Dati finti, chiamate vere",
          text: "Il backend non c'era ancora. L'idea è stata mia: dati simulati realistici, serviti da chiamate API vere, così le schermate si comportano come il prodotto finito. Un interruttore le sposta su un server reale.",
        },
      ],
      proof: ["Amministratore e dipendente, due aree separate", "Si entra con un clic, senza credenziali", "Errori e doppioni trovati con prove e audit"],
      stack: ["React", "TypeScript", "Vite", "Material UI", "Redux Toolkit"],
      status: "Per ora dati di prova. Backend e accesso reale sono il passo successivo.",
      links: [
        { label: "Prova la demo", href: "http://vb.pdmsystem.surge.sh/" },
        { label: "Come funziona", href: "/it/projects/hrm-gestionale" },
      ],
    },
    {
      id: "matchpro",
      accent: "#9de0ba",
      texture: textures.matchpro,
      image: { ...images.matchpro, alt: "Nuova pagina iniziale di MatchPro, non ancora online: un campo da calcetto in 3D accanto al titolo sull'organizzazione della partita." },
      extras: [
        { ...extra("matchpro-2", 1425), alt: "Pagina iniziale di MatchPro, non ancora online: il modulo della nuova partita con data, ora, campo e formato 5, 7 o 11." },
        { ...extra("matchpro-3", 1425), alt: "Pagina iniziale di MatchPro, non ancora online: due squadre schierate sul campo, con il pulsante per salvare la formazione." },
      ],
      kicker: "02 · Progetto personale · MatchPro",
      title: "Il calcetto, senza cento messaggi nel gruppo.",
      lead: "Organizzare le partite con gli amici era prima di tutto un problema mio. Crei la partita e mandi un link: i giocatori si iscrivono, confermano e finiscono in squadra sul campo.",
      blocks: [
        {
          label: "Provato sui telefoni, con gli amici",
          text: "Ho trovato i problemi usando l'app su vari dispositivi, anche con gli amici. Poi ho sistemato accesso, inviti, codici partita e primo ingresso, un percorso alla volta.",
        },
        {
          label: "Le regole stanno nel database",
          text: "Ogni azione passa da funzioni del database, con regole di accesso (RLS) su tutte le tabelle. L'app non scrive mai direttamente sui dati.",
        },
      ],
      proof: ["Invito con un link, accesso con Google", "Squadre fatte trascinando i giocatori sul campo", "Partite a 5, 7 o 11, anche su mappa"],
      stack: ["React", "TypeScript", "Vite", "Supabase"],
      status: "Un prototipo, ancora senza utenti reali. L'avevo fermato perché lavoravo da solo e senza fondi, e ora lo sto riprendendo.",
      links: [
        { label: "Apri la versione di prova", href: "https://matchprotesting.vercel.app" },
        { label: "Come funziona", href: "/it/projects/matchpro" },
      ],
    },
    {
      id: "coach",
      accent: "#e0c58e",
      texture: textures.coach,
      image: { ...images.coach, alt: "Dashboard di Fitness Intelligence con dati di prova inventati: volume settimanale per gruppo muscolare." },
      extras: [
        { ...extra("coach-calendario"), alt: "Calendario di Fitness Intelligence con dati di prova inventati: un anno di sedute come mappa di calore e contatori di continuità." },
        { ...extra("coach-esercizio"), alt: "Pagina esercizio di Fitness Intelligence con dati di prova inventati: record di panca piana, massimale stimato e grafico del carico." },
      ],
      kicker: "03 · Progetto personale · Fitness Intelligence",
      title: "Mi alleno circa 4 volte a settimana e volevo un coach senza doverlo pagare.",
      lead: "Così me lo sono costruito. Dopo l'allenamento lancio un comando, la seduta entra nello storico e la successiva compare in Apple Notes.",
      blocks: [
        {
          label: "I conti non li fa mai l'AI",
          text: "Record, volume settimanale, massimale stimato e stalli li calcolano script Python. Stesso risultato ogni volta. L'agente valuta la seduta e propone carico, ripetizioni e sforzo, ognuno con dati e fonte.",
        },
        {
          label: "Due revisori per tema: idea mia",
          text: "Ognuno dei 21 temi scientifici dietro i consigli è passato da 2 revisori indipendenti. Nessuna regola cambia finché non la approvo io.",
        },
      ],
      proof: ["465 DOI verificati su Crossref", "Lo uso per i miei allenamenti"],
      stack: ["Claude Code", "Python", "React", "TypeScript"],
      status: "Privato, perché contiene i miei dati personali: gli screenshot mostrano dati di prova inventati.",
      links: [
        { label: "Come funziona", href: "/it/projects/fitness-intelligence" },
      ],
    },
  ],
  about: {
    kicker: "04 · Chi sono",
    title: "Prima del codice, un magazzino e una moto.",
    paragraphs: [
      "Ho passato 3 anni nell'Esercito. Logistica, un magazzino da campo, l'inventario delle tende per i campi, merci caricate e scaricate con il transpallet, presidio di luoghi sensibili. Le mansioni cambiavano quasi ogni giorno. Prima ancora facevo il rider per Glovo. Se un cliente mi mandava in un posto dove non c'era nessuno, chiamavo l'assistenza, spiegavo e restavo calmo. A volte sotto la pioggia, in moto.",
      "Sono siciliano e mi piace stare in mezzo alla gente. Capisco bene cosa vuole chi ho davanti, e mi piace aiutarlo ad arrivarci. In un gruppo faccio da supporto o da guida, e se qualcuno è più bravo gli lascio volentieri il comando. Il coach è nato in palestra. Ora voglio costruire la mia carriera all'estero, con sfide nuove e un'altra cultura da vivere.",
    ],
  },
  contact: {
    kicker: "05 · Contatti",
    title: "Cerco un ruolo da junior full-stack all'estero.",
    text: "Cerco lavoro come junior full-stack o software developer all'estero, e posso iniziare subito. All'inizio mi piacerebbe lavorare accanto a qualcuno con più esperienza. Con i clienti mi trovo a mio agio.",
    email: "Scrivimi",
    cv: "CV",
    projects: "Tutti i progetti",
  },
  cvDownload: "Scarica il CV",
  flow: "Come funziona, passo per passo",
  fallbackNote: "Qui il 3D è spento: stessa storia, senza videocamera.",
};

export const flythrough = { en, it };
