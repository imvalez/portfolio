import {
  drivingLicenses,
  languageSkills,
  projectStatus,
  projects,
  resumeEducation,
  resumeExperiences,
  story,
  technicalSkillGroups,
  type Project,
} from "@/lib/content";
import type { Lang } from "@/lib/flythrough";

/* English versions of lib/content.ts. Italian stays the source; every English
   text says the same facts, nothing more. Fields not listed (slug, stack,
   hrefs, covers, accents) are shared. */

type ProjectText = Pick<
  Project,
  "title" | "category" | "summary" | "features" | "context" | "contribution" | "approach" | "howItWorks" | "currentState" | "nextSteps" | "links"
> & { coverAlt?: string };

const projectsEn: Record<string, ProjectText> = {
  "hrm-gestionale": {
    title: "PDM System",
    category: "HR management app",
    summary:
      "The React frontend of a staff management system, rebuilt during my internship. Two areas, admin and employee: staff records, leave, business trips, clock-ins, monthly reports and a calendar.",
    features: [
      "Two separate areas: employees get a shorter menu and cannot open the admin pages.",
      "Staff records: a list with search and filters by role and team, remaining leave, an employee profile and a form to add new staff.",
      "Leave, permit and sick-day requests with dates, notes and an attachment; the admin filters them and approves or rejects them from the dashboard.",
      "Business trips with destination, job code, dates and costs, totals by status and a two-step approval: manager, then travel manager.",
      "Clock-in and clock-out from the dashboard, and a history with durations and anomalies such as a missing clock-out.",
      "A dashboard with who is in, who is away, leave balances and a monthly calendar.",
      "Monthly attendance reports, day by day, with hours worked and codes for leave, sick days and holidays.",
      "Company settings: holidays and closures, teams with a leader, leave types and roles.",
    ],
    context:
      "From July 2025 to January 2026 I was an intern at PDM System. Their staff records, attendance and requests ran on WordPress. My job was the React rewrite of the admin and employee areas.",
    contribution:
      "I was often on my own. The rules were many and lived in the old system, so I pieced them together and checked requirements and usability with the team. There was no backend, and I didn't wait for one. Simulated data through real API calls was my idea: the screens behave like the finished product. I built it with AI. Testing the app and auditing who sees what turned up errors and duplicates. I fixed them.",
    approach: [
      "Simulated data through real API calls: one switch moves from demo data to a real server without rewriting the screens.",
      "Different menus, pages and permissions for the two roles, with reusable components.",
      "Testing the app and auditing who sees what, until errors and duplicates were gone.",
    ],
    currentState:
      "The demo is live and you don't need a login: one click to enter as admin or employee. It runs on demo data, so changes vanish when you reload. Backend and real sign-in are next.",
    nextSteps: [
      "Connect the backend and real sign-in.",
      "PDF and Excel export of the reports and real notifications, today only in the interface.",
    ],
    links: [
      { label: "Try the demo", href: "http://vb.pdmsystem.surge.sh/" },
      { label: "Code", note: "Private code" },
    ],
    howItWorks: {
      steps: [
        { label: "Two roles", text: "React screens for two roles: admin and employee." },
        { label: "Data service", text: "One data service makes real API calls." },
        { label: "Simulated data", text: "Today it answers with realistic simulated data. One switch moves it to a real server without rewriting the screens." },
        { label: "Permissions", text: "Permissions decide who sees what." },
      ],
    },
    coverAlt: "Admin dashboard of the PDM System demo, with demo data about employees and requests.",
  },
  matchpro: {
    title: "MatchPro",
    category: "Organising five-a-side football",
    summary:
      "A web app for 5, 7 or 11-a-side football. Create the match and send the link. Players join and confirm, you drag them into teams on the pitch, and the chat stays with the match. A personal project in React and Supabase.",
    features: [
      "Create a 5, 7 or 11-a-side match with date, time and a pitch searched on OpenStreetMap; private (link only) or public.",
      "Invite with a link: whoever opens it sees the match even without an account, signs in with Google and joins; share it on WhatsApp or with one tap.",
      "Join directly or send a request the organiser approves; each player confirms attendance, and if the match changes the confirmations start again.",
      "The organiser edits, closes or cancels the match, adds players without an account and records the score; if they leave, the role passes to the first player who joined.",
      "Two teams and formations built by dragging players onto the pitch, with a button for automatic placement.",
      "A match chat for the participants.",
      "Discover: public matches nearby on a list and a map, filtered by date, distance, skill level and format.",
      "A profile with position and level, stats, badges, friends and suggested players from the same area; it installs on the phone like an app.",
    ],
    context:
      "Picking a pitch and a time. Chasing confirmations in the group chat. Telling everyone what changed. MatchPro puts all of it in one web app.",
    contribution:
      "It started from my own need: organising matches with friends. I build it with AI tools, in React, TypeScript and Supabase. Testing it on different devices, with friends too, is how I found the problems. I fixed sign-in, invites, match codes and the first visit.",
    approach: [
      "Creating, browsing and joining matches as the core flows of the product.",
      "Every action goes through database functions with access rules (RLS) on every table: the app never writes to the data directly.",
      "Export your own data, delete your account and pick one of five themes in the settings.",
    ],
    currentState:
      "No real users yet. I paused it while I was working alone with no funding. Now I'm bringing it back. The test version online doesn't have the latest fixes or the new landing page yet, and notifications, emails and a paid plan aren't on.",
    nextSteps: [
      "Publish the sign-in and invite fixes and the new landing page.",
      "Build real notifications for new matches and messages.",
    ],
    links: [
      { label: "Open the test version", href: "https://matchprotesting.vercel.app" },
      { label: "Code", note: "Private code" },
    ],
    coverAlt: "MatchPro's new landing page, not online yet: a 3D five-a-side pitch next to the headline about organising the weekly match.",
  },
  "sito-vivo": {
    title: "Sito Vivo",
    category: "Tools for local businesses",
    summary:
      "Website, bookings and a voice assistant for local businesses. The first pilot is a barber shop: a concrete case to test conversation and appointments.",
    features: [
      "A public page for the business built from database data: services with duration and price, opening hours, address, phone and map.",
      "An AI assistant answers only from published services, prices and hours; if a fact is missing, it says it cannot confirm it.",
      "The assistant checks free slots in the database and proposes only those.",
      "Guided booking with a summary and confirmation: the chat cannot write bookings on its own, and an uncertain request is checked before retrying, so there are no duplicates.",
      "Names, phone numbers and emails stay out of the chat: the assistant points to the booking form.",
      "Voice in the browser, always started by the user: dictation with a review of the text, and answers read aloud on request.",
      "Barber's agenda: walk-in appointments, move, cancel and block slots, also by voice command, always with a preview before applying.",
      "Private area with login: each shop is visible only to authorised people, and its page goes live only after the owner approves it.",
    ],
    context:
      "Sito Vivo connects how a business presents itself to its services and appointments. The pilot is for a barber shop and so far uses only test data.",
    contribution:
      "I decide what to build and how the assistant should behave, build it with AI tools, then test and fix: interfaces, the dialogue with the customer and the steps between choosing a service, availability and confirming the appointment.",
    approach: [
      "Services, availability and a summary before the booking is confirmed.",
      "Dictating the question and reading the answer aloud, started by the user.",
      "A private pilot with synthetic data to test conversation and booking.",
    ],
    currentState:
      "The preview is private and uses test data. It is a working prototype, but the experience needs simplifying and voice has not yet been tested with a real microphone.",
    nextSteps: [
      "Polish the step from conversation to booking.",
      "Check the voice experience and the full flow in the pilot.",
    ],
    links: [],
  },
  "fitness-intelligence": {
    title: "Fitness Intelligence",
    category: "Training coach with AI agents",
    summary:
      "A personal training coach built with AI agents. Python scripts do the maths, an agent reviews each session, and every piece of advice points to a checked source and says how sure it is.",
    features: [
      "After a workout, one command is enough: the note written at the gym goes into the history, the coach gives feedback and the next session's note appears in Apple Notes.",
      "Apple Notes entries, written in different formats, become one ordered history.",
      "A coach agent reviews the session and proposes next time's load, reps and effort, backing each proposal with data and a source.",
      "Records, weekly volume, estimated one-rep max, session length and plateaus are calculated by Python scripts, the same way every time, never by the AI in its head.",
      "A science base of 21 topics, each reviewed by two independent reviewers, with 465 DOIs checked against Crossref.",
      "Written training rules (progression, deload, coming back after a break): none applies without my approval.",
      "A React dashboard with ten screens: exercises, calendar, volume per muscle on a body map, records, a coach page and a printable report for any period.",
    ],
    context:
      "I train about 4 times a week and wanted to follow my own progress without paying a coach. My workouts sat in Apple Notes, in different formats. I needed one history and a coach that suggests the next session from my data and from studies anyone can check.",
    contribution:
      "The idea is mine, the independent reviewers too. I set what the coach must do and where it stops: data stays on my Mac, costs stay minimal, and no rule applies without my approval. I build it with AI agents. I test it, check the results and approve every change.",
    approach: [
      "Volume, records and plateaus are calculated by Python scripts, never by the AI in its head.",
      "Every scientific topic goes through two independent reviewers and sources are checked against Crossref.",
      "The agent proposes and I decide: it is told never to edit files.",
    ],
    currentState:
      "I use it for my own training. It stays private because it holds personal data, so the images show invented demo data.",
    nextSteps: [
      "Approve the progression and deload rules.",
      "In the future, open it to other people with their own data.",
    ],
    links: [{ label: "Code", note: "Private: it contains personal data" }],
    howItWorks: {
      steps: [
        { label: "Apple Notes", text: "After a workout I write the session in Apple Notes." },
        { label: "One history", text: "One command turns the notes into one ordered history." },
        { label: "Python maths", text: "Python scripts calculate volume, records, estimated one-rep max and plateaus. Never the AI." },
        { label: "Coach agent", text: "A coach agent reviews the session against a science base of 21 topics, each checked by two independent reviewers, with 465 DOIs checked on Crossref." },
        { label: "Next session", text: "It writes the next session in Apple Notes." },
        { label: "My approval", text: "Training rules change only after I approve." },
      ],
      note: "A local React dashboard shows the history.",
    },
    coverAlt: "Fitness Intelligence dashboard with invented demo data: weekly training volume per muscle group.",
  },
  "portfolio-tattoo": {
    title: "Portfolio for a tattoo artist",
    category: "Tattoo artist portfolio",
    summary:
      "A portfolio for a tattoo artist: a filterable gallery, enlarged images and a guided consultation request sent through Instagram.",
    features: [
      "A gallery filterable by style (fineline, microrealism, blackwork) with a work counter.",
      "Each piece opens full screen and closes with a click outside or Esc.",
      "A form asks for the idea, body area and size, checks the fields and prepares the message.",
      "A button copies the message to paste into an Instagram DM: the site sends and books nothing.",
      "Mobile menu, a skip-to-content link and animations off with 'reduce motion'.",
    ],
    context:
      "The site presents a tattoo artist's work and guides the first contact on Instagram. Gallery and consultation request are the two main paths.",
    contribution:
      "I decided what the page needed and built it with AI tools, then tested the gallery and the form. The contact path collects the idea, body area and size to prepare a message to send on Instagram.",
    approach: [
      "Filterable gallery and enlarged images to explore the work.",
      "A guided request that prepares the message for Instagram.",
      "Mobile menu, a lightbox you can close with Esc, animations off with 'reduce motion'.",
    ],
    currentState: "The site is in progress: a single static page, with no backend or calendar. The consultation request is prepared for sending by hand on Instagram.",
    nextSteps: ["Polish the gallery and prepare a public preview."],
    links: [],
  },
};

const storyEn: Record<string, { period?: string; title: string; organization: string; body: string }> = {
  grafica: {
    title: "Diploma in Graphic Design",
    organization: "IIS Einaudi Pareto, Palermo",
    body: "High school diploma in advertising graphic design, EQF level 4.",
  },
  glovo: {
    title: "Delivery rider for Glovo",
    organization: "Glovo, Palermo",
    body: "Deliveries by motorbike in Palermo: staying calm, also in the rain, and solving problems with customers and support.",
  },
  esercito: {
    title: "Italian Army",
    organization: "Ministry of Defence, Messina and Venzone (Udine)",
    body: "Three years of service, from November 2020 to July 2023: logistics and warehouse (inventory, maintenance, loading and unloading goods), guarding sensitive sites and tasks that changed almost every day, always in a team.",
  },
  its: {
    title: "Software development course",
    organization: "Steve Jobs Academy, Palermo",
    body: "I completed the ITS course in software development: 1080 hours of training and 720 of internship, final grade 107/110. During the course, a week in Dublin and a B1 English certificate.",
  },
  pdm: {
    title: "Frontend at PDM System",
    organization: "PDM System, Bagheria",
    body: "I worked on the React frontend of a staff management system, checking requirements and usability with the team.",
  },
  oggi: {
    period: "Today",
    title: "Websites, apps and prototypes",
    organization: "Web, sport and local businesses",
    body: "I am working on MatchPro for five-a-side football, Sito Vivo for local businesses, the Fitness Intelligence coach and a portfolio for a tattoo artist.",
  },
};

const resumeEn = {
  experiences: [
    {
      role: "Software development internship",
      company: "PDM System S.r.l.",
      period: "July 2025 – January 2026",
      location: "Bagheria",
      details:
        "Design and development of the React frontend for the rewrite of a WordPress management system. Requirements and usability with the team, flow design and simulated data. Data access prepared for future integration with APIs and a database.",
    },
    {
      role: "Soldier",
      company: "Italian Ministry of Defence",
      period: "November 2020 – July 2023",
      location: "Messina and Venzone (Udine)",
      details: "Logistics and warehouse: inventory, maintenance, loading and unloading goods. Guarding sensitive sites and teamwork.",
    },
    {
      role: "Delivery rider",
      company: "Glovo",
      period: "April – June 2019",
      location: "Palermo",
      details: "Deliveries by motorbike. Handling problems with customers and support while staying calm.",
    },
  ],
  education: [
    {
      title: "ITS diploma in software development",
      school: "Steve Jobs Academy",
      period: "November 2023 – January 2026",
      location: "Palermo",
      details:
        "Higher technician for methods and technologies for software systems development. 1080 hours of training, 720 hours of internship. Final grade 107/110, EQF level 5.",
    },
    {
      title: "Diploma in Graphic Design",
      school: "IIS Einaudi Pareto",
      period: "July 2019",
      location: "Palermo",
      details: "High school diploma in advertising graphic design, EQF level 4.",
    },
  ],
  skills: [
    { category: "Technologies used in the projects", items: ["React", "TypeScript", "JavaScript", "HTML", "CSS"] },
    { category: "Project types", items: ["Web apps", "Management systems", "Portfolio websites", "Prototyping"] },
    {
      category: "Work and tools",
      items: ["Requirements and user flows", "Components and data access", "AI-assisted development"],
    },
  ],
  languages: ["Italian (native)", "English B1"],
  licenses: ["Driving licence A", "Driving licence B"],
};

/** All the content a page needs, in one language. */
export function localized(lang: Lang) {
  if (lang === "it") {
    return {
      projects,
      projectStatus,
      story,
      resume: {
        experiences: resumeExperiences,
        education: resumeEducation,
        skills: technicalSkillGroups,
        languages: languageSkills,
        licenses: drivingLicenses,
      },
    };
  }
  return {
    projects: projects.map((project): Project => {
      const { coverAlt, ...text } = projectsEn[project.slug];
      return {
        ...project,
        ...text,
        cover: project.cover && coverAlt ? { ...project.cover, alt: coverAlt } : project.cover,
      };
    }),
    projectStatus: { "in-development": "In development", prototype: "Prototype", completed: "Completed" },
    story: story.map((chapter) => ({ ...chapter, ...storyEn[chapter.id] })),
    resume: resumeEn,
  };
}

/** "" for English, "/it" for Italian: the prefix of every internal link. */
export const basePath = (lang: Lang) => (lang === "it" ? "/it" : "");
