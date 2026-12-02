"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useState, useSyncExternalStore } from "react";
import { ArtifactErrorGate, useWebGLSupport } from "@/components/project-artifact-3d";
import type { FlyScreen } from "@/components/flythrough/fly-scene";

const motionQuery = "(prefers-reduced-motion: reduce)";
function subscribeMotionPreference(onChange: () => void) {
  const query = window.matchMedia(motionQuery);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}
const readMotionPreference = () => window.matchMedia(motionQuery).matches;
// server render and first paint: assume reduced motion, the plain page
const serverMotionPreference = () => true;

/* three.js arrives only through this dynamic import, never in the first load. */
const FlyScene = dynamic(() => import("./fly-scene").then((m) => m.FlyScene), {
  ssr: false,
  loading: () => null,
});

/**
 * Decides between the 3D ride and the plain page. No WebGL, reduced motion or a
 * failed canvas keep the server-rendered layout (texts plus screenshots).
 * html[data-fly="3d"] switches the CSS to the tall, see-through 3D layout.
 */
export function FlyStage({ screens }: { screens: FlyScreen[] }) {
  const webgl = useWebGLSupport();
  const reduceMotion = useSyncExternalStore(
    subscribeMotionPreference,
    readMotionPreference,
    serverMotionPreference,
  );
  const [failed, setFailed] = useState(false);
  const onError = useCallback(() => setFailed(true), []);
  const on = webgl && !reduceMotion && !failed;

  useEffect(() => {
    if (!on) return;
    const root = document.documentElement;
    root.dataset.fly = "3d";
    return () => {
      delete root.dataset.fly;
    };
  }, [on]);

  if (!on) return null;
  return (
    <div className="fly-stage" aria-hidden="true">
      <ArtifactErrorGate onFail={onError}>
        <FlyScene screens={screens} onError={onError} />
      </ArtifactErrorGate>
    </div>
  );
}
