import assert from 'node:assert/strict';
import test from 'node:test';
import { board, boardPosition, coastTiles, landmarkGroups, landmarks, modes, routeTiles } from '../src/data.ts';
import { act, actPractice, botAction, canUpgrade, collectionVictory, hasCombo, newGame, practiceAction, restoreGame, score, standings, takeoverPrice, visitFee, winner } from '../src/game.ts';
import type { Action, Game } from '../src/game.ts';

function step(game: Game, action: Action, random = () => 0) {
  const transition = act(game, action, random);
  assert.ok(transition);
  return transition;
}

test('roll, purchase, reject repeated actions and collect upgraded toll', () => {
  const initial = newGame('quick', 'local');
  initial.players[0].position = initial.players[1].position = 3;
  assert.equal(act(initial, { type: 'buy' }), null);
  let { game, path } = step(initial, { type: 'roll' });
  assert.deepEqual(path, [4]);
  assert.equal(game.dice, 1);
  assert.equal(game.players[0].gold, 2260);
  assert.equal(initial.players[0].gold, 2200);
  assert.equal(act(game, { type: 'roll' }), null);
  const broke = structuredClone(game);
  broke.players[0].gold = 0;
  assert.equal(act(broke, { type: 'buy' }), null);
  game = step(game, { type: 'buy' }).game;
  assert.equal(game.players[0].gold, 2260 - landmarks.hue.price);
  assert.equal(act(game, { type: 'buy' }), null);
  game = step(game, { type: 'upgrade', tile: 4 }).game;
  assert.equal(canUpgrade(game, 4), false);
  assert.equal(score(game, 0).assets, landmarks.hue.price + landmarks.hue.upgrades[0]);
  game = step(game, { type: 'end' }).game;
  game = step(game, { type: 'roll' }).game;
  assert.deepEqual(game.players.map(player => player.gold), [1875, 2115]);
  assert.equal(act(game, { type: 'upgrade', tile: 4 }), null);
  assert.equal(act(game, { type: 'upgrade', tile: 999 }), null);
  game.active = 0;
  for (const level of [2, 3, 4]) {
    game.upgraded = false;
    game = step(game, { type: 'upgrade', tile: 4 }).game;
    assert.equal(game.properties[4]?.level, level);
  }
  game.upgraded = false;
  assert.equal(canUpgrade(game, 4), false);
  assert.equal(visitFee(game, 4), 440);
  assert.deepEqual(restoreGame(JSON.stringify(game)), game);
});

test('card movement can cross start, settle destination and award a mission once', () => {
  const initial = newGame();
  initial.players[0].position = 1;
  initial.players[0].visited = [4, 7];
  initial.deck = [5];
  const { game, path } = step(initial, { type: 'roll' });
  assert.deepEqual(path, [...board.slice(2).map((_, index) => index + 2), 0, 1]);
  assert.equal(game.players[0].position, 1);
  assert.equal(game.players[0].gold, 2460);
  assert.equal(game.players[0].fame, 3);
  assert.equal(game.lastCard, 5);
  assert.equal(game.phase, 'buy');
  assert.equal(game.deck.length, 0);
  assert.deepEqual(restoreGame(JSON.stringify(game)), game);
  assert.equal(restoreGame(JSON.stringify({ ...game, properties: [] })), undefined);
  assert.equal(restoreGame(JSON.stringify({ ...game, active: 7 })), undefined);
  assert.equal(restoreGame('{'), undefined);
});

test('classic borrows and repays, elimination ends immediately, ties stay ties', () => {
  for (const mode of ['classic', 'elimination'] as const) {
    const initial = newGame(mode, 'local', 1);
    initial.players[0].gold = 15;
    initial.players[0].position = 4;
    const { game } = step(initial, { type: 'roll' });
    assert.equal(game.players[0].gold, 0);
    if (mode === 'elimination') {
      assert.equal(game.phase, 'finished');
      assert.equal(winner(game), 1);
      assert.equal(act(game, { type: 'roll' }), null);
    } else {
      assert.equal(game.players[0].debt, 85);
      game.players[0].position = board.length - 1;
      game.phase = 'roll';
      const credited = step(game, { type: 'roll' }).game;
      assert.equal(credited.players[0].debt, 0);
      assert.equal(credited.players[0].gold, 115);
    }
  }
  assert.equal(winner(newGame()), null);
});

test('30 seeded matches terminate with valid saves in all three modes', () => {
  for (const mode of ['quick', 'classic', 'elimination'] as const) {
    for (let seed = 1; seed <= 10; seed++) {
      let value = seed;
      const random = () => ((value = (Math.imul(value, 1664525) + 1013904223) >>> 0) / 2 ** 32);
      let game = newGame(mode, seed % 2 ? 'local' : 'bot', 0, seed % 3 === 0 ? 2 : seed % 3 === 1 ? 3 : 4, seed > 5);
      let remaining = modes[mode].rounds * game.players.length * 4;
      while (game.phase !== 'finished' && remaining-- > 0) {
        game = step(game, botAction(game), random).game;
        assert.deepEqual(restoreGame(JSON.stringify(game)), game);
        for (const traveler of game.players) assert.ok(traveler.position >= 0 && traveler.position < board.length);
      }
      assert.equal(game.phase, 'finished');
    }
  }
});

test('four-player elimination advances the round and restores old and new saves', () => {
  const game = newGame('elimination', 'local', 0, 4);
  game.active = 3;
  game.players[3].position = 4;
  game.players[3].gold = 15;
  game.properties[4] = { owner: 3, level: 2 };
  const first = step(game, { type: 'roll' });
  assert.equal(first.dice, 1);
  assert.equal(first.game.dice, 0);
  assert.equal(first.game.active, 0);
  assert.equal(first.game.round, 2);
  assert.equal(first.game.properties[4], null);
  assert.equal(first.game.players[3].eliminated, true);
  assert.deepEqual(restoreGame(JSON.stringify(first.game)), first.game);
  first.game.players[3].fame = 100;
  assert.equal(winner(first.game), null);
  first.game.players[2].fame = 1;
  assert.equal(winner(first.game), 2);

  for (const index of [0, 1]) {
    first.game.players[index].position = 4;
    first.game.players[index].gold = 15;
  }
  const second = step(first.game, { type: 'roll' }).game;
  assert.equal(second.active, 1);
  const finished = step(second, { type: 'roll' }).game;
  assert.equal(finished.phase, 'finished');
  assert.equal(winner(finished), 2);
  assert.deepEqual(restoreGame(JSON.stringify(finished)), finished);

  const old = newGame('elimination', 'local');
  assert.deepEqual(restoreGame(JSON.stringify({ ...old, version: 1, eliminated: null, properties: old.properties.slice(0, 12) })), old);
  old.phase = 'finished';
  old.players[0].gold = 0;
  const restored = restoreGame(JSON.stringify({ ...old, version: 1, eliminated: 0, properties: old.properties.slice(0, 12) }));
  assert.ok(restored);
  assert.equal(winner(restored), 1);
  assert.equal(restoreGame(JSON.stringify({ ...game, opponent: 'bot' })), undefined);
});

test('practice guides purchase, upgrade and toll, then stops before the next round', () => {
  const initial = newGame();
  assert.equal(actPractice(initial, { type: 'end' }), null);
  const roll = actPractice(initial, { type: 'roll' });
  assert.ok(roll);
  assert.deepEqual(roll.path, [1, 2, 3, 4]);
  assert.equal(actPractice(roll.game, { type: 'pass' }), null);
  let game = roll.game;
  const actions: Action[] = [{ type: 'buy' }, { type: 'upgrade', tile: 4 }, { type: 'end' }, { type: 'roll' }, { type: 'end' }];
  for (const action of actions) {
    assert.deepEqual(practiceAction(game), action);
    const transition = actPractice(game, action);
    assert.ok(transition);
    game = transition.game;
  }
  assert.equal(practiceAction(game), null);
  assert.equal(actPractice(game, { type: 'roll' }), null);
  assert.deepEqual(game.properties[4], { owner: 0, level: 1 });
  assert.deepEqual(game.players.map(traveler => traveler.gold), [1875, 2115]);
  assert.deepEqual(initial, newGame());
});

test('standings sort by score, share ranks and keep eliminated players last', () => {
  const game = newGame('elimination', 'local', 0, 4);
  game.players[0].gold = 1000;
  game.players[3].gold = 0;
  game.players[3].fame = 30;
  game.players[3].eliminated = true;
  assert.deepEqual(standings(game).map(({ index, rank }) => [index, rank]), [[1, 1], [2, 1], [0, 3], [3, null]]);
  assert.equal(winner(game), null);
  game.players[2].fame = 1;
  assert.equal(winner(game), 2);
});

test('32-tile board preserves old positions and the fourth coast wins ahead of score', () => {
  assert.equal(board.length, 32);
  assert.equal(new Set(board.map((_, index) => boardPosition(index).join(','))).size, 32);
  assert.equal(coastTiles.length, 4);
  const game = newGame('quick', 'local');
  const old = { ...game, version: 2, collectionMission: true, properties: game.properties.slice(0, 12) };
  old.players[0].position = 7;
  old.properties[7] = { owner: 0, level: 1 };
  const restored = restoreGame(JSON.stringify(old));
  assert.equal(restored?.players[0].position, 7);
  assert.deepEqual(restored?.properties[7], old.properties[7]);
  assert.equal(restored?.properties.length, 32);
  assert.ok(restored && !('collectionMission' in restored));
  game.phase = 'buy';
  game.players[0].position = coastTiles[3];
  game.players[1].gold = 9000;
  for (const coast of coastTiles.slice(0, 3)) game.properties[coast] = { owner: 0, level: 0 };
  const result = step(game, { type: 'buy' }).game;
  assert.equal(result.phase, 'finished');
  assert.equal(winner(result), 0);
  assert.deepEqual(standings(result).map(({ index, rank }) => [index, rank]), [[0, 1], [1, 2]]);
  assert.deepEqual(restoreGame(JSON.stringify(result)), result);
});

test('landmark book lists every purchasable tile exactly once', () => {
  assert.deepEqual(landmarkGroups.flatMap(group => group.tiles).sort((a, b) => a - b),
    board.flatMap((tile, index) => tile.kind === 'landmark' ? [index] : []));
});

test('Tour wins by an entire side or three color sets, with legacy rules and saves intact', () => {
  for (const [goal, tiles] of [
    ['line', [...routeTiles[0], coastTiles[0]]],
    ['routes', routeTiles.slice(0, 3).flat()],
  ] as const) {
    const game = newGame('quick', 'bot', 0, 2, true);
    const last = tiles.at(-1)!;
    const tile = board[last];
    assert.equal(tile.kind, 'landmark');
    if (tile.kind !== 'landmark') continue;
    game.phase = 'buy';
    game.active = 1;
    game.players[1].position = last;
    game.players[1].gold = tile.landmark.price;
    game.players[0].gold = 9000;
    for (const index of tiles.slice(0, -1)) game.properties[index] = { owner: 1, level: 0 };
    assert.deepEqual(restoreGame(JSON.stringify(game)), game);
    assert.deepEqual(botAction(game), { type: 'buy' });
    const result = step(game, { type: 'buy' }).game;
    assert.equal(result.phase, 'finished');
    assert.equal(winner(result), 1);
    assert.deepEqual(collectionVictory(result), { owner: 1, goal });
    assert.deepEqual(restoreGame(JSON.stringify(result)), result);
    assert.equal(restoreGame(JSON.stringify({ ...result, phase: 'manage' })), undefined);
    delete game.tourRules;
    assert.equal(step(game, { type: 'buy' }).game.phase, 'manage');
  }
});

test('Tour takeover charges after the toll, preserves the level and can complete a set', () => {
  const game = newGame('quick', 'bot', 0, 2, true);
  game.active = 1;
  game.players[1].gold = 620;
  game.players[1].position = coastTiles[0] - 1;
  const index = coastTiles[0];
  game.properties[index] = { owner: 0, level: 0 };
  for (const tile of coastTiles.slice(1)) game.properties[tile] = { owner: 1, level: 0 };
  const purchase = { type: 'takeover' } as const;
  assert.equal(act(game, purchase), null);
  const visit = step(game, { type: 'roll' }).game;
  assert.equal(visit.phase, 'takeover');
  assert.equal(takeoverPrice(visit), 600);
  assert.deepEqual(visit.players.map(player => player.gold), [2220, 600]);
  assert.deepEqual(restoreGame(JSON.stringify(visit)), visit);
  assert.equal(restoreGame(JSON.stringify({ ...visit, tourRules: undefined })), undefined);
  assert.equal(step(visit, { type: 'pass' }).game.properties[index]?.owner, 0);
  assert.equal(act({ ...visit, players: [visit.players[0], { ...visit.players[1], gold: 599 }] }, purchase), null);
  assert.deepEqual(botAction(visit), purchase);
  const won = step(visit, purchase).game;
  assert.deepEqual(won.players.map(player => player.gold), [2820, 0]);
  assert.deepEqual(won.properties[index], { owner: 1, level: 0 });
  assert.equal(winner(won), 1);
  assert.equal(act(won, purchase), null);
  assert.deepEqual(restoreGame(JSON.stringify(won)), won);
});

test('hotels survive elimination and block takeovers, while coast upgrades are refunded on migration', () => {
  const game = newGame('elimination', 'local', 0, 3, true);
  game.properties[4] = { owner: 0, level: 4 };
  game.properties[7] = { owner: 2, level: 1 };
  game.properties[1] = { owner: 0, level: 0 };
  game.players[1].position = 3;
  game.active = 1;
  const visit = step(game, { type: 'roll' }).game;
  assert.equal(visit.phase, 'manage');
  assert.equal(act(visit, { type: 'takeover' }), null);
  assert.equal(visit.players[0].gold, 2200 + 440 - 45);
  game.properties[4].level = 3;
  assert.equal(step(game, { type: 'roll' }).game.phase, 'takeover');
  game.properties[4].level = 4;
  game.active = 0;
  game.phase = 'manage';
  assert.equal(canUpgrade(game, 1), false);
  const old = structuredClone(game);
  old.properties[4]!.level = 3;
  old.properties[1]!.level = 2;
  assert.equal(restoreGame(JSON.stringify(old)), undefined);
  const migrated = restoreGame(JSON.stringify({ ...old, version: 3 }));
  assert.equal(migrated?.properties[1]?.level, 0);
  assert.equal(migrated?.players[0].gold, 2480);
  assert.deepEqual(restoreGame(JSON.stringify(migrated)), migrated);
  game.phase = 'roll';
  game.properties[7] = null;
  game.properties[10] = { owner: 0, level: 1 };
  game.players[0].position = 4;
  game.players[0].gold = 0;
  const eliminated = step(game, { type: 'roll' }).game;
  assert.equal(eliminated.players[0].eliminated, true);
  assert.equal(eliminated.properties[10], null);
  assert.deepEqual(eliminated.properties[4], { owner: 0, level: 4 });
  assert.equal(visitFee(eliminated, 4), 0);
  assert.deepEqual(restoreGame(JSON.stringify(eliminated)), eliminated);
});

test('a complete dãy doubles its visit fee, including upgrades, and split ownership breaks it', () => {
  const game = newGame('quick', 'local');
  const [first, last] = routeTiles[0];
  game.properties[first] = { owner: 0, level: 1 };
  assert.equal(hasCombo(game, first), false);
  assert.equal(visitFee(game, first), 130);
  game.phase = 'buy';
  game.players[0].position = last;
  const completed = step(game, { type: 'buy' }).game;
  assert.equal(visitFee(completed, first), 260);
  assert.equal(hasCombo(completed, last), true);
  assert.match(completed.log[0].text, /×2/);
  const opponentTurn = step(completed, { type: 'end' }).game;
  opponentTurn.players[1].position = first - 1;
  opponentTurn.players[1].skill = true;
  const paid = step(opponentTurn, { type: 'roll' }).game;
  assert.equal(paid.players[1].gold, 1940);
  assert.equal(paid.players[0].gold, completed.players[0].gold + 260);
  paid.properties[last] = { owner: 1, level: 0 };
  assert.equal(visitFee(paid, first), 130);
});

test('bot favors an affordable upgrade within reach of its opponent', () => {
  const game = newGame();
  game.phase = 'manage';
  game.active = 1;
  game.properties[4] = { owner: 1, level: 0 };
  game.properties[7] = { owner: 1, level: 0 };
  game.players[0].position = 6;
  assert.deepEqual(botAction(game), { type: 'upgrade', tile: 7 });
  game.players[0].position = 0;
  assert.deepEqual(botAction(game), { type: 'upgrade', tile: 4 });
  game.players[1].gold = 419;
  assert.deepEqual(botAction(game), { type: 'end' });
});
