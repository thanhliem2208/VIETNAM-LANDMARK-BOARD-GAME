<?php

declare(strict_types=1);

function gameStart(array $rules, array $options, int $now): array
{
    $player = ['gold' => $rules['budgets'][$options['budget']]['start'], 'debt' => 0, 'fame' => 0, 'position' => 0, 'visited' => [], 'skill' => false];
    return [
        'version' => 6, 'mode' => $options['mode'], 'budget' => $options['budget'], 'duration' => $options['duration'],
        'endsAt' => $now + $options['duration'] * 60000, 'opponent' => 'local', 'playerCharacter' => $options['role'],
        ...($options['tour'] ? ['tourRules' => true] : []),
        'players' => array_fill(0, $options['capacity'], $player), 'properties' => array_fill(0, count($rules['board']), null),
        'active' => 0, 'round' => 1, 'phase' => 'roll', 'dice' => 0, 'upgraded' => false, 'deck' => array_keys($rules['cards']),
        'lastCard' => null, 'log' => [['text' => 'Hành trình bắt đầu!', 'kind' => 'event']],
    ];
}

function tileLabel(array $tile): string
{
    return $tile['landmark']['name'] ?? $tile['name'];
}

function gameLog(array &$game, string $text, string $kind = 'event'): void
{
    array_unshift($game['log'], ['text' => $text, 'kind' => $kind]);
    if (count($game['log']) > 30) array_pop($game['log']);
}

function scaled(array $rules, array $game, int $amount): int
{
    return (int) round($amount * $rules['budgets'][$game['budget']]['scale']);
}

function ownedCount(array $game, array $tiles, int $owner): int
{
    return count(array_filter($tiles, fn ($tile) => ($game['properties'][$tile]['owner'] ?? null) === $owner));
}

function combo(array $rules, array $game, int $index): bool
{
    $landmark = $rules['board'][$index]['landmark'];
    $tiles = match ($landmark['category'] ?? '') {
        'station' => $rules['stationTiles'], 'utility' => $rules['utilityTiles'],
        default => isset($landmark['group']) ? $rules['routeTiles'][$landmark['group']] : [],
    };
    $owner = $game['properties'][$index]['owner'] ?? null;
    return $owner !== null && $tiles && ownedCount($game, $tiles, $owner) === count($tiles);
}

function festivalMultiplier(array $rules, array $game, int $index): int
{
    ['owner' => $owner, 'level' => $level] = $game['properties'][$index];
    $landmark = $rules['board'][$index]['landmark'];
    $hasCombo = combo($rules, $game, $index);
    $conditions = (int) ($level >= 2) + (int) ($level >= $rules['hotelLevel']) + (int) ($level >= $rules['wonderLevel'])
        + (int) (!empty($landmark['coast']) ? ownedCount($game, $rules['coastTiles'], $owner) >= 2 : $hasCombo)
        + (int) (count($game['players'][$owner]['visited']) >= 3);
    return min(6, (1 + $conditions) * (isset($landmark['group']) && $hasCombo ? $rules['comboMultiplier'] : 1));
}

function gameRent(array $rules, array $game, int $index): int
{
    ['owner' => $owner, 'level' => $level] = $game['properties'][$index];
    $landmark = $rules['board'][$index]['landmark'];
    $raw = match ($landmark['category'] ?? '') {
        'station' => $landmark['tolls'][ownedCount($game, $rules['stationTiles'], $owner) - 1],
        'utility' => $game['dice'] > 0 ? $game['dice'] * 10 * ownedCount($game, $rules['utilityTiles'], $owner)
            : $landmark['tolls'][ownedCount($game, $rules['utilityTiles'], $owner) - 1],
        default => $level >= $rules['wonderLevel'] ? (int) round($landmark['tolls'][$rules['hotelLevel']] * 1.65) : ($landmark['tolls'][$level] ?? 0),
    };
    $factor = ($game['festivalTile'] ?? null) === $index ? festivalMultiplier($rules, $game, $index)
        : (isset($landmark['group']) && combo($rules, $game, $index) ? $rules['comboMultiplier'] : 1);
    return scaled($rules, $game, $raw * $factor);
}

function activeSeats(array $game): array
{
    return array_keys(array_filter($game['players'], fn ($player) => empty($player['eliminated'])));
}

function nextTurn(array $rules, array &$game, bool $forceEnd = false): void
{
    $active = $game['active'];
    $current = $game['players'][$active];
    if (!$forceEnd && ($game['doubles'] ?? 0) > 0 && empty($current['eliminated']) && empty($current['jailed']) && $game['phase'] !== 'finished') {
        $game['phase'] = 'roll';
        $game['dice'] = 0;
        unset($game['dicePair']);
        $game['upgraded'] = false;
        $game['lastCard'] = null;
        gameLog($game, 'Người chơi ' . ($active + 1) . ' được tung tiếp do ra cặp đôi!');
        return;
    }
    unset($game['doubles']);
    $seats = activeSeats($game);
    $next = array_values(array_filter($seats, fn ($seat) => $seat > $game['active']));
    if (!$next && $game['round'] >= ($rules['modes'][$game['mode']]['rounds'] ?? PHP_INT_MAX)) {
        $game['phase'] = 'finished';
        gameLog($game, 'Đã hoàn thành ' . $game['round'] . ' vòng. Xếp hạng theo tổng điểm.');
        return;
    }
    if (!$next) $game['round']++;
    $game['active'] = $next[0] ?? $seats[0];
    $festival = $game['festivalTile'] ?? null;
    if ($festival !== null && ($game['properties'][$festival]['owner'] ?? null) === $game['active']) {
        gameLog($game, 'Lễ hội tại ' . tileLabel($rules['board'][$festival]) . ' đã kết thúc.');
        $game['festivalTile'] = null;
    }
    $game['phase'] = 'roll';
    $game['dice'] = 0;
    unset($game['dicePair']);
    $game['upgraded'] = false;
    $game['lastCard'] = null;
}

function propertyValue(array $rules, array $game, int $index, int $level): int
{
    $landmark = $rules['board'][$index]['landmark'];
    return scaled($rules, $game, $landmark['price'] + array_sum(array_slice($landmark['upgrades'], 0, min($level, $rules['hotelLevel'])))
        + ($level >= $rules['wonderLevel'] ? (int) round($landmark['price'] * .65) : 0));
}

function takeoverCost(array $rules, array $game): ?int
{
    $index = $game['players'][$game['active']]['position'];
    $property = $game['properties'][$index];
    if (empty($game['tourRules']) || !$property || $property['owner'] === $game['active']
        || $property['level'] >= $rules['hotelLevel'] || !empty($game['players'][$property['owner']]['eliminated'])) return null;
    return 2 * propertyValue($rules, $game, $index, $property['level']);
}

function releaseProperties(array &$game, int $seat, int $protectedLevel): void
{
    foreach ($game['properties'] as $index => $property) {
        if (($property['owner'] ?? null) === $seat && $property['level'] < $protectedLevel) $game['properties'][$index] = null;
    }
}

function gameWithdraw(array $rules, array &$game, int $seat): void
{
    if (!empty($game['players'][$seat]['eliminated'])) return;
    $game['players'][$seat]['eliminated'] = $game['players'][$seat]['withdrawn'] = true;
    releaseProperties($game, $seat, PHP_INT_MAX);
    if (isset($game['festivalTile']) && !$game['properties'][$game['festivalTile']]) $game['festivalTile'] = null;
    gameLog($game, 'Người chơi ' . ($seat + 1) . ' đã rút lui. Các ô sở hữu được mở bán lại.');
    if (count(activeSeats($game)) === 1) {
        $game['phase'] = 'finished';
        gameLog($game, 'Ván kết thúc vì chỉ còn một người chơi.');
    } elseif ($game['active'] === $seat) nextTurn($rules, $game);
    elseif ($game['phase'] === 'takeover' && takeoverCost($rules, $game) === null) $game['phase'] = 'manage';
}

function creditGold(array &$player, int $amount): void
{
    $repayment = min($player['debt'], $amount);
    $player['debt'] -= $repayment;
    $player['gold'] += $amount - $repayment;
}

function chargeGold(array $rules, array &$game, int $amount, ?int $recipient = null): void
{
    $seat = $game['active'];
    $player = &$game['players'][$seat];
    $paid = min($player['gold'], $amount);
    $player['gold'] -= $paid;
    if ($recipient !== null) creditGold($game['players'][$recipient], $paid);
    if ($paid === $amount) return;
    if ($game['mode'] !== 'elimination') {
        $player['debt'] += $amount - $paid;
        gameLog($game, 'Người chơi ' . ($seat + 1) . ' phát sinh ' . goldText($amount - $paid) . ' nợ.', 'money');
        return;
    }
    $player['eliminated'] = true;
    if (isset($game['festivalTile']) && ($game['properties'][$game['festivalTile']]['owner'] ?? null) === $seat) $game['festivalTile'] = null;
    gameLog($game, 'Người chơi ' . ($seat + 1) . ' hết khả năng thanh toán.');
    if (count(activeSeats($game)) === 1) $game['phase'] = 'finished';
    else {
        releaseProperties($game, $seat, $rules['hotelLevel']);
        nextTurn($rules, $game);
    }
}

function goldText(int $amount): string
{
    return number_format($amount, 0, ',', '.') . 'đ';
}

function movePlayer(array $rules, array &$game, array &$path, int $steps): void
{
    $player = &$game['players'][$game['active']];
    for ($i = 0; $i < $steps; $i++) {
        $player['position'] = ($player['position'] + 1) % count($rules['board']);
        $path[] = $player['position'];
        if ($player['position'] === 0) {
            $bonus = scaled($rules, $game, $rules['board'][0]['amount']);
            creditGold($player, $bonus);
            gameLog($game, 'Người chơi ' . ($game['active'] + 1) . ' qua Bắt đầu, +' . goldText($bonus) . '.', 'money');
        }
    }
}

function gameCard(array $rules, array &$game, array &$path, string $kind, callable $choose): void
{
    $matching = array_keys(array_filter($rules['cards'], fn ($card) => $card['deck'] === $kind));
    $available = array_values(array_intersect($game['deck'], $matching));
    if (!$available) {
        array_push($game['deck'], ...$matching);
        $available = $matching;
    }
    $picked = $available[$choose(count($available))];
    array_splice($game['deck'], array_search($picked, $game['deck'], true), 1);
    $card = $rules['cards'][$picked];
    $game['lastCard'] = $picked;
    $player = &$game['players'][$game['active']];
    gameLog($game, $card['name'] . ': ' . $card['description']);
    $player['fame'] += $card['fame'] ?? 0;
    if (isset($card['gold'])) {
        $amount = scaled($rules, $game, $card['gold']);
        if ($amount > 0) creditGold($player, $amount);
        else chargeGold($rules, $game, -$amount);
    }
    if (!empty($card['jail'])) {
        $path[] = $player['position'] = $rules['jailTile'];
        $player['jailed'] = 1;
        gameLog($game, 'Người chơi ' . ($game['active'] + 1) . ' bị đưa vào Nhà tù!');
    } elseif (!empty($card['jailCard'])) {
        $player['jailCards'] = ($player['jailCards'] ?? 0) + 1;
        gameLog($game, 'Người chơi ' . ($game['active'] + 1) . ' nhận được 1 Thẻ ra tù miễn phí!');
    } elseif (isset($card['goal'])) {
        $count = count($rules['board']);
        movePlayer($rules, $game, $path, ($card['goal'] - $player['position'] + $count) % $count);
        settleTile($rules, $game, $path, $choose);
    }
}

function settleTile(array $rules, array &$game, array &$path, callable $choose): void
{
    $seat = $game['active'];
    $name = 'Người chơi ' . ($seat + 1);
    $player = &$game['players'][$seat];
    $index = $player['position'];
    $tile = $rules['board'][$index];
    $game['phase'] = 'manage';
    switch ($tile['kind']) {
        case 'landmark':
            if (!in_array($index, $player['visited'], true)) {
                $player['visited'][] = $index;
                if (count($player['visited']) === 3) {
                    $player['fame'] += 3;
                    gameLog($game, $name . ' hoàn thành nhiệm vụ khám phá.');
                }
            }
            $role = ($game['playerCharacter'] + $seat) % count($rules['characters']);
            if (!$player['skill'] && $role === 0) {
                $player['skill'] = true;
                $bonus = scaled($rules, $game, 60);
                creditGold($player, $bonus);
                gameLog($game, $name . ' nhận ' . goldText($bonus) . ' từ kỹ năng khám phá.', 'money');
            }
            $property = $game['properties'][$index];
            if (!$property) {
                $game['phase'] = 'buy';
            } elseif ($property['owner'] !== $seat && empty($game['players'][$property['owner']]['eliminated'])) {
                $fee = gameRent($rules, $game, $index);
                if (!$player['skill'] && $role === 1) {
                    $player['skill'] = true;
                    $fee = max(0, $fee - scaled($rules, $game, 45));
                }
                $factor = ($game['festivalTile'] ?? null) === $index ? ' (hệ số lễ hội tổng ×' . festivalMultiplier($rules, $game, $index) . ')'
                    : (isset($tile['landmark']['group']) && combo($rules, $game, $index) ? ' (combo ×' . $rules['comboMultiplier'] . ')' : '');
                gameLog($game, $name . ' trả phí ' . goldText($fee) . ' tại ' . tileLabel($tile) . $factor . '.', 'money');
                chargeGold($rules, $game, $fee, $property['owner']);
                if ($game['phase'] === 'manage' && empty($player['eliminated']) && takeoverCost($rules, $game) !== null) $game['phase'] = 'takeover';
            }
            break;
        case 'chance': case 'chest':
            gameCard($rules, $game, $path, $tile['kind'], $choose);
            break;
        case 'fee':
            $tax = scaled($rules, $game, $tile['amount']);
            gameLog($game, $name . ' đóng ' . goldText($tax) . ' ' . $tile['feeLabel'] . '.', 'money');
            chargeGold($rules, $game, $tax);
            break;
        case 'airport':
            $game['phase'] = 'airport';
            gameLog($game, $name . ' đến Sân bay, hãy chọn địa danh muốn bay tới.');
            break;
        case 'festival':
            $reward = scaled($rules, $game, $tile['amount']);
            $player['fame']++;
            creditGold($player, $reward);
            $owns = ownedCount($game, array_keys($game['properties']), $seat) > 0;
            if ($owns) $game['phase'] = 'festival';
            gameLog($game, $tile['name'] . ': ' . $name . ' nhận ' . goldText($reward) . ($owns ? ', hãy chọn địa danh tổ chức lễ hội.' : '.'), 'money');
            break;
    }
}

function collectionGoal(array $rules, array $game, int $seat): ?string
{
    if (ownedCount($game, $rules['coastTiles'], $seat) === count($rules['coastTiles'])) return 'Sở hữu cả 4 điểm biển';
    if (empty($game['tourRules'])) return null;
    foreach ($rules['lineTiles'] as $tiles) {
        if (ownedCount($game, $tiles, $seat) === count($tiles)) return 'Sở hữu toàn bộ bất động sản trên một cạnh bàn cờ';
    }
    $routes = array_filter($rules['routeTiles'], fn ($tiles) => ownedCount($game, $tiles, $seat) === count($tiles));
    return count($routes) >= 3 ? 'Sở hữu trọn 3 nhóm màu' : null;
}

function gameAction(array $rules, array &$game, array $action, ?callable $choose = null): ?array
{
    $choose ??= static fn (int $limit): int => random_int(0, $limit - 1);
    $seat = $game['active'];
    $name = 'Người chơi ' . ($seat + 1);
    $player = &$game['players'][$seat];
    $index = $player['position'];
    $phase = $game['phase'];
    $tile = $rules['board'][$index];
    $landmark = $tile['landmark'] ?? null;
    $property = $game['properties'][$index];
    $path = [];
    $dice = 0;
    switch ($action['type']) {
        case 'roll':
            if ($phase !== 'roll') return null;
            $die1 = 1 + $choose(6);
            $die2 = 1 + $choose(6);
            $dice = $game['dice'] = $die1 + $die2;
            $game['dicePair'] = [$die1, $die2];
            if (!empty($player['jailed'])) {
                if ($die1 === $die2) {
                    unset($player['jailed'], $game['doubles']);
                    gameLog($game, $name . ' tung đôi ' . $die1 . '-' . $die2 . ', được ra tù!');
                    movePlayer($rules, $game, $path, $dice);
                    gameLog($game, $name . ' tiến ' . $dice . ' bước đến ' . tileLabel($rules['board'][$player['position']]) . '.', 'turn');
                    settleTile($rules, $game, $path, $choose);
                } elseif ($player['jailed'] >= 3) {
                    $bail = scaled($rules, $game, 100);
                    chargeGold($rules, $game, $bail);
                    unset($player['jailed'], $game['doubles']);
                    gameLog($game, $name . ' đã hết 3 lượt tung đôi (' . $die1 . '-' . $die2 . '), bắt buộc nộp ' . goldText($bail) . ' và ra tù!', 'money');
                    movePlayer($rules, $game, $path, $dice);
                    gameLog($game, $name . ' tiến ' . $dice . ' bước đến ' . tileLabel($rules['board'][$player['position']]) . '.', 'turn');
                    settleTile($rules, $game, $path, $choose);
                } else {
                    $attempt = $player['jailed'];
                    $player['jailed'] = $attempt + 1;
                    gameLog($game, $name . ' tung ' . $die1 . ' và ' . $die2 . ' (lượt ' . $attempt . '/3, không trùng), tiếp tục ở trong Nhà tù.');
                    nextTurn($rules, $game, true);
                }
                break;
            }
            if ($die1 === $die2) {
                $streak = ($game['doubles'] ?? 0) + 1;
                if ($streak >= 3) {
                    unset($game['doubles']);
                    $path[] = $player['position'] = $rules['jailTile'];
                    $player['jailed'] = 1;
                    gameLog($game, $name . ' tung đôi 3 lần liên tiếp (' . $die1 . '-' . $die2 . '), vào thẳng Nhà tù!');
                    nextTurn($rules, $game, true);
                    break;
                }
                $game['doubles'] = $streak;
                gameLog($game, $name . ' tung đôi ' . $die1 . '-' . $die2 . ' (lần ' . $streak . '), được tung tiếp sau khi xong ô này.');
            } else {
                unset($game['doubles']);
            }
            movePlayer($rules, $game, $path, $dice);
            gameLog($game, $name . ' tung ' . $die1 . ' + ' . $die2 . ' = ' . $dice . ', đến ' . tileLabel($rules['board'][$player['position']]) . '.', 'turn');
            settleTile($rules, $game, $path, $choose);
            break;
        case 'pay-bail':
            $bail = scaled($rules, $game, 100);
            if ($phase !== 'roll' || empty($player['jailed']) || $player['gold'] < $bail) return null;
            chargeGold($rules, $game, $bail);
            unset($player['jailed']);
            gameLog($game, $name . ' đóng ' . goldText($bail) . ' để ra tù.', 'money');
            break;
        case 'use-jail-card':
            if ($phase !== 'roll' || empty($player['jailed']) || empty($player['jailCards'])) return null;
            $left = $player['jailCards'] - 1;
            if ($left > 0) $player['jailCards'] = $left;
            else unset($player['jailCards']);
            unset($player['jailed']);
            gameLog($game, $name . ' dùng Thẻ ra tù miễn phí!');
            break;
        case 'wait-jail':
            if ($phase !== 'roll' || empty($player['jailed'])) return null;
            unset($player['jailed']);
            gameLog($game, $name . ' nghỉ một lượt để ra tù.');
            nextTurn($rules, $game);
            break;
        case 'buy': case 'takeover':
            $buy = $action['type'] === 'buy';
            if (!$landmark || $phase !== ($buy ? 'buy' : 'takeover')) return null;
            $level = $buy ? $action['level'] : $property['level'];
            if ($buy && ($property || ($level > 0 && (!empty($landmark['coast']) || in_array($landmark['category'] ?? '', ['station', 'utility'], true))))) return null;
            $price = $buy ? propertyValue($rules, $game, $index, $level) : takeoverCost($rules, $game);
            if ($price === null || $player['gold'] < $price) return null;
            $player['gold'] -= $price;
            $player['fame'] += $buy ? 1 + $level : 1;
            $game['properties'][$index] = ['owner' => $seat, 'level' => $level];
            if ($property && ($game['festivalTile'] ?? null) === $index) $game['festivalTile'] = null;
            $game['phase'] = 'manage';
            $game['upgraded'] = true;
            if ($property) {
                creditGold($game['players'][$property['owner']], $price);
                gameLog($game, $name . ' mua lại ' . $landmark['name'] . ' từ Người chơi ' . ($property['owner'] + 1) . ' với giá ' . goldText($price) . '.', 'money');
            } else {
                gameLog($game, $name . ' mua ' . $landmark['name'] . ($level > 0 ? ' (cấp ' . $level . ' · ' . $rules['levels'][$level] . ')' : '') . '.', 'money');
            }
            $goal = collectionGoal($rules, $game, $seat);
            if ($goal !== null) {
                $game['phase'] = 'finished';
                gameLog($game, $name . ' chiến thắng! ' . $goal . '.');
            } else {
                if (isset($landmark['group']) && combo($rules, $game, $index)) gameLog($game, $name . ' hoàn thành ' . $rules['routes'][$landmark['group']]['name'] . ', phí ghé thăm ×' . $rules['comboMultiplier'] . '.');
                nextTurn($rules, $game);
            }
            break;
        case 'upgrade':
            if ($phase !== 'manage' || $game['round'] < 2 || $action['tile'] !== $index || $game['upgraded'] || !$landmark || ($property['owner'] ?? null) !== $seat
                || !empty($landmark['coast']) || in_array($landmark['category'] ?? '', ['station', 'utility'], true) || $property['level'] >= $rules['wonderLevel']) return null;
            $level = $property['level'];
            $cost = scaled($rules, $game, $level === $rules['hotelLevel'] ? (int) round($landmark['price'] * .65) : $landmark['upgrades'][$level]);
            if ($player['gold'] < $cost) return null;
            $player['gold'] -= $cost;
            $player['fame']++;
            $game['properties'][$index]['level']++;
            $game['upgraded'] = true;
            gameLog($game, $name . ' nâng cấp ' . tileLabel($tile) . ' lên cấp ' . ($level + 1) . ' · ' . $rules['levels'][$level + 1] . '.', 'money');
            nextTurn($rules, $game);
            break;
        case 'festival':
            $target = $action['tile'];
            if ($phase !== 'festival' || ($game['properties'][$target]['owner'] ?? null) !== $seat) return null;
            $game['festivalTile'] = $target;
            $game['phase'] = 'manage';
            gameLog($game, $name . ' tổ chức lễ hội tại ' . tileLabel($rules['board'][$target]) . ' (phí ghé thăm ×' . festivalMultiplier($rules, $game, $target) . ').');
            break;
        case 'fly':
            $target = $action['tile'];
            if ($phase !== 'airport' || $rules['board'][$target]['kind'] !== 'landmark') return null;
            $path[] = $player['position'] = $target;
            gameLog($game, $name . ' bay đến ' . tileLabel($rules['board'][$target]) . '.');
            settleTile($rules, $game, $path, $choose);
            break;
        case 'pass':
            if (!in_array($phase, ['buy', 'takeover', 'festival', 'airport'], true)) return null;
            nextTurn($rules, $game);
            break;
        case 'end':
            if ($phase !== 'manage') return null;
            nextTurn($rules, $game);
            break;
        default: return null;
    }
    return ['action' => $action, 'path' => $path, 'dice' => $dice];
}
