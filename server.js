const express = require('express');
const fs = require('fs');
const path = require('path');
const zlib = require('zlib');

const app = express();
app.disable('x-powered-by');
const PORT = Number(process.env.PORT) || 3000;
// Escucha en 0.0.0.0 por defecto para compatibilidad con el entorno de contenedor
const HOST = process.env.HOST || '0.0.0.0';
const ROOT = __dirname;

let bundleCache = null;

function buildGameBundle() {
  const indexPath = path.join(ROOT, 'index.html');
  const html = fs.readFileSync(indexPath, 'utf8');
  const scriptRe = /<script\s+src="([^"]+)"><\/script>/g;
  const bundleSources = [];
  let firstReplaced = false;

  const rewrittenHtml = html.replace(scriptRe, (full, src) => {
    const isGameScript =
      (src.startsWith('data/') || (src.startsWith('js/') && !src.startsWith('js/ui/'))) &&
      !/^https?:\/\//i.test(src);
    if (!isGameScript) return full;
    const abs = path.resolve(ROOT, src);
    if (!abs.startsWith(ROOT + path.sep) || !fs.existsSync(abs)) return full;
    bundleSources.push({ src, abs });
    if (!firstReplaced) {
      firstReplaced = true;
      return '<script src="bois-game.js"></script>';
    }
    return '';
  });

  let maxMtime = fs.statSync(indexPath).mtimeMs;
  const parts = [];
  for (const item of bundleSources) {
    const st = fs.statSync(item.abs);
    if (st.mtimeMs > maxMtime) maxMtime = st.mtimeMs;
    let code = fs.readFileSync(item.abs, 'utf8');
    if (!code.endsWith('\n')) code += '\n';
    parts.push(`/* ===== ${item.src} ===== */\n${code}`);
  }

  const jsBuf = Buffer.from(parts.join('\n'), 'utf8');
  const jsGz = zlib.gzipSync(jsBuf, { level: 6 });
  const htmlBuf = Buffer.from(rewrittenHtml, 'utf8');
  const htmlGz = zlib.gzipSync(htmlBuf, { level: 6 });
  const etag = `"${Math.round(maxMtime)}-${jsBuf.length}"`;
  const htmlEtag = `"${Math.round(maxMtime)}-h${htmlBuf.length}"`;

  bundleCache = {
    builtAt: Date.now(),
    sources: bundleSources,
    maxMtime,
    jsBuf,
    jsGz,
    htmlBuf,
    htmlGz,
    etag,
    htmlEtag
  };
  return bundleCache;
}

function getBundle() {
  if (!bundleCache) return buildGameBundle();
  if (Date.now() - bundleCache.builtAt < 1000) return bundleCache;
  try {
    let mtime = fs.statSync(path.join(ROOT, 'index.html')).mtimeMs;
    for (const item of bundleCache.sources) {
      const st = fs.statSync(item.abs);
      if (st.mtimeMs > mtime) mtime = st.mtimeMs;
    }
    if (mtime !== bundleCache.maxMtime) return buildGameBundle();
    bundleCache.builtAt = Date.now();
  } catch (_) {
    return buildGameBundle();
  }
  return bundleCache;
}

function matchesIfNoneMatch(headerVal, etag) {
  if (!headerVal || !etag) return false;
  const clean = (s) => s.trim().replace(/^W\//, '');
  const target = clean(etag);
  return String(headerVal).split(',').some((part) => {
    const p = clean(part);
    return p === '*' || p === target;
  });
}

function sendWithGzip(req, res, buf, gzBuf, contentType, etag) {
  res.setHeader('Content-Type', contentType);
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Cache-Control', 'no-cache, must-revalidate');
  if (etag) {
    res.setHeader('ETag', etag);
    if (matchesIfNoneMatch(req.headers['if-none-match'], etag)) {
      return res.status(304).end();
    }
  }
  const enc = String(req.headers['accept-encoding'] || '');
  if (gzBuf && /\bgzip\b/i.test(enc)) {
    res.setHeader('Content-Encoding', 'gzip');
    res.setHeader('Vary', 'Accept-Encoding');
    return res.send(gzBuf);
  }
  return res.send(buf);
}

app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'same-origin');
  next();
});

app.get(['/', '/index.html'], (req, res) => {
  const b = getBundle();
  return sendWithGzip(req, res, b.htmlBuf, b.htmlGz, 'text/html; charset=utf-8', b.htmlEtag);
});

app.get('/bois-game.js', (req, res) => {
  const b = getBundle();
  return sendWithGzip(req, res, b.jsBuf, b.jsGz, 'application/javascript; charset=utf-8', b.etag);
});

const staticOpts = { dotfiles: 'deny', index: false };
const assetStaticOpts = { dotfiles: 'deny', index: false, maxAge: '1d' };
const ASSETS_ROOT = path.resolve(ROOT, 'public', 'assets');

function classifyAssetRequest(rawReqPath) {
  let decoded = String(rawReqPath || '');
  if (decoded.includes('\0') || decoded.includes('\\')) return 'blocked';
  for (let i = 0; i < 3; i++) {
    let next;
    try {
      next = decodeURIComponent(decoded);
    } catch (_) {
      return 'malformed';
    }
    if (next.includes('\0') || next.includes('\\')) return 'blocked';
    if (next === decoded) break;
    decoded = next;
  }
  const stripped = decoded.replace(/^\/+/, '');
  const normRel = stripped ? path.posix.normalize(stripped) : '.';
  const resolved = path.resolve(ASSETS_ROOT, normRel);
  if (resolved !== ASSETS_ROOT && !resolved.startsWith(ASSETS_ROOT + path.sep)) {
    return 'blocked';
  }
  const relFromRoot = path.relative(ASSETS_ROOT, resolved);
  const segments = relFromRoot ? relFromRoot.split(path.sep) : [];
  if (segments.some((seg) => seg.toLowerCase() === 'aistudio')) return 'blocked';
  if (/\.(?:txt|md)$/i.test(resolved)) return 'blocked';
  return 'ok';
}

app.use('/css', express.static(path.join(ROOT, 'css'), staticOpts));
app.use('/js', express.static(path.join(ROOT, 'js'), staticOpts));
app.use('/data', express.static(path.join(ROOT, 'data'), staticOpts));
app.use('/vendor', express.static(path.join(ROOT, 'vendor'), assetStaticOpts));
app.use('/public/assets', (req, res, next) => {
  const status = classifyAssetRequest(req.path);
  if (status === 'malformed') {
    return res.status(400).type('text/plain').send('Bad request');
  }
  if (status === 'blocked') {
    return res.status(404).type('text/plain').send('Not found');
  }
  return next();
}, express.static(ASSETS_ROOT, assetStaticOpts));

app.use((req, res) => {
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    return res.status(405).type('text/plain').send('Method not allowed');
  }
  if (/\.(?:js|mjs|cjs|ts|py|txt|md|json|css|map|png|jpg|jpeg|webp|svg|ico|woff2?|mp3|ogg|wav|html)$/i.test(req.path)) {
    return res.status(404).type('text/plain').send('Not found');
  }
  const b = getBundle();
  return sendWithGzip(req, res, b.htmlBuf, b.htmlGz, 'text/html; charset=utf-8', b.htmlEtag);
});

if (require.main === module) {
  app.listen(PORT, HOST, () => {
    buildGameBundle();
    console.log(`BOIS.IO server listening at http://${HOST === '0.0.0.0' ? 'localhost' : HOST}:${PORT}`);
  });
}

module.exports = { app, buildGameBundle, getBundle };

