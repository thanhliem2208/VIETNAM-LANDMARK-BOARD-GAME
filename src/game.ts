import { board, cards, characters, coastTiles, comboMultiplier, hotelLevel, levels, modes, routes, routeTiles, sideLength, tileName } from './data.ts';
import { rollDieByRank } from './equipment.ts';

export type Mode = keyof typeof modes;
export type Opponent = 'bot' | 'local';
export const playerCounts = [2, 3, 4] as const;
export type PlayerCount = typeof playerCounts[number];
type Player = { gold: number; debt: number; fame: number; position: number; visited: number[]; skill: boolean; eliminated?: true };
type Property = { owner: number; level: number };
type Phase = 'roll' | 'buy' | 'takeover' | 'manage' | 'finished';
export type Log = { text: string; kind: 'turn' | 'money' | 'event' };
export type Game = {
  version: 4;
  mode: Mode;
  opponent: Opponent;
  playerCharacter: 0 | 1;
  tourRules?: true;
  players: Player[];
  properties: (Property | null)[];
  active: number;
  round: number;
  phase: Phase;
  dice: number;
  upgraded: boolean;
  deck: number[];
  lastCard: number | null;
  log: Log[];
};
export type Action = { type: 'roll' | 'buy' | 'takeover' | 'pass' | 'end' } | { type: 'upgrade'; tile: number };
export type Transition = { game: Game; path: number[]; dice: number };

const startingGold = 2200;
const missionFame = 3;
const fameValue = 75;
const tileCount = board.length;

export const character = (game: Game, player: number) => (game.playerCharacter + player) % characters.length;
export const playerName = (game: Game, index: number) => index === 1 && game.opponent === 'bot' ? 'Máy' : 'Người chơi ' + (index + 1);
const extraPlayerColors = ['#9abbff', '#e7a9ed'];
export const playerColor = (game: Game, index: number) => extraPlayerColors[index - 2] ?? characters[character(game, index)].color;
export const player = (game: Game) => game.players[game.active];
export const isBotTurn = (game: Game) => game.opponent === 'bot' && game.active === 1 && game.phase !== 'finished';

export function newGame(mode: Mode = 'quick', opponent: Opponent = 'bot', playerCharacter: 0 | 1 = 0, count: PlayerCount = 2, tourRules = false): Game {
  const traveler = (): Player => ({ gold: startingGold, debt: 0, fame: 0, position: 0, visited: [], skill: false });
  return {
    version: 4, mode, opponent, playerCharacter, players: Array.from({ length: opponent === 'bot' ? 2 : count }, traveler),
    ...(tourRules ? { tourRules: true as const } : {}),
    properties: board.map(() => null), active: 0, round: 1, phase: 'roll', dice: 0, upgraded: false,
    deck: cards.map((_, index) => index), lastCard: null,
    log: [{ text: 'Hành trình bắt đầu!', kind: 'event' }],
  };
}

export function coastCount(game: Game, owner: number) {
  return coastTiles.filter(index => game.properties[index]?.owner === owner).length;
}

const lineTiles = routeTiles.map((tiles, side) => [...tiles, ...coastTiles.filter(index => Math.floor(index / sideLength) === side)]);
export const tourGoals = {
  coast: 'Sở hữu cả 4 điểm biển',
  line: 'Sở hữu toàn bộ địa danh trên một cạnh bàn cờ',
  routes: 'Sở hữu trọn 3 dãy cùng màu',
} as const;

export function collectionProgress(game: Game, owner: number) {
  const owned = (tiles: number[]) => tiles.filter(index => game.properties[index]?.owner === owner).length;
  return {
    coast: coastCount(game, owner),
    lines: lineTiles.map(tiles => ({ owned: owned(tiles), total: tiles.length })),
    routes: routeTiles.filter(tiles => owned(tiles) === tiles.length).length,
  };
}

export function collectionVictory(game: Game) {
  for (const [owner, traveler] of game.players.entries()) {
    if (traveler.eliminated) continue;
    const progress = collectionProgress(game, owner);
    if (progress.coast === coastTiles.length) return { owner, goal: 'coast' } as const;
    if (game.tourRules && progress.lines.some(line => line.owned === line.total)) return { owner, goal: 'line' } as const;
    if (game.tourRules && progress.routes >= 3) return { owner, goal: 'routes' } as const;
  }
}

export function hasCombo(game: Game, index: number) {
  const owner = game.properties[index]?.owner;
  const group = routeTiles[Math.floor(index / sideLength)];
  return owner !== undefined && group.includes(index) && group.every(tile => game.properties[tile]?.owner === owner);
}

export function visitFee(game: Game, index: number, level = game.properties[index]?.level ?? 0) {
  const tile = board[index];
  const property = game.properties[index];
  if (property && game.players[property.owner].eliminated) return 0;
  return tile.kind === 'landmark' ? tile.landmark.tolls[level] * (hasCombo(game, index) ? comboMultiplier : 1) : 0;
}

function propertyValue(index: number, level: number) {
  const tile = board[index];
  return tile.kind === 'landmark' ? tile.landmark.price + tile.landmark.upgrades.slice(0, level).reduce((sum, cost) => sum + cost, 0) : 0;
}

export function takeoverPrice(game: Game) {
  const index = player(game).position;
  const property = game.properties[index];
  if (!game.tourRules || !property || property.owner === game.active || property.level >= hotelLevel || game.players[property.owner].eliminated) return undefined;
  return 2 * propertyValue(index, property.level);
}

export function score(game: Game, index: number) {
  const traveler = game.players[index];
  const assets = game.properties.reduce((total, property, tile) => property?.owner === index ? total + propertyValue(tile, property.level) : total, 0);
  return { assets, total: traveler.gold - traveler.debt + assets + traveler.fame * fameValue };
}

export function standings(game: Game) {
  const champion = collectionVictory(game)?.owner;
  const results = game.players.map((traveler, index) => ({ index, ...score(game, index), eliminated: traveler.eliminated === true }));
  results.sort((a, b) => Number(b.index === champion) - Number(a.index === champion) || Number(a.eliminated) - Number(b.eliminated) || b.total - a.total);
  return results.map((entry, index) => ({
    ...entry,
    rank: entry.eliminated ? null : entry.index === champion ? 1 : results.findIndex(result => result.index !== champion && result.total === entry.total) + 1,
  }));
}

export function winner(game: Game) {
  const [first, second] = standings(game);
  return first.rank === second?.rank ? null : first.index;
}

export const canBuy = (game: Game) => {
  const index = player(game).position;
  const tile = board[index];
  return game.phase === 'buy' && tile.kind === 'landmark' && !game.properties[index] && player(game).gold >= tile.landmark.price;
};

export function upgradePrice(game: Game, index: number) {
  const tile = board[index];
  const property = game.properties[index];
  if (tile?.kind === 'landmark' && !tile.landmark.coast && property && property.level < hotelLevel) return tile.landmark.upgrades[property.level];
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

function endTurn(game: Game) {
  const next = game.players.findIndex((traveler, index) => index > game.active && !traveler.eliminated);
  if (next === -1) {
    if (game.round === modes[game.mode].rounds) {
      game.phase = 'finished';
      return;
    }
    game.round++;
  }
  game.active = next === -1 ? game.players.findIndex(traveler => !traveler.eliminated) : next;
  game.phase = 'roll';
  game.dice = 0;
  game.upgraded = false;
  game.lastCard = null;
}

function charge(game: Game, amount: number, recipient?: number) {
  const traveler = player(game);
  const paid = Math.min(traveler.gold, amount);
  traveler.gold -= paid;
  if (recipient !== undefined) credit(game.players[recipient], game.mode === 'elimination' ? paid : amount);
  if (paid === amount) return;
  if (game.mode === 'elimination') {
    traveler.eliminated = true;
    record(game, playerName(game, game.active) + ' hết khả năng thanh toán.', 'event');
    if (game.players.filter(item => !item.eliminated).length === 1) game.phase = 'finished';
    else {
      game.properties = game.properties.map(property => property?.owner === game.active && property.level < hotelLevel ? null : property);
      endTurn(game);
    }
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
    else if (property.owner !== game.active && !game.players[property.owner].eliminated) {
      let toll = visitFee(game, index);
      if (!traveler.skill && character(game, game.active) === 1) {
        traveler.skill = true;
        toll -= Math.min(toll, 45);
      }
      record(game, name + ' trả phí ' + toll + ' vàng tại ' + tile.landmark.name + (hasCombo(game, index) ? ' (combo ×' + comboMultiplier + ')' : '') + '.', 'money');
      charge(game, toll, property.owner);
      if (game.phase === 'manage' && !traveler.eliminated && takeoverPrice(game) !== undefined) game.phase = 'takeover';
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

export function act(current: Game, action: Action, random = Math.random, diceRank = 0): Transition | null {
  const index = player(current).position;
  const takeover = current.phase === 'takeover' ? takeoverPrice(current) : undefined;
  if (action.type === 'roll' && current.phase !== 'roll' ||
      action.type === 'buy' && !canBuy(current) ||
      action.type === 'takeover' && (takeover === undefined || player(current).gold < takeover) ||
      action.type === 'pass' && current.phase !== 'buy' && current.phase !== 'takeover' ||
      action.type === 'upgrade' && !canUpgrade(current, action.tile) ||
      action.type === 'end' && current.phase !== 'manage') return null;

  const game = structuredClone(current);
  const traveler = player(game);
  const name = playerName(game, game.active);
  const path: number[] = [];
  let dice = 0;
  switch (action.type) {
    case 'roll': {
      const choose = (limit: number) => {
        const value = random();
        if (!Number.isFinite(value) || value < 0 || value >= 1) throw new RangeError('Invalid random value');
        return Math.floor(value * limit);
      };
      dice = diceRank > 0 ? rollDieByRank(diceRank, () => {
        const value = random();
        if (!Number.isFinite(value) || value < 0 || value >= 1) throw new RangeError('Invalid random value');
        return value;
      }) : 1 + choose(6);
      game.dice = dice;
      move(game, dice, path);
      record(game, name + ' tung ' + dice + ', đến ' + tileName(board[traveler.position]) + '.');
      settle(game, path, choose);
      break;
    }
    case 'buy':
    case 'takeover': {
      const tile = board[index];
      if (tile.kind !== 'landmark') return null;
      const previous = game.properties[index];
      const price = action.type === 'buy' ? tile.landmark.price : takeover!;
      traveler.gold -= price;
      traveler.fame++;
      game.properties[index] = { owner: game.active, level: previous?.level ?? 0 };
      game.phase = 'manage';
      if (previous) {
        credit(game.players[previous.owner], price);
        record(game, name + ' mua lại ' + tile.landmark.name + ' từ ' + playerName(game, previous.owner) + ' với giá ' + price + ' vàng.', 'money');
      } else record(game, name + ' mua ' + tile.landmark.name + '.', 'money');
      const victory = collectionVictory(game);
      if (victory) {
        game.phase = 'finished';
        record(game, name + ' chiến thắng! ' + tourGoals[victory.goal] + '.', 'event');
      } else if (hasCombo(game, index)) record(game, name + ' hoàn thành ' + routes[Math.floor(index / sideLength)].name + ', phí ghé thăm ×' + comboMultiplier + '.', 'event');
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
      record(game, name + ' nâng cấp ' + tileName(board[action.tile]) + ' lên cấp ' + property.level + ' · ' + levels[property.level] + '.', 'money');
      break;
    }
    case 'end':
      endTurn(game);
      break;
    default:
      return null;
  }
  return { game, path, dice };
}

export function botAction(game: Game): Action {
  if (game.phase === 'roll') return { type: 'roll' };
  const wallet = player(game).gold;
  if (game.phase === 'buy') {
    const tile = board[player(game).position];
    if (tile.kind !== 'landmark' || !canBuy(game)) return { type: 'pass' };
    if (game.tourRules && collectionVictory(act(game, { type: 'buy' })!.game)?.owner === game.active) return { type: 'buy' };
    return tile.landmark.coast || wallet - tile.landmark.price >= 160 ? { type: 'buy' } : { type: 'pass' };
  }
  if (game.phase === 'takeover') {
    const action = { type: 'takeover' } as const;
    const next = act(game, action)?.game;
    if (next?.phase === 'finished' || (next && player(next).gold >= 450 && hasCombo(next, player(next).position))) return action;
    return { type: 'pass' };
  }
  let best: { tile: number; value: number } | undefined;
  for (const [index, tile] of board.entries()) {
    const property = game.properties[index];
    const cost = upgradePrice(game, index);
    if (tile.kind !== 'landmark' || !property || cost === undefined || !canUpgrade(game, index) || wallet - cost < 300) continue;
    const nearby = game.players.filter((traveler, opponent) => {
      const distance = (index - traveler.position + tileCount) % tileCount;
      return opponent !== game.active && !traveler.eliminated && distance >= 1 && distance <= 6;
    }).length;
    const extraToll = visitFee(game, index, property.level + 1) - visitFee(game, index);
    const value = extraToll * (1 + nearby) / cost;
    if (!best || value > best.value) best = { tile: index, value };
  }
  return best ? { type: 'upgrade', tile: best.tile } : { type: 'end' };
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
  return act(game, action, () => .5);
}

export function restoreGame(raw: string): Game | undefined {
  const integer = (value: unknown, min: number, max = Number.MAX_SAFE_INTEGER): value is number =>
    typeof value === 'number' && Number.isSafeInteger(value) && value >= min && value <= max;
  const landmarkIndex = (value: number) => integer(value, 0, tileCount - 1) && board[value].kind === 'landmark';
  const unique = (list: number[]) => new Set(list).size === list.length;
  try {
    const saved: Omit<Game, 'version'> & { version: number; eliminated?: number | null; collectionMission?: true } = JSON.parse(raw);
    if (!saved || !Array.isArray(saved.players)) return;
    const { version, eliminated, collectionMission, ...data } = saved;
    const game: Game = { ...data, version: 4 };
    if (version === 1) {
      if (game.players.length !== 2 || game.players.some(item => item?.eliminated !== undefined)) return;
      if (eliminated !== null) {
        if (!integer(eliminated, 0, 1) || game.phase !== 'finished' || game.active !== eliminated || !game.players[eliminated]) return;
        game.players[eliminated].eliminated = true;
      }
    } else if (![2, 3, 4].includes(version) || eliminated !== undefined) return;
    if (version < 3) {
      if (!Array.isArray(game.properties) || game.properties.length !== 12 || game.players.some(traveler => !traveler || !integer(traveler.position, 0, 11) || !Array.isArray(traveler.visited) || !traveler.visited.every(index => integer(index, 0, 11)))) return;
      game.properties = [...game.properties, ...Array<null>(tileCount - 12).fill(null)];
    }
    const count = game.players.length;
    if (!Object.hasOwn(modes, game.mode) || !['bot', 'local'].includes(game.opponent) ||
        (game.tourRules !== undefined && (version < 3 || game.tourRules !== true)) ||
        (collectionMission !== undefined && (version !== 2 || collectionMission !== true)) ||
        !playerCounts.some(size => size === count) || (game.opponent === 'bot' && count !== 2) ||
        !integer(game.playerCharacter, 0, 1) || !integer(game.active, 0, count - 1) || !integer(game.round, 1, modes[game.mode].rounds) ||
        !['roll', 'buy', 'takeover', 'manage', 'finished'].includes(game.phase) || !integer(game.dice, 0, 6) || typeof game.upgraded !== 'boolean' ||
        (game.lastCard !== null && !integer(game.lastCard, 0, cards.length - 1)) ||
        !Array.isArray(game.deck) || !unique(game.deck) || !game.deck.every(card => integer(card, 0, cards.length - 1)) ||
        !game.players.every(traveler =>
          traveler && integer(traveler.gold, 0, 100000) && integer(traveler.debt, 0, 100000) && integer(traveler.fame, 0, 1000) &&
          (traveler.eliminated === undefined || traveler.eliminated === true && game.mode === 'elimination' && traveler.gold === 0) &&
          !(traveler.gold && traveler.debt) && integer(traveler.position, 0, tileCount - 1) && typeof traveler.skill === 'boolean' &&
          Array.isArray(traveler.visited) && unique(traveler.visited) && traveler.visited.every(landmarkIndex)) ||
        !Array.isArray(game.properties) || game.properties.length !== tileCount || !game.properties.every((property, index) =>
          property === null || (property && landmarkIndex(index) && integer(property.owner, 0, count - 1) &&
            integer(property.level, 0, version < 4 ? 3 : coastTiles.includes(index) ? 0 : hotelLevel) &&
            (game.phase === 'finished' || !game.players[property.owner].eliminated || property.level === hotelLevel))) ||
        !Array.isArray(game.log) || game.log.length > 30 || !game.log.every(entry =>
          entry && typeof entry.text === 'string' && entry.text.length <= 300 && ['turn', 'money', 'event'].includes(entry.kind))) return;
    const remaining = game.players.filter(traveler => !traveler.eliminated).length;
    if (!remaining || game.phase !== 'finished' && (remaining < 2 || player(game).eliminated)) return;
    if (collectionVictory(game) && game.phase !== 'finished') return;
    if (game.phase === 'buy' && (!landmarkIndex(player(game).position) || game.properties[player(game).position])) return;
    if (game.phase === 'takeover' && (takeoverPrice(game) === undefined || !game.dice || game.upgraded)) return;
    if (game.phase === 'roll' && (game.dice !== 0 || game.upgraded || game.lastCard !== null)) return;
    if (version < 4) for (const index of coastTiles) {
      const property = game.properties[index];
      if (!property?.level) continue;
      const owner = game.players[property.owner];
      const tile = board[index];
      if (!owner.eliminated && tile.kind === 'landmark') credit(owner, propertyValue(index, property.level) - tile.landmark.price);
      property.level = 0;
    }
    return game;
  } catch {
    return;
  }
}
