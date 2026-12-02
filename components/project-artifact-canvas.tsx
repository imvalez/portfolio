"use client";

import { useEffect, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";

/**
 * Lazily loaded rendering side of ProjectArtifact3D. This module is the only place
 * that pulls three.js, its GLTFLoader and the WebGL canvas into the client bundle.
 */

export type ArtifactCanvasProps = {
  file: string;
  scaleHint?: number;
  onError: () => void;
};

/** GLTF scenes are mounted as <primitive>, which R3F deliberately does not dispose. */
function disposeScene(scene: THREE.Object3D) {
  const geometries = new Set<THREE.BufferGeometry>();
  const materials = new Set<THREE.Material>();
  const textures = new Set<THREE.Texture>();
  const bitmaps = new Set<ImageBitmap>();

  scene.traverse((object) => {
    const mesh = object as THREE.Mesh;
    if (mesh.geometry) geometries.add(mesh.geometry);
    if (!mesh.material) return;
    for (const material of Array.isArray(mesh.material) ? mesh.material : [mesh.material]) {
      materials.add(material);
      for (const value of Object.values(material)) {
        if (value instanceof THREE.Texture) textures.add(value);
        else if (Array.isArray(value)) {
          for (const item of value) {
            if (item instanceof THREE.Texture) textures.add(item);
          }
        }
      }
    }
  });

  geometries.forEach((geometry) => geometry.dispose());
  materials.forEach((material) => material.dispose());
  textures.forEach((texture) => {
    texture.dispose();
    const image = texture.image;
    if (typeof ImageBitmap !== "undefined" && image instanceof ImageBitmap) {
      bitmaps.add(image);
    }
  });
  bitmaps.forEach((bitmap) => bitmap.close());
}

/** Fits any GLB to a restrained ~2.1-unit footprint, then spins and floats it slowly. */
function ArtifactBody({ file, scaleHint = 1, onError }: ArtifactCanvasProps) {
  const spin = useRef<THREE.Group>(null);
  const target = useRef({ x: 0, y: 0 });
  const [body, setBody] = useState<THREE.Group | null>(null);

  useEffect(() => {
    let alive = true;
    let loadedScene: THREE.Group | null = null;
    const loader = new GLTFLoader();
    loader.load(
      file,
      (glb) => {
        const source = (glb as { scene: THREE.Group }).scene;
        loadedScene = source;
        if (!alive) {
          disposeScene(source);
          return;
        }
        const box = new THREE.Box3().setFromObject(source);
        const size = box.getSize(new THREE.Vector3());
        const center = box.getCenter(new THREE.Vector3());
        const reach = Math.max(size.x, size.y, size.z, 0.0001);
        const fit = (2.1 / reach) * scaleHint;
        source.scale.setScalar(fit);
        source.position.set(-center.x * fit, -center.y * fit, -center.z * fit);
        setBody(source);
      },
      undefined,
      () => {
        if (alive) onError();
      },
    );
    return () => {
      alive = false;
      if (loadedScene) disposeScene(loadedScene);
    };
  }, [file, scaleHint, onError]);

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      // fall back to window center
      const cx = window.innerWidth / 2;
      const cy = window.innerHeight / 2;
      target.current.x = (e.clientX - cx) / cx;
      target.current.y = (e.clientY - cy) / cy;
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, []);

  useFrame(({ clock }, delta) => {
    const group = spin.current;
    if (!group) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!reduced) {
      group.rotation.y += delta * 0.25;
      group.position.y = Math.sin(clock.getElapsedTime()) * 0.12;
      // Lerp toward pointer target for parallax.
      group.rotation.x += (target.current.y * 0.3 - group.rotation.x) * 0.05;
    }
  });

  return <group ref={spin}>{body ? <primitive object={body} /> : null}</group>;
}

export function ArtifactCanvas({ file, scaleHint, onError }: ArtifactCanvasProps) {
  return (
    <Canvas
      dpr={[1, 1.75]}
      frameloop="always"
      camera={{ position: [0, 0.5, 4], fov: 42 }}
      style={{ width: "100%", height: "100%" }}
      gl={{
        alpha: true,
        antialias: true,
        toneMapping: THREE.ACESFilmicToneMapping,
        outputColorSpace: THREE.SRGBColorSpace,
      }}
      onCreated={({ gl }) => {
        gl.toneMapping = THREE.ACESFilmicToneMapping;
        gl.outputColorSpace = THREE.SRGBColorSpace;
      }}
    >
      <hemisphereLight args={[new THREE.Color("#9bc0ff"), new THREE.Color("#080d18"), 1.15]} />
      <directionalLight position={[-4, 6, 4]} intensity={2.2} color="#ffffff" />
      <directionalLight position={[5, -3, -2]} intensity={1.1} color="#f0a868" />
      <ArtifactBody file={file} scaleHint={scaleHint} onError={onError} />
    </Canvas>
  );
}
