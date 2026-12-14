<?php
/**
 * Paradise Point live SEO check + IndexNow publisher for Truehost/cPanel.
 *
 * Run from cPanel Terminal:
 *   php -q /home/CPANEL_USERNAME/public_html/scripts/submit-indexnow.php
 *
 * Or schedule that same command in cPanel > Cron Jobs (once daily).
 * CLI-only: this script cannot be triggered by a public web request.
 */
declare(strict_types=1);

if (PHP_SAPI !== 'cli') {
    http_response_code(404);
    exit("Not found.\n");
}

$base = 'https://paradisepoint.co.ke';
$key = '3bf7bfe5e6ce8a89fd1b9969efb33d95';
$keyUrl = $base . '/' . $key . '.txt';
$errors = [];
$warnings = [];

function ppFetch(string $url, int $timeout = 15): array {
    $context = stream_context_create([
        'http' => [
            'timeout' => $timeout,
            'ignore_errors' => true,
            'user_agent' => 'ParadisePoint-SEO-Health/1.0',
        ],
        'ssl' => ['verify_peer' => true, 'verify_peer_name' => true],
    ]);
    $body = @file_get_contents($url, false, $context);
    $headers = $http_response_header ?? [];
    $status = 0;
    if (isset($headers[0]) && preg_match('/\s(\d{3})\s/', $headers[0], $m)) $status = (int)$m[1];
    return [$status, $body === false ? '' : $body];
}

function ppAttr(string $tag, string $name): string {
    $pattern = '/\b' . preg_quote($name, '/') . '\s*=\s*(?:"([^"]*)"|\x27([^\x27]*)\x27|([^\s>]+))/i';
    if (!preg_match($pattern, $tag, $m)) return '';
    return trim($m[1] ?? $m[2] ?? $m[3] ?? '');
}

function ppReport(string $level, string $message): void {
    echo '[' . $level . '] ' . $message . "\n";
}

echo "PARADISE POINT — LIVE SEO HEALTH + INDEXNOW\n";
echo "============================================\n";

// 1. Robots.txt
echo "Checking robots.txt...\n";
[$robotsStatus, $robots] = ppFetch($base . '/robots.txt');
if ($robotsStatus !== 200) {
    $errors[] = "robots.txt returned HTTP {$robotsStatus}.";
} elseif (strpos($robots, 'Sitemap: ' . $base . '/sitemap.xml') === false) {
    $errors[] = 'robots.txt does not advertise the canonical XML sitemap.';
} else {
    ppReport('PASS', 'robots.txt is reachable and advertises sitemap.xml.');
}

// 2. XML and text sitemap
echo "Checking live sitemaps...\n";
[$xmlStatus, $xml] = ppFetch($base . '/sitemap.xml');
[$txtStatus, $txt] = ppFetch($base . '/sitemap.txt');
if ($xmlStatus !== 200 || trim($xml) === '') {
    $errors[] = "sitemap.xml returned HTTP {$xmlStatus} or was empty.";
}
if ($txtStatus !== 200 || trim($txt) === '') {
    $warnings[] = "sitemap.txt returned HTTP {$txtStatus} or was empty.";
}
$urls = [];
if ($xmlStatus === 200 && preg_match_all('~<loc>\s*(.*?)\s*</loc>~is', $xml, $matches)) {
    foreach ($matches[1] as $rawUrl) {
        $url = trim(html_entity_decode($rawUrl, ENT_QUOTES | ENT_XML1, 'UTF-8'));
        if ($url === '') continue;
        $parts = parse_url($url);
        if (($parts['scheme'] ?? '') !== 'https' || strtolower($parts['host'] ?? '') !== 'paradisepoint.co.ke') {
            $errors[] = "Non-canonical URL in sitemap: {$url}";
            continue;
        }
        $urls[$url] = true;
    }
}
$urlList = array_keys($urls);
if (count($urlList) === 0) $errors[] = 'No canonical URLs were found in sitemap.xml.';
if ($xmlStatus === 200 && count($urlList) !== count($matches[1] ?? [])) {
    $errors[] = 'sitemap.xml contains duplicate or invalid URL entries.';
}
if ($txtStatus === 200 && trim($txt) !== '') {
    $textUrls = array_values(array_filter(array_map('trim', preg_split('/\r?\n/', trim($txt)))));
    $xmlSorted = $urlList;
    sort($xmlSorted);
    $textSorted = $textUrls;
    sort($textSorted);
    if ($xmlSorted !== $textSorted) $errors[] = 'sitemap.txt does not match the URLs in sitemap.xml.';
}
if ($urlList) ppReport('PASS', count($urlList) . ' unique canonical URLs found in sitemap.xml.');

// 3. Live page crawl: status, title, description, canonical, JSON-LD
echo "Checking individual sitemap pages...\n";
$pageCount = 0;
foreach ($urlList as $url) {
    [$status, $html] = ppFetch($url, 15);
    if ($status !== 200 || trim($html) === '') {
        $errors[] = "{$url} returned HTTP {$status} or an empty response.";
        continue;
    }
    $pageCount++;
    if (!preg_match('~<title\b[^>]*>(.*?)</title>~is', $html, $titleMatch) || trim(strip_tags($titleMatch[1])) === '') {
        $errors[] = "{$url} is missing a title.";
    }
    $description = '';
    if (preg_match_all('~<meta\b[^>]*>~i', $html, $metaTags)) {
        foreach ($metaTags[0] as $tag) {
            if (strtolower(ppAttr($tag, 'name')) === 'description') {
                $description = ppAttr($tag, 'content');
                break;
            }
        }
    }
    if ($description === '') $errors[] = "{$url} is missing its meta description.";
    $canonical = '';
    if (preg_match_all('~<link\b[^>]*>~i', $html, $linkTags)) {
        foreach ($linkTags[0] as $tag) {
            if (strtolower(ppAttr($tag, 'rel')) === 'canonical') {
                $canonical = ppAttr($tag, 'href');
                break;
            }
        }
    }
    if ($canonical !== $url) $errors[] = "{$url} has a missing or mismatched canonical URL.";
    $jsonLdCount = 0;
    if (preg_match_all('~<script\b[^>]*type\s*=\s*["\x27]application/ld\+json["\x27][^>]*>(.*?)</script>~is', $html, $jsonBlocks)) {
        foreach ($jsonBlocks[1] as $json) {
            json_decode(trim($json), true);
            if (json_last_error() !== JSON_ERROR_NONE) {
                $errors[] = "{$url} contains invalid JSON-LD structured data.";
            } else {
                $jsonLdCount++;
            }
        }
    }
    if ($jsonLdCount === 0) $warnings[] = "{$url} has no valid JSON-LD structured data block.";
    if (preg_match_all('~<meta\b[^>]*>~i', $html, $metaTags2)) {
        foreach ($metaTags2[0] as $tag) {
            if (strtolower(ppAttr($tag, 'name')) === 'robots' && stripos(ppAttr($tag, 'content'), 'noindex') !== false) {
                $errors[] = "{$url} is listed in the sitemap but marked noindex.";
            }
        }
    }
}
if ($pageCount === count($urlList) && $pageCount > 0) {
    ppReport('PASS', "All {$pageCount} sitemap pages returned HTTP 200.");
}

// 4. Truehost IndexNow key file
echo "Checking the live IndexNow key file...\n";
[$keyStatus, $publishedKey] = ppFetch($keyUrl);
$keyVerified = $keyStatus === 200 && trim($publishedKey) === $key;
if (!$keyVerified) {
    $errors[] = "IndexNow key verification failed (HTTP {$keyStatus}); upload {$key}.txt to public_html with the exact key text.";
} else {
    ppReport('PASS', 'Truehost IndexNow key file is reachable and matches.');
}

foreach ($warnings as $warning) ppReport('WARN', $warning);
foreach ($errors as $error) ppReport('FAIL', $error);
if ($errors) {
    ppReport('STOP', 'SEO checks found ' . count($errors) . ' blocking issue(s). IndexNow submission was not sent.');
    exit(1);
}

// 5. Submit all verified canonical URLs to IndexNow
echo "Submitting {$pageCount} checked page URL(s) to IndexNow...\n";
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
    $indexNowStatus = (int)curl_getinfo($ch, CURLINFO_HTTP_CODE);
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
    $indexNowStatus = 0;
    if (isset($headers[0]) && preg_match('/\s(\d{3})\s/', $headers[0], $m)) $indexNowStatus = (int)$m[1];
    if ($responseBody === false) {
        fwrite(STDERR, "ERROR: IndexNow POST failed. Check outbound HTTPS access in cPanel.\n");
        exit(1);
    }
}
if (!in_array($indexNowStatus, [200, 202], true)) {
    fwrite(STDERR, "ERROR: IndexNow returned HTTP {$indexNowStatus}.\n");
    if (is_string($responseBody) && $responseBody !== '') fwrite(STDERR, $responseBody . "\n");
    exit(1);
}
ppReport('SUCCESS', "IndexNow accepted {$pageCount} URLs (HTTP {$indexNowStatus}).");
ppReport('INFO', 'IndexNow acceptance is not a guarantee of indexing or ranking.');
