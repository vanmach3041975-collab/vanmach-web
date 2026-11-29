const OVERRIDE_MODES = new Set(['default', 'on', 'off']);

export function redactSecrets(value) {
  if (typeof value !== 'string' || !value) return '';
  return value
    .replace(/AIza[A-Za-z0-9_-]{10,}/g, '[REDACTED_KEY]')
    .replace(/AQ\.[A-Za-z0-9_.-]{10,}/g, '[REDACTED_KEY]')
    .replace(/sk-[A-Za-z0-9_-]{10,}/g, '[REDACTED_KEY]');
}

function cleanText(value, max = 160) {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, max);
}

const DEFAULT_SETTINGS = {
  aiEnabled: true,
  maintenanceMessage: '',
  allowGuestAiOverride: 'default',
  openFeaturesOverride: 'default',
  modelOverride: '',
  aiRateLimitPerHour: 40,
  customSystemHint: '',
};

/**
 * Stores live runtime API configuration, user login events, and AI usage telemetry
 * in SQLite (shared WAL database between app server and standalone admin server).
 */
export class TelemetryService {
  constructor(db) {
    this.db = db;
    this.db.exec(
      'CREATE TABLE IF NOT EXISTS app_runtime_settings('
      + 'key TEXT PRIMARY KEY, value TEXT NOT NULL, updated_at INTEGER NOT NULL'
      + ');'
      + 'CREATE TABLE IF NOT EXISTS admin_login_events('
      + 'id INTEGER PRIMARY KEY AUTOINCREMENT,'
      + 'user_id TEXT, email TEXT, name TEXT, provider TEXT,'
      + 'event TEXT NOT NULL, ip TEXT, created_at INTEGER NOT NULL'
      + ');'
      + 'CREATE INDEX IF NOT EXISTS idx_admin_login_events_created ON admin_login_events(created_at DESC);'
      + 'CREATE INDEX IF NOT EXISTS idx_admin_login_events_user ON admin_login_events(user_id);'
      + 'CREATE TABLE IF NOT EXISTS admin_ai_logs('
      + 'id INTEGER PRIMARY KEY AUTOINCREMENT,'
      + 'user_id TEXT, user_email TEXT, user_name TEXT,'
      + 'feature TEXT NOT NULL, provider TEXT, model TEXT,'
      + 'work_id TEXT, work_title TEXT,'
      + 'status TEXT NOT NULL, status_code INTEGER NOT NULL,'
      + 'latency_ms INTEGER NOT NULL DEFAULT 0,'
      + 'prompt_chars INTEGER NOT NULL DEFAULT 0,'
      + 'reply_chars INTEGER NOT NULL DEFAULT 0,'
      + 'error_msg TEXT, created_at INTEGER NOT NULL'
      + ');'
      + 'CREATE INDEX IF NOT EXISTS idx_admin_ai_logs_created ON admin_ai_logs(created_at DESC);'
      + 'CREATE INDEX IF NOT EXISTS idx_admin_ai_logs_user ON admin_ai_logs(user_id);'
    );
    this._writesSincePrune = 0;
  }

  _maybePrune() {
    this._writesSincePrune += 1;
    if (this._writesSincePrune < 25) return;
    this._writesSincePrune = 0;
    this.db.exec(
      'DELETE FROM admin_login_events WHERE id NOT IN (SELECT id FROM admin_login_events ORDER BY id DESC LIMIT 5000);'
      + 'DELETE FROM admin_ai_logs WHERE id NOT IN (SELECT id FROM admin_ai_logs ORDER BY id DESC LIMIT 10000);'
    );
  }

  getSettings() {
    const rows = this.db.prepare('SELECT key, value, updated_at FROM app_runtime_settings').all();
    const out = { ...DEFAULT_SETTINGS, updatedAt: 0 };
    for (const row of rows) {
      let parsed;
      try {
        parsed = JSON.parse(row.value);
      } catch {
        continue;
      }
      if (row.key in DEFAULT_SETTINGS) {
        out[row.key] = parsed;
      }
      if (row.updated_at > out.updatedAt) {
        out.updatedAt = row.updated_at;
      }
    }
    return {
      aiEnabled: typeof out.aiEnabled === 'boolean' ? out.aiEnabled : true,
      maintenanceMessage: cleanText(out.maintenanceMessage, 300),
      allowGuestAiOverride: OVERRIDE_MODES.has(out.allowGuestAiOverride) ? out.allowGuestAiOverride : 'default',
      openFeaturesOverride: OVERRIDE_MODES.has(out.openFeaturesOverride) ? out.openFeaturesOverride : 'default',
      modelOverride: typeof out.modelOverride === 'string' && /^[a-zA-Z0-9_.:-]{0,100}$/.test(out.modelOverride) ? out.modelOverride : '',
      aiRateLimitPerHour: Number.isInteger(out.aiRateLimitPerHour) ? Math.max(5, Math.min(1000, out.aiRateLimitPerHour)) : 40,
      customSystemHint: cleanText(out.customSystemHint, 600),
      updatedAt: out.updatedAt,
    };
  }

  saveSettings(patch = {}) {
    if (!patch || typeof patch !== 'object' || Array.isArray(patch)) {
      throw Object.assign(new Error('Dữ liệu cấu hình không hợp lệ.'), { status: 400 });
    }
    const current = this.getSettings();
    const next = { ...current };

    if ('aiEnabled' in patch) {
      if (typeof patch.aiEnabled !== 'boolean') {
        throw Object.assign(new Error('Trạng thái bật/tắt AI không hợp lệ.'), { status: 400 });
      }
      next.aiEnabled = patch.aiEnabled;
    }
    if ('maintenanceMessage' in patch) {
      next.maintenanceMessage = cleanText(String(patch.maintenanceMessage ?? ''), 300);
    }
    if ('allowGuestAiOverride' in patch) {
      if (!OVERRIDE_MODES.has(patch.allowGuestAiOverride)) {
        throw Object.assign(new Error('Chế độ AI cho khách không hợp lệ.'), { status: 400 });
      }
      next.allowGuestAiOverride = patch.allowGuestAiOverride;
    }
    if ('openFeaturesOverride' in patch) {
      if (!OVERRIDE_MODES.has(patch.openFeaturesOverride)) {
        throw Object.assign(new Error('Chế độ mở tính năng không hợp lệ.'), { status: 400 });
      }
      next.openFeaturesOverride = patch.openFeaturesOverride;
    }
    if ('modelOverride' in patch) {
      const m = typeof patch.modelOverride === 'string' ? patch.modelOverride.trim() : '';
      if (m && !/^[a-zA-Z0-9_.:-]{1,100}$/.test(m)) {
        throw Object.assign(new Error('Tên model ghi đè không hợp lệ.'), { status: 400 });
      }
      next.modelOverride = m;
    }
    if ('aiRateLimitPerHour' in patch) {
      const n = Number(patch.aiRateLimitPerHour);
      if (!Number.isInteger(n) || n < 5 || n > 1000) {
        throw Object.assign(new Error('Giới hạn AI/giờ cần là số nguyên từ 5 đến 1000.'), { status: 400 });
      }
      next.aiRateLimitPerHour = n;
    }
    if ('customSystemHint' in patch) {
      next.customSystemHint = redactSecrets(cleanText(String(patch.customSystemHint ?? ''), 600));
    }

    const now = Date.now();
    const stmt = this.db.prepare(
      'INSERT INTO app_runtime_settings(key, value, updated_at) VALUES(?,?,?) '
      + 'ON CONFLICT(key) DO UPDATE SET value=excluded.value, updated_at=excluded.updated_at'
    );
    this.db.exec('BEGIN IMMEDIATE');
    try {
      for (const key of Object.keys(DEFAULT_SETTINGS)) {
        stmt.run(key, JSON.stringify(next[key]), now);
      }
      this.db.exec('COMMIT');
    } catch (err) {
      this.db.exec('ROLLBACK');
      throw err;
    }
    return this.getSettings();
  }

  recordAuthEvent({ user = null, event = 'login', provider = '', ip = '' } = {}) {
    const now = Date.now();
    this.db.prepare(
      'INSERT INTO admin_login_events(user_id, email, name, provider, event, ip, created_at) VALUES(?,?,?,?,?,?,?)'
    ).run(
      user?.id ?? null,
      cleanText(user?.email ?? '', 120),
      cleanText(user?.name ?? '', 80),
      cleanText(provider || user?.provider || 'email', 30),
      cleanText(event, 40) || 'login',
      cleanText(ip, 64),
      now
    );
    this._maybePrune();
  }

  recordAiCall({
    user = null,
    feature = 'tutor',
    provider = '',
    model = '',
    workId = '',
    workTitle = '',
    status = 'ok',
    statusCode = 200,
    latencyMs = 0,
    promptChars = 0,
    replyChars = 0,
    errorMsg = '',
  } = {}) {
    const now = Date.now();
    this.db.prepare(
      'INSERT INTO admin_ai_logs('
      + 'user_id, user_email, user_name, feature, provider, model, work_id, work_title,'
      + 'status, status_code, latency_ms, prompt_chars, reply_chars, error_msg, created_at'
      + ') VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)'
    ).run(
      user?.id ?? null,
      cleanText(user?.email ?? '', 120),
      cleanText(user?.name ?? '', 80),
      cleanText(feature, 40) || 'tutor',
      cleanText(provider, 24),
      cleanText(model, 100),
      cleanText(workId, 80),
      cleanText(workTitle, 140),
      status === 'error' ? 'error' : 'ok',
      Number.isInteger(statusCode) ? statusCode : 200,
      Math.max(0, Math.round(Number(latencyMs) || 0)),
      Math.max(0, Math.round(Number(promptChars) || 0)),
      Math.max(0, Math.round(Number(replyChars) || 0)),
      redactSecrets(cleanText(errorMsg, 300)),
      now
    );
    this._maybePrune();
  }

  getOverview({ profiles, defaultAllowGuestAi = false, defaultOpenFeatures = false } = {}) {
    const now = Date.now();
    const dayAgo = now - 86400000;
    const todayStart = new Date(now);
    todayStart.setUTCHours(0, 0, 0, 0);
    const todayMs = todayStart.getTime();

    const totalUsers = this.db.prepare('SELECT COUNT(*) AS n FROM auth_users').get()?.n ?? 0;
    const activeSessions = this.db.prepare('SELECT COUNT(*) AS n FROM auth_sessions WHERE expires > ?').get(now)?.n ?? 0;
    const loggedInUsersNow = this.db.prepare('SELECT COUNT(DISTINCT user_id) AS n FROM auth_sessions WHERE expires > ?').get(now)?.n ?? 0;
    const logins24h = this.db.prepare("SELECT COUNT(*) AS n FROM admin_login_events WHERE created_at >= ? AND event != 'logout'").get(dayAgo)?.n ?? 0;
    const registrations7d = this.db.prepare("SELECT COUNT(*) AS n FROM auth_users WHERE created >= ?").get(now - 7 * 86400000)?.n ?? 0;

    const aiTotals = this.db.prepare(
      'SELECT COUNT(*) AS total,'
      + "SUM(CASE WHEN status='ok' THEN 1 ELSE 0 END) AS okCount,"
      + 'COALESCE(AVG(latency_ms), 0) AS avgLatency,'
      + 'COALESCE(SUM(prompt_chars), 0) AS totalPromptChars,'
      + 'COALESCE(SUM(reply_chars), 0) AS totalReplyChars '
      + 'FROM admin_ai_logs'
    ).get();

    const aiToday = this.db.prepare(
      'SELECT COUNT(*) AS total,'
      + "SUM(CASE WHEN status='ok' THEN 1 ELSE 0 END) AS okCount "
      + 'FROM admin_ai_logs WHERE created_at >= ?'
    ).get(todayMs);

    const byFeature = this.db.prepare(
      'SELECT feature, COUNT(*) AS total,'
      + "SUM(CASE WHEN status='ok' THEN 1 ELSE 0 END) AS okCount,"
      + 'COALESCE(ROUND(AVG(latency_ms)), 0) AS avgLatency,'
      + 'COALESCE(SUM(prompt_chars + reply_chars), 0) AS totalChars '
      + 'FROM admin_ai_logs GROUP BY feature ORDER BY total DESC'
    ).all();

    const byModel = this.db.prepare(
      'SELECT COALESCE(NULLIF(provider, \'\'), \'unknown\') AS provider,'
      + 'COALESCE(NULLIF(model, \'\'), \'unknown\') AS model,'
      + 'COUNT(*) AS total,'
      + "SUM(CASE WHEN status='ok' THEN 1 ELSE 0 END) AS okCount,"
      + 'COALESCE(ROUND(AVG(latency_ms)), 0) AS avgLatency '
      + 'FROM admin_ai_logs GROUP BY provider, model ORDER BY total DESC LIMIT 12'
    ).all();

    const topUsers = this.db.prepare(
      "SELECT COALESCE(NULLIF(user_email, ''), 'khach-thu-nghiem') AS email,"
      + "COALESCE(NULLIF(user_name, ''), 'Khách dùng thử') AS name,"
      + 'user_id AS userId,'
      + 'COUNT(*) AS calls,'
      + "SUM(CASE WHEN status='ok' THEN 1 ELSE 0 END) AS okCalls,"
      + 'MAX(created_at) AS lastUsedAt '
      + 'FROM admin_ai_logs GROUP BY user_id, user_email, user_name ORDER BY calls DESC LIMIT 8'
    ).all();

    // Build 7-day daily activity chart in UTC+7 friendly YYYY-MM-DD buckets
    const dailyMap = new Map();
    for (let i = 6; i >= 0; i -= 1) {
      const d = new Date(now - i * 86400000 + 7 * 3600000);
      const key = d.toISOString().slice(0, 10);
      dailyMap.set(key, { date: key, aiCalls: 0, aiErrors: 0, logins: 0 });
    }
    const sevenDaysAgo = now - 7 * 86400000;
    for (const row of this.db.prepare('SELECT status, created_at FROM admin_ai_logs WHERE created_at >= ?').all(sevenDaysAgo)) {
      const key = new Date(row.created_at + 7 * 3600000).toISOString().slice(0, 10);
      const item = dailyMap.get(key);
      if (item) {
        item.aiCalls += 1;
        if (row.status === 'error') item.aiErrors += 1;
      }
    }
    for (const row of this.db.prepare("SELECT created_at FROM admin_login_events WHERE created_at >= ? AND event != 'logout'").all(sevenDaysAgo)) {
      const key = new Date(row.created_at + 7 * 3600000).toISOString().slice(0, 10);
      const item = dailyMap.get(key);
      if (item) item.logins += 1;
    }

    const activeRoomsCount = this.db.prepare('SELECT COUNT(*) AS n FROM rooms').get()?.n ?? 0;
    const settings = this.getSettings();
    const baseConfig = profiles ? profiles.config() : { id: 'environment', name: 'Cấu hình môi trường', provider: 'openai', model: '', apiKey: '' };
    const effectiveModel = settings.modelOverride || baseConfig.model;
    const effectiveAllowGuestAi = settings.allowGuestAiOverride === 'on'
      ? true
      : (settings.allowGuestAiOverride === 'off' ? false : defaultAllowGuestAi);
    const effectiveOpenFeatures = settings.openFeaturesOverride === 'on'
      ? true
      : (settings.openFeaturesOverride === 'off' ? false : defaultOpenFeatures);

    const totalAi = aiTotals?.total ?? 0;
    const okCount = aiTotals?.okCount ?? 0;
    const totalChars = (aiTotals?.totalPromptChars ?? 0) + (aiTotals?.totalReplyChars ?? 0);

    return {
      kpis: {
        totalUsers,
        activeSessions,
        loggedInUsersNow,
        logins24h,
        registrations7d,
        totalAiCalls: totalAi,
        aiCallsToday: aiToday?.total ?? 0,
        aiSuccessRate: totalAi ? Math.round((okCount / totalAi) * 1000) / 10 : 100,
        avgLatencyMs: Math.round(aiTotals?.avgLatency ?? 0),
        estimatedTokens: Math.round(totalChars / 4),
        activeRoomsCount,
      },
      aiStatus: {
        aiReady: Boolean(baseConfig.apiKey) && settings.aiEnabled,
        hasKey: Boolean(baseConfig.apiKey),
        aiEnabled: settings.aiEnabled,
        activeProfileId: baseConfig.id,
        activeProfileName: baseConfig.name,
        provider: baseConfig.provider || 'openai',
        baseModel: baseConfig.model,
        effectiveModel,
        environmentHasKey: profiles ? profiles.hasEnvironmentKey() : false,
        effectiveAllowGuestAi,
        effectiveOpenFeatures,
      },
      settings,
      dailySeries: Array.from(dailyMap.values()),
      byFeature,
      byModel,
      topUsers,
    };
  }

  listUsers({ query = '', role = '', limit = 100 } = {}) {
    const now = Date.now();
    const capped = Math.max(1, Math.min(300, Number(limit) || 100));
    const q = cleanText(query, 80).toLowerCase();
    const users = this.db.prepare(
      'SELECT id, email, name, provider, verified, created FROM auth_users ORDER BY created DESC'
    ).all();

    const sessionCounts = new Map();
    for (const r of this.db.prepare('SELECT user_id, COUNT(*) AS n FROM auth_sessions WHERE expires > ? GROUP BY user_id').all(now)) {
      sessionCounts.set(r.user_id, r.n);
    }

    const progressMap = new Map();
    for (const r of this.db.prepare('SELECT user_id, data, updated_at FROM user_progress').all()) {
      try {
        progressMap.set(r.user_id, { ...JSON.parse(r.data), updatedAt: r.updated_at });
      } catch {
        // Ignore malformed legacy row
      }
    }

    const lastLoginMap = new Map();
    for (const r of this.db.prepare("SELECT user_id, MAX(created_at) AS lastAt FROM admin_login_events WHERE user_id IS NOT NULL AND event != 'logout' GROUP BY user_id").all()) {
      lastLoginMap.set(r.user_id, r.lastAt);
    }

    const aiMap = new Map();
    for (const r of this.db.prepare('SELECT user_id, COUNT(*) AS calls, MAX(created_at) AS lastAiAt FROM admin_ai_logs WHERE user_id IS NOT NULL GROUP BY user_id').all()) {
      aiMap.set(r.user_id, { calls: r.calls, lastAiAt: r.lastAiAt });
    }

    const mapped = users.map((u) => {
      const prog = progressMap.get(u.id);
      const learnedWorks = prog?.learned ? Object.keys(prog.learned).length : 0;
      const draftsCount = prog?.drafts ? Object.keys(prog.drafts).length : 0;
      const examsCount = Array.isArray(prog?.examHistory) ? prog.examHistory.length : 0;
      const userRole = prog?.role || 'Học sinh';
      const aiStats = aiMap.get(u.id);
      return {
        id: u.id,
        email: u.email || '',
        name: u.name || 'Người dùng Văn Mạch',
        provider: u.provider || 'email',
        verified: Boolean(u.verified),
        createdAt: u.created,
        activeSessions: sessionCounts.get(u.id) ?? 0,
        lastLoginAt: lastLoginMap.get(u.id) ?? u.created,
        role: userRole,
        grade: prog?.grade ?? null,
        className: prog?.className ?? '',
        school: prog?.school ?? '',
        learnedWorks,
        draftsCount,
        examsCount,
        aiCalls: aiStats?.calls ?? 0,
        lastAiAt: aiStats?.lastAiAt ?? null,
        progressUpdatedAt: prog?.updatedAt ?? null,
      };
    });

    const filtered = mapped.filter((u) => {
      if (role && u.role !== role) return false;
      if (q) {
        const hay = `${u.name} ${u.email} ${u.className} ${u.school}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    return {
      total: mapped.length,
      filtered: filtered.length,
      users: filtered.slice(0, capped),
    };
  }

  revokeUserSessions(userId) {
    const id = cleanText(userId, 120);
    if (!id) throw Object.assign(new Error('Thiếu mã người dùng.'), { status: 400 });
    const res = this.db.prepare('DELETE FROM auth_sessions WHERE user_id = ?').run(id);
    return { ok: true, revoked: res.changes ?? 0 };
  }

  listLoginEvents({ limit = 60 } = {}) {
    const capped = Math.max(1, Math.min(200, Number(limit) || 60));
    const events = this.db.prepare(
      'SELECT id, user_id AS userId, email, name, provider, event, ip, created_at AS createdAt '
      + 'FROM admin_login_events ORDER BY id DESC LIMIT ?'
    ).all(capped);
    return { events };
  }

  listAiLogs({ limit = 80, feature = '', status = '', query = '' } = {}) {
    const capped = Math.max(1, Math.min(300, Number(limit) || 80));
    const where = [];
    const params = [];
    if (feature) {
      where.push('feature = ?');
      params.push(cleanText(feature, 40));
    }
    if (status === 'ok' || status === 'error') {
      where.push('status = ?');
      params.push(status);
    }
    if (query) {
      const like = `%${cleanText(query, 80)}%`;
      where.push('(user_name LIKE ? OR user_email LIKE ? OR work_title LIKE ? OR model LIKE ?)');
      params.push(like, like, like, like);
    }
    const sql = 'SELECT id, user_id AS userId, user_email AS userEmail, user_name AS userName,'
      + 'feature, provider, model, work_id AS workId, work_title AS workTitle,'
      + 'status, status_code AS statusCode, latency_ms AS latencyMs,'
      + 'prompt_chars AS promptChars, reply_chars AS replyChars, error_msg AS errorMsg,'
      + 'created_at AS createdAt '
      + 'FROM admin_ai_logs '
      + (where.length ? `WHERE ${where.join(' AND ')} ` : '')
      + 'ORDER BY id DESC LIMIT ?';
    params.push(capped);
    const logs = this.db.prepare(sql).all(...params);
    return { logs };
  }

  clearAiLogs() {
    const res = this.db.prepare('DELETE FROM admin_ai_logs').run();
    return { ok: true, deleted: res.changes ?? 0 };
  }

  listRooms({ content = [] } = {}) {
    const now = Date.now();
    const rows = this.db.prepare('SELECT code, data FROM rooms').all();
    const out = [];
    for (const row of rows) {
      try {
        const room = JSON.parse(row.data);
        if (now - room.created > 86400000) continue;
        const students = (room.members ?? []).filter((m) => m.role !== 'teacher');
        const submitted = students.filter((m) => Boolean(m.answers)).length;
        const work = content.find((w) => w.id === room.workId);
        out.push({
          code: room.code,
          title: room.title || 'Phòng học',
          workTitle: work ? work.title : (room.customTitle || 'Tài liệu / Đề bài riêng'),
          status: room.status,
          teacherName: (room.members ?? []).find((m) => m.role === 'teacher')?.name || 'Giáo viên',
          studentCount: students.length,
          submittedCount: submitted,
          alertsCount: (room.alerts ?? []).length,
          createdAt: room.created,
        });
      } catch {
        // Ignore broken room record
      }
    }
    out.sort((a, b) => b.createdAt - a.createdAt);
    return { rooms: out };
  }
}
