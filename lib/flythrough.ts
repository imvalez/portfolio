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
  kicker: string;
  title: string;
  lead: string;
  blocks: { label: string; text: string }[];
  stack: string[];
  status: string;
  links: { label: string; href?: string; note?: string }[];
};

type Copy = {
  lang: Lang;
  other: { href: string; label: string };
  meta: { title: string; description: string };
  intro: { kicker: string; name: string; role: string; lead: string; cta: string; hint: string };
  stations: Station[];
  about: { kicker: string; title: string; paragraphs: string[]; path: { period: string; text: string }[] };
  contact: { kicker: string; title: string; text: string; email: string; cv: string; projects: string };
  fallbackNote: string;
};

const images = {
  pdm: { src: "/projects/pdm-dashboard.jpg", width: 1440, height: 900 },
  matchpro: { src: "/projects/matchpro-landing.jpg", width: 1425, height: 900 },
  coach: { src: "/projects/coach-volume.jpg", width: 1440, height: 900 },
};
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
      "Junior full-stack developer from Palermo, open to relocating abroad. Three projects up close: an HR management app, MatchPro and an AI training coach.",
  },
  intro: {
    kicker: "Palermo, Italy · open to relocating abroad",
    name: "Valerio Bottari",
    role: "Junior Full-stack Developer.",
    lead: "I build web apps with AI tools: I decide what to build, test it, check it and fix it. Scroll down and the camera takes you inside three of my projects.",
    cta: "Enter the projects",
    hint: "Scroll",
  },
  stations: [
    {
      id: "pdm",
      accent: "#a5bdff",
      texture: textures.pdm,
      image: { ...images.pdm, alt: "Admin dashboard of the PDM System demo, with demo data about employees and requests." },
      kicker: "01 · Internship · PDM System",
      title: "An HR management app, rebuilt in React.",
      lead: "During my internship I rebuilt the frontend of a staff management system: attendance, absences, business trips and two kinds of users, admin and employee.",
      blocks: [
        {
          label: "The problem",
          text: "The company rules were many and hard to read from the old system. I was often working alone, so I rebuilt how the business worked by asking for confirmation, then moved on without waiting for a backend.",
        },
        {
          label: "What I did",
          text: "My idea was to simulate realistic data through real API calls, so the screens behave like the finished product. I built it with AI, then tested the app myself and ran audits on what had to exist and who sees what, until I found and fixed errors and duplicates.",
        },
      ],
      stack: ["React", "TypeScript", "Vite", "Material UI", "Redux Toolkit"],
      status: "The demo still works and anyone can try it. The backend connection is the next step.",
      links: [
        { label: "Try the demo", href: "http://vb.pdmsystem.surge.sh/" },
        { label: "Code", note: "private" },
      ],
    },
    {
      id: "matchpro",
      accent: "#9de0ba",
      texture: textures.matchpro,
      image: { ...images.matchpro, alt: "MatchPro's new landing page, not online yet: a 3D five-a-side pitch next to the headline about organising the weekly match." },
      kicker: "02 · Personal project · MatchPro",
      title: "Five-a-side football, without a hundred messages in the group chat.",
      lead: "MatchPro organises a match: create it, send the link, players join and confirm. Teams dragged onto the pitch, chat, result and a map of public matches nearby.",
      blocks: [
        {
          label: "Why",
          text: "It started from my own need to organise matches with friends. I built it alone and without funding, so I paused it. Now I am relaunching it.",
        },
        {
          label: "How I worked",
          text: "I found the problems by using the app on different devices, also with friends, then fixed the flows one by one: sign-in, invites, match codes and the first visit. These fixes are ready, not online yet.",
        },
      ],
      stack: ["React", "TypeScript", "Vite", "Supabase"],
      status: "Never used by real users yet. A public test version is online.",
      links: [
        { label: "Open the test version", href: "https://matchprotesting.vercel.app" },
        { label: "Code", note: "private" },
      ],
    },
    {
      id: "coach",
      accent: "#e0c58e",
      texture: textures.coach,
      image: { ...images.coach, alt: "Fitness Intelligence dashboard with invented demo data: weekly training volume per muscle group." },
      kicker: "03 · Personal project · Fitness Intelligence",
      title: "A training coach built with AI agents.",
      lead: "I wanted to follow my own training without paying a coach. So I built a coach that suggests the next session from my history and from studies anyone can check.",
      blocks: [
        {
          label: "How it works",
          text: "After a workout one command updates the history; an AI agent evaluates the session and proposes the next one in Apple Notes. Python scripts do the maths, never the AI. A local React dashboard shows history and progress.",
        },
        {
          label: "My idea",
          text: "21 scientific topics, each reviewed by two independent reviewers, with sources checked against Crossref. Whoever proposes is not whoever applies: changes go in only after my approval.",
        },
      ],
      stack: ["Claude Code", "Python", "React", "TypeScript"],
      status: "I use it for my own training. The screenshot uses invented demo data. The project stays private because it holds personal data.",
      links: [{ label: "Code", note: "private, it contains personal data" }],
    },
  ],
  about: {
    kicker: "04 · About me",
    title: "From graphic design to software, with a few detours.",
    paragraphs: [
      "I like helping people turn an idea into something that works. I am ready to move abroad and start a new chapter: new challenges, another culture, a career built step by step.",
      "I train about four times a week. In a team I support or lead, and when someone is better at something, I gladly let them lead.",
    ],
    path: [
      { period: "2019", text: "Diploma in Graphic Design, Palermo." },
      { period: "2019", text: "Delivery rider for Glovo: staying calm, solving problems with customers and support." },
      { period: "2020–2023", text: "Three years in the Italian Army: logistics, warehouse, inventory and teamwork." },
      { period: "2023–2026", text: "Software development course (ITS), final grade 107/110. A week in Dublin and a B1 English certificate." },
      { period: "2025–2026", text: "Internship at PDM System: the HR management frontend." },
    ],
  },
  contact: {
    kicker: "05 · Contact",
    title: "Let's talk.",
    text: "Do you have a role, a project or an idea? Write to me.",
    email: "Email me",
    cv: "Résumé",
    projects: "All projects",
  },
  fallbackNote: "3D is off on this device: here is the same story, without the camera.",
};

const it: Copy = {
  lang: "it",
  other: { href: "/", label: "English" },
  meta: {
    title: "Valerio Bottari | Junior Full-stack Developer",
    description:
      "Junior full-stack developer di Palermo, disposto a trasferirmi all'estero. Tre progetti da vicino: un gestionale del personale, MatchPro e un coach di allenamento con l'AI.",
  },
  intro: {
    kicker: "Palermo · disposto a trasferirmi all'estero",
    name: "Valerio Bottari",
    role: "Junior Full-stack Developer.",
    lead: "Sviluppo app web con strumenti AI: decido cosa costruire, provo, controllo e correggo. Scorri e la videocamera ti porta dentro tre miei progetti.",
    cta: "Entra nei progetti",
    hint: "Scorri",
  },
  stations: [
    {
      id: "pdm",
      accent: "#a5bdff",
      texture: textures.pdm,
      image: { ...images.pdm, alt: "Dashboard amministratore della demo PDM System, con dati dimostrativi su dipendenti e richieste." },
      kicker: "01 · Tirocinio · PDM System",
      title: "Un gestionale del personale, rifatto in React.",
      lead: "Durante il tirocinio ho rifatto il frontend di un gestionale del personale: presenze, assenze, trasferte e due tipi di utente, amministratore e lavoratore.",
      blocks: [
        {
          label: "Il problema",
          text: "Le regole aziendali erano tante e difficili da ricavare dal vecchio sistema. Spesso lavoravo da solo: ho ricostruito le dinamiche aziendali chiedendo conferma, poi sono andato avanti senza aspettare un backend.",
        },
        {
          label: "Cosa ho fatto",
          text: "L'idea è stata mia: simulare dati realistici con chiamate API reali, così le schermate si comportano come il prodotto finito. L'ho realizzato con l'AI, poi ho provato l'app e fatto audit su cosa andava costruito e chi vede cosa, fino a trovare e correggere errori e duplicazioni.",
        },
      ],
      stack: ["React", "TypeScript", "Vite", "Material UI", "Redux Toolkit"],
      status: "La demo funziona ancora e chiunque può provarla. Il collegamento al backend è il passo successivo.",
      links: [
        { label: "Prova la demo", href: "http://vb.pdmsystem.surge.sh/" },
        { label: "Codice", note: "non pubblico" },
      ],
    },
    {
      id: "matchpro",
      accent: "#9de0ba",
      texture: textures.matchpro,
      image: { ...images.matchpro, alt: "Nuova pagina iniziale di MatchPro, non ancora online: un campo da calcetto in 3D accanto al titolo sull'organizzazione della partita." },
      kicker: "02 · Progetto personale · MatchPro",
      title: "Il calcetto, senza cento messaggi nel gruppo.",
      lead: "MatchPro organizza la partita: la crei, mandi il link, i giocatori si iscrivono e confermano. Squadre trascinate sul campo, chat, risultato e una mappa delle partite pubbliche vicine.",
      blocks: [
        {
          label: "Perché",
          text: "È nato da una mia esigenza: organizzare le partite con gli amici. Lavoravo da solo e senza fondi, così l'ho messo in pausa. Ora lo sto riprendendo.",
        },
        {
          label: "Come ho lavorato",
          text: "Ho trovato i problemi provando l'app su vari dispositivi, anche con gli amici, poi ho sistemato i percorsi uno alla volta: accesso, inviti, codici partita e primo ingresso. Queste correzioni sono pronte, non ancora online.",
        },
      ],
      stack: ["React", "TypeScript", "Vite", "Supabase"],
      status: "Non ancora usato da utenti reali. Una versione di prova è online.",
      links: [
        { label: "Apri la versione di prova", href: "https://matchprotesting.vercel.app" },
        { label: "Codice", note: "non pubblico" },
      ],
    },
    {
      id: "coach",
      accent: "#e0c58e",
      texture: textures.coach,
      image: { ...images.coach, alt: "Dashboard di Fitness Intelligence con dati di prova inventati: volume settimanale per gruppo muscolare." },
      kicker: "03 · Progetto personale · Fitness Intelligence",
      title: "Un coach di allenamento costruito con agenti AI.",
      lead: "Volevo seguirmi da solo senza pagare un coach. Così ho costruito un coach che propone la seduta successiva partendo dal mio storico e da studi che si possono controllare.",
      blocks: [
        {
          label: "Come funziona",
          text: "Dopo l'allenamento un comando aggiorna lo storico; un agente AI valuta la seduta e propone la successiva in Apple Notes. I calcoli li fanno script Python, mai l'AI. Una dashboard locale in React mostra storico e progressi.",
        },
        {
          label: "L'idea mia",
          text: "21 temi scientifici, ognuno rivisto da due revisori indipendenti, con le fonti controllate su Crossref. Chi propone non è chi applica: le modifiche entrano solo dopo il mio ok.",
        },
      ],
      stack: ["Claude Code", "Python", "React", "TypeScript"],
      status: "Lo uso per i miei allenamenti. Lo screenshot usa dati di prova inventati. Il progetto resta privato perché contiene dati personali.",
      links: [{ label: "Codice", note: "privato, contiene dati personali" }],
    },
  ],
  about: {
    kicker: "04 · Chi sono",
    title: "Dalla grafica al software, con qualche deviazione.",
    paragraphs: [
      "Mi piace aiutare le persone a trasformare un'idea in qualcosa che funziona. Sono pronto a trasferirmi all'estero e a iniziare un nuovo capitolo: nuove sfide, un'altra cultura, una carriera costruita passo dopo passo.",
      "Mi alleno circa quattro volte a settimana. In un gruppo faccio da supporto o da guida, e se qualcuno è più bravo gli lascio volentieri il comando.",
    ],
    path: [
      { period: "2019", text: "Diploma in Grafica Pubblicitaria, Palermo." },
      { period: "2019", text: "Rider per Glovo: restare calmo, risolvere i problemi con clienti e assistenza." },
      { period: "2020–2023", text: "Tre anni nell'Esercito: logistica, magazzino, inventario e lavoro di squadra." },
      { period: "2023–2026", text: "ITS in sviluppo software, voto finale 107/110. Una settimana a Dublino e il certificato B1 di inglese." },
      { period: "2025–2026", text: "Tirocinio in PDM System: il frontend del gestionale del personale." },
    ],
  },
  contact: {
    kicker: "05 · Contatti",
    title: "Parliamone.",
    text: "Hai un ruolo, un progetto o un'idea? Scrivimi.",
    email: "Scrivimi",
    cv: "CV",
    projects: "Tutti i progetti",
  },
  fallbackNote: "Il 3D è spento su questo dispositivo: ecco la stessa storia, senza videocamera.",
};

export const flythrough = { en, it };
