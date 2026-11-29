import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { callGeminiTutor, checkGeminiConnection } from './gemini_adapter.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const fail = (status, message) => { throw Object.assign(new Error(message), { status }); };
const cleanText = (value, max = 160) => (typeof value === 'string' ? value.trim().slice(0, max) : '');

export function configuredAdminSecret() {
  const s = (process.env.VANMACH_ADMIN_SECRET ?? '').trim();
  return s.length >= 16 ? s : '';
}

export function hasValidAdminSecret(req) {
  const expected = configuredAdminSecret();
  if (!expected) return false;
  const provided = typeof req.headers['x-vanmach-admin-secret'] === 'string'
    ? req.headers['x-vanmach-admin-secret'].trim()
    : '';
  if (!provided) return false;
  const a = Buffer.from(expected, 'utf8');
  const b = Buffer.from(provided, 'utf8');
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

export function enforceAdminAccess(req, { localHost, origin } = {}) {
  if (hasValidAdminSecret(req)) return;
  if (process.env.NODE_ENV === 'production') {
    fail(403, 'Quản trị cục bộ không mở trên máy chủ công khai.');
  }
  const loopback = ['127.0.0.1', '::1', '::ffff:127.0.0.1'].includes(req.socket.remoteAddress);
  let originOk = true;
  if (origin) {
    try {
      originOk = ['localhost', '127.0.0.1', '[::1]'].includes(new URL(origin).hostname);
    } catch {
      originOk = false;
    }
  }
  if (
    !loopback
    || !localHost
    || req.headers['x-forwarded-for']
    || req.headers.forwarded
    || !originOk
  ) {
    fail(403, 'Trang quản trị chỉ mở trực tiếp trên máy chủ.');
  }
}

export function renderAdminHtml({ adminToken, standalone = false, appOrigin = 'http://127.0.0.1:8787' } = {}) {
  const html = fs.readFileSync(path.join(here, 'admin.html'), 'utf8')
    .replaceAll('__CSRF__', adminToken)
    .replaceAll('__SERVER_MODE__', standalone ? 'standalone' : 'embedded')
    .replaceAll('__APP_ORIGIN__', appOrigin);
  return html;
}

export async function handleAdminApi({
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
  defaultAllowGuestAi = false,
  defaultOpenFeatures = false,
}) {
  if (!hasValidAdminSecret(req) && req.headers['x-admin-token'] !== adminToken) {
    fail(403, 'Mở lại trang quản trị trên máy chủ để thực hiện.');
  }

  const action = url.pathname.slice('/api/admin/'.length);

  if (req.method === 'GET' && action === 'ping') {
    return send(200, { ok: true, ts: Date.now() });
  }
  if (req.method === 'GET' && action === 'payos') {
    return send(200, payments.status());
  }
  if (req.method === 'POST' && action === 'payos') {
    return send(200, payments.save(body));
  }

  try {
    if (req.method === 'GET' && action === 'profiles') {
      const cfg = profiles.config();
      return send(200, {
        profiles: profiles.list(),
        environmentActive: cfg.id === 'environment' && !!cfg.apiKey,
        environmentHasKey: profiles.hasEnvironmentKey(),
        environmentModel: cfg.id === 'environment' ? cfg.model : null,
        environmentProvider: cfg.id === 'environment' ? cfg.provider : null,
      });
    }
    if (req.method === 'POST' && action === 'profiles') {
      return send(200, { id: profiles.save(body) });
    }
    if (req.method === 'POST' && action === 'activate') {
      profiles.activate(body.id);
      return send(200, { ok: true });
    }
    if (req.method === 'POST' && action === 'use-env') {
      profiles.useEnvironment();
      return send(200, { ok: true });
    }
    if (req.method === 'POST' && action === 'remove') {
      profiles.remove(body.id);
      return send(200, { ok: true });
    }
    if (req.method === 'POST' && action === 'check') {
      limit('check:' + ip, 30);
      const config = profiles.get(body.id);
      if (config.provider === 'gemini') {
        return send(200, await checkGeminiConnection({ apiKey: config.apiKey, model: config.model, fetchImpl }));
      }
      let response;
      try {
        response = await fetchImpl('https://api.openai.com/v1/models', {
          headers: { Authorization: 'Bearer ' + config.apiKey },
          signal: AbortSignal.timeout(15000),
        });
      } catch {
        fail(504, 'Không kết nối được OpenAI.');
      }
      if (!response.ok) {
        fail(400, 'OpenAI không chấp nhận khóa này. Kiểm tra khóa và quyền của dự án API.');
      }
      const models = await response.json();
      const found = models.data?.some((m) => m.id === config.model);
      return send(200, {
        ok: true,
        message: found
          ? 'Khóa và model đã được OpenAI xác nhận. Bạn có thể thử câu hỏi trong app.'
          : 'Khóa hợp lệ nhưng model chưa có trong danh sách quyền truy cập. Hãy sửa model trước khi dùng.',
      });
    }

    if (req.method === 'GET' && action === 'overview') {
      return send(200, {
        ...telemetry.getOverview({ profiles, defaultAllowGuestAi, defaultOpenFeatures }),
        profiles: profiles.list(),
      });
    }
    if (req.method === 'GET' && action === 'settings') {
      return send(200, { settings: telemetry.getSettings() });
    }
    if (req.method === 'POST' && action === 'settings') {
      return send(200, { settings: telemetry.saveSettings(body) });
    }
    if (req.method === 'POST' && action === 'test-ai') {
      limit('admin-test-ai:' + ip, 25);
      const settings = telemetry.getSettings();
      const config = body.profileId ? profiles.get(body.profileId) : profiles.config();
      if (!config.apiKey) {
        fail(503, 'Chưa có khóa API hoạt động (môi trường hoặc hồ sơ) để thử nghiệm.');
      }
      const requestedModel = cleanText(body.model, 100);
      const activeModel = (requestedModel && /^[a-zA-Z0-9_.:-]{1,100}$/.test(requestedModel))
        ? requestedModel
        : (settings.modelOverride || config.model);
      const prompt = cleanText(body.prompt, 1000) || 'Nêu ngắn gọn 2 ý nghĩa nhan đề Vợ nhặt của Kim Lân.';
      const instructions = 'Bạn là trợ giảng Ngữ văn Văn Mạch. Trả lời tiếng Việt ngắn gọn, rõ ràng (tối đa 120 từ).'
        + (settings.customSystemHint ? `\nChỉ dẫn quản trị bổ sung: ${settings.customSystemHint}` : '');
      const startedAt = Date.now();
      try {
        let reply = '';
        if (config.provider === 'gemini') {
          reply = await callGeminiTutor({
            apiKey: config.apiKey,
            model: activeModel,
            instructions,
            messages: [{ role: 'user', content: prompt }],
            fetchImpl,
          });
        } else {
          let response;
          try {
            response = await fetchImpl('https://api.openai.com/v1/responses', {
              method: 'POST',
              headers: {
                Authorization: 'Bearer ' + config.apiKey,
                'Content-Type': 'application/json',
              },
              body: JSON.stringify({
                model: activeModel,
                instructions,
                input: [{ role: 'user', content: prompt }],
                max_output_tokens: 600,
                store: false,
              }),
              signal: AbortSignal.timeout(45000),
            });
            if (!response.ok) {
              fail(response.status === 429 ? 429 : 502, 'OpenAI chưa xử lý được yêu cầu thử nghiệm.');
            }
          } catch (err) {
            if (err.status) throw err;
            fail(504, 'AI phản hồi chậm hoặc mất kết nối.');
          }
          const payload = await response.json();
          reply = (payload.output?.flatMap((i) => i.content ?? []).filter((i) => i.type === 'output_text').map((i) => i.text).join('\n') ?? '').trim();
          if (!reply) fail(502, 'AI chưa trả về nội dung thử nghiệm.');
        }
        const latencyMs = Date.now() - startedAt;
        telemetry.recordAiCall({
          user: { id: 'admin', name: 'Quản trị viên', email: 'local-admin' },
          feature: 'admin_test',
          provider: config.provider || 'openai',
          model: activeModel,
          workId: 'test',
          workTitle: 'Kiểm thử từ Quản trị',
          status: 'ok',
          statusCode: 200,
          latencyMs,
          promptChars: prompt.length,
          replyChars: reply.length,
        });
        return send(200, {
          ok: true,
          provider: config.provider || 'openai',
          model: activeModel,
          latencyMs,
          reply,
        });
      } catch (err) {
        telemetry.recordAiCall({
          user: { id: 'admin', name: 'Quản trị viên', email: 'local-admin' },
          feature: 'admin_test',
          provider: config.provider || 'openai',
          model: activeModel,
          workId: 'test',
          workTitle: 'Kiểm thử từ Quản trị',
          status: 'error',
          statusCode: err.status ?? 500,
          latencyMs: Date.now() - startedAt,
          promptChars: prompt.length,
          errorMsg: err.message || 'Lỗi thử nghiệm AI',
        });
        throw err;
      }
    }

    if (req.method === 'GET' && action === 'users') {
      return send(200, telemetry.listUsers({
        query: url.searchParams.get('query') ?? '',
        role: url.searchParams.get('role') ?? '',
        limit: Number(url.searchParams.get('limit') ?? 100),
      }));
    }
    if (req.method === 'POST' && action === 'users/revoke-sessions') {
      return send(200, telemetry.revokeUserSessions(body.userId));
    }
    if (req.method === 'GET' && action === 'login-events') {
      return send(200, telemetry.listLoginEvents({
        limit: Number(url.searchParams.get('limit') ?? 60),
      }));
    }
    if (req.method === 'GET' && action === 'ai-logs') {
      return send(200, telemetry.listAiLogs({
        limit: Number(url.searchParams.get('limit') ?? 80),
        feature: url.searchParams.get('feature') ?? '',
        status: url.searchParams.get('status') ?? '',
        query: url.searchParams.get('query') ?? '',
      }));
    }
    if (req.method === 'POST' && action === 'ai-logs/clear') {
      return send(200, telemetry.clearAiLogs());
    }
    if (req.method === 'GET' && action === 'rooms') {
      return send(200, telemetry.listRooms({ content }));
    }
  } catch (e) {
    if (e.status) throw e;
    fail(400, e.message);
  }
  fail(404, 'Không tìm thấy thao tác quản trị.');
}
