import assert from 'node:assert/strict';
import test from 'node:test';
import { board, landmarks, modes } from '../src/data.ts';
import { act, actPractice, botAction, canUpgrade, newGame, practiceAction, restoreGame, score, winner } from '../src/game.ts';
import type { Action, Game } from '../src/game.ts';

function step(game: Game, action: Action, random = () => 0) {
  const transition = act(game, action, random);
  assert.ok(transition);
  return transition;
}

test('roll, purchase, reject repeated actions and collect upgraded toll', () => {
  const initial = newGame('quick', 'local');
  assert.equal(act(initial, { type: 'buy' }), null);
  let { game, path } = step(initial, { type: 'roll' });
  assert.deepEqual(path, [1]);
  assert.equal(game.dice, 1);
  assert.equal(game.players[0].gold, 1560);
  assert.equal(initial.players[0].gold, 1500);
  assert.equal(act(game, { type: 'roll' }), null);
  const broke = structuredClone(game);
  broke.players[0].gold = 0;
  assert.equal(act(broke, { type: 'buy' }), null);
  game = step(game, { type: 'buy' }).game;
  assert.equal(game.players[0].gold, 1560 - landmarks.halong.price);
  assert.equal(act(game, { type: 'buy' }), null);
  game = step(game, { type: 'upgrade', tile: 1 }).game;
  assert.equal(canUpgrade(game, 1), false);
  assert.equal(score(game, 0).assets, landmarks.halong.price + landmarks.halong.upgrades[0]);
  game = step(game, { type: 'end' }).game;
  game = step(game, { type: 'roll' }).game;
  assert.deepEqual(game.players.map(player => player.gold), [1210, 1430]);
  assert.equal(act(game, { type: 'upgrade', tile: 1 }), null);
  assert.equal(act(game, { type: 'upgrade', tile: 999 }), null);
  game.active = 0;
  game.upgraded = false;
  game = step(game, { type: 'upgrade', tile: 1 }).game;
  game.upgraded = false;
  game = step(game, { type: 'upgrade', tile: 1 }).game;
  game.upgraded = false;
  assert.equal(canUpgrade(game, 1), false);
  assert.equal(game.properties[1]?.level, 3);
});

test('card movement can cross start, settle destination and award a mission once', () => {
  const initial = newGame();
  initial.players[0].position = 1;
  initial.players[0].visited = [4, 7];
  initial.deck = [5];
  const { game, path } = step(initial, { type: 'roll' });
  assert.deepEqual(path, [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 0, 1]);
  assert.equal(game.players[0].position, 1);
  assert.equal(game.players[0].gold, 1760);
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
      game.players[0].position = 11;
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
      let game = newGame(mode, seed % 2 ? 'local' : 'bot');
      let remaining = modes[mode].rounds * 8;
      while (game.phase !== 'finished' && remaining-- > 0) {
        game = step(game, botAction(game), random).game;
        assert.deepEqual(restoreGame(JSON.stringify(game)), game);
        for (const traveler of game.players) assert.ok(traveler.position >= 0 && traveler.position < board.length);
      }
      assert.equal(game.phase, 'finished');
    }
  }
});

test('practice guides purchase, upgrade and toll, then stops before the next round', () => {
  const initial = newGame();
  assert.equal(actPractice(initial, { type: 'end' }), null);
  const roll = actPractice(initial, { type: 'roll' });
  assert.ok(roll);
  assert.deepEqual(roll.path, [1]);
  assert.equal(actPractice(roll.game, { type: 'pass' }), null);
  let game = roll.game;
  const actions: Action[] = [{ type: 'buy' }, { type: 'upgrade', tile: 1 }, { type: 'end' }, { type: 'roll' }, { type: 'end' }];
  for (const action of actions) {
    assert.deepEqual(practiceAction(game), action);
    const transition = actPractice(game, action);
    assert.ok(transition);
    game = transition.game;
  }
  assert.equal(practiceAction(game), null);
  assert.equal(actPractice(game, { type: 'roll' }), null);
  assert.deepEqual(game.properties[1], { owner: 0, level: 1 });
  assert.deepEqual(game.players.map(traveler => traveler.gold), [1210, 1430]);
  assert.deepEqual(initial, newGame());
});
