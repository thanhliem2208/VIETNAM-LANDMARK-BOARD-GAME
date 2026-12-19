import {
  ACESFilmicToneMapping,
  BoxGeometry,
  CylinderGeometry,
  DirectionalLight,
  Group,
  HemisphereLight,
  Mesh,
  MeshStandardMaterial,
  OctahedronGeometry,
  OrthographicCamera,
  PCFShadowMap,
  PMREMGenerator,
  Raycaster,
  Scene,
  SphereGeometry,
  Vector2,
  Vector3,
  WebGLRenderer,
} from 'three';
import type { BufferGeometry, Material, Object3D } from 'three';
import { MapControls } from 'three/addons/controls/MapControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { board, boardPosition, coast, routes, sideLength } from './data.ts';
import { character, hasCombo, playerColor, playerCounts } from './game.ts';
import { avatars, customBuildingRank, diceSkins, pets } from './equipment.ts';
import type { Avatar, Profile, DiceSkin } from './equipment.ts';
import { avatarModel, diceModel, petModel } from './models.ts';
import { createBoardArt } from './landmarks3d.ts';
import { createDiceRollFX } from './diceEffects.ts';
import { createCharacterFX } from './characterEffects.ts';
import type { CharFXKind } from './characterEffects.ts';
import type { Game, Transition } from './game.ts';

export type Quality = 'low' | 'medium' | 'high';
const spacing = 1.38;
const tileScale = spacing / 3.1;
const path = board.map((_, index) => boardPosition(index).map(cell => (cell - sideLength / 2) * spacing));
const outerNormals = board.map((_, index) => {
  const [col, row] = boardPosition(index);
  const nx = col === 0 ? -1 : col === sideLength ? 1 : 0;
  const nz = row === 0 ? -1 : row === sideLength ? 1 : 0;
  return [nx, nz] as const;
});

function defaultAvatarFor(slot: number, role: 0 | 1) {
  if (slot >= 2) return avatars.find(item => item.id === (slot === 2 ? 'fox' : 'rabbit')) ?? avatars[0];
  return avatars.find(item => item.id === (role === 0 ? 'scout' : 'guide')) ?? avatars[0];
}

export function createScene(canvas: HTMLCanvasElement, markers: HTMLButtonElement[], onPick: (tile: number) => void) {
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true });
  const scene = new Scene();
  const pmrem = new PMREMGenerator(renderer);
  const envMap = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  pmrem.dispose();
  scene.environment = envMap;
  scene.environmentIntensity = 0.52;
  renderer.shadowMap.type = PCFShadowMap;
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.14;

  const camera = new OrthographicCamera(-10, 10, 8, -8, 0.1, 100);
  const controls = new MapControls(camera, canvas);
  controls.enableDamping = false;
  controls.enableRotate = false;
  controls.minZoom = 1;
  controls.maxZoom = 1.85;
  controls.screenSpacePanning = true;
  controls.zoomToCursor = false;
  controls.addEventListener('change', () => {
    const { x, y, z } = controls.target;
    controls.target.clamp(new Vector3(-2.4, -1.4, -2.4), new Vector3(2.4, 1.9, 2.4));
    camera.position.x += controls.target.x - x;
    camera.position.y += controls.target.y - y;
    camera.position.z += controls.target.z - z;
  });

  scene.add(new HemisphereLight(0xfff1dc, 0x628c88, 2.0));
  const sun = new DirectionalLight(0xffe7bf, 2.85);
  sun.position.set(-7, 16, 8);
  sun.shadow.camera.left = -12;
  sun.shadow.camera.right = 12;
  sun.shadow.camera.top = 12;
  sun.shadow.camera.bottom = -12;
  sun.shadow.normalBias = 0.036;
  sun.shadow.bias = -0.0001;
  scene.add(sun);

  const rim = new DirectionalLight(0x88e0d8, 0.85);
  rim.position.set(10, 9, -9);
  scene.add(rim);

  const geometry = {
    box: new BoxGeometry(),
    rbox: new RoundedBoxGeometry(1, 1, 1, 3, 0.08),
    drum: new CylinderGeometry(1, 1, 1, 20),
    orb: new SphereGeometry(1, 14, 10),
    gem: new OctahedronGeometry(),
  };
  const materials = new Map<number | string, MeshStandardMaterial>();
  function material(color: number | string, metalness = 0.04, roughness = 0.68) {
    const key = `${color}:${metalness}:${roughness}`;
    let cached = materials.get(key);
    if (!cached) {
      cached = new MeshStandardMaterial({ color, metalness, roughness });
      materials.set(key, cached);
    }
    return cached;
  }
  function mesh(shape: keyof typeof geometry, color: number | string, parent: Object3D, x: number, y: number, z: number, sx: number, sy: number, sz: number, shadow = true, metalness = 0.04, roughness = 0.68) {
    const object = new Mesh(geometry[shape], material(color, metalness, roughness));
    object.position.set(x, y, z);
    object.scale.set(sx, sy, sz);
    object.castShadow = shadow;
    object.receiveShadow = true;
    parent.add(object);
    return object;
  }
  function group(parent: Object3D, x: number, y: number, z: number) {
    const object = new Group();
    object.position.set(x, y, z);
    parent.add(object);
    return object;
  }

  mesh('rbox', 0x2f1f17, scene, 0, -0.74, 0, 13.35, 0.56, 13.35, true, 0.08, 0.42);
  mesh('rbox', 0xb98c4a, scene, 0, -0.44, 0, 13.18, 0.14, 13.18, true, 0.72, 0.3);
  mesh('box', 0x3b261b, scene, 0, -0.34, 0, 12.96, 0.12, 12.96, true, 0.08, 0.52);
  mesh('box', 0x1e332a, scene, 0, -0.19, 0, 12.66, 0.22, 12.66, false, 0.02, 0.85);
  mesh('box', 0x234036, scene, 0, -0.04, 0, 9.52, 0.16, 9.52, false, 0.02, 0.82);

  for (const edge of [-4.52, 4.52]) {
    mesh('box', 0xc9a15a, scene, edge, 0.046, 0, 0.075, 0.022, 9.04, false, 0.72, 0.3);
    mesh('box', 0xc9a15a, scene, 0, 0.046, edge, 9.04, 0.022, 0.075, false, 0.72, 0.3);
  }
  for (const x of [-6.26, 6.26]) {
    for (const z of [-6.26, 6.26]) {
      mesh('drum', 0xd6ad62, scene, x, -0.24, z, 0.34, 0.22, 0.34, true, 0.78, 0.26);
      mesh('drum', 0x2f1f17, scene, x, -0.11, z, 0.2, 0.08, 0.2, false, 0.1, 0.48);
      mesh('orb', 0xf2c972, scene, x, -0.06, z, 0.1, 0.075, 0.1, false, 0.8, 0.22);
    }
  }

  const boardArt = createBoardArt();
  const { vessels, lanterns } = boardArt.buildCenterDiorama(scene);

  const colors = { start: 0xd9a857, card: 0x8767b5, transit: 0x4b999c, fee: 0xc47b54, festival: 0xd99241, rest: 0x6ea06c };
  const deckColors = { start: 0xd8c8a2, card: 0xc7bedb, transit: 0xc4d4cf, fee: 0xd9c2a8, festival: 0xdec49b, rest: 0xc6d6b6 };

  const borders = path.map(([x, z], index) => {
    const tile = board[index];
    const isCoast = tile.kind === 'landmark' && Boolean(tile.landmark.coast);
    const color = tile.kind === 'landmark'
      ? (isCoast ? coast : routes[Math.floor(index / sideLength)]).material
      : colors[tile.kind];
    const deckColor = tile.kind === 'landmark'
      ? (isCoast ? 0xcbe8ee : 0xe5dcc4)
      : deckColors[tile.kind];
    const island = group(scene, x, 0.16, z);
    island.scale.set(tileScale, 0.72, tileScale);

    const picking = mesh('rbox', color, island, 0, -0.16, 0, 2.98, 0.28, 2.98, true, 0.14, 0.42);
    picking.userData.tile = index;
    mesh('rbox', deckColor, island, 0, -0.005, 0, 2.66, 0.12, 2.66, false, 0.02, 0.74);

    const rim = mesh('rbox', 0xfcd068, island, 0, -0.045, 0, 3.07, 0.09, 3.07, false, 0.35, 0.28);
    rim.material = material(0xfcd068, 0.35, 0.28);
    rim.visible = false;

    if (tile.kind !== 'landmark') boardArt.buildSpecialTile(tile.kind, index, island);

    const buildingSlot = group(island, 0, 0, 0);
    return { picking, rim, buildingSlot, activeKey: '' };
  });

  function ownerAvatar(state: Game, owner: number): Avatar {
    if (owner === 0 && equipment?.avatar) {
      const equipped = avatars.find(item => item.id === equipment?.avatar);
      if (equipped) return equipped;
    }
    const role: 0 | 1 = owner < 2 && character(state, owner) === 1 ? 1 : 0;
    return defaultAvatarFor(owner, role);
  }

  function tintPedestal(model: Group, color: string) {
    const disc = model.children[2];
    if (disc instanceof Mesh && disc.material instanceof MeshStandardMaterial) {
      disc.material.color.set(color);
    }
  }

  function makeDefaultPawn(slot: number, role: 0 | 1) {
    const model = avatarModel(defaultAvatarFor(slot, role));
    model.scale.setScalar(0.84);
    scene.add(model);
    return model;
  }

  const pawns = Array.from({ length: Math.max(...playerCounts) }, (_, slot) =>
    slot < 2
      ? ([makeDefaultPawn(slot, 0), makeDefaultPawn(slot, 1)] as const)
      : ([makeDefaultPawn(slot, 0)] as const),
  );
  let equippedPawn: ReturnType<typeof avatarModel> | undefined;
  let equippedPet: ReturnType<typeof petModel> | undefined;
  let equipment: Profile | null = null;
  const dice = group(scene, 0, 10, 0);
  const diceModels = new Map<string, ReturnType<typeof diceModel>>();
  let currentSkin: DiceSkin = diceSkins[0];
  let die = showDie(diceSkins[0]);
  function showDie(skin: DiceSkin) {
    currentSkin = skin;
    let model = diceModels.get(skin.id);
    if (!model) {
      model = diceModel(skin);
      model.scale.setScalar(1.22);
      model.castShadow = true;
      diceModels.set(skin.id, model);
    }
    dice.clear();
    dice.add(model);
    return model;
  }
  dice.visible = false;
  const rollFX = createDiceRollFX(scene, 1);
  const charFX = createCharacterFX(scene);
  const effects = Array.from({ length: 14 }, (_, index) =>
    mesh('gem', index % 2 ? 0xffd36a : 0x8ae8c2, scene, 0, 0, 0, 0.12, 0.12, 0.12, false, 0.3, 0.25),
  );
  effects.forEach(effect => { effect.visible = false; });

  let game: Game | undefined;
  let quality: Quality = 'medium';
  let reduced = false;
  let visible = true;
  let lost = false;
  let frame = 0;
  let burst: { index: number; start: number } | undefined;
  let animation: { transition: Transition; start: number; resolve: () => void } | undefined;
  const projected = new Vector3();
  const ray = new Raycaster();
  const pickable = borders.map(({ picking }) => picking);
  let width = 1;
  let height = 1;

  function reset() {
    camera.position.set(9.1, 17.5, 18.8);
    controls.target.set(0, 0.2, 0);
    camera.zoom = 1;
    camera.updateProjectionMatrix();
    controls.update();
  }
  function placePawn(piece: Group, player: number, index: number) {
    const [x, z] = path[index];
    piece.position.set(x + (player % 2 - 0.5) * 0.34, 0.24, z + (Math.floor(player / 2) - 0.5) * 0.34);
  }
  function fit() {
    width = Math.max(1, canvas.clientWidth);
    height = Math.max(1, canvas.clientHeight);
    const aspect = width / height;
    const span = Math.max(16.6, (width < 600 ? 18.2 : 17.5) / aspect);
    camera.left = -span * aspect / 2;
    camera.right = span * aspect / 2;
    camera.top = span * 0.5;
    camera.bottom = -span * 0.5;
    camera.updateProjectionMatrix();
    renderer.setSize(width, height, false);
  }
  function setGame(state: Game) {
    game = state;
    for (const [index, models] of pawns.entries()) {
      const traveler = state.players[index];
      const role = index < 2 ? character(state, index) : 0;
      const color = playerColor(state, index);
      for (const [modelIndex, piece] of models.entries()) {
        piece.visible = Boolean(traveler) && !traveler.eliminated && modelIndex === role && !(index === 0 && equippedPawn);
        if (piece.visible) {
          placePawn(piece, index, traveler.position);
          tintPedestal(piece, color);
        }
      }
    }
    if (equippedPawn) {
      equippedPawn.visible = !state.players[0].eliminated;
      placePawn(equippedPawn, 0, state.players[0].position);
      tintPedestal(equippedPawn, playerColor(state, 0));
    }
    if (equippedPet) {
      equippedPet.visible = !state.players[0].eliminated;
    }
    const skin = state.active === 0 ? diceSkins.find(item => item.id === equipment?.dice) : undefined;
    die = showDie(skin ?? diceSkins[0]);
    for (const [index, border] of borders.entries()) {
      const property = state.properties[index];
      border.rim.visible = hasCombo(state, index) || (state.phase !== 'finished' && state.players[state.active].position === index);
      if (!property) {
        if (border.activeKey) {
          border.buildingSlot.clear();
          border.activeKey = '';
        }
        continue;
      }
      const avatar = ownerAvatar(state, property.owner);
      const isCustom = avatar.rank >= customBuildingRank;
      const color = playerColor(state, property.owner);
      const key = `${isCustom ? avatar.form : 'std'}:${property.level}:${color}`;
      if (border.activeKey !== key) {
        border.buildingSlot.clear();
        border.buildingSlot.add(
          isCustom
            ? boardArt.buildAvatarBuilding(avatar.form, property.level, color)
            : boardArt.buildStandardBuilding(property.level, color),
        );
        border.activeKey = key;
      }
    }
    renderer.shadowMap.needsUpdate = true;
  }
  function finish() {
    if (!animation) return;
    const { transition, resolve } = animation;
    animation = undefined;
    rollFX.stop();
    die.scale.setScalar(1.22);
    dice.rotation.set(0, 0, 0);
    dice.visible = false;
    setGame(transition.game);
    resolve();
  }
  function render(time: number) {
    if (!visible || lost) return;
    if (animation && game) {
      const elapsed = time - animation.start;
      const { transition } = animation;
      const rollTime = rollFX.duration;
      const stepTime = Math.min(115, 1600 / transition.path.length);
      if (elapsed < rollTime) {
        dice.visible = true;
        rollFX.update(elapsed, die, dice);
      } else {
        rollFX.stop();
        dice.visible = false;
        const active = game.active;
        const role = active < 2 ? character(game, active) : 0;
        const moving = (active === 0 && equippedPawn) || pawns[active][role];
        const step = Math.floor((elapsed - rollTime) / stepTime);
        const next = transition.path[step];
        if (next === undefined) finish();
        else {
          const previous = step ? transition.path[step - 1] : game.players[active].position;
          const fraction = (elapsed - rollTime) / stepTime - step;
          placePawn(moving, active, previous);
          moving.position.x += (path[next][0] - path[previous][0]) * fraction;
          moving.position.z += (path[next][1] - path[previous][1]) * fraction;
          moving.position.y += Math.sin(fraction * Math.PI) * 0.36;
        }
      }
    }
    if (burst) {
      const t = (time - burst.start) / 650;
      if (t >= 1 || reduced) {
        effects.forEach(effect => { effect.visible = false; });
        burst = undefined;
      } else {
        const [x, z] = path[burst.index];
        effects.forEach((effect, index) => {
          const spin = index * Math.PI * 2 / effects.length;
          effect.visible = true;
          effect.position.set(x + Math.cos(spin) * t * 1.24, 0.8 + Math.sin(t * Math.PI) * 0.85 + t * 0.3, z + Math.sin(spin) * t * 1.24);
          effect.rotation.y = t * 9 + index;
          effect.scale.setScalar(0.14 * (1 - 0.65 * t));
        });
      }
    }
    if (!reduced && quality !== 'low') {
      vessels.forEach((vessel, index) => {
        vessel.position.y = 0.17 + Math.sin(time * 0.0018 + index) * 0.036;
        vessel.rotation.z = Math.sin(time * 0.0016 + index) * 0.065;
      });
      lanterns.forEach((lantern, index) => {
        lantern.position.y = 0.155 + Math.sin(time * 0.0024 + index * 1.2) * 0.022;
        lantern.scale.setScalar(0.068 * (0.94 + Math.sin(time * 0.003 + index) * 0.08));
      });
    }
    if (equippedPet && game && !game.players[0].eliminated) {
      const ownerPawn = (equippedPawn ?? pawns[0][character(game, 0)]);
      const targetX = ownerPawn.position.x + 0.36;
      const targetZ = ownerPawn.position.z - 0.24;
      equippedPet.position.x += (targetX - equippedPet.position.x) * 0.14;
      equippedPet.position.z += (targetZ - equippedPet.position.z) * 0.14;
      equippedPet.position.y = ownerPawn.position.y + 0.06 + (reduced ? 0 : Math.abs(Math.sin(time * 0.0042)) * 0.12);
      equippedPet.rotation.y = reduced ? 0.35 : Math.sin(time * 0.002) * 0.25 + 0.3;
    }
    if (!reduced) charFX.update(time);
    renderer.render(scene, camera);
    markers.forEach((marker, index) => {
      const [x, z] = path[index];
      const [nx, nz] = outerNormals[index];
      const tile = board[index];
      const owned = Boolean(game?.properties[index]);
      const pushOut = tile.kind === 'landmark' && !owned ? 0 : owned ? 0.86 : 0.72;
      projected.set(x + nx * pushOut, tile.kind === 'landmark' && !owned ? 0.2 : 0.12, z + nz * pushOut).project(camera);
      const px = (projected.x + 1) * width / 2;
      const py = (1 - projected.y) * height / 2;
      marker.style.left = px + 'px';
      marker.style.top = py + 'px';
      marker.style.visibility = px < 14 || px > width - 14 || py < 16 || py > height - 12 ? 'hidden' : '';
    });
  }
  function loop(time: number) {
    frame = requestAnimationFrame(loop);
    render(time);
  }
  function setQuality(value: Quality) {
    quality = value;
    renderer.shadowMap.enabled = value !== 'low';
    renderer.shadowMap.autoUpdate = false;
    sun.castShadow = value !== 'low';
    sun.shadow.map?.dispose();
    sun.shadow.map = null;
    sun.shadow.mapSize.setScalar(value === 'high' ? 2048 : 1024);
    renderer.shadowMap.needsUpdate = true;
    renderer.setPixelRatio(Math.min(devicePixelRatio, value === 'high' ? 2 : value === 'medium' ? 1.45 : 1));
    fit();
  }

  let down = new Vector2();
  const pointerDown = (event: PointerEvent) => { down = new Vector2(event.clientX, event.clientY); };
  const pointerUp = (event: PointerEvent) => {
    if (event.button !== 0 || down.distanceTo(new Vector2(event.clientX, event.clientY)) > 5 || animation) return;
    const rect = canvas.getBoundingClientRect();
    ray.setFromCamera(new Vector2((event.clientX - rect.left) / rect.width * 2 - 1, 1 - (event.clientY - rect.top) / rect.height * 2), camera);
    const hit = ray.intersectObjects(pickable, false)[0];
    if (hit) onPick(hit.object.userData.tile);
  };
  const resize = new ResizeObserver(fit);
  resize.observe(canvas);
  canvas.addEventListener('pointerdown', pointerDown);
  canvas.addEventListener('pointerup', pointerUp);
  reset();
  setQuality(quality);
  frame = requestAnimationFrame(loop);
  return {
    setGame,
    setQuality,
    setEquipment(profile: Profile | null) {
      if (equipment?.avatar !== profile?.avatar) {
        if (equippedPawn) {
          equippedPawn.traverse(object => {
            if (!(object instanceof Mesh)) return;
            const list = Array.isArray(object.material) ? object.material : [object.material];
            for (const mat of list) mat.dispose();
          });
          equippedPawn.removeFromParent();
        }
        const item = avatars.find(avatar => avatar.id === profile?.avatar);
        equippedPawn = item ? avatarModel(item) : undefined;
        if (equippedPawn) {
          equippedPawn.scale.setScalar(0.88);
          scene.add(equippedPawn);
        }
      }
      if (equipment?.pet !== profile?.pet) {
        if (equippedPet) {
          equippedPet.traverse(object => {
            if (!(object instanceof Mesh)) return;
            const list = Array.isArray(object.material) ? object.material : [object.material];
            for (const mat of list) mat.dispose();
          });
          equippedPet.removeFromParent();
        }
        const petItem = pets.find(pet => pet.id === profile?.pet);
        equippedPet = petItem ? petModel(petItem) : undefined;
        if (equippedPet) {
          equippedPet.scale.setScalar(0.72);
          scene.add(equippedPet);
        }
      }
      equipment = profile;
      if (game) setGame(game);
    },
    setReduced(value: boolean) { reduced = value; if (value) finish(); },
    setVisible(value: boolean) { visible = value; if (!value) finish(); else fit(); },
    camera(command: string) {
      if (command === 'reset') reset();
      else {
        camera.zoom = Math.min(controls.maxZoom, Math.max(controls.minZoom, camera.zoom * (command === 'in' ? 1.19 : 1 / 1.19)));
        camera.updateProjectionMatrix();
      }
    },
    animate(transition: Transition) {
      if (reduced || !visible || lost || document.hidden || !transition.path.length) { setGame(transition.game); return Promise.resolve(); }
      const activeSkin = game && game.active === 0 ? diceSkins.find(item => item.id === equipment?.dice) : undefined;
      die = showDie(activeSkin ?? diceSkins[0]);
      rollFX.start(currentSkin, new Vector3(-0.9, 1.4, 0.2), new Vector3(0.75, 1.18, 1.55), transition.dice, die);
      return new Promise<void>(resolve => { animation = { transition, start: performance.now(), resolve }; });
    },
    burst(index: number) { if (!reduced && visible) burst = { index, start: performance.now() }; },
    characterFX(playerIndex: number, kind: CharFXKind) {
      if (reduced || !visible || lost || !game) return;
      const role = playerIndex < 2 ? character(game, playerIndex) : 0;
      const piece = (playerIndex === 0 && equippedPawn) || pawns[playerIndex]?.[role];
      if (!piece) return;
      const basePos = new Vector3();
      const [x, z] = path[game.players[playerIndex].position];
      basePos.set(x + (playerIndex % 2 - 0.5) * 0.34, 0.24, z + (Math.floor(playerIndex / 2) - 0.5) * 0.34);
      const baseScale = playerIndex === 0 && equippedPawn ? 0.88 : 0.84;
      charFX.play(kind, piece, basePos, baseScale, kind === 'defeat' && Boolean(game.players[playerIndex].eliminated));
    },
    clearCharacterFX() { charFX.clear(); },
    finish,
    setLost(value: boolean) { lost = value; if (value) finish(); else { renderer.shadowMap.needsUpdate = true; fit(); } },
    dispose() {
      finish();
      cancelAnimationFrame(frame);
      resize.disconnect();
      controls.dispose();
      canvas.removeEventListener('pointerdown', pointerDown);
      canvas.removeEventListener('pointerup', pointerUp);
      const geometries = new Set<BufferGeometry>();
      const used = new Set<Material>(materials.values());
      scene.traverse(object => {
        if (object instanceof Mesh) {
          geometries.add(object.geometry);
          for (const item of [object.material].flat()) used.add(item);
        }
      });
      for (const item of geometries) item.dispose();
      for (const model of diceModels.values()) {
        for (const item of model.material) {
          item.map?.dispose();
          item.bumpMap?.dispose();
          item.roughnessMap?.dispose();
          item.emissiveMap?.dispose();
          item.dispose();
        }
      }
      for (const item of used) item.dispose();
      charFX.dispose();
      rollFX.dispose();
      boardArt.dispose();
      envMap.dispose();
      sun.shadow.dispose();
      renderer.dispose();
    },
  };
}
