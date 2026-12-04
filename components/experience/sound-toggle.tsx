"use client";

import { usePathname } from "next/navigation";
import { useEffect, useSyncExternalStore } from "react";
import { onFly } from "@/lib/experience";
import { pageLang } from "@/lib/lang-path";
import { getVolume, isSoundOn, playSound, restoreSound, setSound, setVolume, subscribeSound, VOLUMES } from "@/lib/sound";

const labels = {
  en: { on: "Sounds on", off: "Sounds off", volume: "Volume", levels: ["low", "medium", "high"] },
  it: { on: "Suoni accesi", off: "Suoni spenti", volume: "Volume", levels: ["basso", "medio", "alto"] },
};
/* "main" links and buttons: not every link in the running text */
const targets = ".btn, button, .quiet-link, .header-nav a, .mobile-nav a, .brand, .card-link, .back-link";
const CONTACT_STOP = 5;

export function SoundToggle() {
  const t = labels[pageLang(usePathname())];
  const on = useSyncExternalStore(subscribeSound, isSoundOn, () => false);

  const volume = useSyncExternalStore(subscribeSound, getVolume, () => 0);

  useEffect(() => restoreSound(), []);

  useEffect(() => {
    if (!on) return;
    const find = (event: Event) => (event.target instanceof Element ? event.target.closest(targets) : null);
    const over = (event: PointerEvent) => {
      const element = find(event);
      if (element && event.pointerType === "mouse" && !element.contains(event.relatedTarget as Node | null)) playSound("hover");
    };
    const focus = (event: FocusEvent) => {
      if (find(event)?.matches(":focus-visible")) playSound("hover");
    };
    let copied: MutationObserver | null = null;
    const click = (event: MouseEvent) => {
      const element = find(event);
      if (!element) return;
      playSound("tap");
      // the contact scene reports the outcome of the copy in the status next to its button
      const status = element.matches(".closing-copy") ? element.nextElementSibling : null;
      if (!status) return;
      copied?.disconnect();
      copied = new MutationObserver(() => {
        if (!/failed|non riuscita/i.test(status.textContent ?? "")) playSound("copy");
        copied?.disconnect();
      });
      copied.observe(status, { childList: true, characterData: true, subtree: true });
    };
    document.addEventListener("pointerover", over);
    document.addEventListener("focusin", focus);
    document.addEventListener("click", click);
    const offStop = onFly("fly:stop", ({ index }) => playSound(index === CONTACT_STOP ? "chime" : "whoosh"));
    return () => {
      document.removeEventListener("pointerover", over);
      document.removeEventListener("focusin", focus);
      document.removeEventListener("click", click);
      offStop();
      copied?.disconnect();
    };
  }, [on]);

  const label = on ? t.on : t.off;
  const level = `${t.volume}: ${t.levels[volume]}`;
  return (
    <div className="sound-control">
      <button type="button" className="sound-toggle" aria-pressed={on} title={label} onClick={() => setSound(!on)}>
        <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
          <path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" />
          {on ? <path d="M15.5 9a4.5 4.5 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11" /> : <path d="m15.5 9.5 5 5m0-5-5 5" />}
        </svg>
        <span className="sound-toggle-label">{label}</span>
      </button>
      {on && (
        // one button, three levels: each press moves to the next
        <button type="button" className="sound-volume" title={level} aria-label={level} onClick={() => setVolume((volume + 1) % VOLUMES.length)}>
          {VOLUMES.map((_, index) => (
            <i key={index} data-lit={index <= volume ? "" : undefined} />
          ))}
        </button>
      )}
    </div>
  );
}
