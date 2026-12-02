import { Journey } from "@/components/journey";
import { profile } from "@/lib/content";
import type { Lang } from "@/lib/flythrough";
import { localized } from "@/lib/i18n";

export const resumeCopy = {
  en: {
    title: "Path and résumé",
    description: "Education, military service and the internship at PDM System in Valerio Bottari's path.",
    kicker: "Valerio Bottari / The path",
    heading: "Path and résumé.",
    intro: "The diploma in graphic design, three years in the Army and the ITS course in software development. Here are the experiences that come before today's projects.",
    work: "Work experience",
    education: "Education and training",
    tools: "Tools and contexts",
    toolsNote: "The tools used in the internship and in the projects shown here.",
    skillsLabel: "Skills",
    languages: "Languages and driving licences",
    download: "Download CV (PDF)",
  },
  it: {
    title: "Percorso e CV",
    description: "La formazione, il servizio militare e il tirocinio in PDM System nel percorso di Valerio Bottari.",
    kicker: "Valerio Bottari / Il percorso",
    heading: "Percorso e CV.",
    intro: "Il diploma in Grafica Pubblicitaria, il servizio nell’Esercito e l’ITS in sviluppo software. Qui raccolgo le esperienze che precedono i progetti di oggi.",
    work: "Esperienza lavorativa",
    education: "Istruzione e formazione",
    tools: "Strumenti e contesti",
    toolsNote: "Gli strumenti usati nel tirocinio e nei progetti presentati qui.",
    skillsLabel: "Competenze",
    languages: "Lingue e patenti",
    download: "Scarica il CV (PDF)",
  },
};

export function ResumeView({ lang }: { lang: Lang }) {
  const t = resumeCopy[lang];
  const { story, resume } = localized(lang);
  return (
    <section className="shell percorso-section" lang={lang} aria-labelledby="percurso-title">
      <div className="journey-heading journey-heading--resume">
        <p className="section-kicker">{t.kicker}</p>
        <h1 id="percurso-title">{t.heading}</h1>
        <p>{t.intro}</p>
        <a className="btn btn-primary resume-download" href={`/cv/valerio-bottari-cv-${lang}.pdf`} download>
          {t.download}
        </a>
      </div>
      <Journey chapters={story} id="percorso" headingLevel={2} lang={lang} />

      <div className="percurso-contact">
        <a href={`mailto:${profile.email}`}>{profile.email}</a>
        <a href={profile.linkedin} target="_blank" rel="noopener noreferrer" className="percurso-link">
          LinkedIn
        </a>
      </div>

      <div className="percurso-grid">
        <section className="card percorso-panel" aria-label={t.work}>
          <h2>{t.work}</h2>
          <ul className="percurso-list">
            {resume.experiences.map((experience) => (
              <li key={`${experience.role}-${experience.period}`}>
                <strong>{experience.role}</strong>
                <span>
                  {experience.company} - {experience.location} - {experience.period}
                </span>
                <p>{experience.details}</p>
              </li>
            ))}
          </ul>
        </section>

        <section className="card percorso-panel" aria-label={t.education}>
          <h2>{t.education}</h2>
          <ul className="percurso-list">
            {resume.education.map((education) => (
              <li key={`${education.title}-${education.period}`}>
                <strong>{education.title}</strong>
                <span>
                  {education.school} - {education.location} - {education.period}
                </span>
                <p>{education.details}</p>
              </li>
            ))}
          </ul>
        </section>

        <section className="card percorso-panel" aria-label={t.tools}>
          <h2>{t.tools}</h2>
          <p className="percurso-tools-note">{t.toolsNote}</p>
          <div className="percurso-skill-groups">
            {resume.skills.map((group) => (
              <div key={group.category}>
                <p className="percurso-group-title">{group.category}</p>
                <ul className="stack-list" aria-label={`${t.skillsLabel} ${group.category}`}>
                  {group.items.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>

        <section className="card percorso-panel" aria-label={t.languages}>
          <h2>{t.languages}</h2>
          <ul className="percurso-inline-list">
            {resume.languages.map((language) => (
              <li key={language}>{language}</li>
            ))}
          </ul>
          <ul className="percurso-inline-list">
            {resume.licenses.map((license) => (
              <li key={license}>{license}</li>
            ))}
          </ul>
        </section>
      </div>
    </section>
  );
}
