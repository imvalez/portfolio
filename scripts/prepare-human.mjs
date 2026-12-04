// Rebuild: node scripts/prepare-human.mjs /path/to/hoodie.glb /path/to/casual.glb
// Sources and CC0 provenance: public/models/human/README.md. No extra dependencies.
// It writes public/models/human/portfolio-human.glb, checks it and prints the numbers
// the scene needs (strides, where the dumbbell sits in the hand).
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import * as T from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { GLTFExporter } from 'three/addons/exporters/GLTFExporter.js';

// GLTFExporter needs FileReader's Blob methods, even for texture-free Node exports.
globalThis.FileReader ??= class {
  readAsArrayBuffer(blob) {
    blob.arrayBuffer().then((result) => { this.result = result; this.onloadend?.(); });
  }
  readAsDataURL(blob) {
    blob.arrayBuffer().then((result) => {
      this.result = `data:${blob.type};base64,${Buffer.from(result).toString('base64')}`;
      this.onloadend?.();
    });
  }
};

const [hoodiePath, casualPath] = process.argv.slice(2);
if (!hoodiePath || !casualPath) throw new Error('Pass the two original CC0 GLB paths.');
// HUMAN_OUT=/some/folder tries a change without touching the published file
const output = process.env.HUMAN_OUT ?? path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../public/models/human');
async function load(filename) {
  const bytes = await fs.readFile(filename);
  return new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength), '');
}
const source = await load(hoodiePath);
const donor = await load(casualPath);
const scene = source.scene;
const oldLegs = scene.getObjectByName('Casual_Legs');
const trousers = donor.scene.getObjectByName('Casual2_Legs');
trousers.removeFromParent();
trousers.skeleton = new T.Skeleton(
  trousers.skeleton.bones.map((bone) => {
    const target = scene.getObjectByName(bone.name);
    if (!target?.isBone) throw new Error(`Incompatible donor bone: ${bone.name}`);
    return target;
  }),
  trousers.skeleton.boneInverses.map((matrix) => matrix.clone()),
);
oldLegs.parent.add(trousers);
oldLegs.removeFromParent();

const palette = {
  White: ['#f5f6f8', 0.83], Purple: ['#ff5b28', 0.96],
  LightBlue: ['#282b33', 0.98], Skin: ['#d6a57c', 0.92],
  Hair: ['#35271f', 0.98], Eyebrows: ['#30251f', 0.98], Eye: ['#211c1a', 0.65],
};
const materials = new Map();
scene.traverse((node) => {
  if (!node.isMesh) return;
  const old = node.material;
  // Orange shoe uppers would compete with the sweatshirt; keep white soles.
  const key = node.name.startsWith('Casual_Feet') && old.name === 'Purple' ? 'Shoe' : old.name;
  if (!materials.has(key)) {
    const [color, roughness] = palette[key] || ['#292b31', 0.94];
    materials.set(key, new T.MeshStandardMaterial({ name: key, color, roughness, metalness: 0 }));
  }
  node.material = materials.get(key);
  node.geometry.deleteAttribute('uv'); // Solid fabric palette has no texture lookup.
  // Half the bytes per vertex: the low-poly shading and 62 joints fit in bytes.
  const { normal, skinIndex, skinWeight } = node.geometry.attributes;
  node.geometry.setAttribute('normal', new T.BufferAttribute(Int8Array.from(normal.array, (v) => Math.round(v * 127)), 3, true));
  node.geometry.setAttribute('skinIndex', new T.BufferAttribute(Uint8Array.from(skinIndex.array), 4));
  const weights = Uint8Array.from(skinWeight.array, (v) => Math.round(v * 255));
  for (let i = 0; i < weights.length; i += 4) {
    // each vertex still sums to exactly one: the rounding error goes to its strongest joint
    const four = weights.subarray(i, i + 4);
    four[four.indexOf(Math.max(...four))] += 255 - four.reduce((sum, v) => sum + v, 0);
  }
  node.geometry.setAttribute('skinWeight', new T.BufferAttribute(weights, 4, true));
  node.castShadow = true;
  node.receiveShadow = true;
});

const bones = [];
scene.traverse((node) => { if (node.isBone) bones.push(node); });
function capture() {
  return bones.map((bone) => ({ position: bone.position.clone(), quaternion: bone.quaternion.clone() }));
}
function apply(pose) {
  bones.forEach((bone, i) => { bone.position.copy(pose[i].position); bone.quaternion.copy(pose[i].quaternion); });
  scene.updateMatrixWorld(true);
}
const mixer = new T.AnimationMixer(scene);
function sampleSource(name, progress, baseline) {
  mixer.stopAllAction();
  if (baseline) apply(baseline);
  const clip = source.animations.find((clip) => clip.name.endsWith(`|${name}`));
  const action = mixer.clipAction(clip).reset().setLoop(T.LoopOnce, 1).play();
  action.clampWhenFinished = true;
  action.time = progress * clip.duration;
  mixer.update(0);
  scene.updateMatrixWorld(true);
}
sampleSource('Idle_Neutral', 0);
const neutral = capture();
const neutralBounds = new T.Box3().setFromObject(scene, true);
const scale = 2 / (neutralBounds.max.y - neutralBounds.min.y);
const worldPosition = (name) => scene.getObjectByName(name).getWorldPosition(new T.Vector3());
const neutralLeft = worldPosition('FootL');
const neutralRight = worldPosition('FootR');
const centerZ = (neutralLeft.z + neutralRight.z) / 2;
const wrapper = new T.Group();
wrapper.name = 'HumanActorModel';
wrapper.scale.setScalar(scale);
wrapper.position.set(0, -neutralBounds.min.y * scale, -centerZ * scale);
// This animated child contains only small, baked floor-contact corrections.
const motion = new T.Group();
motion.name = 'HumanMotion';
motion.add(scene);
wrapper.add(motion);

function rotateWorld(bone, axis, angle) {
  scene.updateMatrixWorld(true);
  const world = bone.getWorldQuaternion(new T.Quaternion());
  world.premultiply(new T.Quaternion().setFromAxisAngle(axis, angle));
  bone.quaternion.copy(bone.parent.getWorldQuaternion(new T.Quaternion()).invert().multiply(world));
  scene.updateMatrixWorld(true);
}
function aim(bone, child, destination) {
  scene.updateMatrixWorld(true);
  const start = bone.getWorldPosition(new T.Vector3());
  const from = child.getWorldPosition(new T.Vector3()).sub(start).normalize();
  const to = destination.clone().sub(start).normalize();
  const rotation = new T.Quaternion().setFromUnitVectors(from, to);
  const world = bone.getWorldQuaternion(new T.Quaternion()).premultiply(rotation);
  bone.quaternion.copy(bone.parent.getWorldQuaternion(new T.Quaternion()).invert().multiply(world));
  scene.updateMatrixWorld(true);
}
// Analytic two-bone solve, with an explicit elbow/knee pole. Runs only at build time.
function solve(upperName, lowerName, endName, target, pole) {
  scene.updateMatrixWorld(true);
  const upper = scene.getObjectByName(upperName), lower = scene.getObjectByName(lowerName), end = scene.getObjectByName(endName);
  const start = upper.getWorldPosition(new T.Vector3());
  const middle = lower.getWorldPosition(new T.Vector3());
  const finish = end.getWorldPosition(new T.Vector3());
  const lengthA = middle.distanceTo(start), lengthB = finish.distanceTo(middle);
  const direction = target.clone().sub(start);
  const distance = T.MathUtils.clamp(direction.length(), Math.abs(lengthA - lengthB) + 0.0001, lengthA + lengthB - 0.0001);
  direction.normalize();
  const along = (lengthA ** 2 - lengthB ** 2 + distance ** 2) / (2 * distance);
  const height = Math.sqrt(Math.max(0, lengthA ** 2 - along ** 2));
  const bend = pole.clone().sub(start);
  bend.addScaledVector(direction, -bend.dot(direction)).normalize();
  const elbow = start.clone().addScaledVector(direction, along).addScaledVector(bend, height);
  aim(upper, lower, elbow);
  aim(lower, end, target);
}
const smooth = (t) => { const x = T.MathUtils.clamp(t, 0, 1); return x * x * (3 - 2 * x); };
function blendNeutral(weight) {
  bones.forEach((bone, i) => {
    bone.position.lerpVectors(neutral[i].position, bone.position, weight);
    bone.quaternion.copy(neutral[i].quaternion.clone().slerp(bone.quaternion, weight));
  });
  scene.updateMatrixWorld(true);
}
// Source units are metres before the final 2-unit normalization.
function work(progress, envelope) {
  apply(neutral);
  rotateWorld(scene.getObjectByName('Torso'), new T.Vector3(1, 0, 0), 0.13 * envelope);
  rotateWorld(scene.getObjectByName('Head'), new T.Vector3(1, 0, 0), 0.16 * envelope);
  for (const [side, sign] of [['L', 1], ['R', -1]]) {
    const wrist = scene.getObjectByName(`Wrist${side}`);
    const original = wrist.getWorldPosition(new T.Vector3());
    const target = new T.Vector3(sign * 0.165, 1.13 + Math.sin(progress * Math.PI * 12 + sign) * 0.005, 0.36);
    target.lerpVectors(original, target, envelope);
    solve(`UpperArm${side}`, `LowerArm${side}`, `Wrist${side}`, target, new T.Vector3(sign * 0.5, 1.04, 0.08));
    const palm = new T.Quaternion().setFromAxisAngle(new T.Vector3(1, 0, 0), Math.PI * 0.58);
    const local = wrist.parent.getWorldQuaternion(new T.Quaternion()).invert().multiply(palm);
    wrist.quaternion.slerp(local, envelope);
    for (const finger of ['Index1', 'Middle1', 'Ring1', 'Pinky1']) {
      const bone = scene.getObjectByName(`${finger}${side}`);
      if (bone) bone.rotateX(Math.sin(progress * Math.PI * 16 + sign + finger.length) * 0.07 * envelope);
    }
  }
  scene.updateMatrixWorld(true);
}
const footPath = new T.VectorKeyframeTrack('pass', [0, 0.2, 0.38, 0.55, 0.72, 1], [
  0, 0, 0, 0, 0.07, -0.23, 0, 0.17, -0.13,
  0, 0.10, 0.50, 0, 0.05, 0.25, 0, 0, 0,
]).createInterpolant();
function kick(progress) {
  // Retain the author's upper-body balance, soften it for an instep pass.
  sampleSource('Kick_Right', progress, neutral);
  blendNeutral(Math.sin(progress * Math.PI) * 0.35);
  const excursion = new T.Vector3().fromArray(footPath.evaluate(progress));
  const target = neutralRight.clone().add(excursion);
  const foot = scene.getObjectByName('FootR');
  foot.position.copy(foot.parent.worldToLocal(target.clone()));
  foot.quaternion.copy(neutral[bones.indexOf(foot)].quaternion);
  const support = scene.getObjectByName('FootL');
  support.position.copy(support.parent.worldToLocal(neutralLeft.clone()));
  support.quaternion.copy(neutral[bones.indexOf(support)].quaternion);
  scene.updateMatrixWorld(true);
  solve('UpperLegL', 'LowerLegL', 'LowerLegL_end', neutralLeft, new T.Vector3(0.15, 0.48, 0.8));
  solve('UpperLegR', 'LowerLegR', 'LowerLegR_end', target, new T.Vector3(-0.15, 0.48, 0.8));
}

function plantLegs() {
  solve('UpperLegL', 'LowerLegL', 'LowerLegL_end', neutralLeft, new T.Vector3(0.15, 0.48, 0.8));
  solve('UpperLegR', 'LowerLegR', 'LowerLegR_end', neutralRight, new T.Vector3(-0.15, 0.48, 0.8));
}

// The dumbbell of the fitness stop. Its bar lies along the wrist bone's x axis (front to
// back when the arm hangs), in the crease of the fingers: down the hand (y) and into the
// palm (-z), in the units of the exported model (he is 2 tall), turned into the bone's own.
apply(neutral);
const wristR = scene.getObjectByName('WristR');
const GRIP = new T.Vector3(0, 0.125, -0.035).divide(wristR.getWorldScale(new T.Vector3()));
const gripWorld = () => { scene.updateMatrixWorld(true); return wristR.localToWorld(GRIP.clone()); };
// seconds of the lift: he holds the dumbbell from `grab` to `release`
const LIFT = { duration: 8, grab: 1, curls: [2.3, 3.5, 4.7], down: 6, release: 7 };
// centre of the bar when the dumbbell lies on the floor, in the exported model's units
const LIFT_REST = new T.Vector3(-0.27, 0.12, 0.44);
const neutralWrist = worldPosition('WristR');
const neutralWristLeft = worldPosition('WristL');
const neutralShoulder = worldPosition('UpperArmR');
let grabTarget = null;
function crouched(amount, wristTarget) {
  const body = scene.getObjectByName('Body');
  body.position.copy(body.parent.worldToLocal(body.getWorldPosition(new T.Vector3()).add(new T.Vector3(0, -0.56 * amount, -0.1 * amount))));
  const forward = new T.Vector3(1, 0, 0);
  rotateWorld(scene.getObjectByName('Hips'), forward, 0.55 * amount);
  rotateWorld(scene.getObjectByName('Abdomen'), forward, 0.3 * amount);
  rotateWorld(scene.getObjectByName('Torso'), forward, 0.25 * amount);
  rotateWorld(scene.getObjectByName('Neck'), forward, -0.3 * amount);
  rotateWorld(scene.getObjectByName('Head'), forward, -0.3 * amount);
  solve('UpperLegL', 'LowerLegL', 'LowerLegL_end', neutralLeft, new T.Vector3(0.2, 0.5, 1));
  solve('UpperLegR', 'LowerLegR', 'LowerLegR_end', neutralRight, new T.Vector3(-0.2, 0.5, 1));
  // the free hand rests on its knee
  const knee = worldPosition('LowerLegL').add(new T.Vector3(0.02, 0.08, 0.03));
  solve('UpperArmL', 'LowerArmL', 'WristL', neutralWristLeft.clone().lerp(knee, amount), new T.Vector3(0.7, 0.9, -0.3));
  solve('UpperArmR', 'LowerArmR', 'WristR', wristTarget, new T.Vector3(-0.7, 0.9, -0.5));
}
function lift(seconds) {
  apply(neutral);
  if (!grabTarget) {
    // where the wrist must be for the palm to close on the bar: the hand's turn depends on the arm, so settle it in a few rounds
    grabTarget = LIFT_REST.clone().divideScalar(scale).add(new T.Vector3(0, 0.09, 0));
    for (let round = 0; round < 6; round++) {
      apply(neutral);
      crouched(1, grabTarget);
      grabTarget.add(LIFT_REST.clone().divideScalar(scale).sub(gripWorld()));
    }
    apply(neutral);
  }
  const crouch = smooth(seconds / 0.95) * (1 - smooth((seconds - 1.2) / 0.9)) + smooth((seconds - LIFT.down) / 0.95) * (1 - smooth((seconds - 7.15) / 0.8));
  let curl = 0;
  for (const start of LIFT.curls) {
    const u = seconds - start;
    if (u > 0 && u < 1.2) curl = u < 0.5 ? smooth(u / 0.5) : 1 - smooth((u - 0.5) / 0.7);
  }
  // the hand goes up in an arc in front of the elbow, not through the chest
  const low = neutralWrist.clone().add(new T.Vector3(-0.02, 0, 0.02));
  const high = neutralShoulder.clone().add(new T.Vector3(-0.03, -0.12, 0.2));
  const hand = new T.QuadraticBezierCurve3(low, low.clone().add(new T.Vector3(0, 0.03, 0.3)), high).getPoint(curl);
  crouched(crouch, hand.lerp(grabTarget, crouch));
  const held = smooth((seconds - 0.88) / 0.15) * (1 - smooth((seconds - 6.97) / 0.15));
  for (const finger of ['Index', 'Middle', 'Ring', 'Pinky']) {
    // joint 1 is the bone inside the palm, 2 the knuckle
    for (const joint of [2, 3]) scene.getObjectByName(`${finger}${joint}R`).rotateX(-1.25 * held);
  }
  blendNeutral(smooth(seconds / 0.3) * smooth((LIFT.duration - seconds) / 0.3));
}

// Clips: [source clip, seconds, samples per second]. Slow authored moves need fewer samples.
const definitions = {
  idle: ['Idle_Neutral', 1.666667, 24], walk: ['Walk', 1.333333, 24], run: ['Run', 0.791667, 24], work: [null, 3, 24],
  kick: [null, 1.25, 24], wave: ['Wave', 1.666667, 24], point: ['Interact', 1.25, 24], lift: [null, LIFT.duration, 12],
};
const clips = [];
const metrics = {};
const strides = {};
for (const [name, [original, duration, rate]] of Object.entries(definitions)) {
  const frames = Math.ceil(duration * rate);
  let stance = {};
  const times = [], positions = bones.map(() => []), quaternions = bones.map(() => []), corrections = [];
  let minFloor = Infinity, maxFloor = -Infinity;
  for (let frame = 0; frame <= frames; frame++) {
    const progress = frame / frames;
    motion.position.set(0, 0, 0);
    // Authoring IK works in source metres, without the normalization transform.
    wrapper.scale.setScalar(1); wrapper.position.set(0, 0, 0);
    const envelope = smooth(progress / 0.16) * smooth((1 - progress) / 0.16);
    if (name === 'work') { mixer.stopAllAction(); work(progress, envelope); }
    else if (name === 'kick') kick(progress);
    else if (name === 'lift') { mixer.stopAllAction(); lift(progress * duration); }
    else {
      sampleSource(original, progress, neutral);
      if (name === 'wave' || name === 'point') {
        blendNeutral(envelope);
        // The source gestures assume a staggered default stance. Re-solve their legs
        // for our neutral foot anchors so ankle cuffs cannot pull the shoes up.
        plantLegs();
      }
    }
    scene.updateMatrixWorld(true);
    if (name === 'walk' || name === 'run') {
      // ground covered by one cycle: the speed of the lower foot while it pushes backwards, kept for the whole cycle
      const [left, right] = [worldPosition('FootL'), worldPosition('FootR')];
      const low = left.y < right.y ? left : right;
      const pushed = stance.z - low.z;
      if (stance.low === (left.y < right.y) && pushed > 0) strides[name] = { sum: (strides[name]?.sum ?? 0) + pushed, samples: (strides[name]?.samples ?? 0) + 1 };
      stance = { low: left.y < right.y, z: low.z };
    }
    const feet = new T.Box3();
    scene.traverse((node) => { if (node.isSkinnedMesh && node.name.startsWith('Casual_Feet')) feet.expandByObject(node, true); });
    // a run has both feet in the air for a moment: lift him out of the floor, never pull him down
    const correction = name === 'run' ? Math.max(0, neutralBounds.min.y - feet.min.y) : neutralBounds.min.y - feet.min.y;
    minFloor = Math.min(minFloor, feet.min.y + correction);
    maxFloor = Math.max(maxFloor, feet.min.y + correction);
    times.push(progress * duration);
    corrections.push(0, correction, 0);
    bones.forEach((bone, i) => {
      positions[i].push(...bone.position.toArray());
      quaternions[i].push(...bone.quaternion.toArray());
    });
  }
  const tracks = [new T.VectorKeyframeTrack('HumanMotion.position', times, corrections)];
  bones.forEach((bone, i) => {
    tracks.push(new T.VectorKeyframeTrack(`${bone.name}.position`, times, positions[i]));
    tracks.push(new T.QuaternionKeyframeTrack(`${bone.name}.quaternion`, times, quaternions[i]));
  });
  const clip = new T.AnimationClip(name, duration, tracks).optimize();
  // A track that never leaves the rest pose is dropped: the mixer puts an unanimated
  // bone back to the rest pose of the file, which is this same neutral pose.
  clip.tracks = clip.tracks.filter((track) => {
    const [boneName, property] = track.name.split('.');
    const rest = boneName === 'HumanMotion' ? [0, 0, 0] : neutral[bones.findIndex((bone) => bone.name === boneName)][property].toArray();
    return track.values.some((value, index) => Math.abs(value - rest[index % rest.length]) > 1e-5);
  });
  if (!clip.validate()) throw new Error(`Invalid clip: ${name}`);
  clips.push(clip);
  metrics[name] = { duration, frames: frames + 1, tracks: clip.tracks.length, floorError: (maxFloor - minFloor) * scale };
}
mixer.stopAllAction();
apply(neutral);
wrapper.scale.setScalar(scale);
wrapper.position.set(0, -neutralBounds.min.y * scale, -centerZ * scale);
motion.position.set(0, 0, 0);
wrapper.updateMatrixWorld(true);
wrapper.userData = { author: 'Quaternius; portfolio clothing/material and animation derivative', license: 'CC0-1.0', height: 2, forward: '+Z' };
if (process.env.GRIP_PREVIEW) {
  // only to look at the grip in a viewer: a bar in the hand, never in the published file
  const bar = new T.Mesh(new T.CylinderGeometry(0.03, 0.03, 0.4).rotateZ(Math.PI / 2), new T.MeshStandardMaterial({ color: '#35c' }));
  bar.position.copy(GRIP); bar.scale.divide(wristR.getWorldScale(new T.Vector3()));
  wristR.add(bar);
}
let vertices = 0, triangles = 0, primitives = 0;
const skinnedMeshes = [];
scene.traverse((node) => { if (node.isSkinnedMesh) { skinnedMeshes.push(node); primitives++; vertices += node.geometry.attributes.position.count; triangles += (node.geometry.index?.count ?? node.geometry.attributes.position.count) / 3; } });
// glTF skinning is in joint world space. Mesh-node local/parent transforms are ignored
// by the spec, so preserve the existing identity bind matrices and put meshes at
// scene roots. Normalization and floor corrections continue to act on the joints.
const exportedScene = new T.Scene();
exportedScene.add(wrapper);
for (const mesh of skinnedMeshes) {
  exportedScene.add(mesh);
  mesh.position.set(0, 0, 0); mesh.quaternion.identity(); mesh.scale.setScalar(1);
}
exportedScene.updateMatrixWorld(true);
const result = await new GLTFExporter().parseAsync(exportedScene, { binary: true, animations: clips, onlyVisible: true });
await fs.mkdir(output, { recursive: true });
await fs.writeFile(path.join(output, 'portfolio-human.glb'), Buffer.from(result));
const report = {
  bytes: result.byteLength, vertices, triangles, primitives, bones: bones.length, skinJoints: trousers.skeleton.bones.length,
  normalizedHeight: new T.Box3().setFromObject(exportedScene, true).getSize(new T.Vector3()).y, normalizationScale: scale, clips: metrics,
  // for components/flythrough/fly-actor.tsx
  strides: Object.fromEntries(Object.entries(strides).map(([name, { sum, samples }]) => [name, Math.round((sum / samples) * (metrics[name].frames - 1) * scale * 100) / 100])),
  lift: { ...LIFT, rest: LIFT_REST.toArray(), gripInWristBone: GRIP.toArray() },
};
report.sources = {
  hoodie: createHash('sha256').update(await fs.readFile(hoodiePath)).digest('hex'),
  casual: createHash('sha256').update(await fs.readFile(casualPath)).digest('hex'),
};

// Verify the actual exported file, including interpolation between the baked frames.
const exported = await load(path.join(output, 'portfolio-human.glb'));
const verifyMixer = new T.AnimationMixer(exported.scene);
const verifyActions = new Map();
function setupVerification() {
  for (const clip of exported.animations) {
    assert(clip.validate());
    const animation = verifyMixer.clipAction(clip).setLoop(T.LoopOnce, 1).play();
    animation.clampWhenFinished = true; animation.paused = true;
    animation.setEffectiveWeight(0); verifyActions.set(clip.name, animation);
  }
}
function sampleExport(name, progress) {
  for (const [key, animation] of verifyActions) {
    animation.enabled = true;
    animation.setEffectiveWeight(key === name ? 1 : 0);
    animation.time = progress * animation.getClip().duration;
  }
  verifyMixer.update(0); exported.scene.updateMatrixWorld(true);
}
function fingerprint() {
  const pose = [];
  exported.scene.traverse((bone) => { if (bone.isBone) pose.push(...bone.position.toArray(), ...bone.quaternion.toArray()); });
  return pose;
}
setupVerification();
const verification = { sampleCountPerClip: 301, actions: {} };
for (const name of verifyActions.keys()) {
  sampleExport(name, 0);
  const anchor = exported.scene.getObjectByName('FootL').getWorldPosition(new T.Vector3());
  let floorMin = Infinity, floorMax = -Infinity, supportDrift = 0;
  for (let sample = 0; sample <= 300; sample++) {
    sampleExport(name, sample / 300);
    const feetBounds = new T.Box3();
    exported.scene.traverse((mesh) => { if (mesh.isSkinnedMesh && mesh.name.startsWith('Casual_Feet')) feetBounds.expandByObject(mesh, true); });
    floorMin = Math.min(floorMin, feetBounds.min.y); floorMax = Math.max(floorMax, feetBounds.min.y);
    const foot = exported.scene.getObjectByName('FootL').getWorldPosition(new T.Vector3());
    supportDrift = Math.max(supportDrift, Math.hypot(foot.x - anchor.x, foot.z - anchor.z));
  }
  // 24 samples a second (the source's own rate) leave under a centimetre on a figure 2 units tall
  assert(floorMin > -0.01 && (floorMax < 0.01 || name === 'run'), `${name}: ground contact lost (${floorMin} to ${floorMax})`);
  if (name !== 'walk' && name !== 'run') assert(supportDrift < 1e-6, `${name}: planted foot slides`);
  sampleExport(name, 0.367); const expected = fingerprint();
  for (const other of verifyActions.keys()) {
    sampleExport(other, 0.89); sampleExport(name, 0.367);
    assert.deepEqual(fingerprint(), expected, `${other}→${name}: pose depends on history`);
  }
  sampleExport(name, 0.9); sampleExport(name, 0.367);
  assert.deepEqual(fingerprint(), expected, `${name}: reverse scrub differs`);
  verification.actions[name] = { floorMin, floorMax, supportFootXZDrift: supportDrift };
}
sampleExport('wave', 0.5); const replayPose = fingerprint();
verifyMixer.stopAllAction(); verifyMixer.uncacheRoot(exported.scene); verifyActions.clear();
setupVerification(); sampleExport('wave', 0.5);
// bones without a track come back from the saved rest pose: equal within float rounding
assert(fingerprint().every((value, index) => Math.abs(value - replayPose[index]) < 1e-6), 'Strict Mode lifecycle replay differs');
verification.historyIndependent = true; verification.reverseScrub = true; verification.strictModeReplay = true;
console.log(JSON.stringify({ ...report, verification }, null, 2));
