"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { flyIsReady, onFly } from "@/lib/experience";

const SEEN = "vb-loader-seen";
const MIN_VISIBLE_MS = 900;
const COUNT_FRAMES = 36; // 0 to 100% takes about 0.6 s
const FULL_MS = 450; // the closed ring lights up before opening
const EXIT_MS = 850; // same as the iris transition in experience.css
const LIMIT_MS = 6000;
const FADE_FROM_MS = 5500; // when the CSS safety animation starts fading the veil

const labels = {
  en: { line: "Setting up the camera", progress: "Loading the page", skip: "Skip" },
  it: { line: "Preparo la ripresa", progress: "Caricamento della pagina", skip: "Salta" },
};

function shouldSkip() {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return true;
  try {
    return sessionStorage.getItem(SEEN) !== null;
  } catch {
    return false;
  }
}
const noSubscribe = () => () => {};

/* runs while the HTML is parsed: a returning visitor never sees the veil painted */
const hideIfSeen = `try{if(sessionStorage.getItem("${SEEN}")!==null)document.currentScript.previousElementSibling.hidden=true}catch(e){}`;

/**
 * Opening veil of the home. It is in the server HTML (no flash of the plain page) and its own
 * CSS animation is the 6 s limit, so it leaves even if no script ever runs.
 * shortcut: the page behind becomes inert only at hydration, move that to the inline script if it ever matters.
 */
export function Loader({ lang }: { lang: "en" | "it" }) {
  const t = labels[lang];
  const ref = useRef<HTMLDivElement>(null);
  const leaveRef = useRef(() => {});
  const skip = useSyncExternalStore(noSubscribe, shouldSkip, () => false);
  const [loaded, setLoaded] = useState(0);
  const [phase, setPhase] = useState<"on" | "leaving" | "faded" | "done">("on");

  useEffect(() => {
    const veil = ref.current;
    if (!veil || shouldSkip()) return;
    const start = performance.now();
    const previousFocus = document.activeElement as HTMLElement | null;

    // everything outside the veil: the siblings of each of its ancestors
    const blocked: HTMLElement[] = [];
    for (let node: HTMLElement = veil; node !== document.body && node.parentElement; node = node.parentElement) {
      for (const sibling of node.parentElement.children) {
        if (sibling !== node && sibling instanceof HTMLElement && !sibling.inert) {
          sibling.inert = true;
          blocked.push(sibling);
        }
      }
    }
    document.documentElement.style.overflow = "hidden";
    const release = () => {
      for (const element of blocked.splice(0)) element.inert = false;
      document.documentElement.style.overflow = "";
    };

    const limit = veil
      .getAnimations()
      .find((a) => a instanceof CSSAnimation && a.animationName === "fly-loader-limit");
    const elapsed = () => Number(limit?.currentTime ?? 0);

    let left = false;
    let dead = false;
    let readyTimer = 0;
    let doneTimer = 0;
    const leave = () => {
      if (left || dead) return;
      left = true;
      const focusWasInside = veil.contains(document.activeElement);
      release();
      if (previousFocus && previousFocus !== document.body && previousFocus.isConnected) {
        previousFocus.focus({ preventScroll: true });
      } else if (focusWasInside) {
        // back to the top of the document, so the next Tab starts from the skip link
        document.body.tabIndex = -1;
        document.body.focus({ preventScroll: true });
        document.body.removeAttribute("tabindex");
      }
      // already fading by CSS (late hydration): opening the iris would bring the veil back
      setPhase(elapsed() >= FADE_FROM_MS ? "faded" : "leaving");
      doneTimer = window.setTimeout(() => {
        try {
          sessionStorage.setItem(SEEN, "1");
        } catch {}
        setPhase("done");
      }, EXIT_MS);
    };
    leaveRef.current = leave;

    // the counter runs up to the real share: on a fast connection every asset lands in one frame
    let target = 0;
    let shown = 0;
    let frame = 0;
    const count = () => {
      shown = Math.min(target, shown + 1 / COUNT_FRAMES);
      setLoaded(shown);
      frame = shown < target ? requestAnimationFrame(count) : 0;
    };
    const raise = (share: number) => {
      target = Math.max(target, Math.min(1, share));
      if (!frame) frame = requestAnimationFrame(count);
    };
    const ready = () => {
      raise(1);
      window.clearTimeout(readyTimer);
      const counting = ((1 - shown) * COUNT_FRAMES * 1000) / 60;
      readyTimer = window.setTimeout(leave, Math.max(counting + FULL_MS, MIN_VISIBLE_MS - (performance.now() - start)));
    };
    const offProgress = onFly("fly:progress", ({ loaded: share }) => raise(share));
    const offReady = onFly("fly:ready", ready);
    if (flyIsReady()) ready();
    // the iris must be fully open by the limit
    const limitTimer = window.setTimeout(leave, Math.max(0, LIMIT_MS - EXIT_MS - elapsed()));

    return () => {
      dead = true;
      window.clearTimeout(limitTimer);
      cancelAnimationFrame(frame);
      window.clearTimeout(readyTimer);
      window.clearTimeout(doneTimer);
      offProgress();
      offReady();
      release();
    };
  }, []);

  if (phase === "done" || (skip && phase === "on")) return null;
  const percent = Math.round(loaded * 100);

  return (
    <>
      <div
        ref={ref}
        className={`fly-loader${percent === 100 ? " is-full" : ""}${phase === "leaving" ? " is-leaving" : ""}`}
        suppressHydrationWarning
      >
        <div className="fly-loader-sky" aria-hidden="true">
          <i />
          <i />
          <i />
        </div>
        <div className="fly-loader-mark" aria-hidden="true">
          <svg viewBox="0 0 100 100">
            <circle cx="50" cy="50" r="48" />
            <circle className="fly-loader-arc" cx="50" cy="50" r="48" pathLength="100" strokeDasharray="100" strokeDashoffset={100 - percent} />
          </svg>
          <span>
            <i>v</i>
            <i>b</i>
            <i>.</i>
          </span>
        </div>
        <p className="fly-loader-percent" role="progressbar" aria-label={t.progress} aria-valuemin={0} aria-valuemax={100} aria-valuenow={percent}>
          {percent}%
        </p>
        <p className="fly-loader-line">{t.line}</p>
        <button type="button" className="fly-loader-skip" onClick={() => leaveRef.current()}>
          {t.skip}
        </button>
      </div>
      {/* same trick as the Next "preventing flash" guide: executable on the server, inert on the client */}
      <script
        type={typeof window === "undefined" ? "text/javascript" : "text/plain"}
        suppressHydrationWarning
        dangerouslySetInnerHTML={{ __html: hideIfSeen }}
      />
      <noscript dangerouslySetInnerHTML={{ __html: "<style>.fly-loader{display:none}</style>" }} />
    </>
  );
}
