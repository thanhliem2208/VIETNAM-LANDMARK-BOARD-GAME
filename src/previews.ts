import {
  ACESFilmicToneMapping,
  CanvasTexture,
  DirectionalLight,
  Group,
  HemisphereLight,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  OrthographicCamera,
  PerspectiveCamera,
  PlaneGeometry,
  PMREMGenerator,
  Scene,
  SRGBColorSpace,
  Vector3,
  WebGLRenderer,
} from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { avatarModel, diceModel, petModel } from './models.ts';
import { createDiceRollFX } from './diceEffects.ts';
import { rollDieByRank } from './equipment.ts';
import type { Avatar, DiceSkin, Pet } from './equipment.ts';

const cache = new Map<string, string>();
let renderer: WebGLRenderer | undefined;
let envMap: ReturnType<PMREMGenerator['fromScene']>['texture'] | undefined;
let shadowTexture: CanvasTexture | undefined;

function getShadowTexture() {
  if (shadowTexture) return shadowTexture;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 128;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(64, 64, 8, 64, 64, 62);
  grad.addColorStop(0, 'rgba(0, 0, 0, 0.42)');
  grad.addColorStop(0.55, 'rgba(0, 0, 0, 0.16)');
  grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);
  shadowTexture = new CanvasTexture(canvas);
  shadowTexture.colorSpace = SRGBColorSpace;
  return shadowTexture;
}

function disposeObjectMaterials(root: Group | Mesh) {
  root.traverse(object => {
    if (!(object instanceof Mesh)) return;
    const materials = Array.isArray(object.material) ? object.material : [object.material];
    for (const material of materials) {
      if (material instanceof MeshStandardMaterial) {
        material.map?.dispose();
        material.bumpMap?.dispose();
        material.roughnessMap?.dispose();
        material.emissiveMap?.dispose();
        material.dispose();
      } else if (material instanceof MeshBasicMaterial) {
        material.dispose();
      }
    }
  });
}

function addStudioLights(scene: Scene) {
  const key = new DirectionalLight(0xfff0db, 2.35);
  key.position.set(3.2, 5.2, 4.4);
  const rim = new DirectionalLight(0xa6e8ff, 1.45);
  rim.position.set(-4.2, 2.8, -3.5);
  const fill = new HemisphereLight(0xf6fff9, 0x3b4f5c, 1.25);
  const bottomBounce = new DirectionalLight(0xffcf88, 0.45);
  bottomBounce.position.set(0, -3.0, 2.0);
  scene.add(key, rim, fill, bottomBounce);
}

function addGroundShadow(scene: Scene, y: number, size: number) {
  const disk = new Mesh(
    new PlaneGeometry(size, size),
    new MeshBasicMaterial({ map: getShadowTexture(), transparent: true, depthWrite: false }),
  );
  disk.rotation.x = -Math.PI / 2;
  disk.position.y = y;
  scene.add(disk);
  return disk;
}

export function equipmentPreview(item: Avatar | DiceSkin | Pet) {
  const cached = cache.get(item.id);
  if (cached) return cached;
  if (!renderer) {
    renderer = new WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'high-performance' });
    renderer.toneMapping = ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    const pmrem = new PMREMGenerator(renderer);
    envMap = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    pmrem.dispose();
  }
  renderer.setSize(520, 440, false);
  const scene = new Scene();
  scene.environment = envMap ?? null;
  scene.environmentIntensity = 0.72;
  const isAvatar = 'form' in item;
  const isPet = 'petForm' in item;
  const model = isAvatar ? avatarModel(item) : isPet ? petModel(item) : diceModel(item);
  if (isAvatar) {
    model.rotation.y = item.form === 'dragon' ? -0.34 : -0.24;
    addGroundShadow(scene, 0.0, 1.18);
  } else if (isPet) {
    model.rotation.y = -0.28;
    addGroundShadow(scene, 0.06, 0.88);
  } else {
    model.rotation.set(0.18, -0.58, -0.14);
    addGroundShadow(scene, -0.68, 1.6);
  }
  scene.add(model);
  addStudioLights(scene);

  const span = isAvatar ? 0.74 : isPet ? 0.56 : 0.96;
  const aspect = 520 / 440;
  const camera = new OrthographicCamera(-span * aspect, span * aspect, span, -span, 0.1, 20);
  const targetY = isAvatar ? 0.56 : isPet ? 0.36 : -0.02;
  camera.position.set(1.65, targetY + 0.92, 4.1);
  camera.lookAt(0, targetY, 0);

  renderer.render(scene, camera);
  const uri = renderer.domElement.toDataURL('image/png');
  cache.set(item.id, uri);
  disposeObjectMaterials(model);
  scene.traverse(object => {
    if (object instanceof Mesh && object.geometry instanceof PlaneGeometry) {
      object.geometry.dispose();
      if (object.material instanceof MeshBasicMaterial) object.material.dispose();
    }
  });
  return uri;
}

export function mountShowcase(canvas: HTMLCanvasElement, item: Avatar | DiceSkin | Pet) {
  const localRenderer = new WebGLRenderer({ canvas, alpha: true, antialias: true });
  localRenderer.toneMapping = ACESFilmicToneMapping;
  localRenderer.toneMappingExposure = 1.1;
  localRenderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  const pmrem = new PMREMGenerator(localRenderer);
  const localEnv = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  pmrem.dispose();

  const scene = new Scene();
  scene.environment = localEnv;
  scene.environmentIntensity = 0.78;
  addStudioLights(scene);

  const isAvatar = 'form' in item;
  const isPet = 'petForm' in item;
  const isDice = !isAvatar && !isPet;
  const pivot = new Group();
  const model = isAvatar ? avatarModel(item) : isPet ? petModel(item) : diceModel(item);
  if (isAvatar) {
    addGroundShadow(scene, 0.0, 1.24);
  } else if (isPet) {
    addGroundShadow(scene, 0.06, 0.92);
  } else {
    model.rotation.set(0.28, 0.6, 0.12);
    addGroundShadow(scene, -0.78, 1.75);
  }
  pivot.add(model);
  scene.add(pivot);

  const camera = new PerspectiveCamera(32, 1, 0.1, 30);
  const targetY = isAvatar ? 0.52 : isPet ? 0.36 : 0.05;
  camera.position.set(0, targetY + (isAvatar ? 0.62 : isPet ? 0.48 : 1.05), isAvatar ? 2.45 : isPet ? 1.95 : 3.55);
  camera.lookAt(0, targetY, 0);

  const rollFX = isDice ? createDiceRollFX(scene, 0.56) : null;
  let rollingStart: number | null = null;
  let yaw = isAvatar ? -0.25 : 0.5;
  let pitch = isAvatar ? 0 : 0.25;
  let dragging = false;
  let lastX = 0;
  let lastY = 0;
  let raf = 0;
  let lastTime = performance.now();

  const fit = () => {
    const w = Math.max(1, canvas.clientWidth);
    const h = Math.max(1, canvas.clientHeight);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    localRenderer.setSize(w, h, false);
  };
  const onDown = (event: PointerEvent) => {
    dragging = true;
    if (rollingStart !== null && rollFX) {
      rollFX.stop();
      rollingStart = null;
      pivot.position.set(0, 0, 0);
      model.rotation.set(0.28, 0.6, 0.12);
    }
    lastX = event.clientX;
    lastY = event.clientY;
    canvas.setPointerCapture(event.pointerId);
  };
  const onMove = (event: PointerEvent) => {
    if (!dragging) return;
    yaw += (event.clientX - lastX) * 0.011;
    pitch = Math.max(-0.55, Math.min(0.65, pitch + (event.clientY - lastY) * 0.008));
    lastX = event.clientX;
    lastY = event.clientY;
  };
  const onUp = () => { dragging = false; };

  const resize = new ResizeObserver(fit);
  resize.observe(canvas);
  canvas.addEventListener('pointerdown', onDown);
  canvas.addEventListener('pointermove', onMove);
  canvas.addEventListener('pointerup', onUp);
  canvas.addEventListener('pointercancel', onUp);
  fit();

  const tick = (now: number) => {
    const dt = Math.min(0.05, (now - lastTime) * 0.001);
    lastTime = now;
    if (rollingStart !== null && rollFX) {
      const elapsed = now - rollingStart;
      if (elapsed <= rollFX.duration + 900) {
        rollFX.update(Math.min(elapsed, rollFX.duration), model, pivot);
      } else {
        rollFX.stop();
        rollingStart = null;
        pivot.position.set(0, 0, 0);
        model.rotation.set(0.28, 0.6, 0.12);
      }
    } else {
      if (!dragging) yaw += dt * 0.55;
      pivot.rotation.y = yaw;
      pivot.rotation.x = isAvatar ? pitch * 0.35 : pitch;
      pivot.position.y = isAvatar ? 0 : Math.sin(now * 0.0022) * (isPet ? 0.04 : 0.055);
    }
    localRenderer.render(scene, camera);
    raf = requestAnimationFrame(tick);
  };
  raf = requestAnimationFrame(tick);

  return {
    roll() {
      const value = isDice ? rollDieByRank(item.rank, Math.random) : 1 + Math.floor(Math.random() * 6);
      if (isDice && rollFX) {
        rollFX.stop();
        model.scale.setScalar(1);
        rollFX.start(item, new Vector3(-0.55, 0.25, -0.3), new Vector3(0, -0.1, 0), value, model);
        rollingStart = performance.now();
      }
      return value;
    },
    dispose() {
      cancelAnimationFrame(raf);
      resize.disconnect();
      canvas.removeEventListener('pointerdown', onDown);
      canvas.removeEventListener('pointermove', onMove);
      canvas.removeEventListener('pointerup', onUp);
      canvas.removeEventListener('pointercancel', onUp);
      rollFX?.dispose();
      disposeObjectMaterials(model);
      scene.traverse(object => {
        if (object instanceof Mesh && object.geometry instanceof PlaneGeometry) {
          object.geometry.dispose();
          if (object.material instanceof MeshBasicMaterial) object.material.dispose();
        }
      });
      localEnv.dispose();
      localRenderer.dispose();
    },
  };
}
