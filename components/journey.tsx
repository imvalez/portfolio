"use client";

import { useEffect, useRef, useState, type PointerEvent } from "react";
import { JourneyModel } from "@/components/journey-model";

type Chapter = { id: string; period: string; title: string; organization: string; body: string };

const labels = {
  en: { archive: "VB / PERSONAL ARCHIVE", pointer: "Move the pointer ↗", nav: "Steps of the path", scroll: "Six steps. Scroll to go through them." },
  it: { archive: "VB / ARCHIVIO PERSONALE", pointer: "Muovi il puntatore ↗", nav: "Le tappe del percorso", scroll: "Sei tappe. Scorri per attraversarle." },
};

export function Journey({ chapters, id = "journey", headingLevel = 3, lang = "it" }: { chapters: Chapter[]; id?: string; headingLevel?: 2 | 3; lang?: "en" | "it" }) {
  const Heading = headingLevel === 2 ? "h2" : "h3";
  const t = labels[lang];
  const root = useRef<HTMLDivElement>(null);
  const camera = useRef<HTMLDivElement>(null);
  const scrollPose = useRef("");
  const [active, setActive] = useState(chapters[0].id);

  useEffect(() => {
    const element = root.current;
    if (!element) return;
    element.dataset.enhanced = "true";
    const sections = Array.from(element.querySelectorAll<HTMLElement>(".journey-chapter"));
    const compact = window.matchMedia("(max-width: 760px)");
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    const update = () => {
      frame = 0;
      const target = compact.matches && window.innerHeight > 650 ? 420 : window.innerHeight * 0.46;
      let nearest = sections[0];
      let distance = Infinity;
      for (const section of sections) {
        const rect = section.getBoundingClientRect();
        const nextDistance = Math.abs(rect.top + Math.min(rect.height, 220) / 2 - target);
        if (nextDistance < distance) { nearest = section; distance = nextDistance; }
      }
      setActive(nearest.dataset.chapter!);
      const rect = nearest.getBoundingClientRect();
      const progress = Math.max(-1, Math.min(1, (target - rect.top) / rect.height - 0.5));
      scrollPose.current = reduced.matches ? "none" : `rotateX(${-12 + progress * 8}deg) rotateY(${-24 + progress * 22}deg)`;
      if (camera.current) camera.current.style.transform = scrollPose.current;
    };
    const requestUpdate = () => { if (!frame) frame = requestAnimationFrame(update); };
    requestUpdate();
    window.addEventListener("scroll", requestUpdate, { passive: true });
    window.addEventListener("resize", requestUpdate);
    compact.addEventListener("change", requestUpdate);
    reduced.addEventListener("change", requestUpdate);
    return () => {
      delete element.dataset.enhanced;
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", requestUpdate);
      window.removeEventListener("resize", requestUpdate);
      compact.removeEventListener("change", requestUpdate);
      reduced.removeEventListener("change", requestUpdate);
    };
  }, []);

  function move(event: PointerEvent<HTMLDivElement>) {
    if (!camera.current || !window.matchMedia("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)").matches) return;
    const rect = event.currentTarget.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width - 0.5;
    const y = (event.clientY - rect.top) / rect.height - 0.5;
    camera.current.style.transform = `rotateX(${-12 - y * 18}deg) rotateY(${-24 + x * 30}deg)`;
  }

  return (
    <div className="journey" id={id} ref={root} data-active={active}>
      <div className="journey-exhibit">
        <div className="journey-stage" onPointerMove={move} onPointerLeave={() => { if (camera.current) camera.current.style.transform = scrollPose.current; }}>
          <div className="journey-grid" aria-hidden="true" />
          <span className="journey-coordinate" aria-hidden="true">{t.archive}</span>
          <div className="journey-camera" ref={camera} aria-hidden="true">
            {chapters.map((chapter, index) => (
              <div key={chapter.id} className={`journey-object journey-object--${chapter.id}`} data-visible={active === chapter.id}>
                <JourneyModel chapter={chapter.id} />
                <span className="artifact-number">0{index + 1}</span>
              </div>
            ))}
          </div>
          <div className="journey-stage-caption" aria-hidden="true">
            <span>{chapters.find(chapter => chapter.id === active)?.period}</span>
            <span className="journey-pointer-hint">{t.pointer}</span>
          </div>
        </div>
        <nav className="journey-nav" aria-label={t.nav}>
          {chapters.map((chapter, index) => (
            <a key={chapter.id} href={`#${id}-${chapter.id}`} aria-label={`${chapter.period}: ${chapter.title}`} aria-current={active === chapter.id ? "step" : undefined}>
              <span>0{index + 1}</span><i aria-hidden="true" />
            </a>
          ))}
        </nav>
        <p className="journey-scroll-note">{t.scroll}<span aria-hidden="true">↓</span></p>
      </div>
      <ol className="journey-chapters">
        {chapters.map((chapter, index) => (
          <li className="journey-chapter" data-chapter={chapter.id} data-current={active === chapter.id} id={`${id}-${chapter.id}`} key={chapter.id}>
            <div className="journey-chapter-top"><span className="journey-period">{chapter.period}</span><span className="journey-chapter-index">0{index + 1} / 06</span></div>
            <Heading>{chapter.title}</Heading>
            <p className="journey-organization">{chapter.organization}</p>
            <p className="journey-body">{chapter.body}</p>
          </li>
        ))}
      </ol>
    </div>
  );
}
