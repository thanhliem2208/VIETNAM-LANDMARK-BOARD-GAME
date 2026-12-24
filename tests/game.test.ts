import assert from 'node:assert/strict';
import test from 'node:test';
import { board, boardPosition, budgets, coastTiles, jailTile, landmarkGroups, landmarks, modes, routeTiles, stationTiles, utilityTiles } from '../src/data.ts';
import { act, botAction, canUpgrade, collectionVictory, goBonus, hasCombo, landingFee, newGame, restoreGame, scaledMoney, score, standings, takeoverPrice, tilePrice, visitFee, winner, withdrawPlayer } from '../src/game.ts';
import type { Action, Game } from '../src/game.ts';

function step(game: Game, action: Action, random = () => 0) {
  const transition = act(game, action, random);
  assert.ok(transition);
  return transition;
}

function rollPair(d1: number, d2: number) {
  const seq = [(d1 - 1) / 6, (d2 - 1) / 6];
  let idx = 0;
  return () => seq[idx++ % seq.length];
}

test('40-tile board has exact requested composition and unique positions', () => {
  assert.equal(board.length, 40);
  assert.equal(new Set(board.map((_, index) => boardPosition(index).join(','))).size, 40);
  assert.equal(board.filter(tile => tile.kind === 'landmark').length, 28);
  assert.equal(stationTiles.length, 4);
  assert.equal(utilityTiles.length, 2);
  assert.equal(coastTiles.length, 4);
  assert.equal(board.filter(tile => tile.kind === 'chance').length, 3);
  assert.equal(board.filter(tile => tile.kind === 'chest').length, 3);
  assert.equal(board.filter(tile => tile.kind === 'fee').length, 2);
  assert.equal(board[0].kind, 'start');
  assert.equal(board[10].kind, 'jail');
  assert.equal(board[20].kind, 'festival');
  assert.equal(board[30].kind, 'airport');
  assert.deepEqual(
    landmarkGroups.flatMap(group => group.tiles).sort((a, b) => a - b),
    board.flatMap((tile, index) => tile.kind === 'landmark' ? [index] : []),
  );
});

test('budget tiers 2M, 5M and 10M scale start, GO, purchase and toll consistently', () => {
  for (const tier of [2, 5, 10] as const) {
    const game = newGame('quick', 'local', 0, 2, false, tier);
    const scale = budgets[tier].scale;
    assert.equal(game.players[0].gold, budgets[tier].start);
    assert.equal(goBonus(game), 200 * scale);
    assert.equal(tilePrice(game, 24), landmarks.hue.price * scale);
    assert.equal(visitFee(game, 24), landmarks.hue.tolls[0] * scale);
    assert.deepEqual(restoreGame(JSON.stringify(game)), game);
  }
});

test('roll, purchase, reject repeated actions and collect upgraded toll', () => {
  const initial = newGame('quick', 'local');
  const scale = budgets[2].scale;
  initial.players[0].position = initial.players[1].position = 21;
  assert.equal(act(initial, { type: 'buy' }), null);
  let { game, path } = step(initial, { type: 'roll' }, rollPair(1, 2));
  assert.deepEqual(path, [22, 23, 24]);
  assert.equal(game.dice, 3);
  assert.deepEqual(game.dicePair, [1, 2]);
  assert.equal(game.players[0].gold, budgets[2].start + 60 * scale);
  game = step(game, { type: 'buy' }).game;
  assert.equal(game.players[0].gold, budgets[2].start + 60 * scale - landmarks.hue.price * scale);
  assert.equal(game.active, 1);
  assert.equal(act(game, { type: 'buy' }), null);
  game = step(game, { type: 'roll' }, rollPair(1, 2)).game;
  assert.equal(game.players[1].gold, budgets[2].start - (landmarks.hue.tolls[0] - 45) * scale);
  game = step(game, { type: 'end' }).game;
  game.players[0].position = 21;
  game = step(game, { type: 'roll' }, rollPair(1, 2)).game;
  game = step(game, { type: 'upgrade', tile: 24 }).game;
  assert.equal(canUpgrade(game, 24), false);
  assert.equal(score(game, 0).assets, (landmarks.hue.price + landmarks.hue.upgrades[0]) * scale);
  game.players[1].position = 21;
  game = step(game, { type: 'roll' }, rollPair(1, 2)).game;
  assert.equal(game.players[1].gold, budgets[2].start - (landmarks.hue.tolls[0] - 45 + landmarks.hue.tolls[1]) * scale);
  assert.equal(act(game, { type: 'upgrade', tile: 24 }), null);
  assert.equal(act(game, { type: 'upgrade', tile: 999 }), null);
  for (const level of [2, 3, 4, 5]) {
    game = step(game, { type: 'end' }).game;
    game.players[0].position = game.players[1].position = 21;
    game = step(game, { type: 'roll' }, rollPair(1, 2)).game;
    game = step(game, { type: 'upgrade', tile: 24 }).game;
    assert.equal(game.properties[24]?.level, level);
    game = step(game, { type: 'roll' }, rollPair(1, 2)).game;
  }
  game = step(game, { type: 'end' }).game;
  game.players[0].position = 21;
  game = step(game, { type: 'roll' }, rollPair(1, 2)).game;
  assert.equal(canUpgrade(game, 24), false);
  assert.equal(visitFee(game, 24), Math.round(landmarks.hue.tolls[4] * 1.65) * scale);
  assert.deepEqual(restoreGame(JSON.stringify(game)), game);
});

test('stations and utilities scale visit fee by owned count', () => {
  const game = newGame('quick', 'local');
  game.properties[stationTiles[0]] = { owner: 0, level: 0 };
  assert.equal(visitFee(game, stationTiles[0]), scaledMoney(game, 50));
  game.properties[stationTiles[1]] = { owner: 0, level: 0 };
  assert.equal(visitFee(game, stationTiles[0]), scaledMoney(game, 100));
  game.properties[stationTiles[2]] = { owner: 0, level: 0 };
  game.properties[stationTiles[3]] = { owner: 0, level: 0 };
  assert.equal(visitFee(game, stationTiles[0]), scaledMoney(game, 400));
  assert.equal(hasCombo(game, stationTiles[0]), true);

  game.properties[utilityTiles[0]] = { owner: 1, level: 0 };
  game.dice = 5;
  assert.equal(visitFee(game, utilityTiles[0]), scaledMoney(game, 50));
  game.properties[utilityTiles[1]] = { owner: 1, level: 0 };
  assert.equal(visitFee(game, utilityTiles[0]), scaledMoney(game, 100));
});

test('hosting and flying are free, while festival toll scales with fulfilled conditions', () => {
  const initial = newGame('quick', 'local');
  initial.properties[24] = { owner: 0, level: 0 };
  initial.players[0].position = 17;
  initial.players[1].position = 21;
  initial.players[1].skill = true;
  const landedFestival = step(initial, { type: 'roll' }, rollPair(1, 2)).game;
  assert.equal(landedFestival.phase, 'festival');
  const standardFee = visitFee(landedFestival, 24);
  assert.equal(visitFee(landedFestival, 24, undefined, true), standardFee);
  landedFestival.players[0].visited = [1, 3, 24];
  assert.equal(visitFee(landedFestival, 24, undefined, true), standardFee * 2);
  landedFestival.properties[24]!.level = 2;
  assert.equal(visitFee(landedFestival, 24, undefined, true), visitFee(landedFestival, 24) * 3);
  for (const index of routeTiles.find(group => group.includes(24))!) landedFestival.properties[index] ??= { owner: 0, level: 0 };
  const festivalFee = scaledMoney(landedFestival, landmarks.hue.tolls[2] * 6);
  assert.equal(visitFee(landedFestival, 24, undefined, true), festivalFee);
  const hosted = step(landedFestival, { type: 'festival', tile: 24 }).game;
  assert.equal(hosted.festivalTile, 24);
  assert.equal(hosted.players[0].gold, landedFestival.players[0].gold);
  assert.equal(visitFee(hosted, 24), festivalFee);
  assert.deepEqual(restoreGame(JSON.stringify(hosted)), hosted);
  let expired = step(hosted, { type: 'end' }).game;
  expired = step(expired, { type: 'roll' }, rollPair(1, 2)).game;
  assert.equal(expired.players[1].gold, hosted.players[1].gold - festivalFee);
  assert.equal(expired.players[0].gold, hosted.players[0].gold + festivalFee);
  expired = step(expired, { type: 'end' }).game;
  assert.equal(expired.festivalTile, null);

  const airportGame = newGame('quick', 'local');
  airportGame.players[0].position = 28;
  airportGame.players[0].skill = true;
  const landedAirport = step(airportGame, { type: 'roll' }).game;
  assert.equal(landedAirport.phase, 'airport');
  const flew = step(landedAirport, { type: 'fly', tile: 6 }).game;
  assert.equal(flew.players[0].position, 6);
  assert.equal(flew.players[0].gold, landedAirport.players[0].gold);
  assert.equal(flew.phase, 'buy');
  assert.deepEqual(restoreGame(JSON.stringify(flew)), flew);
});

test('jail rules: doubles escape, non-doubles stay, pay bail scales with budget, and chance jail card frees', () => {
  const initial = newGame('quick', 'local', 0, 2, false, 5);
  initial.players[0].position = 5;
  initial.players[0].skill = true;
  initial.deck = [4];
  const jailed = step(initial, { type: 'roll' }).game;
  assert.equal(jailed.players[0].position, jailTile);
  assert.equal(jailed.players[0].jailed, 1);
  assert.equal(jailed.players[0].gold, budgets[5].start);

  jailed.phase = 'roll';
  jailed.dice = 0;
  delete jailed.dicePair;
  const stayed = step(jailed, { type: 'roll' }, rollPair(1, 2)).game;
  assert.equal(stayed.players[0].jailed, 2);
  assert.equal(stayed.players[0].position, jailTile);
  assert.equal(stayed.active, 1);

  const thirdTry = structuredClone(jailed);
  thirdTry.players[0].jailed = 3;
  const forcedOut = step(thirdTry, { type: 'roll' }, rollPair(1, 2)).game;
  assert.equal(forcedOut.players[0].jailed, undefined);
  assert.equal(forcedOut.players[0].gold, budgets[5].start - scaledMoney(thirdTry, 100));
  assert.equal(forcedOut.players[0].position, jailTile + 3);
  assert.equal(forcedOut.doubles, undefined);

  const rentCheck = structuredClone(jailed);
  rentCheck.properties[24] = { owner: 0, level: 0 };
  rentCheck.active = 1;
  rentCheck.players[1].position = 21;
  rentCheck.players[1].skill = true;
  const paidRentToJailed = step(rentCheck, { type: 'roll' }, rollPair(1, 2)).game;
  assert.equal(paidRentToJailed.players[0].gold, budgets[5].start + scaledMoney(rentCheck, landmarks.hue.tolls[0]));

  const freedByDouble = step(jailed, { type: 'roll' }, () => 0).game;
  assert.equal(freedByDouble.players[0].jailed, undefined);
  assert.equal(freedByDouble.doubles, undefined);
  assert.equal(freedByDouble.players[0].gold, budgets[5].start);
  assert.equal(freedByDouble.players[0].position, jailTile + 2);

  const paidBail = step(jailed, { type: 'pay-bail' }).game;
  assert.equal(paidBail.players[0].jailed, undefined);
  assert.equal(paidBail.players[0].gold, budgets[5].start - scaledMoney(jailed, 100));
  assert.equal(paidBail.phase, 'roll');

  const cardGame = newGame('quick', 'local');
  cardGame.players[0].position = 5;
  cardGame.deck = [6];
  const gotCard = step(cardGame, { type: 'roll' }).game;
  assert.equal(gotCard.players[0].jailCards, 1);
  gotCard.phase = 'roll';
  gotCard.dice = 0;
  gotCard.lastCard = null;
  delete gotCard.dicePair;
  gotCard.players[0].position = jailTile;
  gotCard.players[0].jailed = 1;
  assert.deepEqual(restoreGame(JSON.stringify(gotCard)), gotCard);
  const usedCard = step(gotCard, { type: 'use-jail-card' }).game;
  assert.equal(usedCard.players[0].jailed, undefined);
  assert.equal(usedCard.players[0].jailCards, undefined);
  assert.equal(usedCard.phase, 'roll');
});

test('tax carries unpaid debt and GO pays it before crediting cash', () => {
  const game = newGame('quick', 'local');
  game.players[0].gold = scaledMoney(game, 30);
  game.players[0].position = board.findIndex(tile => tile.kind === 'fee') - 2;
  const taxed = step(game, { type: 'roll' }).game;
  assert.equal(taxed.players[0].gold, 0);
  assert.equal(taxed.players[0].debt, scaledMoney(game, 170));
  taxed.phase = 'roll';
  taxed.players[0].position = board.length - 2;
  const paid = step(taxed, { type: 'roll' }).game;
  assert.equal(paid.players[0].debt, 0);
  assert.equal(paid.players[0].gold, scaledMoney(game, 30));
});

test('30 seeded matches terminate with valid saves in all three modes', () => {
  for (const mode of ['quick', 'classic', 'elimination'] as const) {
    for (let seed = 1; seed <= 10; seed++) {
      let value = seed;
      const random = () => ((value = (Math.imul(value, 1664525) + 1013904223) >>> 0) / 2 ** 32);
      const tier = seed % 3 === 0 ? 10 : seed % 3 === 1 ? 2 : 5;
      let game = newGame(mode, seed % 2 ? 'local' : 'bot', 0, seed % 3 === 0 ? 2 : seed % 3 === 1 ? 3 : 4, seed > 5, tier);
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

test('Tour wins by three color sets and takeover respects hotels', () => {
  const game = newGame('quick', 'bot', 0, 2, true);
  const tiles = routeTiles.slice(0, 3).flat();
  const last = tiles.at(-1)!;
  const tile = board[last];
  assert.equal(tile.kind, 'landmark');
  if (tile.kind !== 'landmark') return;
  game.phase = 'buy';
  game.active = 1;
  game.players[1].position = last;
  game.players[1].gold = tilePrice(game, last);
  for (const index of tiles.slice(0, -1)) game.properties[index] = { owner: 1, level: 0 };
  const result = step(game, { type: 'buy' }).game;
  assert.equal(result.phase, 'finished');
  assert.equal(winner(result), 1);
  assert.deepEqual(collectionVictory(result), { owner: 1, goal: 'routes' });

  const takeGame = newGame('quick', 'local', 0, 2, true);
  takeGame.properties[24] = { owner: 0, level: 4 };
  takeGame.players[1].position = 22;
  takeGame.active = 1;
  const hitHotel = step(takeGame, { type: 'roll' }).game;
  assert.equal(hitHotel.phase, 'manage');
  assert.equal(takeoverPrice(hitHotel), undefined);
});

test('standings sort by score, share ranks and keep eliminated players last', () => {
  const game = newGame('elimination', 'local', 0, 4);
  game.players[0].gold = 1_000_000;
  game.players[3].gold = 0;
  game.players[3].fame = 30;
  game.players[3].eliminated = true;
  assert.deepEqual(standings(game).map(({ index, rank }) => [index, rank]), [[1, 1], [2, 1], [0, 3], [3, null]]);
  assert.equal(winner(game), null);
  game.players[2].fame = 1;
  assert.equal(winner(game), 2);
});

test('withdrawal releases properties and skips the departed seat before declaring a winner', () => {
  const game = newGame('quick', 'local', 0, 3, true);
  game.active = 1;
  game.properties[24] = { owner: 0, level: 0 };
  game.properties[26] = { owner: 0, level: 4 };
  game.festivalTile = 24;
  game.players[1].position = 21;
  const takeover = step(game, { type: 'roll' }, rollPair(1, 2)).game;
  assert.equal(takeover.phase, 'takeover');
  const withdrawn = withdrawPlayer(takeover, 0);
  assert.equal(withdrawn.phase, 'manage');
  assert.equal(withdrawn.festivalTile, null);
  assert.equal(withdrawn.properties[24], null);
  assert.equal(withdrawn.properties[26], null);
  assert.deepEqual(restoreGame(JSON.stringify(withdrawn)), withdrawn);
  const next = step(withdrawn, { type: 'end' }).game;
  assert.equal(next.active, 2);
  const finished = withdrawPlayer(next, 2);
  assert.equal(finished.phase, 'finished');
  assert.equal(winner(finished), 1);
});

test('airport preview matches the amount charged after the guide discount', () => {
  const game = newGame('classic', 'local', 1);
  game.players[0].position = 28;
  const tile = utilityTiles[0];
  game.properties[tile] = { owner: 1, level: 0 };
  game.properties[utilityTiles[1]] = { owner: 1, level: 0 };
  const airport = step(game, { type: 'roll' }).game;
  assert.equal(airport.phase, 'airport');
  assert.equal(landingFee(airport, tile), 0);
  const arrived = step(airport, { type: 'fly', tile }).game;
  assert.equal(airport.players[0].gold - arrived.players[0].gold, landingFee(airport, tile));
  assert.equal(arrived.players[0].skill, true);
});

test('doubles grant extra turns for 1st and 2nd double, then 3rd double goes straight to jail without GO bonus', () => {
  const initial = newGame('quick', 'local');
  initial.players[0].skill = true;
  let game = step(initial, { type: 'roll' }, rollPair(1, 1)).game;
  assert.equal(game.players[0].position, 2);
  assert.equal(game.doubles, 1);
  game = step(game, { type: 'end' }).game;
  assert.equal(game.active, 0);
  assert.equal(game.phase, 'roll');
  assert.equal(game.doubles, 1);

  game = step(game, { type: 'roll' }, rollPair(2, 2)).game;
  assert.equal(game.players[0].position, 6);
  assert.equal(game.doubles, 2);
  game = step(game, { type: 'pass' }).game;
  assert.equal(game.active, 0);
  assert.equal(game.phase, 'roll');
  assert.equal(game.doubles, 2);

  game.players[0].position = 38;
  const goldBefore = game.players[0].gold;
  const third = step(game, { type: 'roll' }, rollPair(3, 3));
  game = third.game;
  assert.deepEqual(third.path, [jailTile]);
  assert.equal(game.players[0].position, jailTile);
  assert.equal(game.players[0].jailed, 1);
  assert.equal(game.players[0].gold, goldBefore);
  assert.equal(game.doubles, undefined);
  assert.equal(game.active, 1);
  assert.equal(game.phase, 'roll');
});
