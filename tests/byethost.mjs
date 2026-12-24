import assert from 'node:assert/strict';
import { randomBytes } from 'node:crypto';

const base = new URL(process.argv[2] ?? 'http://127.0.0.1:4180/');
let cookie = '';
async function request(scope, route, { body, token, code, status = 200 } = {}) {
  const url = new URL('api/index.php', base);
  url.searchParams.set(scope, route);
  if (code) url.searchParams.set('code', code);
  const response = await fetch(url, {
    method: body === undefined ? 'GET' : 'POST',
    headers: { ...(body === undefined ? {} : { 'Content-Type': 'application/json' }), ...(cookie ? { Cookie: cookie } : {}), ...(token ? { 'X-Room-Token': token } : {}) },
    body: body === undefined ? undefined : JSON.stringify(body),
    signal: AbortSignal.timeout(10000),
  });
  const result = await response.json();
  assert.equal(response.status, status, JSON.stringify({ scope, route, result }));
  const session = response.headers.get('set-cookie');
  if (session) cookie = session.split(';')[0];
  return result;
}

assert.equal(await request('account', 'profile'), null);
await request('room', 'create', { body: {}, status: 401 });
const login = { name: 'test_' + randomBytes(6).toString('hex'), password: randomBytes(18).toString('hex') };
await request('account', 'register', { body: { ...login, displayName: '   ' }, status: 400 });
const registered = await request('account', 'register', { body: { ...login, displayName: 'Người chơi thử' } });
assert.equal(registered.coins, 300);
assert.equal(registered.displayName, 'Người chơi thử');
assert.equal((await request('account', 'daily', { body: {} })).coins, 310);
assert.equal((await request('account', 'daily', { body: {} })).coins, 310);
await request('account', 'logout', { body: {} });
assert.equal((await request('account', 'login', { body: login })).coins, 310);
const ticket = randomBytes(16).toString('hex');
const begin = { body: { ticket, amount: 200 } };
assert.equal((await request('account', 'begin', begin)).profile.coins, 110);
assert.equal((await request('account', 'begin', begin)).profile.coins, 110);
const finish = { body: { ticket, won: true } };
assert.equal((await request('account', 'match', finish)).coins, 510);
assert.equal((await request('account', 'match', finish)).matches, 1);
assert.equal((await request('account', 'claim', { body: { id: 'first_win' } })).coins, 550);
await request('account', 'claim', { body: { id: 'first_win' }, status: 409 });

const host = await request('room', 'create', { body: { capacity: 2, mode: 'quick', budget: 2, duration: 30, tour: true } });
const code = host.room.code;
const guest = await request('room', 'join', { body: { code } });
assert.deepEqual(guest.room.names, ['Người chơi thử', 'Người chơi thử']);
assert(!Object.hasOwn(guest.room, 'accounts'));
await request('room', 'start', { body: { code }, token: guest.token, status: 403 });
const started = await request('room', 'start', { body: { code }, token: host.token });
assert.equal(started.room.game.players.length, 2);
const action = { code, revision: started.room.revision, action: { type: 'roll' } };
await request('room', 'action', { body: action, token: guest.token, status: 409 });
const rolled = await request('room', 'action', { body: action, token: host.token });
assert(rolled.room.move.dice >= 1 && rolled.room.move.dice <= 6);
await request('room', 'action', { body: action, token: host.token, status: 409 });
const status = await request('room', 'status', { code, token: guest.token });
assert.deepEqual(status.room.game, rolled.room.game);
assert(!Object.hasOwn(status.room, 'members'));
await request('room', 'leave', { body: { code }, token: host.token });
const remaining = await request('room', 'status', { code, token: guest.token });
assert.equal(remaining.room.game.phase, 'finished');
assert.equal(remaining.room.game.players[0].withdrawn, true);
await request('room', 'leave', { body: { code }, token: guest.token });
await request('room', 'status', { code, token: guest.token, status: 404 });
console.log('PHP/MySQL account, wager, room authorization and turn synchronization passed.');
