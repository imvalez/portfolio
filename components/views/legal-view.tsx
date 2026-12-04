import type { Metadata } from "next";
import { profile } from "@/lib/content";
import type { Lang } from "@/lib/flythrough";
import { basePath } from "@/lib/i18n";
import { pageMetadata } from "@/lib/page-metadata";

type Page = "privacy" | "cookie-policy";
type Section = { title: string; body: string };

const copy: Record<Page, Record<Lang, { title: string; description: string; updated: string; sections: Section[] }>> = {
  privacy: {
    it: {
      title: "Privacy",
      description: "Informazioni sul trattamento dei dati di questo sito.",
      updated: "Ultimo aggiornamento: 1 dicembre 2026",
      sections: [
        {
          title: "Titolare del trattamento",
          body: `Valerio Bottari, titolare del dominio ${profile.domain}, contattabile via email a ${profile.email}.`,
        },
        {
          title: "Finalità e base giuridica",
          body: "Questo sito tratta dati solo per rispondere a richieste di contatto professionali. La base giuridica è l’interesse legittimo e, quando applicabile, l’esecuzione di misure precontrattuali richieste dall’interessato.",
        },
        {
          title: "Dati trattati",
          body: "Possono essere trattati i dati inviati volontariamente via email (es. nome, azienda, contenuto del messaggio). Non vengono effettuate profilazioni automatiche.",
        },
        {
          title: "Conservazione",
          body: "I dati ricevuti vengono conservati per il tempo necessario alla gestione della richiesta e poi cancellati, salvo obblighi di legge.",
        },
        {
          title: "Hosting, sicurezza e trasferimenti",
          body: "Il sito è ospitato su Vercel, con misure tecniche e organizzative adeguate. Eventuali trasferimenti extra UE avvengono nel rispetto delle garanzie previste dalla normativa applicabile.",
        },
        {
          title: "Diritti dell’interessato",
          body: `È possibile richiedere accesso, rettifica, cancellazione, limitazione, opposizione e portabilità scrivendo a ${profile.email}. Resta fermo il diritto di reclamo all’autorità di controllo competente.`,
        },
      ],
    },
    en: {
      title: "Privacy",
      description: "How this site handles personal data.",
      updated: "Last updated: 1 December 2026",
      sections: [
        {
          title: "Data controller",
          body: `Valerio Bottari, owner of the domain ${profile.domain}, reachable by email at ${profile.email}.`,
        },
        {
          title: "Purpose and legal basis",
          body: "This site processes data only to answer professional contact requests. The legal basis is legitimate interest and, where applicable, steps taken at your request before entering into a contract.",
        },
        {
          title: "Data processed",
          body: "Only the data you choose to send by email (for example your name, company and message). No automated profiling takes place.",
        },
        {
          title: "Retention",
          body: "Data is kept for as long as it takes to handle your request and then deleted, unless the law requires otherwise.",
        },
        {
          title: "Hosting, security and transfers",
          body: "The site is hosted on Vercel, with appropriate technical and organisational measures. Any transfer outside the EU follows the safeguards required by the applicable law.",
        },
        {
          title: "Your rights",
          body: `You can ask for access, rectification, erasure, restriction, objection and portability by writing to ${profile.email}. You also have the right to lodge a complaint with the competent supervisory authority.`,
        },
      ],
    },
  },
  "cookie-policy": {
    it: {
      title: "Cookie",
      description: "Informazioni sui cookie e sui servizi utilizzati da valeriobottari.dev.",
      updated: "Ultimo aggiornamento: 1 dicembre 2026",
      sections: [
        {
          title: "Cookie utilizzati",
          body: "Questo sito usa esclusivamente cookie tecnici necessari al funzionamento della piattaforma e della navigazione. Non utilizza cookie di profilazione, advertising o tracciamento comportamentale di terze parti.",
        },
        {
          title: "Consenso",
          body: "In assenza di cookie di profilazione o analytics non anonimizzati, non è richiesto un banner di consenso per finalità di marketing.",
        },
        {
          title: "Terze parti",
          body: "Eventuali contenuti esterni incorporati sono configurati con finalità tecniche o funzionali. Se in futuro saranno introdotti strumenti analytics o marketing non tecnici, la policy verrà aggiornata e sarà richiesto consenso esplicito ove necessario.",
        },
        {
          title: "Gestione tramite browser",
          body: "L’utente può sempre limitare o cancellare i cookie tramite impostazioni del browser, tenendo conto che alcune funzioni tecniche potrebbero non essere disponibili.",
        },
      ],
    },
    en: {
      title: "Cookies",
      description: "Cookies and services used by valeriobottari.dev.",
      updated: "Last updated: 1 December 2026",
      sections: [
        {
          title: "Cookies in use",
          body: "This site uses only technical cookies needed for the platform and navigation to work. It uses no profiling, advertising or third-party behavioural tracking cookies.",
        },
        {
          title: "Consent",
          body: "Since there are no profiling cookies and no non-anonymised analytics, no consent banner for marketing purposes is required.",
        },
        {
          title: "Third parties",
          body: "Any embedded external content is set up for technical or functional purposes only. If analytics or marketing tools are added in the future, this policy will be updated and explicit consent will be asked where required.",
        },
        {
          title: "Managing cookies in your browser",
          body: "You can always limit or delete cookies in your browser settings; some technical features may then stop working.",
        },
      ],
    },
  },
};

export function legalMetadata(page: Page, lang: Lang): Metadata {
  const t = copy[page][lang];
  return {
    ...pageMetadata({
      title: t.title,
      description: t.description,
      path: `${basePath(lang)}/${page}`,
      lang,
      languages: { en: `/${page}`, it: `/it/${page}` },
    }),
    robots: { index: false, follow: true },
  };
}

export function LegalView({ page, lang }: { page: Page; lang: Lang }) {
  const t = copy[page][lang];
  return (
    <section className="section shell legal" lang={lang} aria-labelledby="legal-title">
      <h1 id="legal-title">{t.title}</h1>
      <p>{t.updated}</p>
      {t.sections.map((section) => (
        <div key={section.title}>
          <h2>{section.title}</h2>
          <p>{section.body}</p>
        </div>
      ))}
    </section>
  );
}
