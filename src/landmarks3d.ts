import {
  BoxGeometry,
  CatmullRomCurve3,
  ConeGeometry,
  CylinderGeometry,
  Group,
  IcosahedronGeometry,
  LatheGeometry,
  Mesh,
  MeshPhysicalMaterial,
  MeshStandardMaterial,
  OctahedronGeometry,
  Scene,
  SphereGeometry,
  TorusGeometry,
  TubeGeometry,
  Vector2,
  Vector3,
} from 'three';
import type { BufferGeometry, Material, Object3D } from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { hotelLevel } from './data.ts';
import type { Landmark } from './data.ts';
import type { Avatar } from './equipment.ts';

type MatKind = 'matte' | 'satin' | 'wood' | 'stone' | 'metal' | 'rock' | 'water' | 'glass' | 'glow';

const landmarkPalettes: Record<string, readonly [string, string]> = {
  hue: ['#f3d18d', '#a63628'],
  dalat: ['#f5e8cc', '#38745d'],
  cairang: ['#e8b67b', '#248881'],
  hoian: ['#f2bd52', '#8a4430'],
  myson: ['#c46945', '#763626'],
  sapa: ['#e2cb91', '#436e4b'],
  trangan: ['#b6c9b0', '#2b6f6a'],
  hoguom: ['#f4e4bc', '#b64334'],
  buonmathuot: ['#cf9c67', '#6c3e26'],
  tayninh: ['#f0dcb0', '#964b70'],
  saigon: ['#efd0ac', '#b15338'],
};

export function createBoardArt() {
  const geo = {
    box: new BoxGeometry(1, 1, 1),
    rbox: new RoundedBoxGeometry(1, 1, 1, 3, 0.14),
    sphere: new SphereGeometry(1, 16, 12),
    cyl: new CylinderGeometry(1, 1, 1, 20),
    cone: new ConeGeometry(1, 1, 18),
    rock: new IcosahedronGeometry(1, 0),
    hill: new IcosahedronGeometry(1, 1),
    gem: new OctahedronGeometry(1, 0),
    torus: new TorusGeometry(1, 0.16, 10, 24),
    thinTorus: new TorusGeometry(1, 0.085, 10, 28),
    pyramid: (() => {
      const g = new CylinderGeometry(0.18, 1, 1, 4, 1);
      g.rotateY(Math.PI / 4);
      return g;
    })(),
    pagodaRoof: new LatheGeometry([
      new Vector2(0.0, 0.0),
      new Vector2(1.06, 0.0),
      new Vector2(1.08, 0.07),
      new Vector2(0.86, 0.18),
      new Vector2(0.56, 0.42),
      new Vector2(0.32, 0.72),
      new Vector2(0.14, 0.94),
      new Vector2(0.0, 1.0),
    ], 4),
    lotusBase: new LatheGeometry([
      new Vector2(0.0, 0.0),
      new Vector2(0.75, 0.0),
      new Vector2(0.95, 0.16),
      new Vector2(1.0, 0.34),
      new Vector2(0.72, 0.24),
      new Vector2(0.55, 0.38),
      new Vector2(0.0, 0.38),
    ], 12),
    junkSail: new TubeGeometry(
      new CatmullRomCurve3([
        new Vector3(0, 0.05, 0),
        new Vector3(0.09, 0.24, 0),
        new Vector3(0.04, 0.48, 0),
      ]),
      10,
      0.015,
      6,
      false,
    ),
    chamArch: new CylinderGeometry(1, 1, 1, 16, 1, false, 0, Math.PI),
  };

  geo.pagodaRoof.rotateY(Math.PI / 4);
  const ownedGeos = new Set<BufferGeometry>(Object.values(geo));
  const matCache = new Map<string, Material>();

  function getMat(color: string, kind: MatKind = 'satin', emissiveIntensity = 0.9): Material {
    const key = kind === 'glow' ? `${kind}:${color}:${emissiveIntensity}` : `${kind}:${color}`;
    const existing = matCache.get(key);
    if (existing) return existing;
    let mat: Material;
    if (kind === 'water') {
      mat = new MeshPhysicalMaterial({
        color,
        roughness: 0.14,
        metalness: 0.08,
        clearcoat: 0.95,
        clearcoatRoughness: 0.08,
      });
    } else if (kind === 'glass') {
      mat = new MeshPhysicalMaterial({
        color,
        roughness: 0.08,
        metalness: 0.15,
        clearcoat: 1,
        transparent: true,
        opacity: 0.72,
      });
    } else if (kind === 'glow') {
      mat = new MeshStandardMaterial({
        color,
        emissive: color,
        emissiveIntensity,
        roughness: 0.22,
        metalness: 0.06,
      });
    } else if (kind === 'metal') {
      mat = new MeshStandardMaterial({
        color,
        roughness: 0.26,
        metalness: 0.82,
      });
    } else if (kind === 'rock') {
      mat = new MeshStandardMaterial({
        color,
        flatShading: true,
        roughness: 0.86,
        metalness: 0.02,
      });
    } else if (kind === 'wood') {
      mat = new MeshStandardMaterial({
        color,
        roughness: 0.74,
        metalness: 0.03,
      });
    } else if (kind === 'stone') {
      mat = new MeshStandardMaterial({
        color,
        roughness: 0.78,
        metalness: 0.04,
      });
    } else {
      mat = new MeshStandardMaterial({
        color,
        roughness: kind === 'matte' ? 0.82 : 0.44,
        metalness: 0.05,
      });
    }
    matCache.set(key, mat);
    return mat;
  }

  function add(
    parent: Object3D,
    shape: BufferGeometry,
    color: string,
    x: number,
    y: number,
    z: number,
    sx: number,
    sy: number,
    sz: number,
    kind: MatKind = 'satin',
    shadow = true,
    emissiveIntensity = 0.9,
  ) {
    const mesh = new Mesh(shape, getMat(color, kind, emissiveIntensity));
    mesh.position.set(x, y, z);
    mesh.scale.set(sx, sy, sz);
    mesh.castShadow = shadow && kind !== 'water' && kind !== 'glow';
    mesh.receiveShadow = true;
    parent.add(mesh);
    return mesh;
  }

  function group(parent: Object3D, x = 0, y = 0, z = 0) {
    const g = new Group();
    g.position.set(x, y, z);
    parent.add(g);
    return g;
  }

  function stylizedTree(parent: Object3D, x: number, z: number, scale = 0.55, y = 0.07, tint = '#4f8c56', highlight = '#74b362') {
    const t = group(parent, x, y, z);
    t.scale.setScalar(scale);
    add(t, geo.cyl, '#6e472f', 0, 0.28, 0, 0.075, 0.56, 0.075, 'wood');
    add(t, geo.sphere, tint, 0, 0.68, 0, 0.34, 0.28, 0.32, 'matte');
    add(t, geo.sphere, highlight, 0.14, 0.8, 0.08, 0.22, 0.2, 0.22, 'matte');
    add(t, geo.sphere, tint, -0.15, 0.62, -0.07, 0.21, 0.18, 0.2, 'matte');
    return t;
  }

  function pineTree(parent: Object3D, x: number, z: number, scale = 0.6, y = 0.07, tint = '#2e664b') {
    const t = group(parent, x, y, z);
    t.scale.setScalar(scale);
    add(t, geo.cyl, '#6b442c', 0, 0.25, 0, 0.06, 0.5, 0.06, 'wood');
    add(t, geo.cone, tint, 0, 0.56, 0, 0.3, 0.48, 0.3, 'matte');
    add(t, geo.cone, '#3b7d59', 0, 0.82, 0, 0.23, 0.42, 0.23, 'matte');
    add(t, geo.cone, '#4c9468', 0, 1.03, 0, 0.15, 0.3, 0.15, 'matte');
    return t;
  }

  function palmTree(parent: Object3D, x: number, z: number, scale = 0.65, y = 0.07, tilt = 0.24, yaw = 0) {
    const t = group(parent, x, y, z);
    t.rotation.y = yaw;
    t.scale.setScalar(scale);
    let cy = 0;
    let cx = 0;
    for (let i = 0; i < 4; i++) {
      const seg = add(t, geo.cyl, i % 2 ? '#8f643e' : '#7a5233', cx, cy + 0.14, 0, 0.052 - i * 0.007, 0.3, 0.052 - i * 0.007, 'wood');
      seg.rotation.z = -tilt * (0.4 + i * 0.25);
      cx += Math.sin(tilt * (0.4 + i * 0.25)) * 0.22;
      cy += Math.cos(tilt * (0.4 + i * 0.25)) * 0.22;
    }
    const crown = group(t, cx, cy + 0.04, 0);
    for (let i = 0; i < 6; i++) {
      const frond = group(crown);
      frond.rotation.y = (i / 6) * Math.PI * 2;
      const blade = add(frond, geo.sphere, i % 2 ? '#3f9653' : '#57ad5d', 0.28, -0.02, 0, 0.34, 0.045, 0.11, 'matte');
      blade.rotation.z = -0.38;
    }
    add(crown, geo.sphere, '#6e4d29', 0.04, -0.06, 0.04, 0.055, 0.055, 0.055, 'wood');
    add(crown, geo.sphere, '#6e4d29', -0.04, -0.07, -0.03, 0.05, 0.05, 0.05, 'wood');
    return t;
  }

  function pagodaRoof(parent: Object3D, y: number, width: number, depth: number, height: number, color = '#a63628', ridge = '#ecc063') {
    add(parent, geo.box, '#5e3927', 0, y + 0.015, 0, width * 1.12, 0.04, depth * 1.12, 'wood');
    add(parent, geo.pagodaRoof, color, 0, y + 0.02, 0, width * 0.62, height, depth * 0.62, 'satin');
    add(parent, geo.box, ridge, 0, y + height * 0.96, 0, width * 0.26, 0.045, 0.06, 'metal');
    add(parent, geo.sphere, ridge, 0, y + height * 1.05, 0, 0.045, 0.06, 0.045, 'metal');
  }

  function karstRock(parent: Object3D, x: number, z: number, rx: number, ry: number, rz: number, y = 0.07, rockColor = '#6f827c', capColor = '#3f7549') {
    const k = group(parent, x, y, z);
    const rock = add(k, geo.hill, rockColor, 0, ry * 0.44, 0, rx, ry, rz, 'rock');
    rock.rotation.set(0.08, x * 2.1 + z, -0.1);
    const cap = add(k, geo.sphere, capColor, 0, ry * 0.96, 0, rx * 0.72, ry * 0.26, rz * 0.68, 'matte');
    cap.rotation.y = x + z;
    return k;
  }

  function sampanBoat(parent: Object3D, x: number, z: number, yaw: number, size = 1, sail = false, fruit = false, y = 0.14) {
    const boat = group(parent, x, y, z);
    boat.rotation.y = yaw;
    boat.scale.setScalar(size);
    add(boat, geo.hill, '#6d4129', 0, 0, 0, 0.18, 0.095, 0.48, 'wood');
    add(boat, geo.rbox, '#ba8552', 0, 0.055, 0, 0.22, 0.05, 0.54, 'wood');
    if (sail) {
      add(boat, geo.cyl, '#543220', 0, 0.34, 0.02, 0.02, 0.62, 0.02, 'wood');
      const canvas = add(boat, geo.box, '#e8b661', 0.09, 0.36, 0.02, 0.34, 0.42, 0.025, 'matte');
      canvas.rotation.set(0, 0.22, -0.16);
      for (const rib of [-0.12, 0, 0.12]) {
        const batten = add(boat, geo.box, '#8a5c32', 0.09, 0.36 + rib, 0.032, 0.36, 0.018, 0.035, 'wood');
        batten.rotation.set(0, 0.22, -0.16);
      }
      add(boat, geo.sphere, '#ffda78', 0, 0.13, 0.26, 0.035, 0.045, 0.035, 'glow', false, 1.1);
    } else if (fruit) {
      const produce = ['#4f9e46', '#f2a43c', '#e65242', '#e9d34f'];
      for (let i = 0; i < 4; i++) {
        add(boat, geo.sphere, produce[i], (i % 2 ? 0.04 : -0.04), 0.115, -0.14 + i * 0.095, 0.078, 0.062, 0.078, 'satin');
      }
    } else {
      add(boat, geo.rbox, '#8f5f35', 0, 0.13, -0.04, 0.19, 0.1, 0.26, 'wood');
    }
    return boat;
  }

  function buildLandmarkMiniature(landmarkId: string, parent: Group) {
    const spot = group(parent, 0.06, 0.07, -0.14);
    switch (landmarkId) {
      case 'halong': {
        add(spot, geo.rbox, '#1b858c', 0, 0.01, 0.05, 2.34, 0.1, 2.15, 'water', false);
        add(spot, geo.rbox, '#6ad0c7', -0.42, 0.065, 0.56, 0.45, 0.01, 0.04, 'water', false);
        add(spot, geo.rbox, '#6ad0c7', 0.46, 0.065, -0.35, 0.38, 0.01, 0.04, 'water', false);
        const cock = karstRock(spot, -0.46, -0.26, 0.34, 0.92, 0.28, 0.05, '#728c88', '#3f8454');
        cock.rotation.z = -0.16;
        const hen = karstRock(spot, 0.02, -0.16, 0.3, 0.72, 0.26, 0.05, '#68827e', '#469158');
        hen.rotation.z = 0.2;
        karstRock(spot, 0.58, -0.46, 0.38, 0.58, 0.3, 0.05, '#7b948e', '#3c7a4d');
        sampanBoat(spot, 0.34, 0.44, -0.62, 0.9, true, false, 0.11);
        break;
      }
      case 'hue': {
        add(spot, geo.rbox, '#8f8b7d', 0, 0.08, -0.05, 1.98, 0.18, 1.38, 'stone');
        add(spot, geo.rbox, '#b8b19c', 0, 0.22, -0.05, 1.72, 0.18, 1.12, 'stone');
        for (const gx of [-0.46, 0, 0.46]) {
          add(spot, geo.box, '#241f1c', gx, 0.22, 0.515, 0.2, 0.18, 0.05, 'matte');
        }
        add(spot, geo.box, '#c9b990', 0, 0.14, 0.68, 0.62, 0.06, 0.22, 'stone');
        add(spot, geo.box, '#f2d38d', 0, 0.49, -0.08, 1.24, 0.36, 0.66, 'satin');
        for (const px of [-0.52, -0.18, 0.18, 0.52]) {
          add(spot, geo.cyl, '#a32e24', px, 0.49, 0.28, 0.048, 0.38, 0.048, 'satin');
        }
        pagodaRoof(spot, 0.67, 1.48, 0.92, 0.38, '#d99e2e', '#ffe078');
        add(spot, geo.box, '#f5d484', 0, 1.07, -0.08, 0.72, 0.22, 0.42, 'satin');
        pagodaRoof(spot, 1.18, 0.98, 0.62, 0.34, '#c78a22', '#ffdf78');
        stylizedTree(spot, -0.82, 0.36, 0.42, 0.15, '#3b7346', '#61a158');
        stylizedTree(spot, 0.82, 0.36, 0.42, 0.15, '#3b7346', '#61a158');
        break;
      }
      case 'dalat': {
        add(spot, geo.hill, '#4d8a55', -0.08, 0.12, -0.12, 1.15, 0.36, 0.92, 'matte');
        add(spot, geo.rbox, '#f6ebd2', -0.06, 0.42, -0.05, 0.88, 0.44, 0.68, 'satin');
        add(spot, geo.box, '#6c422c', -0.06, 0.31, 0.295, 0.16, 0.22, 0.03, 'wood');
        for (const wx of [-0.28, 0.16]) {
          add(spot, geo.box, '#ffd67d', wx, 0.44, 0.295, 0.14, 0.14, 0.03, 'glow', false, 0.7);
        }
        for (const side of [-1, 1]) {
          const r = add(spot, geo.box, '#b84b36', -0.06 + side * 0.23, 0.74, -0.05, 0.62, 0.07, 0.84, 'satin');
          r.rotation.z = -side * 0.62;
        }
        add(spot, geo.box, '#8f7f6e', 0.22, 0.88, -0.22, 0.12, 0.28, 0.12, 'stone');
        pineTree(spot, -0.78, -0.22, 0.78, 0.14);
        pineTree(spot, 0.66, -0.34, 0.88, 0.12, '#285e45');
        pineTree(spot, 0.84, 0.16, 0.6, 0.1);
        for (const [fx, fz, fc] of [
          [-0.46, 0.44, '#c7a2ff'],
          [-0.3, 0.5, '#f7a6c8'],
          [0.26, 0.48, '#8bd2ff'],
          [0.42, 0.42, '#d5a8ff'],
        ] as const) {
          add(spot, geo.sphere, fc, fx, 0.16, fz, 0.12, 0.1, 0.12, 'matte');
        }
        break;
      }
      case 'cairang': {
        add(spot, geo.rbox, '#248285', 0, 0.01, 0.04, 2.34, 0.1, 2.16, 'water', false);
        add(spot, geo.rbox, '#76cfc2', -0.5, 0.065, -0.5, 0.46, 0.01, 0.04, 'water', false);
        add(spot, geo.rbox, '#76cfc2', 0.42, 0.065, 0.52, 0.4, 0.01, 0.04, 'water', false);
        sampanBoat(spot, -0.38, -0.26, 0.42, 1.05, false, true, 0.1);
        sampanBoat(spot, 0.46, -0.1, -0.58, 0.96, false, true, 0.1);
        sampanBoat(spot, 0.05, 0.48, 1.25, 0.88, false, true, 0.1);
        add(spot, geo.cyl, '#8f6939', -0.32, 0.58, -0.38, 0.02, 0.98, 0.02, 'wood');
        add(spot, geo.sphere, '#e65242', -0.32, 1.02, -0.32, 0.065, 0.065, 0.065, 'satin');
        add(spot, geo.sphere, '#f2b84b', -0.32, 0.88, -0.32, 0.06, 0.06, 0.06, 'satin');
        break;
      }
      case 'mykhe': {
        add(spot, geo.rbox, '#1d99b3', 0, 0.01, 0.05, 2.34, 0.1, 2.15, 'water', false);
        add(spot, geo.rbox, '#dbf7ff', 0, 0.066, -0.02, 2.32, 0.014, 0.12, 'water', false);
        add(spot, geo.rbox, '#ead099', 0, 0.06, -0.55, 2.32, 0.12, 1.02, 'matte');
        palmTree(spot, -0.56, -0.52, 0.86, 0.11, 0.28, -0.5);
        palmTree(spot, 0.58, -0.58, 0.72, 0.11, 0.3, 2.2);
        add(spot, geo.cyl, '#7a5233', 0.08, 0.27, -0.45, 0.02, 0.34, 0.02, 'wood');
        add(spot, geo.cone, '#e05843', 0.08, 0.44, -0.45, 0.28, 0.14, 0.28, 'satin');
        add(spot, geo.sphere, '#fff2d8', 0.08, 0.52, -0.45, 0.035, 0.035, 0.035, 'satin');
        break;
      }
      case 'hoian': {
        add(spot, geo.rbox, '#9c927d', 0, 0.04, 0.05, 2.15, 0.08, 1.72, 'stone');
        add(spot, geo.rbox, '#f2bd52', -0.06, 0.42, -0.14, 1.38, 0.68, 0.86, 'satin');
        add(spot, geo.box, '#613b26', -0.06, 0.24, 0.295, 0.34, 0.32, 0.04, 'wood');
        for (const wx of [-0.46, 0.34]) {
          add(spot, geo.box, '#513726', wx, 0.32, 0.295, 0.18, 0.26, 0.04, 'wood');
          add(spot, geo.box, '#ffe08f', wx, 0.54, 0.295, 0.16, 0.14, 0.03, 'glow', false, 0.85);
        }
        add(spot, geo.box, '#70452e', -0.06, 0.47, 0.34, 1.24, 0.06, 0.14, 'wood');
        for (const side of [-1, 1]) {
          const roof = add(spot, geo.box, '#964730', -0.06 + side * 0.38, 0.86, -0.14, 0.92, 0.09, 1.02, 'satin');
          roof.rotation.z = -side * 0.38;
        }
        add(spot, geo.box, '#e8ae41', -0.06, 0.99, -0.14, 0.2, 0.06, 1.02, 'satin');
        const colors = ['#f04e45', '#ffd15c', '#f57e56', '#46d1c6'];
        add(spot, geo.box, '#473022', -0.06, 0.67, 0.49, 1.56, 0.016, 0.016, 'wood');
        for (let i = 0; i < 4; i++) {
          add(spot, geo.sphere, colors[i], -0.58 + i * 0.35, 0.60, 0.49, 0.072, 0.095, 0.072, 'glow', false, 1.05);
        }
        break;
      }
      case 'myson': {
        add(spot, geo.rbox, '#7e7d6c', 0, 0.08, -0.05, 1.65, 0.18, 1.55, 'stone');
        const tiers: Array<[number, number, number]> = [
          [0.34, 0.96, 0.4],
          [0.64, 0.78, 0.28],
          [0.89, 0.58, 0.24],
          [1.1, 0.4, 0.2],
        ];
        for (const [y, size, h] of tiers) {
          add(spot, geo.rbox, '#b85c3a', 0, y, -0.06, size, h, size, 'stone');
          add(spot, geo.box, '#8f4126', 0, y + h * 0.45, -0.06, size * 1.12, 0.055, size * 1.12, 'stone');
        }
        add(spot, geo.pyramid, '#9e472b', 0, 1.29, -0.06, 0.22, 0.22, 0.22, 'stone');
        add(spot, geo.box, '#241816', 0, 0.3, 0.43, 0.22, 0.3, 0.05, 'matte');
        stylizedTree(spot, -0.78, 0.28, 0.48, 0.09, '#396f44', '#5c9c56');
        stylizedTree(spot, 0.78, -0.34, 0.52, 0.09, '#396f44', '#5c9c56');
        break;
      }
      case 'sapa': {
        const steps: Array<[string, number, number, number]> = [
          ['#66a84a', 0.08, 1.98, 1.68],
          ['#8ec252', 0.22, 1.68, 1.38],
          ['#c9bd4a', 0.36, 1.36, 1.08],
          ['#7cb854', 0.5, 1.04, 0.78],
        ];
        for (const [color, y, sx, sz] of steps) {
          add(spot, geo.rbox, color, 0, y, -0.18 + (0.5 - y) * 0.25, sx, 0.14, sz, 'matte');
        }
        add(spot, geo.rbox, '#6e472f', 0, 0.69, -0.28, 0.54, 0.26, 0.42, 'wood');
        add(spot, geo.pyramid, '#a88a54', 0, 0.91, -0.28, 0.46, 0.24, 0.38, 'matte');
        karstRock(spot, -0.68, -0.6, 0.38, 0.66, 0.32, 0.22, '#6d827a', '#447d4e');
        pineTree(spot, 0.68, -0.32, 0.62, 0.24);
        break;
      }
      case 'trangan': {
        add(spot, geo.rbox, '#247f78', 0, 0.01, 0.04, 2.34, 0.1, 2.15, 'water', false);
        karstRock(spot, -0.64, -0.32, 0.42, 0.92, 0.36, 0.05, '#738882', '#3d7a4c');
        karstRock(spot, 0.62, -0.44, 0.38, 0.82, 0.34, 0.05, '#687d78', '#428751');
        karstRock(spot, 0.16, -0.62, 0.34, 0.65, 0.3, 0.05, '#7a9189', '#386e44');
        const bridge = group(spot, -0.02, 0.18, 0.14);
        bridge.rotation.y = 0.25;
        for (let i = -3; i <= 3; i++) {
          const h = 0.14 - Math.abs(i) * 0.028;
          add(bridge, geo.box, '#cfc5ab', i * 0.14, h, 0, 0.15, 0.06, 0.34, 'stone');
          for (const side of [-1, 1]) {
            add(bridge, geo.box, '#a39980', i * 0.14, h + 0.06, side * 0.15, 0.15, 0.06, 0.035, 'stone');
          }
        }
        sampanBoat(spot, 0.36, 0.56, -0.8, 0.72, false, false, 0.1);
        break;
      }
      case 'hoguom': {
        add(spot, geo.rbox, '#27887d', 0, 0.01, 0.04, 2.3, 0.1, 2.1, 'water', false);
        add(spot, geo.cyl, '#528f57', 0, 0.1, -0.08, 0.66, 0.1, 0.54, 'matte');
        add(spot, geo.rbox, '#c9bda0', 0, 0.28, -0.08, 0.58, 0.28, 0.44, 'stone');
        for (const ax of [-0.14, 0.14]) {
          add(spot, geo.box, '#2b2622', ax, 0.26, 0.145, 0.12, 0.16, 0.03, 'matte');
        }
        add(spot, geo.rbox, '#d1c6a8', 0, 0.52, -0.08, 0.46, 0.22, 0.34, 'stone');
        add(spot, geo.box, '#2b2622', 0, 0.51, 0.095, 0.12, 0.12, 0.03, 'matte');
        pagodaRoof(spot, 0.63, 0.64, 0.48, 0.24, '#a64d36', '#d8b468');
        add(spot, geo.rbox, '#d4cab0', 0, 0.87, -0.08, 0.26, 0.14, 0.2, 'stone');
        pagodaRoof(spot, 0.94, 0.42, 0.34, 0.2, '#9e432e', '#e6c26e');
        stylizedTree(spot, -0.84, -0.42, 0.46, 0.08, '#4e9151', '#7cc26b');
        stylizedTree(spot, 0.82, -0.5, 0.42, 0.08, '#4e9151', '#7cc26b');
        break;
      }
      case 'nhatrang': {
        add(spot, geo.rbox, '#22a2c4', 0, 0.01, 0.05, 2.34, 0.1, 2.15, 'water', false);
        add(spot, geo.cyl, '#ebd29b', -0.42, 0.06, -0.34, 0.78, 0.1, 0.64, 'matte');
        karstRock(spot, 0.62, -0.42, 0.36, 0.56, 0.3, 0.06, '#7a8f88', '#448c55');
        palmTree(spot, -0.66, -0.38, 0.78, 0.1, 0.28, -0.8);
        palmTree(spot, -0.22, -0.56, 0.62, 0.1, 0.22, 1.4);
        sampanBoat(spot, 0.22, 0.38, -0.5, 0.92, true, false, 0.11);
        break;
      }
      case 'buonmathuot': {
        add(spot, geo.rbox, '#8f4d31', 0, 0.05, 0.02, 2.2, 0.12, 1.9, 'matte');
        for (const sx of [-0.32, 0, 0.32]) {
          for (const sz of [-0.28, 0.14]) {
            add(spot, geo.cyl, '#5c341f', sx, 0.22, sz, 0.04, 0.28, 0.04, 'wood');
          }
        }
        add(spot, geo.rbox, '#825233', 0, 0.42, -0.07, 0.84, 0.22, 0.62, 'wood');
        add(spot, geo.cone, '#b58d53', 0, 0.92, -0.07, 0.56, 0.86, 0.46, 'matte');
        add(spot, geo.box, '#c9a05d', 0, 1.32, -0.07, 0.05, 0.14, 0.62, 'wood');
        add(spot, geo.box, '#6b4128', 0, 0.22, 0.35, 0.22, 0.28, 0.04, 'wood').rotation.x = -0.52;
        for (const [bx, bz] of [[-0.74, 0.2], [-0.62, -0.4], [0.7, -0.3], [0.68, 0.24]] as const) {
          add(spot, geo.sphere, '#356b3f', bx, 0.22, bz, 0.2, 0.17, 0.2, 'matte');
          add(spot, geo.sphere, '#d9453b', bx + 0.08, 0.28, bz + 0.11, 0.04, 0.04, 0.04, 'satin');
          add(spot, geo.sphere, '#d9453b', bx - 0.07, 0.24, bz + 0.13, 0.036, 0.036, 0.036, 'satin');
        }
        break;
      }
      case 'tayninh': {
        add(spot, geo.hill, '#467a4e', 0, 0.14, -0.08, 1.24, 0.34, 1.02, 'matte');
        add(spot, geo.cone, '#558759', 0, 0.62, -0.1, 0.92, 1.08, 0.84, 'rock');
        add(spot, geo.cone, '#6d996c', 0.1, 0.72, -0.12, 0.68, 0.86, 0.62, 'rock');
        add(spot, geo.rbox, '#f4e0ab', 0, 1.14, -0.1, 0.36, 0.18, 0.28, 'satin');
        pagodaRoof(spot, 1.23, 0.48, 0.38, 0.22, '#cf9427', '#ffe27a');
        for (const [cx, cy, cz] of [[-0.58, 0.92, 0.18], [0.56, 0.84, 0.1], [-0.36, 1.08, -0.28]] as const) {
          add(spot, geo.sphere, '#f2f7f5', cx, cy, cz, 0.22, 0.1, 0.16, 'matte', false);
        }
        break;
      }
      case 'saigon': {
        add(spot, geo.rbox, '#2a7f86', 0, 0.01, 0.56, 2.3, 0.1, 0.82, 'water', false);
        add(spot, geo.rbox, '#b8b19c', 0, 0.09, -0.18, 2.08, 0.18, 1.22, 'stone');
        add(spot, geo.rbox, '#e8bc8e', 0, 0.46, -0.2, 1.5, 0.54, 0.78, 'satin');
        for (const ax of [-0.46, 0, 0.46]) {
          add(spot, geo.box, '#473026', ax, 0.34, 0.2, 0.24, 0.28, 0.04, 'matte');
          add(spot, geo.box, '#ffe194', ax, 0.56, 0.2, 0.2, 0.13, 0.03, 'glow', false, 0.8);
        }
        pagodaRoof(spot, 0.73, 1.66, 0.94, 0.38, '#a64430', '#ffd262');
        for (const side of [-1, 1]) {
          const dragon = add(spot, geo.torus, '#ffcf5c', side * 0.26, 1.14, -0.2, 0.09, 0.09, 0.06, 'metal');
          dragon.rotation.z = side * 0.5;
        }
        add(spot, geo.sphere, '#ffe88a', 0, 1.17, -0.2, 0.055, 0.055, 0.055, 'glow', false, 1.1);
        break;
      }
      default: {
        add(spot, geo.rbox, '#1da4ba', 0, 0.01, 0.04, 2.34, 0.1, 2.15, 'water', false);
        add(spot, geo.cyl, '#f0d8a1', -0.24, 0.07, -0.22, 0.86, 0.12, 0.72, 'matte');
        palmTree(spot, -0.52, -0.32, 0.86, 0.12, 0.26, -0.3);
        palmTree(spot, 0.12, -0.42, 0.7, 0.12, 0.25, 1.9);
        add(spot, geo.rbox, '#8f6139', 0.24, 0.14, 0.34, 0.28, 0.06, 0.92, 'wood');
        for (const pz of [0.02, 0.36, 0.68]) {
          add(spot, geo.cyl, '#5c3b22', 0.14, 0.08, pz, 0.032, 0.22, 0.032, 'wood');
          add(spot, geo.cyl, '#5c3b22', 0.34, 0.08, pz, 0.032, 0.22, 0.032, 'wood');
        }
        sampanBoat(spot, 0.72, 0.34, 0.32, 0.82, false, true, 0.1);
        break;
      }
    }
  }

  function buildSpecialTile(kind: string, index: number, parent: Group) {
    if (kind === 'start') {
      add(parent, geo.rbox, '#cfc5a8', 0, 0.11, 0, 1.92, 0.22, 1.38, 'stone');
      for (const px of [-0.66, -0.24, 0.24, 0.66]) {
        add(parent, geo.cyl, '#a32e24', px, 0.62, -0.1, 0.085, 0.88, 0.085, 'satin');
      }
      add(parent, geo.box, '#e2b259', 0, 0.92, -0.1, 1.56, 0.18, 0.26, 'metal');
      pagodaRoof(parent, 1.01, 1.88, 0.72, 0.38, '#a63628', '#ffd56b');
      pagodaRoof(parent, 1.36, 1.02, 0.52, 0.28, '#c78a22', '#ffe078');
      for (const lx of [-0.46, 0.46]) {
        add(parent, geo.sphere, '#ffcf5c', lx, 0.82, 0.12, 0.075, 0.095, 0.075, 'glow', false, 1.1);
      }
    } else if (kind === 'chance' || kind === 'chest') {
      add(parent, geo.cyl, kind === 'chance' ? '#7a4a24' : '#264d6e', 0, 0.12, 0, 0.78, 0.18, 0.78, 'stone');
      add(parent, geo.thinTorus, kind === 'chance' ? '#f5b95d' : '#8ed0ff', 0, 0.22, 0, 0.68, 0.68, 0.24, 'metal').rotation.x = Math.PI / 2;
      for (let i = 0; i < 3; i++) {
        const card = add(parent, geo.rbox, kind === 'chance' ? (i === 1 ? '#e8933c' : '#a35b28') : (i === 1 ? '#4d97cf' : '#2f6591'), (i - 1) * 0.24, 0.34 + i * 0.04, (i - 1) * 0.05, 0.66, 0.06, 0.92, 'satin');
        card.rotation.y = (i - 1) * 0.38;
        card.rotation.z = (i - 1) * -0.08;
      }
      add(parent, geo.gem, kind === 'chance' ? '#ffda6b' : '#9ee5ff', 0, 0.78, 0, 0.22, 0.28, 0.22, 'glow', false, 1.05);
    } else if (kind === 'jail') {
      add(parent, geo.rbox, '#58626b', 0, 0.12, 0, 1.66, 0.22, 1.44, 'stone');
      for (const bx of [-0.54, -0.27, 0, 0.27, 0.54]) {
        add(parent, geo.cyl, '#2c3238', bx, 0.66, 0.42, 0.04, 0.92, 0.04, 'metal');
      }
      add(parent, geo.box, '#3d454d', 0, 1.08, 0, 1.56, 0.14, 1.32, 'metal');
    } else if (kind === 'airport') {
      add(parent, geo.rbox, '#485966', 0, 0.1, 0.25, 2.24, 0.1, 0.86, 'stone');
      for (const lx of [-0.72, -0.24, 0.24, 0.72]) {
        add(parent, geo.box, '#f2f5f7', lx, 0.155, 0.25, 0.26, 0.015, 0.08, 'matte', false);
      }
      add(parent, geo.cyl, '#d9e3eb', -0.68, 0.56, -0.5, 0.14, 0.84, 0.14, 'stone');
      add(parent, geo.rbox, '#4ea3cf', -0.68, 0.96, -0.5, 0.56, 0.26, 0.46, 'glass');
      add(parent, geo.rbox, '#2f5a78', -0.68, 1.13, -0.5, 0.62, 0.08, 0.52, 'metal');
      const plane = group(parent, 0.26, 0.48, 0.24);
      plane.rotation.set(0, -0.35, 0.16);
      add(plane, geo.cyl, '#ffffff', 0, 0, 0, 0.11, 0.92, 0.11, 'metal').rotation.z = Math.PI / 2;
      add(plane, geo.box, '#3d8db8', 0, 0, 0, 0.24, 0.04, 1.08, 'satin');
      add(plane, geo.box, '#e85d4a', -0.38, 0.14, 0, 0.16, 0.26, 0.04, 'satin');
    } else if (kind === 'transit' && index === 9) {
      add(parent, geo.rbox, '#24858c', 0, 0.08, 0.28, 2.38, 0.12, 1.88, 'water', false);
      add(parent, geo.rbox, '#9c784d', 0.22, 0.18, -0.08, 0.56, 0.12, 1.48, 'wood');
      for (const sx of [-0.02, 0.44]) {
        for (const sz of [0.3, -0.34]) {
          add(parent, geo.cyl, '#61432a', sx, 0.24, sz, 0.055, 0.28, 0.055, 'wood');
        }
      }
      add(parent, geo.cyl, '#4f3320', 0.44, 0.56, 0.3, 0.028, 0.42, 0.028, 'wood');
      add(parent, geo.sphere, '#ffd46e', 0.44, 0.78, 0.3, 0.075, 0.09, 0.075, 'glow', false, 1.15);
      sampanBoat(parent, -0.46, 0.34, 0.58, 1.06, false, true, 0.14);
      stylizedTree(parent, 0.88, -0.74, 0.56, 0.07);
    } else if (kind === 'transit') {
      for (let tie = -4; tie <= 4; tie++) {
        add(parent, geo.box, '#705137', tie * 0.24, 0.075, 0.22, 0.11, 0.08, 0.96, 'wood');
      }
      for (const z of [-0.05, 0.49]) {
        add(parent, geo.box, '#bfc4b8', 0, 0.12, z, 2.24, 0.055, 0.06, 'metal');
      }
      add(parent, geo.rbox, '#2d6e68', -0.06, 0.44, 0.22, 1.24, 0.42, 0.52, 'satin');
      add(parent, geo.cyl, '#2d6e68', -0.48, 0.46, 0.22, 0.23, 0.52, 0.23, 'satin').rotation.z = Math.PI / 2;
      add(parent, geo.rbox, '#e2b65c', 0.38, 0.74, 0.22, 0.56, 0.36, 0.54, 'metal');
      pagodaRoof(parent, 0.92, 0.72, 0.68, 0.2, '#70442a', '#e6c26e');
      add(parent, geo.cyl, '#e2b65c', -0.52, 0.78, 0.22, 0.08, 0.32, 0.08, 'metal');
      add(parent, geo.sphere, '#fff2b0', -0.74, 0.48, 0.22, 0.085, 0.085, 0.06, 'glow', false, 1.25);
      for (const wx of [-0.46, 0.34]) {
        for (const wz of [0.5, -0.06]) {
          add(parent, geo.cyl, '#3b3c35', wx, 0.24, wz, 0.14, 0.07, 0.14, 'metal').rotation.x = Math.PI / 2;
        }
      }
    } else if (kind === 'fee') {
      add(parent, geo.cyl, '#b5b0a0', 0, 0.11, -0.05, 0.76, 0.14, 0.76, 'stone');
      add(parent, geo.lotusBase, '#e0d2b0', 0, 0.16, -0.05, 0.66, 0.62, 0.66, 'stone');
      const coin = add(parent, geo.cyl, '#f0c259', 0, 0.7, -0.05, 0.32, 0.09, 0.32, 'metal');
      coin.rotation.x = Math.PI / 2;
      add(parent, geo.box, '#8f611c', 0, 0.7, -0.05, 0.16, 0.16, 0.11, 'metal');
      stylizedTree(parent, -0.76, -0.58, 0.5, 0.07);
      stylizedTree(parent, 0.78, 0.28, 0.42, 0.07);
    } else if (kind === 'festival') {
      add(parent, geo.rbox, '#b8945c', 0, 0.11, 0, 1.62, 0.18, 1.02, 'stone');
      for (const px of [-0.68, 0.68]) {
        add(parent, geo.cyl, '#a32e24', px, 0.62, 0, 0.058, 1.06, 0.058, 'satin');
      }
      add(parent, geo.box, '#d9a44b', 0, 1.1, 0, 1.48, 0.06, 0.08, 'metal');
      const palette = ['#ff5a4a', '#ffcf54', '#ff7b52', '#ffcf54', '#ff5a4a'];
      for (let i = 0; i < 5; i++) {
        const lx = -0.52 + i * 0.26;
        add(parent, geo.sphere, palette[i], lx, 0.9 - Math.abs(i - 2) * 0.05, 0, 0.1, 0.135, 0.1, 'glow', false, 1.1);
      }
    } else {
      add(parent, geo.rbox, '#cfc3a2', 0, 0.1, -0.1, 1.24, 0.14, 1.24, 'stone');
      for (const sx of [-0.42, 0.42]) {
        for (const sz of [-0.52, 0.32]) {
          add(parent, geo.cyl, '#70442a', sx, 0.42, sz, 0.048, 0.58, 0.048, 'wood');
        }
      }
      add(parent, geo.box, '#8f6138', 0, 0.26, -0.1, 0.34, 0.16, 0.34, 'wood');
      pagodaRoof(parent, 0.72, 1.26, 1.26, 0.42, '#9e4730', '#e6c26e');
      stylizedTree(parent, -0.78, -0.48, 0.56, 0.07);
      stylizedTree(parent, 0.78, 0.34, 0.44, 0.07);
    }
  }

  function buildDevelopment(landmark: Landmark, level: number, parent: Group) {
    const building = group(parent, -0.72, 0.09, 0.58);
    const [wall, trim] = landmarkPalettes[landmark.id] ?? ['#e8dec4', '#6d4429'];
    const s = 0.66;
    building.scale.setScalar(s);

    if (level === 1) {
      add(building, geo.rbox, '#5e4733', 0, 0.05, 0, 0.88, 0.1, 0.72, 'wood');
      add(building, geo.rbox, wall, 0, 0.28, 0, 0.72, 0.38, 0.54, 'satin');
      add(building, geo.box, '#6e4228', 0, 0.21, 0.28, 0.2, 0.24, 0.04, 'wood');
      pagodaRoof(building, 0.48, 0.92, 0.72, 0.28, trim, '#ecc063');
    } else if (level === 2) {
      add(building, geo.rbox, '#4d534a', 0, 0.05, 0, 1.02, 0.1, 0.78, 'stone');
      add(building, geo.rbox, wall, 0, 0.42, 0, 0.88, 0.68, 0.62, 'satin');
      add(building, geo.box, trim, 0, 0.42, 0.02, 0.96, 0.05, 0.7, 'satin');
      for (const floor of [0.27, 0.59]) {
        for (const wx of [-0.24, 0.24]) {
          add(building, geo.box, '#ffe08a', wx, floor, 0.32, 0.16, 0.14, 0.03, 'glow', false, 0.75);
        }
      }
      pagodaRoof(building, 0.76, 1.06, 0.78, 0.32, trim, '#ecc063');
    } else if (level === 3) {
      add(building, geo.rbox, '#4d534a', 0, 0.05, 0, 1.24, 0.1, 0.88, 'stone');
      add(building, geo.rbox, '#2bb5c2', 0, 0.11, 0.24, 0.46, 0.04, 0.32, 'water', false);
      for (const side of [-1, 1]) {
        add(building, geo.rbox, wall, side * 0.36, 0.42, -0.06, 0.46, 0.68, 0.58, 'satin');
        add(building, geo.box, '#ffe08a', side * 0.36, 0.52, 0.24, 0.18, 0.16, 0.03, 'glow', false, 0.8);
        pagodaRoof(building, 0.76, 0.58, 0.7, 0.26, trim, '#ecc063');
      }
    } else {
      add(building, geo.rbox, '#3e423d', 0, 0.06, 0, 1.26, 0.12, 0.9, 'stone');
      add(building, geo.rbox, wall, 0, 0.78, 0, 1.04, 1.38, 0.7, 'satin');
      add(building, geo.box, trim, 0, 0.28, 0.41, 0.56, 0.08, 0.26, 'metal');
      for (let f = 0; f < 4; f++) {
        const fy = 0.36 + f * 0.29;
        add(building, geo.box, trim, 0, fy - 0.12, 0, 1.12, 0.045, 0.76, 'metal');
        for (const wx of [-0.3, 0, 0.3]) {
          add(building, geo.box, '#ffdf78', wx, fy, 0.358, 0.15, 0.14, 0.025, 'glow', false, 0.9);
        }
      }
      add(building, geo.rbox, trim, 0, 1.5, 0, 1.16, 0.1, 0.82, 'metal');
      add(building, geo.gem, '#ffd966', 0, 1.84, 0, 0.2, 0.24, 0.2, 'glow', false, 1.25);
      add(building, geo.thinTorus, '#ffe694', 0, 1.84, 0, 0.28, 0.28, 0.16, 'metal').rotation.x = Math.PI / 2;
    }

    building.visible = false;
    return building;
  }

  function buildStandardBuilding(level: number, ownerColor: string) {
    const b = new Group();
    b.position.set(0, 0.08, 0);
    if (level === 0) {
      add(b, geo.cyl, '#36443d', 0, 0.08, 0, 0.56, 0.14, 0.56, 'stone');
      add(b, geo.cyl, ownerColor, 0, 0.17, 0, 0.46, 0.06, 0.46, 'satin');
      add(b, geo.cyl, '#f0d7a2', -0.18, 0.62, 0, 0.055, 0.92, 0.055, 'metal');
      add(b, geo.sphere, '#ffd966', -0.18, 1.12, 0, 0.08, 0.08, 0.08, 'metal');
      add(b, geo.rbox, ownerColor, 0.18, 0.88, 0, 0.68, 0.38, 0.08, 'satin');
      return b;
    }
    if (level === 1) {
      add(b, geo.rbox, '#3e4a44', 0, 0.08, 0, 1.2, 0.14, 1.02, 'stone');
      add(b, geo.rbox, '#fff8e8', 0, 0.38, 0, 0.96, 0.52, 0.78, 'satin');
      add(b, geo.box, '#6e4326', 0, 0.28, 0.4, 0.22, 0.32, 0.04, 'wood');
      for (const wx of [-0.28, 0.28]) {
        add(b, geo.box, '#ffe17a', wx, 0.42, 0.4, 0.18, 0.18, 0.04, 'glow', false, 0.85);
      }
      add(b, geo.pyramid, ownerColor, 0, 0.84, 0, 0.9, 0.46, 0.76, 'satin');
      return b;
    }
    if (level === 2) {
      add(b, geo.rbox, '#3e4a44', 0, 0.08, 0, 1.36, 0.14, 1.12, 'stone');
      add(b, geo.rbox, '#fff8e8', 0, 0.58, 0, 1.1, 0.92, 0.88, 'satin');
      add(b, geo.rbox, ownerColor, 0, 0.56, 0, 1.2, 0.1, 0.98, 'satin');
      for (const fy of [0.36, 0.78]) {
        for (const wx of [-0.28, 0.28]) {
          add(b, geo.box, '#ffe17a', wx, fy, 0.45, 0.2, 0.18, 0.04, 'glow', false, 0.9);
        }
      }
      add(b, geo.pyramid, ownerColor, 0, 1.24, 0, 1.0, 0.5, 0.86, 'satin');
      return b;
    }
    if (level === 3) {
      add(b, geo.rbox, '#3e4a44', 0, 0.08, 0, 1.66, 0.14, 1.34, 'stone');
      add(b, geo.rbox, '#35c5dc', 0, 0.17, 0.34, 0.92, 0.06, 0.44, 'water', false);
      for (const side of [-1, 1]) {
        add(b, geo.rbox, '#fff8e8', side * 0.44, 0.52, -0.18, 0.64, 0.78, 0.68, 'satin');
        add(b, geo.box, '#ffe17a', side * 0.44, 0.64, 0.17, 0.22, 0.18, 0.04, 'glow', false, 0.9);
        add(b, geo.pyramid, ownerColor, side * 0.44, 1.1, -0.18, 0.62, 0.42, 0.62, 'satin');
      }
      palmTree(b, 0.64, 0.38, 0.42, 0.12);
      return b;
    }
    if (level === 4) {
      add(b, geo.rbox, '#383f3d', 0, 0.1, 0, 1.62, 0.16, 1.32, 'stone');
      add(b, geo.rbox, '#fff7e6', 0, 0.98, 0, 1.24, 1.68, 0.98, 'satin');
      add(b, geo.rbox, ownerColor, 0, 0.26, 0.38, 0.78, 0.18, 0.42, 'satin');
      for (let floor = 0; floor < 4; floor++) {
        const fy = 0.48 + floor * 0.34;
        add(b, geo.box, ownerColor, 0, fy - 0.14, 0, 1.32, 0.05, 1.06, 'satin');
        for (const wx of [-0.34, 0, 0.34]) {
          add(b, geo.box, '#ffde6e', wx, fy, 0.5, 0.18, 0.18, 0.03, 'glow', false, 1.0);
        }
      }
      add(b, geo.rbox, ownerColor, 0, 1.88, 0, 1.36, 0.18, 1.08, 'satin');
      add(b, geo.cyl, '#f4d272', 0, 2.18, 0, 0.08, 0.42, 0.08, 'metal');
      add(b, geo.sphere, '#ffe57a', 0, 2.42, 0, 0.14, 0.14, 0.14, 'glow', false, 1.2);
      return b;
    }
    add(b, geo.rbox, '#3d3324', 0, 0.12, 0, 1.94, 0.2, 1.62, 'stone');
    add(b, geo.rbox, '#e2b246', 0, 0.32, 0, 1.68, 0.2, 1.36, 'metal');
    add(b, geo.rbox, '#fff5d6', 0, 0.88, 0, 1.36, 0.96, 1.08, 'satin');
    add(b, geo.rbox, ownerColor, 0, 1.44, 0, 1.18, 0.24, 0.94, 'metal');
    add(b, geo.rbox, '#f5c956', 0, 1.78, 0, 0.84, 0.48, 0.68, 'metal');
    add(b, geo.gem, '#ffe066', 0, 2.38, 0, 0.38, 0.52, 0.38, 'glow', false, 1.45);
    add(b, geo.thinTorus, '#ffe994', 0, 2.38, 0, 0.62, 0.62, 0.18, 'metal').rotation.x = Math.PI / 2;
    return b;
  }

  function buildAvatarBuilding(form: Avatar['form'], level: number, ownerColor: string) {
    const b = new Group();
    b.position.set(0, 0.06, 0);
    const baseColors: Record<Avatar['form'], { wall: string; accent: string; roof: string; glow: string }> = {
      scout: { wall: '#efe2c2', accent: '#7b4f2d', roof: '#4e9c74', glow: '#ffe184' },
      guide: { wall: '#fff0d6', accent: '#e6bc5c', roof: '#e67d66', glow: '#ffd67a' },
      fox: { wall: '#fff0d2', accent: '#382524', roof: '#d9483b', glow: '#ffbc6b' },
      rabbit: { wall: '#f6f2ff', accent: '#f5a6c7', roof: '#b5a2f5', glow: '#ffe696' },
      diver: { wall: '#d8eef2', accent: '#d9b052', roof: '#2d7e8f', glow: '#8cfbff' },
      pilot: { wall: '#fff4dc', accent: '#425266', roof: '#f08642', glow: '#77e8ff' },
      robot: { wall: '#e4f3fa', accent: '#20303e', roof: '#42d7eb', glow: '#8afaff' },
      guardian: { wall: '#daf5e7', accent: '#e6c265', roof: '#2a7d5c', glow: '#8dffd0' },
      mage: { wall: '#efe8ff', accent: '#f0ca6b', roof: '#533b9e', glow: '#d5baff' },
      astronaut: { wall: '#f0f5ff', accent: '#e8bf5a', roof: '#486bc7', glow: '#80f2ff' },
      dragon: { wall: '#ffe5bd', accent: '#f6cb64', roof: '#db4836', glow: '#ffba42' },
      oracle: { wall: '#fff5d9', accent: '#f2c662', roof: '#b82937', glow: '#ffe994' },
      shinobi: { wall: '#ffe6cc', accent: '#2b4780', roof: '#f07c2e', glow: '#80eaff' },
      kunoichi: { wall: '#ffe6ee', accent: '#c93864', roof: '#ef7296', glow: '#ffccd9' },
      shadow_blade: { wall: '#d4daf2', accent: '#242942', roof: '#4d57a6', glow: '#ff5266' },
      nine_tail: { wall: '#ffeac7', accent: '#e65824', roof: '#ff9638', glow: '#7ef5ff' },
      straw_cap: { wall: '#fff2cc', accent: '#2d63b5', roof: '#e64c42', glow: '#ffe078' },
      cook_kick: { wall: '#f2f0eb', accent: '#20242d', roof: '#f2c652', glow: '#ff8a38' },
      swordsman: { wall: '#dcf2e4', accent: '#c93832', roof: '#2d8c56', glow: '#8effb5' },
      gear_king: { wall: '#f5f0ff', accent: '#c9a6ff', roof: '#7c5cd6', glow: '#ffe694' },
      ki_fighter: { wall: '#ffead4', accent: '#2d57a8', roof: '#f27830', glow: '#80f2ff' },
      prince_pride: { wall: '#e8eeff', accent: '#e8bf5a', roof: '#3658b8', glow: '#a8c2ff' },
      golden_aura: { wall: '#fff6d1', accent: '#f29e2e', roof: '#ffe066', glow: '#fff1a3' },
      goku_kid: { wall: '#ffeac2', accent: '#d9382e', roof: '#ff9642', glow: '#ffe57f' },
      namek_sage: { wall: '#e4f2e8', accent: '#573694', roof: '#52c77d', glow: '#8dffd0' },
      ssj_blue: { wall: '#e6f4ff', accent: '#2d57a8', roof: '#3ec7ff', glow: '#80eaff' },
      ultra_instinct: { wall: '#f0f4ff', accent: '#8c96bd', roof: '#dce8ff', glow: '#e2d9ff' },
      trunks: { wall: '#e8e6f5', accent: '#3b4a8c', roof: '#9c8cf5', glow: '#80eaff' },
      gohan: { wall: '#ede8ff', accent: '#d93832', roof: '#6b57c4', glow: '#ffe078' },
      gohan_ssj2: { wall: '#fff4cf', accent: '#5b48a8', roof: '#ffd954', glow: '#80f2ff' },
      goten: { wall: '#ffead4', accent: '#263a70', roof: '#f28038', glow: '#ffe078' },
      gotenks: { wall: '#fff4d6', accent: '#1f232c', roof: '#ffcb47', glow: '#7ef5ff' },
      majin_buu: { wall: '#ffe8f2', accent: '#ffd659', roof: '#f59dc4', glow: '#ff9cc8' },
      frieza: { wall: '#f2f0fa', accent: '#7c45b5', roof: '#d8b5f5', glow: '#ff68d4' },
      vegeta_blue: { wall: '#e6f4ff', accent: '#e8bf5a', roof: '#39b8ff', glow: '#7ef2ff' },
      broly: { wall: '#e8ffea', accent: '#b82e38', roof: '#6ee868', glow: '#a8ff6e' },
      vegito: { wall: '#e6f6ff', accent: '#f27830', roof: '#45d4ff', glow: '#ffe078' },
      block_miner: { wall: '#d9eff2', accent: '#7a5233', roof: '#50b5c4', glow: '#8cf7ff' },
      plumber_hero: { wall: '#fff0e6', accent: '#2c5fb8', roof: '#e34b42', glow: '#ffe066' },
      speed_hog: { wall: '#e6eeff', accent: '#e03e3b', roof: '#3a78eb', glow: '#ffd954' },
      elf_link: { wall: '#e6f5ea', accent: '#f2c95c', roof: '#3fa364', glow: '#a3ffcf' },
      cyber_hunter: { wall: '#dff4f7', accent: '#283645', roof: '#3ae3d5', glow: '#ff66aa' },
      yuji: { wall: '#ffe6ec', accent: '#22293d', roof: '#f27885', glow: '#54c8ff' },
      gojo: { wall: '#eef4ff', accent: '#1f2636', roof: '#78d5ff', glow: '#a8e8ff' },
      sukuna: { wall: '#f2e8e8', accent: '#242026', roof: '#e63e4a', glow: '#ff5964' },
      tanjiro: { wall: '#e2f2eb', accent: '#1f2226', roof: '#45b884', glow: '#ff8a38' },
      nezuko: { wall: '#ffeaf2', accent: '#45a852', roof: '#f59ab8', glow: '#ffbcd9' },
      rengoku: { wall: '#fff2e0', accent: '#242026', roof: '#ff8a38', glow: '#ffcf48' },
      denji: { wall: '#f2f0eb', accent: '#20222b', roof: '#ff6f38', glow: '#ffe066' },
      makima: { wall: '#f5e8e6', accent: '#1f222b', roof: '#d65e4c', glow: '#ff594a' },
      cloud_ff: { wall: '#e6eef7', accent: '#3a4252', roof: '#6b9be8', glow: '#59e8a8' },
      kratos: { wall: '#ede8e4', accent: '#5e442c', roof: '#c93838', glow: '#8cf2ff' },
      wukong: { wall: '#fff2d6', accent: '#c9322c', roof: '#f2be42', glow: '#ffcf48' },
    };
    const p = baseColors[form];
    const cyber = form === 'robot' || form === 'astronaut' || form === 'pilot' || form === 'diver' || form === 'cyber_hunter' || form === 'block_miner' || form === 'frieza';
    const orient = form === 'dragon' || form === 'fox' || form === 'guide' || form === 'guardian' || form === 'scout' || form === 'nine_tail' || form === 'swordsman' || form === 'shinobi' || form === 'namek_sage' || form === 'tanjiro' || form === 'nezuko' || form === 'rengoku' || form === 'wukong' || form === 'sukuna';

    if (level === 0) {
      add(b, geo.cyl, '#2f383e', 0, 0.12, 0, 0.56, 0.12, 0.56, 'stone');
      add(b, geo.cyl, ownerColor, 0, 0.19, 0, 0.44, 0.05, 0.44, 'satin');
      if (form === 'fox') {
        for (const sx of [-0.28, 0.28]) add(b, geo.cyl, p.roof, sx, 0.56, 0, 0.055, 0.72, 0.055, 'satin');
        add(b, geo.rbox, p.roof, 0, 0.9, 0, 0.92, 0.085, 0.12, 'satin');
        add(b, geo.box, p.accent, 0, 0.74, 0, 0.68, 0.055, 0.07, 'wood');
        add(b, geo.sphere, p.accent, 0, 0.62, 0, 0.06, 0.06, 0.06, 'metal');
      } else if (form === 'robot' || form === 'pilot' || form === 'diver') {
        add(b, geo.cyl, p.accent, 0, 0.52, 0, 0.085, 0.66, 0.085, 'metal');
        add(b, geo.thinTorus, p.glow, 0, 0.68, 0, 0.22, 0.22, 0.16, 'glow', false, 1.15).rotation.x = Math.PI / 2;
        add(b, geo.sphere, p.glow, 0, 0.88, 0, 0.11, 0.11, 0.11, 'glow', false, 1.3);
      } else if (form === 'mage' || form === 'guardian' || form === 'dragon') {
        add(b, geo.cyl, p.accent, 0, 0.36, 0, 0.16, 0.32, 0.16, 'stone');
        add(b, geo.gem, p.glow, 0, 0.72, 0, 0.22, 0.3, 0.22, 'glow', false, 1.25);
        add(b, geo.thinTorus, p.accent, 0, 0.72, 0, 0.3, 0.3, 0.14, 'metal').rotation.x = Math.PI / 2;
      } else {
        add(b, geo.cyl, p.accent, -0.18, 0.64, 0, 0.042, 0.92, 0.042, 'metal');
        add(b, geo.rbox, p.roof, 0.16, 0.88, 0, 0.62, 0.34, 0.06, 'satin');
        add(b, geo.sphere, p.glow, -0.18, 1.12, 0, 0.075, 0.075, 0.075, 'glow', false, 1.1);
      }
      return b;
    }

    const plinthW = [0.95, 1.18, 1.48, 1.72, 1.9][level];
    const plinthD = [0.95, 1.06, 1.28, 1.48, 1.62][level];
    add(b, geo.rbox, cyber ? '#283642' : '#585c52', 0, 0.11, 0, plinthW, 0.14, plinthD, 'stone');
    add(b, geo.rbox, ownerColor, 0, 0.19, 0, plinthW * 0.9, 0.04, plinthD * 0.9, 'satin');

    if (level === 1) {
      if (form === 'scout') {
        const tent = add(b, geo.cone, p.wall, 0, 0.56, 0, 0.68, 0.72, 0.72, 'matte');
        tent.rotation.y = Math.PI / 4;
        add(b, geo.box, p.accent, 0, 0.42, 0.32, 0.24, 0.36, 0.04, 'wood');
        add(b, geo.cone, p.roof, 0, 0.88, 0, 0.28, 0.22, 0.28, 'satin');
      } else if (form === 'diver' || form === 'rabbit' || form === 'astronaut') {
        add(b, geo.sphere, p.wall, 0, 0.28, 0, 0.48, 0.46, 0.48, cyber ? 'glass' : 'satin');
        add(b, geo.thinTorus, p.accent, 0, 0.24, 0, 0.48, 0.48, 0.2, 'metal').rotation.x = Math.PI / 2;
        add(b, geo.sphere, p.glow, 0, 0.5, 0.36, 0.12, 0.12, 0.08, 'glow', false, 1.0);
      } else if (form === 'robot' || form === 'pilot') {
        add(b, geo.rbox, p.wall, 0, 0.48, 0, 0.86, 0.56, 0.72, 'satin');
        add(b, geo.rbox, p.accent, 0, 0.52, 0.36, 0.54, 0.22, 0.06, 'metal');
        add(b, geo.box, p.glow, 0, 0.52, 0.39, 0.44, 0.1, 0.03, 'glow', false, 1.2);
        add(b, geo.rbox, p.roof, 0, 0.8, 0, 0.94, 0.1, 0.8, 'satin');
      } else if (form === 'mage') {
        add(b, geo.cyl, p.wall, 0, 0.44, 0, 0.4, 0.48, 0.4, 'satin');
        add(b, geo.cone, p.roof, 0, 0.96, 0, 0.52, 0.62, 0.52, 'satin');
        add(b, geo.sphere, p.glow, 0, 1.3, 0, 0.09, 0.09, 0.09, 'glow', false, 1.2);
      } else {
        add(b, geo.rbox, p.wall, 0, 0.44, 0, 0.86, 0.48, 0.68, 'satin');
        add(b, geo.box, p.accent, 0, 0.36, 0.35, 0.24, 0.28, 0.04, 'wood');
        pagodaRoof(b, 0.69, 1.04, 0.86, 0.34, p.roof, p.accent);
      }
      return b;
    }

    if (level === 2) {
      if (cyber) {
        add(b, geo.rbox, p.wall, 0, 0.52, 0, 1.08, 0.62, 0.88, 'satin');
        add(b, geo.rbox, p.accent, 0, 0.86, 0, 0.84, 0.32, 0.72, 'metal');
        add(b, geo.box, p.glow, 0, 0.54, 0.45, 0.78, 0.14, 0.03, 'glow', false, 1.1);
        add(b, geo.box, p.glow, 0, 0.88, 0.37, 0.56, 0.12, 0.03, 'glow', false, 1.15);
        add(b, geo.cyl, p.roof, 0.26, 1.18, 0, 0.05, 0.42, 0.05, 'metal');
        add(b, geo.sphere, p.glow, 0.26, 1.4, 0, 0.09, 0.09, 0.09, 'glow', false, 1.3);
      } else if (form === 'rabbit') {
        add(b, geo.rbox, p.wall, 0, 0.54, 0, 1.04, 0.68, 0.84, 'satin');
        add(b, geo.sphere, p.roof, 0, 0.92, 0, 0.6, 0.36, 0.52, 'satin');
        for (const sx of [-0.26, 0.26]) {
          add(b, geo.sphere, p.roof, sx, 1.28, 0, 0.14, 0.34, 0.12, 'satin').rotation.z = sx * -0.45;
          add(b, geo.sphere, p.accent, sx, 1.28, 0.09, 0.08, 0.22, 0.05, 'matte').rotation.z = sx * -0.45;
        }
        add(b, geo.box, p.glow, 0, 0.54, 0.43, 0.44, 0.2, 0.03, 'glow', false, 0.95);
      } else if (form === 'mage') {
        add(b, geo.cyl, p.wall, 0, 0.62, 0, 0.48, 0.84, 0.48, 'satin');
        add(b, geo.thinTorus, p.accent, 0, 1.02, 0, 0.5, 0.5, 0.18, 'metal').rotation.x = Math.PI / 2;
        add(b, geo.cone, p.roof, 0, 1.38, 0, 0.62, 0.78, 0.62, 'satin');
        add(b, geo.gem, p.glow, 0, 1.82, 0, 0.13, 0.17, 0.13, 'glow', false, 1.3);
        add(b, geo.box, p.glow, 0, 0.66, 0.47, 0.22, 0.22, 0.03, 'glow', false, 0.95);
      } else {
        add(b, geo.rbox, p.wall, 0, 0.56, 0, 1.12, 0.72, 0.88, 'satin');
        add(b, geo.box, p.accent, 0, 0.56, 0, 1.22, 0.06, 0.96, 'metal');
        for (const fy of [0.38, 0.74]) {
          for (const wx of [-0.3, 0.3]) {
            add(b, geo.box, p.glow, wx, fy, 0.45, 0.2, 0.16, 0.03, 'glow', false, 0.85);
          }
        }
        pagodaRoof(b, 0.94, 1.32, 1.06, 0.4, p.roof, p.accent);
      }
      return b;
    }

    if (level === 3) {
      for (const side of [-1, 1]) {
        add(b, geo.rbox, p.wall, side * 0.44, 0.6, 0, 0.56, 0.82, 0.82, 'satin');
        add(b, geo.box, p.glow, side * 0.44, 0.72, 0.42, 0.24, 0.2, 0.03, 'glow', false, 0.9);
        if (cyber) {
          add(b, geo.rbox, p.roof, side * 0.44, 1.08, 0, 0.64, 0.14, 0.88, 'metal');
          add(b, geo.cyl, p.accent, side * 0.44, 1.34, 0, 0.05, 0.42, 0.05, 'metal');
        } else if (form === 'mage' || form === 'oracle' || form === 'rabbit') {
          add(b, geo.cone, p.roof, side * 0.44, 1.28, 0, 0.42, 0.58, 0.42, 'satin');
        } else {
          pagodaRoof(b, 1.02, 0.72, 0.94, 0.32, p.roof, p.accent);
        }
      }
      add(b, geo.rbox, p.accent, 0, 0.42, 0.06, 0.56, 0.46, 0.76, cyber ? 'metal' : 'stone');
      add(b, geo.gem, p.glow, 0, 0.92, 0.06, 0.18, 0.24, 0.18, 'glow', false, 1.2);
      return b;
    }

    if (cyber) {
      add(b, geo.rbox, p.wall, 0, 0.82, 0, 1.26, 1.24, 1.06, 'satin');
      for (const sx of [-0.62, 0.62]) {
        add(b, geo.cyl, p.accent, sx, 0.76, 0, 0.22, 1.12, 0.22, 'metal');
        add(b, geo.sphere, p.glow, sx, 1.38, 0, 0.18, 0.18, 0.18, 'glow', false, 1.25);
      }
      for (let f = 0; f < 4; f++) {
        const fy = 0.4 + f * 0.28;
        for (const wx of [-0.34, 0, 0.34]) {
          add(b, geo.box, p.glow, wx, fy, 0.54, 0.18, 0.12, 0.03, 'glow', false, 1.1);
        }
      }
      add(b, geo.thinTorus, p.glow, 0, 1.66, 0, 0.58, 0.58, 0.18, 'glow', false, 1.3).rotation.x = Math.PI / 2 - 0.28;
      add(b, geo.gem, p.glow, 0, 1.88, 0, 0.24, 0.32, 0.24, 'glow', false, 1.4);
    } else if (form === 'oracle') {
      add(b, geo.rbox, p.wall, 0, 0.78, 0, 1.32, 1.16, 1.02, 'satin');
      for (const sx of [-0.62, 0.62]) {
        for (const sz of [-0.46, 0.46]) {
          add(b, geo.cyl, p.accent, sx, 0.72, sz, 0.19, 1.06, 0.19, 'metal');
          add(b, geo.cone, p.roof, sx, 1.42, sz, 0.24, 0.38, 0.24, 'satin');
        }
      }
      add(b, geo.cone, p.accent, 0, 1.64, 0, 0.44, 0.68, 0.44, 'metal');
      add(b, geo.thinTorus, p.glow, 0, 1.82, -0.1, 0.52, 0.52, 0.16, 'glow', false, 1.35);
      add(b, geo.gem, p.glow, 0, 2.04, 0, 0.18, 0.24, 0.18, 'glow', false, 1.4);
    } else if (form === 'mage' || form === 'rabbit') {
      add(b, geo.cyl, p.wall, 0, 0.88, 0, 0.62, 1.36, 0.62, 'satin');
      for (let f = 0; f < 3; f++) {
        add(b, geo.thinTorus, p.accent, 0, 0.48 + f * 0.4, 0, 0.64, 0.64, 0.14, 'metal').rotation.x = Math.PI / 2;
      }
      add(b, geo.cone, p.roof, 0, 1.9, 0, 0.76, 0.86, 0.76, 'satin');
      add(b, geo.thinTorus, p.glow, 0, 1.62, 0, 0.78, 0.78, 0.16, 'glow', false, 1.25).rotation.x = Math.PI / 2 + 0.32;
      add(b, geo.gem, p.glow, 0, 2.42, 0, 0.18, 0.24, 0.18, 'glow', false, 1.45);
    } else {
      add(b, geo.rbox, p.wall, 0, 0.58, 0, 1.46, 0.76, 1.06, 'satin');
      for (let wx = -1; wx <= 1; wx++) {
        add(b, geo.box, p.glow, wx * 0.36, 0.54, 0.54, 0.2, 0.2, 0.03, 'glow', false, 1.0);
      }
      pagodaRoof(b, 0.96, 1.66, 1.24, 0.42, p.roof, p.accent);
      add(b, geo.rbox, p.wall, 0, 1.4, 0, 0.92, 0.44, 0.7, 'satin');
      for (const wx of [-0.22, 0.22]) {
        add(b, geo.box, p.glow, wx, 1.4, 0.36, 0.18, 0.18, 0.03, 'glow', false, 1.05);
      }
      pagodaRoof(b, 1.62, 1.16, 0.9, 0.38, orient ? p.roof : p.accent, p.accent);
      add(b, geo.gem, p.glow, 0, 2.12, 0, 0.2, 0.26, 0.2, 'glow', false, 1.4);
      add(b, geo.thinTorus, p.accent, 0, 2.12, 0, 0.32, 0.32, 0.14, 'metal').rotation.x = Math.PI / 2;
      if (form === 'dragon') {
        for (const side of [-1, 1]) {
          add(b, geo.cone, p.accent, side * 0.46, 1.98, 0, 0.09, 0.36, 0.09, 'metal').rotation.z = -side * 0.52;
        }
      }
    }

    return b;
  }

  function buildCenterDiorama(scene: Object3D) {
    const center = group(scene, 0, 0.08, 0);
    add(center, geo.rbox, '#3e5c45', 0, -0.05, 0, 6.08, 0.24, 6.08, 'stone', false);
    add(center, geo.rbox, '#1d8385', 0, 0.075, 0, 5.76, 0.11, 5.76, 'water', false);

    for (let i = 0; i < 20; i++) {
      const rx = Math.sin(i * 2.9) * 2.35;
      const rz = Math.cos(i * 4.3) * 2.35;
      add(center, geo.box, i % 2 ? '#6ad4c8' : '#a0eadc', rx, 0.132, rz, 0.22 + (i % 3) * 0.1, 0.008, 0.022, 'water', false);
    }

    const islands: Array<[number, number, number, number, string]> = [
      [-1.55, -0.95, 1.38, 0.34, '#e0cb94'],
      [-0.58, 0.12, 1.18, 0.28, '#e0cb94'],
      [1.22, 1.28, 1.48, 0.3, '#e0cb94'],
      [1.72, 0.65, 0.88, 0.26, '#e0cb94'],
    ];
    for (const [ix, iz, r, h, sand] of islands) {
      add(center, geo.cyl, sand, ix, 0.11, iz, r * 1.05, 0.08, r * 0.9, 'matte', false);
      add(center, geo.hill, '#4d824d', ix, 0.12, iz, r, h, r * 0.84, 'matte');
    }

    const peaks: Array<[number, number, number, number]> = [
      [-2.04, -1.78, 0.78, 1.42],
      [-1.44, -1.32, 0.68, 1.08],
      [-2.28, -0.84, 0.52, 0.82],
      [1.86, 1.78, 0.66, 0.86],
      [0.72, 1.84, 0.52, 0.7],
    ];
    for (const [px, pz, r, h] of peaks) {
      karstRock(center, px, pz, r, h, r * 0.88, 0.12, '#6f857f', '#3d7d4e');
    }

    const shrine = group(center, -0.62, 0.27, 0.04);
    add(shrine, geo.rbox, '#cfc5aa', 0, 0.1, 0, 1.48, 0.2, 1.06, 'stone');
    add(shrine, geo.rbox, '#f2d38d', 0, 0.42, 0, 1.02, 0.44, 0.62, 'satin');
    for (const px of [-0.46, -0.16, 0.16, 0.46]) {
      add(shrine, geo.cyl, '#a32e24', px, 0.42, 0.34, 0.046, 0.46, 0.046, 'satin');
    }
    pagodaRoof(shrine, 0.64, 1.42, 0.92, 0.38, '#a63628', '#f0c562');
    add(shrine, geo.rbox, '#f4d998', 0, 1.04, 0, 0.66, 0.24, 0.42, 'satin');
    pagodaRoof(shrine, 1.16, 0.96, 0.62, 0.32, '#c78a22', '#ffe078');
    for (const lx of [-0.52, 0.52]) {
      add(shrine, geo.sphere, '#ffd264', lx, 0.56, 0.38, 0.055, 0.075, 0.055, 'glow', false, 1.2);
    }

    const bridge = group(center, 0.36, 0.15, 0.84);
    bridge.rotation.y = -0.64;
    for (let step = -4; step <= 4; step++) {
      const y = 0.13 + (4 - Math.abs(step)) * 0.032;
      add(bridge, geo.rbox, '#b83228', step * 0.145, y, 0, 0.155, 0.065, 0.42, 'satin');
      for (const side of [-1, 1]) {
        add(bridge, geo.box, '#e8bd63', step * 0.145, y + 0.085, side * 0.19, 0.155, 0.04, 0.032, 'metal');
        add(bridge, geo.cyl, '#9c2820', step * 0.145, y + 0.045, side * 0.19, 0.018, 0.09, 0.018, 'satin');
      }
    }

    const grove: Array<[number, number, number]> = [
      [-2.14, 0.06, 0.58],
      [-1.82, -0.34, 0.64],
      [-1.58, 0.44, 0.52],
      [-0.86, 1.06, 0.54],
      [2.0, 0.52, 0.56],
      [1.38, 1.02, 0.6],
      [1.14, 2.28, 0.5],
      [2.1, 2.02, 0.48],
      [-2.38, -2.14, 0.52],
      [0.3, -1.88, 0.48],
      [1.76, -0.88, 0.54],
    ];
    for (const [i, [gx, gz, gs]] of grove.entries()) {
      stylizedTree(center, gx, gz, gs, 0.22, i % 2 ? '#366e46' : '#4d8c52', i % 2 ? '#599e5c' : '#78bd68');
    }

    const vessels = [
      sampanBoat(center, 1.12, -1.36, 0.7, 1.08, true, false, 0.17),
      sampanBoat(center, -1.34, 1.54, -0.68, 0.84, true, false, 0.17),
      sampanBoat(center, 2.06, -0.6, 0.18, 0.78, false, true, 0.17),
    ];

    const lanternCoords: Array<[number, number]> = [
      [-0.1, 1.72],
      [0.42, -0.94],
      [1.62, -1.68],
      [-1.92, 0.92],
      [0.92, 0.16],
      [-0.78, -1.96],
    ];
    const lanterns = lanternCoords.map(([lx, lz], i) =>
      add(center, geo.sphere, i % 2 ? '#ffcf64' : '#ff9860', lx, 0.155, lz, 0.068, 0.056, 0.068, 'glow', false, 1.25),
    );

    return { vessels, lanterns };
  }

  function dispose() {
    for (const g of ownedGeos) g.dispose();
    for (const m of matCache.values()) m.dispose();
    ownedGeos.clear();
    matCache.clear();
  }

  return { buildLandmarkMiniature, buildSpecialTile, buildDevelopment, buildStandardBuilding, buildAvatarBuilding, buildCenterDiorama, dispose };
}
