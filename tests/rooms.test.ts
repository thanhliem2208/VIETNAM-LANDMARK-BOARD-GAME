import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import { createAccountMiddleware } from '../server/accounts.ts';
import { createRoomMiddleware } from '../server/rooms.ts';
import type { RoomView } from '../server/rooms.ts';

test('room seats authorize one shared turn, reconnect and recover from timeout', async t => {
  let now = 1_900_000_000_000;
  const directory = await mkdtemp(join(tmpdir(), 'heritage-rooms-'));
  const { middleware, close } = createAccountMiddleware(directory, createRoomMiddleware(() => now));
  const server = createServer((req, res) => void middleware(req, res, () => res.writeHead(404).end()));
  await new Promise<void>(resolve => server.listen(0, '127.0.0.1', resolve));
  t.after(async () => {
    await new Promise<void>((resolve, reject) => server.close(error => error ? reject(error) : resolve()));
    close();
    await rm(directory, { recursive: true, force: true });
  });
  const address = server.address();
  assert.ok(address && typeof address === 'object');
  const base = 'http://127.0.0.1:' + address.port + '/api/';
  const register = async (name: string, displayName: string) => {
    const response = await fetch(base + 'account/register', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, password: 'heritage123', displayName }),
    });
    assert.equal(response.status, 200);
    return response.headers.get('set-cookie')!.split(';')[0];
  };
  const hostCookie = await register('host', 'Minh Ánh');
  const guestCookie = await register('guest', 'Quốc Anh');
  let guest = '';
  const request = async (route: string, token?: string, body?: object, cookie = route === 'join' || token === guest ? guestCookie : hostCookie) => {
    const response = await fetch(base + 'room/' + route, {
      method: body ? 'POST' : 'GET',
      headers: { Cookie: cookie, ...(token ? { Authorization: 'Bearer ' + token } : {}), ...(body ? { 'Content-Type': 'application/json' } : {}) },
      body: body ? JSON.stringify(body) : undefined,
    });
    return { status: response.status, body: await response.json() as { room: RoomView; token?: string } };
  };

  assert.equal((await request('create', undefined, {}, '')).status, 401);
  assert.equal((await request('create', undefined, { capacity: 1 })).status, 400);
  const created = await request('create', undefined, { capacity: 2, budget: 2, duration: 30, mode: 'quick' });
  assert.equal(created.status, 200);
  assert.equal(created.body.room.game, null);
  assert.equal(created.body.room.turnEndsAt, 0);
  const { code } = created.body.room;
  const host = created.body.token;
  const status = 'status?code=' + code;
  assert.equal((await request('start', host, { code })).status, 409);
  const joined = await request('join', undefined, { code });
  assert.ok(joined.body.token);
  guest = joined.body.token;
  assert.deepEqual(joined.body.room.names, ['Minh Ánh', 'Quốc Anh']);
  assert.equal((await request(status, host, undefined, guestCookie)).status, 401);
  assert.notEqual(host, guest);
  assert.deepEqual(joined.body.room.seats, [0, 1]);
  assert.equal(joined.body.room.game, null);
  assert.equal((await request(status, host)).body.room.game, null);
  assert.equal((await request(status)).status, 401);
  assert.equal((await request('join', undefined, { code })).status, 409);
  assert.equal((await request('start', guest, { code })).status, 403);
  const started = await request('start', host, { code });
  assert.equal(started.status, 200);
  assert.equal(started.body.room.game?.phase, 'roll');
  assert.ok(started.body.room.turnEndsAt > now);
  const { revision } = started.body.room;
  const action = { code, revision, action: { type: 'roll' } };
  assert.equal((await request('action', guest, action)).status, 409);
  assert.equal((await request('action', host, { code, revision, action: { type: 'buy', level: 0.5 } })).status, 400);
  const rolls = await Promise.all([request('action', host, action), request('action', host, action)]);
  const accepted = rolls.find(result => result.status === 200);
  assert.ok(accepted);
  assert.deepEqual(rolls.map(result => result.status).sort(), [200, 409]);
  const guestView = await request(status, guest);
  assert.equal(guestView.body.token, undefined);
  assert.deepEqual(guestView.body.room.game, accepted.body.room.game);
  assert.deepEqual(guestView.body.room.move, accepted.body.room.move);

  now += 90_000;
  const afterTimeout = await request(status, guest);
  assert.equal(afterTimeout.body.room.game?.active, 1);
  assert.equal(afterTimeout.body.room.game?.phase, 'roll');
  assert.equal((await request('leave', host, { code })).status, 200);
  const transferred = await request(status, guest);
  assert.equal(transferred.body.room.host, 1);
  assert.deepEqual(transferred.body.room.seats, [1]);
  assert.equal(transferred.body.room.game?.players[0].withdrawn, true);
  assert.equal(transferred.body.room.game?.phase, 'finished');
  assert.equal((await request(status, host)).status, 401);
  assert.equal((await request('join', undefined, { code })).status, 200);
  assert.equal((await request('start', guest, { code })).body.room.game?.phase, 'roll');
  now += 30 * 60_000;
  assert.equal((await request(status, guest)).body.room.game?.phase, 'finished');
});
