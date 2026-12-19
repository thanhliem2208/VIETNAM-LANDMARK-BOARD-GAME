import {
  BoxGeometry,
  CanvasTexture,
  ConeGeometry,
  CylinderGeometry,
  Group,
  IcosahedronGeometry,
  LatheGeometry,
  Mesh,
  MeshPhysicalMaterial,
  MeshStandardMaterial,
  OctahedronGeometry,
  RingGeometry,
  SphereGeometry,
  SRGBColorSpace,
  TorusGeometry,
  TubeGeometry,
  Vector2,
  Vector3,
  CatmullRomCurve3,
} from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import type { Avatar, DiceSkin, Pet } from './equipment.ts';

const unitBox = new BoxGeometry(1, 1, 1);
const roundedDie = new RoundedBoxGeometry(1, 1, 1, 4, 0.145);
const roundBlock = new RoundedBoxGeometry(1, 1, 1, 3, 0.22);
const sphere = new SphereGeometry(1, 22, 18);
const sphereLow = new SphereGeometry(1, 14, 12);
const cylinder = new CylinderGeometry(1, 1, 1, 24);
const cone = new ConeGeometry(1, 1, 20);
const gem = new OctahedronGeometry(1, 0);
const icosa = new IcosahedronGeometry(1, 1);
const torus = new TorusGeometry(1, 0.16, 14, 32);
const thinTorus = new TorusGeometry(1, 0.085, 12, 36);
const smileGeo = new TorusGeometry(1, 0.26, 8, 16, Math.PI);
const flatRing = new RingGeometry(0.76, 1, 36);

const nonLaGeo = new LatheGeometry([
  new Vector2(0.0, 0.23),
  new Vector2(0.27, 0.04),
  new Vector2(0.335, -0.012),
  new Vector2(0.35, 0.0),
  new Vector2(0.30, 0.045),
  new Vector2(0.20, 0.125),
  new Vector2(0.09, 0.205),
  new Vector2(0.0, 0.26),
], 28);

const robeGeo = new LatheGeometry([
  new Vector2(0.0, 0.0),
  new Vector2(0.24, 0.0),
  new Vector2(0.215, 0.08),
  new Vector2(0.165, 0.21),
  new Vector2(0.125, 0.34),
  new Vector2(0.095, 0.40),
  new Vector2(0.0, 0.40),
], 24);

const aoDaiSkirtGeo = new LatheGeometry([
  new Vector2(0.0, 0.0),
  new Vector2(0.19, 0.0),
  new Vector2(0.175, 0.10),
  new Vector2(0.135, 0.22),
  new Vector2(0.105, 0.31),
  new Vector2(0.0, 0.31),
], 24);

const wizardHatGeo = new LatheGeometry([
  new Vector2(0.0, 0.03),
  new Vector2(0.17, 0.025),
  new Vector2(0.30, -0.018),
  new Vector2(0.32, 0.0),
  new Vector2(0.195, 0.05),
  new Vector2(0.145, 0.14),
  new Vector2(0.08, 0.26),
  new Vector2(0.03, 0.36),
  new Vector2(0.0, 0.40),
], 28);

const capeGeo = new LatheGeometry([
  new Vector2(0.21, 0.0),
  new Vector2(0.18, 0.13),
  new Vector2(0.14, 0.28),
  new Vector2(0.115, 0.40),
  new Vector2(0.132, 0.40),
  new Vector2(0.16, 0.28),
  new Vector2(0.20, 0.13),
  new Vector2(0.23, 0.0),
  new Vector2(0.21, 0.0),
], 16, Math.PI * 0.58, Math.PI * 0.84);

const earShellGeo = new ConeGeometry(1, 1, 16);

const whiskerCurveL = new CatmullRomCurve3([
  new Vector3(-0.07, 0.585, 0.22),
  new Vector3(-0.16, 0.59, 0.215),
  new Vector3(-0.24, 0.63, 0.155),
  new Vector3(-0.26, 0.69, 0.095),
]);
const whiskerGeoL = new TubeGeometry(whiskerCurveL, 14, 0.0085, 6, false);

const whiskerCurveR = new CatmullRomCurve3([
  new Vector3(0.07, 0.585, 0.22),
  new Vector3(0.16, 0.59, 0.215),
  new Vector3(0.24, 0.63, 0.155),
  new Vector3(0.26, 0.69, 0.095),
]);
const whiskerGeoR = new TubeGeometry(whiskerCurveR, 14, 0.0085, 6, false);

const foxTailCurve = new CatmullRomCurve3([
  new Vector3(0.0, 0.27, -0.13),
  new Vector3(0.07, 0.29, -0.25),
  new Vector3(0.18, 0.40, -0.30),
  new Vector3(0.22, 0.55, -0.25),
]);
const foxTailGeo = new TubeGeometry(foxTailCurve, 16, 0.078, 12, false);

const dragonTailCurve = new CatmullRomCurve3([
  new Vector3(0.0, 0.25, -0.15),
  new Vector3(0.11, 0.23, -0.26),
  new Vector3(0.24, 0.30, -0.23),
  new Vector3(0.29, 0.42, -0.12),
]);
const dragonTailGeo = new TubeGeometry(dragonTailCurve, 16, 0.045, 10, false);

const hoseCurveL = new CatmullRomCurve3([
  new Vector3(-0.10, 0.58, -0.15),
  new Vector3(-0.18, 0.67, -0.10),
  new Vector3(-0.14, 0.72, 0.0),
]);
const hoseGeoL = new TubeGeometry(hoseCurveL, 12, 0.017, 8, false);

const hoseCurveR = new CatmullRomCurve3([
  new Vector3(0.10, 0.58, -0.15),
  new Vector3(0.18, 0.67, -0.10),
  new Vector3(0.14, 0.72, 0.0),
]);
const hoseGeoR = new TubeGeometry(hoseCurveR, 12, 0.017, 8, false);

const rankTrim = [
  '#a9b5a6',
  '#8fc4d9',
  '#6ed4a8',
  '#7cb8ff',
  '#b694ff',
  '#d59cff',
  '#ff9cd6',
  '#ffd066',
  '#ffe88a',
] as const;

type MatPreset = 'matte' | 'skin' | 'satin' | 'gloss' | 'metal' | 'glass' | 'glow';

function makeMat(color: string, preset: MatPreset = 'satin', emissive?: string, emissiveIntensity = 0.8) {
  if (preset === 'gloss' || preset === 'glass') {
    return new MeshPhysicalMaterial({
      color,
      roughness: preset === 'glass' ? 0.08 : 0.16,
      metalness: preset === 'glass' ? 0.15 : 0.08,
      clearcoat: 1,
      clearcoatRoughness: preset === 'glass' ? 0.05 : 0.1,
      transparent: preset === 'glass',
      opacity: preset === 'glass' ? 0.48 : 1,
      emissive: emissive ?? '#000000',
      emissiveIntensity: emissive ? emissiveIntensity : 0,
    });
  }
  if (preset === 'metal') {
    return new MeshStandardMaterial({
      color,
      roughness: 0.24,
      metalness: 0.84,
      emissive: emissive ?? '#000000',
      emissiveIntensity: emissive ? emissiveIntensity : 0,
    });
  }
  if (preset === 'glow') {
    return new MeshStandardMaterial({
      color,
      roughness: 0.22,
      metalness: 0.1,
      emissive: emissive ?? color,
      emissiveIntensity,
    });
  }
  return new MeshStandardMaterial({
    color,
    roughness: preset === 'matte' ? 0.8 : preset === 'skin' ? 0.56 : 0.38,
    metalness: 0.04,
    emissive: emissive ?? '#000000',
    emissiveIntensity: emissive ? emissiveIntensity : 0,
  });
}

function addMesh(
  parent: Group,
  geometry: BoxGeometry | CylinderGeometry | SphereGeometry | ConeGeometry | OctahedronGeometry | IcosahedronGeometry | TorusGeometry | LatheGeometry | TubeGeometry | RingGeometry | RoundedBoxGeometry,
  color: string,
  x: number,
  y: number,
  z: number,
  sx: number,
  sy: number,
  sz: number,
  preset: MatPreset = 'satin',
  emissive?: string,
  emissiveIntensity?: number,
) {
  const mesh = new Mesh(geometry, makeMat(color, preset, emissive, emissiveIntensity));
  mesh.position.set(x, y, z);
  mesh.scale.set(sx, sy, sz);
  mesh.castShadow = preset !== 'glass' && preset !== 'glow';
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

function addCuteEyes(parent: Group, y: number, z: number, spread = 0.072, size = 0.032, eyeColor = '#1c2330', cheekColor = '#f48f8f', noseColor?: string, smile = false, noseYOffset = -0.022, noseZOffset = 0.018) {
  for (const side of [-1, 1]) {
    const eye = addMesh(parent, sphereLow, eyeColor, side * spread, y, z, size, size * 1.15, size * 0.56, 'gloss');
    eye.rotation.y = side * 0.14;
    addMesh(parent, sphereLow, '#ffffff', side * spread - size * 0.26, y + size * 0.34, z + size * 0.56, size * 0.32, size * 0.32, size * 0.2, 'glow', '#ffffff', 0.95);
    addMesh(parent, sphereLow, '#fff6df', side * spread + size * 0.25, y - size * 0.22, z + size * 0.54, size * 0.16, size * 0.16, size * 0.12, 'glow', '#fff6df', 0.75);
    if (cheekColor) {
      addMesh(parent, sphereLow, cheekColor, side * (spread + 0.034), y - 0.036, z - 0.011, 0.026, 0.015, 0.012, 'matte');
    }
  }
  if (noseColor) {
    addMesh(parent, sphereLow, noseColor, 0, y + noseYOffset, z + noseZOffset, 0.021, 0.015, 0.017, 'gloss');
  }
  if (smile) {
    const mouth = addMesh(parent, smileGeo, '#7c3f3d', 0, y - 0.032, z + 0.009, 0.02, 0.014, 0.012, 'matte');
    mouth.rotation.z = Math.PI;
  }
}

function addArms(parent: Group, color: string, handColor: string, y: number, spread: number, angleL: number, angleR: number, preset: MatPreset = 'satin', handPreset: MatPreset = 'skin') {
  for (const [side, angle] of [[-1, angleL], [1, angleR]] as const) {
    const arm = new Group();
    arm.position.set(side * spread, y, 0.0);
    arm.rotation.z = side * angle;
    addMesh(arm, sphereLow, color, 0, 0, 0, 0.052, 0.052, 0.052, preset);
    addMesh(arm, cylinder, color, 0, -0.075, 0.015, 0.044, 0.125, 0.044, preset).rotation.x = -0.22;
    addMesh(arm, sphereLow, handColor, 0, -0.14, 0.038, 0.042, 0.04, 0.042, handPreset);
    parent.add(arm);
  }
}

function addLegs(parent: Group, legColor: string, bootColor: string, spread = 0.072, height = 0.12, preset: MatPreset = 'matte') {
  for (const side of [-1, 1]) {
    addMesh(parent, cylinder, legColor, side * spread, 0.165 + height * 0.5, 0.0, 0.052, height, 0.052, preset);
    addMesh(parent, roundBlock, bootColor, side * spread, 0.185, 0.032, 0.105, 0.08, 0.145, 'satin');
    addMesh(parent, cylinder, '#f2e8d5', side * spread, 0.152, 0.032, 0.048, 0.016, 0.068, 'matte');
  }
}

function addHaloRing(parent: Group, color: string, y: number, z: number, radius: number, glow = false) {
  const ring = addMesh(parent, thinTorus, color, 0, y, z, radius, radius, radius * 0.9, glow ? 'glow' : 'metal', glow ? color : undefined, glow ? 1.1 : 0);
  ring.rotation.x = 0.18;
  return ring;
}

function addLock(
  parent: Group,
  color: string,
  x: number,
  y: number,
  z: number,
  rx: number,
  ry: number,
  rz: number,
  w: number,
  h: number,
  preset: MatPreset = 'satin',
  emissive?: string,
  emissiveIntensity?: number,
) {
  const lock = addMesh(parent, cone, color, x, y, z, w, h, w * 0.78, preset, emissive, emissiveIntensity);
  lock.rotation.set(rx, ry, rz);
  return lock;
}

function addGokuHair(parent: Group, color: string, y: number, powered = false, preset: MatPreset = 'matte', emissive?: string, emissiveIntensity?: number) {
  const s = powered ? 1.15 : 1;
  addMesh(parent, sphere, color, 0, y, -0.02, 0.172, 0.125, 0.156, preset, emissive, emissiveIntensity);
  addLock(parent, color, -0.17, y + 0.08 * s, -0.01, -0.08, 0, 1.05, 0.068, 0.24 * s, preset, emissive, emissiveIntensity);
  addLock(parent, color, -0.16, y + 0.01, -0.02, -0.05, 0, 1.42, 0.064, 0.22 * s, preset, emissive, emissiveIntensity);
  addLock(parent, color, -0.13, y - 0.05, -0.03, 0.0, 0, 1.72, 0.054, 0.16 * s, preset, emissive, emissiveIntensity);
  addLock(parent, color, 0.15, y + 0.1 * s, -0.01, -0.06, 0, -0.82, 0.068, 0.25 * s, preset, emissive, emissiveIntensity);
  addLock(parent, color, 0.19, y + 0.03, -0.01, -0.04, 0, -1.24, 0.072, 0.26 * s, preset, emissive, emissiveIntensity);
  addLock(parent, color, 0.17, y - 0.03, -0.02, 0.0, 0, -1.55, 0.06, 0.2 * s, preset, emissive, emissiveIntensity);
  addLock(parent, color, 0.13, y - 0.08, -0.03, 0.04, 0, -1.85, 0.048, 0.14 * s, preset, emissive, emissiveIntensity);
  addLock(parent, color, -0.04, y + 0.12 * s, -0.03, -0.25, 0, 0.22, 0.068, 0.22 * s, preset, emissive, emissiveIntensity);
  addLock(parent, color, 0.04, y + 0.11 * s, -0.06, -0.5, 0, -0.18, 0.064, 0.21 * s, preset, emissive, emissiveIntensity);
  addLock(parent, color, -0.055, y - 0.01, 0.142, 0.42, 0, Math.PI + 0.18, 0.036, 0.11, preset, emissive, emissiveIntensity);
  addLock(parent, color, 0.048, y - 0.01, 0.142, 0.42, 0, Math.PI - 0.16, 0.034, 0.1, preset, emissive, emissiveIntensity);
}

function addVegetaHair(parent: Group, color: string, y: number, preset: MatPreset = 'matte', emissive?: string, emissiveIntensity?: number) {
  addMesh(parent, sphere, color, 0, y + 0.01, -0.025, 0.172, 0.132, 0.155, preset, emissive, emissiveIntensity);
  addLock(parent, color, 0, y - 0.005, 0.135, 0.35, 0, Math.PI, 0.045, 0.095, preset, emissive, emissiveIntensity);
  for (let i = -3; i <= 3; i++) {
    const x = i * 0.048;
    const h = 0.29 - Math.abs(i) * 0.028;
    addLock(parent, color, x, y + 0.14 - Math.abs(i) * 0.015, -0.045 - Math.abs(i) * 0.012, -0.26, 0, -i * 0.16, 0.058, h, preset, emissive, emissiveIntensity);
  }
  addLock(parent, color, -0.14, y + 0.09, -0.04, -0.18, 0, 0.62, 0.052, 0.19, preset, emissive, emissiveIntensity);
  addLock(parent, color, 0.14, y + 0.09, -0.04, -0.18, 0, -0.62, 0.052, 0.19, preset, emissive, emissiveIntensity);
}

function addTrunksHair(parent: Group, color: string, y: number, preset: MatPreset = 'glow', emissive?: string, emissiveIntensity?: number) {
  addMesh(parent, sphere, color, 0, y, -0.02, 0.175, 0.128, 0.158, preset, emissive, emissiveIntensity);
  addLock(parent, color, -0.075, y - 0.018, 0.142, 0.36, 0, Math.PI + 0.24, 0.042, 0.14, preset, emissive, emissiveIntensity);
  addLock(parent, color, 0.075, y - 0.018, 0.142, 0.36, 0, Math.PI - 0.24, 0.042, 0.14, preset, emissive, emissiveIntensity);
  addLock(parent, color, -0.135, y - 0.03, 0.085, 0.16, 0, Math.PI + 0.55, 0.034, 0.11, preset, emissive, emissiveIntensity);
  addLock(parent, color, 0.135, y - 0.03, 0.085, 0.16, 0, Math.PI - 0.55, 0.034, 0.11, preset, emissive, emissiveIntensity);
  for (let i = -3; i <= 3; i++) {
    addLock(parent, color, i * 0.05, y + 0.13 - Math.abs(i) * 0.012, -0.03 - Math.abs(i) * 0.012, -0.34, 0, -i * 0.22, 0.054, 0.23 - Math.abs(i) * 0.018, preset, emissive, emissiveIntensity);
  }
}

function addGohanHair(parent: Group, color: string, y: number, ssj2 = false, preset: MatPreset = 'matte', emissive?: string, emissiveIntensity?: number) {
  addMesh(parent, sphere, color, 0, y, -0.02, 0.172, 0.128, 0.156, preset, emissive, emissiveIntensity);
  const count = ssj2 ? 5 : 4;
  for (let i = -count; i <= count; i++) {
    const t = i / count;
    addLock(parent, color, t * 0.15, y + 0.11 - Math.abs(t) * 0.04, -0.03 - Math.abs(t) * 0.03, ssj2 ? -0.22 : -0.38, 0, -t * 0.68, 0.054, ssj2 ? 0.26 : 0.2, preset, emissive, emissiveIntensity);
  }
  addLock(parent, color, 0.01, y - 0.02, 0.152, 0.34, 0, Math.PI + (ssj2 ? 0.04 : 0.16), 0.036, ssj2 ? 0.15 : 0.1, preset, emissive, emissiveIntensity);
  if (!ssj2) {
    addLock(parent, color, -0.06, y - 0.01, 0.142, 0.36, 0, Math.PI + 0.25, 0.032, 0.095, preset, emissive, emissiveIntensity);
  }
}

function addBrolyHair(parent: Group, color: string, y: number, preset: MatPreset = 'glow', emissive?: string, emissiveIntensity?: number) {
  addMesh(parent, sphere, color, 0, y + 0.01, -0.025, 0.184, 0.138, 0.168, preset, emissive, emissiveIntensity);
  for (let i = -4; i <= 4; i++) {
    const t = i / 4;
    addLock(parent, color, t * 0.19, y + 0.12 - Math.abs(t) * 0.05, -0.02 - Math.abs(t) * 0.04, -0.18, 0, -t * 0.95, 0.064, 0.27 - Math.abs(t) * 0.04, preset, emissive, emissiveIntensity);
  }
  for (const side of [-1, 1]) {
    addLock(parent, color, side * 0.11, y - 0.01, 0.135, 0.32, 0, Math.PI - side * 0.38, 0.04, 0.12, preset, emissive, emissiveIntensity);
    addLock(parent, color, side * 0.16, y - 0.06, -0.08, -0.4, 0, -side * 1.15, 0.058, 0.22, preset, emissive, emissiveIntensity);
  }
}

function addNarutoHair(parent: Group, color: string, y: number, preset: MatPreset = 'satin', emissive?: string, emissiveIntensity?: number) {
  addMesh(parent, sphere, color, 0, y + 0.005, -0.02, 0.172, 0.12, 0.156, preset, emissive, emissiveIntensity);
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * Math.PI * 2;
    addLock(parent, color, Math.sin(a) * 0.13, y + 0.085, Math.cos(a) * 0.1 - 0.02, Math.cos(a) * 0.42, 0, -Math.sin(a) * 0.85, 0.052, 0.155, preset, emissive, emissiveIntensity);
  }
  addLock(parent, color, 0, y + 0.13, -0.01, 0.05, 0, 0, 0.058, 0.15, preset, emissive, emissiveIntensity);
  addLock(parent, color, -0.14, y - 0.05, 0.05, 0.1, 0, Math.PI + 0.45, 0.036, 0.1, preset, emissive, emissiveIntensity);
  addLock(parent, color, 0.14, y - 0.05, 0.05, 0.1, 0, Math.PI - 0.45, 0.036, 0.1, preset, emissive, emissiveIntensity);
}

function addSasukeHair(parent: Group, color: string, y: number) {
  addMesh(parent, sphere, color, 0, y + 0.005, -0.02, 0.172, 0.125, 0.156, 'matte');
  for (const side of [-1, 1]) {
    addLock(parent, color, side * 0.115, y - 0.06, 0.115, 0.18, 0, Math.PI + side * 0.12, 0.04, 0.19, 'matte');
    addLock(parent, color, side * 0.155, y + 0.03, -0.08, -0.58, 0, -side * 0.95, 0.058, 0.21, 'matte');
  }
  for (let i = -2; i <= 2; i++) {
    addLock(parent, color, i * 0.055, y + 0.06, -0.14, -1.05, 0, -i * 0.3, 0.058, 0.23, 'matte');
  }
  addLock(parent, color, 0, y + 0.12, -0.07, -0.72, 0, 0, 0.062, 0.2, 'matte');
}

function addSakuraHair(parent: Group, color: string, y: number) {
  addMesh(parent, sphere, color, 0, y + 0.005, -0.02, 0.174, 0.132, 0.16, 'satin');
  for (const side of [-1, 1]) {
    addMesh(parent, sphereLow, color, side * 0.128, y - 0.07, 0.055, 0.056, 0.105, 0.068, 'satin').rotation.z = side * 0.14;
  }
  addLock(parent, color, -0.05, y - 0.01, 0.142, 0.34, 0, Math.PI + 0.22, 0.038, 0.1, 'satin');
  addLock(parent, color, 0.05, y - 0.01, 0.142, 0.34, 0, Math.PI - 0.22, 0.038, 0.1, 'satin');
}

function addZoroHair(parent: Group, color: string, y: number) {
  addMesh(parent, sphere, color, 0, y + 0.005, -0.02, 0.17, 0.12, 0.155, 'satin');
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    addLock(parent, color, Math.sin(a) * 0.1, y + 0.085, Math.cos(a) * 0.085 - 0.02, Math.cos(a) * 0.28 - 0.2, 0, -Math.sin(a) * 0.55, 0.048, 0.11, 'satin');
  }
}

function addGotenksHair(parent: Group, color: string, y: number, preset: MatPreset = 'glow', emissive?: string, emissiveIntensity?: number) {
  addMesh(parent, sphere, color, 0, y + 0.005, -0.02, 0.174, 0.128, 0.16, preset, emissive, emissiveIntensity);
  addLock(parent, color, -0.05, y - 0.01, 0.145, 0.32, 0, Math.PI + 0.12, 0.036, 0.11, preset, emissive, emissiveIntensity);
  for (const side of [-1, 1]) {
    addLock(parent, color, side * 0.095, y - 0.03, 0.125, 0.24, 0, Math.PI - side * 0.24, 0.038, 0.12, preset, emissive, emissiveIntensity);
  }
  for (let i = -2; i <= 2; i++) {
    addLock(parent, color, i * 0.052, y + 0.08, -0.1, -0.68, 0, -i * 0.24, 0.068, 0.24, preset, emissive, emissiveIntensity);
    addLock(parent, color, i * 0.048, y - 0.14, -0.17, -0.18 + Math.PI, 0, i * 0.14, 0.065, 0.48 - Math.abs(i) * 0.05, preset, emissive, emissiveIntensity);
  }
}

function addSonicQuills(parent: Group, color: string, y: number) {
  addLock(parent, color, 0, y + 0.04, -0.17, -1.35, 0, 0, 0.082, 0.29, 'satin');
  addLock(parent, color, -0.09, y - 0.02, -0.16, -1.52, 0, 0.32, 0.072, 0.26, 'satin');
  addLock(parent, color, 0.09, y - 0.02, -0.16, -1.52, 0, -0.32, 0.072, 0.26, 'satin');
  addLock(parent, color, 0, y - 0.09, -0.16, -1.72, 0, 0, 0.064, 0.22, 'satin');
}

function addAnimeKatana(parent: Group, x: number, y: number, z: number, tiltZ: number, bladeColor = '#e2eef5', hiltColor = '#28303b') {
  const s = new Group();
  s.position.set(x, y, z);
  s.rotation.z = tiltZ;
  addMesh(s, cylinder, hiltColor, 0, -0.04, 0, 0.02, 0.18, 0.02, 'matte');
  addMesh(s, unitBox, '#f0c864', 0, 0.05, 0, 0.085, 0.022, 0.04, 'metal');
  addMesh(s, unitBox, bladeColor, 0, 0.3, 0, 0.022, 0.5, 0.012, 'metal');
  parent.add(s);
}

export function avatarModel(item: Avatar, playerColor = item.color) {
  const model = new Group();
  const form = item.form;
  const trim = rankTrim[item.rank] ?? rankTrim[0];
  const dark = '#242c38';
  const cream = '#fff1d4';
  const skin = '#f2c49e';

  addMesh(model, cylinder, '#1d2630', 0, 0.035, 0, 0.37, 0.07, 0.37, 'metal');
  addMesh(model, cylinder, '#2a3540', 0, 0.085, 0, 0.335, 0.05, 0.335, 'satin');
  addMesh(model, cylinder, playerColor, 0, 0.118, 0, 0.305, 0.036, 0.305, 'gloss');
  const rim = addMesh(model, thinTorus, trim, 0, 0.128, 0, 0.312, 0.312, 0.28, item.rank >= 4 ? 'glow' : 'metal', item.rank >= 4 ? trim : undefined, item.rank >= 7 ? 0.65 : item.rank >= 4 ? 0.42 : 0);
  rim.rotation.x = Math.PI / 2;
  if (item.rank >= 4) {
    const underGlow = addMesh(model, flatRing, trim, 0, 0.072, 0, 0.385, 0.385, 1, 'glow', trim, item.rank >= 7 ? 0.78 : 0.45);
    underGlow.rotation.x = -Math.PI / 2;
  }

  if (form === 'scout') {
    addLegs(model, '#3b4f44', '#6d4429', 0.074, 0.13);
    addMesh(model, cylinder, '#4f9f7b', 0, 0.39, 0, 0.155, 0.28, 0.135, 'matte');
    addMesh(model, cylinder, '#5bb68e', 0, 0.48, 0, 0.145, 0.12, 0.128, 'matte');
    addMesh(model, cylinder, '#6a4126', 0, 0.33, 0, 0.158, 0.042, 0.138, 'satin');
    addMesh(model, unitBox, '#e2b85f', 0, 0.33, 0.14, 0.06, 0.05, 0.025, 'metal');
    const strap = addMesh(model, unitBox, '#73482b', 0, 0.42, 0.132, 0.036, 0.27, 0.02, 'satin');
    strap.rotation.z = 0.62;
    addMesh(model, roundBlock, '#b57b42', 0.13, 0.32, 0.04, 0.095, 0.105, 0.08, 'satin');
    addMesh(model, roundBlock, '#8e572b', 0, 0.43, -0.175, 0.23, 0.24, 0.13, 'matte');
    addMesh(model, cylinder, '#d7b47c', 0, 0.56, -0.175, 0.048, 0.22, 0.048, 'matte').rotation.z = Math.PI / 2;
    addMesh(model, thinTorus, '#e05b46', 0, 0.535, 0.01, 0.115, 0.115, 0.12, 'matte').rotation.x = Math.PI / 2 + 0.15;
    addMesh(model, unitBox, '#e05b46', -0.09, 0.49, -0.09, 0.045, 0.12, 0.025, 'matte').rotation.set(0.3, 0, -0.35);

    addArms(model, '#5bb68e', skin, 0.48, 0.175, 0.34, 0.72, 'matte', 'skin');
    addMesh(model, cylinder, '#7b4f2d', 0.245, 0.54, 0.05, 0.018, 0.62, 0.018, 'matte').rotation.z = -0.06;
    addMesh(model, cylinder, '#d6ad5c', 0.26, 0.74, 0.05, 0.048, 0.03, 0.048, 'metal');
    addMesh(model, sphereLow, '#ffe694', 0.26, 0.69, 0.05, 0.042, 0.052, 0.042, 'glow', '#ffcf61', 1.15);

    addMesh(model, sphere, skin, 0, 0.69, 0.015, 0.168, 0.158, 0.155, 'skin');
    addMesh(model, sphere, '#3d2a20', 0, 0.745, -0.02, 0.172, 0.13, 0.158, 'matte');
    addCuteEyes(model, 0.675, 0.166, 0.062, 0.026, '#1f232c', '#f3988c', undefined, true);
    const hat = addMesh(model, nonLaGeo, '#ebd08d', 0, 0.765, 0.005, 0.96, 0.9, 0.96, 'matte');
    hat.rotation.x = -0.14;
    const hatRim = addMesh(model, thinTorus, '#d95d46', 0, 0.765, 0.005, 0.325, 0.325, 0.2, 'matte');
    hatRim.rotation.x = Math.PI / 2 - 0.14;
    addMesh(model, sphereLow, '#d9a952', 0, 0.995, -0.027, 0.022, 0.022, 0.022, 'metal');
  } else if (form === 'guide') {
    addLegs(model, '#f8eed8', '#9e4338', 0.062, 0.09, 'satin');
    addMesh(model, aoDaiSkirtGeo, '#ed8973', 0, 0.20, 0, 0.96, 0.98, 0.88, 'satin');
    addMesh(model, unitBox, '#f4a28b', 0, 0.35, 0.125, 0.145, 0.29, 0.032, 'satin');
    addMesh(model, unitBox, '#ffe8b5', 0, 0.35, 0.142, 0.115, 0.032, 0.015, 'metal');
    addMesh(model, cylinder, '#ed8973', 0, 0.45, 0, 0.125, 0.22, 0.105, 'satin');
    addMesh(model, cylinder, '#fff2d8', 0, 0.548, 0, 0.095, 0.048, 0.085, 'satin');
    addArms(model, '#ed8973', skin, 0.49, 0.145, 0.28, 0.65, 'satin', 'skin');
    addMesh(model, cylinder, '#d8aa54', 0.24, 0.60, 0.04, 0.012, 0.52, 0.012, 'metal');
    addMesh(model, sphereLow, '#ffda78', 0.24, 0.87, 0.04, 0.026, 0.026, 0.026, 'metal');
    const pennant = addMesh(model, cone, '#f2c86b', 0.32, 0.79, 0.04, 0.072, 0.16, 0.025, 'satin');
    pennant.rotation.z = -Math.PI / 2;

    addMesh(model, sphere, skin, 0, 0.695, 0.015, 0.162, 0.158, 0.152, 'skin');
    addMesh(model, sphere, '#2c2224', 0, 0.74, -0.025, 0.172, 0.145, 0.16, 'gloss');
    addMesh(model, sphereLow, '#2c2224', 0, 0.65, -0.145, 0.10, 0.105, 0.085, 'gloss');
    addMesh(model, sphereLow, '#2c2224', -0.11, 0.71, 0.08, 0.06, 0.095, 0.055, 'gloss').rotation.z = 0.2;
    addMesh(model, sphereLow, '#2c2224', 0.11, 0.71, 0.08, 0.06, 0.095, 0.055, 'gloss').rotation.z = -0.2;
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2;
      addMesh(model, sphereLow, '#ff89a8', 0.155 + Math.cos(a) * 0.026, 0.79 + Math.sin(a) * 0.026, 0.04, 0.022, 0.016, 0.014, 'satin');
    }
    addMesh(model, sphereLow, '#ffd666', 0.155, 0.79, 0.048, 0.018, 0.018, 0.018, 'metal');
    addCuteEyes(model, 0.68, 0.163, 0.06, 0.026, '#221c2a', '#f78d96', undefined, true);
  } else if (form === 'fox') {
    for (const side of [-1, 1]) {
      addMesh(model, sphereLow, cream, side * 0.088, 0.185, 0.085, 0.062, 0.048, 0.082, 'matte');
      addMesh(model, sphereLow, '#2b2427', side * 0.088, 0.172, 0.145, 0.042, 0.032, 0.036, 'matte');
    }
    addMesh(model, sphere, '#ed9060', 0, 0.37, -0.02, 0.175, 0.195, 0.165, 'matte');
    addMesh(model, sphere, cream, 0, 0.39, 0.085, 0.115, 0.145, 0.10, 'matte');
    addArms(model, '#ed9060', '#3d2c28', 0.44, 0.158, 0.32, 0.48, 'matte', 'matte');
    addMesh(model, thinTorus, '#d6453a', 0, 0.525, 0.01, 0.14, 0.14, 0.16, 'satin').rotation.x = Math.PI / 2 + 0.1;
    addMesh(model, sphereLow, '#f6cc5e', 0, 0.48, 0.155, 0.038, 0.038, 0.038, 'metal');
    addMesh(model, foxTailGeo, '#ed9060', 0, 0, 0, 1, 1, 1, 'matte');
    addMesh(model, sphere, cream, 0.22, 0.56, -0.24, 0.095, 0.11, 0.09, 'matte');

    addMesh(model, sphere, '#ed9060', 0, 0.69, 0.015, 0.205, 0.175, 0.178, 'matte');
    for (const side of [-1, 1]) {
      addMesh(model, sphereLow, cream, side * 0.14, 0.635, 0.085, 0.085, 0.068, 0.068, 'matte');
      const ear = addMesh(model, earShellGeo, '#ed9060', side * 0.135, 0.875, 0.0, 0.072, 0.19, 0.055, 'matte');
      ear.rotation.z = -side * 0.24;
      const innerEar = addMesh(model, earShellGeo, cream, side * 0.133, 0.865, 0.025, 0.04, 0.115, 0.028, 'matte');
      innerEar.rotation.z = -side * 0.24;
      const tip = addMesh(model, cone, '#2e2426', side * 0.158, 0.945, -0.002, 0.036, 0.06, 0.032, 'matte');
      tip.rotation.z = -side * 0.24;
    }
    addMesh(model, sphere, cream, 0, 0.625, 0.145, 0.115, 0.072, 0.095, 'matte');
    addCuteEyes(model, 0.70, 0.184, 0.082, 0.03, '#20191e', '#f58c7e', '#1e191e', false, -0.056, 0.052);
  } else if (form === 'rabbit') {
    for (const side of [-1, 1]) {
      addMesh(model, sphereLow, '#f6f2ff', side * 0.082, 0.185, 0.075, 0.064, 0.048, 0.088, 'matte');
    }
    addMesh(model, sphere, '#d1c5fb', 0, 0.37, -0.015, 0.175, 0.188, 0.165, 'matte');
    addMesh(model, sphere, '#f7f3ff', 0, 0.375, 0.082, 0.118, 0.138, 0.095, 'matte');
    addArms(model, '#d1c5fb', '#f7f3ff', 0.44, 0.152, 0.35, 0.56, 'matte', 'matte');
    addMesh(model, sphere, '#ffffff', 0, 0.28, -0.185, 0.092, 0.092, 0.092, 'matte');
    addMesh(model, thinTorus, '#6f73c7', 0, 0.515, 0.01, 0.142, 0.142, 0.15, 'matte').rotation.x = Math.PI / 2 + 0.08;
    addMesh(model, roundBlock, '#868be0', -0.08, 0.44, 0.145, 0.068, 0.145, 0.035, 'matte').rotation.z = 0.24;
    addMesh(model, sphereLow, '#ffde7d', 0, 0.48, 0.165, 0.03, 0.03, 0.025, 'metal');

    addMesh(model, sphere, '#ece6ff', 0, 0.675, 0.015, 0.195, 0.175, 0.172, 'matte');
    for (const [side, tilt] of [[-1, 0.16], [1, -0.34]] as const) {
      const ear = new Group();
      ear.position.set(side * 0.095, 0.80, -0.005);
      ear.rotation.z = tilt;
      addMesh(ear, sphere, '#d1c5fb', 0, 0.155, 0, 0.062, 0.19, 0.042, 'matte');
      addMesh(ear, sphere, '#f7bdd4', 0, 0.15, 0.026, 0.035, 0.13, 0.022, 'matte');
      model.add(ear);
    }
    addCuteEyes(model, 0.67, 0.182, 0.072, 0.031, '#312355', '#f7a4be', '#f08db1', false, -0.024, 0.012);
  } else if (form === 'diver') {
    addLegs(model, '#286475', '#e4a644', 0.076, 0.125, 'satin');
    addMesh(model, cylinder, '#50a8b5', 0, 0.39, 0, 0.16, 0.27, 0.14, 'satin');
    addMesh(model, unitBox, '#f08b54', 0, 0.44, 0.13, 0.20, 0.07, 0.035, 'satin');
    addMesh(model, cylinder, '#2e3844', 0, 0.31, 0, 0.168, 0.045, 0.148, 'metal');
    for (const x of [-0.08, 0, 0.08]) addMesh(model, unitBox, '#7f8f99', x, 0.31, 0.145, 0.045, 0.048, 0.028, 'metal');
    for (const side of [-1, 1]) {
      addMesh(model, cylinder, '#dcb254', side * 0.092, 0.43, -0.175, 0.056, 0.32, 0.056, 'metal');
      addMesh(model, sphereLow, '#b38933', side * 0.092, 0.59, -0.175, 0.056, 0.048, 0.056, 'metal');
    }
    addMesh(model, hoseGeoL, '#2a3a45', 0, 0, 0, 1, 1, 1, 'matte');
    addMesh(model, hoseGeoR, '#2a3a45', 0, 0, 0, 1, 1, 1, 'matte');
    addArms(model, '#50a8b5', '#f08b54', 0.47, 0.18, 0.38, 0.52, 'satin', 'satin');

    addMesh(model, cylinder, '#d7ad52', 0, 0.545, 0, 0.155, 0.055, 0.155, 'metal');
    addMesh(model, sphere, '#4794a3', 0, 0.72, 0, 0.198, 0.195, 0.19, 'metal');
    const bezel = addMesh(model, torus, '#e4bd63', 0, 0.72, 0.14, 0.135, 0.135, 0.14, 'metal');
    bezel.rotation.z = 0;
    addMesh(model, sphere, '#173647', 0, 0.72, 0.10, 0.128, 0.128, 0.095, 'gloss');
    addCuteEyes(model, 0.72, 0.194, 0.048, 0.022, '#9cfbff', '', undefined);
    addMesh(model, sphere, '#b8fbff', 0, 0.72, 0.138, 0.125, 0.125, 0.075, 'glass');
    addMesh(model, cylinder, '#e6bd64', 0, 0.925, 0.04, 0.046, 0.06, 0.046, 'metal').rotation.x = Math.PI / 2;
    addMesh(model, sphereLow, '#d9ffff', 0, 0.925, 0.075, 0.036, 0.036, 0.024, 'glow', '#7af4ff', 1.25);
  } else if (form === 'pilot') {
    addLegs(model, '#383b4a', '#593622', 0.076, 0.125, 'matte');
    addMesh(model, cylinder, '#fa9858', 0, 0.40, 0, 0.16, 0.27, 0.138, 'satin');
    addMesh(model, unitBox, '#ffd670', 0, 0.45, 0.135, 0.06, 0.06, 0.02, 'metal');
    addMesh(model, cylinder, '#2e3440', 0, 0.315, 0, 0.164, 0.04, 0.142, 'matte');
    addMesh(model, thinTorus, '#fff4dc', 0, 0.54, 0.005, 0.142, 0.142, 0.16, 'matte').rotation.x = Math.PI / 2 + 0.1;
    addMesh(model, roundBlock, '#fff4dc', -0.14, 0.47, -0.16, 0.075, 0.055, 0.24, 'matte').rotation.set(0.32, 0.38, 0.2);
    for (const side of [-1, 1]) {
      addMesh(model, cylinder, '#4c5b6e', side * 0.075, 0.43, -0.17, 0.055, 0.26, 0.055, 'metal');
      addMesh(model, cone, '#73ecff', side * 0.075, 0.26, -0.17, 0.042, 0.09, 0.042, 'glow', '#46d8ff', 1.2).rotation.x = Math.PI;
    }
    addMesh(model, roundBlock, '#d6743b', 0, 0.45, -0.145, 0.22, 0.16, 0.09, 'satin');
    addArms(model, '#fa9858', '#5c3b28', 0.47, 0.18, 0.36, 0.72, 'satin', 'satin');

    addMesh(model, sphere, skin, 0, 0.695, 0.015, 0.165, 0.155, 0.152, 'skin');
    addMesh(model, sphere, '#683f28', 0, 0.745, -0.02, 0.178, 0.135, 0.165, 'satin');
    addMesh(model, thinTorus, '#452b1d', 0, 0.805, 0.03, 0.168, 0.168, 0.12, 'satin').rotation.x = Math.PI / 2 - 0.15;
    for (const side of [-1, 1]) {
      addMesh(model, torus, '#e4ba5f', side * 0.07, 0.81, 0.14, 0.055, 0.055, 0.06, 'metal');
      addMesh(model, sphereLow, '#77e8ff', side * 0.07, 0.81, 0.155, 0.048, 0.048, 0.028, 'gloss', '#24b4e0', 0.35);
      addMesh(model, sphereLow, '#683f28', side * 0.17, 0.68, -0.01, 0.042, 0.078, 0.065, 'satin');
    }
    addCuteEyes(model, 0.675, 0.163, 0.06, 0.026, '#232028', '#f28e80', undefined, true);
  } else if (form === 'robot') {
    for (const side of [-1, 1]) {
      addMesh(model, cylinder, '#384654', side * 0.078, 0.24, 0, 0.05, 0.13, 0.05, 'metal');
      addMesh(model, roundBlock, '#e8f5fa', side * 0.078, 0.18, 0.025, 0.115, 0.08, 0.15, 'gloss');
      addMesh(model, unitBox, '#42d7eb', side * 0.078, 0.18, 0.098, 0.07, 0.024, 0.016, 'glow', '#42d7eb', 1.2);
    }
    addMesh(model, roundBlock, '#dcecf2', 0, 0.41, 0, 0.32, 0.27, 0.22, 'gloss');
    addMesh(model, roundBlock, '#20303e', 0, 0.415, 0.085, 0.19, 0.16, 0.08, 'metal');
    addMesh(model, torus, '#42d7eb', 0, 0.415, 0.125, 0.058, 0.058, 0.04, 'glow', '#42d7eb', 1.35);
    addMesh(model, sphereLow, '#c2fbff', 0, 0.415, 0.126, 0.036, 0.036, 0.022, 'glow', '#7af2ff', 1.4);
    addArms(model, '#9bb6c4', '#42d7eb', 0.46, 0.195, 0.28, 0.62, 'metal', 'glow');

    addMesh(model, cylinder, '#3a4a59', 0, 0.56, 0, 0.07, 0.06, 0.07, 'metal');
    addMesh(model, roundBlock, '#eef8fc', 0, 0.725, 0, 0.41, 0.31, 0.29, 'gloss');
    addMesh(model, roundBlock, '#15222f', 0, 0.725, 0.125, 0.33, 0.21, 0.075, 'gloss');
    for (const side of [-1, 1]) {
      addMesh(model, sphereLow, '#7ef7ff', side * 0.078, 0.73, 0.168, 0.035, 0.048, 0.018, 'glow', '#42d7eb', 1.6);
      addMesh(model, cylinder, '#42d7eb', side * 0.215, 0.725, 0, 0.072, 0.045, 0.072, 'metal').rotation.z = Math.PI / 2;
      addMesh(model, torus, '#42d7eb', side * 0.238, 0.725, 0, 0.05, 0.05, 0.03, 'glow', '#42d7eb', 1.2).rotation.y = Math.PI / 2;
    }
    addMesh(model, cylinder, '#8fa6b5', 0, 0.92, 0, 0.015, 0.11, 0.015, 'metal');
    addMesh(model, sphereLow, '#9bfbff', 0, 0.99, 0, 0.04, 0.04, 0.04, 'glow', '#42d7eb', 1.6);
  } else if (form === 'guardian') {
    addLegs(model, '#1f4d3f', '#d7b25a', 0.076, 0.125, 'metal');
    addMesh(model, robeGeo, '#296e54', 0, 0.16, 0, 0.88, 0.72, 0.78, 'satin');
    addMesh(model, roundBlock, '#5bd29b', 0, 0.43, 0, 0.27, 0.24, 0.20, 'metal');
    addMesh(model, gem, '#c8ffe6', 0, 0.45, 0.115, 0.05, 0.068, 0.032, 'glow', '#5bd29b', 1.15);
    addMesh(model, capeGeo, '#225945', 0, 0.16, -0.02, 1, 1.05, 1, 'matte');
    for (const side of [-1, 1]) {
      addMesh(model, sphereLow, '#e0ba63', side * 0.185, 0.515, 0, 0.088, 0.068, 0.082, 'metal');
    }
    addArms(model, '#2d7a5d', '#e0ba63', 0.47, 0.185, 0.42, 0.28, 'satin', 'metal');
    addMesh(model, gem, '#5bd29b', -0.22, 0.44, 0.115, 0.12, 0.165, 0.04, 'metal');
    addMesh(model, gem, '#e2b961', -0.22, 0.44, 0.145, 0.05, 0.07, 0.025, 'glow', '#ffe28a', 0.7);
    addMesh(model, cylinder, '#d7b25a', 0.255, 0.54, 0.04, 0.015, 0.72, 0.015, 'metal');
    addMesh(model, gem, '#8fffe0', 0.255, 0.92, 0.04, 0.048, 0.105, 0.025, 'glow', '#5bd29b', 1.0);

    addMesh(model, sphere, skin, 0, 0.695, 0.015, 0.155, 0.15, 0.148, 'skin');
    addMesh(model, sphere, '#215442', 0, 0.745, -0.015, 0.172, 0.14, 0.165, 'metal');
    addMesh(model, gem, '#9effd8', 0, 0.80, 0.15, 0.032, 0.052, 0.022, 'glow', '#5bd29b', 1.2);
    for (const side of [-1, 1]) {
      const horn = addMesh(model, cone, '#e6c265', side * 0.11, 0.89, 0.02, 0.036, 0.18, 0.036, 'metal');
      horn.rotation.z = -side * 0.48;
      horn.rotation.x = 0.18;
    }
    addCuteEyes(model, 0.68, 0.159, 0.058, 0.024, '#18382c', '#8ed9b5', undefined, true);
    addHaloRing(model, '#7dffc7', 0.62, -0.17, 0.29, true);
  } else if (form === 'mage') {
    addMesh(model, robeGeo, '#533b9e', 0, 0.145, 0, 1.08, 1.15, 1.02, 'satin');
    addMesh(model, thinTorus, '#f0ca6b', 0, 0.17, 0, 0.252, 0.252, 0.2, 'metal').rotation.x = Math.PI / 2;
    addMesh(model, thinTorus, '#f0ca6b', 0, 0.42, 0, 0.148, 0.148, 0.18, 'metal').rotation.x = Math.PI / 2 + 0.12;
    addMesh(model, cylinder, '#a88df9', 0, 0.50, 0, 0.168, 0.115, 0.145, 'matte');
    addArms(model, '#5e43b0', skin, 0.48, 0.165, 0.26, 0.58, 'satin', 'skin');
    addMesh(model, cylinder, '#e6bf63', 0.255, 0.52, 0.03, 0.017, 0.66, 0.017, 'metal');
    addMesh(model, torus, '#f2cc6e', 0.255, 0.89, 0.03, 0.072, 0.072, 0.072, 'metal');
    addMesh(model, gem, '#e2d4ff', 0.255, 0.89, 0.03, 0.05, 0.068, 0.05, 'glow', '#b492ff', 1.45);
    addMesh(model, gem, '#ffe896', 0.34, 0.96, 0.06, 0.024, 0.024, 0.024, 'glow', '#ffd966', 1.2);

    addMesh(model, sphere, skin, 0, 0.685, 0.015, 0.158, 0.152, 0.148, 'skin');
    addMesh(model, sphere, '#3d286b', 0, 0.725, -0.025, 0.168, 0.135, 0.158, 'matte');
    addCuteEyes(model, 0.675, 0.16, 0.058, 0.027, '#41257a', '#f29bc6', undefined, true);
    const hat = addMesh(model, wizardHatGeo, '#422c82', 0, 0.775, 0, 1.0, 0.96, 1.0, 'matte');
    hat.rotation.set(-0.12, 0, 0.09);
    const band = addMesh(model, thinTorus, '#f0c866', -0.01, 0.815, 0.005, 0.19, 0.19, 0.18, 'metal');
    band.rotation.set(Math.PI / 2 - 0.12, 0.09, 0);
  } else if (form === 'astronaut') {
    for (const side of [-1, 1]) {
      addMesh(model, cylinder, '#eef4ff', side * 0.08, 0.25, 0, 0.06, 0.13, 0.06, 'gloss');
      addMesh(model, torus, '#5171c2', side * 0.08, 0.24, 0, 0.062, 0.062, 0.06, 'satin').rotation.x = Math.PI / 2;
      addMesh(model, roundBlock, '#e2b65a', side * 0.08, 0.185, 0.032, 0.12, 0.085, 0.158, 'metal');
    }
    addMesh(model, roundBlock, '#f2f6ff', 0, 0.415, 0, 0.30, 0.27, 0.22, 'gloss');
    addMesh(model, roundBlock, '#2d3f75', 0, 0.435, 0.115, 0.145, 0.115, 0.04, 'metal');
    addMesh(model, sphereLow, '#6ef7ff', -0.036, 0.445, 0.138, 0.018, 0.018, 0.015, 'glow', '#6ef7ff', 1.4);
    addMesh(model, sphereLow, '#ffbc5e', 0.0, 0.445, 0.138, 0.018, 0.018, 0.015, 'glow', '#ffbc5e', 1.4);
    addMesh(model, sphereLow, '#8effa4', 0.036, 0.445, 0.138, 0.018, 0.018, 0.015, 'glow', '#8effa4', 1.4);
    addMesh(model, roundBlock, '#d7e2f8', 0, 0.43, -0.175, 0.28, 0.29, 0.14, 'satin');
    addMesh(model, unitBox, '#e8bf5a', 0, 0.43, -0.248, 0.18, 0.14, 0.02, 'metal');
    addMesh(model, cylinder, '#81a6f5', 0.10, 0.65, -0.18, 0.012, 0.24, 0.012, 'metal');
    addMesh(model, sphereLow, '#ffd978', 0.10, 0.78, -0.18, 0.026, 0.026, 0.026, 'glow', '#ffd166', 1.5);
    addArms(model, '#eef4ff', '#81a6f5', 0.47, 0.19, 0.34, 0.64, 'gloss', 'satin');

    addMesh(model, torus, '#81a6f5', 0, 0.56, 0, 0.155, 0.155, 0.18, 'metal').rotation.x = Math.PI / 2;
    addMesh(model, sphere, '#f5f8ff', 0, 0.74, 0, 0.215, 0.205, 0.205, 'gloss');
    addMesh(model, sphere, '#192a5e', 0, 0.735, 0.095, 0.165, 0.145, 0.135, 'metal');
    addMesh(model, sphere, '#3f518f', 0, 0.735, 0.11, 0.166, 0.142, 0.125, 'gloss', '#7aa9ff', 0.28);
    addMesh(model, sphereLow, '#d9efff', -0.06, 0.79, 0.21, 0.042, 0.024, 0.018, 'glow', '#ffffff', 1.1).rotation.z = 0.5;
    const orbit = addHaloRing(model, '#b7d4ff', 0.72, -0.02, 0.32, true);
    orbit.rotation.set(Math.PI / 2 - 0.32, 0.25, 0);
    addMesh(model, sphereLow, '#ffe48f', 0.31, 0.79, 0.06, 0.032, 0.032, 0.032, 'glow', '#ffd166', 1.5);
  } else if (form === 'dragon') {
    for (const side of [-1, 1]) {
      addMesh(model, sphereLow, '#d94d3b', side * 0.095, 0.185, 0.072, 0.065, 0.048, 0.088, 'satin');
      addMesh(model, cone, '#ffe5a3', side * 0.095, 0.175, 0.155, 0.024, 0.045, 0.024, 'metal').rotation.x = Math.PI / 2;
    }
    addMesh(model, sphere, '#f16b59', 0, 0.385, -0.02, 0.19, 0.205, 0.18, 'satin');
    for (let i = 0; i < 4; i++) {
      addMesh(model, sphereLow, '#ffdfa0', 0, 0.29 + i * 0.055, 0.135 - i * 0.008, 0.105 - i * 0.01, 0.038, 0.05, 'satin');
    }
    addMesh(model, dragonTailGeo, '#e65543', 0, 0, 0, 1, 1, 1, 'satin');
    addMesh(model, gem, '#ffbe47', 0.29, 0.45, -0.10, 0.052, 0.085, 0.045, 'glow', '#ff9238', 1.0);
    for (const side of [-1, 1]) {
      const wing = new Group();
      wing.position.set(side * 0.145, 0.46, -0.11);
      wing.rotation.set(0.18, -side * 0.42, -side * 0.36);
      addMesh(wing, unitBox, '#f4c762', side * 0.11, 0.09, 0, 0.24, 0.028, 0.028, 'metal').rotation.z = side * 0.35;
      addMesh(wing, cone, '#b8322c', side * 0.145, 0.0, 0, 0.13, 0.28, 0.03, 'satin').rotation.z = side * 0.95;
      addMesh(wing, cone, '#f2934b', side * 0.09, -0.04, 0.008, 0.09, 0.19, 0.022, 'satin').rotation.z = side * 1.15;
      model.add(wing);
    }
    addArms(model, '#f16b59', '#ffdfa0', 0.455, 0.168, 0.38, 0.78, 'satin', 'satin');
    addMesh(model, sphere, '#fff2b0', 0.24, 0.56, 0.14, 0.056, 0.056, 0.056, 'glow', '#ffcf48', 1.5);
    addMesh(model, thinTorus, '#ffd775', 0.24, 0.56, 0.14, 0.082, 0.082, 0.04, 'glow', '#ffae3d', 0.9).rotation.x = 0.9;

    addMesh(model, sphere, '#f16b59', 0, 0.675, 0.025, 0.20, 0.172, 0.185, 'satin');
    addMesh(model, roundBlock, '#f16b59', 0, 0.615, 0.175, 0.165, 0.09, 0.135, 'satin');
    addMesh(model, sphereLow, '#ffe2a6', 0, 0.585, 0.185, 0.072, 0.032, 0.058, 'satin');
    addMesh(model, whiskerGeoL, '#ffd56b', 0, 0, 0, 1, 1, 1, 'metal');
    addMesh(model, whiskerGeoR, '#ffd56b', 0, 0, 0, 1, 1, 1, 'metal');
    for (const side of [-1, 1]) {
      const horn = addMesh(model, cone, '#f6cb64', side * 0.115, 0.87, -0.02, 0.042, 0.22, 0.042, 'metal');
      horn.rotation.z = -side * 0.38;
      horn.rotation.x = -0.35;
      addMesh(model, cone, '#f6cb64', side * 0.16, 0.91, -0.07, 0.024, 0.11, 0.024, 'metal').rotation.z = -side * 0.78;
      addMesh(model, sphereLow, '#fff08c', side * 0.085, 0.695, 0.194, 0.032, 0.034, 0.02, 'glow', '#ffd942', 1.35);
      addMesh(model, sphereLow, '#221417', side * 0.088, 0.695, 0.209, 0.014, 0.026, 0.012, 'gloss');
      addMesh(model, sphereLow, '#54201b', side * 0.032, 0.632, 0.242, 0.011, 0.008, 0.008, 'gloss');
    }
    for (let i = 0; i < 4; i++) {
      addMesh(model, cone, '#f5b84b', 0, 0.83 - i * 0.065, -0.08 - i * 0.06, 0.045, 0.11, 0.045, 'glow', '#ff9938', 0.5).rotation.x = -0.95;
    }
  } else if (form === 'oracle') {
    addLegs(model, '#5e4933', '#f2c662', 0.076, 0.125, 'metal');
    addMesh(model, capeGeo, '#9e2b36', 0, 0.16, -0.03, 1.08, 1.15, 1.06, 'matte');
    addMesh(model, roundBlock, '#f2c662', 0, 0.425, 0, 0.28, 0.255, 0.21, 'metal');
    addMesh(model, gem, '#ff5964', 0, 0.445, 0.118, 0.045, 0.062, 0.025, 'glow', '#ff4757', 1.15);
    for (const side of [-1, 1]) {
      addMesh(model, sphereLow, '#ffe08a', side * 0.19, 0.515, 0, 0.092, 0.072, 0.086, 'metal');
    }
    addArms(model, '#fff2cf', '#f2c662', 0.47, 0.19, 0.42, 0.24, 'satin', 'metal');
    addMesh(model, gem, '#f2c662', -0.22, 0.42, 0.12, 0.125, 0.175, 0.038, 'metal');
    addMesh(model, gem, '#b82937', -0.22, 0.42, 0.15, 0.07, 0.10, 0.022, 'gloss');
    addMesh(model, cylinder, '#7b4827', 0.255, 0.40, 0.05, 0.018, 0.15, 0.018, 'matte');
    addMesh(model, unitBox, '#f2c662', 0.255, 0.48, 0.05, 0.12, 0.026, 0.032, 'metal');
    addMesh(model, unitBox, '#fff5cf', 0.255, 0.72, 0.05, 0.04, 0.46, 0.016, 'metal');
    addMesh(model, cone, '#fff5cf', 0.255, 0.98, 0.05, 0.028, 0.07, 0.014, 'metal');

    addMesh(model, sphere, '#f2c662', 0, 0.705, 0.005, 0.178, 0.18, 0.172, 'metal');
    addMesh(model, roundBlock, '#261e1a', 0, 0.695, 0.135, 0.19, 0.085, 0.08, 'gloss');
    addMesh(model, unitBox, '#fff1a3', 0, 0.705, 0.181, 0.155, 0.024, 0.016, 'glow', '#ffdb66', 1.6);
    for (const side of [-1, 1]) {
      const crest = addMesh(model, cone, '#ffe082', side * 0.155, 0.81, -0.02, 0.038, 0.21, 0.068, 'metal');
      crest.rotation.z = -side * 0.56;
      crest.rotation.x = -0.32;
    }
    addMesh(model, cone, '#b82937', 0, 0.91, -0.04, 0.055, 0.18, 0.15, 'matte').rotation.x = -0.5;
    addHaloRing(model, '#ffe080', 0.66, -0.17, 0.31, true);
  } else if (form === 'shinobi' || form === 'kunoichi' || form === 'shadow_blade' || form === 'nine_tail') {
    const suit = form === 'kunoichi' ? '#d94d77' : form === 'shadow_blade' ? '#2c3354' : form === 'nine_tail' ? '#ff9836' : '#f07c2e';
    const hair = form === 'kunoichi' ? '#f290ad' : form === 'shadow_blade' ? '#1e2233' : form === 'nine_tail' ? '#ffd966' : '#ffcf48';
    addLegs(model, form === 'shadow_blade' ? '#20263b' : '#263447', '#202938', 0.075, 0.125, 'matte');
    addMesh(model, cylinder, suit, 0, 0.4, 0, 0.155, 0.28, 0.138, form === 'nine_tail' ? 'glow' : 'satin', form === 'nine_tail' ? '#ff8224' : undefined, form === 'nine_tail' ? 0.5 : 0);
    addMesh(model, cylinder, form === 'nine_tail' ? '#2c221d' : '#263245', 0, 0.31, 0, 0.16, 0.048, 0.142, 'matte');
    addArms(model, suit, skin, 0.47, 0.175, 0.34, 0.62, 'satin', 'skin');
    addMesh(model, sphere, skin, 0, 0.69, 0.015, 0.164, 0.156, 0.152, 'skin');
    if (form === 'kunoichi') {
      addSakuraHair(model, hair, 0.745);
      addMesh(model, thinTorus, '#d93d68', 0, 0.76, 0.02, 0.168, 0.168, 0.12, 'satin').rotation.x = Math.PI / 2 - 0.12;
      addMesh(model, unitBox, '#cbd9e8', 0, 0.76, 0.175, 0.12, 0.048, 0.02, 'metal');
      addCuteEyes(model, 0.675, 0.164, 0.06, 0.027, '#298765', '#f795b4', undefined, true);
    } else if (form === 'shadow_blade') {
      addSasukeHair(model, hair, 0.745);
      addMesh(model, thinTorus, '#2b4780', 0, 0.76, 0.02, 0.168, 0.168, 0.12, 'satin').rotation.x = Math.PI / 2 - 0.12;
      addMesh(model, unitBox, '#cbd9e8', 0, 0.76, 0.175, 0.12, 0.048, 0.02, 'metal');
      addMesh(model, capeGeo, '#262d4a', 0, 0.16, -0.03, 1.05, 1.08, 1.02, 'matte');
      addAnimeKatana(model, 0.23, 0.42, 0.06, -0.35);
      addCuteEyes(model, 0.675, 0.164, 0.06, 0.025, '#e83845', '', undefined, false);
    } else if (form === 'nine_tail') {
      addNarutoHair(model, '#ffe078', 0.745, 'glow', '#ffae38', 0.65);
      addMesh(model, thinTorus, '#2b4780', 0, 0.76, 0.02, 0.168, 0.168, 0.12, 'satin').rotation.x = Math.PI / 2 - 0.12;
      addMesh(model, unitBox, '#cbd9e8', 0, 0.76, 0.175, 0.12, 0.048, 0.02, 'metal');
      for (const side of [-1, 1]) {
        addMesh(model, cone, '#ffbb42', side * 0.11, 0.9, 0.02, 0.05, 0.15, 0.04, 'glow', '#ff942e', 0.9).rotation.z = -side * 0.26;
      }
      for (const ang of [-0.65, 0, 0.65]) {
        const tail = addMesh(model, cone, '#ffaa38', Math.sin(ang) * 0.18, 0.44, -0.24, 0.08, 0.44, 0.08, 'glow', '#ff8c24', 0.85);
        tail.rotation.set(-0.55, 0, ang * 0.85);
      }
      addMesh(model, sphereLow, '#7ef5ff', 0.25, 0.56, 0.14, 0.065, 0.065, 0.065, 'glow', '#4cd9ff', 1.5);
      addCuteEyes(model, 0.675, 0.164, 0.06, 0.026, '#ff6a1f', '', undefined, true);
    } else {
      addNarutoHair(model, hair, 0.745, 'satin');
      addMesh(model, thinTorus, '#2b4780', 0, 0.76, 0.02, 0.168, 0.168, 0.12, 'satin').rotation.x = Math.PI / 2 - 0.12;
      addMesh(model, unitBox, '#cbd9e8', 0, 0.76, 0.175, 0.12, 0.048, 0.02, 'metal');
      addMesh(model, unitBox, '#cbd9e8', 0.25, 0.52, 0.1, 0.03, 0.14, 0.016, 'metal').rotation.z = -0.5;
      addCuteEyes(model, 0.675, 0.164, 0.06, 0.026, '#2873d4', '#f29580', undefined, true);
    }
  } else if (form === 'straw_cap' || form === 'cook_kick' || form === 'swordsman' || form === 'gear_king') {
    const jacket = form === 'swordsman' ? '#246642' : form === 'cook_kick' ? '#1f232c' : form === 'gear_king' ? '#f5f2ff' : '#d93d36';
    addLegs(model, form === 'straw_cap' ? '#2d63b5' : '#202630', form === 'cook_kick' ? '#171a21' : '#5e3c26', 0.075, 0.125, 'matte');
    addMesh(model, cylinder, jacket, 0, 0.4, 0, 0.158, 0.28, 0.138, 'satin');
    addMesh(model, cylinder, form === 'swordsman' ? '#c93832' : '#f2c85b', 0, 0.31, 0, 0.162, 0.048, 0.142, 'satin');
    addArms(model, form === 'straw_cap' ? skin : jacket, skin, 0.47, 0.175, 0.32, 0.62, 'satin', 'skin');
    addMesh(model, sphere, skin, 0, 0.69, 0.015, 0.164, 0.156, 0.152, 'skin');
    if (form === 'straw_cap') {
      addMesh(model, sphere, '#202026', 0, 0.74, -0.02, 0.168, 0.125, 0.155, 'matte');
      addMesh(model, cylinder, '#f0c85c', 0, 0.8, 0, 0.28, 0.028, 0.28, 'matte');
      addMesh(model, sphere, '#f0c85c', 0, 0.825, 0, 0.165, 0.11, 0.162, 'matte');
      addMesh(model, thinTorus, '#d93b34', 0, 0.818, 0, 0.166, 0.166, 0.14, 'matte').rotation.x = Math.PI / 2;
      addCuteEyes(model, 0.675, 0.164, 0.06, 0.026, '#1f232c', '#f28e82', undefined, true);
    } else if (form === 'swordsman') {
      addZoroHair(model, '#3eb56e', 0.745);
      addAnimeKatana(model, 0.24, 0.42, 0.05, -0.28);
      addAnimeKatana(model, -0.22, 0.44, -0.08, 0.45);
      addAnimeKatana(model, -0.2, 0.36, -0.1, 0.68);
      addCuteEyes(model, 0.675, 0.164, 0.06, 0.024, '#1b2c22', '', undefined, false);
    } else if (form === 'cook_kick') {
      addMesh(model, sphere, '#f5d259', 0, 0.745, -0.015, 0.172, 0.132, 0.158, 'satin');
      addLock(model, '#f5d259', -0.062, 0.71, 0.145, 0.32, 0, Math.PI + 0.22, 0.056, 0.14, 'satin');
      addLock(model, '#f5d259', 0.05, 0.72, 0.14, 0.3, 0, Math.PI - 0.3, 0.044, 0.1, 'satin');
      addMesh(model, sphereLow, '#ff7d29', 0.16, 0.24, 0.14, 0.09, 0.06, 0.09, 'glow', '#ff6424', 1.25);
      addCuteEyes(model, 0.675, 0.164, 0.06, 0.025, '#242b38', '', undefined, true);
    } else {
      addGokuHair(model, '#f5f0ff', 0.745, true, 'glow', '#e8d9ff', 0.65);
      addMesh(model, thinTorus, '#e2ccff', 0, 0.56, -0.04, 0.26, 0.26, 0.22, 'glow', '#d2a8ff', 0.9).rotation.x = Math.PI / 2 - 0.18;
      addHaloRing(model, '#ffe594', 0.68, -0.16, 0.3, true);
      addCuteEyes(model, 0.675, 0.164, 0.06, 0.027, '#e63b47', '', undefined, true);
    }
  } else if (form === 'ki_fighter' || form === 'prince_pride' || form === 'golden_aura') {
    const hairColor = form === 'golden_aura' ? '#ffe066' : '#1d222b';
    const giColor = form === 'prince_pride' ? '#3658b8' : form === 'golden_aura' ? '#ff9d38' : '#f27830';
    addLegs(model, form === 'prince_pride' ? '#2c4899' : '#e06724', form === 'prince_pride' ? '#f4f6fa' : '#2a4d8f', 0.076, 0.125, 'satin');
    addMesh(model, cylinder, giColor, 0, 0.4, 0, 0.165, 0.29, 0.145, 'satin');
    addMesh(model, cylinder, form === 'prince_pride' ? '#f2f5fa' : '#2d57a8', 0, 0.315, 0, 0.168, 0.048, 0.148, 'satin');
    if (form === 'prince_pride') {
      addMesh(model, unitBox, '#e8bf5a', 0, 0.45, 0.145, 0.2, 0.16, 0.035, 'metal');
    }
    addArms(model, giColor, skin, 0.47, 0.18, 0.38, 0.72, 'satin', 'skin');
    addMesh(model, sphere, skin, 0, 0.69, 0.015, 0.164, 0.156, 0.152, 'skin');
    if (form === 'golden_aura') {
      addGokuHair(model, hairColor, 0.74, true, 'glow', '#ffd648', 0.85);
      addHaloRing(model, '#ffe578', 0.6, -0.14, 0.34, true);
      for (const side of [-1, 1]) {
        addMesh(model, gem, '#fff099', side * 0.28, 0.56, 0.12, 0.045, 0.06, 0.045, 'glow', '#ffd142', 1.45);
      }
      addCuteEyes(model, 0.675, 0.164, 0.06, 0.026, '#38e8b0', '', undefined, false);
    } else if (form === 'prince_pride') {
      addVegetaHair(model, hairColor, 0.74, 'matte');
      addHaloRing(model, '#99b8ff', 0.62, -0.15, 0.28, true);
      addCuteEyes(model, 0.675, 0.164, 0.06, 0.025, '#1d222b', '', undefined, false);
    } else {
      addGokuHair(model, hairColor, 0.74, false, 'matte');
      addMesh(model, sphereLow, '#8cf5ff', 0.25, 0.56, 0.15, 0.065, 0.065, 0.065, 'glow', '#4cd9ff', 1.5);
      addCuteEyes(model, 0.675, 0.164, 0.06, 0.026, '#1f232c', '', undefined, true);
    }
  } else if (form === 'goku_kid' || form === 'namek_sage' || form === 'ssj_blue' || form === 'ultra_instinct') {
    if (form === 'goku_kid') {
      addMesh(model, sphere, '#ffe57f', 0, 0.22, 0, 0.27, 0.085, 0.24, 'glow', '#ffcf48', 0.55);
      addMesh(model, sphereLow, '#fff1a6', -0.14, 0.23, 0.06, 0.13, 0.075, 0.12, 'glow', '#ffd966', 0.45);
      addMesh(model, sphereLow, '#fff1a6', 0.14, 0.23, -0.05, 0.12, 0.07, 0.12, 'glow', '#ffd966', 0.45);
      addMesh(model, cylinder, '#f27830', 0, 0.44, 0, 0.145, 0.24, 0.13, 'satin');
      addMesh(model, cylinder, '#2d57a8', 0, 0.35, 0, 0.15, 0.04, 0.135, 'satin');
      addArms(model, '#f27830', skin, 0.5, 0.16, 0.38, 0.68, 'satin', 'skin');
      addMesh(model, cylinder, '#d9382e', 0.04, 0.54, -0.15, 0.022, 0.52, 0.022, 'satin').rotation.z = -0.65;
      addMesh(model, sphere, skin, 0, 0.7, 0.015, 0.165, 0.155, 0.15, 'skin');
      addGokuHair(model, '#1d222b', 0.75, false, 'matte');
      addCuteEyes(model, 0.685, 0.164, 0.06, 0.029, '#1f232c', '#f5988c', undefined, true);
    } else if (form === 'namek_sage') {
      addLegs(model, '#4a307a', '#6b4429', 0.076, 0.125, 'matte');
      addMesh(model, capeGeo, '#f5f2ec', 0, 0.16, -0.03, 1.12, 1.18, 1.08, 'matte');
      addMesh(model, cylinder, '#573694', 0, 0.4, 0, 0.166, 0.29, 0.146, 'satin');
      addMesh(model, cylinder, '#e6493e', 0, 0.315, 0, 0.17, 0.048, 0.15, 'satin');
      for (const side of [-1, 1]) addMesh(model, sphereLow, '#f5f2ec', side * 0.2, 0.51, 0, 0.095, 0.072, 0.09, 'matte');
      addArms(model, '#573694', '#52c77d', 0.47, 0.185, 0.34, 0.52, 'satin', 'skin');
      addMesh(model, sphere, '#52c77d', 0, 0.695, 0.015, 0.164, 0.158, 0.152, 'skin');
      addMesh(model, sphere, '#f5f2ec', 0, 0.79, 0, 0.18, 0.11, 0.17, 'matte');
      addMesh(model, thinTorus, '#e0d9c8', 0, 0.76, 0.01, 0.175, 0.175, 0.15, 'matte').rotation.x = Math.PI / 2 - 0.1;
      for (const side of [-1, 1]) addMesh(model, cone, '#52c77d', side * 0.05, 0.77, 0.15, 0.016, 0.1, 0.016, 'skin').rotation.x = 0.6;
      addCuteEyes(model, 0.68, 0.164, 0.06, 0.025, '#1d222b', '', undefined, false);
    } else {
      const ui = form === 'ultra_instinct';
      const hairCol = ui ? '#e6eefc' : '#3ec7ff';
      const glowCol = ui ? '#c4b8ff' : '#38b6ff';
      addLegs(model, '#e06724', '#2a4d8f', 0.076, 0.125, 'satin');
      addMesh(model, cylinder, ui ? '#2a4d8f' : '#f27830', 0, 0.4, 0, 0.165, 0.29, 0.145, 'satin');
      addMesh(model, cylinder, '#2d57a8', 0, 0.315, 0, 0.168, 0.048, 0.148, 'satin');
      addArms(model, ui ? skin : '#f27830', skin, 0.47, 0.18, 0.36, 0.7, ui ? 'skin' : 'satin', 'skin');
      addMesh(model, sphere, skin, 0, 0.69, 0.015, 0.164, 0.156, 0.152, 'skin');
      addGokuHair(model, hairCol, 0.74, true, 'glow', glowCol, ui ? 0.85 : 0.7);
      addHaloRing(model, ui ? '#eef4ff' : '#66e0ff', 0.62, -0.14, ui ? 0.36 : 0.33, true);
      if (ui) addHaloRing(model, '#c9b0ff', 0.62, -0.14, 0.42, true).rotation.set(0.3, 0.5, 0);
      for (const side of [-1, 1]) {
        addMesh(model, gem, ui ? '#f2f7ff' : '#7ef2ff', side * 0.28, 0.56, 0.12, 0.048, 0.065, 0.048, 'glow', glowCol, 1.5);
      }
      addCuteEyes(model, 0.675, 0.164, 0.06, 0.026, ui ? '#dfe8f7' : '#33d1ff', '', undefined, false);
    }
  } else if (form === 'trunks' || form === 'gohan' || form === 'gohan_ssj2' || form === 'goten' || form === 'gotenks') {
    if (form === 'trunks') {
      for (const side of [-1, 1]) {
        addMesh(model, cylinder, '#2d323b', side * 0.082, 0.30, 0, 0.068, 0.14, 0.072, 'matte');
        addMesh(model, cylinder, '#c99c4a', side * 0.082, 0.215, 0.012, 0.062, 0.105, 0.068, 'satin');
        addMesh(model, roundBlock, '#c99c4a', side * 0.082, 0.175, 0.045, 0.118, 0.072, 0.155, 'satin');
        addMesh(model, roundBlock, '#1f2228', side * 0.082, 0.165, 0.095, 0.116, 0.048, 0.085, 'matte');
        addMesh(model, cylinder, '#1f2228', side * 0.082, 0.148, 0.042, 0.062, 0.018, 0.082, 'matte');
      }
      addMesh(model, cylinder, '#1f232c', 0, 0.365, 0, 0.148, 0.14, 0.132, 'matte');
      addMesh(model, cylinder, '#cfa23a', 0, 0.34, 0, 0.164, 0.056, 0.146, 'satin');
      addMesh(model, cylinder, '#3b6ec4', 0, 0.34, 0, 0.167, 0.022, 0.149, 'satin');
      for (const seg of [-0.11, -0.055, 0.055, 0.11]) {
        addMesh(model, unitBox, '#b0862c', seg, 0.34, 0.148, 0.018, 0.054, 0.016, 'satin');
      }
      addMesh(model, unitBox, '#c93838', 0, 0.34, 0.152, 0.062, 0.052, 0.024, 'gloss');
      addMesh(model, cylinder, '#4a3e8c', 0, 0.465, 0, 0.168, 0.175, 0.145, 'satin');
      addMesh(model, unitBox, '#1f232c', 0, 0.46, 0.138, 0.09, 0.172, 0.024, 'matte');
      for (const side of [-1, 1]) {
        addMesh(model, unitBox, '#3a2f73', side * 0.088, 0.485, 0.138, 0.064, 0.052, 0.02, 'satin');
        addMesh(model, unitBox, '#5d4fa8', side * 0.088, 0.506, 0.146, 0.066, 0.016, 0.014, 'satin');
      }
      const strap = addMesh(model, unitBox, '#7bc8f2', 0, 0.465, 0.142, 0.036, 0.29, 0.018, 'satin');
      strap.rotation.z = 0.68;
      addMesh(model, unitBox, '#dce6ef', 0, 0.465, 0.152, 0.052, 0.052, 0.016, 'metal');
      addMesh(model, unitBox, '#c93838', 0, 0.465, 0.16, 0.03, 0.03, 0.014, 'gloss');
      for (const side of [-1, 1]) {
        const arm = new Group();
        arm.position.set(side * 0.185, 0.495, 0);
        arm.rotation.z = side * 0.48;
        addMesh(arm, sphereLow, '#4a3e8c', 0, 0, 0, 0.056, 0.056, 0.054, 'satin');
        addMesh(arm, cylinder, '#4a3e8c', 0, -0.068, 0.008, 0.048, 0.115, 0.048, 'satin');
        addMesh(arm, thinTorus, '#6254b0', 0, -0.115, 0.01, 0.048, 0.048, 0.042, 'satin').rotation.x = Math.PI / 2;
        addMesh(arm, sphereLow, skin, 0, -0.155, 0.018, 0.04, 0.038, 0.04, 'skin');
        if (side === -1) {
          addMesh(arm, cylinder, '#1d2028', -0.048, -0.035, 0.015, 0.03, 0.01, 0.03, 'matte').rotation.z = Math.PI / 2;
          addMesh(arm, thinTorus, '#c99c4a', -0.054, -0.035, 0.015, 0.016, 0.016, 0.012, 'satin').rotation.y = Math.PI / 2;
        }
        model.add(arm);
      }
      const sword = new Group();
      sword.position.set(0.01, 0.5, -0.165);
      sword.rotation.z = -0.62;
      addMesh(sword, cylinder, '#7a2230', 0, -0.12, 0, 0.032, 0.46, 0.022, 'satin');
      addMesh(sword, unitBox, '#d9e3ed', 0, 0.115, 0, 0.135, 0.026, 0.044, 'metal');
      addMesh(sword, cylinder, '#6b4228', 0, 0.21, 0, 0.022, 0.17, 0.022, 'matte');
      addMesh(sword, sphereLow, '#d9e3ed', 0, 0.305, 0, 0.026, 0.024, 0.024, 'metal');
      model.add(sword);
      addMesh(model, sphere, skin, 0, 0.695, 0.015, 0.164, 0.156, 0.152, 'skin');
      addTrunksHair(model, '#ffd954', 0.745, 'glow', '#ffc938', 0.58);
      for (const side of [-1, 1]) {
        addMesh(model, unitBox, '#d4a62a', side * 0.06, 0.71, 0.162, 0.056, 0.014, 0.012, 'matte').rotation.z = -side * 0.24;
      }
      addCuteEyes(model, 0.678, 0.164, 0.06, 0.025, '#24c9b8', '', undefined, false);
      addMesh(model, unitBox, '#6e3d35', 0, 0.635, 0.166, 0.048, 0.01, 0.01, 'matte');
    } else if (form === 'gotenks') {
      addLegs(model, '#f2f0eb', '#2a303b', 0.074, 0.12, 'matte');
      addMesh(model, cylinder, '#1f232c', 0, 0.42, 0, 0.15, 0.24, 0.132, 'satin');
      for (const side of [-1, 1]) {
        addMesh(model, sphereLow, '#ffd047', side * 0.14, 0.51, 0, 0.085, 0.065, 0.09, 'satin');
      }
      addArms(model, skin, '#1f232c', 0.46, 0.168, 0.36, 0.64, 'skin', 'matte');
      addMesh(model, sphere, skin, 0, 0.69, 0.015, 0.162, 0.154, 0.15, 'skin');
      addGotenksHair(model, '#ffe066', 0.745, 'glow', '#ffcf48', 0.72);
      addHaloRing(model, '#ffdf78', 0.62, -0.14, 0.3, true);
      addCuteEyes(model, 0.675, 0.162, 0.06, 0.026, '#38e8b0', '', undefined, true);
    } else if (form === 'goten') {
      addLegs(model, '#e06724', '#2a4d8f', 0.072, 0.11, 'satin');
      addMesh(model, cylinder, '#f27830', 0, 0.39, 0, 0.148, 0.25, 0.132, 'satin');
      addMesh(model, cylinder, '#263a70', 0, 0.31, 0, 0.152, 0.042, 0.135, 'satin');
      addArms(model, '#263a70', skin, 0.45, 0.165, 0.34, 0.66, 'satin', 'skin');
      addMesh(model, sphere, skin, 0, 0.67, 0.015, 0.164, 0.156, 0.15, 'skin');
      addGokuHair(model, '#1d222b', 0.72, false, 'matte');
      addCuteEyes(model, 0.655, 0.162, 0.06, 0.029, '#1f232c', '#f5988c', undefined, true);
    } else {
      const ssj2 = form === 'gohan_ssj2';
      const hairCol = ssj2 ? '#ffe066' : '#1d222b';
      addLegs(model, '#4a3c8f', '#66402a', 0.075, 0.125, 'satin');
      addMesh(model, cylinder, '#5b48a8', 0, 0.4, 0, 0.16, 0.28, 0.14, 'satin');
      addMesh(model, cylinder, '#d93832', 0, 0.315, 0, 0.164, 0.046, 0.144, 'satin');
      addArms(model, ssj2 ? skin : '#5b48a8', skin, 0.47, 0.175, 0.35, 0.62, ssj2 ? 'skin' : 'satin', 'skin');
      addMesh(model, sphere, skin, 0, 0.69, 0.015, 0.164, 0.156, 0.152, 'skin');
      addGohanHair(model, hairCol, 0.74, ssj2, ssj2 ? 'glow' : 'matte', ssj2 ? '#ffd648' : undefined, ssj2 ? 0.85 : 0);
      if (ssj2) {
        addHaloRing(model, '#80f2ff', 0.62, -0.14, 0.34, true);
        for (const side of [-1, 1]) {
          addMesh(model, gem, '#99f7ff', side * 0.28, 0.58, 0.12, 0.04, 0.075, 0.04, 'glow', '#4ce8ff', 1.5);
        }
        addCuteEyes(model, 0.675, 0.164, 0.06, 0.026, '#38e8b0', '', undefined, false);
      } else {
        addCuteEyes(model, 0.675, 0.164, 0.06, 0.026, '#1f232c', '', undefined, true);
      }
    }
  } else if (form === 'majin_buu' || form === 'frieza' || form === 'vegeta_blue' || form === 'broly' || form === 'vegito') {
    if (form === 'majin_buu') {
      addLegs(model, '#f2f0eb', '#6b4429', 0.08, 0.115, 'matte');
      addMesh(model, capeGeo, '#5c3c8f', 0, 0.18, -0.04, 1.05, 1.08, 1.04, 'matte');
      addMesh(model, sphere, '#f59dc4', 0, 0.4, 0, 0.205, 0.195, 0.19, 'satin');
      addMesh(model, cylinder, '#242933', 0, 0.33, 0, 0.205, 0.045, 0.19, 'matte');
      addMesh(model, unitBox, '#ffd659', 0, 0.33, 0.195, 0.075, 0.055, 0.025, 'metal');
      addArms(model, '#f59dc4', '#f2cf59', 0.46, 0.2, 0.34, 0.64, 'satin', 'satin');
      addMesh(model, sphere, '#f59dc4', 0, 0.69, 0.015, 0.175, 0.16, 0.16, 'satin');
      addMesh(model, cone, '#f59dc4', 0, 0.9, -0.04, 0.048, 0.2, 0.048, 'satin').rotation.x = -0.65;
      addCuteEyes(model, 0.68, 0.168, 0.06, 0.022, '#1d222b', '#ff80ab', undefined, true);
    } else if (form === 'frieza') {
      addLegs(model, '#eef0f8', '#7c45b5', 0.072, 0.125, 'gloss');
      addMesh(model, cylinder, '#f2f4fa', 0, 0.4, 0, 0.15, 0.28, 0.132, 'gloss');
      addMesh(model, sphereLow, '#7c45b5', 0, 0.44, 0.115, 0.085, 0.085, 0.045, 'gloss');
      addMesh(model, dragonTailGeo, '#f2f4fa', 0, 0, 0, 1, 1, 1, 'gloss');
      addArms(model, '#f2f4fa', '#eef0f8', 0.47, 0.17, 0.32, 0.72, 'gloss', 'gloss');
      addMesh(model, sphereLow, '#ff68d4', 0.24, 0.58, 0.14, 0.06, 0.06, 0.06, 'glow', '#ff47be', 1.5);
      addMesh(model, sphere, '#f2f4fa', 0, 0.695, 0.015, 0.162, 0.162, 0.155, 'gloss');
      addMesh(model, sphere, '#7c45b5', 0, 0.77, -0.005, 0.13, 0.095, 0.135, 'gloss');
      addCuteEyes(model, 0.68, 0.162, 0.058, 0.024, '#e63858', '', undefined, false);
    } else if (form === 'broly') {
      addLegs(model, '#222630', '#5e4429', 0.085, 0.125, 'matte');
      addMesh(model, cylinder, skin, 0, 0.42, 0, 0.185, 0.3, 0.16, 'skin');
      addMesh(model, cylinder, '#b82e38', 0, 0.31, 0, 0.19, 0.065, 0.165, 'satin');
      addMesh(model, thinTorus, '#ffd259', 0, 0.54, 0.01, 0.15, 0.15, 0.18, 'metal').rotation.x = Math.PI / 2;
      addArms(model, skin, '#d93d47', 0.49, 0.21, 0.36, 0.68, 'skin', 'satin');
      addMesh(model, sphere, skin, 0, 0.71, 0.015, 0.172, 0.162, 0.158, 'skin');
      addBrolyHair(model, '#80ff66', 0.76, 'glow', '#4ee848', 0.88);
      addHaloRing(model, '#8cff6e', 0.64, -0.15, 0.38, true);
      addCuteEyes(model, 0.695, 0.168, 0.062, 0.024, '#f2fff0', '', undefined, false);
    } else {
      const veg = form === 'vegito';
      addLegs(model, '#2b4fa8', '#f2f4fa', 0.076, 0.125, 'satin');
      addMesh(model, cylinder, '#2b4fa8', 0, 0.4, 0, 0.165, 0.29, 0.145, 'satin');
      if (veg) {
        addMesh(model, unitBox, '#f27830', 0, 0.44, 0.138, 0.14, 0.18, 0.03, 'satin');
        for (const side of [-1, 1]) addMesh(model, sphereLow, '#ffd954', side * 0.165, 0.65, 0.02, 0.024, 0.024, 0.024, 'metal');
      } else {
        addMesh(model, unitBox, '#e8bf5a', 0, 0.45, 0.145, 0.2, 0.16, 0.035, 'metal');
      }
      addArms(model, veg ? '#2b4fa8' : '#3658b8', '#f2f4fa', 0.47, 0.18, 0.36, 0.7, 'satin', 'matte');
      addMesh(model, sphere, skin, 0, 0.69, 0.015, 0.164, 0.156, 0.152, 'skin');
      if (veg) {
        addGokuHair(model, '#3ec7ff', 0.74, true, 'glow', '#33b5ff', 0.82);
      } else {
        addVegetaHair(model, '#3ec7ff', 0.74, 'glow', '#33b5ff', 0.85);
      }
      addHaloRing(model, '#66e0ff', 0.62, -0.14, 0.35, true);
      if (veg) addHaloRing(model, '#ffe078', 0.62, -0.14, 0.42, true).rotation.set(0.32, 0.48, 0);
      addCuteEyes(model, 0.675, 0.164, 0.06, 0.026, '#33d1ff', '', undefined, false);
    }
  } else if (form === 'yuji' || form === 'gojo' || form === 'sukuna') {
    if (form === 'gojo') {
      addLegs(model, '#1f2636', '#181d29', 0.075, 0.125, 'matte');
      addMesh(model, cylinder, '#1f2636', 0, 0.4, 0, 0.158, 0.28, 0.138, 'satin');
      addArms(model, '#1f2636', skin, 0.47, 0.175, 0.34, 0.62, 'satin', 'skin');
      addMesh(model, sphere, skin, 0, 0.69, 0.015, 0.164, 0.156, 0.152, 'skin');
      addMesh(model, roundBlock, '#181d29', 0, 0.695, 0.145, 0.22, 0.075, 0.055, 'matte');
      addMesh(model, sphere, '#eef4ff', 0, 0.76, -0.015, 0.172, 0.128, 0.158, 'satin');
      addNarutoHair(model, '#eef4ff', 0.77, 'glow', '#a8d8ff', 0.45);
      addHaloRing(model, '#78d5ff', 0.62, -0.15, 0.36, true);
    } else if (form === 'sukuna') {
      addLegs(model, '#222026', '#2b2226', 0.076, 0.125, 'matte');
      addMesh(model, cylinder, '#f2ede6', 0, 0.4, 0, 0.162, 0.28, 0.14, 'satin');
      addMesh(model, cylinder, '#242026', 0, 0.32, 0, 0.166, 0.052, 0.145, 'matte');
      addArms(model, '#f2ede6', skin, 0.47, 0.18, 0.36, 0.66, 'satin', 'skin');
      addMesh(model, sphere, skin, 0, 0.69, 0.015, 0.164, 0.156, 0.152, 'skin');
      addVegetaHair(model, '#f27885', 0.745, 'satin');
      addHaloRing(model, '#e63e4a', 0.62, -0.16, 0.38, true);
      addCuteEyes(model, 0.675, 0.164, 0.06, 0.025, '#e63e4a', '', undefined, false);
    } else {
      addLegs(model, '#22293d', '#c93838', 0.075, 0.125, 'matte');
      addMesh(model, cylinder, '#22293d', 0, 0.39, 0, 0.158, 0.27, 0.138, 'satin');
      addMesh(model, thinTorus, '#d93d47', 0, 0.54, 0.01, 0.14, 0.14, 0.15, 'matte').rotation.x = Math.PI / 2;
      addArms(model, '#22293d', skin, 0.47, 0.175, 0.34, 0.68, 'satin', 'skin');
      addMesh(model, sphereLow, '#54c8ff', 0.24, 0.56, 0.14, 0.065, 0.065, 0.065, 'glow', '#38a8ff', 1.45);
      addMesh(model, sphere, skin, 0, 0.69, 0.015, 0.164, 0.156, 0.152, 'skin');
      addGohanHair(model, '#f27885', 0.74, false, 'satin');
      addCuteEyes(model, 0.675, 0.164, 0.06, 0.026, '#4d322b', '', undefined, true);
    }
  } else if (form === 'tanjiro' || form === 'nezuko' || form === 'rengoku') {
    if (form === 'nezuko') {
      addLegs(model, '#f2e8dc', '#d9587a', 0.072, 0.115, 'matte');
      addMesh(model, aoDaiSkirtGeo, '#f59ab8', 0, 0.2, 0, 0.96, 0.98, 0.88, 'satin');
      addMesh(model, cylinder, '#2b2024', 0, 0.42, 0, 0.14, 0.24, 0.115, 'matte');
      addArms(model, '#f59ab8', skin, 0.48, 0.16, 0.32, 0.56, 'satin', 'skin');
      addMesh(model, sphere, skin, 0, 0.69, 0.015, 0.164, 0.156, 0.152, 'skin');
      addMesh(model, cylinder, '#45a852', 0, 0.632, 0.168, 0.024, 0.11, 0.024, 'satin').rotation.z = Math.PI / 2;
      addSakuraHair(model, '#241c24', 0.745);
      addCuteEyes(model, 0.68, 0.164, 0.06, 0.028, '#ff7aa8', '#f79ab4', undefined, false);
    } else if (form === 'rengoku') {
      addLegs(model, '#242026', '#242026', 0.076, 0.125, 'matte');
      addMesh(model, capeGeo, '#f5efe6', 0, 0.16, -0.03, 1.12, 1.15, 1.06, 'matte');
      addMesh(model, cylinder, '#242026', 0, 0.4, 0, 0.162, 0.28, 0.142, 'satin');
      addArms(model, '#f5efe6', skin, 0.47, 0.18, 0.34, 0.64, 'matte', 'skin');
      addAnimeKatana(model, 0.24, 0.44, 0.05, -0.3, '#ff6838', '#f5efe6');
      addMesh(model, sphere, skin, 0, 0.69, 0.015, 0.164, 0.156, 0.152, 'skin');
      addBrolyHair(model, '#ffcf48', 0.745, 'glow', '#ff6424', 0.65);
      addHaloRing(model, '#ff8a38', 0.62, -0.15, 0.36, true);
      addCuteEyes(model, 0.675, 0.164, 0.06, 0.027, '#ff6424', '', undefined, true);
    } else {
      addLegs(model, '#242228', '#242228', 0.075, 0.125, 'matte');
      addMesh(model, cylinder, '#2e7d62', 0, 0.4, 0, 0.16, 0.28, 0.14, 'satin');
      addMesh(model, cylinder, '#1f2226', 0, 0.4, 0, 0.156, 0.28, 0.136, 'satin');
      addArms(model, '#2e7d62', skin, 0.47, 0.175, 0.34, 0.62, 'satin', 'skin');
      addAnimeKatana(model, 0.24, 0.42, 0.06, -0.32, '#242933', '#242933');
      addMesh(model, sphere, skin, 0, 0.69, 0.015, 0.164, 0.156, 0.152, 'skin');
      addGohanHair(model, '#5e2428', 0.74, false, 'matte');
      addCuteEyes(model, 0.675, 0.164, 0.06, 0.027, '#8f2e36', '', undefined, true);
    }
  } else if (form === 'denji' || form === 'makima') {
    if (form === 'makima') {
      addLegs(model, '#20222b', '#1b1d24', 0.072, 0.125, 'matte');
      addMesh(model, cylinder, '#f2f0eb', 0, 0.42, 0, 0.148, 0.26, 0.128, 'satin');
      addMesh(model, unitBox, '#1f222b', 0, 0.42, 0.132, 0.032, 0.2, 0.02, 'matte');
      addArms(model, '#f2f0eb', skin, 0.47, 0.165, 0.32, 0.56, 'satin', 'skin');
      addMesh(model, sphere, skin, 0, 0.69, 0.015, 0.162, 0.155, 0.15, 'skin');
      addSakuraHair(model, '#d65e4c', 0.745);
      addHaloRing(model, '#ff594a', 0.64, -0.15, 0.34, true);
      addCuteEyes(model, 0.678, 0.164, 0.06, 0.026, '#f2a838', '', undefined, true);
    } else {
      addLegs(model, '#20222b', '#c93838', 0.075, 0.125, 'matte');
      addMesh(model, cylinder, '#f2f0eb', 0, 0.4, 0, 0.158, 0.27, 0.138, 'satin');
      addMesh(model, unitBox, '#20222b', 0, 0.42, 0.14, 0.034, 0.18, 0.02, 'matte');
      addArms(model, '#f2f0eb', '#ff6f38', 0.47, 0.175, 0.36, 0.64, 'satin', 'metal');
      addMesh(model, unitBox, '#ff6f38', 0.24, 0.48, 0.16, 0.06, 0.06, 0.32, 'metal');
      addMesh(model, sphere, '#ff6f38', 0, 0.69, 0.015, 0.165, 0.155, 0.158, 'metal');
      addMesh(model, unitBox, '#d9dfe6', 0, 0.76, 0.18, 0.042, 0.06, 0.26, 'metal');
      addCuteEyes(model, 0.69, 0.17, 0.058, 0.024, '#ffe066', '', undefined, false);
    }
  } else if (form === 'cloud_ff' || form === 'kratos' || form === 'wukong') {
    if (form === 'cloud_ff') {
      addLegs(model, '#202636', '#4a3524', 0.076, 0.125, 'matte');
      addMesh(model, cylinder, '#2e3854', 0, 0.4, 0, 0.162, 0.28, 0.142, 'satin');
      addMesh(model, sphereLow, '#6b7899', -0.19, 0.51, 0, 0.088, 0.07, 0.085, 'metal');
      addArms(model, skin, '#242933', 0.47, 0.178, 0.34, 0.6, 'skin', 'matte');
      const buster = new Group();
      buster.position.set(0.02, 0.52, -0.17);
      buster.rotation.z = -0.58;
      addMesh(buster, unitBox, '#3a4252', 0, 0.05, 0, 0.11, 0.58, 0.03, 'metal');
      addMesh(buster, sphereLow, '#59e8a8', 0, -0.18, 0.02, 0.025, 0.025, 0.025, 'glow', '#42e8a8', 1.3);
      model.add(buster);
      addMesh(model, sphere, skin, 0, 0.69, 0.015, 0.164, 0.156, 0.152, 'skin');
      addGokuHair(model, '#ffe066', 0.745, true, 'satin');
      addCuteEyes(model, 0.675, 0.164, 0.06, 0.026, '#3eb5ff', '', undefined, false);
    } else if (form === 'kratos') {
      addLegs(model, '#4a3b2c', '#5e442c', 0.082, 0.125, 'matte');
      addMesh(model, cylinder, skin, 0, 0.41, 0, 0.18, 0.29, 0.156, 'skin');
      addMesh(model, unitBox, '#c93838', -0.02, 0.43, 0.15, 0.08, 0.28, 0.02, 'satin').rotation.z = 0.5;
      addArms(model, skin, '#5e442c', 0.48, 0.2, 0.36, 0.64, 'skin', 'matte');
      addAnimeKatana(model, 0.26, 0.46, 0.06, -0.25, '#8cf2ff', '#5e442c');
      addMesh(model, sphere, skin, 0, 0.7, 0.015, 0.168, 0.16, 0.155, 'skin');
      addMesh(model, sphereLow, '#3b2c24', 0, 0.615, 0.145, 0.095, 0.068, 0.062, 'matte');
      addMesh(model, unitBox, '#c93838', -0.075, 0.72, 0.162, 0.036, 0.12, 0.015, 'satin');
      addCuteEyes(model, 0.685, 0.166, 0.06, 0.024, '#242026', '', undefined, false);
    } else {
      addLegs(model, '#5e3424', '#f2be42', 0.078, 0.125, 'metal');
      addMesh(model, capeGeo, '#c9322c', 0, 0.16, -0.03, 1.15, 1.18, 1.08, 'satin');
      addMesh(model, roundBlock, '#f2be42', 0, 0.42, 0, 0.29, 0.26, 0.22, 'metal');
      addArms(model, '#f2be42', '#e0985c', 0.47, 0.19, 0.36, 0.68, 'metal', 'skin');
      addMesh(model, cylinder, '#d9382e', 0.26, 0.56, 0.08, 0.024, 0.85, 0.024, 'metal').rotation.z = -0.18;
      addMesh(model, cylinder, '#ffd954', 0.33, 0.94, 0.08, 0.032, 0.12, 0.032, 'glow', '#ffcf48', 1.2).rotation.z = -0.18;
      addMesh(model, sphere, '#e6b88a', 0, 0.7, 0.015, 0.168, 0.158, 0.155, 'skin');
      addMesh(model, thinTorus, '#ffd954', 0, 0.77, 0.015, 0.17, 0.17, 0.12, 'glow', '#ffcf48', 0.8).rotation.x = Math.PI / 2 - 0.1;
      for (const side of [-1, 1]) {
        addMesh(model, cone, '#ff4d42', side * 0.11, 0.98, -0.04, 0.026, 0.34, 0.022, 'glow', '#ff5938', 0.85).rotation.set(-0.6, 0, -side * 0.36);
      }
      addHaloRing(model, '#ffe066', 0.64, -0.16, 0.38, true);
      addCuteEyes(model, 0.685, 0.166, 0.06, 0.026, '#ffbd2e', '', undefined, false);
    }
  } else if (form === 'block_miner' || form === 'plumber_hero' || form === 'speed_hog' || form === 'elf_link' || form === 'cyber_hunter') {
    if (form === 'block_miner') {
      addLegs(model, '#3b579c', '#525a66', 0.075, 0.125, 'matte');
      addMesh(model, unitBox, '#4bb3c4', 0, 0.4, 0, 0.3, 0.27, 0.2, 'matte');
      addMesh(model, unitBox, skin, 0, 0.7, 0, 0.29, 0.27, 0.27, 'skin');
      addMesh(model, unitBox, '#523424', 0, 0.81, -0.02, 0.305, 0.1, 0.285, 'matte');
      addMesh(model, unitBox, '#2b3240', -0.065, 0.69, 0.14, 0.045, 0.045, 0.015, 'matte');
      addMesh(model, unitBox, '#2b3240', 0.065, 0.69, 0.14, 0.045, 0.045, 0.015, 'matte');
      addMesh(model, unitBox, '#7a5233', 0.23, 0.52, 0.06, 0.032, 0.42, 0.032, 'matte').rotation.z = -0.35;
      addMesh(model, unitBox, '#80e8f5', 0.3, 0.72, 0.06, 0.22, 0.055, 0.04, 'metal').rotation.z = -0.35;
    } else if (form === 'plumber_hero') {
      addLegs(model, '#2c5fb8', '#663c24', 0.076, 0.125, 'satin');
      addMesh(model, cylinder, '#e04038', 0, 0.43, 0, 0.16, 0.22, 0.14, 'satin');
      addMesh(model, cylinder, '#2c5fb8', 0, 0.34, 0, 0.166, 0.16, 0.146, 'satin');
      for (const bx of [-0.065, 0.065]) addMesh(model, sphereLow, '#ffd659', bx, 0.41, 0.14, 0.022, 0.022, 0.018, 'metal');
      addArms(model, '#e04038', '#fff8f0', 0.46, 0.175, 0.34, 0.72, 'satin', 'matte');
      addMesh(model, sphere, skin, 0, 0.69, 0.015, 0.168, 0.158, 0.155, 'skin');
      addMesh(model, sphere, '#472a1d', 0, 0.625, 0.165, 0.075, 0.028, 0.035, 'matte');
      addMesh(model, sphere, '#e04038', 0, 0.77, -0.01, 0.18, 0.12, 0.165, 'satin');
      addMesh(model, unitBox, '#e04038', 0, 0.765, 0.155, 0.24, 0.038, 0.14, 'satin');
      addMesh(model, sphereLow, '#ffffff', 0, 0.81, 0.155, 0.048, 0.048, 0.02, 'satin');
      addCuteEyes(model, 0.68, 0.166, 0.062, 0.025, '#2b63bd', '#f5988c', '#e6a682', false);
    } else if (form === 'speed_hog') {
      for (const side of [-1, 1]) {
        addMesh(model, roundBlock, '#e03e3b', side * 0.088, 0.185, 0.06, 0.12, 0.08, 0.165, 'gloss');
        addMesh(model, unitBox, '#ffffff', side * 0.088, 0.19, 0.08, 0.125, 0.022, 0.06, 'matte');
      }
      addMesh(model, sphere, '#3a78eb', 0, 0.39, -0.01, 0.168, 0.19, 0.155, 'satin');
      addMesh(model, sphere, '#f2cc9d', 0, 0.39, 0.085, 0.11, 0.135, 0.09, 'matte');
      addArms(model, '#f2cc9d', '#ffffff', 0.45, 0.165, 0.36, 0.65, 'skin', 'matte');
      addMesh(model, sphere, '#3a78eb', 0, 0.69, 0.015, 0.192, 0.172, 0.175, 'satin');
      addSonicQuills(model, '#2c62d4', 0.72);
      addMesh(model, thinTorus, '#ffd954', 0.29, 0.56, 0.04, 0.095, 0.095, 0.06, 'glow', '#ffbe38', 1.2);
      addCuteEyes(model, 0.69, 0.178, 0.062, 0.032, '#1f232c', '', '#1d1d24', true);
    } else if (form === 'elf_link') {
      addLegs(model, '#f4eedd', '#6e4429', 0.074, 0.125, 'matte');
      addMesh(model, cylinder, '#3fa364', 0, 0.4, 0, 0.158, 0.28, 0.14, 'satin');
      addMesh(model, cylinder, '#6b4227', 0, 0.32, 0, 0.162, 0.045, 0.144, 'satin');
      addArms(model, '#3fa364', skin, 0.47, 0.175, 0.38, 0.3, 'satin', 'skin');
      addMesh(model, gem, '#4778d9', -0.22, 0.43, 0.11, 0.11, 0.16, 0.038, 'metal');
      addMesh(model, gem, '#f2c95c', -0.22, 0.43, 0.14, 0.055, 0.08, 0.025, 'metal');
      addAnimeKatana(model, 0.24, 0.42, 0.05, -0.18, '#eaf3fa', '#3b66c4');
      addMesh(model, sphere, skin, 0, 0.69, 0.015, 0.162, 0.155, 0.15, 'skin');
      for (const side of [-1, 1]) {
        addMesh(model, cone, skin, side * 0.19, 0.68, 0, 0.035, 0.12, 0.03, 'skin').rotation.z = -side * 1.25;
      }
      addMesh(model, cone, '#368f56', 0, 0.88, -0.05, 0.18, 0.28, 0.18, 'matte').rotation.x = -0.35;
      addCuteEyes(model, 0.675, 0.162, 0.06, 0.026, '#2f70cf', '#f2958c', undefined, true);
    } else {
      addLegs(model, '#24303e', '#3ae3d5', 0.076, 0.125, 'metal');
      addMesh(model, roundBlock, '#2b394a', 0, 0.42, 0, 0.3, 0.27, 0.21, 'metal');
      addMesh(model, unitBox, '#3ae3d5', 0, 0.45, 0.11, 0.16, 0.04, 0.02, 'glow', '#3ae3d5', 1.3);
      for (const side of [-1, 1]) {
        addMesh(model, sphereLow, '#ff68a8', side * 0.19, 0.515, 0, 0.078, 0.065, 0.078, 'glow', '#ff599e', 0.9);
      }
      addArms(model, '#384b61', '#3ae3d5', 0.47, 0.19, 0.35, 0.62, 'metal', 'glow');
      addMesh(model, unitBox, '#283645', 0.25, 0.54, 0.14, 0.048, 0.075, 0.22, 'metal');
      addMesh(model, sphereLow, '#7ef7ff', 0.25, 0.54, 0.26, 0.032, 0.032, 0.032, 'glow', '#42e8ff', 1.5);
      addMesh(model, sphere, '#dce8f2', 0, 0.72, 0, 0.185, 0.175, 0.178, 'gloss');
      addMesh(model, roundBlock, '#182433', 0, 0.71, 0.13, 0.22, 0.095, 0.08, 'gloss');
      addMesh(model, unitBox, '#ff66aa', 0, 0.71, 0.178, 0.18, 0.024, 0.016, 'glow', '#ff55a3', 1.5);
      addHaloRing(model, '#3ae3d5', 0.68, -0.15, 0.3, true);
    }
  }

  return model;
}

const pipFaces: ReadonlyArray<ReadonlyArray<readonly [number, number]>> = [
  [[0, 0]],
  [[1, 1], [-1, -1]],
  [[1, 1], [0, 0], [-1, -1]],
  [[1, 1], [-1, -1], [-1, 1], [1, -1]],
  [[1, 1], [-1, -1], [-1, 1], [1, -1], [0, 0]],
  [[-1, -1], [-1, 0], [-1, 1], [1, -1], [1, 0], [1, 1]],
];

function drawPipShape(ctx: CanvasRenderingContext2D, skinId: string, px: number, py: number, size: number) {
  ctx.beginPath();
  if (skinId === 'circuit') {
    for (let i = 0; i < 6; i++) {
      const a = (Math.PI / 3) * i - Math.PI / 6;
      const x = px + Math.cos(a) * size;
      const y = py + Math.sin(a) * size;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
  } else if (skinId === 'nova') {
    for (let i = 0; i < 8; i++) {
      const a = (Math.PI / 4) * i - Math.PI / 2;
      const r = i % 2 === 0 ? size * 1.25 : size * 0.42;
      const x = px + Math.cos(a) * r;
      const y = py + Math.sin(a) * r;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
  } else if (skinId === 'frost' || skinId === 'jade') {
    ctx.moveTo(px, py - size * 1.2);
    ctx.lineTo(px + size * 0.92, py);
    ctx.lineTo(px, py + size * 1.2);
    ctx.lineTo(px - size * 0.92, py);
    ctx.closePath();
  } else if (skinId === 'sun') {
    ctx.arc(px, py, size * 0.88, 0, Math.PI * 2);
  } else if (skinId === 'void') {
    ctx.arc(px, py, size * 0.95, 0, Math.PI * 2);
  } else if (skinId === 'chakra' || skinId === 'dragon_orb' || skinId === 'shenron_gold' || skinId === 'galaxy_crown') {
    for (let i = 0; i < 10; i++) {
      const a = (Math.PI / 5) * i - Math.PI / 2;
      const r = i % 2 === 0 ? size * 1.18 : size * 0.48;
      const x = px + Math.cos(a) * r;
      const y = py + Math.sin(a) * r;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
  } else if (skinId === 'arcade') {
    ctx.rect(px - size * 0.85, py - size * 0.85, size * 1.7, size * 1.7);
  } else if (skinId === 'compass_sea') {
    ctx.moveTo(px, py - size * 1.25);
    ctx.lineTo(px + size * 0.4, py - size * 0.4);
    ctx.lineTo(px + size * 1.25, py);
    ctx.lineTo(px + size * 0.4, py + size * 0.4);
    ctx.lineTo(px, py + size * 1.25);
    ctx.lineTo(px - size * 0.4, py + size * 0.4);
    ctx.lineTo(px - size * 1.25, py);
    ctx.lineTo(px - size * 0.4, py - size * 0.4);
    ctx.closePath();
  } else {
    ctx.arc(px, py, size, 0, Math.PI * 2);
  }
}

function createDieFaceTextures(skin: DiceSkin, pips: ReadonlyArray<readonly [number, number]>, faceIndex: number) {
  const S = 512;
  const C = S / 2;
  const spread = 112;
  const pipSize = faceIndex === 0 ? 44 : 34;

  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = colorCanvas.height = S;
  const ctx = colorCanvas.getContext('2d')!;

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = bumpCanvas.height = S;
  const btx = bumpCanvas.getContext('2d')!;

  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = roughCanvas.height = S;
  const rtx = roughCanvas.getContext('2d')!;

  const emCanvas = skin.rank >= 3 ? document.createElement('canvas') : null;
  const etx = emCanvas ? emCanvas.getContext('2d')! : null;
  if (emCanvas && etx) {
    emCanvas.width = emCanvas.height = S;
    etx.fillStyle = '#000000';
    etx.fillRect(0, 0, S, S);
  }

  const grad = ctx.createRadialGradient(C - 48, C - 48, 30, C, C, S * 0.78);
  grad.addColorStop(0, skin.color);
  grad.addColorStop(1, skin.id === 'ivory' ? '#e6cca0' : skin.id === 'sun' ? '#8c4c1b' : skin.id === 'jade' ? '#0e4738' : skin.id === 'lacquer' ? '#4a1118' : skin.id === 'frost' ? '#1c4d73' : skin.id === 'circuit' ? '#0a1c2e' : skin.id === 'nova' ? '#24184f' : skin.id === 'chakra' ? '#63230c' : skin.id === 'compass_sea' ? '#0e2c47' : skin.id === 'dragon_orb' ? '#8f310d' : skin.id === 'shenron_gold' ? '#0e3d23' : skin.id === 'sakura_bloom' ? '#c97c99' : skin.id === 'storm_volt' ? '#0d1d3b' : skin.id === 'phoenix_ember' ? '#4d0e0a' : skin.id === 'galaxy_crown' ? '#0b0a22' : skin.id === 'cursed_energy' ? '#120a24' : skin.id === 'haori_lacquer' ? '#112b23' : skin.id === 'chainsaw_blood' ? '#4d0f0c' : skin.id === 'materia_crystal' ? '#0c3b30' : skin.id === 'arcade' ? '#181c38' : '#100c24');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, S, S);

  btx.fillStyle = '#d0d0d0';
  btx.fillRect(0, 0, S, S);

  rtx.fillStyle = skin.id === 'lacquer' || skin.id === 'frost' ? '#303030' : skin.id === 'sun' || skin.id === 'circuit' ? '#585858' : '#707070';
  rtx.fillRect(0, 0, S, S);

  if (skin.id === 'jade') {
    ctx.strokeStyle = 'rgba(182, 255, 210, 0.16)';
    for (let i = 0; i < 8; i++) {
      ctx.lineWidth = 10 + (i % 3) * 8;
      ctx.beginPath();
      ctx.moveTo(0, i * 74);
      ctx.bezierCurveTo(160, i * 62 + 40, 320, i * 72 - 50, S, i * 65 + 20);
      ctx.stroke();
    }
  } else if (skin.id === 'lacquer') {
    ctx.fillStyle = 'rgba(255, 212, 120, 0.22)';
    for (let i = 0; i < 28; i++) {
      const fx = 65 + ((i * 137) % 382);
      const fy = 65 + ((i * 97 + faceIndex * 53) % 382);
      ctx.fillRect(fx, fy, 4 + (i % 5), 4 + ((i + 2) % 4));
    }
  } else if (skin.id === 'nova' || skin.id === 'void') {
    for (let i = 0; i < 42; i++) {
      const sx = 40 + ((i * 113 + faceIndex * 71) % 432);
      const sy = 40 + ((i * 179 + faceIndex * 37) % 432);
      const r = i % 7 === 0 ? 4 : 2;
      ctx.fillStyle = skin.id === 'void' ? 'rgba(255, 168, 240, 0.45)' : 'rgba(240, 226, 255, 0.5)';
      ctx.beginPath();
      ctx.arc(sx, sy, r, 0, Math.PI * 2);
      ctx.fill();
    }
    if (skin.id === 'void') {
      ctx.strokeStyle = 'rgba(218, 114, 255, 0.35)';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.arc(C, C, 170, 0, Math.PI * 2);
      ctx.stroke();
    }
  } else if (skin.id === 'circuit') {
    ctx.strokeStyle = 'rgba(62, 214, 240, 0.32)';
    ctx.lineWidth = 6;
    for (const [dx, dy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]] as const) {
      ctx.beginPath();
      ctx.moveTo(C + dx * 200, C + dy * 145);
      ctx.lineTo(C + dx * 155, C + dy * 145);
      ctx.lineTo(C + dx * 120, C + dy * 110);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(C + dx * 145, C + dy * 200);
      ctx.lineTo(C + dx * 145, C + dy * 165);
      ctx.stroke();
      if (etx) {
        etx.strokeStyle = '#1d738c';
        etx.lineWidth = 5;
        etx.beginPath();
        etx.moveTo(C + dx * 200, C + dy * 145);
        etx.lineTo(C + dx * 155, C + dy * 145);
        etx.stroke();
      }
    }
  } else if (skin.id === 'frost') {
    ctx.strokeStyle = 'rgba(220, 250, 255, 0.3)';
    ctx.lineWidth = 5;
    for (let i = 0; i < 6; i++) {
      const a = (Math.PI / 3) * i;
      ctx.beginPath();
      ctx.moveTo(C, C);
      ctx.lineTo(C + Math.cos(a) * 185, C + Math.sin(a) * 185);
      ctx.stroke();
    }
  } else if (skin.id === 'sun') {
    ctx.strokeStyle = 'rgba(255, 232, 148, 0.32)';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(C, C, 178, 0, Math.PI * 2);
    ctx.stroke();
    for (let i = 0; i < 16; i++) {
      const a = (Math.PI / 8) * i;
      ctx.beginPath();
      ctx.moveTo(C + Math.cos(a) * 148, C + Math.sin(a) * 148);
      ctx.lineTo(C + Math.cos(a) * 182, C + Math.sin(a) * 182);
      ctx.stroke();
    }
  }

  ctx.strokeStyle = skin.trim;
  ctx.lineWidth = 18;
  ctx.beginPath();
  ctx.roundRect(42, 42, S - 84, S - 84, 52);
  ctx.stroke();

  ctx.strokeStyle = skin.rank >= 4 ? 'rgba(255,255,255,0.45)' : 'rgba(255,245,214,0.35)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.roundRect(62, 62, S - 124, S - 124, 38);
  ctx.stroke();

  btx.strokeStyle = '#ffffff';
  btx.lineWidth = 16;
  btx.beginPath();
  btx.roundRect(42, 42, S - 84, S - 84, 52);
  btx.stroke();

  for (const [cx, cy] of [[78, 78], [S - 78, 78], [78, S - 78], [S - 78, S - 78]] as const) {
    ctx.fillStyle = skin.trim;
    ctx.beginPath();
    ctx.arc(cx, cy, 8, 0, Math.PI * 2);
    ctx.fill();
  }

  if (faceIndex === 0) {
    ctx.strokeStyle = skin.trim;
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(C, C, 84, 0, Math.PI * 2);
    ctx.stroke();
    if (skin.id === 'sun') {
      for (let i = 0; i < 12; i++) {
        const a = (Math.PI / 6) * i;
        ctx.fillStyle = skin.ink;
        ctx.beginPath();
        ctx.moveTo(C + Math.cos(a) * 62, C + Math.sin(a) * 62);
        ctx.lineTo(C + Math.cos(a + 0.14) * 96, C + Math.sin(a + 0.14) * 96);
        ctx.lineTo(C + Math.cos(a - 0.14) * 96, C + Math.sin(a - 0.14) * 96);
        ctx.closePath();
        ctx.fill();
      }
    }
  }

  for (const [x, y] of pips) {
    const px = C + x * spread;
    const py = C + y * spread;

    ctx.fillStyle = 'rgba(0, 0, 0, 0.32)';
    drawPipShape(ctx, skin.id, px + 3, py + 4, pipSize + 5);
    ctx.fill();

    ctx.fillStyle = skin.id === 'ivory' && faceIndex === 0 ? '#a8332c' : skin.ink;
    drawPipShape(ctx, skin.id, px, py, pipSize);
    ctx.fill();

    ctx.strokeStyle = skin.trim;
    ctx.lineWidth = 4;
    drawPipShape(ctx, skin.id, px, py, pipSize + 4);
    ctx.stroke();

    if (skin.id === 'void') {
      ctx.fillStyle = '#18102d';
      ctx.beginPath();
      ctx.arc(px, py, pipSize * 0.44, 0, Math.PI * 2);
      ctx.fill();
    }

    btx.fillStyle = '#202020';
    drawPipShape(btx, skin.id, px, py, pipSize + 4);
    btx.fill();

    rtx.fillStyle = '#202020';
    drawPipShape(rtx, skin.id, px, py, pipSize + 4);
    rtx.fill();

    if (etx) {
      etx.fillStyle = skin.ink;
      drawPipShape(etx, skin.id, px, py, pipSize - 2);
      etx.fill();
    }
  }

  const map = new CanvasTexture(colorCanvas);
  map.colorSpace = SRGBColorSpace;
  map.anisotropy = 4;

  const bumpMap = new CanvasTexture(bumpCanvas);
  const roughnessMap = new CanvasTexture(roughCanvas);
  const emissiveMap = emCanvas ? new CanvasTexture(emCanvas) : null;
  if (emissiveMap) emissiveMap.colorSpace = SRGBColorSpace;

  return { map, bumpMap, roughnessMap, emissiveMap };
}

export function diceMaterial(skin: DiceSkin) {
  const faces = pipFaces.map((pips, faceIndex) => {
    const { map, bumpMap, roughnessMap, emissiveMap } = createDieFaceTextures(skin, pips, faceIndex);
    return new MeshPhysicalMaterial({
      map,
      bumpMap,
      bumpScale: 0.032,
      roughnessMap,
      roughness: skin.id === 'ivory' ? 0.42 : skin.id === 'jade' ? 0.28 : skin.id === 'lacquer' ? 0.16 : skin.id === 'frost' ? 0.18 : 0.3,
      metalness: skin.id === 'sun' ? 0.62 : skin.id === 'circuit' ? 0.45 : skin.id === 'void' ? 0.35 : 0.08,
      clearcoat: skin.id === 'lacquer' || skin.id === 'frost' || skin.id === 'jade' ? 1 : 0.65,
      clearcoatRoughness: skin.id === 'lacquer' ? 0.06 : 0.16,
      emissive: emissiveMap ? skin.ink : '#000000',
      emissiveMap: emissiveMap ?? undefined,
      emissiveIntensity: emissiveMap ? (0.38 + (skin.rank / 8) * 0.52) : 0,
    });
  });
  return [faces[2], faces[3], faces[0], faces[5], faces[1], faces[4]];
}

export function diceModel(skin: DiceSkin) {
  return new Mesh(roundedDie, diceMaterial(skin));
}

export function petModel(item: Pet) {
  const model = new Group();
  const f = item.petForm;
  const trim = rankTrim[Math.min(rankTrim.length - 1, Math.max(0, item.rank))];
  const cream = '#fff3db';

  if (f === 'pup') {
    addMesh(model, sphere, '#e6be8a', 0, 0.24, 0, 0.16, 0.145, 0.175, 'matte');
    addMesh(model, sphere, cream, 0, 0.22, 0.08, 0.105, 0.095, 0.09, 'matte');
    addMesh(model, sphere, '#e6be8a', 0, 0.42, 0.05, 0.145, 0.132, 0.14, 'matte');
    for (const side of [-1, 1]) {
      addMesh(model, sphereLow, '#a67446', side * 0.145, 0.4, 0.02, 0.048, 0.095, 0.055, 'matte').rotation.z = side * 0.35;
      addMesh(model, sphereLow, cream, side * 0.075, 0.12, 0.065, 0.048, 0.038, 0.062, 'matte');
    }
    addMesh(model, thinTorus, '#e05046', 0, 0.32, 0.02, 0.11, 0.11, 0.14, 'satin').rotation.x = Math.PI / 2;
    addMesh(model, sphereLow, '#ffd954', 0, 0.28, 0.135, 0.03, 0.03, 0.03, 'metal');
    addMesh(model, sphereLow, '#e6be8a', 0, 0.31, -0.175, 0.045, 0.085, 0.045, 'matte').rotation.x = -0.6;
    addCuteEyes(model, 0.43, 0.172, 0.055, 0.024, '#1f232c', '#f5988c', '#242024', false, -0.028, 0.018);
  } else if (f === 'cat') {
    addMesh(model, sphere, '#f7f0df', 0, 0.25, 0, 0.155, 0.155, 0.15, 'gloss');
    addMesh(model, sphere, '#f7f0df', 0, 0.43, 0.02, 0.142, 0.13, 0.136, 'gloss');
    for (const side of [-1, 1]) {
      addMesh(model, cone, '#f7f0df', side * 0.095, 0.57, 0.015, 0.05, 0.11, 0.04, 'gloss').rotation.z = -side * 0.28;
      addMesh(model, cone, '#f59ab0', side * 0.095, 0.56, 0.038, 0.028, 0.068, 0.02, 'matte').rotation.z = -side * 0.28;
    }
    addMesh(model, thinTorus, '#d93d34', 0, 0.33, 0.02, 0.115, 0.115, 0.14, 'satin').rotation.x = Math.PI / 2;
    addMesh(model, sphereLow, '#ffd654', 0, 0.29, 0.14, 0.038, 0.038, 0.038, 'metal');
    addMesh(model, cylinder, '#f7f0df', 0.15, 0.38, 0.06, 0.038, 0.15, 0.038, 'gloss').rotation.z = -0.3;
    addCuteEyes(model, 0.43, 0.148, 0.054, 0.023, '#222026', '#f79ab4', '#e07a96', true, -0.022, 0.012);
  } else if (f === 'slime') {
    addMesh(model, sphere, '#5ce0c6', 0, 0.26, 0, 0.22, 0.19, 0.22, 'glass', '#3cc2ad', 0.45);
    addMesh(model, sphere, '#b8fff0', 0, 0.24, 0, 0.13, 0.11, 0.13, 'glow', '#5ce0c6', 0.85);
    addMesh(model, cone, '#ffd866', 0, 0.47, 0, 0.06, 0.09, 0.06, 'metal');
    addCuteEyes(model, 0.28, 0.21, 0.065, 0.026, '#143832', '#ff9ec2', undefined, true);
  } else if (f === 'owl') {
    addMesh(model, sphere, '#a8b8e8', 0, 0.3, 0, 0.165, 0.19, 0.155, 'matte');
    addMesh(model, sphere, '#f2f5ff', 0, 0.28, 0.09, 0.115, 0.125, 0.08, 'matte');
    for (const side of [-1, 1]) {
      addMesh(model, sphereLow, '#6b7eb8', side * 0.175, 0.3, -0.02, 0.048, 0.13, 0.085, 'satin').rotation.z = side * 0.32;
      addMesh(model, cone, '#6b7eb8', side * 0.095, 0.5, 0.01, 0.042, 0.09, 0.036, 'satin').rotation.z = -side * 0.4;
    }
    addMesh(model, cone, '#f2b84b', 0, 0.36, 0.165, 0.035, 0.055, 0.03, 'satin').rotation.x = Math.PI / 2;
    addHaloRing(model, '#ffe594', 0.46, -0.1, 0.24, true);
    addCuteEyes(model, 0.39, 0.145, 0.058, 0.028, '#ffcf54', '', undefined, false);
  } else if (f === 'kitsune') {
    addMesh(model, sphere, '#ff9642', 0, 0.26, 0, 0.145, 0.145, 0.16, 'matte');
    addMesh(model, sphere, cream, 0, 0.24, 0.08, 0.095, 0.09, 0.08, 'matte');
    addMesh(model, sphere, '#ff9642', 0, 0.44, 0.04, 0.145, 0.128, 0.138, 'matte');
    for (const side of [-1, 1]) {
      addMesh(model, cone, '#ff9642', side * 0.1, 0.59, 0.02, 0.05, 0.14, 0.04, 'matte').rotation.z = -side * 0.28;
      addMesh(model, cone, '#2b2224', side * 0.118, 0.64, 0.02, 0.026, 0.045, 0.024, 'matte').rotation.z = -side * 0.28;
    }
    for (const ang of [-0.55, 0, 0.55]) {
      const tail = addMesh(model, cone, '#ffbb42', Math.sin(ang) * 0.14, 0.34, -0.19, 0.06, 0.28, 0.06, 'glow', '#ff8c24', 0.85);
      tail.rotation.set(-0.55, 0, ang * 0.8);
    }
    addCuteEyes(model, 0.44, 0.168, 0.055, 0.024, '#241c1e', '#ff8e7a', '#1e191e', false, -0.026, 0.02);
  } else if (f === 'thunder') {
    addMesh(model, sphere, '#ffde59', 0, 0.26, 0, 0.155, 0.16, 0.148, 'satin');
    addMesh(model, sphere, '#ffde59', 0, 0.45, 0.02, 0.148, 0.132, 0.14, 'satin');
    for (const side of [-1, 1]) {
      addMesh(model, cone, '#ffde59', side * 0.095, 0.62, 0, 0.042, 0.18, 0.036, 'satin').rotation.z = -side * 0.36;
      addMesh(model, cone, '#242024', side * 0.125, 0.69, 0, 0.024, 0.055, 0.022, 'matte').rotation.z = -side * 0.36;
    }
    addMesh(model, unitBox, '#e8a224', 0.08, 0.32, -0.18, 0.04, 0.28, 0.025, 'glow', '#ffd138', 0.9).rotation.z = -0.5;
    addCuteEyes(model, 0.45, 0.154, 0.056, 0.025, '#1f2026', '#f24b42', '#1f2026', true, -0.022, 0.014);
  } else if (f === 'phoenix') {
    addMesh(model, sphere, '#ff6842', 0, 0.32, 0, 0.145, 0.17, 0.15, 'glow', '#ff5424', 0.65);
    addMesh(model, sphere, '#ffd954', 0, 0.49, 0.03, 0.115, 0.115, 0.11, 'glow', '#ffba38', 0.75);
    for (const side of [-1, 1]) {
      const wing = addMesh(model, cone, '#ff9836', side * 0.22, 0.38, -0.02, 0.1, 0.36, 0.04, 'glow', '#ff6424', 1.0);
      wing.rotation.z = -side * 1.1;
    }
    for (const ang of [-0.4, 0, 0.4]) {
      addMesh(model, cone, '#ffd954', Math.sin(ang) * 0.1, 0.18, -0.18, 0.048, 0.3, 0.035, 'glow', '#ff942e', 1.1).rotation.set(-0.9, 0, ang);
    }
    addMesh(model, cone, '#ffe078', 0, 0.63, -0.02, 0.04, 0.16, 0.04, 'glow', '#ffcf48', 1.2);
    addCuteEyes(model, 0.5, 0.132, 0.045, 0.022, '#fff5b0', '', undefined, false);
  } else if (f === 'gojo_cat') {
    addMesh(model, sphere, '#eef4ff', 0, 0.25, 0, 0.155, 0.15, 0.15, 'gloss');
    addMesh(model, sphere, '#eef4ff', 0, 0.43, 0.02, 0.145, 0.13, 0.138, 'gloss');
    addMesh(model, roundBlock, '#181d29', 0, 0.435, 0.135, 0.2, 0.068, 0.055, 'matte');
    for (const side of [-1, 1]) {
      addMesh(model, cone, '#eef4ff', side * 0.095, 0.57, 0.015, 0.048, 0.11, 0.038, 'gloss').rotation.z = -side * 0.28;
    }
    addHaloRing(model, '#78d5ff', 0.42, -0.08, 0.24, true);
  } else if (f === 'chuntaro') {
    addMesh(model, sphere, '#ffd954', 0, 0.28, 0, 0.15, 0.14, 0.16, 'matte');
    addMesh(model, sphere, '#fff4cf', 0, 0.25, 0.08, 0.1, 0.09, 0.08, 'matte');
    for (const side of [-1, 1]) {
      addMesh(model, sphereLow, '#d9a438', side * 0.155, 0.29, 0, 0.048, 0.085, 0.09, 'matte').rotation.z = side * 0.4;
    }
    addMesh(model, cone, '#f28b3c', 0, 0.29, 0.165, 0.034, 0.055, 0.028, 'satin').rotation.x = Math.PI / 2;
    addCuteEyes(model, 0.32, 0.145, 0.05, 0.02, '#1f232c', '#f5988c', undefined, false);
  } else if (f === 'pochita') {
    addMesh(model, roundBlock, '#ff8a38', 0, 0.26, 0, 0.26, 0.22, 0.3, 'satin');
    addMesh(model, unitBox, '#d9dfe6', 0, 0.32, 0.22, 0.036, 0.05, 0.22, 'metal');
    addMesh(model, thinTorus, '#242228', 0, 0.4, -0.06, 0.065, 0.065, 0.045, 'metal').rotation.y = Math.PI / 2;
    addCuteEyes(model, 0.31, 0.155, 0.056, 0.024, '#1f232c', '#ffad78', undefined, true);
  } else if (f === 'chocobo') {
    addMesh(model, sphere, '#ffd942', 0, 0.25, 0, 0.155, 0.145, 0.175, 'matte');
    addMesh(model, sphere, '#ffd942', 0, 0.44, 0.05, 0.135, 0.125, 0.13, 'matte');
    for (const side of [-1, 1]) {
      addMesh(model, cone, '#f2be2e', side * 0.155, 0.28, -0.02, 0.05, 0.18, 0.04, 'matte').rotation.z = -side * 1.1;
    }
    addMesh(model, cone, '#ff9638', 0, 0.42, 0.18, 0.036, 0.08, 0.032, 'satin').rotation.x = Math.PI / 2;
    addMesh(model, cone, '#ffe078', 0, 0.59, 0.02, 0.032, 0.13, 0.028, 'matte').rotation.x = -0.3;
    addCuteEyes(model, 0.46, 0.165, 0.05, 0.022, '#242026', '', undefined, false);
  } else if (f === 'bunny_cloud') {
    addMesh(model, sphere, '#f5f2ff', 0, 0.25, 0, 0.17, 0.14, 0.17, 'matte');
    addMesh(model, sphere, '#e8f3ff', 0, 0.41, 0.03, 0.145, 0.128, 0.14, 'matte');
    for (const side of [-1, 1]) {
      addMesh(model, sphere, '#f5f2ff', side * 0.08, 0.56, 0.01, 0.042, 0.13, 0.032, 'matte').rotation.z = -side * 0.18;
      addMesh(model, sphere, '#ffd4e6', side * 0.08, 0.555, 0.028, 0.024, 0.085, 0.018, 'matte').rotation.z = -side * 0.18;
    }
    addMesh(model, sphereLow, '#ffffff', 0, 0.26, -0.17, 0.075, 0.075, 0.075, 'matte');
    addMesh(model, sphereLow, '#a8dcff', 0.06, 0.5, 0.08, 0.035, 0.025, 0.025, 'satin');
    addCuteEyes(model, 0.42, 0.16, 0.054, 0.024, '#323859', '#ffabc7', '#f08db1', true, -0.024, 0.014);
  } else if (f === 'corgi') {
    addMesh(model, roundBlock, '#f0a659', 0, 0.24, 0, 0.28, 0.2, 0.34, 'matte');
    addMesh(model, sphere, cream, 0, 0.24, 0.13, 0.11, 0.095, 0.08, 'matte');
    addMesh(model, sphere, '#f0a659', 0, 0.42, 0.08, 0.145, 0.13, 0.14, 'matte');
    for (const side of [-1, 1]) {
      addMesh(model, cone, '#f0a659', side * 0.105, 0.56, 0.05, 0.052, 0.12, 0.04, 'matte').rotation.z = -side * 0.34;
      addMesh(model, sphereLow, cream, side * 0.08, 0.13, 0.08, 0.048, 0.04, 0.06, 'matte');
    }
    addMesh(model, cylinder, '#ffd859', 0, 0.55, 0.08, 0.062, 0.06, 0.062, 'metal');
    addMesh(model, sphereLow, '#ff5266', 0, 0.57, 0.135, 0.02, 0.02, 0.016, 'glow', '#ff4757', 1.1);
    addCuteEyes(model, 0.43, 0.195, 0.054, 0.023, '#1f232c', '#f5988c', '#1f1b1d', false, -0.028, 0.022);
  } else if (f === 'capybara') {
    addMesh(model, roundBlock, '#b8885c', 0, 0.24, 0, 0.32, 0.24, 0.36, 'matte');
    addMesh(model, roundBlock, '#9c6e44', 0, 0.4, 0.08, 0.26, 0.2, 0.26, 'matte');
    for (const side of [-1, 1]) {
      addMesh(model, sphereLow, '#8c6038', side * 0.1, 0.51, 0.02, 0.036, 0.04, 0.03, 'matte');
      addMesh(model, sphereLow, '#24201e', side * 0.068, 0.42, 0.21, 0.018, 0.012, 0.012, 'gloss');
    }
    addMesh(model, sphereLow, '#ff9824', 0, 0.545, 0.08, 0.068, 0.058, 0.068, 'satin');
    addMesh(model, cone, '#45a852', 0.02, 0.61, 0.08, 0.026, 0.05, 0.018, 'matte').rotation.z = -0.6;
  } else if (f === 'pegasus') {
    addMesh(model, roundBlock, '#f5f0ff', 0, 0.26, 0, 0.24, 0.19, 0.32, 'gloss');
    addMesh(model, sphere, '#f5f0ff', 0, 0.45, 0.08, 0.13, 0.12, 0.14, 'gloss');
    addMesh(model, cone, '#ffe078', 0, 0.61, 0.12, 0.028, 0.15, 0.028, 'glow', '#ffd142', 1.35).rotation.x = 0.25;
    for (const side of [-1, 1]) {
      addMesh(model, cone, '#e3d6ff', side * 0.19, 0.38, -0.02, 0.09, 0.32, 0.035, 'glow', '#d2b8ff', 0.85).rotation.z = -side * 1.15;
    }
    addMesh(model, cone, '#ff9cd6', 0, 0.34, -0.2, 0.055, 0.24, 0.055, 'glow', '#ff9cd6', 0.9).rotation.x = -0.8;
    addHaloRing(model, '#ffe594', 0.48, -0.08, 0.28, true);
    addCuteEyes(model, 0.46, 0.2, 0.05, 0.022, '#6b57c4', '#ffb8d9', undefined, false);
  } else if (f === 'bearbrick') {
    const pearl = '#f4f7ff';
    const ice = '#cfeaff';
    const lilac = '#e3d6ff';
    const blush = '#ffd4e9';
    addMesh(model, roundBlock, pearl, 0, 0.145, 0, 0.195, 0.17, 0.145, 'gloss', ice, 0.12);
    addMesh(model, roundBlock, ice, -0.05, 0.055, 0.025, 0.092, 0.068, 0.125, 'gloss');
    addMesh(model, roundBlock, lilac, 0.05, 0.055, 0.025, 0.092, 0.068, 0.125, 'gloss');
    for (const side of [-1, 1]) {
      addMesh(model, roundBlock, lilac, side * 0.11, 0.16, 0.005, 0.048, 0.068, 0.088, 'gloss');
    }
    addMesh(model, roundBlock, blush, -0.11, 0.215, -0.075, 0.072, 0.068, 0.062, 'gloss');
    addMesh(model, roundBlock, pearl, 0, 0.305, 0, 0.225, 0.175, 0.165, 'gloss', lilac, 0.14);
    for (const side of [-1, 1]) {
      const arm = addMesh(model, cylinder, ice, side * 0.115, 0.3, 0.095, 0.042, 0.135, 0.042, 'gloss');
      arm.rotation.set(1.22, -side * 0.42, 0);
      addMesh(model, sphereLow, pearl, side * 0.06, 0.29, 0.155, 0.036, 0.034, 0.036, 'gloss');
    }
    const bouquet = new Group();
    bouquet.position.set(0, 0.31, 0.155);
    bouquet.rotation.x = 0.28;
    addMesh(bouquet, cone, pearl, 0, -0.04, 0, 0.088, 0.15, 0.072, 'gloss').rotation.x = Math.PI;
    for (const [tx, ty, tz, tc] of [
      [-0.034, 0.055, 0.01, blush],
      [0.034, 0.052, 0.01, ice],
      [0, 0.072, -0.01, lilac],
      [-0.014, 0.048, 0.034, '#ffc8e2'],
      [0.016, 0.058, -0.032, '#c8e4ff'],
    ] as const) {
      addMesh(bouquet, sphereLow, tc, tx, ty, tz, 0.032, 0.046, 0.03, 'gloss');
    }
    for (const side of [-1, 1]) {
      addMesh(bouquet, sphereLow, blush, side * 0.032, -0.035, 0.065, 0.03, 0.02, 0.016, 'gloss').rotation.z = side * 0.35;
    }
    addMesh(bouquet, sphereLow, lilac, 0, -0.035, 0.072, 0.015, 0.015, 0.014, 'gloss');
    model.add(bouquet);
    addMesh(model, sphere, pearl, 0, 0.525, 0, 0.188, 0.168, 0.178, 'gloss', blush, 0.1);
    for (const side of [-1, 1]) {
      addMesh(model, sphereLow, lilac, side * 0.155, 0.485, -0.02, 0.052, 0.095, 0.088, 'gloss');
      addMesh(model, sphereLow, '#232836', side * 0.062, 0.515, 0.168, 0.018, 0.02, 0.014, 'gloss');
    }
    addMesh(model, sphereLow, '#d9b5c8', 0, 0.492, 0.176, 0.011, 0.009, 0.009, 'gloss');
    addMesh(model, sphere, ice, 0, 0.59, -0.005, 0.182, 0.105, 0.176, 'gloss');
    addMesh(model, roundBlock, ice, 0, 0.575, 0.145, 0.2, 0.028, 0.115, 'gloss');
    addMesh(model, thinTorus, lilac, 0, 0.625, 0.01, 0.178, 0.178, 0.12, 'gloss').rotation.x = Math.PI / 2 - 0.12;
    addMesh(model, roundBlock, pearl, 0, 0.635, 0.132, 0.22, 0.072, 0.085, 'gloss');
    addMesh(model, roundBlock, ice, 0, 0.635, 0.168, 0.19, 0.05, 0.032, 'glass', '#b8e8ff', 0.35);
    addMesh(model, sphereLow, blush, -0.172, 0.625, 0.03, 0.032, 0.02, 0.018, 'gloss').rotation.y = 1.2;
    addMesh(model, sphereLow, blush, -0.172, 0.625, -0.01, 0.032, 0.02, 0.018, 'gloss').rotation.y = 1.2;
    addMesh(model, sphereLow, lilac, -0.178, 0.625, 0.01, 0.015, 0.015, 0.015, 'gloss');
  } else {
    addMesh(model, dragonTailGeo, '#45e085', 0, 0.08, 0, 0.9, 0.9, 0.9, 'glow', '#2ebf6b', 0.6);
    addMesh(model, sphere, '#45e085', 0, 0.3, 0, 0.155, 0.16, 0.155, 'glow', '#2ebf6b', 0.65);
    addMesh(model, sphere, '#ffe594', 0, 0.3, 0.1, 0.09, 0.1, 0.08, 'satin');
    addMesh(model, sphere, '#45e085', 0, 0.48, 0.04, 0.148, 0.128, 0.145, 'glow', '#2ebf6b', 0.7);
    for (const side of [-1, 1]) {
      addMesh(model, cone, '#ffd954', side * 0.09, 0.64, 0, 0.032, 0.16, 0.032, 'metal').rotation.z = -side * 0.38;
    }
    addHaloRing(model, '#ffe578', 0.38, -0.08, 0.28, true);
    addCuteEyes(model, 0.49, 0.174, 0.056, 0.024, '#ffe866', '', undefined, false);
  }

  if (item.rank >= 4) {
    const aura = addMesh(model, thinTorus, trim, 0, 0.08, 0, 0.24, 0.24, 0.2, 'glow', trim, 0.75);
    aura.rotation.x = Math.PI / 2;
  }
  return model;
}
