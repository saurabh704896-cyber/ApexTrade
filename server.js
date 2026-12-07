const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = 3000;
const PUBLIC_DIR = __dirname;
const RATE_WINDOW_MS = 60 * 1000;
const RATE_MAX_REQUESTS = 120;
const rateBuckets = new Map();

const MIME_TYPES = {
    '.html': 'text/html; charset=UTF-8',
    '.css': 'text/css; charset=UTF-8',
    '.js': 'text/javascript; charset=UTF-8',
    '.json': 'application/json; charset=UTF-8',
    '.png': 'image/png',
    '.jpg': 'image/jpeg',
    '.jpeg': 'image/jpeg',
    '.gif': 'image/gif',
    '.svg': 'image/svg+xml',
    '.ico': 'image/x-icon',
    '.woff': 'font/woff',
    '.woff2': 'font/woff2',
    '.ttf': 'font/ttf'
};

const SECURITY_HEADERS = {
    'X-Content-Type-Options': 'nosniff',
    'X-Frame-Options': 'SAMEORIGIN',
    'Referrer-Policy': 'strict-origin-when-cross-origin',
    'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
    'X-XSS-Protection': '1; mode=block'
};

function isRateLimited(ip) {
    const now = Date.now();
    const bucket = rateBuckets.get(ip) || { count: 0, resetAt: now + RATE_WINDOW_MS };
    if (now > bucket.resetAt) {
        bucket.count = 1;
        bucket.resetAt = now + RATE_WINDOW_MS;
    } else {
        bucket.count += 1;
    }
    rateBuckets.set(ip, bucket);
    return bucket.count > RATE_MAX_REQUESTS;
}

const server = http.createServer((req, res) => {
    const ip = req.socket?.remoteAddress || '127.0.0.1';
    if (isRateLimited(ip)) {
        res.writeHead(429, { 'Content-Type': 'application/json; charset=UTF-8', ...SECURITY_HEADERS });
        res.end(JSON.stringify({ error: 'Too many requests. Please slow down.' }));
        return;
    }

    let reqUrl = (req.url || '/').split('?')[0];
    if (reqUrl === '/') reqUrl = '/index.html';

    if (reqUrl === '/api/health') {
        res.writeHead(200, { 'Content-Type': 'application/json; charset=UTF-8', ...SECURITY_HEADERS });
        res.end(JSON.stringify({ ok: true, mode: 'educational-spot-simulator' }));
        return;
    }

    if (reqUrl === '/api/trade' && req.method === 'POST') {
        let body = '';
        req.on('data', chunk => {
            body += chunk;
            if (body.length > 8192) {
                req.destroy();
            }
        });
        req.on('end', () => {
            try {
                const data = JSON.parse(body || '{}');
                const validActions = new Set(['BUY', 'SELL']);
                if (!validActions.has(data.action) || typeof data.symbol !== 'string' || !(Number(data.qty) > 0) || Number(data.leverage || 1) !== 1) {
                    res.writeHead(400, { 'Content-Type': 'application/json; charset=UTF-8', ...SECURITY_HEADERS });
                    res.end(JSON.stringify({ ok: false, error: 'Only 1x Spot BUY/SELL orders with positive quantity are permitted.' }));
                    return;
                }
                res.writeHead(200, { 'Content-Type': 'application/json; charset=UTF-8', ...SECURITY_HEADERS });
                res.end(JSON.stringify({ ok: true, simulated: true, symbol: data.symbol, action: data.action, qty: Number(data.qty) }));
            } catch (e) {
                res.writeHead(400, { 'Content-Type': 'application/json; charset=UTF-8', ...SECURITY_HEADERS });
                res.end(JSON.stringify({ ok: false, error: 'Invalid JSON payload.' }));
            }
        });
        return;
    }

    // Block hidden files, server source, manifests/configs not meant as public assets
    const baseName = path.basename(reqUrl).toLowerCase();
    if (reqUrl.includes('/.') || baseName.startsWith('.') || baseName === 'server.js' || baseName === 'twa-manifest.json') {
        res.writeHead(403, { 'Content-Type': 'text/plain', ...SECURITY_HEADERS });
        res.end('403 Forbidden');
        return;
    }

    const safePath = path.normalize(reqUrl).replace(/^(\.\.[\/\\])+/, '');
    const filePath = path.resolve(PUBLIC_DIR, '.' + path.sep + safePath);
    if (!filePath.startsWith(PUBLIC_DIR)) {
        res.writeHead(403, { 'Content-Type': 'text/plain', ...SECURITY_HEADERS });
        res.end('403 Forbidden');
        return;
    }

    fs.stat(filePath, (err, stats) => {
        if (err || !stats.isFile()) {
            res.writeHead(404, { 'Content-Type': 'text/plain', ...SECURITY_HEADERS });
            res.end('404 Not Found');
            return;
        }

        const ext = path.extname(filePath).toLowerCase();
        const contentType = MIME_TYPES[ext] || 'application/octet-stream';

        res.writeHead(200, {
            'Content-Type': contentType,
            ...SECURITY_HEADERS
        });

        const stream = fs.createReadStream(filePath);
        stream.pipe(res);
    });
});

server.listen(PORT, '127.0.0.1', () => {
    console.log(`ApexTrade running securely at http://localhost:${PORT}/`);
});

