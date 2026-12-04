"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { countClick, countFrame, hasFigure, typeKey } from "@/components/experience/micro-logic";
import { flyIsReady, onFly } from "@/lib/experience";

/* the same list as the spotlight rules in styles/motion.css */
const CARDS = ".fly-card, .fly-panel, .percorso-panel, .detail-current-state, .lit";
const EASE = "cubic-bezier(0.23, 1, 0.32, 1)";
const still = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Short-lived amber lights, one per entry of `paths`: they remove themselves when done. */
function lights(count: number, paths: (index: number) => { x: number; y: number; dx: number; dy: number; delay?: number }) {
  for (let index = 0; index < count; index++) {
    const { x, y, dx, dy, delay = 0 } = paths(index);
    const light = document.createElement("i");
    light.className = "micro-light";
    light.setAttribute("aria-hidden", "true");
    light.style.transform = `translate(${x}px, ${y}px)`;
    document.body.append(light);
    const animation = light.animate(
      [
        { transform: `translate(${x}px, ${y}px) scale(1)`, opacity: 1 },
        { transform: `translate(${x + dx}px, ${y + dy}px) scale(0.3)`, opacity: 0 },
      ],
      { duration: 550, delay, easing: EASE, fill: "backwards" },
    );
    animation.onfinish = animation.oncancel = () => light.remove();
  }
}

function sparks(from: Element) {
  const box = from.getBoundingClientRect();
  lights(14, (index) => {
    const angle = (index / 14) * Math.PI * 2;
    const cos = Math.cos(angle), sin = Math.sin(angle);
    // start on the rim of the button, so the label stays readable
    return { x: box.left + box.width / 2 + (cos * box.width) / 2, y: box.top + box.height / 2 + (sin * box.height) / 2, dx: cos * 34, dy: sin * 34 };
  });
}

function surprise() {
  if (still()) return;
  document.querySelector(".brand-mark")?.animate(
    [{ rotate: "0deg" }, { rotate: "360deg" }],
    { duration: 600, easing: EASE },
  );
  lights(28, (index) => ({
    x: ((index * 0.618) % 1) * window.innerWidth,
    y: -10,
    dx: (index % 5) * 8 - 16,
    dy: window.innerHeight * (0.35 + (index % 4) * 0.12),
    delay: (index % 7) * 70,
  }));
}

/** Card spotlight, copy sparks, rocket, progress beat and the hidden surprise. Mounted once. */
export function Micro() {
  const pathname = usePathname();

  useEffect(() => {
    let frame = 0;
    let last: PointerEvent | null = null;
    let typed = "";
    let typedAt = 0;
    let clicks: number[] = [];

    const light = () => {
      frame = 0;
      const card = last && (last.target as Element).closest?.<HTMLElement>(CARDS);
      if (!card) return;
      const box = card.getBoundingClientRect();
      card.style.setProperty("--mx", `${last!.clientX - box.left}px`);
      card.style.setProperty("--my", `${last!.clientY - box.top}px`);
    };
    const move = (event: PointerEvent) => {
      last = event;
      frame ||= requestAnimationFrame(light);
    };
    const click = (event: MouseEvent) => {
      const target = event.target as Element;
      // detail 0 is the keyboard: pressing Enter on the logo is not the secret
      if (event.detail && target.closest(".brand")) {
        const next = countClick(clicks, event.timeStamp);
        clicks = next.times;
        if (next.found) surprise();
      }
      const top = target.closest(".to-top");
      const arrow = top?.querySelector("span");
      if (!arrow || still()) return;
      // a copy pinned to the screen: the footer itself leaves the view as the page climbs
      const box = arrow.getBoundingClientRect();
      const rocket = document.createElement("i");
      rocket.className = "micro-rocket";
      rocket.setAttribute("aria-hidden", "true");
      rocket.textContent = "↑";
      document.body.append(rocket);
      const flight = rocket.animate(
        [
          { transform: `translate(${box.left}px, ${box.top}px)`, opacity: 1 },
          { transform: `translate(${box.left}px, ${box.top - window.innerHeight * 0.7}px) scale(1.6)`, opacity: 0 },
        ],
        { duration: 600, easing: "cubic-bezier(0.5, 0, 0.9, 0.6)" },
      );
      flight.onfinish = flight.oncancel = () => rocket.remove();
      lights(6, (index) => ({ x: box.left + box.width / 2 - 3, y: box.bottom - index * 18, dx: (index - 2.5) * 5, dy: 22, delay: index * 60 }));
    };
    const key = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement;
      if (event.ctrlKey || event.metaKey || event.altKey || event.repeat || target.isContentEditable || target.closest?.("input, textarea, select")) {
        typed = "";
        return;
      }
      if (event.timeStamp - typedAt > 1500) typed = "";
      typedAt = event.timeStamp;
      const next = typeKey(typed, event.key);
      typed = next.buffer;
      if (next.found) surprise();
    };
    const copied = (event: Event) => {
      if (!still()) sparks(event.target as Element);
    };
    const stop = onFly("fly:stop", () => {
      if (!still()) document.querySelector(".scroll-progress")?.animate([{ scale: "1 1" }, { scale: "1 3.5" }, { scale: "1 1" }], { duration: 450, easing: EASE });
    });
    // iOS applies :active only when something listens for touches
    const touch = () => {};

    const passive = { passive: true };
    document.addEventListener("pointermove", move, passive);
    document.addEventListener("pointerdown", move, passive);
    document.addEventListener("touchstart", touch, passive);
    document.addEventListener("click", click);
    document.addEventListener("keydown", key);
    document.addEventListener("micro:spark", copied);
    return () => {
      cancelAnimationFrame(frame);
      stop();
      document.removeEventListener("pointermove", move);
      document.removeEventListener("pointerdown", move);
      document.removeEventListener("touchstart", touch);
      document.removeEventListener("click", click);
      document.removeEventListener("keydown", key);
      document.removeEventListener("micro:spark", copied);
    };
  }, []);

  /* Once per page: proof ticks draw themselves and the important figures count up when they
     come into view. The server HTML already holds the final text. */
  useEffect(() => {
    const main = document.getElementById("main-content");
    if (!main || still()) return;
    const jobs = new Map<Element, (() => void)[]>();
    const undo: (() => void)[] = [];
    const add = (element: Element, job: () => void) => jobs.set(element, [...(jobs.get(element) ?? []), job]);

    main.querySelectorAll(".fly-proof").forEach((list) => {
      const ticks = Array.from(list.children, (item, index) => {
        const tick = item.animate(
          [{ clipPath: "inset(0 100% 0 0)", transform: "scale(1.5)" }, { clipPath: "inset(0 0 0 0)", transform: "scale(1)" }],
          { pseudoElement: "::before", duration: 320, delay: index * 180, easing: EASE, fill: "both" },
        );
        tick.pause();
        undo.push(() => tick.cancel());
        return tick;
      });
      add(list, () => ticks.forEach((tick) => tick.play()));
    });

    const walker = document.createTreeWalker(main, NodeFilter.SHOW_TEXT);
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      const text = node as Text;
      const final = text.data;
      const parent = text.parentElement;
      if (!parent || parent.closest("script, style") || !hasFigure(final)) continue;
      // the same text node is rewritten, so React still owns it
      add(parent, () => {
        let frame = 0;
        let start = 0;
        const step = (now: number) => {
          start ||= now;
          const progress = Math.min((now - start) / 600, 1);
          text.data = countFrame(final, 1 - (1 - progress) ** 3);
          if (progress < 1) frame = requestAnimationFrame(step);
        };
        frame = requestAnimationFrame(step);
        undo.push(() => {
          cancelAnimationFrame(frame);
          text.data = final;
        });
      });
    }

    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        observer.unobserve(entry.target);
        jobs.get(entry.target)?.forEach((job) => job());
      }
    }, { threshold: 0.6, rootMargin: "0px 0px -40px 0px" });
    const observe = () => jobs.forEach((_, element) => observer.observe(element));

    // on the home, wait for the loader to leave
    let timer = 0;
    let unsubscribe = () => {};
    if (!main.querySelector(".fly") || flyIsReady()) observe();
    else unsubscribe = onFly("fly:ready", () => { timer = window.setTimeout(observe, 900); });

    return () => {
      unsubscribe();
      clearTimeout(timer);
      observer.disconnect();
      undo.forEach((restore) => restore());
    };
  }, [pathname]);

  return null;
}
