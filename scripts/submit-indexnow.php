<?php
/**
 * Paradise Point — IndexNow publisher for Truehost/cPanel.
 *
 * Run from cPanel Terminal or a cPanel Cron Job:
 *   php -q /home/CPANEL_USERNAME/public_html/scripts/submit-indexnow.php
 *
 * This script is CLI-only. It cannot be triggered by a public web request.
 * It verifies the public Truehost key file, reads the live XML sitemap,
 * and submits the canonical URLs to IndexNow.
 */
declare(strict_types=1);

if (PHP_SAPI !== 'cli') {
    http_response_code(404);
    exit("Not found.\n");
}

$base = 'https://paradisepoint.co.ke';
$key = '3bf7bfe5e6ce8a89fd1b9969efb33d95';
$keyUrl = $base . '/' . $key . '.txt';
$sitemapUrl = $base . '/sitemap.xml';

function fetchUrl(string $url, int $timeout = 20): array {
    $context = stream_context_create([
        'http' => [
            'timeout' => $timeout,
            'ignore_errors' => true,
            'user_agent' => 'ParadisePoint-IndexNow/1.0',
        ],
        'ssl' => [
            'verify_peer' => true,
            'verify_peer_name' => true,
        ],
    ]);
    $body = @file_get_contents($url, false, $context);
    $headers = $http_response_header ?? [];
    $status = 0;
    if (isset($headers[0]) && preg_match('/\s(\d{3})\s/', $headers[0], $m)) {
        $status = (int)$m[1];
    }
    return [$status, $body === false ? '' : $body, $headers];
}

echo "Checking the live IndexNow key file...\n";
[$keyStatus, $publishedKey] = fetchUrl($keyUrl);
if ($keyStatus !== 200 || trim($publishedKey) !== $key) {
    fwrite(STDERR, "ERROR: Truehost key verification failed (HTTP {$keyStatus}).\n");
    fwrite(STDERR, "Upload {$key}.txt to the public_html root, containing exactly the key, then retry.\n");
    exit(1);
}
echo "Key verified: {$keyUrl}\n";

echo "Reading the live XML sitemap...\n";
[$sitemapStatus, $xml] = fetchUrl($sitemapUrl);
if ($sitemapStatus !== 200 || trim($xml) === '') {
    fwrite(STDERR, "ERROR: Could not read the live sitemap (HTTP {$sitemapStatus}).\n");
    exit(1);
}

if (stripos($xml, '<urlset') === false) {
    fwrite(STDERR, "ERROR: Live sitemap does not contain a sitemap urlset.\\n");
    exit(1);
}

$urls = [];
if (preg_match_all('~<loc>\\s*(.*?)\\s*</loc>~is', $xml, $matches)) {
    foreach ($matches[1] as $rawUrl) {
        $url = trim(html_entity_decode($rawUrl, ENT_QUOTES | ENT_XML1, 'UTF-8'));
        if ($url === '') continue;
        $parts = parse_url($url);
        if (($parts['scheme'] ?? '') !== 'https' || strtolower($parts['host'] ?? '') !== 'paradisepoint.co.ke') {
            fwrite(STDERR, "ERROR: Non-canonical URL in sitemap: {$url}\\n");
            exit(1);
        }
        $urls[$url] = true;
    }
}
$urlList = array_keys($urls);
if (count($urlList) === 0) {
    fwrite(STDERR, "ERROR: No URLs found in the live sitemap.\n");
    exit(1);
}
echo "Validated " . count($urlList) . " unique canonical URLs.\n";

$payload = json_encode([
    'host' => 'paradisepoint.co.ke',
    'key' => $key,
    'keyLocation' => $keyUrl,
    'urlList' => $urlList,
], JSON_UNESCAPED_SLASHES);
if ($payload === false) {
    fwrite(STDERR, "ERROR: Could not encode IndexNow request.\n");
    exit(1);
}

echo "Submitting URLs to IndexNow...\n";
if (function_exists('curl_init')) {
    $ch = curl_init('https://api.indexnow.org/indexnow');
    curl_setopt_array($ch, [
        CURLOPT_POST => true,
        CURLOPT_POSTFIELDS => $payload,
        CURLOPT_HTTPHEADER => ['Content-Type: application/json; charset=utf-8'],
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_CONNECTTIMEOUT => 15,
        CURLOPT_TIMEOUT => 45,
    ]);
    $responseBody = curl_exec($ch);
    $status = (int)curl_getinfo($ch, CURLINFO_HTTP_CODE);
    $curlError = curl_error($ch);
    curl_close($ch);
    if ($responseBody === false) {
        fwrite(STDERR, "ERROR: IndexNow request failed: {$curlError}\n");
        exit(1);
    }
} else {
    $context = stream_context_create([
        'http' => [
            'method' => 'POST',
            'header' => "Content-Type: application/json; charset=utf-8\r\n",
            'content' => $payload,
            'timeout' => 45,
            'ignore_errors' => true,
        ],
        'ssl' => ['verify_peer' => true, 'verify_peer_name' => true],
    ]);
    $responseBody = @file_get_contents('https://api.indexnow.org/indexnow', false, $context);
    $headers = $http_response_header ?? [];
    $status = 0;
    if (isset($headers[0]) && preg_match('/\s(\d{3})\s/', $headers[0], $m)) {
        $status = (int)$m[1];
    }
    if ($responseBody === false) {
        fwrite(STDERR, "ERROR: IndexNow POST failed. Check cPanel outbound HTTPS access.\n");
        exit(1);
    }
}

if (!in_array($status, [200, 202], true)) {
    fwrite(STDERR, "ERROR: IndexNow returned HTTP {$status}.\n");
    if (is_string($responseBody) && $responseBody !== '') fwrite(STDERR, $responseBody . "\n");
    exit(1);
}

echo "SUCCESS: IndexNow accepted " . count($urlList) . " URLs (HTTP {$status}).\n";
echo "Note: acceptance is not a guarantee of indexing or ranking.\n";
