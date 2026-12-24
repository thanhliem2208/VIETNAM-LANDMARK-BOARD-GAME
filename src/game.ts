import { board, budgets, budgetTiers, cards, characters, coastTiles, comboMultiplier, durationTiers, hotelLevel, jailTile, levels, modes, routes, routeTiles, sideLength, stationTiles, tileName, utilityTiles, wonderLevel } from './data.ts';
import type { BudgetTier, MatchDuration } from './data.ts';
import { rollDieByRank } from './equipment.ts';

export type Mode = keyof typeof modes;
export type Opponent = 'bot' | 'local';
export type BotDifficulty = 'easy' | 'normal' | 'hard';
export const botDifficulties = {
  easy: 'Dễ',
  normal: 'Thường',
  hard: 'Khó',
} as const;
export const playerCounts = [2, 3, 4] as const;
export type PlayerCount = typeof playerCounts[number];
type Player = { gold: number; debt: number; fame: number; position: number; visited: number[]; skill: boolean; jailed?: number; jailCards?: number; eliminated?: true; withdrawn?: true };
type Property = { owner: number; level: number };
type Phase = 'roll' | 'buy' | 'takeover' | 'festival' | 'airport' | 'manage' | 'finished';
export type Log = { text: string; kind: 'turn' | 'money' | 'event' };
export type Game = {
  version: 6;
  mode: Mode;
  budget: BudgetTier;
  duration?: MatchDuration;
  endsAt?: number;
  opponent: Opponent;
  botDifficulty?: BotDifficulty;
  playerCharacter: 0 | 1;
  tourRules?: true;
  players: Player[];
  properties: (Property | null)[];
  festivalTile?: number | null;
  active: number;
  round: number;
  phase: Phase;
  dice: number;
  dicePair?: [number, number];
  doubles?: number;
  upgraded: boolean;
  deck: number[];
  lastCard: number | null;
  log: Log[];
};
export type Action = { type: 'roll' | 'takeover' | 'pass' | 'end' | 'wait-jail' | 'pay-bail' | 'use-jail-card' } | { type: 'buy'; level?: number } | { type: 'upgrade' | 'festival' | 'fly'; tile: number };
export type Transition = { game: Game; path: number[]; dice: number; dicePair?: [number, number] };

const missionFame = 3;
const fameValue = 75;
const jailFine = 100;
const tileCount = board.length;
const maxFestivalMultiplier = 6;

export const moneyScale = (game: Game) => budgets[game.budget].scale;
export const scaledMoney = (game: Game, amount: number) => Math.round(amount * moneyScale(game));
export const goBonus = (game: Game) => scaledMoney(game, board[0].kind === 'start' ? board[0].amount : 200);
export const bailPrice = (game: Game) => scaledMoney(game, jailFine);
export const tilePrice = (game: Game, index: number) => {
  const tile = board[index];
  return tile?.kind === 'landmark' ? scaledMoney(game, tile.landmark.price) : 0;
};

export const character = (game: Game, player: number) => (game.playerCharacter + player) % characters.length;
export const playerName = (game: Game, index: number) => index === 1 && game.opponent === 'bot' ? 'Máy' : 'Người chơi ' + (index + 1);
const extraPlayerColors = ['#e67e00', '#c2185b'];
export const playerColor = (game: Game, index: number) => extraPlayerColors[index - 2] ?? characters[character(game, index)].color;
export const player = (game: Game) => game.players[game.active];
export const isBotTurn = (game: Game) => game.opponent === 'bot' && game.active === 1 && game.phase !== 'finished';

export function newGame(mode: Mode = 'quick', opponent: Opponent = 'bot', playerCharacter: 0 | 1 = 0, count: PlayerCount = 2, tourRules = false, budget: BudgetTier = 2, botDifficulty: BotDifficulty = 'normal', duration: MatchDuration = 30): Game {
  const traveler = (): Player => ({ gold: budgets[budget].start, debt: 0, fame: 0, position: 0, visited: [], skill: false });
  return {
    version: 6, mode, budget, duration, endsAt: Date.now() + duration * 60_000, opponent, ...(opponent === 'bot' ? { botDifficulty } : {}), playerCharacter, players: Array.from({ length: opponent === 'bot' ? 2 : count }, traveler),
    ...(tourRules ? { tourRules: true as const } : {}),
    properties: board.map(() => null), active: 0, round: 1, phase: 'roll', dice: 0, upgraded: false,
    deck: cards.map((_, index) => index), lastCard: null,
    log: [{ text: 'Hành trình bắt đầu!', kind: 'event' }],
  };
}

export function coastCount(game: Game, owner: number) {
  return coastTiles.filter(index => game.properties[index]?.owner === owner).length;
}

const lineTiles = [0, 1, 2, 3].map(side => board.flatMap((tile, index) =>
  Math.floor(index / sideLength) === side && tile.kind === 'landmark' ? [index] : []));
export const tourGoals = {
  coast: 'Sở hữu cả 4 điểm biển',
  line: 'Sở hữu toàn bộ bất động sản trên một cạnh bàn cờ',
  routes: 'Sở hữu trọn 3 nhóm màu',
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
  const tile = board[index];
  const owner = game.properties[index]?.owner;
  if (tile?.kind !== 'landmark' || owner === undefined) return false;
  if (tile.landmark.category === 'station') return stationTiles.every(t => game.properties[t]?.owner === owner);
  if (tile.landmark.category === 'utility') return utilityTiles.every(t => game.properties[t]?.owner === owner);
  if (tile.landmark.group === undefined) return false;
  const group = routeTiles[tile.landmark.group];
  return group.every(t => game.properties[t]?.owner === owner);
}

export function festivalBonus(game: Game, index: number, level = game.properties[index]?.level ?? 0) {
  const owner = game.properties[index]?.owner;
  const tile = board[index];
  const coast = tile?.kind === 'landmark' && tile.landmark.coast;
  const conditions = [
    level >= 2,
    level >= hotelLevel,
    level >= wonderLevel,
    owner !== undefined && (coast ? coastCount(game, owner) >= 2 : hasCombo(game, index)),
    owner !== undefined && game.players[owner].visited.length >= 3,
  ];
  const combo = tile?.kind === 'landmark' && tile.landmark.group !== undefined && hasCombo(game, index) ? comboMultiplier : 1;
  return Math.min(maxFestivalMultiplier, combo * (1 + conditions.filter(Boolean).length));
}

export function visitFee(game: Game, index: number, level = game.properties[index]?.level ?? 0, festival = game.festivalTile === index) {
  const tile = board[index];
  const property = game.properties[index];
  if (tile?.kind !== 'landmark') return 0;
  if (property && game.players[property.owner].eliminated) return 0;
  const rawToll = level >= wonderLevel
    ? Math.round((tile.landmark.tolls[hotelLevel] ?? 0) * 1.65)
    : (tile.landmark.tolls[level] ?? 0);
  const base = tile.landmark.category === 'station'
    ? tile.landmark.tolls[Math.max(0, Math.min(3, stationTiles.filter(t => property && game.properties[t]?.owner === property.owner).length - 1))]
    : tile.landmark.category === 'utility'
    ? (game.dice > 0 ? game.dice * 10 * Math.max(1, utilityTiles.filter(t => property && game.properties[t]?.owner === property.owner).length) : tile.landmark.tolls[Math.max(0, Math.min(1, utilityTiles.filter(t => property && game.properties[t]?.owner === property.owner).length - 1))])
    : rawToll;
  const multiplier = festival ? festivalBonus(game, index, level)
    : tile.landmark.group !== undefined && hasCombo(game, index) ? comboMultiplier : 1;
  return scaledMoney(game, base * multiplier);
}

export function landingFee(game: Game, index: number) {
  const property = game.properties[index];
  if (!property || property.owner === game.active) return 0;
  const toll = visitFee(game, index);
  const discount = !player(game).skill && character(game, game.active) === 1 ? scaledMoney(game, 45) : 0;
  return Math.max(0, toll - discount);
}

export const canHostFestival = (game: Game, index: number) =>
  game.phase === 'festival' && board[index]?.kind === 'landmark' && game.properties[index]?.owner === game.active;

export const canFlyTo = (game: Game, index: number) =>
  game.phase === 'airport' && board[index]?.kind === 'landmark';

function propertyValue(game: Game, index: number, level: number) {
  const tile = board[index];
  if (tile.kind !== 'landmark') return 0;
  const base = tile.landmark.price
    + tile.landmark.upgrades.slice(0, Math.min(level, hotelLevel)).reduce((sum, cost) => sum + cost, 0)
    + (level >= wonderLevel ? Math.round(tile.landmark.price * 0.65) : 0);
  return scaledMoney(game, base);
}

export function takeoverPrice(game: Game) {
  const index = player(game).position;
  const property = game.properties[index];
  if (!game.tourRules || !property || property.owner === game.active || property.level >= hotelLevel || game.players[property.owner].eliminated) return undefined;
  return 2 * propertyValue(game, index, property.level);
}

export function score(game: Game, index: number) {
  const traveler = game.players[index];
  const assets = game.properties.reduce((total, property, tile) => property?.owner === index ? total + propertyValue(game, tile, property.level) : total, 0);
  return { assets, total: traveler.gold - traveler.debt + assets + traveler.fame * scaledMoney(game, fameValue) };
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

export function buyPrice(game: Game, index: number, level = 0) {
  const tile = board[index];
  if (tile?.kind !== 'landmark') return 0;
  const maxLvl = maxBuyLevel(game, index);
  const clamped = Math.max(0, Math.min(maxLvl, level));
  const base = tile.landmark.price + tile.landmark.upgrades.slice(0, clamped).reduce((sum, cost) => sum + cost, 0);
  return scaledMoney(game, base);
}

export function maxBuyLevel(game: Game, index: number) {
  const tile = board[index];
  if (tile?.kind !== 'landmark' || tile.landmark.coast || tile.landmark.category === 'station' || tile.landmark.category === 'utility') return 0;
  return game.round === 1 ? Math.min(3, hotelLevel - 1) : 3;
}

export const canBuy = (game: Game, level = 0) => {
  const index = player(game).position;
  const tile = board[index];
  if (game.phase !== 'buy' || tile.kind !== 'landmark' || game.properties[index]) return false;
  if (!Number.isInteger(level) || level < 0 || level > maxBuyLevel(game, index)) return false;
  return player(game).gold >= buyPrice(game, index, level);
};

export function upgradePrice(game: Game, index: number) {
  const tile = board[index];
  const property = game.properties[index];
  if (tile?.kind === 'landmark' && !tile.landmark.coast && tile.landmark.category !== 'station' && tile.landmark.category !== 'utility' && property && property.level < wonderLevel) {
    const cost = property.level === hotelLevel ? Math.round(tile.landmark.price * 0.65) : tile.landmark.upgrades[property.level];
    return scaledMoney(game, cost);
  }
  return undefined;
}

export function canUpgrade(game: Game, index: number) {
  const cost = upgradePrice(game, index);
  return game.phase === 'manage'
    && game.round >= 2
    && player(game).position === index
    && !game.upgraded
    && game.properties[index]?.owner === game.active
    && cost !== undefined
    && player(game).gold >= cost;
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

function endTurn(game: Game, forceEnd = false) {
  if (!forceEnd && (game.doubles ?? 0) > 0 && !player(game).eliminated && !player(game).jailed && game.phase !== 'finished') {
    game.phase = 'roll';
    game.dice = 0;
    delete game.dicePair;
    game.upgraded = false;
    game.lastCard = null;
    record(game, playerName(game, game.active) + ' được tung tiếp do ra cặp đôi!', 'event');
    return;
  }
  delete game.doubles;
  const next = game.players.findIndex((traveler, index) => index > game.active && !traveler.eliminated);
  if (next === -1 && game.round >= modes[game.mode].rounds) {
    game.phase = 'finished';
    record(game, 'Đã hoàn thành ' + game.round + ' vòng. Xếp hạng theo tổng điểm.', 'event');
    return;
  }
  if (next === -1) game.round++;
  game.active = next === -1 ? game.players.findIndex(traveler => !traveler.eliminated) : next;
  if (game.festivalTile != null && game.properties[game.festivalTile]?.owner === game.active) {
    record(game, 'Lễ hội tại ' + tileName(board[game.festivalTile]) + ' đã kết thúc.', 'event');
    game.festivalTile = null;
  }
  game.phase = 'roll';
  game.dice = 0;
  delete game.dicePair;
  game.upgraded = false;
  game.lastCard = null;
}

export function skipTimedTurn(current: Game) {
  if (current.phase === 'finished') return current;
  const game = structuredClone(current);
  record(game, playerName(game, game.active) + ' hết thời gian lượt.', 'event');
  endTurn(game, true);
  return game;
}

export function withdrawPlayer(current: Game, seat: number): Game {
  if (current.phase === 'finished' || current.players[seat].eliminated) return current;
  const game = structuredClone(current);
  game.players[seat].eliminated = true;
  game.players[seat].withdrawn = true;
  game.properties = game.properties.map(property => property?.owner === seat ? null : property);
  if (game.festivalTile != null && !game.properties[game.festivalTile]) game.festivalTile = null;
  record(game, playerName(game, seat) + ' đã rút lui. Các ô sở hữu được mở bán lại.', 'event');
  if (game.players.filter(traveler => !traveler.eliminated).length === 1) {
    game.phase = 'finished';
    record(game, 'Ván kết thúc vì chỉ còn một người chơi.', 'event');
  } else if (game.active === seat) {
    endTurn(game);
  } else if (game.phase === 'takeover' && takeoverPrice(game) === undefined) {
    game.phase = 'manage';
  }
  return game;
}

function charge(game: Game, amount: number, recipient?: number) {
  const traveler = player(game);
  const paid = Math.min(traveler.gold, amount);
  traveler.gold = Math.max(0, traveler.gold - paid);
  if (recipient !== undefined) credit(game.players[recipient], paid);
  if (paid === amount) return;
  if (game.mode === 'elimination') {
    traveler.eliminated = true;
    if (game.festivalTile != null && game.properties[game.festivalTile]?.owner === game.active) game.festivalTile = null;
    record(game, playerName(game, game.active) + ' hết khả năng thanh toán.', 'event');
    if (game.players.filter(item => !item.eliminated).length === 1) game.phase = 'finished';
    else {
      game.properties = game.properties.map(property => property?.owner === game.active && property.level < hotelLevel ? null : property);
      endTurn(game);
    }
  } else {
    traveler.debt += amount - paid;
    record(game, playerName(game, game.active) + ' đã trả ' + paid.toLocaleString('vi-VN') + 'đ, phát sinh ' + (amount - paid).toLocaleString('vi-VN') + 'đ nợ.', 'money');
  }
}

function sendToJail(game: Game, path: number[]) {
  const traveler = player(game);
  traveler.position = jailTile;
  traveler.jailed = 1;
  path.push(jailTile);
  record(game, playerName(game, game.active) + ' bị đưa vào Nhà tù!', 'event');
}

function move(game: Game, steps: number, path: number[]) {
  const traveler = player(game);
  for (let step = 0; step < steps; step++) {
    traveler.position = (traveler.position + 1) % tileCount;
    path.push(traveler.position);
    if (traveler.position === 0) {
      const start = board[0];
      if (start.kind !== 'start') throw new Error('Missing starting tile');
      const bonus = goBonus(game);
      credit(traveler, bonus);
      record(game, playerName(game, game.active) + ' qua Bắt đầu, +' + bonus.toLocaleString('vi-VN') + 'đ.', 'money');
    }
  }
}

function drawCard(game: Game, deckType: 'chance' | 'chest', choose: (limit: number) => number, path: number[]) {
  const traveler = player(game);
  const matching = game.deck.filter(idx => cards[idx]?.deck === deckType);
  if (!matching.length) {
    const refill = cards.flatMap((c, idx) => c.deck === deckType ? [idx] : []);
    game.deck.push(...refill);
    matching.push(...refill);
  }
  const picked = matching[choose(matching.length)];
  const deckPos = game.deck.indexOf(picked);
  if (deckPos !== -1) game.deck.splice(deckPos, 1);
  const card = cards[picked];
  game.lastCard = picked;
  record(game, card.name + ': ' + card.description, 'event');
  if (card.fame) traveler.fame += card.fame;
  if (card.gold !== undefined) {
    const amount = scaledMoney(game, card.gold);
    if (amount > 0) credit(traveler, amount);
    else charge(game, -amount);
  }
  if (card.jail) {
    sendToJail(game, path);
  } else if (card.jailCard) {
    traveler.jailCards = (traveler.jailCards ?? 0) + 1;
    record(game, playerName(game, game.active) + ' nhận được 1 Thẻ ra tù miễn phí!', 'event');
  } else if (card.goal !== undefined) {
    const index = traveler.position;
    move(game, (card.goal - index + tileCount) % tileCount, path);
    settle(game, path, choose);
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
      const bonus = scaledMoney(game, 60);
      credit(traveler, bonus);
      record(game, name + ' nhận ' + bonus.toLocaleString('vi-VN') + 'đ từ kỹ năng khám phá.', 'money');
    }
    const property = game.properties[index];
    if (!property) game.phase = 'buy';
    else if (property.owner !== game.active && !game.players[property.owner].eliminated) {
      const toll = landingFee(game, index);
      if (!traveler.skill && character(game, game.active) === 1) {
        traveler.skill = true;
      }
      const combo = hasCombo(game, index) && tile.landmark.group !== undefined ? ' (combo ×' + comboMultiplier + ')' : '';
      const bonus = game.festivalTile === index ? ' (hệ số lễ hội tổng ×' + festivalBonus(game, index) + ')' : combo;
      record(game, name + ' trả phí ' + toll.toLocaleString('vi-VN') + 'đ tại ' + tile.landmark.name + bonus + '.', 'money');
      charge(game, toll, property.owner);
      if (game.phase === 'manage' && !traveler.eliminated && takeoverPrice(game) !== undefined) game.phase = 'takeover';
    }
  } else if (tile.kind === 'chance') {
    drawCard(game, 'chance', choose, path);
  } else if (tile.kind === 'chest') {
    drawCard(game, 'chest', choose, path);
  } else if (tile.kind === 'fee') {
    const tax = scaledMoney(game, tile.amount);
    record(game, name + ' đóng ' + tax.toLocaleString('vi-VN') + 'đ ' + tile.name.toLowerCase() + '.', 'money');
    charge(game, tax);
  } else if (tile.kind === 'airport') {
    game.phase = 'airport';
    record(game, name + ' đến Sân bay, hãy chọn địa danh muốn bay tới.', 'event');
  } else if (tile.kind === 'festival') {
    const reward = scaledMoney(game, tile.amount);
    traveler.fame++;
    credit(traveler, reward);
    const ownsAny = game.properties.some(property => property?.owner === game.active);
    if (ownsAny) game.phase = 'festival';
    record(game, tile.name + ': ' + name + ' nhận ' + reward.toLocaleString('vi-VN') + 'đ' + (ownsAny ? ', hãy chọn địa danh tổ chức lễ hội.' : '.'), 'money');
  }
}

export function act(current: Game, action: Action, random = Math.random, diceRank = 0): Transition | null {
  const index = player(current).position;
  const takeover = current.phase === 'takeover' ? takeoverPrice(current) : undefined;
  if (action.type === 'roll' && current.phase !== 'roll' ||
      action.type === 'pay-bail' && (current.phase !== 'roll' || !player(current).jailed || player(current).gold < bailPrice(current)) ||
      action.type === 'use-jail-card' && (current.phase !== 'roll' || !player(current).jailed || !(player(current).jailCards ?? 0)) ||
      action.type === 'wait-jail' && (current.phase !== 'roll' || !player(current).jailed) ||
      action.type === 'buy' && !canBuy(current, action.level ?? 0) ||
      action.type === 'takeover' && (takeover === undefined || player(current).gold < takeover) ||
      action.type === 'pass' && current.phase !== 'buy' && current.phase !== 'takeover' && current.phase !== 'festival' && current.phase !== 'airport' ||
      action.type === 'upgrade' && !canUpgrade(current, action.tile) ||
      action.type === 'festival' && !canHostFestival(current, action.tile) ||
      action.type === 'fly' && !canFlyTo(current, action.tile) ||
      action.type === 'end' && current.phase !== 'manage') return null;

  const game = structuredClone(current);
  const traveler = player(game);
  const name = playerName(game, game.active);
  const path: number[] = [];
  let dice = 0;
  let dicePair: [number, number] | undefined;
  switch (action.type) {
    case 'roll': {
      const choose = (limit: number) => {
        const value = random();
        if (!Number.isFinite(value) || value < 0 || value >= 1) throw new RangeError('Invalid random value');
        return Math.floor(value * limit);
      };
      const rollSingle = () => diceRank > 0 ? rollDieByRank(diceRank, () => {
        const value = random();
        if (!Number.isFinite(value) || value < 0 || value >= 1) throw new RangeError('Invalid random value');
        return value;
      }) : 1 + choose(6);
      const die1 = rollSingle();
      const die2 = rollSingle();
      dice = die1 + die2;
      dicePair = [die1, die2];
      game.dice = dice;
      game.dicePair = dicePair;
      if (traveler.jailed) {
        if (die1 === die2) {
          delete traveler.jailed;
          delete game.doubles;
          record(game, name + ' tung đôi ' + die1 + '-' + die2 + ', được ra tù!', 'event');
          move(game, dice, path);
          record(game, name + ' tiến ' + dice + ' bước đến ' + tileName(board[traveler.position]) + '.');
          settle(game, path, choose);
        } else if (traveler.jailed >= 3) {
          const fine = bailPrice(game);
          charge(game, fine);
          delete traveler.jailed;
          delete game.doubles;
          record(game, name + ' đã hết 3 lượt tung đôi (' + die1 + '-' + die2 + '), bắt buộc nộp ' + fine.toLocaleString('vi-VN') + 'đ và ra tù!', 'money');
          move(game, dice, path);
          record(game, name + ' tiến ' + dice + ' bước đến ' + tileName(board[traveler.position]) + '.');
          settle(game, path, choose);
        } else {
          const attempt = traveler.jailed;
          traveler.jailed = attempt + 1;
          record(game, name + ' tung ' + die1 + ' và ' + die2 + ' (lượt ' + attempt + '/3, không trùng), tiếp tục ở trong Nhà tù.', 'event');
          endTurn(game, true);
        }
        break;
      }
      if (die1 === die2) {
        const streak = (game.doubles ?? 0) + 1;
        if (streak >= 3) {
          delete game.doubles;
          sendToJail(game, path);
          record(game, name + ' tung đôi 3 lần liên tiếp (' + die1 + '-' + die2 + '), vào thẳng Nhà tù!', 'event');
          endTurn(game, true);
          break;
        }
        game.doubles = streak;
        record(game, name + ' tung đôi ' + die1 + '-' + die2 + ' (lần ' + streak + '), được tung tiếp sau khi xong ô này.', 'event');
      } else {
        delete game.doubles;
      }
      move(game, dice, path);
      record(game, name + ' tung ' + die1 + ' + ' + die2 + ' = ' + dice + ', đến ' + tileName(board[traveler.position]) + '.');
      settle(game, path, choose);
      break;
    }
    case 'pay-bail': {
      const fine = bailPrice(game);
      charge(game, fine);
      delete traveler.jailed;
      record(game, name + ' đóng ' + fine.toLocaleString('vi-VN') + 'đ để ra tù.', 'money');
      break;
    }
    case 'use-jail-card': {
      const left = (traveler.jailCards ?? 0) - 1;
      if (left > 0) traveler.jailCards = left;
      else delete traveler.jailCards;
      delete traveler.jailed;
      record(game, name + ' dùng Thẻ ra tù miễn phí!', 'event');
      break;
    }
    case 'wait-jail':
      delete traveler.jailed;
      record(game, name + ' nghỉ một lượt để ra tù.', 'event');
      endTurn(game);
      break;
    case 'buy':
    case 'takeover': {
      const tile = board[index];
      if (tile.kind !== 'landmark') return null;
      const previous = game.properties[index];
      const targetLevel = action.type === 'buy' ? Math.max(0, Math.min(maxBuyLevel(game, index), action.level ?? 0)) : (previous?.level ?? 0);
      const price = action.type === 'buy' ? buyPrice(game, index, targetLevel) : takeover!;
      traveler.gold -= price;
      traveler.fame += action.type === 'buy' ? 1 + targetLevel : 1;
      game.properties[index] = { owner: game.active, level: targetLevel };
      if (previous && game.festivalTile === index) game.festivalTile = null;
      game.phase = 'manage';
      game.upgraded = true;
      if (previous) {
        credit(game.players[previous.owner], price);
        record(game, name + ' mua lại ' + tile.landmark.name + ' từ ' + playerName(game, previous.owner) + ' với giá ' + price.toLocaleString('vi-VN') + 'đ.', 'money');
      } else record(game, name + ' mua ' + tile.landmark.name + (targetLevel > 0 ? ' (cấp ' + targetLevel + ' · ' + levels[targetLevel] + ')' : '') + '.', 'money');
      const victory = collectionVictory(game);
      if (victory) {
        game.phase = 'finished';
        record(game, name + ' chiến thắng! ' + tourGoals[victory.goal] + '.', 'event');
      } else {
        if (hasCombo(game, index) && tile.landmark.group !== undefined) {
          record(game, name + ' hoàn thành ' + routes[tile.landmark.group].name + ', phí ghé thăm ×' + comboMultiplier + '.', 'event');
        }
        endTurn(game);
      }
      break;
    }
    case 'pass':
      endTurn(game);
      break;
    case 'festival':
      game.festivalTile = action.tile;
      game.phase = 'manage';
      record(game, name + ' tổ chức lễ hội tại ' + tileName(board[action.tile]) + ' (phí ghé thăm ×' + festivalBonus(game, action.tile) + ').', 'event');
      break;
    case 'fly': {
      const choose = (limit: number) => {
        const value = random();
        if (!Number.isFinite(value) || value < 0 || value >= 1) throw new RangeError('Invalid random value');
        return Math.floor(value * limit);
      };
      traveler.position = action.tile;
      path.push(action.tile);
      record(game, name + ' bay đến ' + tileName(board[action.tile]) + '.', 'event');
      settle(game, path, choose);
      break;
    }
    case 'upgrade': {
      const property = game.properties[action.tile];
      const cost = upgradePrice(game, action.tile);
      if (!property || cost === undefined) return null;
      traveler.gold -= cost;
      traveler.fame++;
      property.level++;
      game.upgraded = true;
      record(game, name + ' nâng cấp ' + tileName(board[action.tile]) + ' lên cấp ' + property.level + ' · ' + levels[property.level] + '.', 'money');
      endTurn(game);
      break;
    }
    case 'end':
      endTurn(game);
      break;
    default:
      return null;
  }
  return { game, path, dice, ...(dicePair ? { dicePair } : {}) };
}

export function finishByTimeout(current: Game): Game {
  const game = structuredClone(current);
  if (game.phase !== 'finished') {
    game.phase = 'finished';
    record(game, 'Hết thời gian! Xếp hạng theo tổng giá trị tài sản.', 'event');
  }
  return game;
}

export function botAction(game: Game): Action {
  if (game.phase === 'roll') {
    const traveler = player(game);
    if (traveler.jailed) {
      if ((traveler.jailCards ?? 0) > 0) return { type: 'use-jail-card' };
      if (traveler.gold >= bailPrice(game) * 2) return { type: 'pay-bail' };
    }
    return { type: 'roll' };
  }
  const wallet = player(game).gold;
  const diff: BotDifficulty = game.botDifficulty ?? 'normal';
  const buyReserve = diff === 'easy' ? 450 : diff === 'hard' ? 40 : 160;
  const upgradeReserve = diff === 'easy' ? 700 : diff === 'hard' ? 120 : 300;
  const takeoverReserve = diff === 'easy' ? 950 : diff === 'hard' ? 180 : 450;
  if (game.phase === 'buy') {
    const pos = player(game).position;
    const tile = board[pos];
    if (tile.kind !== 'landmark' || !canBuy(game, 0)) return { type: 'pass' };
    if (game.tourRules && collectionVictory(act(game, { type: 'buy', level: 0 })!.game)?.owner === game.active) return { type: 'buy', level: 0 };
    const maxLvl = maxBuyLevel(game, pos);
    let chosenLevel = 0;
    for (let lvl = maxLvl; lvl >= 1; lvl--) {
      if (canBuy(game, lvl) && wallet - buyPrice(game, pos, lvl) >= scaledMoney(game, buyReserve + 120)) {
        chosenLevel = lvl;
        break;
      }
    }
    return tile.landmark.coast || (diff !== 'easy' && tile.landmark.category === 'station') || wallet - buyPrice(game, pos, chosenLevel) >= scaledMoney(game, buyReserve)
      ? { type: 'buy', level: chosenLevel }
      : { type: 'pass' };
  }
  if (game.phase === 'festival') {
    let best: { tile: number; fee: number } | undefined;
    for (const [index, property] of game.properties.entries()) {
      if (property?.owner !== game.active) continue;
      const fee = visitFee(game, index, undefined, true);
      if (!best || (diff === 'easy' ? fee < best.fee : fee > best.fee)) best = { tile: index, fee };
    }
    return best ? { type: 'festival', tile: best.tile } : { type: 'pass' };
  }
  if (game.phase === 'airport') {
    const candidates = board.flatMap((tile, index) => tile.kind === 'landmark' ? [{ tile, index }] : []);
    const unowned = candidates.filter(({ tile, index }) => !game.properties[index] && tile.kind === 'landmark' && wallet >= tilePrice(game, index));
    if (diff === 'easy') return unowned.length ? { type: 'fly', tile: unowned[0].index } : { type: 'pass' };
    const coastPick = unowned.find(({ tile }) => tile.kind === 'landmark' && tile.landmark.coast);
    if (coastPick) return { type: 'fly', tile: coastPick.index };
    if (unowned.length) return { type: 'fly', tile: unowned[0].index };
    const ownUpgradable = candidates.find(({ index }) => game.properties[index]?.owner === game.active && upgradePrice(game, index) !== undefined);
    return ownUpgradable ? { type: 'fly', tile: ownUpgradable.index } : { type: 'pass' };
  }
  if (game.phase === 'takeover') {
    const action = { type: 'takeover' } as const;
    const next = act(game, action)?.game;
    if (next && (winner(next) === game.active && next.phase === 'finished' || diff !== 'easy' && next.players[game.active].gold >= scaledMoney(game, takeoverReserve) && (hasCombo(next, player(game).position) || diff === 'hard'))) return action;
    return { type: 'pass' };
  }
  let best: { tile: number; value: number } | undefined;
  for (const [index, tile] of board.entries()) {
    const property = game.properties[index];
    const cost = upgradePrice(game, index);
    if (tile.kind !== 'landmark' || !property || cost === undefined || !canUpgrade(game, index) || wallet - cost < scaledMoney(game, upgradeReserve)) continue;
    const nearby = game.players.filter((traveler, opponent) => {
      const distance = (index - traveler.position + tileCount) % tileCount;
      return opponent !== game.active && !traveler.eliminated && distance >= 1 && distance <= 6;
    }).length;
    const extraToll = visitFee(game, index, property.level + 1) - visitFee(game, index);
    const value = extraToll * (1 + nearby * (diff === 'hard' ? 1.5 : 1)) / cost;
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
    const saved = JSON.parse(raw) as Game;
    if (!saved || saved.version !== 6 || !Array.isArray(saved.players) || !budgetTiers.includes(saved.budget)) return;
    const count = saved.players.length;
    if (!Object.hasOwn(modes, saved.mode) || !['bot', 'local'].includes(saved.opponent) ||
        (saved.botDifficulty !== undefined && !Object.hasOwn(botDifficulties, saved.botDifficulty)) ||
        (saved.duration !== undefined && !durationTiers.includes(saved.duration)) ||
        (saved.endsAt !== undefined && (typeof saved.endsAt !== 'number' || !Number.isFinite(saved.endsAt))) ||
        (saved.tourRules !== undefined && saved.tourRules !== true) ||
        !playerCounts.some(size => size === count) || (saved.opponent === 'bot' && count !== 2) ||
        !integer(saved.playerCharacter, 0, 1) || !integer(saved.active, 0, count - 1) || !integer(saved.round, 1, 1000) ||
        !['roll', 'buy', 'takeover', 'festival', 'airport', 'manage', 'finished'].includes(saved.phase) || !integer(saved.dice, 0, 12) || typeof saved.upgraded !== 'boolean' ||
        (saved.dicePair !== undefined && (!Array.isArray(saved.dicePair) || saved.dicePair.length !== 2 || !integer(saved.dicePair[0], 1, 6) || !integer(saved.dicePair[1], 1, 6))) ||
        (saved.doubles !== undefined && !integer(saved.doubles, 1, 2)) ||
        (saved.festivalTile !== undefined && saved.festivalTile !== null && !landmarkIndex(saved.festivalTile)) ||
        (saved.lastCard !== null && !integer(saved.lastCard, 0, cards.length - 1)) ||
        !Array.isArray(saved.deck) || !unique(saved.deck) || !saved.deck.every(card => integer(card, 0, cards.length - 1)) ||
        !saved.players.every(traveler =>
          traveler && integer(traveler.gold, 0) && integer(traveler.debt, 0) && integer(traveler.fame, 0) &&
          (traveler.jailed === undefined || integer(traveler.jailed, 1, 3)) &&
          (traveler.jailCards === undefined || integer(traveler.jailCards, 0, 10)) &&
          (traveler.withdrawn === undefined || traveler.withdrawn === true && traveler.eliminated === true && saved.opponent === 'local') &&
          (traveler.eliminated === undefined || traveler.eliminated === true && (traveler.withdrawn || saved.mode === 'elimination' && traveler.gold === 0)) &&
          !(traveler.gold && traveler.debt) && integer(traveler.position, 0, tileCount - 1) && typeof traveler.skill === 'boolean' &&
          Array.isArray(traveler.visited) && unique(traveler.visited) && traveler.visited.every(landmarkIndex)) ||
        !Array.isArray(saved.properties) || saved.properties.length !== tileCount || !saved.properties.every((property, index) => {
          if (property === null) return true;
          const tile = board[index];
          const maxLevel = tile?.kind === 'landmark' && (tile.landmark.coast || tile.landmark.category === 'station' || tile.landmark.category === 'utility') ? 0 : wonderLevel;
          return property && landmarkIndex(index) && integer(property.owner, 0, count - 1) && !saved.players[property.owner].withdrawn &&
            integer(property.level, 0, maxLevel) &&
            (saved.phase === 'finished' || !saved.players[property.owner].eliminated || property.level >= hotelLevel);
        }) ||
        !Array.isArray(saved.log) || saved.log.length > 30 || !saved.log.every(entry =>
          entry && typeof entry.text === 'string' && entry.text.length <= 300 && ['turn', 'money', 'event'].includes(entry.kind))) return;
    const remaining = saved.players.filter(traveler => !traveler.eliminated).length;
    if (!remaining || saved.phase !== 'finished' && (remaining < 2 || player(saved).eliminated)) return;
    if (collectionVictory(saved) && saved.phase !== 'finished') return;
    if (saved.phase === 'buy' && (!landmarkIndex(player(saved).position) || saved.properties[player(saved).position])) return;
    if (saved.phase === 'takeover' && (takeoverPrice(saved) === undefined || !saved.dice || saved.upgraded)) return;
    if (saved.phase === 'roll' && (saved.dice !== 0 || saved.upgraded || saved.lastCard !== null)) return;
    return saved;
  } catch {
    return;
  }
}
