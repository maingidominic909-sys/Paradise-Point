#!/usr/bin/env node
'use strict';
/* Paradise Point dependency-free SEO engine: sitemap generation and technical audit. */
const fs = require('node:fs');
const path = require('node:path');
const { execFileSync } = require('node:child_process');
const ROOT = path.resolve(__dirname, '..');
const SITE = 'https://paradisepoint.co.ke';
const EXCLUDED = new Set(['404.html']);
const REPORT_PATH = process.env.SEO_REPORT_PATH || path.join(ROOT, 'seo-health-report.json');
const writeSitemaps = process.argv.includes('--write-sitemaps');
const strict = process.argv.includes('--strict');

function attr(tag, name) {
  const re = new RegExp('\\b' + name + '\\s*=\\s*(?:"([^"]*)"|\\x27([^\\x27]*)\\x27|([^\\s>]+))', 'i');
  const m = tag.match(re);
  return m ? (m[1] || m[2] || m[3] || '').trim() : '';
}
function decodeEntities(s) {
  return s.replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>');
}
function lastModified(file) {
  try {
    return execFileSync('git', ['log', '-1', '--format=%cs', '--', file], { cwd: ROOT, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim() || new Date().toISOString().slice(0, 10);
  } catch { return new Date().toISOString().slice(0, 10); }
}
function listPages() {
  return fs.readdirSync(ROOT, { withFileTypes: true })
    .filter(x => x.isFile() && x.name.toLowerCase().endsWith('.html') && !EXCLUDED.has(x.name))
    .map(x => x.name)
    .sort((a, b) => a === 'index.html' ? -1 : b === 'index.html' ? 1 : a.localeCompare(b));
}
function escapeXml(s) {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&apos;');
}
function pageUrl(file) { return file === 'index.html' ? SITE + '/' : SITE + '/' + encodeURI(file); }
function addIssue(list, severity, file, message) { list.push({ severity, file, message }); }
function localTarget(raw, fromFile) {
  if (!raw || /^(?:[a-z][a-z0-9+.-]*:|\/\/|#)/i.test(raw)) return null;
  const clean = decodeEntities(raw.split('#')[0].split('?')[0]);
  if (!clean) return null;
  let pathname;
  try { pathname = decodeURIComponent(new URL(clean, 'https://local.invalid/' + fromFile).pathname); }
  catch { return null; }
  if (pathname.startsWith('/')) pathname = pathname.slice(1);
  if (!pathname || pathname.endsWith('/')) pathname += 'index.html';
  return path.normalize(path.join(ROOT, pathname));
}

const pages = listPages();
const issues = [];
const seenTitles = new Map(), seenDescriptions = new Map(), seenCanonicals = new Map();
const pageData = [];
const existingImageEntries = new Map();
try {
  const oldXml = fs.readFileSync(path.join(ROOT, 'sitemap.xml'), 'utf8');
  for (const block of oldXml.matchAll(new RegExp('<url>([\\s\\S]*?)</url>', 'gi'))) {
    const loc = (block[1].match(new RegExp('<loc>([\\s\\S]*?)</loc>', 'i')) || [,''])[1].trim();
    const images = [...block[1].matchAll(new RegExp('<image:loc>([\\s\\S]*?)</image:loc>', 'gi'))].map(m => m[1].trim());
    if (loc && images.length) existingImageEntries.set(loc, images);
  }
} catch {}
for (const file of pages) {
  const html = fs.readFileSync(path.join(ROOT, file), 'utf8');
  const title = (html.match(/<title\b[^>]*>([\s\S]*?)<\/title>/i) || [,''])[1].replace(/\s+/g, ' ').trim();
  const descriptionTag = (html.match(/<meta\b(?=[^>]*\bname\s*=\s*["']description["'])[^>]*>/i) || [,''])[0];
  const description = attr(descriptionTag, 'content');
  const canonicalTag = (html.match(/<link\b(?=[^>]*\brel\s*=\s*["']canonical["'])[^>]*>/i) || [,''])[0];
  const canonical = attr(canonicalTag, 'href');
  const robotsTag = (html.match(/<meta\b(?=[^>]*\bname\s*=\s*["']robots["'])[^>]*>/i) || [,''])[0];
  const robots = attr(robotsTag, 'content').toLowerCase();
  const ogTitleTag = (html.match(/<meta\b(?=[^>]*\bproperty\s*=\s*["']og:title["'])[^>]*>/i) || [,''])[0];
  const ogImageTag = [...html.matchAll(/<meta\b[^>]*>/gi)].map(m => m[0]).find(tag => /\bproperty\s*=\s*["']og:image["']/i.test(tag)) || '';

  if (!title) addIssue(issues, 'error', file, 'Missing title element.');
  else {
    if (title.length < 25 || title.length > 65) addIssue(issues, 'warning', file, 'Title length ' + title.length + '; review suggested 25–65 characters.');
    if (seenTitles.has(title)) addIssue(issues, 'warning', file, 'Duplicate title also used by ' + seenTitles.get(title) + '.');
    else seenTitles.set(title, file);
  }
  if (!description) addIssue(issues, 'error', file, 'Missing meta description.');
  else {
    if (description.length < 70 || description.length > 170) addIssue(issues, 'warning', file, 'Meta description length ' + description.length + '; review suggested 70–170 characters.');
    if (seenDescriptions.has(description)) addIssue(issues, 'warning', file, 'Duplicate description also used by ' + seenDescriptions.get(description) + '.');
    else seenDescriptions.set(description, file);
  }
  if (!canonical || !/^https:\/\/paradisepoint\.co\.ke\//.test(canonical)) addIssue(issues, 'error', file, 'Missing or non-canonical HTTPS canonical URL.');
  else if (seenCanonicals.has(canonical)) addIssue(issues, 'error', file, 'Duplicate canonical also used by ' + seenCanonicals.get(canonical) + '.');
  else seenCanonicals.set(canonical, file);
  if (robots.includes('noindex')) addIssue(issues, 'info', file, 'Page is noindex and excluded from sitemap.');
  if (!ogTitleTag) addIssue(issues, 'warning', file, 'Missing Open Graph title.');
  if (!ogImageTag || !attr(ogImageTag, 'content')) addIssue(issues, 'warning', file, 'Missing Open Graph image.');

  const jsonLdMatches = [...html.matchAll(/<script\b[^>]*type\s*=\s*["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)];
  for (const match of jsonLdMatches) {
    try { JSON.parse(match[1].trim()); }
    catch (e) { addIssue(issues, 'error', file, 'Invalid JSON-LD: ' + e.message); }
  }
  if (!jsonLdMatches.length) addIssue(issues, 'warning', file, 'No JSON-LD structured data block found.');

  for (const match of html.matchAll(/<img\b[^>]*>/gi)) {
    const tag = match[0];
    if (!attr(tag, 'alt')) addIssue(issues, 'warning', file, 'Image missing descriptive alt text.');
    if (!/\b(?:loading|fetchpriority)\s*=/.test(tag)) addIssue(issues, 'info', file, 'Image has no explicit loading/fetch-priority hint; review whether lazy loading is appropriate.');
  }
  for (const match of html.matchAll(/\b(?:href|src)\s*=\s*(?:"([^"]*)"|'([^']*)')/gi)) {
    const raw = match[1] || match[2] || '';
    const target = localTarget(raw, file);
    if (target && !fs.existsSync(target)) addIssue(issues, 'warning', file, 'Broken local reference: ' + raw);
  }
  pageData.push({ file, url: pageUrl(file), lastmod: lastModified(file), noindex: robots.includes('noindex') });
}
const indexable = pageData.filter(p => !p.noindex);
const xmlLines = [
  '<?xml version="1.0" encoding="UTF-8"?>',
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">'
];
for (const page of indexable) {
  const oldImages = existingImageEntries.get(page.url) || [];
  const html = fs.readFileSync(path.join(ROOT, page.file), 'utf8');
  const ogImageTag = [...html.matchAll(/<meta\b[^>]*>/gi)].map(m => m[0]).find(tag => /\bproperty\s*=\s*["']og:image["']/i.test(tag)) || '';
  const ogImage = attr(ogImageTag, 'content');
  const images = [...new Set([...oldImages, ...(ogImage ? [ogImage] : [])])].slice(0, 10);
  xmlLines.push('  <url>', '    <loc>' + escapeXml(page.url) + '</loc>', '    <lastmod>' + page.lastmod + '</lastmod>');
  for (const imageUrl of images) xmlLines.push('    <image:image><image:loc>' + escapeXml(imageUrl) + '</image:loc></image:image>');
  xmlLines.push('  </url>');
}
xmlLines.push('</urlset>', '');
const xml = xmlLines.join('\n');
const txt = indexable.map(p => p.url).join('\n') + '\n';
if (writeSitemaps) {
  fs.writeFileSync(path.join(ROOT, 'sitemap.xml'), xml, 'utf8');
  fs.writeFileSync(path.join(ROOT, 'sitemap.txt'), txt, 'utf8');
}
const errors = issues.filter(x => x.severity === 'error').length;
const warnings = issues.filter(x => x.severity === 'warning').length;
const report = { generatedAt: new Date().toISOString(), site: SITE, pagesDiscovered: pages.length, indexablePages: indexable.length, errors, warnings, issues };
fs.writeFileSync(REPORT_PATH, JSON.stringify(report, null, 2) + '\n', 'utf8');
console.log('Paradise Point SEO engine: ' + pages.length + ' HTML pages scanned; ' + indexable.length + ' indexable.');
console.log('SEO audit: ' + errors + ' error(s), ' + warnings + ' warning(s).');
if (writeSitemaps) console.log('Generated sitemap.xml and sitemap.txt from current HTML files.');
for (const issue of issues) console.log('[' + issue.severity.toUpperCase() + '] ' + issue.file + ': ' + issue.message);
console.log('Report: ' + path.relative(ROOT, REPORT_PATH));
if (errors && strict) process.exitCode = 1;
