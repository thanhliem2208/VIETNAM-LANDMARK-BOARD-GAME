import {
  AdditiveBlending,
  BoxGeometry,
  ConeGeometry,
  Group,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  OctahedronGeometry,
  PointLight,
  SphereGeometry,
  TorusGeometry,
  Vector3,
} from 'three';
import type { BufferGeometry, Object3D } from 'three';
import type { DiceSkin } from './equipment.ts';

export const diceAngles: readonly (readonly [number, number])[] = [
  [0, 0],
  [-Math.PI / 2, 0],
  [0, Math.PI / 2],
  [0, -Math.PI / 2],
  [Math.PI / 2, 0],
  [Math.PI, 0],
];

export const diceRollDuration = 1120;
const launchEnd = 560;
const impactEnd = 900;

type ParticleSeed = {
  angle: number;
  speed: number;
  lift: number;
  tilt: number;
  phase: number;
  spin: number;
  size: number;
};

type RingSpec = {
  maxScale: number;
  delay: number;
  tiltX: number;
  tiltZ: number;
  spinSpeed: number;
  color: string;
};

type SkinVisual = {
  primary: string;
  secondary: string;
  glow: string;
  trailCount: number;
  particleShape: 'sphere' | 'shard' | 'flake' | 'voxel';
  rayCount: number;
  rings: readonly RingSpec[];
  lightIntensity: number;
};

const skinVisuals: Record<string, SkinVisual> = {
  ivory: {
    primary: '#ffe5a3',
    secondary: '#d8b575',
    glow: '#ffdf9e',
    trailCount: 6,
    particleShape: 'sphere',
    rayCount: 0,
    rings: [{ maxScale: 1.9, delay: 0, tiltX: Math.PI / 2, tiltZ: 0, spinSpeed: 0.4, color: '#e6c278' }],
    lightIntensity: 1.4,
  },
  lacquer: {
    primary: '#ffd778',
    secondary: '#c83440',
    glow: '#ffb868',
    trailCount: 8,
    particleShape: 'flake',
    rayCount: 0,
    rings: [
      { maxScale: 2.2, delay: 0, tiltX: Math.PI / 2, tiltZ: 0, spinSpeed: 0.8, color: '#ffd778' },
      { maxScale: 2.75, delay: 0.14, tiltX: Math.PI / 2, tiltZ: 0, spinSpeed: -0.6, color: '#b52a36' },
    ],
    lightIntensity: 2.2,
  },
  jade: {
    primary: '#99e2a0',
    secondary: '#e7ffcb',
    glow: '#62e0a5',
    trailCount: 8,
    particleShape: 'shard',
    rayCount: 8,
    rings: [
      { maxScale: 2.15, delay: 0, tiltX: Math.PI / 2, tiltZ: 0, spinSpeed: 0.5, color: '#99e2a0' },
      { maxScale: 2.65, delay: 0.18, tiltX: Math.PI / 2, tiltZ: 0, spinSpeed: -0.45, color: '#e7ffcb' },
    ],
    lightIntensity: 2.2,
  },
  circuit: {
    primary: '#32c8e6',
    secondary: '#91f9ff',
    glow: '#3ce0ff',
    trailCount: 9,
    particleShape: 'voxel',
    rayCount: 0,
    rings: [
      { maxScale: 2.1, delay: 0, tiltX: Math.PI / 2, tiltZ: 0, spinSpeed: 0, color: '#32c8e6' },
      { maxScale: 2.7, delay: 0.15, tiltX: Math.PI / 2, tiltZ: 0, spinSpeed: 0, color: '#91f9ff' },
    ],
    lightIntensity: 2.6,
  },
  nova: {
    primary: '#c9a6ff',
    secondary: '#f1eaff',
    glow: '#a87dff',
    trailCount: 10,
    particleShape: 'shard',
    rayCount: 8,
    rings: [
      { maxScale: 2.4, delay: 0, tiltX: Math.PI / 2 - 0.35, tiltZ: 0.28, spinSpeed: 2.6, color: '#f1eaff' },
      { maxScale: 2.9, delay: 0.12, tiltX: Math.PI / 2 + 0.42, tiltZ: -0.35, spinSpeed: -2.1, color: '#c9a6ff' },
      { maxScale: 1.9, delay: 0.05, tiltX: Math.PI / 2, tiltZ: 0, spinSpeed: 1.8, color: '#8669ff' },
    ],
    lightIntensity: 3.1,
  },
  frost: {
    primary: '#a3f1ff',
    secondary: '#f4ffff',
    glow: '#7be8ff',
    trailCount: 8,
    particleShape: 'shard',
    rayCount: 6,
    rings: [
      { maxScale: 2.25, delay: 0, tiltX: Math.PI / 2, tiltZ: 0, spinSpeed: 0.9, color: '#a3f1ff' },
      { maxScale: 1.7, delay: 0.16, tiltX: Math.PI / 2, tiltZ: 0, spinSpeed: -1.1, color: '#f4ffff' },
    ],
    lightIntensity: 2.4,
  },
  sun: {
    primary: '#ffe088',
    secondary: '#ffae38',
    glow: '#ffd052',
    trailCount: 10,
    particleShape: 'sphere',
    rayCount: 12,
    rings: [
      { maxScale: 2.45, delay: 0, tiltX: Math.PI / 2, tiltZ: 0, spinSpeed: 1.2, color: '#ffe088' },
      { maxScale: 3.0, delay: 0.14, tiltX: Math.PI / 2, tiltZ: 0, spinSpeed: -0.8, color: '#ffae38' },
    ],
    lightIntensity: 3.6,
  },
  void: {
    primary: '#da72ff',
    secondary: '#ffc0ef',
    glow: '#c252ff',
    trailCount: 10,
    particleShape: 'shard',
    rayCount: 0,
    rings: [
      { maxScale: 2.55, delay: 0, tiltX: Math.PI / 2 - 0.36, tiltZ: 0.24, spinSpeed: 4.5, color: '#da72ff' },
      { maxScale: 2.1, delay: 0.08, tiltX: Math.PI / 2 + 0.3, tiltZ: -0.22, spinSpeed: -3.8, color: '#ffc0ef' },
    ],
    lightIntensity: 2.9,
  },
  arcade: {
    primary: '#ff5e8a',
    secondary: '#ffea75',
    glow: '#ff70a0',
    trailCount: 8,
    particleShape: 'voxel',
    rayCount: 0,
    rings: [
      { maxScale: 2.2, delay: 0, tiltX: Math.PI / 2, tiltZ: 0, spinSpeed: 0, color: '#ff5e8a' },
      { maxScale: 2.7, delay: 0.14, tiltX: Math.PI / 2, tiltZ: 0, spinSpeed: 0, color: '#ffea75' },
    ],
    lightIntensity: 2.5,
  },
  chakra: {
    primary: '#ffad42',
    secondary: '#7ef5ff',
    glow: '#ff9638',
    trailCount: 9,
    particleShape: 'flake',
    rayCount: 8,
    rings: [
      { maxScale: 2.35, delay: 0, tiltX: Math.PI / 2, tiltZ: 0, spinSpeed: 2.4, color: '#ffad42' },
      { maxScale: 2.8, delay: 0.12, tiltX: Math.PI / 2, tiltZ: 0, spinSpeed: -1.8, color: '#7ef5ff' },
    ],
    lightIntensity: 2.8,
  },
  compass_sea: {
    primary: '#59b8ff',
    secondary: '#ffe68c',
    glow: '#42a8ff',
    trailCount: 9,
    particleShape: 'shard',
    rayCount: 8,
    rings: [
      { maxScale: 2.4, delay: 0, tiltX: Math.PI / 2, tiltZ: 0, spinSpeed: 1.4, color: '#59b8ff' },
      { maxScale: 2.9, delay: 0.14, tiltX: Math.PI / 2, tiltZ: 0, spinSpeed: -1.2, color: '#e65545' },
    ],
    lightIntensity: 2.9,
  },
  dragon_orb: {
    primary: '#ffe066',
    secondary: '#ff5938',
    glow: '#ffba42',
    trailCount: 10,
    particleShape: 'sphere',
    rayCount: 12,
    rings: [
      { maxScale: 2.6, delay: 0, tiltX: Math.PI / 2, tiltZ: 0, spinSpeed: 2.2, color: '#ffe066' },
      { maxScale: 3.15, delay: 0.12, tiltX: Math.PI / 2 - 0.25, tiltZ: 0.2, spinSpeed: -1.8, color: '#ff5938' },
    ],
    lightIntensity: 3.7,
  },
  shenron_gold: {
    primary: '#62f29c',
    secondary: '#ffe066',
    glow: '#3ce080',
    trailCount: 10,
    particleShape: 'shard',
    rayCount: 12,
    rings: [
      { maxScale: 2.7, delay: 0, tiltX: Math.PI / 2, tiltZ: 0, spinSpeed: 2.6, color: '#ffe066' },
      { maxScale: 3.25, delay: 0.1, tiltX: Math.PI / 2 - 0.3, tiltZ: 0.25, spinSpeed: -2.1, color: '#62f29c' },
      { maxScale: 2.0, delay: 0.18, tiltX: Math.PI / 2 + 0.28, tiltZ: -0.22, spinSpeed: 3.0, color: '#fff2a6' },
    ],
    lightIntensity: 3.9,
  },
  sakura_bloom: {
    primary: '#ff9ec2',
    secondary: '#ffe8f0',
    glow: '#ff8fb8',
    trailCount: 8,
    particleShape: 'flake',
    rayCount: 0,
    rings: [
      { maxScale: 2.15, delay: 0, tiltX: Math.PI / 2, tiltZ: 0, spinSpeed: 0.9, color: '#ff9ec2' },
      { maxScale: 2.65, delay: 0.15, tiltX: Math.PI / 2, tiltZ: 0, spinSpeed: -0.7, color: '#ffe8f0' },
    ],
    lightIntensity: 2.2,
  },
  storm_volt: {
    primary: '#fff066',
    secondary: '#59c2ff',
    glow: '#4ac8ff',
    trailCount: 9,
    particleShape: 'shard',
    rayCount: 8,
    rings: [
      { maxScale: 2.4, delay: 0, tiltX: Math.PI / 2, tiltZ: 0, spinSpeed: 2.8, color: '#59c2ff' },
      { maxScale: 2.85, delay: 0.12, tiltX: Math.PI / 2, tiltZ: 0, spinSpeed: -2.4, color: '#fff066' },
    ],
    lightIntensity: 3.2,
  },
  phoenix_ember: {
    primary: '#ff7d38',
    secondary: '#ffef94',
    glow: '#ff5c24',
    trailCount: 10,
    particleShape: 'flake',
    rayCount: 12,
    rings: [
      { maxScale: 2.6, delay: 0, tiltX: Math.PI / 2, tiltZ: 0, spinSpeed: 1.8, color: '#ff7d38' },
      { maxScale: 3.15, delay: 0.12, tiltX: Math.PI / 2, tiltZ: 0, spinSpeed: -1.4, color: '#ffef94' },
    ],
    lightIntensity: 3.7,
  },
  galaxy_crown: {
    primary: '#d8c2ff',
    secondary: '#ffd875',
    glow: '#b496ff',
    trailCount: 10,
    particleShape: 'shard',
    rayCount: 10,
    rings: [
      { maxScale: 2.65, delay: 0, tiltX: Math.PI / 2 - 0.34, tiltZ: 0.22, spinSpeed: 3.2, color: '#ffd875' },
      { maxScale: 3.25, delay: 0.1, tiltX: Math.PI / 2 + 0.32, tiltZ: -0.26, spinSpeed: -2.6, color: '#d8c2ff' },
      { maxScale: 2.1, delay: 0.18, tiltX: Math.PI / 2, tiltZ: 0, spinSpeed: 2.0, color: '#8cf2ff' },
    ],
    lightIntensity: 4.0,
  },
  cursed_energy: {
    primary: '#6ef2ff',
    secondary: '#a86bff',
    glow: '#78d5ff',
    trailCount: 10,
    particleShape: 'shard',
    rayCount: 8,
    rings: [
      { maxScale: 2.5, delay: 0, tiltX: Math.PI / 2 - 0.25, tiltZ: 0.18, spinSpeed: 3.0, color: '#6ef2ff' },
      { maxScale: 3.05, delay: 0.12, tiltX: Math.PI / 2 + 0.22, tiltZ: -0.18, spinSpeed: -2.5, color: '#a86bff' },
    ],
    lightIntensity: 3.4,
  },
  haori_lacquer: {
    primary: '#70e0b2',
    secondary: '#f5b8e2',
    glow: '#45d49c',
    trailCount: 9,
    particleShape: 'flake',
    rayCount: 8,
    rings: [
      { maxScale: 2.35, delay: 0, tiltX: Math.PI / 2, tiltZ: 0, spinSpeed: 1.5, color: '#70e0b2' },
      { maxScale: 2.85, delay: 0.14, tiltX: Math.PI / 2, tiltZ: 0, spinSpeed: -1.2, color: '#f5b8e2' },
    ],
    lightIntensity: 2.8,
  },
  chainsaw_blood: {
    primary: '#ff6f38',
    secondary: '#ffcf59',
    glow: '#e63e32',
    trailCount: 9,
    particleShape: 'voxel',
    rayCount: 8,
    rings: [
      { maxScale: 2.4, delay: 0, tiltX: Math.PI / 2, tiltZ: 0, spinSpeed: 3.2, color: '#ff6f38' },
      { maxScale: 2.9, delay: 0.12, tiltX: Math.PI / 2, tiltZ: 0, spinSpeed: -2.4, color: '#ffcf59' },
    ],
    lightIntensity: 3.1,
  },
  materia_crystal: {
    primary: '#b8ffdf',
    secondary: '#70d9b8',
    glow: '#59e8a8',
    trailCount: 10,
    particleShape: 'shard',
    rayCount: 8,
    rings: [
      { maxScale: 2.45, delay: 0, tiltX: Math.PI / 2 - 0.2, tiltZ: 0.2, spinSpeed: 2.2, color: '#b8ffdf' },
      { maxScale: 3.0, delay: 0.14, tiltX: Math.PI / 2 + 0.2, tiltZ: -0.2, spinSpeed: -1.8, color: '#70d9b8' },
    ],
    lightIntensity: 3.3,
  },
};

function makeSeeds(count: number): ParticleSeed[] {
  return Array.from({ length: count }, (_, i) => {
    const a = (i / count) * Math.PI * 2 + (i % 3) * 0.19;
    return {
      angle: a,
      speed: 0.72 + ((i * 37) % 100) / 140,
      lift: 0.55 + ((i * 53) % 100) / 110,
      tilt: (((i * 29) % 100) / 100 - 0.5) * 1.4,
      phase: (i * 0.73) % (Math.PI * 2),
      spin: 2.5 + (i % 5) * 1.15,
      size: 0.7 + ((i * 41) % 100) / 120,
    };
  });
}

function easeOutCubic(t: number) {
  return 1 - (1 - t) ** 3;
}

export function createDiceRollFX(parent: Object3D, effectScale = 1) {
  const fxGroup = new Group();
  fxGroup.visible = false;
  parent.add(fxGroup);

  const sphereGeo = new SphereGeometry(1, 10, 8);
  const shardGeo = new OctahedronGeometry(1, 0);
  const flakeGeo = new BoxGeometry(1, 0.14, 0.72);
  const voxelGeo = new BoxGeometry(1, 1, 1);
  const rayGeo = new ConeGeometry(0.16, 1, 5);
  const ringGeo = new TorusGeometry(1, 0.045, 10, 40);
  const squareRingGeo = new TorusGeometry(1, 0.048, 8, 4);
  squareRingGeo.rotateZ(Math.PI / 4);

  const shapeMap = {
    sphere: sphereGeo,
    shard: shardGeo,
    flake: flakeGeo,
    voxel: voxelGeo,
  };

  const trails = Array.from({ length: 10 }, () => {
    const mat = new MeshBasicMaterial({
      color: '#ffffff',
      transparent: true,
      opacity: 0,
      depthWrite: false,
      blending: AdditiveBlending,
    });
    const m = new Mesh(sphereGeo, mat);
    m.visible = false;
    fxGroup.add(m);
    return m;
  });

  const rings = Array.from({ length: 3 }, () => {
    const mat = new MeshBasicMaterial({
      color: '#ffffff',
      transparent: true,
      opacity: 0,
      depthWrite: false,
      blending: AdditiveBlending,
    });
    const m = new Mesh(ringGeo, mat);
    m.visible = false;
    fxGroup.add(m);
    return m;
  });

  const particleSeeds = makeSeeds(22);
  const particles: Mesh<BufferGeometry, MeshStandardMaterial>[] = particleSeeds.map(() => {
    const mat = new MeshStandardMaterial({
      color: '#ffffff',
      emissive: '#ffffff',
      emissiveIntensity: 0.9,
      roughness: 0.25,
      metalness: 0.15,
      transparent: true,
      opacity: 0,
    });
    const m = new Mesh<BufferGeometry, MeshStandardMaterial>(sphereGeo, mat);
    m.visible = false;
    fxGroup.add(m);
    return m;
  });

  const rays = Array.from({ length: 12 }, () => {
    const mat = new MeshStandardMaterial({
      color: '#ffffff',
      emissive: '#ffffff',
      emissiveIntensity: 1.05,
      roughness: 0.2,
      metalness: 0.25,
      transparent: true,
      opacity: 0,
    });
    const m = new Mesh(rayGeo, mat);
    m.visible = false;
    fxGroup.add(m);
    return m;
  });

  const glowLight = new PointLight('#ffe5a3', 0, 5.5 * effectScale, 1.5);
  fxGroup.add(glowLight);

  let activeSkinId = 'ivory';
  let activeRank = 0;
  let tierFactor = 0.72;
  let activeParticles = 12;
  let activeVisual = skinVisuals.ivory;
  let faceResult = 1;
  let baseScale = 1;
  let capturedDie: Object3D | null = null;
  let capturedWrapper: Object3D | null = null;
  const startPos = new Vector3();
  const landPos = new Vector3();
  const tempPos = new Vector3();
  const trailHistory: Vector3[] = Array.from({ length: trails.length }, () => new Vector3());

  function sampleFlightPosition(t: number, out: Vector3) {
    out.lerpVectors(startPos, landPos, t);
    if (activeSkinId === 'nova') {
      const swirl = (1 - t) * 0.72 * effectScale;
      const theta = t * Math.PI * 3.2;
      out.x += Math.cos(theta) * swirl;
      out.z += Math.sin(theta) * swirl;
      out.y += Math.sin(t * Math.PI) * 2.15 * effectScale + (1 - t) * 1.1 * effectScale;
    } else if (activeSkinId === 'void') {
      const spiral = Math.sin(t * Math.PI) * 0.42 * effectScale;
      out.x += Math.cos(t * Math.PI * 4) * spiral;
      out.z += Math.sin(t * Math.PI * 4) * spiral;
      out.y += Math.sin(t * Math.PI) * 1.85 * effectScale + (1 - t) * 0.65 * effectScale;
    } else if (activeSkinId === 'sun') {
      out.y += Math.sin(t * Math.PI) * 2.7 * effectScale + (1 - t) * 0.9 * effectScale;
    } else if (activeSkinId === 'jade') {
      out.y += Math.sin(t * Math.PI) * 1.65 * effectScale + Math.sin(t * Math.PI * 3) * 0.14 * (1 - t) * effectScale;
    } else if (activeSkinId === 'circuit') {
      const stepped = Math.floor(t * 7) / 7;
      out.lerpVectors(startPos, landPos, t * 0.75 + stepped * 0.25);
      out.y += Math.abs(Math.sin(t * Math.PI * 2.5)) * (1 - t * 0.65) * 1.8 * effectScale;
    } else if (activeSkinId === 'frost') {
      out.y += Math.abs(Math.sin(t * Math.PI * 2)) * (1 - t * 0.72) * 1.65 * effectScale;
    } else if (activeSkinId === 'lacquer') {
      out.y += Math.sin(t * Math.PI) * 2.35 * effectScale + Math.abs(Math.sin(t * Math.PI * 2)) * (1 - t) * 0.5 * effectScale;
    } else {
      out.y += Math.abs(Math.sin(t * Math.PI * 2)) * (1 - t) * 2.15 * effectScale;
    }
    return out;
  }

  function start(skin: DiceSkin, from: Vector3, to: Vector3, result: number, die: Object3D) {
    activeSkinId = skin.id;
    activeRank = Math.max(0, Math.min(8, skin.rank));
    tierFactor = 0.72 + (activeRank / 8) * 0.92;
    activeParticles = Math.min(particles.length, Math.round(10 + (activeRank / 8) * 12));
    activeVisual = skinVisuals[skin.id] ?? skinVisuals.ivory;
    faceResult = Math.max(1, Math.min(6, Math.round(result)));
    startPos.copy(from);
    landPos.copy(to);
    baseScale = die.scale.x;
    capturedDie = die;
    fxGroup.visible = true;

    const useSquare = skin.id === 'circuit';
    rings.forEach((ring, i) => {
      const spec = activeVisual.rings[i];
      ring.visible = Boolean(spec);
      if (spec) {
        ring.geometry = useSquare ? squareRingGeo : ringGeo;
        (ring.material as MeshBasicMaterial).color.set(spec.color);
        (ring.material as MeshBasicMaterial).opacity = 0;
        ring.position.set(landPos.x, landPos.y - 0.14 * effectScale, landPos.z);
        ring.rotation.set(spec.tiltX, 0, spec.tiltZ);
        ring.scale.setScalar(0.1 * effectScale);
      }
    });

    const pGeo = shapeMap[activeVisual.particleShape];
    particles.forEach((p, i) => {
      p.geometry = pGeo;
      const mat = p.material as MeshStandardMaterial;
      const col = i % 2 === 0 ? activeVisual.primary : activeVisual.secondary;
      mat.color.set(col);
      mat.emissive.set(col);
      mat.emissiveIntensity = 0.55 + (activeRank / 8) * 1.15;
      mat.opacity = 0;
      p.visible = false;
    });

    rays.forEach((r, i) => {
      r.visible = i < activeVisual.rayCount;
      if (r.visible) {
        const mat = r.material as MeshStandardMaterial;
        const col = i % 2 === 0 ? activeVisual.primary : activeVisual.secondary;
        mat.color.set(col);
        mat.emissive.set(col);
        mat.emissiveIntensity = 0.75 + (activeRank / 8) * 1.1;
        mat.opacity = 0;
      }
    });

    trails.forEach((tr, i) => {
      const mat = tr.material as MeshBasicMaterial;
      mat.color.set(i % 2 === 0 ? activeVisual.primary : activeVisual.secondary);
      mat.opacity = 0;
      tr.visible = false;
      trailHistory[i].copy(from);
    });

    glowLight.color.set(activeVisual.glow);
    glowLight.intensity = 0;
    glowLight.position.copy(from);
  }

  function update(elapsed: number, die: Object3D, wrapper: Object3D) {
    capturedDie = die;
    capturedWrapper = wrapper;
    const clamped = Math.max(0, Math.min(elapsed, diceRollDuration));
    const [rx, rz] = diceAngles[faceResult - 1];

    if (clamped < launchEnd) {
      const t = clamped / launchEnd;
      const eased = easeOutCubic(t);
      sampleFlightPosition(t, tempPos);
      wrapper.position.copy(tempPos);
      wrapper.rotation.set(0, 0.22, 0);

      const spinDecay = 1 - eased;
      const spinTurns = activeSkinId === 'void' || activeSkinId === 'nova' ? Math.PI * 6 : Math.PI * 4;
      die.rotation.set(
        rx + spinDecay * spinTurns,
        0,
        rz + spinDecay * Math.PI * 2,
      );
      die.scale.setScalar(baseScale);

      glowLight.position.copy(tempPos);
      glowLight.intensity = activeVisual.lightIntensity * tierFactor * 0.55 * Math.sin(t * Math.PI);

      const visibleTrails = Math.min(trails.length, Math.max(4, Math.round(activeVisual.trailCount * (0.65 + (activeRank / 8) * 0.45))));
      for (let i = 0; i < visibleTrails; i++) {
        const lagT = Math.max(0, t - (i + 1) * 0.042);
        sampleFlightPosition(lagT, trailHistory[i]);
        const tr = trails[i];
        const fade = (1 - i / visibleTrails) * Math.min(1, t * 4) * (0.38 + (activeRank / 8) * 0.34);
        tr.visible = fade > 0.02;
        tr.position.copy(trailHistory[i]);
        tr.scale.setScalar((0.24 - i * 0.017) * effectScale * (0.85 + (activeRank / 8) * 0.35));
        (tr.material as MeshBasicMaterial).opacity = fade;
      }

      if (activeSkinId === 'void') {
        particles.forEach((p, i) => {
          const seed = particleSeeds[i];
          const pull = 1 - t;
          const dist = (0.35 + pull * 1.45 * seed.speed) * effectScale;
          const ang = seed.angle + t * 5.2 * seed.spin * 0.4;
          p.visible = true;
          p.position.set(
            tempPos.x + Math.cos(ang) * dist,
            tempPos.y + Math.sin(seed.tilt) * dist * 0.65,
            tempPos.z + Math.sin(ang) * dist,
          );
          p.rotation.set(ang, ang * 1.2, 0);
          p.scale.setScalar(0.08 * seed.size * effectScale);
          (p.material as MeshStandardMaterial).opacity = Math.min(0.9, t * 1.6);
        });
      }
    } else {
      const postT = Math.min(1, (clamped - launchEnd) / (impactEnd - launchEnd));
      const holdFade = clamped > impactEnd ? 1 - (clamped - impactEnd) / (diceRollDuration - impactEnd) : 1;
      const bounce = postT < 0.45 ? Math.sin((postT / 0.45) * Math.PI) * 0.22 * effectScale : 0;

      wrapper.position.set(landPos.x, landPos.y + bounce, landPos.z);
      wrapper.rotation.set(0, 0.22, 0);
      die.rotation.set(rx, 0, rz);

      const squash = postT < 0.3 ? Math.sin((postT / 0.3) * Math.PI) : 0;
      die.scale.set(
        baseScale * (1 + squash * 0.16),
        baseScale * (1 - squash * 0.18),
        baseScale * (1 + squash * 0.16),
      );

      glowLight.position.set(landPos.x, landPos.y + 0.35 * effectScale, landPos.z);
      glowLight.intensity = activeVisual.lightIntensity * tierFactor * (1 - postT * 0.6) * holdFade;

      trails.forEach(tr => {
        tr.visible = false;
      });

      const burstProgress = Math.min(1, (clamped - launchEnd) / (diceRollDuration - launchEnd));
      const easedBurst = easeOutCubic(burstProgress);

      rings.forEach((ring, i) => {
        const spec = activeVisual.rings[i];
        if (!spec) {
          ring.visible = false;
          return;
        }
        const local = Math.max(0, Math.min(1, (burstProgress - spec.delay) / (1 - spec.delay)));
        if (local <= 0) {
          ring.visible = false;
          return;
        }
        ring.visible = true;
        ring.position.set(landPos.x, landPos.y + (activeSkinId === 'void' || activeSkinId === 'nova' ? 0.08 : -0.18) * effectScale, landPos.z);
        const s = (0.35 + easeOutCubic(local) * spec.maxScale * tierFactor) * effectScale;
        ring.scale.setScalar(s);
        if (activeSkinId === 'nova' || activeSkinId === 'void') {
          ring.rotation.set(spec.tiltX, spec.spinSpeed * local * 1.4, spec.tiltZ);
        } else {
          ring.rotation.set(spec.tiltX, 0, spec.tiltZ + spec.spinSpeed * local * 1.4);
        }
        (ring.material as MeshBasicMaterial).opacity = Math.min(1, (1 - local) * (0.65 + (activeRank / 8) * 0.35));
      });

      particles.forEach((p, i) => {
        if (i >= activeParticles) {
          p.visible = false;
          return;
        }
        const seed = particleSeeds[i];
        p.visible = true;
        const opacity = (1 - burstProgress ** 1.65) * (0.72 + (activeRank / 8) * 0.28);
        (p.material as MeshStandardMaterial).opacity = Math.max(0, opacity);

        if (activeSkinId === 'circuit') {
          const axisAngle = (Math.floor(i % 4) * Math.PI) / 2;
          const dist = (0.28 + easedBurst * (1.25 + (i % 3) * 0.38) * seed.speed) * effectScale;
          const hop = (Math.sin(burstProgress * Math.PI) * 0.48 + (i % 2) * 0.22) * effectScale;
          p.position.set(
            landPos.x + Math.cos(axisAngle) * dist,
            landPos.y - 0.12 * effectScale + hop,
            landPos.z + Math.sin(axisAngle) * dist,
          );
          p.rotation.set(0, axisAngle, 0);
          p.scale.setScalar(0.11 * seed.size * (1 - burstProgress * 0.5) * effectScale);
        } else if (activeSkinId === 'lacquer') {
          const ang = seed.angle + burstProgress * 2.2;
          const dist = (0.32 + easedBurst * 1.42 * seed.speed) * effectScale;
          const py = landPos.y - 0.1 * effectScale + easedBurst * 1.75 * seed.lift * effectScale;
          p.position.set(landPos.x + Math.cos(ang) * dist, py, landPos.z + Math.sin(ang) * dist);
          p.rotation.set(burstProgress * seed.spin * 2, ang, burstProgress * seed.spin);
          p.scale.setScalar(0.18 * seed.size * (1 - burstProgress * 0.42) * effectScale);
        } else if (activeSkinId === 'nova') {
          const dist = (0.2 + easedBurst * 1.9 * seed.speed) * effectScale;
          p.position.set(
            landPos.x + Math.cos(seed.angle) * Math.cos(seed.tilt) * dist,
            landPos.y + Math.sin(seed.tilt) * dist + 0.1 * effectScale,
            landPos.z + Math.sin(seed.angle) * Math.cos(seed.tilt) * dist,
          );
          p.rotation.set(burstProgress * seed.spin, seed.angle, burstProgress * 2);
          p.scale.setScalar(0.12 * seed.size * (1 - burstProgress * 0.55) * effectScale);
        } else if (activeSkinId === 'void') {
          const ang = seed.angle + burstProgress * 5.0;
          const dist = (0.35 + easedBurst * 1.68 * seed.speed) * effectScale;
          p.position.set(
            landPos.x + Math.cos(ang) * dist,
            landPos.y + Math.sin(seed.tilt) * 0.55 * dist + 0.08 * effectScale,
            landPos.z + Math.sin(ang) * dist,
          );
          p.rotation.set(ang, ang * 1.4, 0);
          p.scale.setScalar(0.1 * seed.size * (1 - burstProgress * 0.48) * effectScale);
        } else if (activeSkinId === 'jade') {
          const ang = seed.angle + burstProgress * 1.25;
          const dist = (0.28 + easedBurst * 1.35 * seed.speed) * effectScale;
          const py = landPos.y - 0.1 * effectScale + easedBurst * 1.35 * seed.lift * effectScale;
          p.position.set(landPos.x + Math.cos(ang) * dist, py, landPos.z + Math.sin(ang) * dist);
          p.rotation.set(0, ang, burstProgress * 1.5);
          p.scale.setScalar(0.1 * seed.size * (1 - burstProgress * 0.48) * effectScale);
        } else if (activeSkinId === 'frost') {
          const dist = (0.3 + easedBurst * 1.5 * seed.speed) * effectScale;
          const py = landPos.y - 0.12 * effectScale + Math.sin(burstProgress * Math.PI) * 1.15 * seed.lift * effectScale;
          p.position.set(landPos.x + Math.cos(seed.angle) * dist, py, landPos.z + Math.sin(seed.angle) * dist);
          p.rotation.set(burstProgress * seed.spin, seed.angle, burstProgress * seed.spin * 0.7);
          p.scale.setScalar(0.11 * seed.size * (1 - burstProgress * 0.5) * effectScale);
        } else {
          const dist = (0.25 + easedBurst * 1.5 * seed.speed) * effectScale;
          const py = landPos.y - 0.15 * effectScale + Math.sin(burstProgress * Math.PI * 0.9) * 1.05 * seed.lift * effectScale;
          p.position.set(landPos.x + Math.cos(seed.angle) * dist, py, landPos.z + Math.sin(seed.angle) * dist);
          p.scale.setScalar(0.095 * seed.size * (1 - burstProgress * 0.55) * effectScale);
        }
      });

      rays.forEach((ray, i) => {
        if (i >= activeVisual.rayCount) {
          ray.visible = false;
          return;
        }
        ray.visible = true;
        const ang = (i / activeVisual.rayCount) * Math.PI * 2;
        const mat = ray.material as MeshStandardMaterial;
        mat.opacity = Math.max(0, (1 - burstProgress ** 1.4) * 0.92);

        if (activeSkinId === 'sun') {
          const dist = (0.58 + easedBurst * 1.45) * effectScale;
          ray.position.set(landPos.x + Math.cos(ang) * dist, landPos.y - 0.14 * effectScale, landPos.z + Math.sin(ang) * dist);
          ray.rotation.set(0, -ang + Math.PI / 2, Math.PI / 2);
          ray.scale.set(1.05 * effectScale, (0.55 + easedBurst * 0.85) * effectScale, 1.05 * effectScale);
        } else if (activeSkinId === 'frost') {
          const dist = (0.72 + easedBurst * 0.45) * effectScale;
          const height = (0.2 + Math.sin(Math.min(1, burstProgress * 1.15) * Math.PI) * 1.25) * effectScale;
          ray.position.set(landPos.x + Math.cos(ang) * dist, landPos.y - 0.2 * effectScale + height * 0.42, landPos.z + Math.sin(ang) * dist);
          ray.rotation.set(Math.sin(ang) * 0.28, 0, -Math.cos(ang) * 0.28);
          ray.scale.set(1.4 * effectScale, Math.max(0.05, height), 1.4 * effectScale);
        } else if (activeSkinId === 'jade') {
          const dist = (0.56 + easedBurst * 0.55) * effectScale;
          const open = 0.55 + easedBurst * 0.65;
          ray.position.set(landPos.x + Math.cos(ang) * dist, landPos.y - 0.08 * effectScale + easedBurst * 0.18 * effectScale, landPos.z + Math.sin(ang) * dist);
          ray.rotation.set(Math.sin(ang) * open, 0, -Math.cos(ang) * open);
          ray.scale.set(1.6 * effectScale, (0.45 + Math.sin(burstProgress * Math.PI) * 0.6) * effectScale, 0.7 * effectScale);
        } else {
          const dist = (0.45 + easedBurst * 1.25) * effectScale;
          ray.position.set(landPos.x + Math.cos(ang) * dist, landPos.y + Math.sin(i * 0.9) * 0.35 * easedBurst * effectScale, landPos.z + Math.sin(ang) * dist);
          ray.rotation.set(0, -ang + Math.PI / 2, Math.PI / 2);
          ray.scale.set(0.85 * effectScale, (0.45 + easedBurst * 0.7) * effectScale, 0.85 * effectScale);
        }
      });
    }
  }

  function stop() {
    fxGroup.visible = false;
    glowLight.intensity = 0;
    trails.forEach(tr => { tr.visible = false; });
    rings.forEach(ring => { ring.visible = false; });
    particles.forEach(p => { p.visible = false; });
    rays.forEach(r => { r.visible = false; });
    if (capturedDie) {
      capturedDie.scale.setScalar(baseScale);
    }
    if (capturedWrapper) {
      capturedWrapper.rotation.set(0, 0, 0);
    }
  }

  function dispose() {
    stop();
    fxGroup.removeFromParent();
    sphereGeo.dispose();
    shardGeo.dispose();
    flakeGeo.dispose();
    voxelGeo.dispose();
    rayGeo.dispose();
    ringGeo.dispose();
    squareRingGeo.dispose();
    trails.forEach(tr => (tr.material as MeshBasicMaterial).dispose());
    rings.forEach(ring => (ring.material as MeshBasicMaterial).dispose());
    particles.forEach(p => (p.material as MeshStandardMaterial).dispose());
    rays.forEach(r => (r.material as MeshStandardMaterial).dispose());
  }

  return { start, update, stop, dispose, duration: diceRollDuration };
}
