import assert from 'node:assert/strict';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import { createServer } from 'vite';
import { accounts } from '../server/accounts.ts';

test('accounts grant 300 starter coins, +10 daily, achievements and wager matches', async () => {
  const directory = await mkdtemp(join(tmpdir(), 'heritage-account-'));
  const server = await createServer({ configFile: false, plugins: [accounts(directory)], server: { host: '127.0.0.1', port: 0 } });
  await server.listen(0);
  const address = server.httpServer!.address();
  assert.ok(address && typeof address !== 'string');
  const url = 'http://127.0.0.1:' + address.port + '/api/account/';
  let cookie = '';
  const request = (route: string, body?: object) => fetch(url + route, {
    method: body ? 'POST' : 'GET',
    headers: { Cookie: cookie, 'Content-Type': 'application/json' },
    body: body && JSON.stringify(body),
  });
  try {
    assert.equal(await (await request('profile')).json(), null);
    const credentials = { name: 'tester', password: 'heritage123' };
    assert.equal((await request('register', credentials)).status, 400);
    assert.equal((await request('register', { ...credentials, displayName: '    ' })).status, 400);
    assert.equal((await request('register', { ...credentials, displayName: 'a'.repeat(33) })).status, 400);
    const registration = await request('register', { ...credentials, displayName: '  Minh Ánh  ' });
    assert.equal(registration.status, 200);
    cookie = registration.headers.get('set-cookie')!.split(';')[0];
    const profile = await registration.json();
    assert.equal(profile.displayName, 'Minh Ánh');
    assert.equal(profile.coins, 300);
    assert.deepEqual(profile.owned, ['scout', 'guide', 'fox', 'rabbit', 'ivory', 'pet_pup']);
    assert.equal(profile.pet, 'pet_pup');
    assert.equal((await request('equip', { kind: 'avatar', id: 'pilot' })).status, 403);
    assert.equal((await request('buy', { kind: 'avatar', id: 'dragon' })).status, 403);
    assert.equal((await request('buy', { kind: 'avatar', id: 'trunks' })).status, 409);
    assert.equal((await request('claim', { id: 'first_match' })).status, 403);
    assert.equal((await (await request('daily', {})).json()).coins, 310);
    assert.equal((await (await request('daily', {})).json()).coins, 310);
    assert.equal((await (await request('wager', { amount: 50 })).json()).coins, 260);
    const won = await (await request('match', { won: true, wager: 50 })).json();
    assert.equal(won.coins, 360);
    assert.equal(won.wins, 1);
    assert.equal(won.matches, 1);
    const claimed = await (await request('claim', { id: 'first_match' })).json();
    assert.equal(claimed.coins, 380);
    assert.equal((await request('claim', { id: 'first_match' })).status, 409);
    const bought = await Promise.all([request('buy', { kind: 'dice', id: 'lacquer' }), request('buy', { kind: 'dice', id: 'lacquer' })]);
    for (const response of bought) assert.equal((await response.json()).coins, 130);
    await request('logout', {});
    assert.equal(await (await request('profile')).json(), null);
    assert.equal((await request('login', { ...credentials, password: 'wrong_password' })).status, 401);
    const login = await request('login', credentials);
    assert.equal(login.status, 200);
    const saved = await login.json();
    assert.equal(saved.displayName, 'Minh Ánh');
    assert.equal(saved.dice, 'lacquer');
    assert.equal(saved.coins, 130);
  } finally {
    await server.close();
    await rm(directory, { recursive: true, force: true });
  }
});
