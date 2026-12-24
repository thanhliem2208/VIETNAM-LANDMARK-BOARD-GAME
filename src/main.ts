import '@fontsource-variable/inter';
import '@fontsource/playfair-display/vietnamese-700.css';
import '@fontsource/playfair-display/latin-700.css';
import './style.css';
import './media.css';
import { createIcons, BookOpen, Bot, Check, ChevronRight, Coins, Compass, Copy, Dice5, Flag, Map, Minus, Mountain, Play, Plus, RotateCcw, Scan, ScrollText, Settings, Sparkles, Star, UserRound, Users, X } from 'lucide';
import { board, boardPosition, budgets, budgetTiers, cards, characters, coast, coastTiles, comboMultiplier, durationTiers, hotelLevel, landmarkGroups, levels, matchDurations, modes, number, propertyGroupOf, sideLength, tileName, wonderLevel } from './data.ts';
import type { BudgetTier, MatchDuration } from './data.ts';
import { act, actPractice, bailPrice, botAction, botDifficulties, buyPrice, canBuy, canFlyTo, canHostFestival, canUpgrade, character, coastCount, collectionProgress, collectionVictory, festivalBonus, finishByTimeout, goBonus, hasCombo, isBotTurn, landingFee, maxBuyLevel, newGame, player, playerColor, playerCounts, playerName, practiceAction, restoreGame, scaledMoney, standings, takeoverPrice, tilePrice, tourGoals, upgradePrice, visitFee, winner } from './game.ts';
import type { Action, BotDifficulty, Game, Mode, Opponent, PlayerCount, Transition } from './game.ts';
import type { createScene, Quality } from './scene.ts';
import { avatars, diceSkins, wagerTiers } from './equipment.ts';
import type { Profile, WagerTier } from './equipment.ts';
import { mountPortal } from './portal.ts';
import { mountRooms } from './rooms.ts';

const icons = { BookOpen, Bot, Check, ChevronRight, Coins, Compass, Copy, Dice5, Flag, Map, Minus, Mountain, Play, Plus, RotateCcw, Scan, ScrollText, Settings, Sparkles, Star, UserRound, Users, X };
const byId = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T;
const icon = (name: string) => '<i class="icon" data-lucide="' + name + '" aria-hidden="true"></i>';
const drawIcons = () => createIcons({ icons });
const text = (id: string, value: string) => { if (byId(id).textContent !== value) byId(id).textContent = value; };
const savedGameKey = 'vietnam-landmark-game:v1';
const matchKey = 'vietnam-landmark-match:v1';
const phpHost = import.meta.env.MODE === 'byethost';
const settingsKey = 'vietnam-landmark-settings:v1';
const view = byId('board-view');
const canvas = byId<HTMLCanvasElement>('board-canvas');
const sceneStatus = byId('scene-status');
const setup = byId<HTMLDialogElement>('setup-dialog');
const result = byId<HTMLDialogElement>('result-dialog');
const details = byId<HTMLDialogElement>('tile-dialog');
const buildDialog = byId<HTMLDialogElement>('build-dialog');
const buildGrid = byId('build-grid');
const buildConfirm = byId<HTMLButtonElement>('build-confirm');
const buildTotal = byId('build-total');
const buildPass = byId<HTMLButtonElement>('build-pass');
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
let offlineGame: Game | undefined;
let game: Game;
let previousGame: Game | null = null;
let three: ReturnType<typeof createScene> | undefined;
let sceneError = false;
let sceneLoading = false;
let lost = false;
let busy = false;
let timer: number | undefined;
let audio: AudioContext | undefined;
let tileShown = 0;
let restoredResult = false;
let rollOutcome = '';
let playing = false;
let currentWager: WagerTier = 0;
let matchTicket = '';
let pendingMatch: { amount: WagerTier; ticket: string; account: string } | null = null;
let startingMatch = false;
let settlingMatch = false;
let profile: Profile | null = null;
const accountKey = (key: string) => key + ':' + profile?.name;
function restoreAccountGame() {
  offlineGame = undefined;
  currentWager = 0;
  matchTicket = '';
  pendingMatch = null;
  rollOutcome = '';
  autoOpenedKey = '';
  rooms.setAccount(profile?.name);
  if (!profile) return;
  for (const key of [savedGameKey, matchKey]) {
    const legacy = read(key);
    if (!legacy || read(accountKey(key))) continue;
    try {
      localStorage.setItem(accountKey(key), legacy);
      localStorage.removeItem(key);
    } catch {}
  }
  offlineGame = restoreGame(read(accountKey(savedGameKey)));
  if (!phpHost) return;
  try {
    const saved = JSON.parse(read(accountKey(matchKey)));
    if (offlineGame && saved?.endsAt === offlineGame.endsAt && typeof saved?.ticket === 'string' && wagerTiers.includes(saved.amount)) {
      matchTicket = saved.ticket;
      currentWager = saved.amount;
    }
  } catch {}
}
let clockOffset = 0;
const canControl = (): boolean => rooms.hasSession ? Boolean(rooms.current?.game && rooms.current.seat === game.active && rooms.connected) : !isBotTurn(game);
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

const tileColors = { start: '#f2c779', jail: '#9fb0bd', festival: '#f1c16d', airport: '#72c2eb', chance: '#f4b566', chest: '#8cc7f0', fee: '#eea38d' };

let markers: HTMLButtonElement[] = [];
let coastButtons: HTMLButtonElement[] = [];
function createMarker(tile: typeof board[number], index: number) {
  const marker = document.createElement('button');
  marker.type = 'button';
  const coastal = tile.kind === 'landmark' && tile.landmark.coast;
  const groupInfo = propertyGroupOf(index);
  marker.className = 'tile-marker' + (tile.kind === 'landmark' ? ' tile-marker--landmark' : '') + (coastal ? ' tile-marker--coast' : '');
  const [column, row] = boardPosition(index);
  if (row === 0 || row === sideLength) marker.classList.add('tile-marker--horizontal');
  marker.style.setProperty('--tile-position', (row + 1) + ' / ' + (column + 1));
  marker.style.setProperty('--tile-color', tile.kind === 'landmark' ? (groupInfo?.color ?? coast.color) : tileColors[tile.kind]);
  marker.innerHTML = '<span class="tile-marker__number">' + String(index + 1).padStart(2, '0') + '</span><span class="tile-marker__label">' + tileName(tile) + '</span><span class="tile-marker__owner" aria-hidden="true" hidden></span><span class="tile-marker__players" aria-hidden="true" hidden></span>';
  marker.addEventListener('click', () => showTile(index));
  byId('markers').append(marker);
  return marker;
}
function createCoastButton(index: number) {
  const button = document.createElement('button');
  button.className = 'mission__coast-tile';
  button.type = 'button';
  button.addEventListener('click', () => showTile(index));
  byId('coast-tiles').append(button);
  return button;
}
byId('mode-options').innerHTML = Object.entries(modes).map(([mode, config]) => '<option class="game-dialog__option" value="' + mode + '">' + config.name + '</option>').join('');
byId('budget-options').innerHTML = budgetTiers.map(tier => '<option class="game-dialog__option" value="' + tier + '">' + budgets[tier].name + ' (' + number.format(budgets[tier].start) + 'đ)</option>').join('');
byId('duration-options').innerHTML = durationTiers.map(tier => '<option class="game-dialog__option" value="' + tier + '">' + matchDurations[tier] + '</option>').join('');
byId('wager-options').innerHTML = wagerTiers.map(tier => '<option class="game-dialog__option" value="' + tier + '">' + (tier === 0 ? 'Chơi thường · Thắng +40 xu' : 'Cược ' + tier + ' xu · Thắng +' + (tier * 2) + ' xu') + '</option>').join('');
byId('difficulty-options').innerHTML = Object.entries(botDifficulties).map(([key, label]) => '<option class="game-dialog__option" value="' + key + '">' + label + '</option>').join('');
const syncDifficultyVisibility = () => {
  byId('difficulty-field').hidden = byId<HTMLSelectElement>('opponent-options').value !== 'bot';
};
byId('opponent-options').addEventListener('change', syncDifficultyVisibility);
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
const gold = (amount: number) => number.format(amount) + 'đ';
const pawnLabel = (index: number) => index === 1 && game.opponent === 'bot' ? 'M' : 'P' + (index + 1);
const levelLabel = (level: number) => 'Cấp ' + level + ' · ' + levels[level];
const button = (label: string, action: string, glyph: string, primary = false, disabled = false) =>
  '<button class="button' + (primary ? ' button--primary' : '') + '" type="button" data-action="' + action + '"' + (disabled ? ' disabled' : '') + '>' + icon(glyph) + '<span class="button__label">' + label + '</span></button>';
const takeoverButton = (price: number) => button('Mua lại · ' + gold(price), 'takeover', 'coins', true, player(game).gold < price);

const billStackMeta = [
  { value: 500_000, label: '500K', cls: '500k' },
  { value: 200_000, label: '200K', cls: '200k' },
  { value: 100_000, label: '100K', cls: '100k' },
  { value: 50_000, label: '50K', cls: '50k' },
  { value: 20_000, label: '20K', cls: '20k' },
  { value: 10_000, label: '10K', cls: '10k' },
] as const;

function distributeCash(total: number) {
  let remain = Math.max(0, Math.floor(total / 10_000) * 10_000);
  const counts: Record<number, number> = {};
  const shares = [
    { value: 500_000, ratio: 0.5 },
    { value: 200_000, ratio: 0.22 },
    { value: 100_000, ratio: 0.14 },
    { value: 50_000, ratio: 0.08 },
    { value: 20_000, ratio: 0.04 },
    { value: 10_000, ratio: 0.02 },
  ];
  const initial = remain;
  for (const s of shares) {
    if (s.value === 10_000) break;
    const give = Math.floor((initial * s.ratio) / s.value);
    const actual = Math.min(give, Math.floor(remain / s.value));
    if (actual > 0) {
      counts[s.value] = actual;
      remain -= actual * s.value;
    }
  }
  for (const denom of billStackMeta) {
    const extra = Math.floor(remain / denom.value);
    if (extra > 0) {
      counts[denom.value] = (counts[denom.value] ?? 0) + extra;
      remain -= extra * denom.value;
    }
  }
  return billStackMeta
    .map(denom => ({ label: denom.label, cls: denom.cls, count: counts[denom.value] ?? 0 }))
    .filter(stack => stack.count > 0);
}

let lastWalletTotal = -1;
function renderWallet() {
  const walletEl = byId('player-wallet');
  const ownerIndex = rooms.current?.game ? rooms.current.seat : game.opponent === 'bot' ? 0 : game.active;
  const owner = game.players[ownerIndex];
  if (!owner) {
    walletEl.hidden = true;
    return;
  }
  walletEl.hidden = false;
  const stacks = distributeCash(owner.gold);
  const ownerLabel = rooms.current?.game || game.opponent === 'bot' ? 'Tiền của bạn' : playerName(game, ownerIndex);
  const cardsHtml = stacks.length
    ? stacks.map((stack, idx) => {
      const layers = Math.min(10, Math.max(1, stack.count));
      const sheets = Array.from({ length: layers }, (_, li) => {
        const isTop = li === layers - 1;
        return '<span class="wallet-3d__sheet' + (isTop ? ' wallet-3d__sheet--top' : '') + '" style="--layer:' + li + '">'
          + (isTop ? '<span class="wallet-3d__bill-label">' + stack.label + '</span>' : '')
          + '</span>';
      }).join('');
      return '<div class="wallet-3d__pile wallet-3d__bill--' + stack.cls + '" style="--i:' + idx + ';--layers:' + layers + '">'
        + '<div class="wallet-3d__stack">' + sheets + '</div>'
        + '<span class="wallet-3d__bill-count">×' + stack.count + '</span>'
        + '</div>';
    }).join('')
    : '<span class="wallet-3d__empty">Hết tiền mặt</span>';
  const nextHtml = '<div class="wallet-3d__head">'
    + '<span class="wallet-3d__title">' + ownerLabel + '</span>'
    + '<strong class="wallet-3d__total">' + gold(owner.gold) + '</strong>'
    + '</div>'
    + '<div class="wallet-3d__fan">' + cardsHtml + '</div>';
  if (walletEl.dataset.markup !== nextHtml) {
    walletEl.dataset.markup = nextHtml;
    walletEl.innerHTML = nextHtml;
    if (lastWalletTotal !== -1 && lastWalletTotal !== owner.gold) {
      walletEl.classList.remove('wallet-3d--pulse');
      void walletEl.offsetWidth;
      walletEl.classList.add('wallet-3d--pulse');
    }
    lastWalletTotal = owner.gold;
  }
}

function buildingSvg(level: number, accent: string) {
  if (level === 0) return '<svg class="build-card__svg" viewBox="0 0 80 64" aria-hidden="true"><ellipse cx="40" cy="52" rx="22" ry="7" fill="#2c4438"/><rect x="33" y="14" width="4" height="38" rx="2" fill="#d9c6a3"/><path d="M37 16 L60 24 L37 33 Z" fill="' + accent + '"/></svg>';
  if (level === 1) return '<svg class="build-card__svg" viewBox="0 0 80 64" aria-hidden="true"><rect x="18" y="34" width="44" height="20" rx="3" fill="#f3e6ca"/><polygon points="12,35 40,16 68,35" fill="' + accent + '"/><rect x="34" y="40" width="12" height="14" rx="2" fill="#5e3b24"/><rect x="23" y="40" width="8" height="7" rx="1" fill="#ffe28a"/><rect x="49" y="40" width="8" height="7" rx="1" fill="#ffe28a"/></svg>';
  if (level === 2) return '<svg class="build-card__svg" viewBox="0 0 80 64" aria-hidden="true"><rect x="16" y="22" width="48" height="32" rx="3" fill="#f4e9d2"/><polygon points="10,24 40,8 70,24" fill="' + accent + '"/><rect x="16" y="36" width="48" height="3" fill="' + accent + '"/><rect x="23" y="27" width="9" height="7" fill="#ffe082"/><rect x="48" y="27" width="9" height="7" fill="#ffe082"/><rect x="23" y="41" width="9" height="7" fill="#ffe082"/><rect x="48" y="41" width="9" height="7" fill="#ffe082"/><rect x="36" y="42" width="8" height="12" fill="#5c3921"/></svg>';
  if (level === 3) return '<svg class="build-card__svg" viewBox="0 0 80 64" aria-hidden="true"><rect x="8" y="46" width="64" height="10" rx="4" fill="#3bbcd1"/><rect x="12" y="24" width="24" height="24" rx="3" fill="#f7ebd4"/><polygon points="8,26 24,12 40,26" fill="' + accent + '"/><rect x="44" y="24" width="24" height="24" rx="3" fill="#f7ebd4"/><polygon points="40,26 56,12 72,26" fill="' + accent + '"/><rect x="20" y="31" width="8" height="7" fill="#ffe082"/><rect x="52" y="31" width="8" height="7" fill="#ffe082"/></svg>';
  if (level === 4) return '<svg class="build-card__svg" viewBox="0 0 80 64" aria-hidden="true"><rect x="18" y="10" width="44" height="44" rx="3" fill="#f5ecd8"/><rect x="14" y="8" width="52" height="6" rx="2" fill="' + accent + '"/><rect x="14" y="22" width="52" height="3" fill="' + accent + '"/><rect x="14" y="36" width="52" height="3" fill="' + accent + '"/><rect x="24" y="16" width="8" height="5" fill="#ffd966"/><rect x="36" y="16" width="8" height="5" fill="#ffd966"/><rect x="48" y="16" width="8" height="5" fill="#ffd966"/><rect x="24" y="28" width="8" height="5" fill="#ffd966"/><rect x="36" y="28" width="8" height="5" fill="#ffd966"/><rect x="48" y="28" width="8" height="5" fill="#ffd966"/><rect x="34" y="43" width="12" height="11" fill="#5b3a22"/></svg>';
  return '<svg class="build-card__svg" viewBox="0 0 80 64" aria-hidden="true"><rect x="10" y="48" width="60" height="8" rx="3" fill="#b88928"/><rect x="16" y="34" width="48" height="16" rx="2" fill="#fff2cc"/><rect x="24" y="22" width="32" height="14" rx="2" fill="' + accent + '"/><polygon points="32,22 40,6 48,22" fill="#ffd966"/><circle cx="40" cy="8" r="4.5" fill="#fff4b8"/><ellipse cx="40" cy="14" rx="14" ry="4" fill="none" stroke="#ffcf54" stroke-width="2"/></svg>';
}

let autoOpenedKey = '';
let buildState: { index: number; isBuy: boolean; selectedLevel: number; maxAffordable: number; upgradeLevel: number } | null = null;

function syncBuildCards() {
  if (!buildState) return;
  const { index, isBuy, selectedLevel, upgradeLevel } = buildState;
  const cardsEls = buildGrid.querySelectorAll<HTMLElement>('[data-level]');
  cardsEls.forEach(card => {
    const lvl = Number(card.dataset.level);
    const input = card.querySelector<HTMLInputElement>('.build-card__check');
    const checked = isBuy ? (selectedLevel >= 0 && lvl <= selectedLevel) : (lvl === upgradeLevel && selectedLevel === upgradeLevel);
    card.classList.toggle('build-card--checked', checked);
    if (input) input.checked = checked;
  });
  if (isBuy) {
    if (selectedLevel >= 0) {
      const cost = buyPrice(game, index, selectedLevel);
      const label = selectedLevel === 0 ? 'Cắm cờ' : 'Cấp ' + selectedLevel;
      buildTotal.textContent = 'Tổng: ' + gold(cost);
      buildConfirm.textContent = 'Xác nhận mua (' + label + ')';
      buildConfirm.disabled = !canBuy(game, selectedLevel);
    } else {
      buildTotal.textContent = 'Chưa chọn cấp xây dựng';
      buildConfirm.textContent = 'Xác nhận mua';
      buildConfirm.disabled = true;
    }
  } else {
    const cost = upgradePrice(game, index) ?? 0;
    if (selectedLevel === upgradeLevel) {
      buildTotal.textContent = 'Nâng cấp: ' + gold(cost);
      buildConfirm.textContent = 'Xác nhận nâng cấp';
      buildConfirm.disabled = player(game).gold < cost;
    } else {
      buildTotal.textContent = 'Chưa chọn nâng cấp';
      buildConfirm.textContent = 'Xác nhận nâng cấp';
      buildConfirm.disabled = true;
    }
  }
}

function openBuildPopup(index: number) {
  if (!canControl()) return;
  if (busy || modalOpen()) return;
  const tile = board[index];
  if (tile?.kind !== 'landmark') return;
  const isBuy = game.phase === 'buy' && player(game).position === index;
  const property = game.properties[index];
  const isUpgrade = canUpgrade(game, index);
  if (!isBuy && !isUpgrade) return;
  const noBuildings = Boolean(tile.landmark.coast || tile.landmark.category === 'station' || tile.landmark.category === 'utility');
  const accent = propertyGroupOf(index)?.color ?? coast.color;
  const hasSetCombo = hasCombo(game, index);
  const hasFest = game.festivalTile === index;
  const multNote = hasFest ? 'Hệ số tổng ×' + festivalBonus(game, index) : hasSetCombo ? 'Combo đủ nhóm ×' + comboMultiplier : '';
  text('build-title', tile.landmark.name);
  text('build-sub', (isBuy
    ? (noBuildings ? 'Điểm đặc biệt · Chỉ mua đất cắm cờ' : 'Tự động tích các cấp đủ tiền · Bạn có thể bỏ tích nếu muốn')
    : 'Hiện tại: Cấp ' + (property?.level ?? 0) + ' · ' + levels[property?.level ?? 0] + ' — Chọn nâng cấp')
    + (multNote ? ' · ' + multNote : ''));
  buildPass.textContent = isBuy ? 'Bỏ qua' : 'Đóng';
  const maxLvl = maxBuyLevel(game, index);
  let maxAffordable = -1;
  if (isBuy) {
    for (let lvl = 0; lvl <= maxLvl; lvl++) {
      if (canBuy(game, lvl)) maxAffordable = lvl;
    }
  }
  const upgradeLevel = property ? property.level + 1 : -1;
  const upgradeAffordable = isUpgrade && player(game).gold >= (upgradePrice(game, index) ?? Infinity);
  buildState = {
    index,
    isBuy,
    selectedLevel: isBuy ? maxAffordable : (upgradeAffordable ? upgradeLevel : -1),
    maxAffordable,
    upgradeLevel,
  };
  const totalCards = noBuildings ? [0] : [0, 1, 2, 3, 4, 5];
  buildGrid.innerHTML = totalCards.map(lvl => {
    const toll = visitFee(game, index, lvl);
    let cost = 0;
    let locked = false;
    let lockReason = '';
    let selectable = false;
    let isCurrent = false;
    if (isBuy) {
      if (lvl <= maxLvl) {
        cost = buyPrice(game, index, lvl);
        if (canBuy(game, lvl)) selectable = true;
        else { locked = true; lockReason = 'Thiếu tiền'; }
      } else {
        locked = true;
        lockReason = lvl === hotelLevel ? 'Vòng 2+' : 'Cần Khách sạn';
      }
    } else if (property) {
      isCurrent = lvl === property.level;
      if (lvl === upgradeLevel) {
        cost = upgradePrice(game, index) ?? 0;
        if (upgradeAffordable) selectable = true;
        else { locked = true; lockReason = 'Thiếu tiền'; }
      } else {
        locked = true;
        lockReason = isCurrent ? 'Hiện tại' : lvl < property.level ? 'Đã qua' : lvl === wonderLevel ? 'Cần Khách sạn' : 'Nâng từng cấp';
      }
    }
    const cls = 'build-card'
      + (lvl === wonderLevel ? ' build-card--wonder' : '')
      + (isCurrent ? ' build-card--current' : '')
      + (locked ? ' build-card--locked' : '');
    const checkHtml = selectable
      ? '<input class="build-card__check" type="checkbox" aria-label="Chọn ' + (lvl === 0 ? 'Cắm cờ' : levels[lvl]) + '">'
      : '';
    return '<label class="' + cls + '"' + (selectable ? ' data-level="' + lvl + '"' : '') + '>'
      + checkHtml
      + buildingSvg(lvl, accent)
      + '<strong class="build-card__name">' + (lvl === 0 ? 'Cắm cờ' : lvl === wonderLevel ? 'Kỳ quan' : 'Cấp ' + lvl + ' · ' + levels[lvl]) + '</strong>'
      + '<span class="build-card__toll">Phí: ' + gold(toll) + '</span>'
      + (lockReason
        ? '<span class="build-card__badge">' + lockReason + '</span>'
        : '<span class="build-card__price">' + gold(cost) + '</span>')
      + '</label>';
  }).join('');
  syncBuildCards();
  buildDialog.showModal();
}

function roomPlayerName(index: number) {
  const room = rooms.current;
  const display = room ? room.names[index] : index === 0 ? profile?.displayName : null;
  return display || playerName(game, index);
}

function render() {
  if (!playing) return;
  const traveler = player(game);
  const target = board[traveler.position];
  const bot = isBotTurn(game);
  const active = roomPlayerName(game.active);
  const practice = previousGame !== null;
  const next = practice ? practiceAction(game) : null;
  const takeover = game.phase === 'takeover' ? takeoverPrice(game) : undefined;
  const room = rooms.current;
  startPractice.disabled = practice || busy || rooms.hasSession;
  newGameButton.disabled = practice || busy || rooms.hasSession;
  byId<HTMLButtonElement>('room-open').disabled = practice || busy;
  text('round', practice ? 'Chơi thử' : 'Vòng ' + game.round + '/' + Math.max(game.round, modes[game.mode].rounds));
  const botLabel = game.opponent === 'bot' ? 'Máy ' + botDifficulties[game.botDifficulty ?? 'normal'] + ' · ' : '';
  text('mode-label', practice ? 'Thực hành' : (room ? 'Phòng ' + room.code + ' · ' : botLabel + (currentWager > 0 ? 'Cược ' + currentWager + ' xu · ' : '')) + (game.tourRules ? 'Tour · ' : '') + modes[game.mode].name);
  text('board-location', 'Ô ' + (traveler.position + 1) + ' · ' + tileName(target));
  text('board-turn', game.phase === 'finished' ? 'Ván đã kết thúc' : 'Lượt của ' + active);
  byId('players').innerHTML = game.players.map((item, index) => {
    const role: 0 | 1 = index < 2 && character(game, index) === 1 ? 1 : 0;
    const look = index === 0 && !room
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
      '<strong class="player-corner__name"></strong>' +
      '<div class="player-corner__wealth">' +
      '<span class="player-corner__stat player-corner__stat--total" title="Tiền">' + icon('coins') + '<span class="player-corner__num">' + number.format(Math.max(0, item.gold)) + '</span></span>' +
      '</div></div></article>';
  }).join('');
  byId('players').querySelectorAll('.player-corner__name').forEach((label, index) => {
    const item = game.players[index];
    label.textContent = roomPlayerName(index) + (room?.seat === index ? ' (Bạn)' : '') + (item.withdrawn ? ' · Rút lui' : item.eliminated ? ' · Loại' : room?.game && !room.seats.includes(index) ? ' · Đã rời' : '');
  });

  const diceScore = byId('dice-score');
  diceScore.hidden = !game.dice || busy;
  if (game.dice) {
    diceScore.innerHTML = renderDiceBadge(game.dice);
    diceScore.setAttribute('aria-label', 'Xúc xắc: ' + game.dice);
  }
  const skin = !room && game.active === 0 ? diceSkins.find(item => item.id === profile?.dice) : undefined;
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
  } else if (room && !canControl()) {
    hint = rooms.connected ? 'Đang chờ ' + active + ' hoàn thành lượt.' : 'Mất kết nối. Đang kết nối lại…';
  } else if (game.phase === 'roll' && traveler.jailed) {
    status = 'Đang bị tạm giữ';
    hint = 'Trả phí để tung ngay hoặc nghỉ một lượt.';
    controls = button('Trả ' + gold(bailPrice(game)) + ' và tung', 'roll', 'dice-5', true, traveler.gold < bailPrice(game)) + button('Nghỉ một lượt', 'wait-jail', 'chevron-right');
  } else if (game.phase === 'roll') {
    hint = practice ? 'Tung xúc xắc để đến Cố đô Huế.' : tileName(target);
    controls = button('Tung xúc xắc', 'roll', 'dice-5', true);
  } else if (game.phase === 'buy' && target.kind === 'landmark') {
    status = target.landmark.name;
    const groupInfo = propertyGroupOf(traveler.position);
    const maxLvl = maxBuyLevel(game, traveler.position);
    const goal = target.landmark.coast ? 'Điểm biển ' + (coastCount(game, game.active) + 1) + ' / ' + coastTiles.length : (groupInfo?.name ?? '');
    hint = practice
      ? 'Chọn cấp nhà muốn mua.'
      : canBuy(game, 0)
        ? (maxLvl > 0 ? goal + ' · Tối đa cấp ' + maxLvl : goal + ' · Phí cơ bản ' + gold(target.landmark.tolls[0]))
        : 'Số tiền hiện tại không đủ để mua.';
    controls = button('Chọn xây dựng', 'open-build', 'star', true, !canBuy(game, 0));
    if (!practice) controls += button('Bỏ qua', 'pass', 'chevron-right');
  } else if (game.phase === 'festival') {
    status = 'Lễ hội · Chọn địa danh';
    hint = 'Tổ chức miễn phí. Game tự tính hệ số phí ghé thăm, tối đa ×6.';
    controls = button('Chọn địa danh', 'festival-list', 'sparkles', true) + button('Bỏ qua', 'pass', 'chevron-right');
  } else if (game.phase === 'airport') {
    status = 'Sân bay · Chọn nơi bay tới';
    hint = 'Bay miễn phí. Phí ghé thăm chỉ áp dụng nếu đáp vào ô đối thủ.';
    controls = button('Chọn điểm đến', 'airport-list', 'compass', true) + button('Bỏ qua', 'pass', 'chevron-right');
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
    } else if (!previousGame && canUpgrade(game, traveler.position)) {
      controls += button('Nâng cấp ' + tileName(target), 'open-build', 'star', true);
    }
  }
  const drawn = game.lastCard === null ? null : cards[game.lastCard];
  if (drawn && !busy && (!room || canControl())) hint = [drawn.name + ' · ' + drawn.description, hint].filter(Boolean).join(' ');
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
    text('tour-line', 'Cạnh gần nhất: cạnh ' + (progress.lines.indexOf(closest) + 1) + ' (' + closest.owned + '/' + closest.total + ')');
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
    marker.classList.toggle('tile-marker--festival', game.festivalTile === index);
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
  renderWallet();
  drawIcons();
  const promptKey = game.round + ':' + game.active + ':' + traveler.position + ':' + game.phase + ':' + (game.properties[traveler.position]?.level ?? -1);
  if (!busy && canControl() && !modalOpen() && (canBuy(game) || canUpgrade(game, traveler.position)) && autoOpenedKey !== promptKey) {
    autoOpenedKey = promptKey;
    openBuildPopup(traveler.position);
  }
}

const modalOpen = () => document.querySelector('.game-dialog[open]') !== null;
function open(dialog: HTMLDialogElement) {
  if (modalOpen()) return;
  window.clearTimeout(timer);
  dialog.showModal();
}
function renderLandmarks() {
  const filter = landmarkFilter.value;
  text('landmark-progress', canControl() && game.phase === 'airport' ? 'Chọn điểm đến'
    : canControl() && game.phase === 'festival' ? 'Chọn nơi tổ chức lễ hội' : 'Tiến độ bộ sưu tập · ' + playerName(game, game.active));
  landmarkList.innerHTML = landmarkGroups.map(group => {
    const owned = group.tiles.filter(index => game.properties[index]?.owner === game.active).length;
    const rows = group.tiles.map(index => {
      const property = game.properties[index];
      if ((filter === 'mine' && property?.owner !== game.active) || (filter === 'available' && property)) return '';
      const tile = board[index];
      if (tile.kind !== 'landmark') return '';
      const summary = property ? playerName(game, property.owner) + ' · ' + levelLabel(property.level) : 'Chưa có chủ · ' + gold(tilePrice(game, index));
      const cost = !previousGame && canControl() && canUpgrade(game, index) ? upgradePrice(game, index) : undefined;
      const isDestination = canControl() && canFlyTo(game, index);
      const festival = canControl() && canHostFestival(game, index) ? festivalBonus(game, index) : null;
      const airportNote = !property ? 'Mua tùy chọn từ ' + gold(tilePrice(game, index)) : property.owner === game.active ? 'Ô của bạn · Không thu phí' : 'Phí ghé thăm khi đáp ' + gold(landingFee(game, index));
      return '<li class="landmark-list__item"><button class="button landmark-list__tile" type="button" data-tile="' + index + '">' +
        '<span class="landmark-list__name">' + tile.landmark.name + '</span><span class="landmark-list__summary">' + summary + '</span>' +
        '<span class="landmark-list__fee">' + (isDestination ? airportNote : festival ? 'Hệ số ×' + festival + ' · ' + gold(visitFee(game, index, undefined, true)) : 'Phí ' + gold(visitFee(game, index))) + '</span>' +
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
    const groupInfo = propertyGroupOf(index);
    const noUpgrade = Boolean(data.coast || data.category === 'station' || data.category === 'utility');
    const set = data.category === 'station'
      ? 'Ga & Bến xe · Phí tăng theo số bến sở hữu (50 / 100 / 200 / 400)'
      : data.category === 'utility'
      ? 'Tiện ích · Phí = xúc xắc × 10 (×20 nếu sở hữu đủ 2 ô)'
      : (groupInfo?.name ?? coast.name) + (data.coast ? ' · Điểm biển thắng sớm khi đủ 4' : '');
    const protection = property && property.level >= hotelLevel ? ' · Được bảo vệ khỏi phá hủy và mua lại' : '';
    const nextCost = upgradePrice(game, index);
    const festival = festivalBonus(game, index);
    const festivalNote = game.festivalTile === index ? ' · Đang có lễ hội' : '';
    const hasSetCombo = hasCombo(game, index);
    const hasFest = game.festivalTile === index;
    const totalMult = hasFest ? festival : hasSetCombo && !noUpgrade ? comboMultiplier : 1;
    const feeLabel = 'Phí ghé thăm: ' + gold(visitFee(game, index))
      + (totalMult > 1 ? ' (đang nhân ×' + number.format(totalMult) + ')' : '')
      + (noUpgrade ? '' : hasSetCombo ? ' · Đủ nhóm màu ×' + comboMultiplier : ' · Đủ nhóm màu ×' + comboMultiplier + ' phí');
    detail.innerHTML = '<p class="game-dialog__detail">' + data.description + '</p><p class="game-dialog__detail game-dialog__detail--set">' + set + festivalNote + '</p>' +
      '<p class="game-dialog__detail">' + (property ? playerName(game, property.owner) + ' · ' + levelLabel(property.level) + protection : 'Chưa có chủ · Giá ' + gold(tilePrice(game, index))) + '</p>' +
      '<p class="game-dialog__detail">' + feeLabel + '</p>' +
      (noUpgrade ? '<p class="game-dialog__detail">Loại ô này không nâng cấp nhà.</p>' : property && nextCost !== undefined ? '<p class="game-dialog__detail">' + levelLabel(property.level + 1) + ' · Nâng cấp ' + gold(nextCost) + ' · Phí ghé thăm ' + gold(visitFee(game, index, property.level + 1)) + '</p>' : '');
    if (!previousGame && canControl() && canHostFestival(game, index)) {
      detail.innerHTML += '<p class="game-dialog__detail game-dialog__detail--set">Hệ số tổng ×' + festival + ' · Phí dự kiến ' + gold(visitFee(game, index, undefined, true)) + '</p>' +
        button('Tổ chức miễn phí', 'festival-' + index, 'sparkles', true);
    } else if (!previousGame && canControl() && canFlyTo(game, index)) {
      const arrival = !property ? 'Có thể mua sau khi đáp, giá từ ' + gold(tilePrice(game, index)) : property.owner === game.active ? 'Đáp vào ô của bạn không thu phí.' : 'Phí ghé thăm khi đáp: ' + gold(landingFee(game, index));
      detail.innerHTML += '<p class="game-dialog__detail game-dialog__detail--set">' + arrival + '</p>' + button('Xác nhận bay miễn phí', 'fly-' + index, 'compass', true);
    } else if (!previousGame && canControl() && game.phase === 'buy' && player(game).position === index) {
      const maxLvl = maxBuyLevel(game, index);
      detail.innerHTML += Array.from({ length: maxLvl + 1 }, (_, lvl) =>
        button((lvl === 0 ? 'Mua đất' : 'Cấp ' + lvl) + ' · ' + gold(buyPrice(game, index, lvl)), 'buy-' + lvl, lvl === 0 ? 'coins' : 'star', lvl === 0, !canBuy(game, lvl)),
      ).join('') + button('Bỏ qua', 'pass', 'chevron-right');
    } else if (canControl() && game.phase === 'takeover' && player(game).position === index) {
      const price = takeoverPrice(game);
      if (price !== undefined) detail.innerHTML += takeoverButton(price) + button('Bỏ qua', 'pass', 'chevron-right');
    } else if (!previousGame && canControl() && canUpgrade(game, index)) {
      detail.innerHTML += button('Nâng cấp · ' + gold(upgradePrice(game, index)!), 'upgrade-' + index, 'star', true);
    }
  } else {
    const description = document.createElement('p');
    description.className = 'game-dialog__detail';
    description.textContent = tile.kind === 'start' ? 'Nhận ' + gold(goBonus(game)) + ' khi di chuyển qua hoặc dừng tại đây.'
      : tile.kind === 'fee' ? 'Nộp ' + gold(scaledMoney(game, tile.amount)) + '.'
      : tile.kind === 'jail' ? 'Ghé thăm miễn phí. Người bị tạm giữ có thể trả ' + gold(bailPrice(game)) + ' hoặc nghỉ một lượt.'
      : tile.kind === 'festival' ? 'Nhận ' + gold(scaledMoney(game, tile.amount)) + ' và 1 danh tiếng. Tổ chức miễn phí. Game tự tính hệ số phí ghé thăm tối đa ×6 đến lượt tiếp theo của bạn.'
      : tile.description;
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
    return '<li class="game-dialog__result"><strong class="game-dialog__player">' + (rank === null ? '' : 'Hạng ' + rank + ' · ') + playerName(game, index) + '</strong><span class="game-dialog__score">' + (item.withdrawn ? 'Đã rút lui' : rank === null ? 'Đã bị loại' : number.format(total) + ' điểm') + '</span>' +
      '<span class="game-dialog__detail">' + gold(item.gold) + ' · Tài sản ' + number.format(assets) + ' · Danh tiếng ' + item.fame + (item.debt ? ' · Nợ ' + number.format(item.debt) : '') + '</span>' +
      '<span class="game-dialog__detail">Đã ghé ' + item.visited.length + ' địa danh</span></li>';
  }).join('') + '</ol>';
  open(result);
}

function saveOfflineGame(state: Game) {
  offlineGame = state;
  store(accountKey(savedGameKey), state);
}

function recordMatch() {
  if (previousGame || rooms.hasSession || !profile || offlineGame?.phase !== 'finished') return;
  const won = winner(offlineGame) === 0;
  if (!phpHost) {
    window.dispatchEvent(new CustomEvent('heritage:match', { detail: { won, wager: currentWager } }));
    return;
  }
  if (!matchTicket || settlingMatch) return;
  const ticket = matchTicket;
  settlingMatch = true;
  void portal.finishMatch(ticket, won).then(() => {
    if (matchTicket !== ticket) return;
    matchTicket = '';
    store(accountKey(matchKey), null);
  }).catch(() => {}).finally(() => { settlingMatch = false; });
}
function scheduleBot() {
  window.clearTimeout(timer);
  if (!playing || busy || modalOpen() || rooms.hasSession || !isBotTurn(game)) return;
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
  if (rooms.hasSession) {
    if (canControl()) await rooms.act(action);
    return;
  }
  const previous = game;
  const activeDiceRank = previous.active === 0 ? (diceSkins.find(item => item.id === profile?.dice)?.rank ?? 0) : 0;
  const step = previousGame ? actPractice(game, action) : act(game, action, Math.random, activeDiceRank);
  if (!step) return;
  if (!previousGame) saveOfflineGame(step.game);
  await applyTransition(step, action, fromBot);
}

async function applyTransition(step: Transition, action: Action, fromBot = false) {
  const previous = game;
  if (step.path.length && three && !settings.flat && !settings.reduced && !lost) {
    busy = true;
    render();
    const skinId = !rooms.current && previous.active === 0 ? (profile?.dice ?? 'ivory') : 'ivory';
    playSound(action.type === 'fly' ? [440, 659] : (diceSoundCues[skinId] ?? diceSoundCues.ivory));
    await three.animate(step);
    busy = false;
  }
  game = step.game;
  three?.setGame(game);
  const type = action.type;
  if (type === 'roll' || type === 'fly') {
    const before = player(previous);
    const after = game.players[previous.active];
    const delta = after.gold - before.gold;
    const debt = after.debt - before.debt;
    const fame = after.fame - before.fame;
    const signed = (value: number) => (value > 0 ? '+' : '−') + number.format(Math.abs(value));
    const summary = [delta && signed(delta) + ' vàng', debt && signed(debt) + ' nợ', fame && signed(fame) + ' danh tiếng', after.eliminated && 'Đã bị loại'].filter(Boolean);
    rollOutcome = playerName(previous, previous.active) + (type === 'fly' ? ' bay' : ' tung ' + step.dice) + ' → ' + tileName(board[after.position]) + (summary.length ? ' · ' + summary.join(' · ') : '');

    const landingOwner = previous.properties[after.position]?.owner;
    const isOpponentRent = landingOwner !== undefined && landingOwner !== previous.active && !previous.players[landingOwner].eliminated;
    if (isOpponentRent) {
      const beforeOwner = previous.players[landingOwner];
      const afterOwner = game.players[landingOwner];
      const paid = afterOwner.gold - beforeOwner.gold + beforeOwner.debt - afterOwner.debt;
      if (paid > 0) {
        three?.moneyTransfer(after.position, beforeOwner.position, paid);
        playSound([880, 1047, 1319, 1568]);
      }
    }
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
    if (canControl() && !modalOpen()) actionArea.querySelector<HTMLButtonElement>('.button:not(:disabled)')?.focus({ preventScroll: true });
  }
  if (game.phase === 'finished') {
    const champion = winner(game);
    recordMatch();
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

async function restart(mode: Mode, opponent: Opponent, role: 0 | 1, count: PlayerCount = 2, tourRules = false, budget: BudgetTier = 2, wager: WagerTier = 0, difficulty: BotDifficulty = 'normal', duration: MatchDuration = 30) {
  if (!profile || busy || rooms.hasSession || startingMatch) return;
  let ticket = '';
  if (phpHost && !previousGame && profile) {
    startingMatch = true;
    const account = profile.name;
    if (pendingMatch?.amount !== wager || pendingMatch.account !== account) {
      const id = Array.from(crypto.getRandomValues(new Uint8Array(16)), byte => byte.toString(16).padStart(2, '0')).join('');
      pendingMatch = { amount: wager, ticket: id, account };
    }
    try {
      ticket = await portal.beginMatch(wager, pendingMatch.ticket);
      pendingMatch = null;
    } catch (error) {
      window.alert(error instanceof Error ? error.message : 'Không thể bắt đầu ván.');
      return;
    } finally { startingMatch = false; }
  }
  if (wager > 0 && !profile) {
    window.alert('Bạn cần đăng nhập để chơi chế độ cược coin.');
    return;
  }
  if (setup.open) setup.close();
  autoOpenedKey = '';
  restoredResult = false;
  rollOutcome = '';
  if (!previousGame) currentWager = wager;
  if (!phpHost && !previousGame && currentWager > 0 && profile) {
    window.dispatchEvent(new CustomEvent('heritage:wager', { detail: { amount: currentWager } }));
  }
  three?.clearCharacterFX();
  const nextGame = newGame(mode, opponent, role, count, tourRules, budget, difficulty, duration);
  if (!previousGame) {
    saveOfflineGame(nextGame);
    if (phpHost) {
      matchTicket = ticket;
      store(accountKey(matchKey), ticket ? { ticket, amount: wager, endsAt: nextGame.endsAt } : null);
    }
  }
  if (!playing) history.replaceState(null, '', '#play');
  showBoard(nextGame);
  three?.camera('reset');
  actionArea.querySelector<HTMLButtonElement>('.button')?.focus({ preventScroll: true });
}

function setPlaying(active: boolean) {
  playing = active;
  byId('game-layout').hidden = byId('site-header').hidden = !active;
  byId('portal').hidden = active;
  byId('portal-resume').hidden = rooms.hasSession || !offlineGame || offlineGame.phase === 'finished';
  if (!active) {
    three?.setVisible(false);
    window.clearTimeout(timer);
  }
}

function showBoard(state: Game) {
  game = state;
  setPlaying(true);
  if (!markers.length) {
    markers = board.map(createMarker);
    coastButtons = coastTiles.map(createCoastButton);
  }
  three?.setEquipment(rooms.current?.game ? null : profile);
  three?.setGame(game);
  void loadScene();
  render();
  updateMatchTimer();
  if (restoredResult && !modalOpen()) {
    showResult();
    restoredResult = false;
  }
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
    if (!playing || settings.flat) return;
    three = scene.createScene(canvas, markers, showTile);
    three.setEquipment(rooms.current?.game ? null : profile);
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

function showSetup(wager: WagerTier) {
  if (busy) return;
  opponentOptions.value = offlineGame?.opponent === 'local' ? String(offlineGame.players.length) : 'bot';
  byId<HTMLSelectElement>('mode-options').value = offlineGame?.mode ?? 'quick';
  byId<HTMLSelectElement>('budget-options').value = String(offlineGame?.budget ?? 2);
  byId<HTMLSelectElement>('duration-options').value = String(offlineGame?.duration ?? 30);
  byId<HTMLSelectElement>('wager-options').value = String(wager);
  byId<HTMLSelectElement>('difficulty-options').value = offlineGame?.botDifficulty ?? 'normal';
  syncDifficultyVisibility();
  characterOptions.value = String(offlineGame?.playerCharacter ?? 0);
  byId<HTMLInputElement>('tour-options').checked = !offlineGame || offlineGame.tourRules === true;
  byId('replace-save').hidden = !offlineGame || offlineGame.phase === 'finished';
  showSkill();
  open(setup);
}
newGameButton.addEventListener('click', () => showSetup(currentWager));
byId('guide').addEventListener('click', () => open(guideDialog));
byId('landmarks').addEventListener('click', () => showLandmarks());
byId('goals-btn').addEventListener('click', () => open(byId<HTMLDialogElement>('goals-dialog')));
byId('log-btn').addEventListener('click', () => open(byId<HTMLDialogElement>('log-dialog')));
landmarkFilter.addEventListener('change', renderLandmarks);
landmarkList.addEventListener('click', event => {
  const target = (event.target as Element).closest<HTMLButtonElement>('.landmark-list__tile');
  if (!target) return;
  const tileIndex = Number(target.dataset.tile);
  landmarkDialog.close();
  showTile(tileIndex, true);
});
backToLandmarks.addEventListener('click', () => {
  details.close();
  showLandmarks(landmarkFilter.value, tileShown);
});
startPractice.addEventListener('click', () => {
  if (busy || previousGame || rooms.hasSession) return;
  guideDialog.close();
  previousGame = game;
  void restart('quick', 'bot', 0);
});
byId('settings').addEventListener('click', () => open(settingsDialog));
byId('replay').addEventListener('click', () => {
  restoredResult = false;
  result.close();
  if (rooms.current) rooms.show();
  else void restart(game.mode, game.opponent, game.playerCharacter, game.players.length as PlayerCount, game.tourRules, game.budget, currentWager, game.botDifficulty ?? 'normal', game.duration ?? 30);
});
setupForm.addEventListener('submit', event => {
  event.preventDefault();
  const form = new FormData(setupForm);
  const mode = form.get('mode');
  const rawBudget = Number(form.get('budget'));
  const budget = budgetTiers.find(tier => tier === rawBudget) ?? 2;
  const rawDuration = Number(form.get('duration'));
  const duration: MatchDuration = durationTiers.find(tier => tier === rawDuration) ?? 30;
  const rawWager = Number(form.get('wager'));
  const wager = wagerTiers.find(tier => tier === rawWager) ?? 0;
  if (wager > 0 && (!profile || profile.coins < wager)) {
    window.alert(profile ? 'Bạn không đủ xu để cược ' + wager + ' xu.' : 'Bạn cần đăng nhập để chơi chế độ cược coin.');
    return;
  }
  const rawDifficulty = String(form.get('difficulty') ?? 'normal');
  const difficulty: BotDifficulty = rawDifficulty === 'easy' || rawDifficulty === 'hard' ? rawDifficulty : 'normal';
  const choice = form.get('opponent');
  const count = playerCounts.find(size => String(size) === choice);
  if (typeof mode !== 'string' || !Object.hasOwn(modes, mode) || (choice !== 'bot' && count === undefined)) return;
  activateSound();
  void restart(mode as Mode, choice === 'bot' ? 'bot' : 'local', form.get('character') === '1' ? 1 : 0, count, form.has('tour'), budget, wager, difficulty, duration);
});
document.querySelectorAll<HTMLDialogElement>('.game-dialog').forEach(dialog => {
  dialog.querySelector('.button[data-close]')?.addEventListener('click', () => dialog.close());
  dialog.addEventListener('close', () => {
    if (!playing) {
      if ((dialog === setup || dialog.id === 'room-dialog') && !modalOpen() && isGameRoute()) {
        history.replaceState(null, '', '#home');
      }
      return;
    }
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
  if (name === 'upgrade-list' || name === 'festival-list') { showLandmarks('mine'); return; }
  if (name === 'airport-list') { showLandmarks('all'); return; }
  if (name === 'open-build') { openBuildPopup(player(game).position); return; }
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
  const action: Action = name.startsWith('upgrade-')
    ? { type: 'upgrade', tile: Number(name.slice(8)) }
    : name.startsWith('buy-')
    ? { type: 'buy', level: Number(name.slice(4)) }
    : name.startsWith('festival-')
    ? { type: 'festival', tile: Number(name.slice(9)) }
    : name.startsWith('fly-')
    ? { type: 'fly', tile: Number(name.slice(4)) }
    : { type: name as 'roll' | 'buy' | 'takeover' | 'pass' | 'end' | 'wait-jail' };
  if (buildDialog.open) buildDialog.close();
  if (details.open) {
    if ((action.type === 'upgrade' || action.type === 'festival' || action.type === 'fly') && action.tile !== tileShown) return;
    details.close();
  }
  void command(action);
}
actionArea.addEventListener('click', handleAction);
byId('tile-detail').addEventListener('click', handleAction);
buildGrid.addEventListener('change', event => {
  const input = (event.target as Element).closest<HTMLInputElement>('.build-card__check');
  const card = input?.closest<HTMLElement>('[data-level]');
  if (!input || !card || !buildState) return;
  const lvl = Number(card.dataset.level);
  if (buildState.isBuy) {
    if (input.checked) buildState.selectedLevel = Math.min(buildState.maxAffordable, lvl);
    else buildState.selectedLevel = lvl - 1;
  } else {
    buildState.selectedLevel = input.checked ? buildState.upgradeLevel : -1;
  }
  syncBuildCards();
});
buildConfirm.addEventListener('click', () => {
  if (!buildState || buildConfirm.disabled || busy) return;
  const { index, isBuy, selectedLevel } = buildState;
  if (selectedLevel < 0) return;
  buildDialog.close();
  if (isBuy) void command({ type: 'buy', level: selectedLevel });
  else void command({ type: 'upgrade', tile: index });
});
buildPass.addEventListener('click', event => {
  if (!buildState?.isBuy) {
    buildDialog.close();
    return;
  }
  handleAction(event);
});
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

function isGameRoute(route = location.hash.slice(1)) {
  return route === 'setup' || route === 'wager' || route === 'play' || route.startsWith('play?');
}

const rooms = mountRooms(async (room, previous) => {
  if (room) clockOffset = room.serverTime - Date.now();
  if (!profile || !isGameRoute()) return;
  if (!room?.game) {
    if (room || previous || rooms.hasSession) setPlaying(false);
    return;
  }
  if (!playing || room.revision !== previous?.revision) {
    const before = previous?.game;
    if (buildDialog.open) buildDialog.close();
    if (details.open) details.close();
    if (landmarkDialog.open) landmarkDialog.close();
    if (result.open && room.game.phase !== 'finished') { restoredResult = false; result.close(); }
    if (playing && before && room.revision === previous.revision + 1 && room.move) {
      await applyTransition({ game: room.game, path: room.move.path, dice: room.move.dice }, room.move.action);
    } else {
      autoOpenedKey = '';
      rollOutcome = '';
      restoredResult = room.game.phase === 'finished' && before?.phase !== 'finished';
      if (!before || before.phase === 'finished' && room.game.phase !== 'finished') three?.clearCharacterFX();
      showBoard(room.game);
      return;
    }
  }
  render();
  updateMatchTimer();
  scheduleBot();
});
byId('room-open').addEventListener('click', rooms.show);
drawIcons();
function updateMatchTimer() {
  const timerEl = byId('match-timer');
  const sepEl = byId('timer-sep');
  const room = rooms.current;
  if (!playing || previousGame || !game.endsAt || rooms.hasSession && !room?.game) {
    timerEl.hidden = true;
    sepEl.hidden = true;
    return;
  }
  const now = Date.now() + (room ? clockOffset : 0);
  const remainSec = Math.max(0, Math.ceil((game.endsAt - now) / 1000));
  const mins = Math.floor(remainSec / 60);
  const secs = remainSec % 60;
  timerEl.hidden = false;
  sepEl.hidden = false;
  const turn = room?.turnEndsAt ? ' · Lượt ' + Math.max(0, Math.ceil((room.turnEndsAt - now) / 1000)) + 's' : '';
  timerEl.textContent = String(mins).padStart(2, '0') + ':' + String(secs).padStart(2, '0') + turn;
  timerEl.classList.toggle('site-header__timer--low', remainSec <= 120);
  if (!room && remainSec === 0 && game.phase !== 'finished' && !busy) {
    if (buildDialog.open) buildDialog.close();
    game = finishByTimeout(game);
    saveOfflineGame(game);
    recordMatch();
    render();
    showResult();
  }
}
window.setInterval(updateMatchTimer, 1000);
updateMatchTimer();
const portal = mountPortal(route => {
  setPlaying(false);
  document.querySelector<HTMLDialogElement>('.game-dialog[open]')?.close();
  previousGame = null;
  restoredResult = false;
  if (!profile || !isGameRoute(route)) return;
  if (rooms.hasSession || route.startsWith('play?')) {
    if (rooms.hasSession) history.replaceState(null, '', '#play');
    if (rooms.current?.game) showBoard(rooms.current.game);
    if (route.startsWith('play?') || !rooms.current?.game) rooms.show();
    else rooms.resume();
  } else if (route === 'play' && offlineGame) {
    restoredResult = offlineGame.phase === 'finished';
    showBoard(offlineGame);
  } else {
    showSetup(route === 'wager' ? currentWager || 50 : 0);
  }
}, account => {
  const changed = profile?.name !== account?.name;
  profile = account;
  if (changed) restoreAccountGame();
  if (phpHost && profile) recordMatch();
  if (playing) three?.setEquipment(rooms.current?.game ? null : profile);
  render();
});
