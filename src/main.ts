import '@fontsource-variable/inter';
import '@fontsource/playfair-display/vietnamese-700.css';
import '@fontsource/playfair-display/latin-700.css';
import './style.css';
import './media.css';
import { createIcons, BookOpen, Bot, Check, ChevronRight, Coins, Compass, Dice5, Flag, Map, Minus, Mountain, Play, Plus, RotateCcw, Scan, ScrollText, Settings, Sparkles, Star, UserRound, Users, X } from 'lucide';
import { board, cards, characters, levels, modes, number, regions, tileName } from './data.ts';
import { act, actPractice, botAction, canBuy, canUpgrade, character, isBotTurn, newGame, player, playerName, practiceAction, restoreGame, score, upgradePrice, winner } from './game.ts';
import type { Action, Game, Mode, Opponent } from './game.ts';
import type { createScene, Quality } from './scene.ts';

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
let game = restoreGame(read(savedGameKey)) ?? newGame();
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

const markers = board.map((tile, index) => {
  const marker = document.createElement('button');
  marker.type = 'button';
  marker.className = 'tile-marker' + (tile.kind === 'landmark' ? ' tile-marker--landmark' : '');
  if (tile.kind === 'landmark') marker.style.setProperty('--tile-color', regions[tile.landmark.region].color);
  marker.innerHTML = '<span class="tile-marker__number">' + String(index + 1).padStart(2, '0') + '</span><span class="tile-marker__label">' + tileName(tile) + '</span><span class="tile-marker__players" aria-hidden="true" hidden></span>';
  marker.addEventListener('click', () => showTile(index));
  byId('markers').append(marker);
  return marker;
});
byId('legend').innerHTML = Object.values(regions).map(region => '<span class="board-legend__region"><span class="board-legend__dot" style="--region:' + region.color + '" aria-hidden="true"></span>' + region.name + '</span>').join('');
byId('mode-options').innerHTML = Object.entries(modes).map(([mode, config]) => '<option class="game-dialog__option" value="' + mode + '">' + config.name + ' · ' + config.rounds + ' vòng</option>').join('');
const characterOptions = byId<HTMLSelectElement>('character-options');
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
const button = (label: string, action: string, glyph: string, primary = false, disabled = false) =>
  '<button class="button' + (primary ? ' button--primary' : '') + '" type="button" data-action="' + action + '"' + (disabled ? ' disabled' : '') + '>' + icon(glyph) + '<span class="button__label">' + label + '</span></button>';

function render() {
  const traveler = player(game);
  const target = board[traveler.position];
  const bot = isBotTurn(game);
  const active = playerName(game, game.active);
  const practice = previousGame !== null;
  const next = practice ? practiceAction(game) : null;
  startPractice.disabled = practice || busy;
  newGameButton.disabled = practice || busy;
  text('round', practice ? 'Chơi thử' : 'Vòng ' + game.round + ' / ' + modes[game.mode].rounds);
  text('mode-label', practice ? 'Hướng dẫn thực hành' : modes[game.mode].name + ' · ' + (game.opponent === 'bot' ? 'Solo với máy' : 'Hai người cùng máy'));
  byId('players').innerHTML = game.players.map((item, index) => {
    const role = characters[character(game, index)];
    return '<article class="player-card' + (game.active === index && game.phase !== 'finished' ? ' player-card--active' : '') + '" style="--player-color:' + role.color + '">' +
      '<div class="player-card__avatar">' + icon(index === 1 && game.opponent === 'bot' ? 'bot' : 'user-round') + '</div>' +
      '<div class="player-card__identity"><strong class="player-card__name">' + playerName(game, index) + '</strong><span class="player-card__role">' + role.name + '</span></div>' +
      '<div class="player-card__stats"><span class="player-card__stat player-card__stat--gold" title="Vàng">' + icon('coins') + number.format(item.gold) + '</span>' +
      '<span class="player-card__stat player-card__stat--fame" title="Danh tiếng">' + icon('star') + item.fame + '</span></div></article>';
  }).join('');

  const diceScore = byId('dice-score');
  diceScore.hidden = !game.dice || busy;
  if (game.dice) { diceScore.textContent = String(game.dice); diceScore.setAttribute('aria-label', 'Xúc xắc: ' + game.dice); }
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
    hint = practice ? 'Tung xúc xắc để đến Vịnh Hạ Long. Kết quả được đặt sẵn trong lượt chơi thử.' : 'Đang ở ' + tileName(target) + '.';
    controls = button('Tung xúc xắc', 'roll', 'dice-5', true);
  } else if (game.phase === 'buy' && target.kind === 'landmark') {
    status = target.landmark.name;
    hint = practice ? 'Mua địa danh để thu phí khi đối thủ ghé qua.' : canBuy(game) ? 'Chưa có chủ · Phí cơ bản ' + gold(target.landmark.tolls[0]) : 'Số vàng hiện tại không đủ để mua.';
    controls = button('Mua · ' + gold(target.landmark.price), 'buy', 'coins', true, !canBuy(game));
    if (!practice) controls += button('Bỏ qua', 'pass', 'chevron-right');
  } else {
    status = 'Đã đến ' + tileName(target);
    hint = target.kind === 'landmark' ? 'Cấp ' + (game.properties[traveler.position]?.level ?? 0) + ' · ' + target.landmark.description : target.description;
    if (next?.type === 'upgrade') hint = 'Nâng cấp Vịnh Hạ Long để tăng phí ghé thăm.';
    else {
      controls = button('Kết thúc lượt', 'end', 'chevron-right', true);
      if (practice) hint = 'Kết thúc lượt để xem Máy trả phí khi ghé địa danh của bạn.';
    }
    for (const [index, property] of game.properties.entries()) {
      const cost = upgradePrice(game, index);
      if (property?.owner === game.active && cost !== undefined && !game.upgraded) {
        controls += button('Nâng cấp ' + tileName(board[index]) + ' · ' + gold(cost), 'upgrade-' + index, 'star', practice, !canUpgrade(game, index));
      }
    }
  }
  const drawn = game.lastCard === null ? null : cards[game.lastCard];
  if (drawn && !busy) hint = drawn.name + ' · ' + drawn.description;
  if (practice && !busy) controls += button(next ? 'Thoát chơi thử' : 'Về ván chơi', 'exit-practice', 'rotate-ccw', !next);
  text('turn-status', status);
  text('turn-hint', hint);
  if (controls !== actionArea.dataset.controls) {
    actionArea.dataset.controls = controls;
    actionArea.innerHTML = controls;
    if (activeBefore && !activeBefore.isConnected && !busy) actionArea.querySelector<HTMLButtonElement>('.button:not(:disabled)')?.focus({ preventScroll: true });
  }
  const visits = Math.min(3, traveler.visited.length);
  text('mission-count', visits + ' / 3');
  byId<HTMLProgressElement>('mission-progress').value = visits;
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
    const here = game.players.flatMap((item, slot) => item.position === index ? [slot] : []);
    marker.setAttribute('aria-current', index === traveler.position && game.phase !== 'finished' ? 'step' : 'false');
    marker.setAttribute('aria-label', 'Ô ' + (index + 1) + ': ' + tileName(board[index]) + (here.length ? ' · ' + here.map(slot => playerName(game, slot)).join(', ') : ''));
    const pieces = marker.querySelector<HTMLElement>('.tile-marker__players')!;
    pieces.textContent = here.map(slot => slot === 1 && game.opponent === 'bot' ? 'M' : 'P' + (slot + 1)).join(' · ');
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
function showTile(index: number) {
  if (busy || modalOpen()) return;
  tileShown = index;
  const tile = board[index];
  text('tile-title', tileName(tile));
  const detail = byId('tile-detail');
  if (tile.kind === 'landmark') {
    const data = tile.landmark;
    const property = game.properties[index];
    detail.innerHTML = '<p class="game-dialog__detail">' + regions[data.region].name + ' · ' + data.description + '</p>' +
      '<p class="game-dialog__detail">' + (property ? playerName(game, property.owner) + ' · Cấp ' + property.level + ' · ' + levels[property.level] : 'Chưa có chủ · Giá ' + gold(data.price)) + '</p>' +
      '<p class="game-dialog__detail">Phí ghé thăm: ' + gold(data.tolls[property?.level ?? 0]) + '</p>';
    if (!previousGame && !isBotTurn(game) && game.phase === 'buy' && player(game).position === index) {
      detail.innerHTML += button('Mua · ' + gold(data.price), 'buy', 'coins', true, !canBuy(game)) + button('Bỏ qua', 'pass', 'chevron-right');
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
  text('result-title', champion === null ? 'Ván hòa' : playerName(game, champion) + ' chiến thắng');
  byId('result-detail').innerHTML = '<ul class="game-dialog__summary">' + game.players.map((item, index) => {
    const final = score(game, index);
    return '<li class="game-dialog__result"><strong class="game-dialog__player">' + playerName(game, index) + '</strong><span class="game-dialog__score">' + number.format(final.total) + ' điểm</span>' +
      '<span class="game-dialog__detail">' + gold(item.gold) + ' · Tài sản ' + number.format(final.assets) + ' · Danh tiếng ' + item.fame + (item.debt ? ' · Nợ ' + number.format(item.debt) : '') + '</span>' +
      '<span class="game-dialog__detail">Đã ghé ' + item.visited.length + ' địa danh</span></li>';
  }).join('') + '</ul>';
  open(result);
}
function scheduleBot() {
  window.clearTimeout(timer);
  if (busy || modalOpen() || !isBotTurn(game)) return;
  timer = window.setTimeout(() => void command(botAction(game), true), settings.reduced ? 180 : 510);
}

async function command(action: Action, fromBot = false) {
  if (busy || modalOpen() || isBotTurn(game) !== fromBot) return;
  const previous = game;
  const step = previousGame ? actPractice(game, action) : act(game, action);
  if (!step) return;
  if (!previousGame) store(savedGameKey, step.game);
  if (step.path.length && three && !settings.flat && !settings.reduced && !lost) {
    busy = true;
    render();
    playSound([210, 300]);
    await three.animate(step);
    busy = false;
  }
  game = step.game;
  three?.setGame(game);
  const type = action.type;
  if (type === 'buy' || type === 'upgrade' || step.path.length && (game.lastCard !== null || game.players[previous.active].gold > previous.players[previous.active].gold)) {
    three?.burst(type === 'upgrade' ? action.tile : game.players[previous.active].position);
    playSound([523, 659, 784]);
  } else if (step.path.length) playSound([392, 494]);
  render();
  if (type === 'roll' || type === 'buy' || type === 'pass' || previousGame && !practiceAction(game)) {
    if (!isBotTurn(game) && !modalOpen()) actionArea.querySelector<HTMLButtonElement>('.button:not(:disabled)')?.focus({ preventScroll: true });
  }
  if (game.phase === 'finished') {
    restoredResult = true;
    showResult();
    if (result.open) restoredResult = false;
  }
  scheduleBot();
}

function restart(mode: Mode, opponent: Opponent, role: 0 | 1) {
  if (busy) return;
  restoredResult = false;
  game = newGame(mode, opponent, role);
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
  three?.setVisible(!fallback);
}
async function loadScene() {
  if (three || sceneLoading || settings.flat) { updateScene(); return; }
  sceneLoading = true;
  sceneError = false;
  updateScene();
  try {
    const scene = await import('./scene.ts');
    three = scene.createScene(canvas, markers, showTile);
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
  (setupForm.elements.namedItem('opponent') as HTMLSelectElement).value = game.opponent;
  byId<HTMLSelectElement>('mode-options').value = game.mode;
  characterOptions.value = String(game.playerCharacter);
  byId('replace-save').hidden = game.phase === 'finished' || game.round === 1 && game.active === 0 && game.phase === 'roll';
  showSkill();
  open(setup);
});
byId('guide').addEventListener('click', () => open(guideDialog));
startPractice.addEventListener('click', () => {
  if (busy || previousGame) return;
  guideDialog.close();
  previousGame = game;
  restart('quick', 'bot', 0);
});
byId('settings').addEventListener('click', () => open(settingsDialog));
byId('replay').addEventListener('click', () => { result.close(); restart(game.mode, game.opponent, game.playerCharacter); });
setupForm.addEventListener('submit', event => {
  event.preventDefault();
  const form = new FormData(setupForm);
  const mode = form.get('mode');
  const opponent = form.get('opponent');
  if (typeof mode !== 'string' || !Object.hasOwn(modes, mode) || (opponent !== 'bot' && opponent !== 'local')) return;
  activateSound();
  setup.close();
  restart(mode as Mode, opponent, form.get('character') === '1' ? 1 : 0);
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
  activateSound();
  if (name === 'exit-practice' && previousGame) {
    game = previousGame;
    previousGame = null;
    three?.setGame(game);
    render();
    byId('guide').focus({ preventScroll: true });
    scheduleBot();
    return;
  }
  if (name === 'result') { showResult(); return; }
  const action: Action = name.startsWith('upgrade-') ? { type: 'upgrade', tile: Number(name.slice(8)) } : { type: name as 'roll' | 'buy' | 'pass' | 'end' };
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
void loadScene();
scheduleBot();
if (restoredResult) { showResult(); restoredResult = false; }
