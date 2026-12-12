/* Minimal static server for the Paradise Point preview.
 *
 * python3 -m http.server answers HTTP/1.0 without keep-alive, which some
 * preview proxies handle badly: the HTML arrives but the stylesheet, script
 * and images never do, so the page looks broken. This speaks HTTP/1.1 with
 * keep-alive, correct content types, HEAD, byte ranges (needed by the video)
 * and gzip for text, and it logs every request so a missing subresource is
 * immediately visible.
 *
 *   node server.js [port]
 */
'use strict';

const http = require('http');
const fs = require('fs');
const path = require('path');
const zlib = require('zlib');

const ROOT = __dirname;
const PORT = Number(process.argv[2] || process.env.PORT || 8080);
const HOST = '0.0.0.0';

const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.avif': 'image/avif',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
  '.mp4': 'video/mp4',
  '.mp3': 'audio/mpeg',
  '.webm': 'video/webm'
};
const COMPRESSIBLE = /^(text\/|application\/(json|manifest\+json|xml|javascript)|image\/svg)/;

function log(req, status, bytes) {
  const when = new Date().toISOString().slice(11, 19);
  console.log(`${when} ${status} ${String(bytes).padStart(7)}  ${req.method} ${req.url}`);
}

function send(req, res, status, headers, body) {
  res.writeHead(status, headers);
  if (req.method === 'HEAD' || body === undefined) res.end();
  else res.end(body);
  log(req, status, body ? body.length : 0);
}

function serve(req, res) {
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    return send(req, res, 405, { Allow: 'GET, HEAD' }, 'Method Not Allowed');
  }

  // Resolve the request path safely inside ROOT.
  let urlPath;
  try {
    urlPath = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  } catch {
    return send(req, res, 400, { 'Content-Type': 'text/plain' }, 'Bad Request');
  }
  if (urlPath.endsWith('/')) urlPath += 'index.html';

  const filePath = path.normalize(path.join(ROOT, urlPath));
  if (!filePath.startsWith(ROOT + path.sep)) {
    return send(req, res, 403, { 'Content-Type': 'text/plain' }, 'Forbidden');
  }

  fs.stat(filePath, (err, stat) => {
    if (err || !stat.isFile()) return notFound(req, res);
    const ext = path.extname(filePath).toLowerCase();
    const type = TYPES[ext] || 'application/octet-stream';
    const etag = `W/"${stat.size.toString(16)}-${stat.mtimeMs.toString(36)}"`;
    const lastMod = stat.mtime.toUTCString();

    const isHtml = ext === '.html';
    const baseHeaders = {
      'Content-Type': type,
      'Last-Modified': lastMod,
      ETag: etag,
      // Never let a preview hold on to an old copy of the page or its assets.
      'Cache-Control': isHtml ? 'no-store, must-revalidate' : 'no-cache',
      'X-Content-Type-Options': 'nosniff'
    };

    // Conditional GET keeps reloads cheap.
    if (req.headers['if-none-match'] === etag) {
      return send(req, res, 304, baseHeaders);
    }

    // Byte ranges: required for the loader video and for seeking audio.
    const range = req.headers.range;
    if (range) {
      const m = /^bytes=(\d*)-(\d*)$/.exec(range.trim());
      if (m) {
        let start = m[1] === '' ? null : parseInt(m[1], 10);
        let end = m[2] === '' ? null : parseInt(m[2], 10);
        if (start === null && end !== null) { start = stat.size - end; end = stat.size - 1; }
        else if (start !== null && end === null) { end = stat.size - 1; }
        if (start === null || start > end || start >= stat.size) {
          return send(req, res, 416, { 'Content-Range': `bytes */${stat.size}` });
        }
        end = Math.min(end, stat.size - 1);
        const stream = fs.createReadStream(filePath, { start, end });
        const headers = Object.assign({}, baseHeaders, {
          'Content-Range': `bytes ${start}-${end}/${stat.size}`,
          'Accept-Ranges': 'bytes',
          'Content-Length': end - start + 1
        });
        res.writeHead(206, headers);
        log(req, 206, end - start + 1);
        if (req.method === 'HEAD') return res.end();
        return stream.pipe(res);
      }
    }

    // Deliberately uncompressed: a proxy in front of the preview was observed
    // mishandling Content-Encoding, which presents as a blank page.
    const acceptsGzip = false;
    if (acceptsGzip && COMPRESSIBLE.test(type) && stat.size > 1024) {
      const raw = fs.readFileSync(filePath);
      const gz = zlib.gzipSync(raw, { level: 6 });
      return send(req, res, 200, Object.assign({}, baseHeaders, {
        'Content-Encoding': 'gzip',
        Vary: 'Accept-Encoding',
        'Content-Length': gz.length,
        'Accept-Ranges': 'bytes'
      }), gz);
    }

    const headers = Object.assign({}, baseHeaders, {
      'Content-Length': stat.size,
      'Accept-Ranges': 'bytes'
    });
    res.writeHead(200, headers);
    log(req, 200, stat.size);
    if (req.method === 'HEAD') return res.end();
    fs.createReadStream(filePath).pipe(res);
  });
}

function notFound(req, res) {
  const page = path.join(ROOT, '404.html');
  fs.readFile(page, (err, body) => {
    if (err) return send(req, res, 404, { 'Content-Type': 'text/plain' }, 'Not Found');
    send(req, res, 404, {
      'Content-Type': 'text/html; charset=utf-8',
      'Content-Length': body.length
    }, body);
  });
}

const server = http.createServer(serve);
server.keepAliveTimeout = 65000;
server.headersTimeout = 70000;
server.on('clientError', (err, socket) => {
  if (socket.writable) socket.end('HTTP/1.1 400 Bad Request\r\n\r\n');
});
server.listen(PORT, HOST, () => {
  console.log(`Paradise Point preview listening on http://${HOST}:${PORT}`);
  console.log(`Serving ${ROOT}`);
});
