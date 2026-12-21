import {
  AdditiveBlending,
  CylinderGeometry,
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

export type CharFXKind = 'win' | 'defeat' | 'bankrupt' | 'bankrupt_deal';

type Seed = {
  angle: number;
  speed: number;
  lift: number;
  spin: number;
  phase: number;
  size: number;
};

type Slot = {
  group: Group;
  ring: Mesh<TorusGeometry, MeshBasicMaterial>;
  crown: Mesh<OctahedronGeometry, MeshStandardMaterial>;
  particles: Mesh<BufferGeometry, MeshStandardMaterial>[];
  light: PointLight;
  active: boolean;
  kind: CharFXKind;
  target: Object3D | null;
  basePos: Vector3;
  baseScale: number;
  start: number;
  hideAfter: boolean;
};

const durations: Record<CharFXKind, number> = {
  win: Infinity,
  defeat: 1450,
  bankrupt: 1200,
  bankrupt_deal: 1250,
};

const particleSeeds: Seed[] = Array.from({ length: 14 }, (_, i) => ({
  angle: (i / 14) * Math.PI * 2 + (i % 3) * 0.17,
  speed: 0.65 + ((i * 37) % 100) / 140,
  lift: 0.6 + ((i * 53) % 100) / 120,
  spin: 2.2 + (i % 5) * 0.9,
  phase: (i * 0.81) % (Math.PI * 2),
  size: 0.72 + ((i * 43) % 100) / 140,
}));

function easeOutCubic(t: number) {
  return 1 - (1 - t) ** 3;
}

export function createCharacterFX(parent: Object3D) {
  const starGeo = new OctahedronGeometry(1, 0);
  const coinGeo = new CylinderGeometry(1, 1, 0.28, 12);
  const orbGeo = new SphereGeometry(1, 8, 6);
  const ringGeo = new TorusGeometry(1, 0.065, 10, 32);

  function createSlot(): Slot {
    const g = new Group();
    g.visible = false;
    parent.add(g);

    const ring = new Mesh(
      ringGeo,
      new MeshBasicMaterial({
        color: '#ffd666',
        transparent: true,
        opacity: 0,
        depthWrite: false,
        blending: AdditiveBlending,
      }),
    );
    ring.rotation.x = Math.PI / 2;
    g.add(ring);

    const crown = new Mesh(
      starGeo,
      new MeshStandardMaterial({
        color: '#ffe078',
        emissive: '#ffbe3b',
        emissiveIntensity: 1.25,
        roughness: 0.2,
        metalness: 0.6,
      }),
    );
    crown.visible = false;
    g.add(crown);

    const particles = particleSeeds.map(() => {
      const mat = new MeshStandardMaterial({
        color: '#ffe078',
        emissive: '#ffe078',
        emissiveIntensity: 0.9,
        roughness: 0.25,
        metalness: 0.2,
        transparent: true,
        opacity: 0,
      });
      const m = new Mesh<BufferGeometry, MeshStandardMaterial>(starGeo, mat);
      m.visible = false;
      g.add(m);
      return m;
    });

    const light = new PointLight('#ffe078', 0, 4.2, 1.6);
    g.add(light);

    return {
      group: g,
      ring,
      crown,
      particles,
      light,
      active: false,
      kind: 'win',
      target: null,
      basePos: new Vector3(),
      baseScale: 0.84,
      start: 0,
      hideAfter: false,
    };
  }

  const slots: Slot[] = [createSlot(), createSlot(), createSlot(), createSlot()];

  function resetSlot(slot: Slot) {
    if (slot.target) {
      slot.target.position.copy(slot.basePos);
      slot.target.rotation.set(0, 0, 0);
      slot.target.scale.setScalar(slot.baseScale);
      if (slot.hideAfter) slot.target.visible = false;
    }
    slot.active = false;
    slot.target = null;
    slot.hideAfter = false;
    slot.group.visible = false;
    slot.crown.visible = false;
    slot.light.intensity = 0;
    slot.particles.forEach(p => { p.visible = false; });
  }

  function play(kind: CharFXKind, target: Object3D, basePos: Vector3, baseScale: number, hideAfter = false) {
    let slot = slots.find(item => item.active && item.target === target);
    if (slot) resetSlot(slot);
    slot = slots.find(item => !item.active) ?? slots[0];
    if (slot.active) resetSlot(slot);

    slot.active = true;
    slot.kind = kind;
    slot.target = target;
    slot.basePos.copy(basePos);
    slot.baseScale = baseScale;
    slot.start = performance.now();
    slot.hideAfter = hideAfter;
    slot.group.visible = true;
    slot.group.position.copy(basePos);
    target.visible = true;
    target.position.copy(basePos);
    target.rotation.set(0, 0, 0);
    target.scale.setScalar(baseScale);

    const palette =
      kind === 'win'
        ? ['#ffe27a', '#8cf7c5', '#ff9b7a']
        : kind === 'bankrupt_deal'
          ? ['#ffd35c', '#ff6454', '#fff0a8']
          : kind === 'bankrupt'
            ? ['#ff6b6b', '#b86bff', '#8c8c9c']
            : ['#ff594a', '#55364a', '#2b242c'];

    slot.ring.material.color.set(palette[0]);
    slot.ring.material.opacity = 0;
    slot.crown.visible = kind === 'win';
    slot.light.color.set(kind === 'defeat' ? '#ff4d42' : kind === 'bankrupt' ? '#d95772' : '#ffcf5c');

    const shape = kind === 'bankrupt_deal' ? coinGeo : kind === 'win' ? starGeo : orbGeo;
    slot.particles.forEach((p, i) => {
      p.geometry = shape;
      const col = palette[i % palette.length];
      p.material.color.set(col);
      p.material.emissive.set(col);
      p.material.emissiveIntensity = kind === 'defeat' ? 0.5 : 1.05;
      p.material.opacity = 0;
      p.visible = true;
    });
  }

  function update(now: number) {
    for (const slot of slots) {
      if (!slot.active || !slot.target) continue;
      const elapsed = now - slot.start;
      const duration = durations[slot.kind];
      if (elapsed >= duration) {
        resetSlot(slot);
        continue;
      }

      const target = slot.target;
      const bp = slot.basePos;

      if (slot.kind === 'win') {
        const s = elapsed * 0.0042;
        const hop = Math.abs(Math.sin(s)) * 0.28;
        target.position.set(bp.x, bp.y + hop, bp.z);
        target.rotation.set(0, s * 1.15, Math.sin(s) * 0.09);
        target.scale.setScalar(slot.baseScale * (1.03 + Math.sin(s * 2) * 0.04));

        slot.crown.visible = true;
        slot.crown.position.set(0, 1.18 + Math.sin(s * 1.6) * 0.08, 0);
        slot.crown.rotation.y = s * 1.8;
        slot.crown.scale.setScalar(0.14);

        const pulse = (elapsed % 1200) / 1200;
        slot.ring.position.set(0, 0.08, 0);
        slot.ring.scale.setScalar(0.45 + easeOutCubic(pulse) * 0.95);
        slot.ring.material.opacity = (1 - pulse) * 0.72;

        slot.light.position.set(0, 0.95, 0);
        slot.light.intensity = 1.9 + Math.sin(s * 2) * 0.45;

        slot.particles.forEach((p, i) => {
          const seed = particleSeeds[i];
          const local = ((elapsed * 0.00075 + i / slot.particles.length) % 1);
          const ang = seed.angle + local * 3.2;
          const r = 0.26 + Math.sin(local * Math.PI) * 0.56 * seed.speed;
          p.position.set(Math.cos(ang) * r, 0.1 + local * 1.65 * seed.lift, Math.sin(ang) * r);
          p.rotation.set(local * 6, ang, local * 4);
          p.scale.setScalar(0.065 * seed.size * (1 - local * 0.45));
          p.material.opacity = Math.sin(local * Math.PI) * 0.95;
        });
      } else if (slot.kind === 'bankrupt_deal') {
        const t = elapsed / duration;
        const jump = t < 0.55 ? Math.sin((t / 0.55) * Math.PI) * 0.42 : 0;
        const spin = t < 0.6 ? easeOutCubic(t / 0.6) * Math.PI * 2 : 0;
        target.position.set(bp.x, bp.y + jump, bp.z);
        target.rotation.set(0, spin, Math.sin(t * Math.PI * 4) * (1 - t) * 0.08);
        target.scale.setScalar(slot.baseScale * (1 + (t < 0.4 ? Math.sin((t / 0.4) * Math.PI) * 0.14 : 0)));

        slot.ring.position.set(0, 0.1, 0);
        slot.ring.scale.setScalar(0.32 + easeOutCubic(t) * 1.25);
        slot.ring.material.opacity = (1 - t) * 0.85;

        slot.light.position.set(0, 0.9, 0);
        slot.light.intensity = 2.6 * (1 - t);

        slot.particles.forEach((p, i) => {
          const seed = particleSeeds[i];
          const r = 0.2 + easeOutCubic(t) * 0.95 * seed.speed;
          const py = 0.2 + Math.sin(t * Math.PI * 0.95) * 1.35 * seed.lift;
          p.position.set(Math.cos(seed.angle) * r, py, Math.sin(seed.angle) * r);
          p.rotation.set(Math.PI / 2, seed.angle + t * 5, t * seed.spin * 2);
          p.scale.setScalar(0.085 * seed.size * (1 - t * 0.35));
          p.material.opacity = (1 - t ** 1.7) * 0.95;
        });
      } else if (slot.kind === 'bankrupt') {
        const t = elapsed / duration;
        const shake = Math.sin(t * Math.PI * 10) * (1 - t) * 0.08;
        const slump = Math.sin(Math.min(1, t * 1.3) * Math.PI) * 0.26;
        target.position.set(bp.x + shake, bp.y - slump * 0.12, bp.z);
        target.rotation.set(slump, 0, Math.sin(t * Math.PI * 6) * (1 - t) * 0.14);
        target.scale.setScalar(slot.baseScale * (1 - slump * 0.12));

        slot.ring.position.set(0, 0.16, 0);
        slot.ring.scale.setScalar(0.35 + easeOutCubic(t) * 0.95);
        slot.ring.material.opacity = (1 - t) * 0.78;

        slot.light.position.set(0, 0.65, 0);
        slot.light.intensity = 1.6 * (1 - t);

        slot.particles.forEach((p, i) => {
          const seed = particleSeeds[i];
          const r = 0.18 + t * 0.65 * seed.speed;
          const py = Math.max(0.05, 0.95 - t * 0.95 * seed.lift);
          p.position.set(Math.cos(seed.angle) * r, py, Math.sin(seed.angle) * r);
          p.scale.setScalar(0.06 * seed.size * (1 - t * 0.45));
          p.material.opacity = (1 - t) * 0.85;
        });
      } else {
        const t = elapsed / duration;
        const stagger = t < 0.3 ? Math.sin(t * Math.PI * 12) * 0.09 : 0;
        const fall = t < 0.2 ? 0 : easeOutCubic((t - 0.2) / 0.8);
        const tilt = fall * (Math.PI * 0.52);
        const shrink = Math.max(0.02, 1 - Math.max(0, (t - 0.55) / 0.45));

        target.position.set(bp.x + stagger, bp.y - fall * 0.24, bp.z);
        target.rotation.set(tilt, fall * 1.4, stagger * 0.9);
        target.scale.setScalar(slot.baseScale * shrink);

        slot.ring.position.set(0, 0.1, 0);
        slot.ring.scale.setScalar(0.3 + easeOutCubic(t) * 1.35);
        slot.ring.material.opacity = (1 - t) * 0.9;

        slot.light.position.set(0, 0.55, 0);
        slot.light.intensity = 2.1 * (1 - t);

        slot.particles.forEach((p, i) => {
          const seed = particleSeeds[i];
          const ang = seed.angle + t * 3.8;
          const r = 0.15 + easeOutCubic(t) * 0.98 * seed.speed;
          const py = 0.12 + easeOutCubic(t) * 1.15 * seed.lift;
          p.position.set(Math.cos(ang) * r, py, Math.sin(ang) * r);
          p.scale.setScalar(0.08 * seed.size * (1 - t * 0.55));
          p.material.opacity = (1 - t ** 1.4) * 0.9;
        });
      }
    }
  }

  function clear() {
    for (const slot of slots) resetSlot(slot);
  }

  function isActive() {
    return slots.some(slot => slot.active);
  }

  function dispose() {
    clear();
    starGeo.dispose();
    coinGeo.dispose();
    orbGeo.dispose();
    ringGeo.dispose();
    for (const slot of slots) {
      slot.group.removeFromParent();
      slot.ring.material.dispose();
      slot.crown.material.dispose();
      slot.particles.forEach(p => p.material.dispose());
    }
  }

  return { play, update, isActive, clear, dispose };
}
