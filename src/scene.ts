import {
  ACESFilmicToneMapping,
  BoxGeometry,
  CanvasTexture,
  CylinderGeometry,
  DirectionalLight,
  Group,
  HemisphereLight,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  OctahedronGeometry,
  OrthographicCamera,
  PCFSoftShadowMap,
  PMREMGenerator,
  Raycaster,
  Scene,
  SphereGeometry,
  SRGBColorSpace,
  Vector2,
  Vector3,
  WebGLRenderer,
} from 'three';
import type { BufferGeometry, Material, Object3D } from 'three';
import { MapControls } from 'three/addons/controls/MapControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { board, boardPosition, coast, propertyGroupOf, sideLength, tileName } from './data.ts';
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
const tileW = 1.22;
const tileD = 2.6;
const innerHalf = (9 * tileW) / 2;
const outerHalf = innerHalf + tileD;
const sideCenter = innerHalf + tileD / 2;

const tileSpecs = board.map((_, index) => {
  const side = Math.floor(index / sideLength);
  const offset = index % sideLength;
  const isCorner = offset === 0;
  if (isCorner) {
    const cx = side === 0 || side === 3 ? sideCenter : -sideCenter;
    const cz = side === 0 || side === 1 ? sideCenter : -sideCenter;
    return { x: cx, z: cz, w: tileD, d: tileD, side, isCorner: true };
  }
  const slot = (offset - 5) * tileW;
  if (side === 0) return { x: -slot, z: sideCenter, w: tileW, d: tileD, side, isCorner: false };
  if (side === 1) return { x: -sideCenter, z: -slot, w: tileD, d: tileW, side, isCorner: false };
  if (side === 2) return { x: slot, z: -sideCenter, w: tileW, d: tileD, side, isCorner: false };
  return { x: sideCenter, z: slot, w: tileD, d: tileW, side, isCorner: false };
});
const path = tileSpecs.map(({ x, z }) => [x, z] as const);
const outerNormals = board.map((_, index) => {
  const [col, row] = boardPosition(index);
  const nx = col === 0 ? -1 : col === sideLength ? 1 : 0;
  const nz = row === 0 ? -1 : row === sideLength ? 1 : 0;
  return [nx, nz] as const;
});

function wrapCanvasLines(ctx: CanvasRenderingContext2D, text: string, maxWidth: number, maxLines: number) {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let current = '';
  for (const word of words) {
    const test = current ? current + ' ' + word : word;
    if (ctx.measureText(test).width <= maxWidth) {
      current = test;
    } else {
      if (current) lines.push(current);
      current = word;
      if (lines.length === maxLines - 1) break;
    }
  }
  const consumed = lines.join(' ').split(/\s+/).filter(Boolean).length;
  const rest = words.slice(consumed).join(' ');
  if (rest) lines.push(rest);
  return lines.slice(0, maxLines);
}

function compactMoney(value: number) {
  if (value >= 1_000_000) return (value / 1_000_000).toFixed(value % 1_000_000 === 0 ? 0 : 1) + 'tr';
  if (value >= 1_000) return Math.round(value / 1_000) + 'k';
  return String(value);
}

function drawRoundedRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function createTileTexture(index: number, scale = 1000) {
  const tile = board[index];
  const spec = tileSpecs[index];
  const isHorizontalSide = spec.side === 1 || spec.side === 3;
  const texW = spec.isCorner ? 768 : isHorizontalSide ? 1024 : 512;
  const texH = spec.isCorner ? 768 : isHorizontalSide ? 512 : 1024;
  const texScale = typeof matchMedia !== 'undefined' && (matchMedia('(max-width: 768px)').matches || matchMedia('(pointer: coarse)').matches) ? 0.5 : 1;
  const texCanvas = document.createElement('canvas');
  texCanvas.width = Math.round(texW * texScale);
  texCanvas.height = Math.round(texH * texScale);
  const ctx = texCanvas.getContext('2d')!;
  if (texScale !== 1) ctx.scale(texScale, texScale);
  const groupInfo = propertyGroupOf(index);
  const bgPairs: Record<string, readonly [string, string]> = {
    start: ['#fff8e6', '#f2dca4'],
    jail: ['#eef2f5', '#cfd9e2'],
    festival: ['#fff4db', '#f5d292'],
    airport: ['#ebf7fd', '#c2e2f4'],
    chance: ['#fff3df', '#f4d29e'],
    chest: ['#ebf5fd', '#c4ddf2'],
    fee: ['#fdf0ec', '#f0c7bb'],
  };
  const bandMap: Record<string, string> = {
    start: '#c88a22',
    jail: '#465461',
    festival: '#d47c1c',
    airport: '#1f74a8',
    chance: '#d9701e',
    chest: '#2870ad',
    fee: '#c04432',
  };
  const [bgTop, bgBot] = tile.kind === 'landmark'
    ? (tile.landmark.coast
      ? ['#eefafe', '#ccebf6']
      : tile.landmark.category === 'station'
      ? ['#f2f5f8', '#d4dee7']
      : tile.landmark.category === 'utility'
      ? ['#edf9f2', '#c8ebd7']
      : ['#fffcf4', '#f0e5ce'])
    : (bgPairs[tile.kind] ?? ['#fffcf4', '#eee2c8']);
  const bandColor = tile.kind === 'landmark'
    ? (groupInfo?.color ?? coast.color)
    : (bandMap[tile.kind] ?? '#4c6658');

  const grad = ctx.createLinearGradient(0, 0, 0, texH);
  grad.addColorStop(0, bgTop);
  grad.addColorStop(1, bgBot);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, texW, texH);

  ctx.strokeStyle = 'rgba(27, 46, 36, 0.22)';
  ctx.lineWidth = 8;
  ctx.strokeRect(4, 4, texW - 8, texH - 8);

  const side = spec.side;
  const bandThick = tile.kind === 'landmark' ? 148 : spec.isCorner ? 88 : 96;
  ctx.fillStyle = bandColor;
  if (side === 0) ctx.fillRect(0, 0, texW, bandThick);
  else if (side === 1) ctx.fillRect(texW - bandThick, 0, bandThick, texH);
  else if (side === 2) ctx.fillRect(0, texH - bandThick, texW, bandThick);
  else ctx.fillRect(0, 0, bandThick, texH);

  ctx.fillStyle = 'rgba(255, 255, 255, 0.28)';
  if (side === 0) ctx.fillRect(0, 0, texW, 18);
  else if (side === 1) ctx.fillRect(texW - 18, 0, 18, texH);
  else if (side === 2) ctx.fillRect(0, texH - 18, texW, 18);
  else ctx.fillRect(0, 0, 18, texH);

  ctx.fillStyle = 'rgba(20, 38, 28, 0.28)';
  if (side === 0) ctx.fillRect(0, bandThick - 6, texW, 6);
  else if (side === 1) ctx.fillRect(texW - bandThick, 0, 6, texH);
  else if (side === 2) ctx.fillRect(0, texH - bandThick, texW, 6);
  else ctx.fillRect(bandThick - 6, 0, 6, texH);

  const padLeft = side === 3 ? bandThick + 24 : 26;
  const padRight = side === 1 ? bandThick + 24 : 26;
  const padTop = side === 0 ? bandThick + 22 : 26;
  const padBottom = side === 2 ? bandThick + 22 : 26;
  const cx = (padLeft + texW - padRight) / 2;
  const cy = (padTop + texH - padBottom) / 2;
  const innerW = texW - padLeft - padRight;

  const rawLabel = tileName(tile);
  const label = rawLabel
    .replace('Bắt đầu (GO)', 'BẮT ĐẦU')
    .replace('Thăm / Nhà tù', 'NHÀ TÙ')
    .replace('Làng gốm Bát Tràng', 'Bát Tràng')
    .replace('Chợ nổi Cái Răng', 'Cái Răng')
    .replace('Thánh địa Mỹ Sơn', 'Mỹ Sơn')
    .replace('Phố cổ Hội An', 'Hội An')
    .replace('Bến xe Miền Đông', 'BX Miền Đông')
    .replace('Thuế xa xỉ phẩm', 'Thuế xa xỉ')
    .replace('Nhà máy Điện', 'NM Điện')
    .replace('Nhà máy Nước', 'NM Nước');

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#182b22';
  const baseFont = spec.isCorner ? 124 : isHorizontalSide ? 112 : 104;
  const fontSize = label.length > 12 ? baseFont - 12 : baseFont;
  ctx.font = spec.isCorner
    ? `700 ${fontSize}px 'Playfair Display', Georgia, serif`
    : `700 ${fontSize}px 'Inter Variable', 'Inter', system-ui, sans-serif`;
  const maxLines = isHorizontalSide && !spec.isCorner ? 2 : 3;
  const lines = wrapCanvasLines(ctx, label, innerW, maxLines);
  const lineH = fontSize * 1.14;
  const hasPrice = tile.kind === 'landmark' || (tile.kind === 'fee' && tile.amount > 0) || tile.kind === 'start' || tile.kind === 'festival' || tile.kind === 'airport';
  const badgeGap = isHorizontalSide && !spec.isCorner ? 74 : 96;
  const startY = cy - ((lines.length - 1) * lineH) / 2 - (hasPrice ? badgeGap : 0);

  for (const [li, line] of lines.entries()) {
    ctx.fillText(line, cx, startY + li * lineH, innerW);
  }

  let badgeText = '';
  let badgeColor = '#144933';
  let badgeBg = 'rgba(20, 73, 51, 0.1)';
  if (tile.kind === 'landmark') {
    badgeText = compactMoney(Math.round(tile.landmark.price * scale));
    badgeColor = '#15422f';
    badgeBg = 'rgba(21, 66, 47, 0.1)';
  } else if (tile.kind === 'fee' && tile.amount > 0) {
    badgeText = '-' + compactMoney(Math.round(tile.amount * scale));
    badgeColor = '#9b2318';
    badgeBg = 'rgba(155, 35, 24, 0.12)';
  } else if (tile.kind === 'start') {
    badgeText = '+' + compactMoney(Math.round(200 * scale));
    badgeColor = '#8a5208';
    badgeBg = 'rgba(184, 118, 16, 0.16)';
  } else if (tile.kind === 'festival') {
    badgeText = 'ĐẾN ×6';
    badgeColor = '#9c4308';
    badgeBg = 'rgba(212, 110, 22, 0.16)';
  } else if (tile.kind === 'airport') {
    badgeText = 'BAY TỚI';
    badgeColor = '#0f5680';
    badgeBg = 'rgba(31, 116, 168, 0.15)';
  }

  if (badgeText) {
    const badgeFont = spec.isCorner ? 84 : isHorizontalSide ? 78 : 80;
    ctx.font = `750 ${badgeFont}px 'Inter Variable', 'Inter', system-ui, sans-serif`;
    const metrics = ctx.measureText(badgeText);
    const pillW = Math.min(innerW, metrics.width + 64);
    const pillH = badgeFont * 1.38;
    const priceY = startY + (lines.length - 1) * lineH + lineH * 1.06;
    ctx.fillStyle = badgeBg;
    drawRoundedRect(ctx, cx - pillW / 2, priceY - pillH / 2, pillW, pillH, pillH / 2);
    ctx.fill();
    ctx.fillStyle = badgeColor;
    ctx.fillText(badgeText, cx, priceY + 2, pillW - 24);
  }

  const texture = new CanvasTexture(texCanvas);
  texture.colorSpace = SRGBColorSpace;
  texture.anisotropy = 4;
  texture.needsUpdate = true;
  return texture;
}

function defaultAvatarFor(slot: number, role: 0 | 1) {
  if (slot >= 2) return avatars.find(item => item.id === (slot === 2 ? 'fox' : 'rabbit')) ?? avatars[0];
  return avatars.find(item => item.id === (role === 0 ? 'scout' : 'guide')) ?? avatars[0];
}

export const billDenominations = [
  { value: 500_000, label: '500K', c1: '#2ea8b8', c2: '#155f70', accent: '#c9f6ff', ink: '#0a3a45' },
  { value: 200_000, label: '200K', c1: '#eb8952', c2: '#b04822', accent: '#ffe1c9', ink: '#5e1e08' },
  { value: 100_000, label: '100K', c1: '#54c485', c2: '#23784c', accent: '#d8ffe7', ink: '#0c3f24' },
  { value: 50_000, label: '50K', c1: '#e27ca2', c2: '#a34168', accent: '#ffdbe8', ink: '#571530' },
  { value: 20_000, label: '20K', c1: '#4aa3db', c2: '#1d6699', accent: '#d1eeff', ink: '#0d3654' },
  { value: 10_000, label: '10K', c1: '#dfb868', c2: '#a67628', accent: '#fff0c7', ink: '#4d3206' },
] as const;

function createBillTexture(denom: typeof billDenominations[number]) {
  const w = 512;
  const h = 256;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d')!;

  const grad = ctx.createLinearGradient(0, 0, w, h);
  grad.addColorStop(0, denom.c1);
  grad.addColorStop(0.55, denom.c2);
  grad.addColorStop(1, denom.c1);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
  ctx.lineWidth = 4;
  for (let i = -h; i < w + h; i += 28) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i + 80, h);
    ctx.stroke();
  }

  ctx.fillStyle = 'rgba(255, 255, 255, 0.18)';
  drawRoundedRect(ctx, 18, 18, w - 36, h - 36, 16);
  ctx.fill();

  ctx.strokeStyle = denom.accent;
  ctx.lineWidth = 6;
  drawRoundedRect(ctx, 16, 16, w - 32, h - 32, 16);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(255, 255, 255, 0.45)';
  ctx.lineWidth = 2;
  drawRoundedRect(ctx, 28, 28, w - 56, h - 56, 10);
  ctx.stroke();

  ctx.fillStyle = 'rgba(255, 255, 255, 0.24)';
  ctx.beginPath();
  ctx.arc(w / 2, h / 2, 74, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = denom.accent;
  ctx.lineWidth = 4;
  ctx.stroke();

  ctx.fillStyle = 'rgba(255, 255, 255, 0.28)';
  drawRoundedRect(ctx, w - 122, h / 2 - 44, 72, 88, 10);
  ctx.fill();

  ctx.fillStyle = denom.ink;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = `900 84px 'Inter Variable', 'Inter', system-ui, sans-serif`;
  ctx.fillText(denom.label, w / 2, h / 2 + 2);

  ctx.fillStyle = denom.accent;
  ctx.font = `800 32px 'Inter Variable', 'Inter', system-ui, sans-serif`;
  ctx.textAlign = 'left';
  ctx.fillText(denom.label, 42, 56);
  ctx.textAlign = 'right';
  ctx.fillText(denom.label, w - 42, h - 52);

  ctx.font = `700 18px 'Inter Variable', 'Inter', system-ui, sans-serif`;
  ctx.textAlign = 'center';
  ctx.fillText('VIỆT NAM DI SẢN', w / 2, 50);

  const tex = new CanvasTexture(c);
  tex.colorSpace = SRGBColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

function splitBills(amount: number) {
  const picked: number[] = [];
  let remain = Math.max(10_000, Math.round(amount / 10_000) * 10_000);
  for (const [idx, denom] of billDenominations.entries()) {
    while (remain >= denom.value && picked.length < 18) {
      picked.push(idx);
      remain -= denom.value;
    }
  }
  if (!picked.length) picked.push(billDenominations.length - 1);
  while (picked.length < 6) picked.push(picked[0]);
  return picked.slice(0, 18);
}

export function createScene(canvas: HTMLCanvasElement, markers: HTMLButtonElement[], onPick: (tile: number) => void) {
  const isMobile = matchMedia('(max-width: 768px)').matches || matchMedia('(pointer: coarse)').matches;
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: !isMobile, powerPreference: 'high-performance' });
  const scene = new Scene();
  const pmrem = new PMREMGenerator(renderer);
  const envMap = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  pmrem.dispose();
  scene.environment = envMap;
  scene.environmentIntensity = 0.52;
  renderer.shadowMap.type = PCFSoftShadowMap;
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.14;

  const camera = new OrthographicCamera(-10, 10, 8, -8, 0.1, 100);
  const controls = new MapControls(camera, canvas);
  controls.enableDamping = false;
  controls.enableRotate = false;
  controls.minZoom = 0.85;
  controls.maxZoom = 2.6;
  controls.screenSpacePanning = true;
  controls.zoomToCursor = false;
  controls.addEventListener('change', () => {
    const { x, y, z } = controls.target;
    controls.target.clamp(new Vector3(-4.8, -1.4, -4.8), new Vector3(4.8, 1.9, 4.8));
    camera.position.x += controls.target.x - x;
    camera.position.y += controls.target.y - y;
    camera.position.z += controls.target.z - z;
    markersDirty = true;
  });

  scene.add(new HemisphereLight(0xfff1dc, 0x628c88, 2.0));
  const sun = new DirectionalLight(0xffe7bf, 2.85);
  sun.position.set(-7, 16, 8);
  sun.shadow.camera.left = -13.5;
  sun.shadow.camera.right = 13.5;
  sun.shadow.camera.top = 13.5;
  sun.shadow.camera.bottom = -13.5;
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

  const boardSpan = outerHalf * 2;
  mesh('rbox', 0x2f1f17, scene, 0, -0.74, 0, boardSpan + 0.95, 0.56, boardSpan + 0.95, true, 0.08, 0.42);
  mesh('rbox', 0xb98c4a, scene, 0, -0.44, 0, boardSpan + 0.72, 0.14, boardSpan + 0.72, true, 0.72, 0.3);
  mesh('box', 0x3b261b, scene, 0, -0.34, 0, boardSpan + 0.45, 0.12, boardSpan + 0.45, true, 0.08, 0.52);
  mesh('box', 0x1e332a, scene, 0, -0.19, 0, boardSpan + 0.15, 0.22, boardSpan + 0.15, false, 0.02, 0.85);
  mesh('box', 0x234036, scene, 0, -0.04, 0, innerHalf * 2, 0.16, innerHalf * 2, false, 0.02, 0.82);

  for (const edge of [-innerHalf, innerHalf]) {
    mesh('box', 0xc9a15a, scene, edge, 0.046, 0, 0.09, 0.026, innerHalf * 2 + 0.08, false, 0.72, 0.3);
    mesh('box', 0xc9a15a, scene, 0, 0.046, edge, innerHalf * 2 + 0.08, 0.026, 0.09, false, 0.72, 0.3);
  }
  const boltPos = outerHalf + 0.18;
  for (const x of [-boltPos, boltPos]) {
    for (const z of [-boltPos, boltPos]) {
      mesh('drum', 0xd6ad62, scene, x, -0.24, z, 0.38, 0.22, 0.38, true, 0.78, 0.26);
      mesh('drum', 0x2f1f17, scene, x, -0.11, z, 0.24, 0.08, 0.24, false, 0.1, 0.48);
      mesh('orb', 0xf2c972, scene, x, -0.06, z, 0.12, 0.08, 0.12, false, 0.8, 0.22);
    }
  }

  const boardArt = createBoardArt();
  const centerGroup = group(scene, 0, 0, 0);
  centerGroup.scale.setScalar(1.06);
  const { vessels, lanterns } = boardArt.buildCenterDiorama(centerGroup);

  const colors = { start: 0xd9a857, jail: 0x5c6873, festival: 0xd99241, airport: 0x3d8db8, chance: 0xde8f3b, chest: 0x538ec4, fee: 0xc47b54 };
  const tileTextures: CanvasTexture[] = [];
  const faceMaterials: MeshBasicMaterial[] = [];
  let activeScale = 1000;

  const borders = tileSpecs.map((spec, index) => {
    const tile = board[index];
    const groupInfo = propertyGroupOf(index);
    const color = tile.kind === 'landmark'
      ? (groupInfo ? groupInfo.material : coast.material)
      : colors[tile.kind];
    const island = group(scene, spec.x, 0.16, spec.z);

    const picking = mesh('rbox', color, island, 0, -0.12, 0, spec.w - 0.04, 0.22, spec.d - 0.04, true, 0.14, 0.42);
    picking.userData.tile = index;

    const tex = createTileTexture(index, activeScale);
    tileTextures.push(tex);
    const faceMat = new MeshBasicMaterial({ map: tex, toneMapped: false });
    faceMaterials.push(faceMat);
    const face = new Mesh(geometry.box, faceMat);
    face.position.set(0, 0.015, 0);
    face.scale.set(spec.w - 0.1, 0.03, spec.d - 0.1);
    face.receiveShadow = true;
    island.add(face);

    const rim = mesh('rbox', 0xfcd068, island, 0, -0.02, 0, spec.w + 0.06, 0.08, spec.d + 0.06, false, 0.35, 0.28);
    rim.material = material(0xfcd068, 0.35, 0.28);
    rim.visible = false;

    const buildingSlot = group(island, 0, 0.03, 0);
    buildingSlot.scale.setScalar(0.68);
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
    model.scale.setScalar(1.18);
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
  const dice2 = group(scene, 0, 10, 0);
  const diceModels = new Map<string, ReturnType<typeof diceModel>>();
  let currentSkin: DiceSkin = diceSkins[0];
  let die = showDie(diceSkins[0]);
  let die2 = die.clone();
  dice2.add(die2);
  function showDie(skin: DiceSkin) {
    currentSkin = skin;
    let model = diceModels.get(skin.id);
    if (!model) {
      model = diceModel(skin);
      model.scale.setScalar(1.16);
      model.castShadow = true;
      diceModels.set(skin.id, model);
    }
    dice.clear();
    dice.add(model);
    if (dice2) {
      die2 = model.clone();
      die2.scale.setScalar(1.16);
      die2.castShadow = true;
      dice2.clear();
      dice2.add(die2);
    }
    return model;
  }
  dice.visible = false;
  dice2.visible = false;
  const rollFX = createDiceRollFX(scene, 1);
  const rollFX2 = createDiceRollFX(scene, 1);
  const charFX = createCharacterFX(scene);
  const effects = Array.from({ length: 14 }, (_, index) =>
    mesh('gem', index % 2 ? 0xffd36a : 0x8ae8c2, scene, 0, 0, 0, 0.12, 0.12, 0.12, false, 0.3, 0.25),
  );
  effects.forEach(effect => { effect.visible = false; });

  const billTextures = billDenominations.map(createBillTexture);
  const billMaterials = billTextures.map(tex => new MeshStandardMaterial({ map: tex, roughness: 0.34, metalness: 0.14 }));
  const billSideMat = new MeshStandardMaterial({ color: 0xf7efd8, roughness: 0.72, metalness: 0.05 });
  const billGeo = new BoxGeometry(1.06, 0.045, 0.54);
  const moneyTokens = Array.from({ length: 18 }, () => {
    const token = group(scene, 0, 0, 0);
    const billMesh = new Mesh(billGeo, [billSideMat, billSideMat, billMaterials[0], billMaterials[0], billSideMat, billSideMat]);
    token.add(billMesh);
    token.visible = false;
    return { mesh: token, billMesh };
  });

  let game: Game | undefined;
  let quality: Quality = 'medium';
  let reduced = false;
  let visible = true;
  let lost = false;
  let frame = 0;
  let lastRenderTime = 0;
  let markersDirty = true;
  let markersInitialized = false;
  let burst: { index: number; start: number } | undefined;
  let moneyFX: { from: [number, number]; to: [number, number]; count: number; start: number } | undefined;
  let animation: { transition: Transition; start: number; resolve: () => void } | undefined;
  const projected = new Vector3();
  const ray = new Raycaster();
  const pickable = borders.map(({ picking }) => picking);
  let width = 1;
  let height = 1;

  let angled = true;
  function reset() {
    if (angled) {
      camera.position.set(14.5, 18.2, 14.5);
      controls.target.set(0.45, 0, 0.45);
    } else {
      camera.position.set(0, 26.5, 11.5);
      controls.target.set(0, 0, 0.75);
    }
    camera.zoom = 1;
    camera.updateProjectionMatrix();
    controls.update();
  }
  function placePawn(piece: Group, player: number, index: number) {
    const [x, z] = path[index];
    piece.position.set(x + (player % 2 - 0.5) * 0.56, 0.24, z + (Math.floor(player / 2) - 0.5) * 0.56);
  }
  function fit() {
    markersDirty = true;
    width = Math.max(1, canvas.clientWidth);
    height = Math.max(1, canvas.clientHeight);
    const aspect = width / height;
    const span = angled
      ? (width < 600 ? Math.max(19.0, 22.2 / aspect) : Math.max(19.0, 25.0 / aspect))
      : (width < 600 ? Math.max(16.8, 17.8 / aspect) : Math.max(16.0, 17.2 / aspect));
    camera.left = -span * aspect / 2;
    camera.right = span * aspect / 2;
    camera.top = span * 0.5;
    camera.bottom = -span * 0.5;
    camera.updateProjectionMatrix();
    renderer.setSize(width, height, false);
  }
  function setGame(state: Game) {
    game = state;
    markersDirty = true;
    const nextScale = state.budget === 10 ? 5000 : state.budget === 5 ? 2500 : 1000;
    if (nextScale !== activeScale && nextScale > activeScale) {
      activeScale = nextScale;
      faceMaterials.forEach((mat, index) => {
        const old = tileTextures[index];
        const fresh = createTileTexture(index, activeScale);
        tileTextures[index] = fresh;
        mat.map = fresh;
        mat.needsUpdate = true;
        old.dispose();
      });
    }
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
      border.rim.visible = hasCombo(state, index) || state.festivalTile === index || (state.phase !== 'finished' && state.players[state.active].position === index);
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
    rollFX2.stop();
    die.scale.setScalar(1.16);
    die2.scale.setScalar(1.16);
    dice.rotation.set(0, 0, 0);
    dice2.rotation.set(0, 0, 0);
    dice.visible = false;
    dice2.visible = false;
    setGame(transition.game);
    resolve();
  }
  function render(time: number) {
    if (!visible || lost) return;
    if (animation && game) {
      const elapsed = time - animation.start;
      const { transition } = animation;
      const rollTime = transition.dice ? rollFX.duration : 0;
      const stepTime = transition.dice && transition.path.length ? Math.min(115, 1600 / transition.path.length) : 420;
      if (elapsed < rollTime) {
        dice.visible = true;
        dice2.visible = true;
        rollFX.update(elapsed, die, dice);
        rollFX2.update(elapsed, die2, dice2);
      } else {
        rollFX.stop();
        rollFX2.stop();
        dice.visible = false;
        dice2.visible = false;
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
          moving.position.y += Math.sin(fraction * Math.PI) * (transition.dice ? 0.36 : 1.4);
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
    if (moneyFX) {
      const duration = 1450;
      const elapsed = time - moneyFX.start;
      if (elapsed >= duration || reduced) {
        moneyTokens.forEach(({ mesh: token }) => { token.visible = false; });
        moneyFX = undefined;
      } else {
        const [fx, fz] = moneyFX.from;
        const [tx, tz] = moneyFX.to;
        moneyTokens.forEach(({ mesh: token }, index) => {
          if (index >= moneyFX!.count) {
            token.visible = false;
            return;
          }
          const delay = index * 48;
          const local = (elapsed - delay) / (duration - delay);
          if (local <= 0 || local >= 1) {
            token.visible = false;
            return;
          }
          token.visible = true;
          const fan = (index - (moneyFX!.count - 1) / 2) * 0.22;
          const swirlX = Math.cos(index * 0.9) * 0.78;
          const swirlZ = Math.sin(index * 0.9) * 0.78;
          const midX = swirlX;
          const midY = 1.9 + (index % 5) * 0.18;
          const midZ = swirlZ;
          if (local < 0.46) {
            const u = local / 0.46;
            const e = 1 - (1 - u) * (1 - u);
            token.position.set(
              fx + (midX - fx) * e + fan * (1 - u) * 0.25,
              0.55 + (midY - 0.55) * e + Math.sin(u * Math.PI) * 1.2,
              fz + (midZ - fz) * e,
            );
          } else {
            const u = (local - 0.46) / 0.54;
            const e = u * u * (3 - 2 * u);
            token.position.set(
              midX + (tx - midX) * e,
              midY + (0.55 - midY) * e + Math.sin(u * Math.PI) * 1.1,
              midZ + (tz - midZ) * e,
            );
          }
          token.rotation.set(
            Math.sin(local * 8 + index) * 0.36,
            local * 5.2 + index * 0.4,
            Math.cos(local * 7 + index) * 0.28,
          );
          const pop = local < 0.12 ? local / 0.12 : local > 0.88 ? (1 - local) / 0.12 : 1;
          token.scale.setScalar(pop * 1.15);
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
      const targetX = ownerPawn.position.x + 0.52;
      const targetZ = ownerPawn.position.z - 0.36;
      equippedPet.position.x += (targetX - equippedPet.position.x) * 0.14;
      equippedPet.position.z += (targetZ - equippedPet.position.z) * 0.14;
      equippedPet.position.y = ownerPawn.position.y + 0.06 + (reduced ? 0 : Math.abs(Math.sin(time * 0.0042)) * 0.12);
      equippedPet.rotation.y = reduced ? 0.35 : Math.sin(time * 0.002) * 0.25 + 0.3;
    }
    if (!reduced) charFX.update(time);
    renderer.render(scene, camera);
    if (markersDirty || !markersInitialized) {
      markers.forEach((marker, index) => {
        const [x, z] = path[index];
        const [nx, nz] = outerNormals[index];
        const owned = Boolean(game?.properties[index]);
        const pushOut = owned ? -0.44 : 0;
        projected.set(x + nx * pushOut, 0.22, z + nz * pushOut).project(camera);
        const px = (projected.x + 1) * width / 2;
        const py = (1 - projected.y) * height / 2;
        marker.style.left = px + 'px';
        marker.style.top = py + 'px';
        marker.style.visibility = px < 6 || px > width - 6 || py < 6 || py > height - 6 ? 'hidden' : '';
      });
      markersDirty = false;
      markersInitialized = true;
    }
  }
  function loop(time: number) {
    if (document.hidden) {
      frame = 0;
      return;
    }
    const highFrameRate = Boolean(animation || burst || moneyFX || charFX.isActive());
    const minInterval = isMobile ? 1000 / 15 : 1000 / 30;
    if (!highFrameRate && time - lastRenderTime < minInterval) {
      frame = requestAnimationFrame(loop);
      return;
    }
    lastRenderTime = time;
    frame = requestAnimationFrame(loop);
    render(time);
  }
  function startLoop() {
    if (!frame && visible && !lost && !document.hidden) {
      lastRenderTime = 0;
      frame = requestAnimationFrame(loop);
    }
  }
  const visibilityChange = () => {
    if (document.hidden) {
      if (frame) cancelAnimationFrame(frame);
      frame = 0;
      finish();
    } else {
      startLoop();
    }
  };
  document.addEventListener('visibilitychange', visibilityChange);
  function setQuality(value: Quality) {
    quality = value;
    renderer.shadowMap.enabled = value !== 'low';
    renderer.shadowMap.autoUpdate = false;
    sun.castShadow = value !== 'low';
    sun.shadow.map?.dispose();
    sun.shadow.map = null;
    sun.shadow.mapSize.setScalar(value === 'high' ? 2048 : 1024);
    renderer.shadowMap.needsUpdate = true;
    const maxRatio = isMobile ? (value === 'high' ? 1.5 : value === 'medium' ? 1.25 : 1) : (value === 'high' ? 2 : value === 'medium' ? 1.45 : 1);
    renderer.setPixelRatio(Math.min(devicePixelRatio, maxRatio));
    fit();
    startLoop();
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
  startLoop();
  void document.fonts?.ready.then(() => {
    if (lost) return;
    faceMaterials.forEach((mat, index) => {
      const old = tileTextures[index];
      const fresh = createTileTexture(index, activeScale);
      tileTextures[index] = fresh;
      mat.map = fresh;
      mat.needsUpdate = true;
      old.dispose();
    });
  });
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
          equippedPawn.scale.setScalar(1.24);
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
          equippedPet.scale.setScalar(0.98);
          scene.add(equippedPet);
        }
      }
      equipment = profile;
      if (game) setGame(game);
    },
    setReduced(value: boolean) {
      reduced = value;
      if (value) {
        finish();
        burst = undefined;
        moneyFX = undefined;
        effects.forEach(effect => { effect.visible = false; });
        moneyTokens.forEach(({ mesh: token }) => { token.visible = false; });
      }
      startLoop();
    },
    setVisible(value: boolean) {
      visible = value;
      if (!value) {
        finish();
        if (frame) window.cancelAnimationFrame(frame);
        frame = 0;
      } else {
        fit();
        startLoop();
      }
    },
    camera(command: string) {
      if (command === 'angle') {
        angled = !angled;
        reset();
        fit();
      } else if (command === 'reset') reset();
      else {
        camera.zoom = Math.min(controls.maxZoom, Math.max(controls.minZoom, camera.zoom * (command === 'in' ? 1.19 : 1 / 1.19)));
        camera.updateProjectionMatrix();
      }
      markersDirty = true;
      startLoop();
    },
    animate(transition: Transition) {
      if (reduced || !visible || lost || document.hidden || (!transition.path.length && !transition.dice)) { setGame(transition.game); startLoop(); return Promise.resolve(); }
      if (transition.dice) {
        const activeSkin = game && game.active === 0 ? diceSkins.find(item => item.id === equipment?.dice) : undefined;
        die = showDie(activeSkin ?? diceSkins[0]);
        const pair: [number, number] = transition.dicePair ?? [Math.min(6, Math.max(1, Math.floor(transition.dice / 2))), Math.min(6, Math.max(1, Math.ceil(transition.dice / 2)))];
        rollFX.start(currentSkin, new Vector3(-1.7, 1.5, -0.3), new Vector3(-0.35, 1.18, 1.45), pair[0], die);
        rollFX2.start(currentSkin, new Vector3(-0.2, 1.75, -0.7), new Vector3(1.15, 1.18, 1.1), pair[1], die2);
      }
      return new Promise<void>(resolve => { animation = { transition, start: performance.now(), resolve }; startLoop(); });
    },
    burst(index: number) { if (!reduced && visible) { burst = { index, start: performance.now() }; startLoop(); } },
    moneyTransfer(fromTile: number, toTile: number, amount = 200_000) {
      if (reduced || !visible || lost) return;
      const bills = splitBills(amount);
      bills.forEach((denomIdx, slot) => {
        const mat = billMaterials[denomIdx];
        moneyTokens[slot].billMesh.material = [billSideMat, billSideMat, mat, mat, billSideMat, billSideMat];
      });
      moneyFX = {
        from: [path[fromTile][0], path[fromTile][1]],
        to: [path[toTile][0], path[toTile][1]],
        count: bills.length,
        start: performance.now(),
      };
      startLoop();
    },
    characterFX(playerIndex: number, kind: CharFXKind) {
      if (reduced || !visible || lost || !game) return;
      const role = playerIndex < 2 ? character(game, playerIndex) : 0;
      const piece = (playerIndex === 0 && equippedPawn) || pawns[playerIndex]?.[role];
      if (!piece) return;
      const basePos = new Vector3();
      const [x, z] = path[game.players[playerIndex].position];
      basePos.set(x + (playerIndex % 2 - 0.5) * 0.56, 0.24, z + (Math.floor(playerIndex / 2) - 0.5) * 0.56);
      const baseScale = playerIndex === 0 && equippedPawn ? 1.24 : 1.18;
      charFX.play(kind, piece, basePos, baseScale, kind === 'defeat' && Boolean(game.players[playerIndex].eliminated));
      startLoop();
    },
    clearCharacterFX() { charFX.clear(); if (game && visible && !document.hidden) startLoop(); },
    finish,
    setLost(value: boolean) {
      lost = value;
      if (value) {
        finish();
        if (frame) window.cancelAnimationFrame(frame);
        frame = 0;
      } else {
        renderer.shadowMap.needsUpdate = true;
        fit();
        startLoop();
      }
    },
    dispose() {
      finish();
      cancelAnimationFrame(frame);
      document.removeEventListener('visibilitychange', visibilityChange);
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
      for (const tex of billTextures) tex.dispose();
      for (const tex of tileTextures) tex.dispose();
      billGeo.dispose();
      for (const item of used) item.dispose();
      charFX.dispose();
      rollFX.dispose();
      rollFX2.dispose();
      boardArt.dispose();
      envMap.dispose();
      sun.shadow.dispose();
      renderer.dispose();
    },
  };
}
