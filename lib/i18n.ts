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
  "title" | "category" | "summary" | "why" | "glance" | "example" | "features" | "context" | "contribution" | "approach" | "howItWorks" | "currentState" | "nextSteps" | "links"
> & { coverAlt?: string };

const projectsEn: Record<string, ProjectText> = {
  "hrm-gestionale": {
    title: "PDM System",
    category: "HR management app",
    summary:
      "A staff management system for a company: employees clock in and ask for leave, and the admin sees staff records, requests, business trips and reports. As an intern I rebuilt its frontend in React.",
    why: "Live demo with no login, from a 720-hour internship.",
    glance: [
      { label: "Who it is for", value: "A company's admins and employees" },
      { label: "My role", value: "React frontend, 720-hour internship" },
      { label: "Status", value: "Live demo, demo data" },
      { label: "Demo", value: "No login, one click" },
    ],
    example: {
      title: "A leave request, from sending it to the admin's list",
      steps: [
        "In the demo I enter as an employee with one click.",
        "I open \"New request\" and pick leave, permit or sick day.",
        "I add the dates, a note and, if needed, a PNG, JPG or PDF attachment.",
        "I send it. The request shows up with the status \"Sent\".",
        "In the admin's list the request can be filtered by status, and you open its detail.",
      ],
    },
    features: [
      "2 separate areas: employees cannot open the admin pages.",
      "Staff records: a list with search and filters by role and team, remaining leave, an employee profile and a form to add new staff.",
      "Leave, permit and sick-day requests with dates, notes and an attachment, in a list you can filter by status.",
      "Business trips with destination, job code, dates and costs. They show the two approval steps, manager and then travel manager; in the demo approving only changes the status on screen.",
      "Clock-in and clock-out from the employee dashboard, and a history with durations and anomalies such as a missing clock-out.",
      "Monthly attendance reports, day by day, with hours worked and codes for leave, sick days and other absences.",
    ],
    context:
      "From July 2025 to January 2026 I was an intern at PDM System. Their staff records, attendance and requests ran on WordPress. My job was the React rewrite of the admin and employee areas.",
    contribution:
      "It was a 720-hour internship and I was often on my own. The rules lived in the old WordPress app, so I pieced them together and checked requirements and usability with the team. There was no backend, and I didn't wait for one. Simulated data through real API calls was my idea: the screens behave like the finished product. I built it with AI. Testing the app and auditing who sees what turned up errors and duplicates. I fixed them.",
    approach: [
      "Simulated data through real API calls: one switch moves from demo data to a real server without rewriting the screens.",
      "Different menus, pages and permissions for the two roles, with reusable components.",
      "Testing the app and auditing who sees what, until errors and duplicates were gone.",
    ],
    currentState:
      "The demo is live and you don't need a login: one click to enter as admin or employee. It runs on demo data, so changes vanish when you reload. The dashboard counters are fixed values and the approve and reject buttons are not connected yet. Backend and real sign-in are next.",
    nextSteps: [
      "Connect the backend and real sign-in, and with them approving and rejecting requests.",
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
      "A web app for organising 5, 7 or 11-a-side football matches. Create the match and send a link, players join and confirm, and you put them in teams on the pitch. A personal project, born from a problem of mine.",
    why: "Test version online, with a Supabase database and access rules on every table.",
    glance: [
      { label: "Who it is for", value: "Anyone organising football with friends" },
      { label: "My role", value: "Idea, testing and fixes, with AI tools" },
      { label: "Status", value: "Prototype, no real users" },
      { label: "Demo", value: "Test version online" },
    ],
    example: {
      title: "A five-a-side match, from invite to line-up",
      steps: [
        "The organiser creates the match: 5-a-side, date, time and a pitch searched on OpenStreetMap.",
        "They send the link to the group on WhatsApp.",
        "A friend opens the link, sees the match even without an account and signs in with Google.",
        "They join, or ask to join and the organiser approves. Then they confirm attendance.",
        "The organiser drags the players into the two teams on the pitch, or uses automatic placement.",
        "Before the match, players write to each other in the match chat.",
      ],
    },
    features: [
      "Create a 5, 7 or 11-a-side match with date, time and a pitch searched on OpenStreetMap; private or public. You share it with a link: whoever opens it sees it even without an account.",
      "Join directly or send a request the organiser approves. Each player confirms attendance and, if the match changes, the confirmations start again.",
      "The organiser edits, closes or cancels the match, adds players without an account and records the score.",
      "Two teams and formations built by dragging players onto the pitch, with a button for automatic placement.",
      "Discover: public matches nearby, as a list or on a map, filtered by date, distance, level and format.",
      "A match chat, a profile with level, stats and badges, friends and suggested players. It installs on the phone like an app.",
    ],
    context:
      "Whoever organises the weekly match has to pick a pitch and a time, chase confirmations in the group and tell everyone what changed. MatchPro puts all of it in one web app.",
    contribution:
      "It started from my own need: organising matches with friends. I build it with AI tools, in React, TypeScript and Supabase. Testing it on different devices, with friends too, is how I found the problems. I fixed sign-in, invites, match codes and the first visit.",
    approach: [
      "Three things sit at the centre: creating a match, finding one and joining.",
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
      "A page for a local business where the customer sees services, prices and hours and books by talking to an assistant. I'm testing it on a real case, a barber shop, with test data.",
    why: "The assistant answers only from published data and does not book without the customer's \"confirmo\".",
    glance: [
      { label: "Who it is for", value: "Local businesses, pilot with a barber" },
      { label: "My role", value: "I decide, test and fix, with AI tools" },
      { label: "Status", value: "Private prototype, test data" },
      { label: "Demo", value: "No public demo" },
    ],
    example: {
      title: "Booking a haircut with the assistant",
      steps: [
        "The customer opens the shop page: services with duration and price, hours, address and phone.",
        "They start \"Book with the assistant\" and give service, day and time of day, typing or dictating.",
        "The assistant checks the free slots in the database and shows only those.",
        "The customer picks a slot and gives a name and phone number.",
        "The assistant shows a summary. The booking goes through only when the customer replies \"confermo\" (Italian for \"I confirm\").",
        "If the outcome is uncertain, it checks before retrying: no duplicates. The barber finds the appointment in their agenda.",
      ],
    },
    features: [
      "A public page for the business built from database data: services with duration and price, opening hours, address, phone and links to maps.",
      "An AI assistant answers only from published services, prices and hours and proposes only free slots. If a fact is missing, it says it cannot confirm it.",
      "Guided booking with a summary and confirmation: the chat can't write bookings on its own.",
      "Voice in the browser, always started by the user: dictation with a review of the text, and answers read aloud on request.",
      "Barber's agenda: walk-in appointments, move, cancel and block slots, also by voice command, always with a preview before applying.",
      "Private area with login: each shop is visible only to authorised people, and its page goes live only after approval.",
    ],
    context:
      "A local shop has services, prices and hours to make known, and the customer wants to book. With Sito Vivo the customer sees what the shop offers, asks and books in one place. The pilot is for a barber shop and uses only test data.",
    contribution:
      "I decide what to build and how the assistant should behave, build it with AI tools, then test and fix: interfaces, the dialogue with the customer and the steps between choosing a service, availability and confirming the appointment.",
    approach: [
      "Before confirming you see the service, a free slot and a summary.",
      "Voice starts only when you start it: dictation and answers read aloud.",
      "A private pilot with synthetic data to test conversation and booking.",
    ],
    currentState:
      "The preview is private and uses test data. The prototype works. The experience needs simplifying. I haven't tried voice with a real microphone yet.",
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
      "A personal training coach, for me. After a session I run one command and get feedback on the session and the loads for next time. Python scripts do the maths, an AI agent reviews, and every piece of advice points to a source.",
    why: "I use it for my own training: Python scripts do the maths, not the AI.",
    glance: [
      { label: "Who it is for", value: "For me, personal use" },
      { label: "My role", value: "The idea and decisions are mine, built with Claude Code" },
      { label: "Status", value: "In use since October 2026, private" },
      { label: "Demo", value: "None, screens with invented data" },
    ],
    example: {
      title: "After a session at the gym",
      steps: [
        "At the gym I write the session in Apple Notes, in the Gym folder.",
        "When I'm done I tell Claude Code \"ho finito\" (\"I'm done\"): the command runs.",
        "The session goes into the history and the data is rebuilt.",
        "Python scripts calculate volume, records and estimated one-rep max.",
        "The coach agent compares what was planned with what I did. For each exercise it proposes next time's load, reps and effort, with the data and the source.",
        "The next session's note appears in Apple Notes. Rules change only if I approve them.",
      ],
    },
    features: [
      "After a workout, one command is enough: the session goes into the history, the coach gives feedback and the next session's note appears in Apple Notes.",
      "A coach agent reviews the session and proposes next time's load, reps and effort, backing each proposal with data and a source.",
      "Records, weekly volume, estimated one-rep max, session length and plateaus are calculated by Python scripts, the same way every time, never by the AI in its head.",
      "A science base of 36 topics, checked by independent reviewers (AI models), with the DOIs of the sources checked on Crossref by a script.",
      "Written training rules (progression, deload, coming back after a break): none applies without my approval.",
      "A React dashboard with 9 screens, including exercises, calendar, volume per muscle on a body map, records, a coach page and a printable report.",
    ],
    context:
      "I train about 4 times a week and wanted to follow my own progress without paying a coach. My workouts sat in Apple Notes, in different formats. I needed one history and a coach that suggests the next session from my data and from studies anyone can check.",
    contribution:
      "The idea is mine, the independent reviewers too. I set what the coach must do and where it stops: data stays on my Mac, costs stay minimal, and no rule applies without my approval. I build it with Claude Code agents. I test it, check the results and approve every change.",
    approach: [
      "Volume, records and plateaus are calculated by Python scripts, never by the AI in its head.",
      "The scientific topics go through independent reviewers and sources are checked against Crossref.",
      "The agent proposes and I decide: it is told never to edit files.",
    ],
    currentState:
      "I've been building it since October 2026, and I use it for my own training. It stays private because it holds personal data, so the images show invented demo data.",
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
        { label: "Coach agent", text: "A coach agent reviews the session against a science base of 36 topics, checked by independent reviewers (AI models), with the DOIs of the sources checked on Crossref by a script." },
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
      "A one-page site for a tattoo artist: visitors look at the work, filter it by style and prepare a first consultation message to send on Instagram.",
    why: "One page, no backend: the form prepares the message and the visitor copies it to Instagram.",
    glance: [
      { label: "Who it is for", value: "A tattoo artist and her clients" },
      { label: "My role", value: "I decide what it needs, with AI tools" },
      { label: "Status", value: "In progress, no public preview" },
      { label: "Format", value: "One static page, no backend" },
    ],
    example: {
      title: "From the gallery to the first message",
      steps: [
        "The visitor opens the page and looks at the gallery.",
        "They filter by style, for example fineline: the counter says how many works are left.",
        "They open a piece to see it enlarged.",
        "In the form they write the idea and pick body area and size. If a field is missing, the form says so.",
        "The site prepares the message.",
        "The visitor copies it with a button and pastes it into an Instagram DM. The site sends and books nothing.",
      ],
    },
    features: [
      "A gallery filterable by style (fineline, microrealism, blackwork) with a work counter.",
      "Each piece opens enlarged and closes with the button or a click outside.",
      "A form asks for the idea, body area and size, checks the fields and prepares the message.",
      "A button copies the message to paste into an Instagram DM: the site sends and books nothing.",
      "Mobile menu, a skip-to-content link and animations off with 'reduce motion'.",
    ],
    context:
      "Visitors look through a tattoo artist's work and prepare a first message for Instagram. The form asks for the three things that matter: idea, body area and size.",
    contribution:
      "I decided what the page needed and built it with AI tools, then tested the gallery and the form. The contact path collects the idea, body area and size to prepare a message to send on Instagram.",
    approach: [
      "Filterable gallery and enlarged images to explore the work.",
      "A guided request that prepares the message for Instagram.",
      "One static page, no backend and no calendar.",
    ],
    currentState: "I'm still working on it. It's one static page, no backend, no calendar. You send the request yourself, by hand, on Instagram.",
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
    body: "Three months of deliveries in Palermo. When there was a problem I contacted support, explained it and stayed calm.",
  },
  esercito: {
    title: "Italian Army",
    organization: "Ministry of Defence, Messina and Venzone (Udine)",
    body: "Three years of teamwork, from November 2020 to July 2023: logistics, deliveries and security at sensitive sites.",
  },
  its: {
    title: "Software development course",
    organization: "Steve Jobs Academy, Palermo",
    body: "I completed the ITS course in software development: 1080 hours of training and 720 of internship, final grade 107/110. During the course, a week in Dublin and a B1 English certificate.",
  },
  pdm: {
    title: "Frontend at PDM System",
    organization: "PDM System, Bagheria",
    body: "I rebuilt the React frontend of a staff management system and talked requirements and usability through with the team.",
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
        "I rewrote the frontend of a WordPress management system in React and TypeScript. I confirmed the rules with the team. With no backend, I proposed simulated data behind real API calls, ready for a future one.",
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
      details: "Deliveries in Palermo. Delivery problems sorted out with support.",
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
