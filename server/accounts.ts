import { randomBytes, scrypt, timingSafeEqual } from 'node:crypto';
import { mkdirSync } from 'node:fs';
import type { IncomingMessage, ServerResponse } from 'node:http';
import { DatabaseSync } from 'node:sqlite';
import { promisify } from 'node:util';
import type { Plugin } from 'vite';
import { achievements, achievementProgress, dailyCoins, equipment, purchaseRequirement, starterItems, wagerTiers, welcomeCoins } from '../src/equipment.ts';
import type { Profile } from '../src/equipment.ts';
import { createRoomMiddleware } from './rooms.ts';

const derive = promisify(scrypt);
const cookie = 'heritage_session';
const sessionAge = 60 * 60 * 24 * 14;
const day = () => new Date().toISOString().slice(0, 10);
type Account = Omit<Profile, 'daily' | 'owned' | 'claimedAchievements'> & { id: number; display_name: string; password: string; salt: string; claimed: string };

export function createAccountMiddleware(directory = '.game-data', rooms = createRoomMiddleware()) {
  let db: DatabaseSync;
  const attempts = new Map<string, { count: number; expires: number }>();
  const middleware = async (req: IncomingMessage, res: ServerResponse, next: () => void) => {
    const path = req.url?.split('?')[0];
    const roomRequest = path?.startsWith('/api/room/');
    if (!path || !roomRequest && !path.startsWith('/api/account/')) return next();
    const route = path.slice('/api/account/'.length);
    const send = (status: number, body: unknown) => {
      res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
      res.end(JSON.stringify(body));
    };
    const fail = (status: number, message: string) => send(status, { message });
    try {
      if (!db) {
        mkdirSync(directory, { recursive: true });
        db = new DatabaseSync(directory + '/accounts.sqlite');
        db.exec(`
          PRAGMA foreign_keys = ON;
          PRAGMA busy_timeout = 3000;
          CREATE TABLE IF NOT EXISTS accounts (id INTEGER PRIMARY KEY, name TEXT NOT NULL UNIQUE COLLATE NOCASE, display_name TEXT NOT NULL DEFAULT '', salt TEXT NOT NULL, password TEXT NOT NULL, coins INTEGER NOT NULL, avatar TEXT NOT NULL DEFAULT 'scout', dice TEXT NOT NULL DEFAULT 'ivory', pet TEXT NOT NULL DEFAULT 'pet_pup', wins INTEGER NOT NULL DEFAULT 0, matches INTEGER NOT NULL DEFAULT 0, claimed TEXT NOT NULL DEFAULT '');
          CREATE TABLE IF NOT EXISTS sessions (token TEXT PRIMARY KEY, user INTEGER NOT NULL REFERENCES accounts(id), expires INTEGER NOT NULL);
          CREATE TABLE IF NOT EXISTS items (user INTEGER NOT NULL REFERENCES accounts(id), item TEXT NOT NULL, PRIMARY KEY(user, item));
          CREATE TABLE IF NOT EXISTS achievements (user INTEGER NOT NULL REFERENCES accounts(id), id TEXT NOT NULL, PRIMARY KEY(user, id));
        `);
        try { db.exec("ALTER TABLE accounts ADD COLUMN pet TEXT NOT NULL DEFAULT 'pet_pup'"); } catch {}
        try { db.exec("ALTER TABLE accounts ADD COLUMN wins INTEGER NOT NULL DEFAULT 0"); } catch {}
        try { db.exec("ALTER TABLE accounts ADD COLUMN matches INTEGER NOT NULL DEFAULT 0"); } catch {}
        try { db.exec("ALTER TABLE accounts ADD COLUMN display_name TEXT NOT NULL DEFAULT ''"); } catch {}
      }
      const now = Math.floor(Date.now() / 1000);
      const token = req.headers.cookie?.split(';').map(part => part.trim()).find(part => part.startsWith(cookie + '='))?.slice(cookie.length + 1) ?? '';
      const account = db.prepare('SELECT a.* FROM sessions s JOIN accounts a ON a.id = s.user WHERE s.token = ? AND s.expires > ?').get(token, now) as Account | undefined;
      if (roomRequest) {
        if (!account) return send(401, { loginRequired: true, message: 'Bạn cần đăng nhập.' });
        return rooms(req, res, { id: account.id, displayName: account.display_name || account.name });
      }
      const profile = (id: number): Profile => {
        const current = db.prepare('SELECT name, display_name, coins, avatar, dice, pet, wins, matches, claimed FROM accounts WHERE id = ?').get(id) as Pick<Account, 'name' | 'display_name' | 'coins' | 'avatar' | 'dice' | 'pet' | 'wins' | 'matches' | 'claimed'>;
        const owned = [...starterItems, ...db.prepare('SELECT item FROM items WHERE user = ?').all(id).map(row => String(row.item))];
        const claimedAchievements = db.prepare('SELECT id FROM achievements WHERE user = ?').all(id).map(row => String(row.id));
        return { name: current.name, displayName: current.display_name || current.name, coins: current.coins, daily: current.claimed !== day(), avatar: current.avatar, dice: current.dice, pet: current.pet, wins: current.wins, matches: current.matches, owned, claimedAchievements };
      };
      if (req.method === 'GET' && route === 'profile') return send(200, account ? profile(account.id) : null);
      if (req.method !== 'POST' || req.headers['content-type']?.split(';')[0] !== 'application/json' ||
          (req.headers.origin && new URL(req.headers.origin).host !== req.headers.host)) return fail(403, 'Yêu cầu không hợp lệ.');
      let raw = '';
      for await (const chunk of req) {
        raw += chunk.toString();
        if (raw.length > 4096) return fail(413, 'Dữ liệu quá dài.');
      }
      let data: Record<string, unknown>;
      try { data = JSON.parse(raw); if (!data || typeof data !== 'object' || Array.isArray(data)) throw Error(); }
      catch { return fail(400, 'Dữ liệu không hợp lệ.'); }
      const cookieFlags = '; Path=/; HttpOnly; SameSite=Strict' + (req.headers['x-forwarded-proto'] === 'https' ? '; Secure' : '');
      if (route === 'register' || route === 'login') {
        for (const [key, attempt] of attempts) if (attempt.expires <= now) attempts.delete(key);
        const address = req.socket.remoteAddress ?? '';
        const attempt = attempts.get(address) ?? { count: 0, expires: now + 60 };
        if (++attempt.count > 12) return fail(429, 'Bạn đã thử quá nhiều lần. Hãy thử lại sau một phút.');
        attempts.set(address, attempt);
        const name = typeof data.name === 'string' ? data.name.trim() : '';
        const password = data.password;
        if (!/^[a-z0-9_]{3,24}$/i.test(name) || typeof password !== 'string' || password.length < 8 || password.length > 128) return fail(400, 'Tên 3–24 ký tự (chữ không dấu, số hoặc _). Mật khẩu từ 8 đến 128 ký tự.');
        let user = db.prepare('SELECT * FROM accounts WHERE name = ?').get(name) as Account | undefined;
        if (route === 'register') {
          if (user) return fail(409, 'Tên tài khoản đã được dùng.');
          const displayName = typeof data.displayName === 'string' ? data.displayName.trim() : '';
          if (!displayName || Array.from(displayName).length > 32) return fail(400, 'Tên hiển thị cần từ 1 đến 32 ký tự.');
          const salt = randomBytes(16).toString('hex');
          const hash = (await derive(password, salt, 64) as Buffer).toString('hex');
          const result = db.prepare('INSERT OR IGNORE INTO accounts (name, display_name, salt, password, coins) VALUES (?, ?, ?, ?, ?)').run(name, displayName, salt, hash, welcomeCoins);
          if (!result.changes) return fail(409, 'Tên tài khoản đã được dùng.');
          user = { id: Number(result.lastInsertRowid) } as Account;
        } else {
          const hash = await derive(password, user?.salt ?? 'invalid-account-salt', 64) as Buffer;
          if (!user || !timingSafeEqual(hash, Buffer.from(user.password, 'hex'))) return fail(401, 'Tên tài khoản hoặc mật khẩu chưa đúng.');
        }
        const session = randomBytes(32).toString('hex');
        db.prepare('DELETE FROM sessions WHERE expires <= ? OR token = ?').run(now, token);
        db.prepare('INSERT INTO sessions VALUES (?, ?, ?)').run(session, user.id, now + sessionAge);
        res.setHeader('Set-Cookie', cookie + '=' + session + cookieFlags + '; Max-Age=' + sessionAge);
        return send(200, profile(user.id));
      }
      if (!account) return fail(401, 'Bạn cần đăng nhập.');
      if (route === 'logout') {
        db.prepare('DELETE FROM sessions WHERE token = ?').run(token);
        res.setHeader('Set-Cookie', cookie + '=' + cookieFlags + '; Max-Age=0');
        return send(200, null);
      }
      if (route === 'daily') {
        const today = day();
        db.prepare('UPDATE accounts SET claimed = ?, coins = coins + ? WHERE id = ? AND claimed <> ?').run(today, dailyCoins, account.id, today);
        return send(200, profile(account.id));
      }
      if (route === 'claim') {
        const id = typeof data.id === 'string' ? data.id : '';
        const item = achievements.find(entry => entry.id === id);
        if (!item) return fail(404, 'Nhiệm vụ không tồn tại.');
        db.exec('BEGIN IMMEDIATE');
        try {
          const already = db.prepare('SELECT 1 FROM achievements WHERE user = ? AND id = ?').get(account.id, item.id);
          if (already) return fail(409, 'Bạn đã nhận thưởng nhiệm vụ này rồi.');
          const currentProfile = profile(account.id);
          const progress = achievementProgress(item, { wins: currentProfile.wins, matches: currentProfile.matches, owned: currentProfile.owned.length });
          if (!progress.done) return fail(403, 'Bạn chưa hoàn thành nhiệm vụ này.');
          db.prepare('INSERT INTO achievements VALUES (?, ?)').run(account.id, item.id);
          db.prepare('UPDATE accounts SET coins = coins + ? WHERE id = ?').run(item.reward, account.id);
          db.exec('COMMIT');
        } finally {
          if (db.isTransaction) db.exec('ROLLBACK');
        }
        return send(200, profile(account.id));
      }
      if (route === 'wager') {
        const amount = Number(data.amount);
        if (!wagerTiers.some(tier => tier === amount) || amount <= 0) return fail(400, 'Mức cược không hợp lệ.');
        const changed = db.prepare('UPDATE accounts SET coins = coins - ? WHERE id = ? AND coins >= ?').run(amount, account.id, amount);
        if (!changed.changes) return fail(409, 'Không đủ xu để đặt cược.');
        return send(200, profile(account.id));
      }
      if (route === 'match') {
        const won = data.won === true;
        const wager = typeof data.wager === 'number' && wagerTiers.some(tier => tier === data.wager) ? data.wager : 0;
        const reward = wager > 0 ? (won ? wager * 2 : 0) : (won ? 40 : 10);
        db.prepare('UPDATE accounts SET matches = matches + 1, wins = wins + ?, coins = coins + ? WHERE id = ?').run(won ? 1 : 0, reward, account.id);
        return send(200, profile(account.id));
      }
      if (route === 'buy' || route === 'equip') {
        const kind = data.kind;
        if (kind !== 'avatar' && kind !== 'dice' && kind !== 'pet') return fail(400, 'Loại trang bị không hợp lệ.');
        const item = equipment[kind].find(option => option.id === data.id);
        if (!item) return fail(404, 'Trang bị không tồn tại.');
        db.exec('BEGIN IMMEDIATE');
        try {
          const owned = item.price === 0 || !!db.prepare('SELECT 1 FROM items WHERE user = ? AND item = ?').get(account.id, item.id);
          if (!owned && route === 'equip') return fail(403, 'Bạn chưa sở hữu trang bị này.');
          if (!owned) {
            const currentProfile = profile(account.id);
            const requirement = purchaseRequirement(kind, item.rank, currentProfile.owned, { wins: currentProfile.wins, matches: currentProfile.matches });
            if (requirement && !requirement.met) return fail(403, 'Chưa đủ điều kiện mua: ' + requirement.label + '.');
            const changed = db.prepare('UPDATE accounts SET coins = coins - ? WHERE id = ? AND coins >= ?').run(item.price, account.id, item.price);
            if (!changed.changes) return fail(409, 'Không đủ Xu Di Sản.');
            db.prepare('INSERT INTO items VALUES (?, ?)').run(account.id, item.id);
          }
          const updateSql = kind === 'avatar'
            ? 'UPDATE accounts SET avatar = ? WHERE id = ?'
            : kind === 'pet'
              ? 'UPDATE accounts SET pet = ? WHERE id = ?'
              : 'UPDATE accounts SET dice = ? WHERE id = ?';
          db.prepare(updateSql).run(item.id, account.id);
          db.exec('COMMIT');
        } finally {
          if (db.isTransaction) db.exec('ROLLBACK');
        }
        return send(200, profile(account.id));
      }
      return fail(404, 'Không tìm thấy chức năng.');
    } catch {
      if (!res.headersSent) fail(500, 'Không thể lưu tài khoản lúc này.');
    }
  };
  return { middleware, close: () => db?.close() };
}

export function accounts(directory = '.game-data'): Plugin {
  const { middleware, close } = createAccountMiddleware(directory);
  return {
    name: 'heritage-accounts',
    configureServer(server) {
      server.middlewares.use((req, res, next) => void middleware(req, res, next));
      server.httpServer?.once('close', close);
    },
    configurePreviewServer(server) {
      server.middlewares.use((req, res, next) => void middleware(req, res, next));
      server.httpServer.once('close', close);
    },
  };
}
