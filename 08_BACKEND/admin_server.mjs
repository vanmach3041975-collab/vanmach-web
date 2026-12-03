import crypto from 'node:crypto';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { fileURLToPath } from 'node:url';
import { AuthService, authEnvironment } from './auth.mjs';
import { enforceAdminAccess, handleAdminApi, renderAdminHtml } from './admin_routes.mjs';
import { OpenAIProfiles } from './openai_profiles.mjs';
import { PaymentSettings, paymentCredentialsFromEnvironment } from './payment_settings.mjs';
import { TelemetryService } from './telemetry.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const content = JSON.parse(fs.readFileSync(path.resolve(here, '../02_FLUTTER_APP/assets/content/works.json'), 'utf8'));
try { process.loadEnvFile(path.join(here, '.env')); } catch (e) { if (e.code !== 'ENOENT') throw e; }

const secret = () => crypto.randomBytes(24).toString('hex');
const fail = (status, message) => { throw Object.assign(new Error(message), { status }); };

/**
 * Creates a standalone Admin Control Server sharing the same WAL SQLite database
 * with the main Văn Mạch server so API keys, runtime settings, user logins,
 * and AI telemetry can be controlled independently on port 8788.
 */
export function createAdminServer({
  dbPath = path.join(process.env.VANMACH_DATA_DIR ?? path.join(here, '.data'), 'vanmach.sqlite'),
  apiKey = process.env.OPENAI_API_KEY ?? '',
  model = process.env.OPENAI_MODEL ?? 'gpt-5-mini',
  appOrigin = process.env.VANMACH_APP_ORIGIN ?? 'http://127.0.0.1:8787',
  allowGuestAi = process.env.NODE_ENV !== 'production' && process.env.VANMACH_ALLOW_GUEST_AI === '1',
  openFeatures = process.env.VANMACH_OPEN_FEATURES === '1',
  fetchImpl = fetch,
} = {}) {
  if (dbPath !== ':memory:') fs.mkdirSync(path.dirname(dbPath), { recursive: true });
  const db = new DatabaseSync(dbPath);
  db.exec(
    'PRAGMA journal_mode=WAL;'
    + 'PRAGMA busy_timeout=5000;'
    + 'PRAGMA synchronous=NORMAL;'
    + 'PRAGMA temp_store=MEMORY;'
    + 'CREATE TABLE IF NOT EXISTS rooms(code TEXT PRIMARY KEY, data TEXT NOT NULL);'
    + 'CREATE TABLE IF NOT EXISTS usage(bucket TEXT PRIMARY KEY, count INTEGER NOT NULL);'
    + 'CREATE TABLE IF NOT EXISTS user_progress(user_id TEXT PRIMARY KEY, data TEXT NOT NULL, updated_at INTEGER NOT NULL);'
    + 'CREATE TABLE IF NOT EXISTS question_banks(id TEXT PRIMARY KEY, user_id TEXT NOT NULL, title TEXT NOT NULL, work_id TEXT, grade INTEGER, questions_json TEXT NOT NULL, created_at INTEGER NOT NULL, updated_at INTEGER NOT NULL);'
  );

  const envApiKey = (apiKey || process.env.GEMINI_API_KEY || '').trim();
  const envModel = apiKey ? model : (process.env.GEMINI_API_KEY ? (process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite') : model);
  const envProvider = apiKey ? '' : (process.env.GEMINI_API_KEY ? 'gemini' : '');
  const profiles = new OpenAIProfiles(db, {
    keyFile: dbPath === ':memory:' ? null : path.join(path.dirname(dbPath), 'local-encryption.key'),
    fallbackKey: envApiKey,
    fallbackModel: envModel,
    fallbackProvider: envProvider,
  });
  // Ensure auth_users and auth_sessions tables exist even before main server starts
  new AuthService(db, { config: authEnvironment(), fetchImpl });
  const payments = new PaymentSettings(db, {
    keyFile: dbPath === ':memory:' ? null : path.join(path.dirname(dbPath), 'payment-encryption.key'),
    cloudCredentials: paymentCredentialsFromEnvironment(),
  });
  const telemetry = new TelemetryService(db);
  const adminToken = secret();
  const rates = new Map();
  const limit = (key, max, window = 3600000) => {
    const now = Date.now();
    if (rates.size > 2000) {
      for (const [k, v] of rates) {
        if (v.until < now) rates.delete(k);
      }
    }
    let entry = rates.get(key);
    if (!entry || entry.until < now) {
      entry = { until: now + window, n: 0 };
      rates.set(key, entry);
    }
    if (++entry.n > max) fail(429, 'Đã đến giới hạn thao tác tạm thời. Vui lòng thử lại sau.');
  };

  const server = http.createServer(async (req, res) => {
    const send = (status, data) => {
      res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
      res.end(JSON.stringify(data));
    };
    try {
      const url = new URL(req.url, 'http://localhost');
      const host = (req.headers.host ?? '').split(':')[0];
      const localHost = ['localhost', '127.0.0.1', '['].includes(host);
      const origin = req.headers.origin;
      const ip = req.socket.remoteAddress ?? 'local';

      res.setHeader('X-Content-Type-Options', 'nosniff');
      const allowedOrigin = origin && (origin === appOrigin || origin === `http://${req.headers.host}` || origin === `https://${req.headers.host}`);
      if (allowedOrigin) {
        res.setHeader('Access-Control-Allow-Origin', origin);
        res.setHeader('Vary', 'Origin');
        res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization, X-Admin-Token, X-VanMach-Admin-Secret');
        res.setHeader('Access-Control-Allow-Methods', 'GET,POST,OPTIONS');
      }
      if (req.method === 'OPTIONS') {
        res.writeHead(204);
        return res.end();
      }
      enforceAdminAccess(req, { localHost, origin });

      if (req.method === 'GET' && (url.pathname === '/' || url.pathname === '/admin')) {
        const html = renderAdminHtml({ adminToken, standalone: true, appOrigin });
        res.writeHead(200, {
          'Content-Type': 'text/html; charset=utf-8',
          'Cache-Control': 'no-store',
          'Referrer-Policy': 'no-referrer',
          'X-Frame-Options': 'DENY',
        });
        return res.end(html);
      }

      if (url.pathname.startsWith('/api/admin/')) {
        let body = {};
        if (req.method === 'POST') {
          if (!(req.headers['content-type'] ?? '').startsWith('application/json')) {
            fail(415, 'Cần nội dung JSON.');
          }
          const chunks = [];
          let size = 0;
          for await (const chunk of req) {
            size += chunk.length;
            if (size > 200000) fail(413, 'Nội dung quá dài.');
            chunks.push(chunk);
          }
          const raw = Buffer.concat(chunks).toString('utf8');
          try {
            body = raw ? JSON.parse(raw) : {};
          } catch {
            fail(400, 'Dữ liệu JSON không hợp lệ.');
          }
          if (!body || Array.isArray(body) || typeof body !== 'object') {
            fail(400, 'Dữ liệu không hợp lệ.');
          }
        }
        return await handleAdminApi({
          req,
          url,
          body,
          ip,
          adminToken,
          profiles,
          payments,
          telemetry,
          content,
          fetchImpl,
          limit,
          send,
          defaultAllowGuestAi: allowGuestAi,
          defaultOpenFeatures: openFeatures,
        });
      }

      fail(404, 'Không tìm thấy trang hoặc API quản trị.');
    } catch (e) {
      if (!res.headersSent) {
        send(e.status ?? 500, { error: e.status ? e.message : 'Máy chủ quản trị gặp lỗi.' });
      } else {
        res.end();
      }
    }
  });

  server.on('close', () => db.close());
  return server;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const port = Number(process.env.ADMIN_PORT ?? 8788);
  const host = process.env.ADMIN_HOST ?? '127.0.0.1';
  createAdminServer().listen(port, host, () => {
    console.log(`Văn Mạch Admin Server đang chạy tại http://${host}:${port}`);
  });
}
