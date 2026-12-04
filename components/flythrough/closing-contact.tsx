"use client";

import Link from "next/link";
import { useState, type MouseEvent, type PointerEvent } from "react";
import { Arrow } from "@/components/arrow";
import { Reveal } from "@/components/reveal";
import { profile } from "@/lib/content";
import type { flythrough, Lang } from "@/lib/flythrough";
import { basePath } from "@/lib/i18n";

const labels = {
  en: { copy: "Copy address", copied: "Address copied", failed: "Copy failed: select the address above", profiles: "Profiles" },
  it: { copy: "Copia indirizzo", copied: "Indirizzo copiato", failed: "Copia non riuscita: seleziona l’indirizzo qui sopra", profiles: "Profili" },
};

/* the glow follows the pointer: only its transform changes (styles/closing.css) */
function follow(event: PointerEvent) {
  const card = (event.target as Element).closest<HTMLElement>(".closing-card");
  if (!card) return;
  const box = card.getBoundingClientRect();
  card.style.setProperty("--x", `${event.clientX - box.left}px`);
  card.style.setProperty("--y", `${event.clientY - box.top}px`);
}

/** Final scene of the home: the text column next to the empty slot where the 3D character stands. */
export function ClosingContact({ lang, contact, cvHref, cvLabel }: {
  lang: Lang;
  contact: (typeof flythrough)[Lang]["contact"];
  cvHref: string;
  cvLabel: string;
}) {
  const t = labels[lang];
  const [status, setStatus] = useState("");

  // the tap sound comes from the shell, which already plays it for every button
  async function copy(event: MouseEvent<HTMLButtonElement>) {
    const button = event.currentTarget;
    try {
      await navigator.clipboard.writeText(profile.email);
      setStatus(t.copied);
      button.dispatchEvent(new Event("micro:spark", { bubbles: true }));
    } catch {
      setStatus(t.failed);
    }
  }

  return (
    <div className="shell closing-contact">
      <div className="closing-slot" data-fly-actor-slot aria-hidden="true" />
      <div className="fly-panel" data-fly-text onPointerMove={follow}>
        <Reveal className="contact-reveal">
          <p className="fly-card-kicker">{contact.kicker}</p>
          <h2 id="contact-title">
            {contact.title.split(" ").map((word, index) => (
              <span key={index}>
                <span className="closing-clip">
                  <span className="contact-word">{word}</span>
                </span>{" "}
              </span>
            ))}
          </h2>
          <p className="fly-card-lead" data-enter>{contact.text}</p>

          <div className="closing-mail" data-enter>
            <a className="closing-card closing-email" href={`mailto:${profile.email}`}>
              <span className="closing-label">{contact.email}</span>
              <span className="closing-address">
                {profile.email.split("@")[0]}
                <wbr />@{profile.email.split("@")[1]}
              </span>
              <Arrow diagonal />
            </a>
            <button type="button" className="closing-copy" onClick={copy}>
              {t.copy}
            </button>
            <p className="closing-status" role="status">{status}</p>
          </div>

          <ul className="closing-actions" data-enter>
            <li className="closing-wide">
              <a className="closing-card closing-cv" href={cvHref} download>
                {cvLabel}
                <span aria-hidden="true">↓</span>
              </a>
            </li>
            <li>
              <Link className="closing-card" href={`${basePath(lang)}/resume`}>
                {contact.cv}
                <Arrow />
              </Link>
            </li>
            <li>
              <Link className="closing-card" href={`${basePath(lang)}/projects`}>
                {contact.projects}
                <Arrow />
              </Link>
            </li>
          </ul>

          <ul className="closing-profiles" aria-label={t.profiles} data-enter>
            {[["LinkedIn", profile.linkedin], ["GitHub", profile.github]].map(([name, href]) => (
              <li key={name}>
                <a className="quiet-link" href={href} target="_blank" rel="noopener noreferrer">
                  {name}
                  <Arrow diagonal />
                </a>
              </li>
            ))}
          </ul>
        </Reveal>
      </div>
    </div>
  );
}
