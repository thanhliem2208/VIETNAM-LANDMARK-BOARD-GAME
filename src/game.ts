import { board, cards, modes, tileName } from './data.ts';

export type Mode = keyof typeof modes;
export type Opponent = 'bot' | 'local';
type Player = { gold: number; debt: number; fame: number; position: number; visited: number[]; skill: boolean };
type Property = { owner: number; level: number };
type Phase = 'roll' | 'buy' | 'manage' | 'finished';
export type Log = { text: string; kind: 'turn' | 'money' | 'event' };
export type Game = {
  version: 1;
  mode: Mode;
  opponent: Opponent;
  playerCharacter: 0 | 1;
  players: [Player, Player];
  properties: (Property | null)[];
  active: number;
  round: number;
  phase: Phase;
  dice: number;
  upgraded: boolean;
  deck: number[];
  lastCard: number | null;
  eliminated: number | null;
  log: Log[];
};
export type Action = { type: 'roll' | 'buy' | 'pass' | 'end' } | { type: 'upgrade'; tile: number };
export type Transition = { game: Game; path: number[] };

const startingGold = 1500;
const missionFame = 3;
const fameValue = 75;
const tileCount = board.length;

export const character = (game: Game, player: number) => player === 0 ? game.playerCharacter : 1 - game.playerCharacter;
export const playerName = (game: Game, index: number) => index === 0 ? 'Người chơi 1' : game.opponent === 'bot' ? 'Máy' : 'Người chơi 2';
export const player = (game: Game) => game.players[game.active];
export const isBotTurn = (game: Game) => game.opponent === 'bot' && game.active === 1 && game.phase !== 'finished';

export function newGame(mode: Mode = 'quick', opponent: Opponent = 'bot', playerCharacter: 0 | 1 = 0): Game {
  const traveler = (): Player => ({ gold: startingGold, debt: 0, fame: 0, position: 0, visited: [], skill: false });
  return {
    version: 1, mode, opponent, playerCharacter, players: [traveler(), traveler()],
    properties: board.map(() => null), active: 0, round: 1, phase: 'roll', dice: 0, upgraded: false,
    deck: cards.map((_, index) => index), lastCard: null, eliminated: null,
    log: [{ text: 'Hành trình bắt đầu!', kind: 'event' }],
  };
}

export function score(game: Game, index: number) {
  const traveler = game.players[index];
  const assets = game.properties.reduce((total, property, tile) => {
    const spot = board[tile];
    if (spot.kind !== 'landmark' || property?.owner !== index) return total;
    return total + spot.landmark.price + spot.landmark.upgrades.slice(0, property.level).reduce((sum, cost) => sum + cost, 0);
  }, 0);
  return { assets, total: traveler.gold - traveler.debt + assets + traveler.fame * fameValue };
}

export function winner(game: Game) {
  if (game.eliminated !== null) return 1 - game.eliminated;
  const difference = score(game, 0).total - score(game, 1).total;
  return difference === 0 ? null : difference > 0 ? 0 : 1;
}

export const canBuy = (game: Game) => {
  const index = player(game).position;
  const tile = board[index];
  return game.phase === 'buy' && tile.kind === 'landmark' && !game.properties[index] && player(game).gold >= tile.landmark.price;
};

export function upgradePrice(game: Game, index: number) {
  const tile = board[index];
  const property = game.properties[index];
  if (tile?.kind === 'landmark' && property && property.level < 3) return tile.landmark.upgrades[property.level];
  return undefined;
}

export function canUpgrade(game: Game, index: number) {
  const cost = upgradePrice(game, index);
  return game.phase === 'manage' && !game.upgraded && game.properties[index]?.owner === game.active && cost !== undefined && player(game).gold >= cost;
}

function record(game: Game, text: string, kind: Log['kind'] = 'turn') {
  game.log.unshift({ text, kind });
  game.log.length = Math.min(game.log.length, 30);
}

function credit(traveler: Player, amount: number) {
  const repayment = Math.min(traveler.debt, amount);
  traveler.debt -= repayment;
  traveler.gold += amount - repayment;
}

function charge(game: Game, amount: number, recipient?: number) {
  const traveler = player(game);
  const paid = Math.min(traveler.gold, amount);
  traveler.gold -= paid;
  if (recipient !== undefined) credit(game.players[recipient], game.mode === 'elimination' ? paid : amount);
  if (paid === amount) return;
  if (game.mode === 'elimination') {
    game.eliminated = game.active;
    game.phase = 'finished';
    record(game, playerName(game, game.active) + ' hết khả năng thanh toán.', 'event');
  } else {
    traveler.debt += amount - paid;
    record(game, playerName(game, game.active) + ' vay ' + (amount - paid) + ' vàng.', 'money');
  }
}

function move(game: Game, steps: number, path: number[]) {
  const traveler = player(game);
  for (let step = 0; step < steps; step++) {
    traveler.position = (traveler.position + 1) % tileCount;
    path.push(traveler.position);
    if (traveler.position === 0) {
      const start = board[0];
      if (start.kind !== 'start') throw new Error('Missing starting tile');
      credit(traveler, start.amount);
      record(game, playerName(game, game.active) + ' qua Xuất phát, +' + start.amount + ' vàng.', 'money');
    }
  }
}

function settle(game: Game, path: number[], choose: (limit: number) => number) {
  const traveler = player(game);
  const index = traveler.position;
  const tile = board[index];
  const name = playerName(game, game.active);
  game.phase = 'manage';
  if (tile.kind === 'landmark') {
    if (!traveler.visited.includes(index)) {
      traveler.visited.push(index);
      if (traveler.visited.length === 3) {
        traveler.fame += missionFame;
        record(game, name + ' hoàn thành nhiệm vụ khám phá.', 'event');
      }
    }
    if (!traveler.skill && character(game, game.active) === 0) {
      traveler.skill = true;
      credit(traveler, 60);
      record(game, name + ' nhận 60 vàng từ kỹ năng khám phá.', 'money');
    }
    const property = game.properties[index];
    if (!property) game.phase = 'buy';
    else if (property.owner !== game.active) {
      let toll = tile.landmark.tolls[property.level];
      if (!traveler.skill && character(game, game.active) === 1) {
        traveler.skill = true;
        toll -= Math.min(toll, 45);
      }
      record(game, name + ' trả phí ' + toll + ' vàng tại ' + tile.landmark.name + '.', 'money');
      charge(game, toll, property.owner);
    }
  } else if (tile.kind === 'card') {
    if (!game.deck.length) game.deck = cards.map((_, card) => card);
    const [cardIndex] = game.deck.splice(choose(game.deck.length), 1);
    const card = cards[cardIndex];
    game.lastCard = cardIndex;
    record(game, card.name + ': ' + card.description, 'event');
    if ('fame' in card) traveler.fame += card.fame;
    if ('gold' in card) {
      if (card.gold > 0) credit(traveler, card.gold);
      else charge(game, -card.gold);
    }
    if ('goal' in card) {
      move(game, (card.goal - index + tileCount) % tileCount, path);
      settle(game, path, choose);
    }
  } else if (tile.kind === 'fee') {
    record(game, name + ' đóng ' + tile.amount + ' vàng phí bảo tồn.', 'money');
    charge(game, tile.amount);
  } else if (tile.kind !== 'start') {
    if (tile.kind === 'festival') traveler.fame++;
    credit(traveler, tile.amount);
    record(game, tile.name + ': ' + name + ' nhận ' + tile.amount + ' vàng.', 'money');
  }
}

export function act(current: Game, action: Action, random = Math.random): Transition | null {
  const index = player(current).position;
  if (action.type === 'roll' && current.phase !== 'roll' ||
      action.type === 'buy' && !canBuy(current) ||
      action.type === 'pass' && current.phase !== 'buy' ||
      action.type === 'upgrade' && !canUpgrade(current, action.tile) ||
      action.type === 'end' && current.phase !== 'manage') return null;

  const game = structuredClone(current);
  const traveler = player(game);
  const name = playerName(game, game.active);
  const path: number[] = [];
  switch (action.type) {
    case 'roll': {
      const choose = (limit: number) => {
        const value = random();
        if (!Number.isFinite(value) || value < 0 || value >= 1) throw new RangeError('Invalid random value');
        return Math.floor(value * limit);
      };
      game.dice = 1 + choose(6);
      move(game, game.dice, path);
      record(game, name + ' tung ' + game.dice + ', đến ' + tileName(board[traveler.position]) + '.');
      settle(game, path, choose);
      break;
    }
    case 'buy': {
      const tile = board[index];
      if (tile.kind !== 'landmark') return null;
      traveler.gold -= tile.landmark.price;
      traveler.fame++;
      game.properties[index] = { owner: game.active, level: 0 };
      game.phase = 'manage';
      record(game, name + ' mua ' + tile.landmark.name + '.', 'money');
      break;
    }
    case 'pass':
      game.phase = 'manage';
      break;
    case 'upgrade': {
      const property = game.properties[action.tile];
      const cost = upgradePrice(game, action.tile);
      if (!property || cost === undefined) return null;
      traveler.gold -= cost;
      traveler.fame++;
      property.level++;
      game.upgraded = true;
      record(game, name + ' nâng cấp ' + tileName(board[action.tile]) + ' lên cấp ' + property.level + '.', 'money');
      break;
    }
    case 'end':
      if (game.active === 1 && game.round === modes[game.mode].rounds) {
        game.phase = 'finished';
        break;
      }
      if (game.active === 1) game.round++;
      game.active = 1 - game.active;
      game.phase = 'roll';
      game.dice = 0;
      game.upgraded = false;
      game.lastCard = null;
      break;
    default:
      return null;
  }
  return { game, path };
}

export function botAction(game: Game): Action {
  if (game.phase === 'roll') return { type: 'roll' };
  const wallet = player(game).gold;
  if (game.phase === 'buy') {
    const tile = board[player(game).position];
    return tile.kind === 'landmark' && canBuy(game) && wallet - tile.landmark.price >= 160 ? { type: 'buy' } : { type: 'pass' };
  }
  const tile = board.findIndex((_, index) => canUpgrade(game, index) && wallet - (upgradePrice(game, index) ?? 0) >= 300);
  return tile < 0 ? { type: 'end' } : { type: 'upgrade', tile };
}

export function practiceAction(game: Game): Action | null {
  if (game.round !== 1 || game.phase === 'finished') return null;
  if (isBotTurn(game)) return botAction(game);
  if (game.phase === 'roll') return { type: 'roll' };
  if (game.phase === 'buy') return { type: 'buy' };
  return game.upgraded ? { type: 'end' } : { type: 'upgrade', tile: player(game).position };
}

export function actPractice(game: Game, action: Action) {
  const expected = practiceAction(game);
  if (expected?.type !== action.type || action.type === 'upgrade' && (expected.type !== 'upgrade' || expected.tile !== action.tile)) return null;
  return act(game, action, () => 0);
}

export function restoreGame(raw: string): Game | undefined {
  const integer = (value: unknown, min: number, max = Number.MAX_SAFE_INTEGER): value is number =>
    typeof value === 'number' && Number.isSafeInteger(value) && value >= min && value <= max;
  const landmarkIndex = (value: number) => integer(value, 0, tileCount - 1) && board[value].kind === 'landmark';
  const unique = (list: number[]) => new Set(list).size === list.length;
  try {
    const game: Game = JSON.parse(raw);
    if (!game || game.version !== 1 || !Object.hasOwn(modes, game.mode) || !['bot', 'local'].includes(game.opponent) ||
        !integer(game.playerCharacter, 0, 1) || !integer(game.active, 0, 1) || !integer(game.round, 1, modes[game.mode].rounds) ||
        !['roll', 'buy', 'manage', 'finished'].includes(game.phase) || !integer(game.dice, 0, 6) || typeof game.upgraded !== 'boolean' ||
        (game.lastCard !== null && !integer(game.lastCard, 0, cards.length - 1)) ||
        (game.eliminated !== null && (game.phase !== 'finished' || game.eliminated !== game.active || game.mode !== 'elimination')) ||
        !Array.isArray(game.deck) || !unique(game.deck) || !game.deck.every(card => integer(card, 0, cards.length - 1)) ||
        !Array.isArray(game.players) || game.players.length !== 2 || !game.players.every(traveler =>
          traveler && integer(traveler.gold, 0, 100000) && integer(traveler.debt, 0, 100000) && integer(traveler.fame, 0, 1000) &&
          !(traveler.gold && traveler.debt) && integer(traveler.position, 0, tileCount - 1) && typeof traveler.skill === 'boolean' &&
          Array.isArray(traveler.visited) && unique(traveler.visited) && traveler.visited.every(landmarkIndex)) ||
        !Array.isArray(game.properties) || game.properties.length !== tileCount || !game.properties.every((property, index) =>
          property === null || (property && landmarkIndex(index) && integer(property.owner, 0, 1) && integer(property.level, 0, 3))) ||
        !Array.isArray(game.log) || game.log.length > 30 || !game.log.every(entry =>
          entry && typeof entry.text === 'string' && entry.text.length <= 300 && ['turn', 'money', 'event'].includes(entry.kind))) return;
    if (game.phase === 'buy' && (!landmarkIndex(player(game).position) || game.properties[player(game).position])) return;
    if (game.phase === 'roll' && (game.dice !== 0 || game.upgraded || game.lastCard !== null)) return;
    return game;
  } catch {
    return;
  }
}
