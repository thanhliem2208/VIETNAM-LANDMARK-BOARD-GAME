import '@fontsource-variable/inter';
import '@fontsource/playfair-display/vietnamese-700.css';
import '@fontsource/playfair-display/latin-700.css';
import './style.css';
import './media.css';
import { createIcons, BookOpen, Bot, Check, ChevronRight, Coins, Compass, Dice5, Flag, Map, Minus, Mountain, Play, Plus, RotateCcw, Scan, ScrollText, Settings, Sparkles, Star, UserRound, Users, X } from 'lucide';
import { board, boardPosition, cards, characters, coast, coastTiles, comboMultiplier, hotelLevel, landmarkGroups, levels, modes, number, routes, routeTiles, sideLength, tileName } from './data.ts';
import { act, actPractice, botAction, canBuy, canUpgrade, character, coastCount, collectionProgress, collectionVictory, hasCombo, isBotTurn, newGame, player, playerColor, playerCounts, playerName, practiceAction, restoreGame, standings, takeoverPrice, tourGoals, upgradePrice, visitFee, winner } from './game.ts';
import type { Action, Game, Mode, Opponent, PlayerCount } from './game.ts';
import type { createScene, Quality } from './scene.ts';
import { avatars, diceSkins } from './equipment.ts';
import type { Profile } from './equipment.ts';
import { mountPortal } from './portal.ts';

const icons = { BookOpen, Bot, Check, ChevronRight, Coins, Compass, Dice5, Flag, Map, Minus, Mountain, Play, Plus, RotateCcw, Scan, ScrollText, Settings, Sparkles, Star, UserRound, Users, X };
const byId = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T;
const icon = (name: string) => '<i class="icon" data-lucide="' + name + '" aria-hidden="true"></i>';
const drawIcons = () => createIcons({ icons });
const text = (id: string, value: string) => { if (byId(id).textContent !== value) byId(id).textContent = value; };
const savedGameKey = 'vietnam-landmark-game:v1';
const settingsKey = 'vietnam-landmark-settings:v1';
const view = byId('board-view');
const canvas = byId<HTMLCanvasElement>('board-canvas');
const sceneStatus = byId('scene-status');
const setup = byId<HTMLDialogElement>('setup-dialog');
const result = byId<HTMLDialogElement>('result-dialog');
const details = byId<HTMLDialogElement>('tile-dialog');
const landmarkDialog = byId<HTMLDialogElement>('landmark-dialog');
const landmarkFilter = byId<HTMLSelectElement>('landmark-filter');
const landmarkList = byId('landmark-list');
const backToLandmarks = byId<HTMLButtonElement>('back-to-landmarks');
const settingsDialog = byId<HTMLDialogElement>('settings-dialog');
const guideDialog = byId<HTMLDialogElement>('guide-dialog');
const startPractice = byId<HTMLButtonElement>('start-practice');
const newGameButton = byId<HTMLButtonElement>('new-game');
const setupForm = byId<HTMLFormElement>('setup-form');
const actionArea = byId('turn-actions');
const volume = byId<HTMLInputElement>('volume');
const quality = byId<HTMLSelectElement>('quality');
const motion = byId<HTMLInputElement>('reduced-motion');
const flat = byId<HTMLInputElement>('flat-board');
const qualityLevels = ['low', 'medium', 'high'] as const;

function read(key: string) {
  try { return localStorage.getItem(key) ?? ''; } catch { return ''; }
}
function store(key: string, value: unknown) {
  try { localStorage.setItem(key, JSON.stringify(value)); return true; } catch { return false; }
}
function readSettings(): { volume: number; quality: Quality; reduced: boolean; flat: boolean } {
  let saved: Record<string, unknown> = {};
  try { saved = JSON.parse(read(settingsKey)) ?? {}; } catch { saved = {}; }
  return {
    volume: typeof saved.volume === 'number' && saved.volume >= 0 && saved.volume <= 1 ? saved.volume : .35,
    quality: qualityLevels.find(level => level === saved.quality) ?? 'medium',
    reduced: typeof saved.reduced === 'boolean' ? saved.reduced : matchMedia('(prefers-reduced-motion: reduce)').matches,
    flat: saved.flat === true,
  };
}

const settings = readSettings();
let game = restoreGame(read(savedGameKey)) ?? newGame('quick', 'bot', 0, 2, true);
let previousGame: Game | null = null;
let three: ReturnType<typeof createScene> | undefined;
let sceneError = false;
let sceneLoading = false;
let lost = false;
let busy = false;
let timer: number | undefined;
let audio: AudioContext | undefined;
let tileShown = 0;
let restoredResult = game.phase === 'finished';
let rollOutcome = '';
let playing = false;
let profile: Profile | null = null;
let avatarThumbs: Record<string, string> = {};
const loadingThumbs = new Set<string>();

function ensureAvatarThumb(avatarId: string) {
  if (avatarThumbs[avatarId] || loadingThumbs.has(avatarId)) return;
  const item = avatars.find(entry => entry.id === avatarId);
  if (!item) return;
  loadingThumbs.add(avatarId);
  void import('./previews.ts').then(({ equipmentPreview }) => {
    avatarThumbs[avatarId] = equipmentPreview(item);
    loadingThumbs.delete(avatarId);
    render();
  }).catch(() => { loadingThumbs.delete(avatarId); });
}

function defaultAvatarId(slot: number, role: 0 | 1) {
  if (slot >= 2) return slot === 2 ? 'fox' : 'rabbit';
  return role === 0 ? 'scout' : 'guide';
}

const pipGrid: Record<number, readonly number[]> = {
  1: [4],
  2: [0, 8],
  3: [0, 4, 8],
  4: [0, 2, 6, 8],
  5: [0, 2, 4, 6, 8],
  6: [0, 2, 3, 5, 6, 8],
};

function renderDiceBadge(value: number) {
  const active = pipGrid[value] ?? [];
  return '<span class="turn-panel__dice-face" aria-hidden="true">'
    + Array.from({ length: 9 }, (_, idx) => '<span class="turn-panel__dice-pip' + (active.includes(idx) ? ' turn-panel__dice-pip--on' : '') + '"></span>').join('')
    + '</span><span class="turn-panel__dice-num">' + value + '</span>';
}

const tileColors = { start: '#f2c779', card: '#bba3e8', transit: '#a5cdce', fee: '#eea38d', festival: '#f1c16d', rest: '#c4d9a2' };

const markers = board.map((tile, index) => {
  const marker = document.createElement('button');
  marker.type = 'button';
  const coastal = tile.kind === 'landmark' && tile.landmark.coast;
  marker.className = 'tile-marker' + (tile.kind === 'landmark' ? ' tile-marker--landmark' : '') + (coastal ? ' tile-marker--coast' : '');
  const [column, row] = boardPosition(index);
  if (row === 0 || row === sideLength) marker.classList.add('tile-marker--horizontal');
  marker.style.setProperty('--tile-position', (row + 1) + ' / ' + (column + 1));
  marker.style.setProperty('--tile-color', tile.kind === 'landmark' ? (coastal ? coast : routes[Math.floor(index / sideLength)]).color : tileColors[tile.kind]);
  marker.innerHTML = '<span class="tile-marker__number">' + String(index + 1).padStart(2, '0') + '</span><span class="tile-marker__label">' + tileName(tile) + '</span><span class="tile-marker__owner" aria-hidden="true" hidden></span><span class="tile-marker__players" aria-hidden="true" hidden></span>';
  marker.addEventListener('click', () => showTile(index));
  byId('markers').append(marker);
  return marker;
});
const coastButtons = coastTiles.map(index => {
  const button = document.createElement('button');
  button.className = 'mission__coast-tile';
  button.type = 'button';
  button.addEventListener('click', () => showTile(index));
  byId('coast-tiles').append(button);
  return button;
});
byId('mode-options').innerHTML = Object.entries(modes).map(([mode, config]) => '<option class="game-dialog__option" value="' + mode + '">' + config.name + ' · ' + config.rounds + ' vòng</option>').join('');
const characterOptions = byId<HTMLSelectElement>('character-options');
const opponentOptions = byId<HTMLSelectElement>('opponent-options');
for (const count of playerCounts) {
  const option = new Option(count + ' người cùng thiết bị', String(count));
  option.className = 'game-dialog__option';
  opponentOptions.add(option);
}
characterOptions.innerHTML = characters.map((role, index) => '<option class="game-dialog__option" value="' + index + '">' + role.name + '</option>').join('');
function showSkill() { text('character-skill', characters[characterOptions.value === '1' ? 1 : 0].description); }
characterOptions.addEventListener('change', showSkill);

function playSound(cues: number[]) {
  if (!settings.volume || !audio || audio.state !== 'running') return;
  const context = audio;
  for (const [index, cue] of cues.entries()) {
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    const start = context.currentTime + index * .092;
    oscillator.type = 'sine';
    oscillator.frequency.value = cue;
    gain.gain.setValueAtTime(.0001, start);
    gain.gain.exponentialRampToValueAtTime(.12 * settings.volume, start + .014);
    gain.gain.exponentialRampToValueAtTime(.0001, start + .21);
    oscillator.connect(gain).connect(context.destination);
    oscillator.start(start);
    oscillator.stop(start + .22);
  }
}
function activateSound() {
  if (!settings.volume) return;
  try {
    audio ??= new AudioContext();
    if (audio.state === 'suspended') void audio.resume().catch(() => {});
  } catch {}
}
const gold = (amount: number) => number.format(amount) + ' vàng';
const pawnLabel = (index: number) => index === 1 && game.opponent === 'bot' ? 'M' : 'P' + (index + 1);
const levelLabel = (level: number) => 'Cấp ' + level + ' · ' + levels[level];
const button = (label: string, action: string, glyph: string, primary = false, disabled = false) =>
  '<button class="button' + (primary ? ' button--primary' : '') + '" type="button" data-action="' + action + '"' + (disabled ? ' disabled' : '') + '>' + icon(glyph) + '<span class="button__label">' + label + '</span></button>';
const takeoverButton = (price: number) => button('Mua lại · ' + gold(price), 'takeover', 'coins', true, player(game).gold < price);

function render() {
  const traveler = player(game);
  const target = board[traveler.position];
  const bot = isBotTurn(game);
  const active = playerName(game, game.active);
  const practice = previousGame !== null;
  const next = practice ? practiceAction(game) : null;
  const takeover = game.phase === 'takeover' ? takeoverPrice(game) : undefined;
  startPractice.disabled = practice || busy;
  newGameButton.disabled = practice || busy;
  text('round', practice ? 'Chơi thử' : 'Vòng ' + game.round + '/' + modes[game.mode].rounds);
  text('mode-label', practice ? 'Thực hành' : (game.tourRules ? 'Tour · ' : '') + modes[game.mode].name);
  text('board-location', 'Ô ' + (traveler.position + 1) + ' · ' + tileName(target));
  text('board-turn', game.phase === 'finished' ? 'Ván đã kết thúc' : 'Lượt của ' + active);
  byId('players').innerHTML = game.players.map((item, index) => {
    const role: 0 | 1 = index < 2 && character(game, index) === 1 ? 1 : 0;
    const look = index === 0
      ? avatars.find(entry => entry.id === profile?.avatar) ?? avatars.find(entry => entry.id === defaultAvatarId(index, role))
      : avatars.find(entry => entry.id === defaultAvatarId(index, role));
    if (look) ensureAvatarThumb(look.id);
    const thumb = look ? avatarThumbs[look.id] : '';
    const avatarMarkup = thumb
      ? '<div class="player-corner__avatar player-corner__avatar--model"><img class="player-corner__thumb" src="' + thumb + '" alt=""></div>'
      : '<div class="player-corner__avatar">' + icon(index === 1 && game.opponent === 'bot' ? 'bot' : 'user-round') + '</div>';
    return '<article class="player-corner player-corner--' + index + (game.active === index && game.phase !== 'finished' ? ' player-corner--active' : '') + (item.eliminated ? ' player-corner--eliminated' : '') + '" style="--player-color:' + playerColor(game, index) + '">' +
      avatarMarkup +
      '<div class="player-corner__body">' +
      '<strong class="player-corner__name">' + playerName(game, index) + (item.eliminated ? ' · Loại' : '') + '</strong>' +
      '<div class="player-corner__wealth">' +
      '<span class="player-corner__stat player-corner__stat--total" title="Vàng">' + icon('coins') + '<span class="player-corner__num">' + number.format(item.gold) + '</span></span>' +
      (item.debt ? '<span class="player-corner__stat player-corner__stat--debt">-' + number.format(item.debt) + '</span>' : '') +
      '</div></div></article>';
  }).join('');

  const diceScore = byId('dice-score');
  diceScore.hidden = !game.dice || busy;
  if (game.dice) {
    diceScore.innerHTML = renderDiceBadge(game.dice);
    diceScore.setAttribute('aria-label', 'Xúc xắc: ' + game.dice);
  }
  const skin = game.active === 0 ? diceSkins.find(item => item.id === profile?.dice) : undefined;
  diceScore.style.setProperty('--dice-tone', skin?.color ?? '');
  diceScore.style.setProperty('--dice-ink', skin?.ink ?? '');
  diceScore.style.setProperty('--dice-trim', skin?.trim ?? '');
  const activeBefore = document.activeElement;
  let status = 'Lượt của ' + (bot ? 'Máy' : active);
  let hint = '';
  let controls = '';
  if (busy) {
    status = active + ' đang di chuyển';
    controls = button('Đang tung xúc xắc…', 'roll', 'dice-5', true, true);
  } else if (practice && !next) {
    status = 'Đã hoàn thành lượt chơi thử';
    hint = 'Máy đã trả phí ghé thăm. Số vàng nhận được nằm trong Nhật ký hành trình.';
  } else if (game.phase === 'finished') {
    status = 'Ván chơi đã kết thúc';
    controls = button('Xem kết quả', 'result', 'flag', true);
  } else if (bot) {
    hint = 'Máy đang tính nước đi…';
    controls = button('Đang chờ đến lượt', 'roll', 'dice-5', true, true);
  } else if (game.phase === 'roll') {
    hint = practice ? 'Tung xúc xắc để đến Cố đô Huế.' : tileName(target);
    controls = button('Tung xúc xắc', 'roll', 'dice-5', true);
  } else if (game.phase === 'buy' && target.kind === 'landmark') {
    status = target.landmark.name;
    const goal = target.landmark.coast ? 'Điểm biển ' + (coastCount(game, game.active) + 1) + ' / ' + coastTiles.length : routes[Math.floor(traveler.position / sideLength)].name;
    hint = practice ? 'Mua địa danh để thu phí khi đối thủ ghé qua.' : canBuy(game) ? goal + ' · Phí cơ bản ' + gold(target.landmark.tolls[0]) : 'Số vàng hiện tại không đủ để mua.';
    controls = button('Mua · ' + gold(target.landmark.price), 'buy', 'coins', true, !canBuy(game));
    if (!practice) controls += button('Bỏ qua', 'pass', 'chevron-right');
  } else if (takeover !== undefined) {
    status = 'Mua lại ' + tileName(target);
    hint = traveler.gold < takeover ? 'Số vàng còn lại sau khi trả phí không đủ để mua lại.' : 'Bạn đã trả phí ghé thăm. Mua lại sẽ giữ nguyên cấp của địa danh.';
    controls = takeoverButton(takeover) + button('Bỏ qua', 'pass', 'chevron-right');
  } else {
    status = 'Đã đến ' + tileName(target);
    const property = game.properties[traveler.position];
    hint = target.kind === 'landmark' ? (property ? levelLabel(property.level) + ' · ' : '') + target.landmark.description : target.description;
    if (next?.type === 'upgrade') hint = 'Xây quầy đón khách ở Cố đô Huế để tăng phí ghé thăm.';
    else {
      controls = button('Kết thúc lượt', 'end', 'chevron-right', true);
      if (practice) hint = 'Kết thúc lượt để xem Máy trả phí khi ghé địa danh của bạn.';
    }
    if (next?.type === 'upgrade') {
      controls += button('Nâng cấp ' + tileName(board[next.tile]) + ' · ' + gold(upgradePrice(game, next.tile)!), 'upgrade-' + next.tile, 'star', true);
    } else if (!practice && game.properties.some((_, index) => canUpgrade(game, index))) {
      controls += button('Chọn địa danh nâng cấp', 'upgrade-list', 'star');
    }
  }
  const drawn = game.lastCard === null ? null : cards[game.lastCard];
  if (drawn && !busy) hint = [drawn.name + ' · ' + drawn.description, game.phase === 'takeover' ? hint : ''].filter(Boolean).join(' ');
  if (practice && !busy) controls += button(next ? 'Thoát chơi thử' : 'Về ván chơi', 'exit-practice', 'rotate-ccw', !next);
  text('turn-status', status);
  text('turn-hint', hint);
  const toastEl = byId('roll-outcome');
  text('roll-outcome', busy ? '' : rollOutcome);
  toastEl.classList.toggle('board-toast--win', !busy && game.phase === 'finished' && winner(game) !== null);
  toastEl.classList.toggle('board-toast--danger', !busy && game.phase !== 'finished' && (rollOutcome.includes('Đã bị loại') || rollOutcome.includes('nợ')));
  if (controls !== actionArea.dataset.controls) {
    actionArea.dataset.controls = controls;
    actionArea.innerHTML = controls;
    if (activeBefore && !activeBefore.isConnected && !busy) actionArea.querySelector<HTMLButtonElement>('.button:not(:disabled)')?.focus({ preventScroll: true });
  }
  const visits = Math.min(3, traveler.visited.length);
  text('mission-count', visits + '/3');
  byId<HTMLProgressElement>('mission-progress').value = visits;
  byId('coast-mission').hidden = practice;
  text('coast-count', coastCount(game, game.active) + '/' + coastTiles.length);
  byId('tour-goals').hidden = practice || !game.tourRules;
  if (game.tourRules) {
    const progress = collectionProgress(game, game.active);
    const closest = progress.lines.reduce((best, line) => line.total - line.owned < best.total - best.owned ? line : best);
    text('tour-routes', 'Dãy màu: ' + progress.routes + '/3');
    text('tour-line', 'Cạnh gần nhất: ' + routes[progress.lines.indexOf(closest)].name + ' ' + closest.owned + '/' + closest.total);
  }
  coastButtons.forEach((button, slot) => {
    const index = coastTiles[slot];
    const owner = game.properties[index]?.owner;
    const shortName = tileName(board[index]).replace(/^(Vịnh |Biển |Đảo )/, '');
    button.textContent = shortName + (owner === undefined ? '' : ' · ' + pawnLabel(owner));
    button.style.setProperty('--owner-color', owner === undefined ? coast.color : playerColor(game, owner));
    button.setAttribute('aria-label', tileName(board[index]) + ' · ' + (owner === undefined ? 'Chưa có chủ' : playerName(game, owner)));
  });
  const log = byId('log');
  log.replaceChildren(...game.log.map(entry => {
    const item = document.createElement('li');
    item.className = 'journey-log__entry journey-log__entry--' + entry.kind;
    item.innerHTML = icon(entry.kind === 'money' ? 'coins' : entry.kind === 'event' ? 'sparkles' : 'chevron-right');
    const label = document.createElement('span');
    label.className = 'journey-log__text';
    label.textContent = entry.text;
    item.append(label);
    return item;
  }));
  log.scrollTop = 0;
  markers.forEach((marker, index) => {
    const here = game.players.flatMap((item, slot) => !item.eliminated && item.position === index ? [slot] : []);
    const property = game.properties[index];
    marker.classList.toggle('tile-marker--combo', hasCombo(game, index));
    marker.classList.toggle('tile-marker--owned', Boolean(property));
    marker.classList.toggle('tile-marker--occupied', here.length > 0);
    marker.setAttribute('aria-current', index === traveler.position && game.phase !== 'finished' ? 'step' : 'false');
    const label = 'Ô ' + (index + 1) + ': ' + tileName(board[index]) + (property ? ' · ' + playerName(game, property.owner) + ' sở hữu · ' + levelLabel(property.level) : '') + (hasCombo(game, index) ? ' · Combo ×' + comboMultiplier : '') + (here.length ? ' · Đang có mặt: ' + here.map(slot => playerName(game, slot)).join(', ') : '');
    marker.setAttribute('aria-label', label);
    marker.title = label;
    marker.style.setProperty('--owner-color', property ? playerColor(game, property.owner) : 'transparent');
    const ownership = marker.querySelector<HTMLElement>('.tile-marker__owner')!;
    ownership.hidden = !property;
    marker.classList.toggle('tile-marker--hotel', property?.level === hotelLevel);
    if (property) {
      ownership.textContent = property.level === 0 ? '⚑' : property.level === hotelLevel ? '★' : 'C' + property.level;
      ownership.style.color = playerColor(game, property.owner);
    }
    const pieces = marker.querySelector<HTMLElement>('.tile-marker__players')!;
    pieces.replaceChildren(...here.map(slot => {
      const piece = document.createElement('span');
      piece.className = 'tile-marker__pawn';
      piece.style.color = playerColor(game, slot);
      piece.textContent = pawnLabel(slot);
      return piece;
    }));
    pieces.hidden = !here.length;
  });
  drawIcons();
}

const modalOpen = () => document.querySelector('.game-dialog[open]') !== null;
function open(dialog: HTMLDialogElement) {
  if (modalOpen()) return;
  window.clearTimeout(timer);
  dialog.showModal();
}
function renderLandmarks() {
  const filter = landmarkFilter.value;
  text('landmark-progress', 'Tiến độ bộ sưu tập · ' + playerName(game, game.active));
  landmarkList.innerHTML = landmarkGroups.map(group => {
    const owned = group.tiles.filter(index => game.properties[index]?.owner === game.active).length;
    const rows = group.tiles.map(index => {
      const property = game.properties[index];
      if ((filter === 'mine' && property?.owner !== game.active) || (filter === 'available' && property)) return '';
      const tile = board[index];
      if (tile.kind !== 'landmark') return '';
      const summary = property ? playerName(game, property.owner) + ' · ' + levelLabel(property.level) : 'Chưa có chủ · ' + gold(tile.landmark.price);
      const cost = !previousGame && !isBotTurn(game) && canUpgrade(game, index) ? upgradePrice(game, index) : undefined;
      return '<li class="landmark-list__item"><button class="button landmark-list__tile" type="button" data-tile="' + index + '">' +
        '<span class="landmark-list__name">' + tile.landmark.name + '</span><span class="landmark-list__summary">' + summary + '</span>' +
        '<span class="landmark-list__fee">Phí ' + gold(visitFee(game, index)) + '</span>' +
        (cost === undefined || !property ? '' : '<span class="landmark-list__upgrade">' + levels[property.level + 1] + ' · ' + gold(cost) + '</span>') + '</button></li>';
    }).join('');
    return rows ? '<section class="landmark-list__group" style="--region:' + group.color + '"><h3 class="landmark-list__title">' + group.name +
      '<span class="landmark-list__count" aria-label="' + playerName(game, game.active) + ' sở hữu ' + owned + ' trên ' + group.tiles.length + '">' + owned + ' / ' + group.tiles.length + '</span></h3>' +
      '<ul class="landmark-list__items">' + rows + '</ul></section>' : '';
  }).join('') || '<p class="game-dialog__detail">' + (filter === 'mine' ? 'Người đang lượt chưa sở hữu địa danh nào.' : 'Tất cả địa danh đã có chủ.') + '</p>';
}

function showLandmarks(filter = 'all', focusTile?: number) {
  if (busy || modalOpen()) return;
  landmarkFilter.value = filter;
  renderLandmarks();
  open(landmarkDialog);
  if (focusTile !== undefined) landmarkList.querySelector<HTMLButtonElement>('[data-tile="' + focusTile + '"]')?.focus();
}

function showTile(index: number, fromLandmarks = false) {
  if (busy || modalOpen()) return;
  tileShown = index;
  backToLandmarks.hidden = !fromLandmarks;
  const tile = board[index];
  text('tile-title', tileName(tile));
  const detail = byId('tile-detail');
  if (tile.kind === 'landmark') {
    const data = tile.landmark;
    const property = game.properties[index];
    const side = Math.floor(index / sideLength);
    const set = data.coast ? 'Bộ 4 điểm biển · Sở hữu đủ bộ để thắng ngay' : routes[side].name + ' · ' + routeTiles[side].map(tile => tileName(board[tile])).join(', ');
    const protection = property?.level === hotelLevel ? ' · Được bảo vệ khỏi phá hủy và mua lại' : '';
    const nextCost = upgradePrice(game, index);
    detail.innerHTML = '<p class="game-dialog__detail">' + data.description + '</p><p class="game-dialog__detail game-dialog__detail--set">' + set + '</p>' +
      '<p class="game-dialog__detail">' + (property ? playerName(game, property.owner) + ' · ' + levelLabel(property.level) + protection : 'Chưa có chủ · Giá ' + gold(data.price)) + '</p>' +
      '<p class="game-dialog__detail">Phí ghé thăm: ' + gold(visitFee(game, index)) + (data.coast ? '' : hasCombo(game, index) ? ' · Combo ×' + comboMultiplier + ' đang bật' : ' · Phí ×' + comboMultiplier + ' khi sở hữu trọn dãy') + '</p>' +
      (data.coast ? '<p class="game-dialog__detail">Điểm biển chỉ cắm cờ sở hữu.</p>' : property && nextCost !== undefined ? '<p class="game-dialog__detail">' + levelLabel(property.level + 1) + ' · Nâng cấp ' + gold(nextCost) + ' · Phí ghé thăm ' + gold(visitFee(game, index, property.level + 1)) + '</p>' : '');
    if (!previousGame && !isBotTurn(game) && game.phase === 'buy' && player(game).position === index) {
      detail.innerHTML += button('Mua · ' + gold(data.price), 'buy', 'coins', true, !canBuy(game)) + button('Bỏ qua', 'pass', 'chevron-right');
    } else if (!isBotTurn(game) && game.phase === 'takeover' && player(game).position === index) {
      const price = takeoverPrice(game);
      if (price !== undefined) detail.innerHTML += takeoverButton(price) + button('Bỏ qua', 'pass', 'chevron-right');
    } else if (!previousGame && !isBotTurn(game) && canUpgrade(game, index)) {
      detail.innerHTML += button('Nâng cấp · ' + gold(upgradePrice(game, index)!), 'upgrade-' + index, 'star', true);
    }
  } else {
    const description = document.createElement('p');
    description.className = 'game-dialog__detail';
    description.textContent = tile.description;
    detail.replaceChildren(description);
  }
  drawIcons();
  open(details);
}
function showResult() {
  if (game.phase !== 'finished' || modalOpen()) return;
  const champion = winner(game);
  const victory = collectionVictory(game);
  text('result-title', champion === null ? 'Ván hòa' : playerName(game, champion) + ' chiến thắng');
  byId('result-detail').innerHTML = (victory ? '<p class="game-dialog__detail game-dialog__detail--set">' + tourGoals[victory.goal] + '.</p>' : '') + '<ol class="game-dialog__summary">' + standings(game).map(({ index, rank, total, assets }) => {
    const item = game.players[index];
    return '<li class="game-dialog__result"><strong class="game-dialog__player">' + (rank === null ? '' : 'Hạng ' + rank + ' · ') + playerName(game, index) + '</strong><span class="game-dialog__score">' + (rank === null ? 'Đã bị loại' : number.format(total) + ' điểm') + '</span>' +
      '<span class="game-dialog__detail">' + gold(item.gold) + ' · Tài sản ' + number.format(assets) + ' · Danh tiếng ' + item.fame + (item.debt ? ' · Nợ ' + number.format(item.debt) : '') + '</span>' +
      '<span class="game-dialog__detail">Đã ghé ' + item.visited.length + ' địa danh</span></li>';
  }).join('') + '</ol>';
  open(result);
}
function scheduleBot() {
  window.clearTimeout(timer);
  if (!playing || busy || modalOpen() || !isBotTurn(game)) return;
  timer = window.setTimeout(() => void command(botAction(game), true), settings.reduced ? 180 : 510);
}

const diceSoundCues: Record<string, number[]> = {
  ivory: [260, 340],
  lacquer: [293, 440, 587],
  jade: [392, 523, 659],
  circuit: [520, 780, 1040],
  nova: [440, 659, 880, 1109],
  frost: [659, 880, 1175],
  sun: [330, 494, 659, 988],
  void: [185, 277, 370, 220],
  arcade: [523, 659, 523, 784],
  chakra: [392, 587, 784],
  compass_sea: [330, 440, 587, 659],
  dragon_orb: [293, 440, 587, 880, 1175],
  shenron_gold: [262, 392, 523, 784, 1047, 1319],
  sakura_bloom: [523, 659, 784, 988],
  storm_volt: [370, 554, 740, 1109],
  phoenix_ember: [293, 440, 659, 880, 1175],
  galaxy_crown: [262, 330, 392, 523, 659, 1047],
  cursed_energy: [220, 330, 440, 659, 880],
  haori_lacquer: [392, 523, 659, 784],
  chainsaw_blood: [247, 370, 494, 740],
  materia_crystal: [330, 494, 659, 988],
};

async function command(action: Action, fromBot = false) {
  if (!playing || busy || modalOpen() || isBotTurn(game) !== fromBot) return;
  const previous = game;
  const activeDiceRank = previous.active === 0 ? (diceSkins.find(item => item.id === profile?.dice)?.rank ?? 0) : 0;
  const step = previousGame ? actPractice(game, action) : act(game, action, Math.random, activeDiceRank);
  if (!step) return;
  if (!previousGame) store(savedGameKey, step.game);
  if (step.path.length && three && !settings.flat && !settings.reduced && !lost) {
    busy = true;
    render();
    const skinId = previous.active === 0 ? (profile?.dice ?? 'ivory') : 'ivory';
    playSound(diceSoundCues[skinId] ?? diceSoundCues.ivory);
    await three.animate(step);
    busy = false;
  }
  game = step.game;
  three?.setGame(game);
  const type = action.type;
  if (type === 'roll') {
    const before = player(previous);
    const after = game.players[previous.active];
    const delta = after.gold - before.gold;
    const debt = after.debt - before.debt;
    const fame = after.fame - before.fame;
    const signed = (value: number) => (value > 0 ? '+' : '−') + number.format(Math.abs(value));
    const summary = [delta && signed(delta) + ' vàng', debt && signed(debt) + ' nợ', fame && signed(fame) + ' danh tiếng', after.eliminated && 'Đã bị loại'].filter(Boolean);
    rollOutcome = playerName(previous, previous.active) + ' tung ' + step.dice + ' → ' + tileName(board[after.position]) + (summary.length ? ' · ' + summary.join(' · ') : '');

    const landingOwner = previous.properties[after.position]?.owner;
    const isOpponentRent = landingOwner !== undefined && landingOwner !== previous.active && !previous.players[landingOwner].eliminated;
    if (after.eliminated && !before.eliminated) {
      three?.characterFX(previous.active, 'defeat');
      if (isOpponentRent) {
        three?.characterFX(landingOwner, 'bankrupt_deal');
        playSound([440, 587, 784, 988]);
      } else {
        playSound([330, 277, 220, 165]);
      }
    } else if (debt > 0) {
      three?.characterFX(previous.active, 'bankrupt');
      if (isOpponentRent) {
        three?.characterFX(landingOwner, 'bankrupt_deal');
        playSound([440, 587, 784, 988]);
      } else {
        playSound([293, 247, 196]);
      }
    }
  } else if (type === 'end' && !fromBot) rollOutcome = '';
  if (type === 'buy' || type === 'takeover' || type === 'upgrade' || step.path.length && (game.lastCard !== null || game.players[previous.active].gold > previous.players[previous.active].gold)) {
    three?.burst(type === 'upgrade' ? action.tile : game.players[previous.active].position);
    playSound([523, 659, 784]);
  } else if (step.path.length) playSound([392, 494]);
  render();
  if (type === 'roll' && game.dice) {
    const diceBadge = byId('dice-score');
    diceBadge.classList.remove('turn-panel__dice--pop');
    void diceBadge.offsetWidth;
    diceBadge.classList.add('turn-panel__dice--pop');
  }
  if (type === 'roll' || type === 'buy' || type === 'takeover' || type === 'pass' || type === 'upgrade' || previousGame && !practiceAction(game)) {
    if (!isBotTurn(game) && !modalOpen()) actionArea.querySelector<HTMLButtonElement>('.button:not(:disabled)')?.focus({ preventScroll: true });
  }
  if (game.phase === 'finished') {
    const champion = winner(game);
    if (!previousGame && profile) {
      window.dispatchEvent(new CustomEvent('heritage:match', { detail: { won: champion === 0 } }));
    }
    if (champion !== null) {
      three?.characterFX(champion, 'win');
      playSound([523, 659, 784, 1047]);
      game.players.forEach((traveler, index) => {
        if (index !== champion && !traveler.eliminated) three?.characterFX(index, 'defeat');
      });
    }
    restoredResult = true;
    if (playing) {
      if (settings.reduced || settings.flat || !three) showResult();
      else window.setTimeout(() => { if (playing && game.phase === 'finished') showResult(); }, 900);
    }
    if (result.open) restoredResult = false;
  }
  scheduleBot();
}

function restart(mode: Mode, opponent: Opponent, role: 0 | 1, count: PlayerCount = 2, tourRules = false) {
  if (busy) return;
  restoredResult = false;
  rollOutcome = '';
  three?.clearCharacterFX();
  game = newGame(mode, opponent, role, count, tourRules);
  if (!previousGame) store(savedGameKey, game);
  three?.camera('reset');
  three?.setGame(game);
  render();
  actionArea.querySelector<HTMLButtonElement>('.button')?.focus({ preventScroll: true });
  scheduleBot();
}

function updateScene() {
  const fallback = settings.flat || sceneError || lost;
  view.classList.toggle('board-view--flat', fallback);
  canvas.hidden = fallback;
  byId('markers').hidden = !fallback && !three;
  byId('camera-controls').hidden = !three || fallback;
  sceneStatus.hidden = fallback ? settings.flat && !lost : !sceneLoading;
  if (lost || sceneError) text('scene-status', 'Đang dùng bàn 2D do 3D không khả dụng.');
  else text('scene-status', 'Đang dựng bàn cờ…');
  if (fallback) markers.forEach(marker => { marker.style.removeProperty('left'); marker.style.removeProperty('top'); marker.style.removeProperty('visibility'); });
  three?.setVisible(playing && !fallback);
}
async function loadScene() {
  if (three || sceneLoading || settings.flat) { updateScene(); return; }
  sceneLoading = true;
  sceneError = false;
  updateScene();
  try {
    const scene = await import('./scene.ts');
    three = scene.createScene(canvas, markers, showTile);
    three.setEquipment(profile);
    three.setGame(game);
    three.setQuality(settings.quality);
    three.setReduced(settings.reduced);
  } catch {
    sceneError = true;
    flat.checked = true;
  } finally {
    sceneLoading = false;
    updateScene();
  }
}

newGameButton.addEventListener('click', () => {
  if (busy) return;
  opponentOptions.value = game.opponent === 'bot' ? 'bot' : String(game.players.length);
  byId<HTMLSelectElement>('mode-options').value = game.mode;
  characterOptions.value = String(game.playerCharacter);
  byId<HTMLInputElement>('tour-options').checked = game.tourRules === true;
  byId('replace-save').hidden = game.phase === 'finished' || game.round === 1 && game.active === 0 && game.phase === 'roll';
  showSkill();
  open(setup);
});
byId('guide').addEventListener('click', () => open(guideDialog));
byId('landmarks').addEventListener('click', () => showLandmarks());
byId('goals-btn').addEventListener('click', () => open(byId<HTMLDialogElement>('goals-dialog')));
byId('log-btn').addEventListener('click', () => open(byId<HTMLDialogElement>('log-dialog')));
landmarkFilter.addEventListener('change', renderLandmarks);
landmarkList.addEventListener('click', event => {
  const target = (event.target as Element).closest<HTMLButtonElement>('.landmark-list__tile');
  if (!target) return;
  landmarkDialog.close();
  showTile(Number(target.dataset.tile), true);
});
backToLandmarks.addEventListener('click', () => {
  details.close();
  showLandmarks(landmarkFilter.value, tileShown);
});
startPractice.addEventListener('click', () => {
  if (busy || previousGame) return;
  guideDialog.close();
  previousGame = game;
  restart('quick', 'bot', 0);
});
byId('settings').addEventListener('click', () => open(settingsDialog));
byId('replay').addEventListener('click', () => { result.close(); restart(game.mode, game.opponent, game.playerCharacter, game.players.length as PlayerCount, game.tourRules); });
setupForm.addEventListener('submit', event => {
  event.preventDefault();
  const form = new FormData(setupForm);
  const mode = form.get('mode');
  const choice = form.get('opponent');
  const count = playerCounts.find(size => String(size) === choice);
  if (typeof mode !== 'string' || !Object.hasOwn(modes, mode) || (choice !== 'bot' && count === undefined)) return;
  activateSound();
  setup.close();
  restart(mode as Mode, choice === 'bot' ? 'bot' : 'local', form.get('character') === '1' ? 1 : 0, count, form.has('tour'));
});
document.querySelectorAll<HTMLDialogElement>('.game-dialog').forEach(dialog => {
  dialog.querySelector('.button[data-close]')?.addEventListener('click', () => dialog.close());
  dialog.addEventListener('close', () => {
    if (restoredResult && game.phase === 'finished') {
      showResult();
      if (result.open) restoredResult = false;
    }
    scheduleBot();
  });
});
function handleAction(event: Event) {
  const target = (event.target as Element).closest<HTMLButtonElement>('.button[data-action]');
  if (!target || target.disabled || busy) return;
  const name = target.dataset.action!;
  if (name === 'upgrade-list') { showLandmarks('mine'); return; }
  activateSound();
  if (name === 'exit-practice' && previousGame) {
    game = previousGame;
    previousGame = null;
    rollOutcome = '';
    three?.setGame(game);
    render();
    byId('guide').focus({ preventScroll: true });
    scheduleBot();
    return;
  }
  if (name === 'result') { showResult(); return; }
  const action: Action = name.startsWith('upgrade-') ? { type: 'upgrade', tile: Number(name.slice(8)) } : { type: name as 'roll' | 'buy' | 'takeover' | 'pass' | 'end' };
  if (details.open) {
    if (action.type === 'upgrade' && action.tile !== tileShown) return;
    details.close();
  }
  void command(action);
}
actionArea.addEventListener('click', handleAction);
byId('tile-detail').addEventListener('click', handleAction);
byId('camera-controls').addEventListener('click', event => {
  const target = (event.target as Element).closest<HTMLButtonElement>('.camera-controls__button');
  if (target) three?.camera(target.dataset.camera!);
});
volume.value = String(settings.volume);
quality.value = settings.quality;
motion.checked = settings.reduced;
flat.checked = settings.flat;
settingsDialog.addEventListener('input', event => {
  const target = event.target;
  if (target === volume) {
    settings.volume = Number(volume.value);
    activateSound();
    playSound([440]);
  } else if (target === quality) {
    settings.quality = qualityLevels.find(level => level === quality.value) ?? 'medium';
    three?.setQuality(settings.quality);
  } else if (target === motion) {
    settings.reduced = motion.checked;
    three?.setReduced(settings.reduced);
  } else if (target === flat) {
    settings.flat = flat.checked;
    if (settings.flat) updateScene();
    else void loadScene();
  }
  store(settingsKey, settings);
});
canvas.addEventListener('webglcontextlost', event => {
  event.preventDefault();
  lost = true;
  three?.setLost(true);
  updateScene();
});
canvas.addEventListener('webglcontextrestored', () => {
  lost = false;
  three?.setLost(false);
  updateScene();
});
document.addEventListener('visibilitychange', () => { if (document.hidden) three?.finish(); });
window.addEventListener('pagehide', event => { if (!event.persisted) three?.dispose(); });

render();
mountPortal(page => {
  playing = page;
  byId('game-layout').hidden = byId('site-header').hidden = !playing;
  if (playing) {
    void loadScene();
    if (restoredResult) { showResult(); restoredResult = false; }
  } else {
    three?.setVisible(false);
    document.querySelector<HTMLDialogElement>('.game-dialog[open]')?.close();
  }
  scheduleBot();
}, account => {
  profile = account;
  three?.setEquipment(profile);
  render();
});
