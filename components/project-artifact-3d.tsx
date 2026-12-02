"use client";

import dynamic from "next/dynamic";
import { Component, useCallback, useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from "react";

/**
 * Decorative low-poly GLB artifacts for the project cards (see public/models/README.md
 * for sources and licenses). The heavy three.js/R3F canvas lives in the lazily imported
 * sibling module, never enters the first-load chunk and is only mounted while the card
 * provides consistent viewport space (stages).
 *
 * Example: <ProjectArtifact3D kind="soccer" className="card-artifact" />
 */

export type ArtifactKind = "laptop" | "soccer" | "fitness" | "phone" | "art";

/** kind → downloaded GLB. Kinds without a file are absent, so callers can fall back. */
export const ARTIFACT_MANIFEST: Partial<
  Record<ArtifactKind, { file: string; scaleHint?: number }>
> = {
  laptop: { file: "/models/laptop.glb" },
  soccer: { file: "/models/soccer-ball.glb" },
  fitness: { file: "/models/dumbbell.glb" },
  phone: { file: "/models/phone.glb" },
  art: { file: "/models/paint-palette.glb" },
};

/** Visible at 25% of the viewport area; every report below the 20%-margin resets state. */
const APPEAR_RATIO = 0.12;
const HIDE_MARGIN_RATIO = 0.05;
const HIDE_REPORT_INTERVAL_MS = 90;
const HIDE_REPORTS_NEEDED = 3;

type Phase = "idle" | "active" | "sleeping";

const ArtifactScene = dynamic(
  () => import("./project-artifact-canvas").then((m) => m.ArtifactCanvas),
  { ssr: false, loading: () => null },
);

export class ArtifactErrorGate extends Component<{ onFail: () => void; children: ReactNode }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch() {
    this.props.onFail();
  }

  render() {
    return this.state.failed ? null : this.props.children;
  }
}

/** Standard WebGL creation probe; callers can use it to choose a fallback before mounting. */
export function supportsWebGL(): boolean {
  if (typeof window === "undefined") return false;
  try {
    const probe = document.createElement("canvas");
    const context = probe.getContext("webgl2") ?? probe.getContext("webgl");
    if (!context) return false;
    context.getExtension("WEBGL_lose_context")?.loseContext();
    return true;
  } catch {
    return false;
  }
}

/** Client-only memoized probe; the server snapshot stays false so hydration is neutral. */
let cachedWebGL: boolean | null = null;
const noopSubscribe = () => () => {};
const clientWebGL = () => {
  cachedWebGL ??= supportsWebGL();
  return cachedWebGL;
};

export const useWebGLSupport = () => useSyncExternalStore(noopSubscribe, clientWebGL, () => false);

export function ProjectArtifact3D({ kind, className, priority = false }: { kind: ArtifactKind; className?: string; priority?: boolean }) {
  const webglOk = useWebGLSupport();
  const holder = useRef<HTMLDivElement>(null);
  const [phase, setPhase] = useState<Phase>(priority ? "active" : "idle");
  const [failed, setFailed] = useState(false);
  const onError = useCallback(() => setFailed(true), []);
  const artifact = ARTIFACT_MANIFEST[kind];

  useEffect(() => {
    const node = holder.current;
    if (!node || webglOk === false) return;
    if (priority) { return; }

    let insideReports = 0;
    let sampler: ReturnType<typeof setTimeout> | undefined;

    const stopSampler = () => {
      if (sampler !== undefined) {
        clearTimeout(sampler);
        sampler = undefined;
      }
    };

    const visibleNow = () => {
      const rect = node.getBoundingClientRect();
      return (
        rect.width > 0 && rect.height > 0 &&
        rect.bottom > 0 && rect.right > 0 &&
        rect.left < window.innerWidth && rect.top < window.innerHeight
      );
    };

    // Consecutive "hidden" reports dismount the canvas; the brief chain rechecks the
    // bounding rect because a fully offscreen element may not trigger new IO reports.
    const sampleHidden = () => {
      sampler = undefined;
      if (visibleNow()) {
        insideReports = 0;
        setPhase("active");
        return;
      }
      insideReports += 1;
      if (insideReports >= HIDE_REPORTS_NEEDED) {
        insideReports = 0;
        setPhase("sleeping");
        return;
      }
      sampler = setTimeout(sampleHidden, HIDE_REPORT_INTERVAL_MS);
    };

    const observer = new IntersectionObserver((entries) => {
      const entry = entries[entries.length - 1];
      if (!entry) return;
      if (entry.isIntersecting && entry.intersectionRatio >= APPEAR_RATIO) {
        stopSampler();
        insideReports = 0;
        setPhase("active");
      } else if (entry.intersectionRatio <= HIDE_MARGIN_RATIO) {
        stopSampler();
        insideReports = 1;
        sampler = setTimeout(sampleHidden, HIDE_REPORT_INTERVAL_MS);
      } else {
        stopSampler();
        insideReports = 0;
      }
    }, { threshold: [0, HIDE_MARGIN_RATIO, APPEAR_RATIO, 0.6] });

    observer.observe(node);
    return () => {
      observer.disconnect();
      stopSampler();
    };
  }, [webglOk, priority]);

  if (!artifact) {
    return (
      <div
        className={["project-artifact-3d", className].filter(Boolean).join(" ")}
        style={{ width: "100%", height: "100%" }}
        data-artifact={kind}
        data-phase={phase}
      />
    );
  }

  return (
    <div
      ref={holder}
      className={["project-artifact-3d", className].filter(Boolean).join(" ")}
      style={{ width: "100%", height: "100%" }}
      data-artifact={kind}
      data-phase={phase}
    >
      {phase === "active" && !failed && webglOk && (
        <ArtifactErrorGate onFail={onError}>
          <ArtifactScene file={artifact.file} scaleHint={artifact.scaleHint} onError={onError} />
        </ArtifactErrorGate>
      )}
    </div>
  );
}
