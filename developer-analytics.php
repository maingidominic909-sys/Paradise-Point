<?php
declare(strict_types=1);
date_default_timezone_set('Africa/Nairobi');

/*
 * Paradise Point first-party analytics + developer authentication.
 * Event collection is enabled only after the visitor accepts analytics.
 * No booking names, phone numbers, message contents, or raw IP addresses
 * are collected by this endpoint.
 */
session_name('PP_DEV_SESSION');
session_cache_limiter('nocache');
$isHttps = (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off')
    || (($_SERVER['HTTP_X_FORWARDED_PROTO'] ?? '') === 'https');
session_set_cookie_params([
    'lifetime' => 0,
    'path' => '/',
    'secure' => $isHttps,
    'httponly' => true,
    'samesite' => 'Strict',
]);
session_start();

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store, no-cache, must-revalidate, max-age=0');
header('X-Content-Type-Options: nosniff');
header('Referrer-Policy: no-referrer');

const PP_PASSWORD_HASH = '$2y$12$3oiy7ejzBXpLwJle0NAbBOJtiZYUI3a50H5v1XLFrIhIINd4Te41C';
const PP_DATA_DIR = __DIR__ . '/private-analytics';
const PP_SESSION_TTL = 600; // 10-minute idle fallback if the browser closes unexpectedly

function pp_reply(int $status, array $payload): void {
    http_response_code($status);
    echo json_encode($payload, JSON_UNESCAPED_SLASHES);
    exit;
}
function pp_data_dir(): bool {
    if (!is_dir(PP_DATA_DIR) && !@mkdir(PP_DATA_DIR, 0700, true) && !is_dir(PP_DATA_DIR)) return false;
    return is_writable(PP_DATA_DIR);
}
function pp_read_json(string $path): array {
    if (!is_file($path)) return [];
    $raw = @file_get_contents($path);
    $data = is_string($raw) ? json_decode($raw, true) : null;
    return is_array($data) ? $data : [];
}
function pp_write_json(string $path, array $data): bool {
    $tmp = $path . '.tmp';
    $ok = @file_put_contents($tmp, json_encode($data, JSON_UNESCAPED_SLASHES), LOCK_EX);
    return $ok !== false && @rename($tmp, $path);
}
function pp_authenticated(): bool {
    $valid = !empty($_SESSION['pp_dev_auth'])
        && !empty($_SESSION['pp_dev_auth_at'])
        && (time() - (int)$_SESSION['pp_dev_auth_at']) < PP_SESSION_TTL;
    if ($valid) $_SESSION['pp_dev_auth_at'] = time();
    return $valid;
}
function pp_body(): array {
    $raw = file_get_contents('php://input');
    if (!is_string($raw) || strlen($raw) > 4096) pp_reply(413, ['ok' => false]);
    $data = json_decode($raw, true);
    return is_array($data) ? $data : [];
}
function pp_clean(string $value, int $max): string {
    $value = preg_replace('/[\x00-\x1F\x7F<>]/u', '', $value) ?? '';
    return substr(trim($value), 0, $max);
}

$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';
$action = $_GET['action'] ?? '';

if ($action === 'login' && $method === 'POST') {
    $body = pp_body();
    $password = is_string($body['password'] ?? null) ? $body['password'] : '';
    if (!pp_data_dir()) pp_reply(503, ['ok' => false, 'message' => 'Analytics storage is unavailable.']);

    // Rate limit by a one-way IP digest. The raw address is never saved.
    $ipDigest = hash('sha256', (string)($_SERVER['REMOTE_ADDR'] ?? 'unknown') . '|paradise-point-login');
    $attemptFile = PP_DATA_DIR . '/login-attempts.json';
    $attempts = pp_read_json($attemptFile);
    $now = time();
    $recent = array_values(array_filter($attempts[$ipDigest] ?? [], static fn($t) => is_int($t) && $t > $now - 900));
    if (count($recent) >= 5) pp_reply(429, ['ok' => false, 'message' => 'Please wait before trying again.']);
    $recent[] = $now;
    $attempts[$ipDigest] = $recent;
    pp_write_json($attemptFile, $attempts);

    if (!password_verify($password, PP_PASSWORD_HASH)) pp_reply(401, ['ok' => false]);
    session_regenerate_id(true);
    $_SESSION['pp_dev_auth'] = true;
    $_SESSION['pp_dev_auth_at'] = $now;
    unset($attempts[$ipDigest]);
    pp_write_json($attemptFile, $attempts);
    pp_reply(200, ['ok' => true, 'redirect' => '/developer-dashboard.php']);
}

if (in_array($action, ['logout', 'lock'], true) && $method === 'POST') {
    $_SESSION = [];
    if (ini_get('session.use_cookies')) {
        $p = session_get_cookie_params();
        setcookie(session_name(), '', ['expires' => time() - 42000, 'path' => $p['path'], 'secure' => $p['secure'], 'httponly' => true, 'samesite' => 'Strict']);
    }
    session_destroy();
    pp_reply(200, ['ok' => true]);
}

if ($action === 'reset' && $method === 'POST') {
    if (!pp_authenticated()) pp_reply(401, ['ok' => false, 'message' => 'Session expired.']);
    $origin = $_SERVER['HTTP_ORIGIN'] ?? '';
    if ($origin !== '' && !in_array(parse_url($origin, PHP_URL_HOST), ['paradisepoint.co.ke', 'www.paradisepoint.co.ke'], true)) {
        pp_reply(403, ['ok' => false]);
    }
    if (!pp_data_dir()) pp_reply(503, ['ok' => false, 'message' => 'Analytics storage is unavailable.']);
    $file = PP_DATA_DIR . '/events.jsonl';
    $handle = @fopen($file, 'c+b');
    if (!$handle) pp_reply(503, ['ok' => false, 'message' => 'Could not reset analytics.']);
    if (!flock($handle, LOCK_EX)) { fclose($handle); pp_reply(503, ['ok' => false]); }
    $ok = ftruncate($handle, 0);
    fflush($handle);
    flock($handle, LOCK_UN);
    fclose($handle);
    if (!$ok) pp_reply(503, ['ok' => false, 'message' => 'Could not reset analytics.']);
    pp_reply(200, ['ok' => true, 'message' => 'Analytics reset.']);
}

if ($action === 'event' && $method === 'POST') {
    $body = pp_body();
    $allowed = [
        'page_view', 'whatsapp_click', 'phone_click', 'booking_link_click',
        'maps_click', 'link_click', 'button_click', 'booking_request_whatsapp', 'booking_request_call',
        'booking_request_sms', 'other_contact_click'
    ];
    $event = is_string($body['event'] ?? null) ? $body['event'] : '';
    $visitor = is_string($body['visitor_id'] ?? null) ? $body['visitor_id'] : '';
    $session = is_string($body['session_id'] ?? null) ? $body['session_id'] : '';
    if (!in_array($event, $allowed, true)
        || !preg_match('/^[a-f0-9]{32}$/', $visitor)
        || !preg_match('/^[a-f0-9]{32}$/', $session)) {
        pp_reply(400, ['ok' => false]);
    }
    if (!pp_data_dir()) pp_reply(503, ['ok' => false]);
    $origin = $_SERVER['HTTP_ORIGIN'] ?? '';
    if ($origin !== '' && !in_array(parse_url($origin, PHP_URL_HOST), ['paradisepoint.co.ke', 'www.paradisepoint.co.ke'], true)) {
        pp_reply(403, ['ok' => false]);
    }
    $page = pp_clean(is_string($body['page'] ?? null) ? $body['page'] : '/', 180);
    if ($page === '' || $page[0] !== '/') $page = '/';
    $title = pp_clean(is_string($body['title'] ?? null) ? $body['title'] : '', 100);
    $label = pp_clean(is_string($body['label'] ?? null) ? $body['label'] : '', 100);
    $source = pp_clean(is_string($body['source'] ?? null) ? $body['source'] : '', 32);
    $row = [
        'at' => gmdate('c'),
        'event' => $event,
        'visitor' => $visitor,
        'session' => $session,
        'page' => $page,
        'title' => $title,
        'label' => $label,
        'source' => $source
    ];
    $file = PP_DATA_DIR . '/events.jsonl';
    $handle = @fopen($file, 'ab');
    if (!$handle) pp_reply(503, ['ok' => false]);
    flock($handle, LOCK_EX);
    fwrite($handle, json_encode($row, JSON_UNESCAPED_SLASHES) . "\n");
    fflush($handle);
    flock($handle, LOCK_UN);
    fclose($handle);
    pp_reply(202, ['ok' => true]);
}

if ($action === 'summary' && $method === 'GET') {
    if (!pp_authenticated()) pp_reply(401, ['ok' => false]);
    if (!pp_data_dir()) pp_reply(200, ['ok' => true, 'summary' => ['events' => 0, 'visitors' => 0, 'sessions' => 0, 'whatsapp' => 0, 'phone' => 0, 'booking_links' => 0, 'counts' => [], 'pages' => [], 'actions' => [], 'clicks' => [], 'daily' => [], 'recent' => []]]);
    $file = PP_DATA_DIR . '/events.jsonl';
    $rows = [];
    if (is_file($file)) {
        $handle = @fopen($file, 'rb');
        if ($handle) {
            while (($line = fgets($handle)) !== false) {
                $item = json_decode($line, true);
                if (!is_array($item) || empty($item['at'])) continue;
                $time = strtotime((string)$item['at']);
                if ($time !== false && $time >= time() - 30 * 86400) $rows[] = $item;
            }
            fclose($handle);
        }
    }
    $visitors = []; $sessions = []; $pages = []; $actions = []; $clicks = []; $counts = []; $daily = [];
    foreach ($rows as $row) {
        $visitors[$row['visitor'] ?? ''] = true;
        $sessions[$row['session'] ?? ''] = true;
        $page = (string)($row['page'] ?? '/');
        $pages[$page] = ($pages[$page] ?? 0) + (($row['event'] ?? '') === 'page_view' ? 1 : 0);
        $event = (string)($row['event'] ?? '');
        $counts[$event] = ($counts[$event] ?? 0) + 1;
        $eventTime = strtotime((string)($row['at'] ?? ''));
        $day = $eventTime === false ? date('Y-m-d') : date('Y-m-d', $eventTime);
        if (!isset($daily[$day])) $daily[$day] = ['day' => $day, 'views' => 0, 'clicks' => 0];
        if ($event === 'page_view') $daily[$day]['views']++;
        else $daily[$day]['clicks']++;
        if ($event !== 'page_view') $actions[$event] = ($actions[$event] ?? 0) + 1;
        if (in_array($event, ['link_click','button_click','whatsapp_click','phone_click','maps_click','booking_link_click'], true)) {
            $label = (string)($row['label'] ?? 'Unlabelled');
            if ($label === '') $label = 'Unlabelled';
            $clicks[$label] = ($clicks[$label] ?? 0) + 1;
        }
    }
    arsort($pages); arsort($actions);
    $dailyRows = [];
    $today = new DateTimeImmutable('today', new DateTimeZone('Africa/Nairobi'));
    for ($offset = 13; $offset >= 0; $offset--) {
        $day = $today->modify('-' . $offset . ' days')->format('Y-m-d');
        $dailyRows[] = $daily[$day] ?? ['day' => $day, 'views' => 0, 'clicks' => 0];
    }
    $recent = array_slice(array_reverse($rows), 0, 25);
    pp_reply(200, ['ok' => true, 'summary' => [
        'events' => count($rows),
        'visitors' => count($visitors),
        'sessions' => count($sessions),
        'whatsapp' => ($counts['whatsapp_click'] ?? 0) + ($counts['booking_request_whatsapp'] ?? 0),
        'phone' => ($counts['phone_click'] ?? 0) + ($counts['booking_request_call'] ?? 0),
        'booking_links' => $counts['booking_link_click'] ?? 0,
        'counts' => $counts,
        'pages' => array_slice($pages, 0, 10, true),
        'actions' => $actions,
        'clicks' => array_slice($clicks, 0, 10, true),
        'daily' => $dailyRows,
        'recent' => $recent
    ]]);
}

pp_reply(404, ['ok' => false]);
