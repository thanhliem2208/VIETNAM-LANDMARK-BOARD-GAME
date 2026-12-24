<?php

declare(strict_types=1);

function accountProfile(PDO $db, array $catalog, int $id): array
{
    $account = query($db, 'SELECT name, display_name, coins, avatar, dice, pet, wins, matches, claimed FROM heritage_accounts WHERE id = ?', [$id])->fetch();
    $owned = query($db, "SELECT item FROM heritage_unlocks WHERE account_id = ? AND kind = 'item'", [$id])->fetchAll(PDO::FETCH_COLUMN);
    $claimed = query($db, "SELECT item FROM heritage_unlocks WHERE account_id = ? AND kind = 'achievement'", [$id])->fetchAll(PDO::FETCH_COLUMN);
    return ['name' => $account['name'], 'displayName' => $account['display_name'], 'coins' => (int) $account['coins'],
        'avatar' => $account['avatar'], 'dice' => $account['dice'], 'pet' => $account['pet'], 'wins' => (int) $account['wins'], 'matches' => (int) $account['matches'],
        'daily' => $account['claimed'] !== gmdate('Y-m-d'), 'owned' => [...$catalog['starterItems'], ...$owned], 'claimedAchievements' => $claimed];
}

function accountCookie(string $token, int $expires): void
{
    setcookie('heritage_session', $token, ['expires' => $expires, 'path' => '/', 'httponly' => true, 'samesite' => 'Strict',
        'secure' => !empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off']);
}

function accountSession(): string
{
    $token = $_COOKIE['heritage_session'] ?? '';
    return is_string($token) && preg_match('/^[0-9a-f]{64}$/D', $token) ? hash('sha256', $token) : '';
}

function accountRequest(PDO $db, string $route, array $data, array $catalog): ?array
{
    $now = time();
    $session = accountSession();
    if ($route === 'register' || $route === 'login') {
        rateLimit($db, 'auth', 12);
        $name = is_string($data['name'] ?? null) ? trim($data['name']) : '';
        $password = $data['password'] ?? null;
        if (!preg_match('/^[a-z0-9_]{3,24}$/iD', $name) || !is_string($password) || !preg_match('/^.{8,128}$/usD', $password)) {
            fail(400, 'Tên từ 3 đến 24 ký tự. Mật khẩu từ 8 đến 128 ký tự.');
        }
        $hashInput = hash('sha256', $password);
        if ($route === 'register') {
            $display = is_string($data['displayName'] ?? null) ? preg_replace('/^\s+|\s+$/u', '', $data['displayName']) : '';
            if (!preg_match('/^.{1,32}$/usD', $display)) fail(400, 'Tên hiển thị cần từ 1 đến 32 ký tự.');
            try {
                query($db, 'INSERT INTO heritage_accounts (name, display_name, password, coins) VALUES (?, ?, ?, ?)',
                    [$name, $display, password_hash($hashInput, PASSWORD_BCRYPT), $catalog['welcomeCoins']]);
            } catch (PDOException $error) {
                if ((int) ($error->errorInfo[1] ?? 0) === 1062) fail(409, 'Tên tài khoản đã được dùng.');
                throw $error;
            }
            $id = (int) $db->lastInsertId();
        } else {
            $user = query($db, 'SELECT id, password FROM heritage_accounts WHERE name = ?', [$name])->fetch();
            $dummy = '$2y$10$uj1i/a9ZrVaDzbdT79xWPeHGqxHagtvD7aZWvO.Ep.Sl1dL8i3RCm';
            if (!password_verify($hashInput, $user['password'] ?? $dummy) || !$user) fail(401, 'Tên tài khoản hoặc mật khẩu chưa đúng.');
            $id = (int) $user['id'];
        }
        $token = bin2hex(random_bytes(32));
        $expires = $now + 1209600;
        query($db, 'DELETE FROM heritage_sessions WHERE expires <= ? OR token = ?', [$now, $session]);
        query($db, 'INSERT INTO heritage_sessions (token, account_id, expires) VALUES (?, ?, ?)', [hash('sha256', $token), $id, $expires]);
        accountCookie($token, $expires);
        return accountProfile($db, $catalog, $id);
    }
    $id = $session === '' ? 0 : (int) query($db, 'SELECT account_id FROM heritage_sessions WHERE token = ? AND expires > ?', [$session, $now])->fetchColumn();
    if ($route === 'profile') return $id ? accountProfile($db, $catalog, $id) : null;
    if (!$id) fail(401, 'Bạn cần đăng nhập.');
    if ($route === 'logout') {
        query($db, 'DELETE FROM heritage_sessions WHERE token = ?', [$session]);
        accountCookie('', 1);
        return null;
    }
    if (!in_array($route, ['daily', 'claim', 'buy', 'equip', 'begin', 'match'], true)) fail(404, 'Không tìm thấy chức năng.');
    if ($route === 'begin') {
        rateLimit($db, 'match-begin', 20);
        if (random_int(1, 32) === 1) query($db, 'DELETE FROM heritage_wagers WHERE created < ?', [$now - 86400]);
    }
    $db->beginTransaction();
    query($db, 'SELECT id FROM heritage_accounts WHERE id = ? FOR UPDATE', [$id]);
    $profile = accountProfile($db, $catalog, $id);
    $ticket = null;
    $itemId = is_string($data['id'] ?? null) ? $data['id'] : '';
    switch ($route) {
        case 'daily':
            if ($profile['daily']) query($db, 'UPDATE heritage_accounts SET claimed = ?, coins = coins + ? WHERE id = ?', [gmdate('Y-m-d'), $catalog['dailyCoins'], $id]);
            break;
        case 'claim':
            $item = array_column($catalog['achievements'], null, 'id')[$itemId] ?? null;
            if (!$item) fail(404, 'Nhiệm vụ không tồn tại.');
            if (in_array($itemId, $profile['claimedAchievements'], true)) fail(409, 'Bạn đã nhận thưởng nhiệm vụ này rồi.');
            $value = $item['stat'] === 'owned' ? count($profile['owned']) : $profile[$item['stat']];
            if ($value < $item['target']) fail(403, 'Bạn chưa hoàn thành nhiệm vụ này.');
            query($db, "INSERT INTO heritage_unlocks VALUES (?, 'achievement', ?)", [$id, $itemId]);
            query($db, 'UPDATE heritage_accounts SET coins = coins + ? WHERE id = ?', [$item['reward'], $id]);
            break;
        case 'buy': case 'equip':
            $kind = $data['kind'] ?? null;
            if (!is_string($kind) || !isset($catalog['equipment'][$kind])) fail(400, 'Loại trang bị không hợp lệ.');
            $item = array_column($catalog['equipment'][$kind], null, 'id')[$itemId] ?? null;
            if (!$item) fail(404, 'Trang bị không tồn tại.');
            if (!in_array($itemId, $profile['owned'], true)) {
                if ($route === 'equip') fail(403, 'Bạn chưa sở hữu trang bị này.');
                $rank = $item['rank'];
                [$min, $count, $wins, $matches] = match ($rank) {
                    5 => [3, 2, 0, 0], 6 => [5, 1, 0, 0], 7 => [5, 2, 5, 0], 8 => [7, 1, 15, 25], default => [0, 0, 0, 0],
                };
                $have = count(array_filter($catalog['equipment'][$kind], fn ($entry) => $entry['rank'] >= $min && in_array($entry['id'], $profile['owned'], true)));
                if ($have < $count || $profile['wins'] < $wins || $profile['matches'] < $matches) fail(403, 'Chưa đủ điều kiện mua trang bị này.');
                if ($profile['coins'] < $item['price']) fail(409, 'Không đủ Xu Di Sản.');
                query($db, 'UPDATE heritage_accounts SET coins = coins - ? WHERE id = ?', [$item['price'], $id]);
                query($db, "INSERT INTO heritage_unlocks VALUES (?, 'item', ?)", [$id, $itemId]);
            }
            query($db, 'UPDATE heritage_accounts SET ' . $kind . ' = ? WHERE id = ?', [$itemId, $id]);
            break;
        case 'begin':
            $amount = $data['amount'] ?? null;
            if (!in_array($amount, $catalog['wagerTiers'], true)) fail(400, 'Mức cược không hợp lệ.');
            $ticket = $data['ticket'] ?? null;
            if (!is_string($ticket) || !preg_match('/^[0-9a-f]{32}$/D', $ticket)) fail(400, 'Mã ván không hợp lệ.');
            $existing = query($db, 'SELECT account_id, amount, settled, created FROM heritage_wagers WHERE token = ?', [$ticket])->fetch();
            if ($existing) {
                if ((int) $existing['account_id'] !== $id || (int) $existing['amount'] !== $amount || $existing['settled'] || $existing['created'] < $now - 86400) {
                    fail(409, 'Mã ván đã được sử dụng.');
                }
                break;
            }
            if ($profile['coins'] < $amount) fail(409, 'Không đủ xu để đặt cược.');
            query($db, 'INSERT INTO heritage_wagers (token, account_id, amount, created) VALUES (?, ?, ?, ?)', [$ticket, $id, $amount, $now]);
            if ($amount > 0) query($db, 'UPDATE heritage_accounts SET coins = coins - ? WHERE id = ?', [$amount, $id]);
            break;
        case 'match':
            $match = $data['ticket'] ?? null;
            if (!is_string($match) || !preg_match('/^[0-9a-f]{32}$/D', $match) || !is_bool($data['won'] ?? null)) fail(400, 'Kết quả ván không hợp lệ.');
            $entry = query($db, 'SELECT amount, settled FROM heritage_wagers WHERE token = ? AND account_id = ? AND created >= ?', [$match, $id, $now - 86400])->fetch();
            if (!$entry) fail(409, 'Ván đã hết hạn.');
            if ($entry['settled']) break;
            query($db, 'UPDATE heritage_wagers SET settled = 1 WHERE token = ?', [$match]);
            $won = $data['won'];
            $amount = (int) $entry['amount'];
            $reward = $amount > 0 ? ($won ? $amount * 2 : 0) : ($won ? 40 : 10);
            query($db, 'UPDATE heritage_accounts SET matches = matches + 1, wins = wins + ?, coins = coins + ? WHERE id = ?', [(int) $won, $reward, $id]);
            break;
    }
    $result = accountProfile($db, $catalog, $id);
    $db->commit();
    return $ticket === null ? $result : ['ticket' => $ticket, 'profile' => $result];
}
