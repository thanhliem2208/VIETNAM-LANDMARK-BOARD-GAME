<?php

declare(strict_types=1);

const TURN_TIME = 90000;
const ROOM_LIFETIME = 14400000;

function roomView(array $room, int $seat, int $now, ?string $token = null): array
{
    $view = $room;
    unset($view['options'], $view['members'], $view['accounts']);
    $view['seat'] = $seat;
    $view['seats'] = array_keys(array_filter($room['members']));
    $view['names'] = array_values($room['names'] ?? array_fill(0, $room['capacity'], null));
    $view['serverTime'] = $now;
    return ['room' => $view, ...($token === null ? [] : ['token' => $token])];
}

function roomTick(array $rules, array &$room, int $now): void
{
    $game = &$room['game'];
    if (!$game || $game['phase'] === 'finished') return;
    if ($now >= $game['endsAt']) {
        $game['phase'] = 'finished';
        gameLog($game, 'Hết thời gian! Xếp hạng theo tổng giá trị tài sản.');
    } elseif ($now >= $room['turnEndsAt']) {
        gameLog($game, 'Người chơi ' . ($game['active'] + 1) . ' hết thời gian lượt.');
        nextTurn($rules, $game);
    } else return;
    $room['turnEndsAt'] = $game['phase'] === 'finished' ? 0 : $now + TURN_TIME;
    $room['move'] = null;
    $room['revision']++;
}

function roomAction(array $rules, mixed $raw): array
{
    $type = is_array($raw) ? ($raw['type'] ?? null) : null;
    if (in_array($type, ['roll', 'pass', 'end', 'takeover', 'wait-jail', 'pay-bail', 'use-jail-card'], true)) return ['type' => $type];
    $field = $type === 'buy' ? 'level' : 'tile';
    $limit = $type === 'buy' ? 4 : count($rules['board']);
    $value = $raw[$field] ?? null;
    if (!in_array($type, ['buy', 'upgrade', 'festival', 'fly'], true) || !is_int($value) || $value < 0 || $value >= $limit) {
        fail(400, 'Nước đi không hợp lệ.');
    }
    return ['type' => $type, $field => $value];
}

function roomRequest(PDO $db, string $route, array $data, array $rules, array $account): array
{
    $accountId = (int) $account['id'];
    $displayName = $account['display_name'] !== '' ? $account['display_name'] : $account['name'];
    $now = (int) floor(microtime(true) * 1000);
    if ($route === 'create') {
        foreach (['capacity' => 'playerCounts', 'budget' => 'budgetTiers', 'duration' => 'durationTiers'] as $key => $list) {
            if (!in_array($data[$key] ?? null, $rules[$list], true)) fail(400, 'Thiết lập phòng không hợp lệ.');
        }
        $mode = $data['mode'] ?? null;
        if (!is_string($mode) || !isset($rules['modes'][$mode])) fail(400, 'Thiết lập phòng không hợp lệ.');
        rateLimit($db, 'room-create', 12);
        query($db, 'DELETE FROM heritage_rooms WHERE expires <= ?', [$now]);
        if ((int) query($db, 'SELECT COUNT(*) FROM heritage_rooms')->fetchColumn() >= 256) fail(503, 'Máy chủ đã đủ phòng.');
        $token = bin2hex(random_bytes(24));
        $members = array_fill(0, $data['capacity'], null);
        $accounts = $names = $members;
        $members[0] = $token;
        $accounts[0] = $accountId;
        $names[0] = $displayName;
        $options = array_intersect_key($data, array_flip(['capacity', 'budget', 'duration', 'mode']));
        $options['role'] = ($data['role'] ?? null) === 1 ? 1 : 0;
        $options['tour'] = ($data['tour'] ?? null) === true;
        $room = ['code' => strtoupper(bin2hex(random_bytes(4))), 'host' => 0, 'capacity' => $data['capacity'], 'revision' => 0,
            'members' => $members, 'accounts' => $accounts, 'names' => $names, 'options' => $options, 'game' => null, 'move' => null, 'turnEndsAt' => 0];
        query($db, 'INSERT INTO heritage_rooms (code, expires, state) VALUES (?, ?, ?)', [$room['code'], $now + ROOM_LIFETIME, json($room)]);
        return roomView($room, 0, $now, $token);
    }
    if (!in_array($route, ['join', 'status', 'leave', 'start', 'action'], true)) fail(404, 'Không tìm thấy chức năng.');
    $code = $route === 'status' ? ($_GET['code'] ?? null) : ($data['code'] ?? null);
    if (!is_string($code) || !preg_match('/^[A-F0-9]{8}$/D', $code)) fail(404, 'Phòng không tồn tại hoặc đã hết hạn.');
    if ($route === 'join') rateLimit($db, 'room-join', 30);
    $sql = 'SELECT state FROM heritage_rooms WHERE code = ? AND expires > ?';
    if ($route === 'status') {
        $state = query($db, $sql, [$code, $now])->fetchColumn();
        if ($state === false) fail(404, 'Phòng không tồn tại hoặc đã hết hạn.');
        $room = json_decode($state, true, 512, JSON_THROW_ON_ERROR);
        $token = $_SERVER['HTTP_X_ROOM_TOKEN'] ?? '';
        $seat = preg_match('/^[a-f0-9]{48}$/D', $token) ? array_search($token, $room['members'], true) : false;
        if ($seat === false || ($room['accounts'][$seat] ?? null) !== $accountId) fail(401, 'Bạn chưa có chỗ trong phòng.');
        $revision = $room['revision'];
        roomTick($rules, $room, $now);
        if ($room['revision'] === $revision) return roomView($room, $seat, $now);
        $db->beginTransaction();
        $state = query($db, $sql . ' FOR UPDATE', [$code, $now])->fetchColumn();
        if ($state === false) fail(404, 'Phòng không tồn tại hoặc đã hết hạn.');
        $room = json_decode($state, true, 512, JSON_THROW_ON_ERROR);
        $seat = array_search($token, $room['members'], true);
        if ($seat === false || ($room['accounts'][$seat] ?? null) !== $accountId) fail(401, 'Bạn chưa có chỗ trong phòng.');
        $revision = $room['revision'];
        roomTick($rules, $room, $now);
        if ($room['revision'] !== $revision) query($db, 'UPDATE heritage_rooms SET state = ? WHERE code = ?', [json($room), $code]);
        $db->commit();
        return roomView($room, $seat, $now);
    }
    $db->beginTransaction();
    $state = query($db, $sql . ' FOR UPDATE', [$code, $now])->fetchColumn();
    if ($state === false) fail(404, 'Phòng không tồn tại hoặc đã hết hạn.');
    $room = json_decode($state, true, 512, JSON_THROW_ON_ERROR);
    $revision = $room['revision'];
    $token = $_SERVER['HTTP_X_ROOM_TOKEN'] ?? '';
    $seat = preg_match('/^[a-f0-9]{48}$/D', $token) ? array_search($token, $room['members'], true) : false;
    if ($route !== 'join' && ($seat === false || ($room['accounts'][$seat] ?? null) !== $accountId)) fail(401, 'Bạn chưa có chỗ trong phòng.');
    roomTick($rules, $room, $now);
    if ($room['revision'] !== $revision) {
        query($db, 'UPDATE heritage_rooms SET state = ? WHERE code = ?', [json($room), $code]);
        $db->commit();
        if ($route === 'action') fail(409, 'Bàn chơi vừa cập nhật. Hãy thử lại.');
        $db->beginTransaction();
        $state = query($db, $sql . ' FOR UPDATE', [$code, $now])->fetchColumn();
        if ($state === false) fail(404, 'Phòng không tồn tại hoặc đã hết hạn.');
        $room = json_decode($state, true, 512, JSON_THROW_ON_ERROR);
        if ($route !== 'join' && $room['members'][$seat] !== $token) fail(401, 'Bạn chưa có chỗ trong phòng.');
    }
    $revision = $room['revision'];
    $game = &$room['game'];
    $running = $game && $game['phase'] !== 'finished';
    $newToken = null;
    switch ($route) {
        case 'join':
            $seat = array_search(null, $room['members'], true);
            if ($running || $seat === false) fail(409, 'Phòng đã đủ người hoặc ván đã bắt đầu.');
            $room['members'][$seat] = $newToken = bin2hex(random_bytes(24));
            $room['accounts'][$seat] = $accountId;
            $room['names'][$seat] = $displayName;
            $room['revision']++;
            break;
        case 'leave':
            $room['members'][$seat] = null;
            $room['accounts'][$seat] = null;
            $room['names'][$seat] = null;
            $seats = array_keys(array_filter($room['members']));
            if (!$seats) {
                query($db, 'DELETE FROM heritage_rooms WHERE code = ?', [$code]);
                $db->commit();
                return [];
            }
            if ($room['host'] === $seat) $room['host'] = $seats[0];
            if ($running) {
                $active = $game['active'];
                gameWithdraw($rules, $game, $seat);
                if ($game['active'] !== $active) $room['turnEndsAt'] = $now + TURN_TIME;
            }
            $room['move'] = null;
            $room['revision']++;
            break;
        case 'start':
            if ($seat !== $room['host']) fail(403, 'Chỉ chủ phòng được bắt đầu ván.');
            if ($running || in_array(null, $room['members'], true)) fail(409, 'Chờ đủ người và kết thúc ván hiện tại.');
            $game = gameStart($rules, $room['options'], $now);
            $room['turnEndsAt'] = $now + TURN_TIME;
            $room['move'] = null;
            $room['revision']++;
            break;
        case 'action':
            if (!$running || $game['active'] !== $seat) fail(409, 'Chưa đến lượt của bạn.');
            if (($data['revision'] ?? null) !== $revision) fail(409, 'Bàn chơi vừa cập nhật. Hãy thử lại.');
            $action = roomAction($rules, $data['action'] ?? null);
            $oldTurn = [$game['active'], $game['round']];
            $move = gameAction($rules, $game, $action);
            if ($move === null) fail(400, 'Nước đi không hợp lệ tại ô này.');
            if ($oldTurn !== [$game['active'], $game['round']]) $room['turnEndsAt'] = $now + TURN_TIME;
            $room['move'] = $move;
            $room['revision']++;
            break;
    }
    if (($game['phase'] ?? null) === 'finished') $room['turnEndsAt'] = 0;
    if ($room['revision'] !== $revision) query($db, 'UPDATE heritage_rooms SET state = ? WHERE code = ?', [json($room), $code]);
    $db->commit();
    return $route === 'leave' ? [] : roomView($room, $seat, $now, $newToken);
}
