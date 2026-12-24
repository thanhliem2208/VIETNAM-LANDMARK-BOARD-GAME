import type { RoomView } from '../server/rooms.ts';
import type { Action } from './game.ts';

const codePattern = /^[A-F0-9]{8}$/;
type Session = { code: string; token: string };

export function mountRooms(update: (room: RoomView | null, previous: RoomView | null) => Promise<void>) {
  const get = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById('room-' + id) as T;
  const dialog = get<HTMLDialogElement>('dialog');
  const codeInput = get<HTMLInputElement>('code');
  const invite = get<HTMLInputElement>('invite');
  const status = get('status');
  let session: Session | null = null;
  let room: RoomView | null = null;
  let pending = false;
  let poll: Promise<void> | undefined;
  let connectionError = '';
  let sessionKey = '';

  for (const field of ['mode', 'budget', 'duration']) get(field).innerHTML = document.getElementById(field + '-options')!.innerHTML;
  get<HTMLSelectElement>('budget').value = '2';
  get('capacity').innerHTML = [2, 3, 4].map(count => '<option class="game-dialog__option">' + count + '</option>').join('');

  const save = (value: Session | null) => {
    session = value;
    try {
      if (value) sessionStorage.setItem(sessionKey, JSON.stringify(value));
      else sessionStorage.removeItem(sessionKey);
    } catch {}
  };
  const removeInvite = () => {
    if (location.hash.startsWith('#play?')) history.replaceState(null, '', '#play');
  };
  const renderRoom = () => {
    get('entry').hidden = Boolean(session);
    get('lobby').hidden = !session;
    const start = get<HTMLButtonElement>('start');
    start.hidden = !room || room.seat !== room.host || Boolean(room.game && room.game.phase !== 'finished');
    start.disabled = !room || room.seats.length !== room.capacity;
    start.textContent = room?.game ? 'Chơi lại' : 'Bắt đầu';
    invite.value = !session ? '' : location.origin + location.pathname + '#play?room=' + session.code;
    const label = session ? 'Mã phòng ' + session.code : '';
    get('label').textContent = room ? label + ' · ' + room.seats.length + '/' + room.capacity + ' người' : label;
    get('seats').replaceChildren(...Array.from({ length: room?.capacity ?? 0 }, (_, seat) => {
      const item = document.createElement('li');
      item.className = 'room-dialog__seat';
      const name = room?.names?.[seat] ?? 'Người chơi ' + (seat + 1);
      item.textContent = room?.seats?.includes(seat) ? name + (seat === room.seat ? ' (Bạn)' : '') + (seat === room.host ? ' · Chủ phòng' : '') : room?.game?.players?.[seat]?.withdrawn ? name + ' · Đã rút lui' : 'Đang chờ người chơi';
      return item;
    }));
  };
  const apply = async (next: RoomView | null) => {
    const previous = room;
    room = next;
    renderRoom();
    if (next?.game && (!previous?.game || next.move === null && previous.game.phase === 'finished' && next.game.phase !== 'finished') && dialog.open) dialog.close();
    await update(next, previous);
  };
  const request = async (route: string, body?: object) => {
    const php = import.meta.env.MODE === 'byethost';
    const url = (php ? './api/index.php?room=' : './api/room/') + route + (body === undefined ? (php ? '&' : '?') + 'code=' + session?.code : '');
    const response = await fetch(url, {
      method: body === undefined ? 'GET' : 'POST',
      cache: 'no-store',
      credentials: 'same-origin',
      signal: AbortSignal.timeout(8000),
      headers: { ...(body === undefined ? {} : { 'Content-Type': 'application/json' }), ...(session ? { [php ? 'X-Room-Token' : 'Authorization']: php ? session.token : 'Bearer ' + session.token } : {}) },
      ...(body === undefined ? {} : { body: JSON.stringify(body) }),
    });
    const data = await response.json() as { message?: string; room?: RoomView; token?: string; loginRequired?: boolean };
    if (data.loginRequired) location.reload();
    if (!response.ok) throw Object.assign(new Error(data.message ?? 'Không thể kết nối phòng.'), { status: response.status });
    return data;
  };
  const run = async (route: string, body?: object) => {
    if (pending || !sessionKey) return;
    const key = sessionKey;
    pending = true;
    renderRoom();
    let data: { message?: string; room?: RoomView; token?: string; loginRequired?: boolean };
    try {
      data = await request(route, body);
    } catch (error) {
      if (key !== sessionKey) { pending = false; return; }
      const statusCode = (error as { status?: number }).status;
      if (route === 'leave' || (session && (statusCode === 401 || statusCode === 404))) {
        save(null);
        removeInvite();
        await apply(null);
        if (location.hash.startsWith('#play') && !document.querySelector('.game-dialog[open]')) dialog.showModal();
      }
      const message = route === 'leave' ? '' : (statusCode && error instanceof Error ? error.message : 'Mất kết nối với máy chủ phòng.');
      if (session && route !== 'leave') connectionError = statusCode ? '' : message;
      status.textContent = message;
      pending = false;
      renderRoom();
      await update(room, room);
      return;
    }
    try {
      if (key !== sessionKey || data.loginRequired) return;
      if (data.room && data.token) {
        save({ code: data.room.code, token: data.token });
        removeInvite();
      }
      const reconnected = Boolean(connectionError);
      if (reconnected || route !== 'status') status.textContent = '';
      connectionError = '';
      if (route === 'leave') {
        save(null);
        removeInvite();
        await apply(null);
      } else if (data.room && (data.room.revision !== room?.revision || reconnected)) await apply(data.room);
    } finally {
      pending = false;
      renderRoom();
    }
  };

  get('join').addEventListener('submit', event => {
    event.preventDefault();
    if (!session) void run('join', { code: codeInput.value.trim().toUpperCase() });
  });
  get('create').addEventListener('submit', event => {
    event.preventDefault();
    const form = new FormData(event.currentTarget as HTMLFormElement);
    if (!session) void run('create', { mode: form.get('mode'), capacity: Number(form.get('capacity')), budget: Number(form.get('budget')), duration: Number(form.get('duration')), tour: form.has('tour') });
  });
  const changeRoom = async (route: 'start' | 'leave') => {
    if (poll) await poll;
    if (session) await run(route, { code: session.code });
  };
  get('start').addEventListener('click', () => void changeRoom('start'));
  get('leave').addEventListener('click', () => {
    if (room?.game && room.game.phase !== 'finished' && !window.confirm('Rời phòng sẽ tính là rút lui khỏi ván này. Bạn có muốn rời phòng?')) return;
    void changeRoom('leave');
  });
  get('copy').addEventListener('click', async () => {
    try {
      if (navigator.clipboard) await navigator.clipboard.writeText(invite.value);
      else { invite.select(); if (!document.execCommand('copy')) throw Error(); }
      status.textContent = 'Đã sao chép link mời.';
    } catch { invite.select(); status.textContent = 'Hãy sao chép link đang được chọn.'; }
  });
  dialog.addEventListener('close', removeInvite);
  const refresh = () => {
    if (!pending && session) poll = run('status').finally(() => { poll = undefined; });
  };
  window.setInterval(() => { if (!document.hidden && (location.hash.startsWith('#play') || dialog.open)) refresh(); }, 1200);
  return {
    setAccount(name?: string) {
      sessionKey = name ? 'heritage-room:' + name : '';
      session = null;
      room = null;
      connectionError = '';
      codeInput.value = status.textContent = '';
      if (!name) return;
      try {
        const stored = JSON.parse(sessionStorage.getItem(sessionKey) ?? 'null') as Session | null;
        if (stored && codePattern.test(stored.code) && /^[a-f0-9]{48}$/.test(stored.token)) session = stored;
      } catch {}
    },
    get current() { return room; },
    get hasSession() { return Boolean(session); },
    get connected() { return !connectionError; },
    show() {
      const invited = new URLSearchParams(location.hash.split('?')[1]).get('room')?.toUpperCase();
      if (invited && codePattern.test(invited)) codeInput.value = invited;
      renderRoom();
      if (!dialog.open && !document.querySelector('.game-dialog[open]')) dialog.showModal();
      refresh();
    },
    resume: refresh,
    async act(action: Action) {
      const revision = room?.revision;
      if (poll) await poll;
      if (session && room && room.revision === revision) await run('action', { code: session.code, revision, action });
    },
  };
}
