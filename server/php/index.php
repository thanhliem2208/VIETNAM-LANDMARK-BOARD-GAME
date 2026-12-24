<?php

declare(strict_types=1);

final class RequestError extends RuntimeException {}

function fail(int $status, string $message): never
{
    throw new RequestError($message, $status);
}

function query(PDO $db, string $sql, array $args = []): PDOStatement
{
    $statement = $db->prepare($sql);
    $statement->execute($args);
    return $statement;
}

function json(mixed $value): string
{
    return json_encode($value, JSON_UNESCAPED_UNICODE | JSON_THROW_ON_ERROR);
}

function rateLimit(PDO $db, string $bucket, int $limit): void
{
    $key = hash('sha256', $bucket . ':' . ($_SERVER['REMOTE_ADDR'] ?? ''));
    $minute = intdiv(time(), 60);
    if (random_int(1, 32) === 1) query($db, 'DELETE FROM heritage_limits WHERE window_id < ?', [$minute - 1]);
    query($db, 'INSERT INTO heritage_limits VALUES (?, ?, 1) ON DUPLICATE KEY UPDATE attempts = attempts + 1', [$key, $minute]);
    if ((int) query($db, 'SELECT attempts FROM heritage_limits WHERE bucket = ? AND window_id = ?', [$key, $minute])->fetchColumn() > $limit) {
        fail(429, 'Bạn đã thử quá nhiều lần. Hãy thử lại sau.');
    }
}

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
header('X-Content-Type-Options: nosniff');
$db = null;
try {
    $scope = isset($_GET['room']) ? 'room' : 'account';
    $route = $_GET[$scope] ?? '';
    if (!is_string($route) || !preg_match('/^[a-z]+$/D', $route)) fail(404, 'Không tìm thấy chức năng.');
    $read = $scope === 'room' ? $route === 'status' : $route === 'profile';
    $origin = $_SERVER['HTTP_ORIGIN'] ?? '';
    $host = $_SERVER['HTTP_HOST'] ?? '';
    if (($_SERVER['HTTP_SEC_FETCH_SITE'] ?? '') === 'cross-site' || ($origin !== '' && !in_array($origin, ['https://' . $host, 'http://' . $host], true))) {
        fail(403, 'Yêu cầu khác máy chủ.');
    }
    if (($_SERVER['REQUEST_METHOD'] ?? '') !== ($read ? 'GET' : 'POST')) fail(405, 'Yêu cầu không hợp lệ.');
    $data = [];
    if (!$read) {
        if (strtolower(trim(explode(';', $_SERVER['CONTENT_TYPE'] ?? '')[0])) !== 'application/json') fail(415, 'Cần gửi JSON.');
        $input = fopen('php://input', 'rb');
        if ($input === false) fail(400, 'Không thể đọc dữ liệu.');
        $raw = stream_get_contents($input, 4097);
        fclose($input);
        if ($raw === false || strlen($raw) > 4096) fail(413, 'Dữ liệu quá dài.');
        $object = json_decode($raw);
        if (!$object instanceof stdClass) fail(400, 'Dữ liệu không hợp lệ.');
        $data = json_decode($raw, true, 512, JSON_THROW_ON_ERROR);
    }
    $privateConfig = dirname(__DIR__, 2) . '/heritage-config.php';
    $config = require is_file($privateConfig) ? $privateConfig : __DIR__ . '/config.php';
    if ($config['database'] === '' || $config['username'] === '') fail(503, 'Chưa cấu hình cơ sở dữ liệu MySQL.');
    $db = new PDO('mysql:host=' . $config['host'] . ';port=' . ($config['port'] ?? 3306) . ';dbname=' . $config['database'] . ';charset=utf8mb4', $config['username'], $config['password'], [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
        PDO::ATTR_EMULATE_PREPARES => false,
        PDO::ATTR_PERSISTENT => true,
    ]);
    $catalog = require __DIR__ . '/catalog.php';
    require __DIR__ . '/accounts.php';
    if ($scope === 'room') {
        $account = query($db, 'SELECT a.id, a.display_name, a.name FROM heritage_sessions s JOIN heritage_accounts a ON a.id = s.account_id WHERE s.token = ? AND s.expires > ?', [accountSession(), time()])->fetch();
        if (!$account) {
            http_response_code(401);
            echo json(['loginRequired' => true, 'message' => 'Bạn cần đăng nhập.']);
            exit;
        }
        require __DIR__ . '/game.php';
        require __DIR__ . '/rooms.php';
        $result = roomRequest($db, $route, $data, $catalog, $account);
    } else {
        $result = accountRequest($db, $route, $data, $catalog);
    }
    echo json($result);
} catch (RequestError $error) {
    if ($db?->inTransaction()) $db->rollBack();
    http_response_code($error->getCode());
    echo json(['message' => $error->getMessage()]);
} catch (Throwable $error) {
    if ($db?->inTransaction()) $db->rollBack();
    error_log('Heritage API: ' . get_class($error) . ' ' . $error->getCode() . ' ' . basename($error->getFile()) . ':' . $error->getLine());
    http_response_code(500);
    echo json(['message' => 'Không thể lưu dữ liệu lúc này. Kiểm tra cấu hình và bảng MySQL.']);
}
