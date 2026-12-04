"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { FIREFLIES, caughtCount, play, subscribePlay } from "@/components/flythrough/fly-play-state";
import { onFly } from "@/lib/experience";
import { pageLang } from "@/lib/lang-path";
import "@/styles/play.css";

const labels = {
  en: { goals: "Goals", reps: "Reps", in: "Clocked in", out: "Clocked out" },
  it: { goals: "Gol", reps: "Ripetizioni", in: "Entrata", out: "Uscita" },
};
const none = () => 0;

/** The small counter of the games of the 3D ride: fireflies caught and, at each project,
    what the visitor did there. Decoration, like the scene: hidden from assistive technology. */
export function PlayCounter() {
  const lang = pageLang(usePathname());
  const t = labels[lang];
  const root = useRef<HTMLDivElement>(null);
  const caught = useSyncExternalStore(subscribePlay, caughtCount, none);
  const goals = useSyncExternalStore(subscribePlay, () => play.goals, none);
  const reps = useSyncExternalStore(subscribePlay, () => play.reps, none);
  const stamps = useSyncExternalStore(subscribePlay, () => play.stamps, none);
  const stampedAt = useSyncExternalStore(subscribePlay, () => play.stampedAt, none);
  const [stop, setStop] = useState(0);

  useEffect(() => onFly("fly:stop", ({ index }) => setStop(index)), []);

  useEffect(() => {
    // phones: the counter hangs under the header, whatever its height
    const place = () => root.current?.style.setProperty("--play-top", `${(document.querySelector(".site-header")?.getBoundingClientRect().height ?? 72) + 12}px`);
    // a caught firefly flies from where it was to the counter
    const fly = (event: Event) => {
      const light = root.current?.querySelector(".play-light");
      if (!light) return;
      const from = (event as CustomEvent<{ x: number; y: number }>).detail;
      const to = light.getBoundingClientRect();
      const dot = document.createElement("i");
      dot.className = "play-fly";
      document.body.append(dot);
      const flight = dot.animate(
        [
          { transform: `translate(${from.x}px, ${from.y}px) scale(1.6)` },
          { transform: `translate(${to.left + to.width / 2}px, ${to.top + to.height / 2}px) scale(0.6)` },
        ],
        { duration: 620, easing: "cubic-bezier(0.5, 0, 0.2, 1)" },
      );
      flight.onfinish = flight.oncancel = () => {
        dot.remove();
        root.current?.animate([{ transform: "scale(1.2)" }, { transform: "scale(1)" }], { duration: 320, easing: "ease-out" });
      };
    };
    place();
    window.addEventListener("resize", place);
    document.addEventListener("play:catch", fly);
    return () => {
      window.removeEventListener("resize", place);
      document.removeEventListener("play:catch", fly);
    };
  }, []);

  const time = new Date(stampedAt).toLocaleTimeString(lang, { hour: "2-digit", minute: "2-digit" });
  const chip =
    stop === 1 && stamps ? `${stamps % 2 ? t.in : t.out} ${time} ✓` : stop === 2 && goals ? `${t.goals} ${goals}` : stop === 3 && reps ? `${t.reps} ${reps}` : "";
  return (
    <div ref={root} className="play-hud" aria-hidden="true" data-full={caught === FIREFLIES ? "" : undefined}>
      <span className="play-count">
        <i className="play-light" />
        {caught} / {FIREFLIES}
      </span>
      {chip ? <span className="play-chip" key={chip}>{chip}</span> : null}
    </div>
  );
}
