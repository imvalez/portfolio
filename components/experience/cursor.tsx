"use client";

import { useEffect, useRef } from "react";

const query = "(any-pointer: fine) and (prefers-reduced-motion: no-preference)";
const MAGNET_PULL = 0.12;
const MAGNET_MAX = 6;
const clamp = (value: number) => Math.max(-MAGNET_MAX, Math.min(MAGNET_MAX, value * MAGNET_PULL));

const buttons = "button, .btn, summary, label, [role='button'], input[type='button'], input[type='submit'], input[type='checkbox'], input[type='radio'], input[type='range'], select";
const fields = "input, textarea, [contenteditable='true']";

function stateOf(target: Element) {
  if (target.closest(buttons)) return "button";
  if (target.closest("a[href]")) return "link";
  if (target.closest(fields)) return "text";
  // selectable text: the element itself holds some
  const holdsText = Array.from(target.childNodes).some((node) => node.nodeType === Node.TEXT_NODE && node.textContent?.trim());
  return holdsText && getComputedStyle(target).userSelect !== "none" ? "text" : "default";
}

/** Custom cursor for mouse users: an exact point and a soft light that trails it.
    The system cursor is hidden only while html[data-cursor] is set. Buttons stay slightly magnetic. */
export function Cursor() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    const [dot, halo] = root.children as unknown as HTMLElement[];
    const html = document.documentElement;
    const media = window.matchMedia(query);
    let stop = () => {};

    const start = () => {
      let x = 0, y = 0, toX = 0, toY = 0, frame = 0;
      let magnet: HTMLElement | null = null;

      const draw = () => {
        x += (toX - x) * 0.18;
        y += (toY - y) * 0.18;
        const settled = Math.abs(toX - x) < 0.2 && Math.abs(toY - y) < 0.2;
        halo.style.transform = `translate3d(${x}px, ${y}px, 0)`;
        frame = settled ? 0 : requestAnimationFrame(draw);
      };
      const release = () => {
        if (magnet) magnet.style.translate = "";
        magnet = null;
      };
      const hide = () => {
        delete html.dataset.cursor;
        delete root.dataset.down;
        release();
      };
      const move = (event: PointerEvent) => {
        const target = event.target instanceof Element ? event.target : null;
        // touch, pen, or an embedded page that draws its own pointer
        if (event.pointerType !== "mouse" || !target || target.tagName === "IFRAME") return hide();
        toX = event.clientX;
        toY = event.clientY;
        dot.style.transform = `translate3d(${toX}px, ${toY}px, 0)`; // no delay: it is what aims
        if (!("cursor" in html.dataset)) {
          x = toX;
          y = toY;
          html.dataset.cursor = "";
          root.dataset.state = stateOf(target);
        }
        frame ||= requestAnimationFrame(draw);

        const button = target.closest<HTMLElement>(".btn");
        if (button !== magnet) release();
        if (button) {
          magnet = button;
          const box = button.getBoundingClientRect();
          button.style.translate = `${clamp(toX - box.left - box.width / 2)}px ${clamp(toY - box.top - box.height / 2)}px`;
        }
      };
      // also fires when scrolling moves another element under a still pointer
      const over = (event: PointerEvent) => {
        if (event.pointerType !== "mouse" || !(event.target instanceof Element)) return;
        if (event.target.tagName === "IFRAME") return hide();
        root.dataset.state = stateOf(event.target);
      };
      const down = (event: PointerEvent) => {
        if (event.pointerType !== "mouse") return hide();
        move(event);
        root.dataset.down = "";
      };
      const up = () => delete root.dataset.down;

      const passive = { passive: true, capture: true };
      const listeners = { pointermove: move, pointerover: over, pointerdown: down, pointerup: up, pointercancel: up };
      const entries = Object.entries(listeners) as [string, EventListener][];
      entries.forEach(([type, listener]) => document.addEventListener(type, listener, passive));
      html.addEventListener("pointerleave", hide);
      window.addEventListener("blur", hide);
      return () => {
        entries.forEach(([type, listener]) => document.removeEventListener(type, listener, passive));
        html.removeEventListener("pointerleave", hide);
        window.removeEventListener("blur", hide);
        cancelAnimationFrame(frame);
        hide();
      };
    };

    const sync = () => {
      stop();
      stop = media.matches ? start() : () => {};
    };
    sync();
    media.addEventListener("change", sync);
    return () => {
      media.removeEventListener("change", sync);
      stop();
    };
  }, []);

  return (
    <div ref={ref} className="cursor" aria-hidden="true">
      <div className="cursor-dot">
        <i />
      </div>
      <div className="cursor-halo">
        <span />
      </div>
    </div>
  );
}
