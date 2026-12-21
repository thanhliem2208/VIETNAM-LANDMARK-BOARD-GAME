import { randomBytes, randomInt } from 'node:crypto';
import type { IncomingMessage, ServerResponse } from 'node:http';
import type { Plugin } from 'vite';
import { board, budgetTiers, durationTiers, modes } from '../src/data.ts';
import { act, finishByTimeout, newGame, playerCounts, skipTimedTurn, withdrawPlayer } from '../src/game.ts';
import type { Action, Game, Mode } from '../src/game.ts';

export type RoomView = {
  code: string; seat: number; host: number; capacity: number; seats: number[]; revision: number;
  game: Game | null; turnEndsAt: number; serverTime: number;
  move: { action: Action; path: number[]; dice: number } | null;
};
type Room = Omit<RoomView, 'seat' | 'seats' | 'serverTime'> & {
  members: (string | null)[]; expiresAt: number; makeGame: () => Game;
};
const turnTime = 90_000;
const roomLifetime = 4 * 60 * 60_000;
const codePattern = /^[A-F0-9]{8}$/;
const tokenPattern = /^[a-f0-9]{48}$/;

function parseAction(raw: unknown): Action | null {
  if (!raw || typeof raw !== 'object' || !('type' in raw)) return null;
  switch (raw.type) {
    case 'roll': case 'pass': case 'end': case 'takeover': case 'wait-jail':
      return { type: raw.type };
    case 'buy':
      return 'level' in raw && typeof raw.level === 'number' && Number.isInteger(raw.level) && raw.level >= 0 && raw.level <= 3
        ? { type: 'buy', level: raw.level } : null;
    case 'upgrade': case 'festival': case 'fly':
      return 'tile' in raw && typeof raw.tile === 'number' && Number.isInteger(raw.tile) && raw.tile >= 0 && raw.tile < board.length
        ? { type: raw.type, tile: raw.tile } : null;
    default: return null;
  }
}

export function createRoomMiddleware(clock = Date.now) {
  const rooms = new Map<string, Room>();
  const nextState = (room: Room, game: Game, turnEndsAt: number, move: RoomView['move'] = null) => {
    room.game = game;
    room.turnEndsAt = game.phase === 'finished' ? 0 : turnEndsAt;
    room.move = move;
    room.revision++;
  };
  const tick = (room: Room, now: number) => {
    if (!room.game || room.game.phase === 'finished') return;
    if (room.game.endsAt && now >= room.game.endsAt) nextState(room, finishByTimeout(room.game), 0);
    else if (now >= room.turnEndsAt) nextState(room, skipTimedTurn(room.game), now + turnTime);
  };
  return async (req: IncomingMessage, res: ServerResponse, next: () => void) => {
    const path = req.url?.split('?')[0];
    if (!path?.startsWith('/api/room/')) return next();
    const route = path.slice('/api/room/'.length);
    const send = (status: number, body: unknown) => {
      res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
      res.end(JSON.stringify(body));
    };
    const fail = (status: number, message: string) => send(status, { message });
    const origin = req.headers.origin;
    if (req.headers['sec-fetch-site'] === 'cross-site' || origin && URL.parse(origin)?.host !== req.headers.host) return fail(403, 'Yêu cầu khác máy chủ.');
    const isStatus = route === 'status' && req.method === 'GET';
    if (!isStatus && (req.method !== 'POST' || req.headers['content-type']?.split(';')[0] !== 'application/json')) return fail(405, 'Yêu cầu không hợp lệ.');
    let data: Record<string, unknown> = {};
    if (!isStatus) {
      try {
        let raw = '';
        for await (const chunk of req.iterator({ destroyOnReturn: false })) {
          raw += chunk.toString();
          if (raw.length > 2048) {
            req.resume();
            return fail(413, 'Dữ liệu quá dài.');
          }
        }
        data = JSON.parse(raw);
        if (!data || typeof data !== 'object' || Array.isArray(data)) throw Error();
      } catch { return fail(400, 'Dữ liệu không hợp lệ.'); }
    }
    const now = clock();
    const sendRoom = (room: Room, seat: number, token?: string) => {
      const { code, host, capacity, revision, game, turnEndsAt, move } = room;
      const seats = room.members.flatMap((member, index) => member ? [index] : []);
      send(200, { room: { code, host, capacity, revision, game, turnEndsAt, move, seat, seats, serverTime: now } satisfies RoomView, token });
    };
    if (route === 'create') {
      for (const [code, room] of rooms) if (room.expiresAt <= now) rooms.delete(code);
      if (rooms.size >= 256) return fail(503, 'Máy chủ đã đủ phòng. Hãy thử lại sau.');
      const capacity = playerCounts.find(count => count === data.capacity);
      const budget = budgetTiers.find(tier => tier === data.budget);
      const duration = durationTiers.find(tier => tier === data.duration);
      const mode = typeof data.mode === 'string' && Object.hasOwn(modes, data.mode) ? data.mode as Mode : undefined;
      if (!capacity || !budget || !duration || !mode) return fail(400, 'Thiết lập phòng không hợp lệ.');
      const role = data.role === 1 ? 1 : 0;
      const tour = data.tour === true;
      let code = randomBytes(4).toString('hex').toUpperCase();
      while (rooms.has(code)) code = randomBytes(4).toString('hex').toUpperCase();
      const token = randomBytes(24).toString('hex');
      const members = Array<string | null>(capacity).fill(null);
      members[0] = token;
      const room: Room = { code, host: 0, capacity, members, expiresAt: now + roomLifetime, revision: 0, game: null, turnEndsAt: 0, move: null,
        makeGame: () => newGame(mode, 'local', role, capacity, tour, budget, 'normal', duration) };
      rooms.set(code, room);
      return sendRoom(room, 0, token);
    }
    const code = isStatus ? new URL(req.url!, 'http://localhost').searchParams.get('code') : data.code;
    const room = typeof code === 'string' && codePattern.test(code) ? rooms.get(code) : undefined;
    if (!room || room.expiresAt <= now) return fail(404, 'Phòng không tồn tại hoặc đã hết hạn.');
    if (route === 'join') {
      const seat = room.members.indexOf(null);
      if (room.game && room.game.phase !== 'finished' || seat === -1) return fail(409, 'Phòng đã đủ người hoặc ván đã bắt đầu.');
      const token = randomBytes(24).toString('hex');
      room.members[seat] = token;
      room.revision++;
      return sendRoom(room, seat, token);
    }
    const token = req.headers.authorization?.slice(7);
    const seat = req.headers.authorization?.startsWith('Bearer ') && token && tokenPattern.test(token) ? room.members.indexOf(token) : -1;
    if (seat < 0) return fail(401, 'Bạn chưa có chỗ trong phòng.');
    tick(room, now);
    if (isStatus) return sendRoom(room, seat);
    if (route === 'leave') {
      room.members[seat] = null;
      const remaining = room.members.findIndex(Boolean);
      if (remaining === -1) rooms.delete(room.code);
      else {
        if (seat === room.host) room.host = remaining;
        if (room.game && room.game.phase !== 'finished') {
          const previous = room.game;
          const game = withdrawPlayer(previous, seat);
          nextState(room, game, game.active === previous.active ? room.turnEndsAt : now + turnTime);
        }
        else { room.move = null; room.revision++; }
      }
      return send(200, {});
    }
    if (route === 'start' && seat === room.host) {
      if (room.game && room.game.phase !== 'finished' || room.members.includes(null)) return fail(409, 'Chờ đủ người và kết thúc ván hiện tại.');
      const game = room.makeGame();
      game.endsAt = now + game.duration! * 60_000;
      nextState(room, game, now + turnTime);
      return sendRoom(room, seat);
    }
    if (route !== 'action') return fail(403, 'Bạn không có quyền thực hiện thao tác này.');
    if (!room.game || room.game.phase === 'finished' || room.game.active !== seat) return fail(409, 'Chưa đến lượt của bạn.');
    if (data.revision !== room.revision) return fail(409, 'Bàn chơi vừa cập nhật. Hãy thử lại.');
    const action = parseAction(data.action);
    const step = action && act(room.game, action, () => randomInt(2 ** 24) / 2 ** 24);
    if (!step || !action) return fail(400, 'Nước đi không hợp lệ tại ô này.');
    const changedTurn = step.game.active !== room.game.active || step.game.round !== room.game.round;
    nextState(room, step.game, changedTurn ? now + turnTime : room.turnEndsAt, { action, path: step.path, dice: step.dice });
    return sendRoom(room, seat);
  };
}

export function multiplayer(): Plugin {
  const middleware = createRoomMiddleware();
  return {
    name: 'heritage-multiplayer',
    configureServer(server) { server.middlewares.use((req, res, next) => void middleware(req, res, next)); },
    configurePreviewServer(server) { server.middlewares.use((req, res, next) => void middleware(req, res, next)); },
  };
}
