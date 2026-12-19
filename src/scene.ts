import {
  ACESFilmicToneMapping, BoxGeometry, CanvasTexture, Color, ConeGeometry, CylinderGeometry, DirectionalLight,
  Group, HemisphereLight, IcosahedronGeometry, Mesh, MeshStandardMaterial, OctahedronGeometry,
  OrthographicCamera, PCFShadowMap, Raycaster, Scene, SphereGeometry, SRGBColorSpace, Vector2, Vector3, WebGLRenderer,
} from 'three';
import type { BufferGeometry, Material, Object3D } from 'three';
import { MapControls } from 'three/addons/controls/MapControls.js';
import { board, characters, regions } from './data.ts';
import { character } from './game.ts';
import type { Game, Transition } from './game.ts';

export type Quality = 'low' | 'medium' | 'high';
export const path = [[-4.65, 4.65], [-4.65, 1.55], [-4.65, -1.55], [-4.65, -4.65], [-1.55, -4.65], [1.55, -4.65], [4.65, -4.65], [4.65, -1.55], [4.65, 1.55], [4.65, 4.65], [1.55, 4.65], [-1.55, 4.65]];

export function createScene(canvas: HTMLCanvasElement, markers: HTMLButtonElement[], onPick: (tile: number) => void) {
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true });
  const scene = new Scene();
  renderer.shadowMap.type = PCFShadowMap;
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.23;
  const camera = new OrthographicCamera(-10, 10, 8, -8, .1, 100);
  const controls = new MapControls(camera, canvas);
  controls.enableDamping = false;
  controls.enableRotate = false;
  controls.minZoom = 1;
  controls.maxZoom = 1.8;
  controls.screenSpacePanning = true;
  controls.zoomToCursor = false;
  controls.addEventListener('change', () => {
    const { x, y, z } = controls.target;
    controls.target.clamp(new Vector3(-2.4, -1.4, -2.4), new Vector3(2.4, 1.9, 2.4));
    camera.position.x += controls.target.x - x;
    camera.position.y += controls.target.y - y;
    camera.position.z += controls.target.z - z;
  });
  scene.add(new HemisphereLight(0xffefda, 0x72968e, 2.1));
  const sun = new DirectionalLight(0xffe4ba, 2.9);
  sun.position.set(-7, 16, 8);
  sun.shadow.camera.left = -12;
  sun.shadow.camera.right = 12;
  sun.shadow.camera.top = 12;
  sun.shadow.camera.bottom = -12;
  sun.shadow.normalBias = .037;
  sun.shadow.bias = -.0001;
  scene.add(sun);

  const geometry = { box: new BoxGeometry(), rock: new IcosahedronGeometry(1, 0), hill: new IcosahedronGeometry(1, 1), cone: new ConeGeometry(1, 1, 7), drum: new CylinderGeometry(1, 1, 1, 16), orb: new SphereGeometry(1, 12, 8), gem: new OctahedronGeometry() };
  const materials = new Map<number | string, MeshStandardMaterial>();
  function material(color: number | string) {
    let cached = materials.get(color);
    if (!cached) {
      cached = new MeshStandardMaterial({ color, flatShading: true, roughness: .78 });
      materials.set(color, cached);
    }
    return cached;
  }
  function mesh(shape: keyof typeof geometry, color: number | string, parent: Object3D, x: number, y: number, z: number, sx: number, sy: number, sz: number, shadow = true) {
    const object = new Mesh(geometry[shape], material(color));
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
  const box = (parent: Object3D, color: number, x: number, y: number, z: number, sx: number, sy: number, sz: number, shadow = true) => mesh('box', color, parent, x, y, z, sx, sy, sz, shadow);
  const colored = { stone: 0x979f8c, limestone: 0xd6cfb4, darkStone: 0x515d52, gold: 0xe1a955, red: 0x9e4e30, earth: 0x856a4c, water: 0x3c9385, blue: 0x397d93, lightWater: 0x84c6aa, wood: 0x67402c, forest: 0x2e573e, leaf: 0x64844d };
  const waterMaterial = material(colored.water);
  waterMaterial.roughness = .3;
  material(colored.blue).roughness = .35;

  box(scene, 0x434036, 0, -.78, 0, 12.8, .48, 12.8);
  box(scene, 0x836040, 0, -.5, 0, 13.05, .19, 13.05);
  box(scene, 0xcf9f5b, 0, -.37, 0, 12.96, .085, 12.96);
  box(scene, 0x626347, 0, -.225, 0, 12.85, .23, 12.85);
  for (const x of [-6.22, 6.22]) for (const z of [-6.22, 6.22]) {
    box(scene, 0xc59a5b, x, -.22, z, .47, .25, .47);
    mesh('drum', 0x8c6a44, scene, x, -.068, z, .13, .065, .13);
  }

  const tree = (parent: Object3D, x: number, z: number, height: number, y = 0, tint = colored.leaf) => {
    mesh('drum', colored.wood, parent, x, y + height * .24, z, height * .062, height * .5, height * .062);
    mesh('cone', tint, parent, x, y + height * .61, z, height * .28, height * .66, height * .28);
    mesh('cone', tint, parent, x, y + height * .83, z, height * .21, height * .49, height * .21);
  };
  const hill = (parent: Object3D, x: number, z: number, width: number, height: number, tint: number, y = 0) => {
    const rock = mesh('hill', tint, parent, x, y + height * .28, z, width, height, width * .85);
    rock.rotation.set(.08, x + z, -.15);
    return rock;
  };
  function boat(parent: Object3D, x: number, z: number, angle: number, sail: boolean, size = 1) {
    const ship = group(parent, x, .16, z);
    ship.rotation.y = angle;
    ship.scale.setScalar(size);
    const hull = mesh('hill', colored.wood, ship, 0, 0, 0, .19, .095, .55);
    hull.rotation.y = .02;
    box(ship, 0xcf9362, 0, .065, 0, .22, .045, .62);
    if (sail) {
      box(ship, colored.wood, 0, .32, 0, .025, .58, .025);
      const canvas = mesh('cone', 0xe5c67a, ship, .1, .32, 0, .29, .47, .07);
      canvas.rotation.z = -.12;
    } else {
      for (const [index, tone] of [0xf0ba64, 0xe08045, 0xabc970].entries()) {
        mesh('orb', tone, ship, 0, .13, -.24 + index * .235, .096, .07, .11);
      }
    }
    return ship;
  }
  function roof(parent: Object3D, y: number, width: number, depth: number, height: number, color = colored.red) {
    const top = mesh('cone', color, parent, 0, y, 0, width, height, depth);
    const pyramid = new CylinderGeometry(.27, 1, 1, 4, 1);
    pyramid.rotateY(Math.PI / 4);
    top.geometry = pyramid;
    box(parent, colored.gold, 0, y + height * .5, 0, width * .47, .05, .08);
    box(parent, 0x714632, 0, y - height * .47, 0, width * 1.45, .07, depth * 1.45);
  }
  function pavilion(parent: Object3D, x: number, z: number, scale: number) {
    const gate = group(parent, x, 0, z);
    gate.scale.setScalar(scale);
    box(gate, colored.limestone, 0, .11, 0, 1.84, .21, 1.3);
    box(gate, 0xb4ab8b, 0, .05, .76, 1.16, .1, .32);
    for (const offset of [-.63, -.23, .23, .63]) {
      box(gate, 0x91492f, offset, .48, .33, .12, .7, .14);
      box(gate, 0x91492f, offset, .48, -.33, .12, .7, .14);
    }
    box(gate, 0xdeac65, 0, .66, -.23, 1.32, .36, .09);
    roof(gate, .92, 1.13, .77, .41);
    box(gate, 0xd8a96b, 0, 1.17, 0, .7, .25, .43);
    roof(gate, 1.38, .68, .53, .32, 0xb36b3b);
    return gate;
  }
  function cabin(parent: Object3D, x: number, z: number, size: number) {
    const house = group(parent, x, 0, z);
    house.scale.setScalar(size);
    box(house, 0xe4c592, 0, .26, 0, .84, .51, .81);
    box(house, 0x635141, 0, .18, .417, .2, .35, .035);
    for (const offset of [-.26, .26]) box(house, 0x538287, offset, .32, .42, .16, .15, .035);
    for (const direction of [-1, 1]) {
      box(house, 0xad553c, direction * .24, .65, 0, .63, .08, .98).rotation.z = -direction * .57;
    }
    box(house, 0x9e9a85, .23, .78, -.23, .13, .31, .12);
  }

  const center = group(scene, 0, .08, 0);
  box(center, 0x627f52, 0, -.022, 0, 5.92, .21, 5.92);
  box(center, colored.water, 0, .076, 0, 5.7, .10, 5.7);
  hill(center, -1.65, -.95, 1.36, .66, 0x77965a, -.21);
  hill(center, -.64, .1, 1.24, .52, 0x88a260, -.19);
  hill(center, 1.27, 1.36, 1.47, .54, 0x789753, -.19);
  hill(center, 1.74, .75, .92, .39, 0xa3a45e, -.1);
  for (const [x, z, size, height] of [[-2, -1.86, .87, 1.48], [-1.47, -1.39, .8, 1.13], [-2.31, -.92, .57, .85], [1.9, 1.8, .72, .88], [.75, 1.86, .58, .72]]) {
    hill(center, x, z, size, height, 0x879887, .04);
    hill(center, x - .05, z, size * .69, height * .39, 0x658950, height * .62);
  }
  const shrine = group(center, -.55, .34, .10);
  pavilion(shrine, 0, 0, .79);
  const bridge = group(center, .37, .19, .91);
  bridge.rotation.y = -.68;
  for (let step = -4; step <= 4; step++) {
    const height = .14 + (4 - Math.abs(step)) * .026;
    box(bridge, 0xbb935f, step * .135, height, 0, .147, .085, .41);
    for (const side of [-1, 1]) box(bridge, 0x805438, step * .135, height + .09, side * .195, .147, .06, .04);
  }
  const grove = [[-2.16, .1], [-1.86, -.36], [-1.64, .44], [-.88, 1.09], [-.35, .65], [2.02, .55], [1.42, 1.04], [1.18, 2.38], [2.16, 2.07], [-2.42, -2.2], [.31, -1.92], [1.8, -.91]];
  for (const [index, [x, z]] of grove.entries()) tree(center, x, z, .46 + index % 4 * .13, .29, index % 2 ? colored.forest : colored.leaf);
  const vessels = [boat(center, 1.08, -1.37, .72, true, 1.04), boat(center, -1.3, 1.52, -.69, true, .76), boat(center, 2.1, -.62, .2, false, .68)];
  for (let line = 0; line < 26; line++) {
    const x = Math.sin(line * 3.72) * 2.55;
    const z = Math.cos(line * 5.12) * 2.65;
    box(center, line % 3 ? 0x72b7a2 : 0x9dc8af, x, .134, z, .17 + (line % 4) * .086, .008, .016, false);
  }

  function landmark(tile: number, island: Group) {
    const data = board[tile];
    if (data.kind !== 'landmark') return;
    switch (data.landmark.assetKey) {
      case 'bay':
        box(island, colored.blue, 0, .076, .03, 2.59, .11, 2.57);
        for (const [x, z, width, high] of [[-.72, -.35, .47, .91], [.23, -.34, .65, 1.44], [.59, -.1, .46, 1.07], [-.2, .36, .45, .69]]) {
          hill(island, x, z, width, high, 0x8e9e94, .05);
          hill(island, x, z, width * .67, high * .38, 0x6d8c56, high * .63);
        }
        boat(island, .65, .7, -.4, true, .64);
        break;
      case 'citadel':
        for (const x of [-.99, .99]) {
          box(island, colored.limestone, x, .23, -.19, .48, .51, 1.68);
          for (let z = -.87; z < .64; z += .34) box(island, 0xe0c28c, x, .52, z, .28, .12, .18);
        }
        pavilion(island, 0, -.26, .94);
        for (const x of [-.92, .92]) tree(island, x, .75, .58);
        break;
      case 'highland':
        box(island, 0x559081, -.38, .08, .21, 1.55, .12, 1.61);
        hill(island, .45, -.34, .84, .58, 0x748c58, -.02);
        cabin(island, .51, -.64, .88);
        cabin(island, -.44, -.62, .64);
        for (const [x, z, size] of [[-.91, -.56, .92], [.91, .13, 1.06], [.77, .62, .78], [-.94, .71, .66], [.12, -.95, .78]]) tree(island, x, z, size, 0, 0x3d6d53);
        for (let index = 0; index < 7; index++) mesh('orb', index % 2 ? 0xd38f9c : 0xe0ba71, island, .13 + index * .13, .13, .87 + Math.sin(index) * .12, .09, .05, .09, false);
        break;
      case 'market':
        box(island, colored.water, 0, .085, 0, 2.59, .12, 2.57);
        box(island, 0xb49b65, .87, .13, 0, .67, .17, 2.5);
        cabin(island, .87, -.56, .62);
        boat(island, -.65, -.4, -.4, false, 1.04);
        boat(island, .12, .44, .41, false, .77);
        boat(island, -.72, .67, 1.38, true, .57);
        tree(island, .98, .7, .72, .12);
        break;
    }
  }

  function special(kind: string, island: Group, index: number) {
    if (kind === 'start') {
      box(island, 0xc2ac76, 0, .12, 0, 1.85, .24, 1.35);
      for (const x of [-.66, .66]) box(island, 0xe0bd77, x, .68, -.14, .24, 1.16, .29);
      box(island, 0xcc8a4a, 0, 1.23, -.14, 1.65, .22, .35);
      roof(island, 1.48, 1.12, .61, .34);
      for (const x of [-1.05, 1.05]) tree(island, x, .4, .59);
    } else if (kind === 'card') {
      for (let index = 0; index < 3; index++) {
        box(island, 0xe2c886, 0, .16 + index * .1, 0, 1.12, .083, 1.32).rotation.y = index * .17 - .12;
        box(island, index === 2 ? 0x8664a1 : 0x584876, 0, .203 + index * .1, 0, 1.02, .026, 1.22).rotation.y = index * .17 - .12;
      }
      mesh('gem', 0xe8bc6e, island, 0, .55, 0, .26, .17, .27);
      tree(island, .93, -.62, .6);
    } else if (kind === 'transit' && index === 9) {
      box(island, colored.water, 0, .08, .31, 2.63, .12, 1.97);
      box(island, 0x997951, .16, .18, -.05, .48, .13, 1.53);
      for (const side of [-1, 1]) {
        box(island, 0x6c553a, .16 + side * .21, .24, .28, .07, .27, .07);
        box(island, 0x6c553a, .16 + side * .21, .24, -.34, .07, .27, .07);
      }
      boat(island, -.46, .39, .62, false, 1.07);
      tree(island, .92, -.77, .72);
    } else if (kind === 'transit') {
      for (let tie = -4; tie <= 4; tie++) box(island, 0x82674e, tie * .24, .06, .27, .12, .1, .96);
      for (const z of [0, .54]) box(island, 0xb4b8ab, 0, .11, z, 2.31, .054, .05);
      box(island, 0x426e70, 0, .42, .27, 1.28, .4, .49);
      box(island, 0xe1bb73, .36, .72, .27, .59, .31, .49);
      box(island, 0x82644a, .36, .89, .27, .72, .09, .62);
      for (const x of [-.49, .37]) for (const z of [.53, .01]) mesh('drum', 0x4c4b42, island, x, .235, z, .14, .07, .14).rotation.x = Math.PI / 2;
    } else if (kind === 'fee') {
      hill(island, -.35, -.2, .66, .73, colored.stone);
      mesh('gem', 0xd8ba6b, island, -.31, .9, -.2, .19, .29, .19);
      tree(island, .6, -.28, 1.03);
      tree(island, .75, .52, .64);
    } else if (kind === 'festival') {
      for (const x of [-.67, .67]) box(island, colored.wood, x, .53, 0, .053, 1.1, .053);
      box(island, colored.wood, 0, 1.02, 0, 1.34, .035, .035);
      for (const [index, x] of [-.54, -.27, 0, .27, .54].entries()) mesh('orb', index % 2 ? 0xf6b953 : 0xc95845, island, x, .87 - .08 * (1 - Math.abs(x)), 0, .108, .16, .11);
      box(island, 0xb28a55, 0, .12, 0, 1.54, .2, .95);
    } else {
      cabin(island, 0, -.1, .92);
      tree(island, -.7, -.49, .89);
      tree(island, .8, .25, .61);
    }
  }

  const colors = { start: 0xcaa569, card: 0x877299, transit: 0x739497, fee: 0xbc855e, festival: 0xc89c50, rest: 0x869968 };
  const borders = path.map(([x, z], index) => {
    const tile = board[index];
    const color = tile.kind === 'landmark' ? regions[tile.landmark.region].material : colors[tile.kind];
    const island = group(scene, x, .18, z);
    const picking = box(island, color, 0, -.18, 0, 2.98, .24, 2.98);
    picking.userData.tile = index;
    box(island, tile.kind === 'landmark' ? 0x809564 : 0xa99a72, 0, -.022, 0, 2.82, .18, 2.82);
    const rim = box(island, 0xfac762, 0, -.065, 0, 3.04, .091, 3.04, false);
    rim.visible = false;
    if (tile.kind === 'landmark') landmark(index, island);
    else special(tile.kind, island, index);
    const flag = group(island, .97, .03, -.97);
    box(flag, colored.wood, 0, .33, 0, .04, .66, .04);
    const banner = box(flag, colored.gold, -.13, .54, 0, .29, .19, .05);
    flag.visible = false;
    const services = [0, 1, 2].map(level => {
      const service = group(island, -.91 + level * .36, .085, 1.03);
      box(service, 0xe7c887, 0, .11, 0, .27, .22, .25);
      box(service, 0x86613d, 0, .25, 0, .32, .09, .3);
      service.visible = false;
      return service;
    });
    return { picking, rim, flag, banner, services };
  });

  function pawn(index: number) {
    const piece = group(scene, 0, 0, 0);
    const tint = characters[index].color;
    mesh('drum', 0x3e3727, piece, 0, .07, 0, .36, .115, .36);
    mesh('drum', tint, piece, 0, .156, 0, .31, .075, .31);
    const jacket = mesh('cone', tint, piece, 0, .39, 0, .22, .45, .2);
    jacket.rotation.z = Math.PI;
    mesh('orb', 0xe8b789, piece, 0, .7, 0, .14, .14, .145);
    if (index === 0) {
      mesh('drum', 0xd8b477, piece, 0, .79, 0, .229, .033, .229);
      mesh('cone', 0xd8b477, piece, 0, .87, 0, .217, .18, .217);
    } else {
      mesh('orb', 0x694c3b, piece, 0, .79, -.018, .143, .105, .145);
      box(piece, 0xe2a75c, 0, .803, .12, .26, .046, .14);
    }
    return piece;
  }
  const pawns = characters.map((_, index) => pawn(index));
  const dice = group(scene, 0, 10, 0);
  const pipFaces = [[[0, 0]], [[1, 1], [-1, -1]], [[1, 1], [0, 0], [-1, -1]], [[1, 1], [-1, -1], [-1, 1], [1, -1]], [[1, 1], [-1, -1], [-1, 1], [1, -1], [0, 0]], [[-1, -1], [-1, 0], [-1, 1], [1, -1], [1, 0], [1, 1]]];
  const faceMaterials = pipFaces.map(pips => {
    const image = document.createElement('canvas');
    image.width = image.height = 128;
    const context = image.getContext('2d')!;
    context.fillStyle = '#fff0c9';
    context.fillRect(0, 0, 128, 128);
    context.strokeStyle = '#d8b575';
    context.lineWidth = 6;
    context.strokeRect(3, 3, 122, 122);
    context.fillStyle = '#51412b';
    for (const [x, y] of pips) {
      context.beginPath();
      context.arc(64 + x * 31, 64 + y * 31, 10.5, 0, Math.PI * 2);
      context.fill();
    }
    const texture = new CanvasTexture(image);
    texture.colorSpace = SRGBColorSpace;
    return new MeshStandardMaterial({ map: texture, roughness: .57 });
  });
  const die = new Mesh(geometry.box, [faceMaterials[2], faceMaterials[3], faceMaterials[0], faceMaterials[5], faceMaterials[1], faceMaterials[4]]);
  die.scale.setScalar(1.18);
  die.castShadow = true;
  dice.add(die);
  dice.visible = false;
  const diceAngles = [[0, 0], [-Math.PI / 2, 0], [0, Math.PI / 2], [0, -Math.PI / 2], [Math.PI / 2, 0], [Math.PI, 0]];
  const effects = Array.from({ length: 12 }, (_, index) => mesh('gem', index % 2 ? 0xffd16a : 0x9cdeb7, scene, 0, 0, 0, .12, .12, .12, false));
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
    camera.position.set(9.3, 17.9, 19.2);
    controls.target.set(0, .25, 0);
    camera.zoom = 1;
    camera.updateProjectionMatrix();
    controls.update();
  }
  function placePawn(piece: Group, player: number, index: number) {
    const [x, z] = path[index];
    piece.position.set(x * 1.13 + player * .33 - .18, .33, z * 1.13 + player * .25 - .06);
  }
  function fit() {
    width = Math.max(1, canvas.clientWidth);
    height = Math.max(1, canvas.clientHeight);
    const aspect = width / height;
    const span = Math.max(17.1, (width < 600 ? 18.75 : 18.05) / aspect);
    camera.left = -span * aspect / 2;
    camera.right = span * aspect / 2;
    camera.top = span * .5;
    camera.bottom = -span * .5;
    camera.updateProjectionMatrix();
    renderer.setSize(width, height, false);
  }
  function setGame(state: Game) {
    game = state;
    for (const [index, traveler] of state.players.entries()) placePawn(pawns[character(state, index)], index, traveler.position);
    for (const [index, border] of borders.entries()) {
      const property = state.properties[index];
      border.rim.visible = state.phase !== 'finished' && state.players[state.active].position === index;
      border.flag.visible = !!property;
      if (property) border.banner.material = material(characters[character(state, property.owner)].color);
      border.services.forEach((service, level) => { service.visible = !!property && property.level > level; });
    }
    renderer.shadowMap.needsUpdate = true;
  }
  function finish() {
    if (!animation) return;
    const { transition, resolve } = animation;
    animation = undefined;
    dice.visible = false;
    setGame(transition.game);
    resolve();
  }
  function render(time: number) {
    if (!visible || lost) return;
    if (animation && game) {
      const elapsed = time - animation.start;
      const { transition } = animation;
      const rollTime = 680;
      const stepTime = 115;
      if (elapsed < rollTime) {
        const t = Math.min(elapsed / 490, 1);
        const [rx, rz] = diceAngles[transition.game.dice - 1];
        dice.visible = true;
        dice.position.set(-.8 + 1.55 * t, 1.46 + Math.abs(Math.sin(t * Math.PI * 2)) * (1 - t) * 2.2, .18 + t * 1.4);
        die.rotation.set(rx + (1 - t) * 12.56, .18 + (1 - t) * 12.56, rz + (1 - t) * 6.28);
      } else {
        dice.visible = false;
        const active = game.active;
        const moving = pawns[character(game, active)];
        const step = Math.floor((elapsed - rollTime) / stepTime);
        const next = transition.path[step];
        if (next === undefined) finish();
        else {
          const previous = step ? transition.path[step - 1] : game.players[active].position;
          const fraction = (elapsed - rollTime) / stepTime - step;
          placePawn(moving, active, previous);
          moving.position.x += (path[next][0] - path[previous][0]) * 1.13 * fraction;
          moving.position.z += (path[next][1] - path[previous][1]) * 1.13 * fraction;
          moving.position.y += Math.sin(fraction * Math.PI) * .32;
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
          effect.position.set(x + Math.cos(spin) * t * 1.18, .75 + Math.sin(t * Math.PI) * .8 + t * .3, z + Math.sin(spin) * t * 1.18);
          effect.rotation.y = t * 9 + index;
          effect.scale.setScalar(.14 * (1 - .65 * t));
        });
      }
    }
    if (!reduced && quality !== 'low') vessels.forEach((vessel, index) => {
      vessel.position.y = .18 + Math.sin(time * .0018 + index) * .045;
      vessel.rotation.z = Math.sin(time * .0016 + index) * .071;
    });
    renderer.render(scene, camera);
    markers.forEach((marker, index) => {
      const [x, z] = path[index];
      projected.set(x, .24, z + .93).project(camera);
      const px = (projected.x + 1) * width / 2;
      const py = (1 - projected.y) * height / 2;
      marker.style.left = px + 'px';
      marker.style.top = py + 'px';
      marker.style.visibility = px < 13 || px > width - 13 || py < 20 || py > height - 12 ? 'hidden' : '';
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
    setGame, setQuality,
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
      return new Promise<void>(resolve => { animation = { transition, start: performance.now(), resolve }; });
    },
    burst(index: number) { if (!reduced && visible) burst = { index, start: performance.now() }; },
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
      for (const item of faceMaterials) item.map?.dispose();
      for (const item of used) item.dispose();
      sun.shadow.dispose();
      renderer.dispose();
    },
  };
}
