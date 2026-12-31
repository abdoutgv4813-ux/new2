import express from 'express';
import path from 'path';
import fs from 'fs';
import crypto from 'crypto';
import { fileURLToPath } from 'url';
import { ZipArchive } from 'archiver';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const HOST = '0.0.0.0';

app.use(express.json({ limit: '256kb' }));

express.static.mime.define({
  'model/gltf-binary': ['glb'],
  'application/manifest+json': ['webmanifest'],
  'application/zip': ['zip'],
});

const BUILD_INFO_PATH = path.join(__dirname, 'build_info.json');
const POSE_OVERRIDES_PATH = path.join(__dirname, 'pose_overrides.json');

const ZIP_IGNORE_GLOBS = [
  'node_modules/**',
  '.git/**',
  '.playwright-cli/**',
  '.aistudio/**',
  '.tmp_verify/**',
  'public/assets/aistudio/**',
  'verify_shots/**',
  '*.zip',
  '**/*.zip',
  '*.zip.tmp',
  '*.tmp',
  '*.log',
];

function readBuildInfo() {
  try {
    const raw = fs.readFileSync(BUILD_INFO_PATH, 'utf8');
    const parsed = JSON.parse(raw);
    const version = String(parsed.version || 'v1.6.12').replace(/[^a-zA-Z0-9._-]/g, '');
    const buildTime = String(parsed.buildTime || new Date().toISOString());
    const buildDisplay = String(parsed.buildDisplay || buildTime.replace('T', ' ').slice(0, 16) + ' UTC');
    const buildStamp = String(parsed.buildStamp || buildTime.replace(/[-:]/g, '').replace(/\.\d+Z$/, 'Z').slice(0, 14)).replace(/[^a-zA-Z0-9._-]/g, '');
    const label = String(parsed.label || '');
    const zipFilename = `polygun-tactical-ops-${version}-${buildStamp}.zip`;
    return { version, label, buildTime, buildDisplay, buildStamp, zipFilename };
  } catch (_) {
    const now = new Date().toISOString();
    const stamp = now.replace(/[-:]/g, '').replace(/\.\d+Z$/, 'Z').slice(0, 14);
    return {
      version: 'v1.6.12',
      label: 'Phase 1: Pistol Draw, Standing Spin & Sprint Slide-Check',
      buildTime: now,
      buildDisplay: now.replace('T', ' ').slice(0, 16) + ' UTC',
      buildStamp: stamp,
      zipFilename: `polygun-tactical-ops-v1.6.12-${stamp}.zip`,
    };
  }
}

function readPoseOverridesFile() {
  try {
    const raw = fs.readFileSync(POSE_OVERRIDES_PATH, 'utf8');
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {};
  } catch (_) {
    return {};
  }
}

function sanitizeOverrideEntry(ov) {
  if (!ov || typeof ov !== 'object') return null;
  const num = (v) => (Number.isFinite(Number(v)) ? Number(v) : 0);
  const vec3 = (v) => ({ x: num(v && v.x), y: num(v && v.y), z: num(v && v.z) });
  const foot = (v) => ({ x: num(v && v.x), y: num(v && v.y), z: num(v && v.z), rx: num(v && v.rx), ry: num(v && v.ry), rz: num(v && v.rz) });
  return {
    hipYaw: num(ov.hipYaw),
    kneeL: vec3(ov.kneeL),
    kneeR: vec3(ov.kneeR),
    footL: foot(ov.footL),
    footR: foot(ov.footR),
  };
}

function createZipArchiveInstance() {
  const archive = new ZipArchive({ zlib: { level: 6 } });
  archive.glob('**/*', {
    cwd: __dirname,
    dot: false,
    ignore: ZIP_IGNORE_GLOBS,
  });
  return archive;
}

// Build a brand-new ZIP in memory directly from the live project files (zero stored .zip files on disk!)
function buildLiveZipBuffer() {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let fileCount = 0;
    const archive = createZipArchiveInstance();

    archive.on('entry', () => { fileCount++; });
    archive.on('data', (chunk) => { chunks.push(chunk); });
    archive.on('warning', (err) => {
      if (err && err.code !== 'ENOENT') console.warn('[zip warning]', err.message);
    });
    archive.on('error', reject);
    archive.on('end', () => {
      const buf = Buffer.concat(chunks);
      if (buf.length < 1000000 || buf[0] !== 0x50 || buf[1] !== 0x4b || buf[2] !== 0x03 || buf[3] !== 0x04) {
        reject(new Error(`Generated ZIP invalid (${buf.length} bytes)`));
        return;
      }
      resolve({ buffer: buf, fileCount });
    });

    archive.finalize();
  });
}

// Ephemeral in-memory buffer store strictly for chunked Range download over preview proxy (auto-purged)
const _ephemeralZips = new Map();
const EPHEMERAL_TTL_MS = 2 * 60 * 1000;

function pruneEphemeralZips() {
  const now = Date.now();
  for (const [id, entry] of _ephemeralZips.entries()) {
    if (now - entry.createdAt > EPHEMERAL_TTL_MS) {
      _ephemeralZips.delete(id);
    }
  }
}
setInterval(pruneEphemeralZips, 30000).unref?.();

function applyNoStoreHeaders(res) {
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
  res.setHeader('Surrogate-Control', 'no-store');
  res.setHeader('Pragma', 'no-cache');
  res.setHeader('Expires', '0');
}

const staticMediaOpts = {
  index: false,
  maxAge: 0,
  etag: true,
  lastModified: true,
  setHeaders: (res, filePath) => {
    if (/\.(html|htm|js|mjs|json)$/i.test(filePath) || /verify_shots/i.test(filePath)) {
      applyNoStoreHeaders(res);
    } else if (/\.mp4$/i.test(filePath)) {
      res.setHeader('Cache-Control', 'no-cache');
    } else if (/\.glb$/i.test(filePath)) {
      res.setHeader('Content-Type', 'model/gltf-binary');
      res.setHeader('Cache-Control', 'public, max-age=0, must-revalidate');
      res.setHeader('Access-Control-Allow-Origin', '*');
    } else if (/\.(mp3|jpg|jpeg|png|webp|wasm)$/i.test(filePath)) {
      res.setHeader('Cache-Control', 'public, max-age=86400');
    }
  },
};

function serveEntryHtml(req, res) {
  const info = readBuildInfo();
  const tag = `${info.version}_${info.buildStamp}`;
  const cookies = String(req.headers.cookie || '');
  if (!cookies.includes(`pg_build=${tag}`)) {
    res.setHeader('Set-Cookie', `pg_build=${tag}; Path=/; Max-Age=31536000; SameSite=None; Secure`);
  }
  applyNoStoreHeaders(res);
  res.sendFile(path.join(__dirname, 'index.html'), { etag: false, lastModified: false, cacheControl: false });
}

// Self-unregistering kill switch for any stale browser Service Worker from earlier versions
app.get('/sw.js', (_req, res) => {
  applyNoStoreHeaders(res);
  res.setHeader('Content-Type', 'application/javascript; charset=utf-8');
  res.send([
    "self.addEventListener('install', function () { self.skipWaiting(); });",
    "self.addEventListener('activate', function (event) {",
    "  event.waitUntil((async function () {",
    "    try { var keys = await caches.keys(); await Promise.all(keys.map(function (k) { return caches.delete(k); })); } catch (_) {}",
    "    try { await self.registration.unregister(); } catch (_) {}",
    "    try { var cs = await self.clients.matchAll({ type: 'window' }); cs.forEach(function (c) { c.navigate(c.url); }); } catch (_) {}",
    "  })());",
    "});",
  ].join('\n'));
});

app.get(['/', '/index.html'], serveEntryHtml);

// Models are referenced via ./models/<name>.glb in index.html but reside in root
app.use('/models', express.static(__dirname, staticMediaOpts));
app.use(express.static(__dirname, staticMediaOpts));

app.get('/favicon.ico', (_req, res) => {
  res.status(204).end();
});

app.get('/api/build-info', (_req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  res.json(readBuildInfo());
});

app.get('/api/pose-overrides', (_req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  res.json(readPoseOverridesFile());
});

app.post('/api/pose-overrides', (req, res) => {
  try {
    const incoming = req.body && typeof req.body === 'object' && !Array.isArray(req.body) ? req.body : null;
    if (!incoming) {
      res.status(400).json({ ok: false, error: 'Expected JSON object' });
      return;
    }
    const clean = {};
    for (const [k, v] of Object.entries(incoming)) {
      if (typeof k !== 'string' || !/^[a-zA-Z0-9:_-]{1,64}$/.test(k)) continue;
      if (v === null) continue;
      const san = sanitizeOverrideEntry(v);
      if (san) clean[k] = san;
    }
    fs.writeFileSync(POSE_OVERRIDES_PATH, JSON.stringify(clean, null, 2) + '\n', 'utf8');
    res.setHeader('Cache-Control', 'no-store');
    res.json({ ok: true, count: Object.keys(clean).length, overrides: clean });
  } catch (err) {
    res.status(500).json({ ok: false, error: err && err.message ? err.message : 'Failed to save overrides' });
  }
});

app.get('/api/download-zip/info', (_req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  const info = readBuildInfo();
  res.json({ ok: true, ...info, liveBuild: true });
});

// Build a fresh ZIP on demand for reliable chunked Range download
app.post('/api/download-zip/prepare', async (_req, res) => {
  try {
    pruneEphemeralZips();
    // Keep at most 2 active ephemeral buffers to bound RAM
    if (_ephemeralZips.size >= 2) {
      const oldestKey = _ephemeralZips.keys().next().value;
      if (oldestKey) _ephemeralZips.delete(oldestKey);
    }
    const info = readBuildInfo();
    const { buffer, fileCount } = await buildLiveZipBuffer();
    const id = crypto.randomBytes(12).toString('hex');
    _ephemeralZips.set(id, { buffer, filename: info.zipFilename, createdAt: Date.now(), fileCount });
    res.setHeader('Cache-Control', 'no-store');
    res.json({
      ok: true,
      id,
      filename: info.zipFilename,
      bytes: buffer.length,
      sizeMB: Number((buffer.length / (1024 * 1024)).toFixed(2)),
      fileCount,
      version: info.version,
      buildTime: info.buildTime,
      buildDisplay: info.buildDisplay,
      buildStamp: info.buildStamp,
    });
  } catch (err) {
    res.status(500).json({ ok: false, error: err && err.message ? err.message : 'Zip build failed' });
  }
});

app.get('/api/download-zip/chunk/:id', (req, res) => {
  pruneEphemeralZips();
  const id = String(req.params.id || '');
  const entry = _ephemeralZips.get(id);
  if (!entry) {
    res.status(404).json({ ok: false, error: 'Build session expired — tap Download ZIP again' });
    return;
  }
  const buf = entry.buffer;
  const total = buf.length;
  res.setHeader('Content-Type', 'application/zip');
  res.setHeader('Content-Disposition', `attachment; filename="${entry.filename}"`);
  res.setHeader('Accept-Ranges', 'bytes');
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
  res.setHeader('X-Content-Type-Options', 'nosniff');

  const range = String(req.headers.range || '');
  if (range) {
    const m = range.match(/bytes=(\d+)-(\d*)/);
    if (!m) {
      res.status(416).end();
      return;
    }
    const start = parseInt(m[1], 10);
    const end = m[2] ? Math.min(total - 1, parseInt(m[2], 10)) : total - 1;
    if (isNaN(start) || isNaN(end) || start > end || start >= total) {
      res.setHeader('Content-Range', `bytes */${total}`);
      res.status(416).end();
      return;
    }
    const slice = buf.subarray(start, end + 1);
    res.status(206);
    res.setHeader('Content-Range', `bytes ${start}-${end}/${total}`);
    res.setHeader('Content-Length', String(slice.length));
    res.end(slice, () => {
      if (end >= total - 1) _ephemeralZips.delete(id);
    });
    return;
  }

  res.setHeader('Content-Length', String(total));
  res.end(buf, () => {
    _ephemeralZips.delete(id);
  });
});

// Direct live-streamed ZIP endpoint (zero stored files on disk)
app.get('/api/download-zip', (_req, res) => {
  const info = readBuildInfo();
  res.setHeader('Content-Type', 'application/zip');
  res.setHeader('Content-Disposition', `attachment; filename="${info.zipFilename}"`);
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
  res.setHeader('Surrogate-Control', 'no-store');
  res.setHeader('Pragma', 'no-cache');
  res.setHeader('Expires', '0');
  res.setHeader('X-Content-Type-Options', 'nosniff');

  const archive = createZipArchiveInstance();
  archive.on('warning', (err) => {
    if (err && err.code !== 'ENOENT') console.warn('[zip warning]', err.message);
  });
  archive.on('error', (err) => {
    console.error('[zip stream error]', err);
    if (!res.headersSent) res.status(500).json({ ok: false, error: err.message });
    else res.destroy(err);
  });
  archive.pipe(res);
  archive.finalize();
});

app.listen(PORT, HOST, () => {
  const info = readBuildInfo();
  console.log(`Polygun Tactical Ops ${info.version} (${info.buildDisplay}) listening on http://${HOST}:${PORT}`);
});
