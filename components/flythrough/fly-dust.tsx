"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { HALF, ride } from "./fly-ride";

/* The dust wraps around the camera inside this box, so a few points fill the whole corridor. */
const BOX = new THREE.Vector3(34, 20, 40);
const BASE = new THREE.Color("#9aaac3");

const vertex = /* glsl */ `
uniform float uTime;
uniform float uStretch;
uniform float uScale;
uniform float uAspect;
uniform vec2 uPointer;
uniform vec3 uRipple;
uniform vec3 uBox;
attribute float aSeed;
varying float vAlpha;
varying float vGlow;
varying float vStretch;
varying vec2 vDir;
void main() {
  vec3 p = position + 0.35 * vec3(sin(uTime * 0.21 + aSeed * 40.0), cos(uTime * 0.17 + aSeed * 23.0), sin(uTime * 0.13 + aSeed * 31.0));
  p = mod(p - cameraPosition + 0.5 * uBox, uBox) - 0.5 * uBox + cameraPosition;
  vec4 mv = viewMatrix * vec4(p, 1.0);
  gl_Position = projectionMatrix * mv;
  float depth = -mv.z;
  vec2 ndc = gl_Position.xy / max(gl_Position.w, 0.001);
  // the pointer pushes the dust aside and lights it up
  vec2 away = (ndc - uPointer) * vec2(uAspect, 1.0);
  vGlow = exp(-dot(away, away) * 12.0);
  gl_Position.xy += normalize(away + 1e-5) / vec2(uAspect, 1.0) * vGlow * 0.08 * gl_Position.w;
  // a click in the open (x, y, seconds since): a ring that widens, pushes the dust out and lights it
  vec2 from = (ndc - uRipple.xy) * vec2(uAspect, 1.0);
  float wave = exp(-pow((length(from) - uRipple.z * 1.3) * 7.0, 2.0)) * max(0.0, 1.0 - uRipple.z / 0.9);
  gl_Position.xy += normalize(from + 1e-5) / vec2(uAspect, 1.0) * wave * 0.05 * gl_Position.w;
  vGlow = max(vGlow, wave);
  // moving camera: each point becomes a streak away from the middle of the view
  vDir = normalize(ndc * vec2(uAspect, 1.0) + 1e-5);
  vStretch = 1.0 + uStretch * clamp(length(ndc), 0.2, 1.0);
  float twinkle = 0.65 + 0.35 * sin(uTime * (0.6 + aSeed) + aSeed * 90.0);
  vAlpha = smoothstep(0.5 * uBox.z, 0.3 * uBox.z, depth) * smoothstep(0.4, 2.5, depth) * twinkle * (0.35 + 0.65 * fract(aSeed * 7.31));
  gl_PointSize = min((0.05 + 0.07 * fract(aSeed * 3.7)) * uScale / max(depth, 0.1) * vStretch * (1.0 + vGlow), 96.0);
}`;

const fragment = /* glsl */ `
uniform vec3 uColor;
varying float vAlpha;
varying float vGlow;
varying float vStretch;
varying vec2 vDir;
void main() {
  vec2 p = gl_PointCoord * 2.0 - 1.0;
  p.y = -p.y;
  float d = length(vec2(dot(p, vDir), dot(p, vec2(-vDir.y, vDir.x)) * vStretch));
  float soft = smoothstep(1.0, 0.0, d);
  gl_FragColor = vec4(uColor * (1.0 + 1.5 * vGlow), soft * soft * vAlpha / sqrt(vStretch));
  #include <colorspace_fragment>
}`;

/** Glowing dust in place of the still stars: one Points, one draw call. */
export function Dust({ count }: { count: number }) {
  const [geometry, material] = useMemo(() => {
    const positions = new Float32Array(count * 3);
    const seeds = new Float32Array(count);
    let seed = 7;
    const random = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    for (let i = 0; i < count; i++) {
      positions.set([random() * BOX.x, random() * BOX.y, random() * BOX.z], i * 3);
      seeds[i] = random();
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    g.setAttribute("aSeed", new THREE.BufferAttribute(seeds, 1));
    const m = new THREE.ShaderMaterial({
      vertexShader: vertex,
      fragmentShader: fragment,
      uniforms: {
        uTime: { value: 0 },
        uStretch: { value: 0 },
        uScale: { value: 1 },
        uAspect: { value: 1 },
        uPointer: { value: new THREE.Vector2(9, 9) },
        uRipple: { value: new THREE.Vector3(0, 0, 9) },
        uBox: { value: BOX },
        uColor: { value: new THREE.Color() },
      },
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    return [g, m];
  }, [count]);
  // passed as props, so R3F does not free them
  useEffect(
    () => () => {
      geometry.dispose();
      material.dispose();
    },
    [geometry, material],
  );

  const points = useRef<THREE.Points<THREE.BufferGeometry, THREE.ShaderMaterial>>(null);
  useFrame(({ size, viewport }, delta) => {
    const u = points.current?.material.uniforms;
    if (!u) return;
    u.uTime.value += Math.min(delta, 0.1);
    // streaks follow the scroll speed, longer while the camera goes through a screen
    u.uStretch.value = Math.min(Math.abs(ride.speed) * (2.5 + 4 * ride.pulse), 9);
    u.uScale.value = (size.height * viewport.dpr) / (2 * HALF);
    u.uAspect.value = size.width / size.height;
    u.uPointer.value.copy(ride.pointer);
    u.uRipple.value.set(ride.ripple.point.x, ride.ripple.point.y, ride.ripple.age);
    u.uColor.value.copy(BASE).lerp(ride.accent, 0.5 + 0.4 * ride.pulse);
  });

  // drawn last: the points in front of a see-through screen must not be hidden by it
  return <points ref={points} geometry={geometry} material={material} frustumCulled={false} renderOrder={10} />;
}
