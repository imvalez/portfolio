"use client";

import { Component, useSyncExternalStore, type ReactNode } from "react";

/** WebGL helpers shared with the 3D flythrough (the project cards no longer draw 3D objects). */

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
