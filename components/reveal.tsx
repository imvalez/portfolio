"use client";

import { useEffect, useRef, type ReactNode } from "react";

/** The finished reading surface is the SSR baseline; motion is an enhancement. */
export function Reveal({ children, className, delay = 0 }: {
  children: ReactNode;
  className?: string;
  delay?: number;
}) {
  const scope = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const node = scope.current;
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (!node || preference.matches || !node.animate) return;
    const animations: Animation[] = [];
    const play = (target: Element, frames: Keyframe[], duration: number, offset = 0) => {
      animations.push(target.animate(frames, {
        duration, delay: Math.min(Math.max(delay, 0), 0.12) * 1000 + offset,
        easing: "cubic-bezier(0.23, 1, 0.32, 1)", fill: "backwards",
      }));
    };
    const observer = new IntersectionObserver((entries) => {
      if (!entries.some((entry) => entry.isIntersecting)) return;
      observer.disconnect();
      if (className?.includes("featured-project-image")) {
        play(node, [{ clipPath: "inset(0 0 24% 0)", transform: "translateY(18px)" }, { clipPath: "inset(0 0 0 0)", transform: "translateY(0)" }], 400);
        const image = node.querySelector("img");
        if (image) play(image, [{ transform: "scale(1.03)" }, { transform: "scale(1)" }], 400);
      } else if (className?.includes("featured-project-copy")) {
        node.querySelectorAll(":scope > *").forEach((child, index) => play(child, [{ opacity: 0.45, transform: "translateY(12px)" }, { opacity: 1, transform: "translateY(0)" }], 380, index * 60));
        node.querySelectorAll(".stack-list li").forEach((chip, index) => play(chip, [{ opacity: 0, transform: "scale(0.92) translateY(6px)" }, { opacity: 1, transform: "none" }], 320, 80 + index * 60));
      } else if (className?.includes("section-heading")) {
        node.querySelectorAll(":scope > div > p.section-kicker, :scope > div > h2, :scope > p").forEach((element, index) => play(element, [{ opacity: 0, transform: "translateY(16px)" }, { opacity: 1, transform: "translateY(0)" }], 380, index * 60));
      } else if (className?.includes("current-row")) {
        play(node, [{ opacity: 0.6, transform: "translateX(-18px)" }, { opacity: 1, transform: "translateX(0)" }], 360);
        node.querySelectorAll(".current-symbol").forEach((symbol) => play(symbol, [{ opacity: 0, transform: "scale(0.6) rotate(-10deg)" }, { opacity: 1, transform: "none" }], 300, 120));
      } else if (className?.includes("approach-item")) {
        node.querySelectorAll(":scope > h3, :scope > p").forEach((child, index) => play(child, [{ opacity: 0.5, transform: "translateY(12px)" }, { opacity: 1, transform: "translateY(0)" }], 380, index * 60));
      } else if (className?.includes("toolbelt")) {
        node.querySelectorAll(".toolbelt-chip").forEach((chip, index) => {
          play(chip, [{ opacity: 0.65, transform: "translateY(12px) scale(0.985)" }, { opacity: 1, transform: "translateY(0) scale(1)" }], 360, index * 48);
        });
      } else if (className?.includes("skill-meters")) {
        node.querySelectorAll(".skill-meter-fill").forEach((fill, index) => {
          const level = Number((fill as HTMLElement).dataset.level ?? "0") || 0;
          play(fill, [{ transform: "scaleX(0)" }, { transform: `scaleX(${level})` }], 400, index * 60 + 80);
        });
      } else if (className?.includes("contact-reveal")) {
        node.querySelectorAll(".contact-word").forEach((word, index) => play(word, [{ transform: "translateY(105%)" }, { transform: "translateY(0)" }], 400, index * 60));
        node.querySelectorAll(".contact-circle, .contact-body, .contact-details").forEach((child, index) => play(child, [{ opacity: 0.5 }, { opacity: 1 }], 320, 120 + index * 60));
        node.querySelectorAll(".contact-actions .btn").forEach((button, index) => play(button, [{ opacity: 0, transform: "translateY(12px) scale(0.95)" }, { opacity: 1, transform: "none" }], 380, 180 + index * 60));
        node.querySelectorAll(".contact-details > a").forEach((link, index) => play(link, [{ opacity: 0 }, { opacity: 1 }], 300, 240 + index * 60));
      } else {
        node.querySelectorAll(":scope > *").forEach((child, index) => play(child, [{ opacity: 0.55, transform: "translateY(14px)" }, { opacity: 1, transform: "translateY(0)" }], 400, index * 60));
      }
    }, { threshold: 0.08, rootMargin: "0px 0px -80px 0px" });
    const settle = () => {
      if (!preference.matches) return;
      observer.disconnect();
      animations.forEach((animation) => animation.cancel());
    };
    observer.observe(node);
    preference.addEventListener("change", settle);
    return () => {
      observer.disconnect();
      animations.forEach((animation) => animation.cancel());
      preference.removeEventListener("change", settle);
    };
  }, [className, delay]);

  return <div ref={scope} className={["motion-reveal", className].filter(Boolean).join(" ")}>{children}</div>;
}
