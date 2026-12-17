const http = require('http');
const fs = require('fs');
const path = require('path');
const { ROLE_DESCRIPTIONS, EXPERIENCE_LEVELS } = require('./src/scenarios');
const { ARTIFACT_VERSION_SCHEMA } = require('./src/schemas');
const {
  createInitialSession,
  generateAgentReplies,
  evaluateMilestoneCheckpoint
} = require('./src/simulationEngine');

const PORT = process.env.PORT || 3030;
const PUBLIC_DIR = path.join(__dirname, 'public');
const DATA_DIR = path.join(__dirname, 'data');
const DATA_FILE = path.join(DATA_DIR, 'sessions.json');

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8'
};

function loadSessions() {
  try {
    if (!fs.existsSync(DATA_FILE)) return {};
    return JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
  } catch {
    return {};
  }
}

function saveSessions(sessions) {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
  fs.writeFileSync(DATA_FILE, JSON.stringify(sessions, null, 2), 'utf8');
}

function sendJson(res, status, data) {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify(data));
}

function parseBody(req) {
  return new Promise((resolve, reject) => {
    let body = '';
    req.on('data', (chunk) => {
      body += chunk;
      if (body.length > 1e6) req.destroy();
    });
    req.on('end', () => {
      try {
        resolve(body ? JSON.parse(body) : {});
      } catch (err) {
        reject(err);
      }
    });
  });
}

function serveStatic(reqPath, res) {
  const safePath = reqPath === '/' ? 'index.html' : reqPath.replace(/^\/+/, '');
  const fullPath = path.join(PUBLIC_DIR, safePath);
  if (!fullPath.startsWith(PUBLIC_DIR) || !fs.existsSync(fullPath)) {
    res.writeHead(404);
    res.end('Not Found');
    return;
  }
  const ext = path.extname(fullPath);
  res.writeHead(200, { 'Content-Type': MIME_TYPES[ext] || 'application/octet-stream' });
  fs.createReadStream(fullPath).pipe(res);
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
  const pathname = url.pathname;

  try {
    if (req.method === 'GET' && pathname === '/api/meta') {
      return sendJson(res, 200, {
        roles: Object.values(ROLE_DESCRIPTIONS),
        experienceLevels: EXPERIENCE_LEVELS
      });
    }

    // Strict 4-Gate Onboarding
    if (req.method === 'POST' && pathname === '/api/sessions') {
      const body = await parseBody(req);
      const { domain, roleFocus, targetSkills, experienceLevel, interviewerScale } = body;
      const missing = [];
      if (!domain || !String(domain).trim()) missing.push('Domain');
      if (!roleFocus || !ROLE_DESCRIPTIONS[roleFocus]) missing.push('Primary Role Focus');
      if (!targetSkills || !String(targetSkills).trim()) missing.push('Target Skill Set');
      if (!experienceLevel || !String(experienceLevel).trim()) missing.push('Experience Level');
      if (experienceLevel === 'Interview-Focused' && !interviewerScale) {
        missing.push('Interview Scale (Fresher or 3+ Years)');
      }

      if (missing.length > 0) {
        return sendJson(res, 400, {
          error: `Strict Onboarding Gate: Please provide ${missing.join(', ')} before starting.`
        });
      }

      const sessions = loadSessions();
      const session = createInitialSession({
        domain: String(domain).trim(),
        roleFocus,
        targetSkills: String(targetSkills).trim(),
        experienceLevel: String(experienceLevel).trim(),
        interviewerScale
      });
      sessions[session.id] = session;
      saveSessions(sessions);
      return sendJson(res, 201, session);
    }

    const sessionMatch = pathname.match(/^\/api\/sessions\/([^/]+)(?:\/(message|artifacts|checkpoint))?$/);
    if (sessionMatch) {
      const [, sessionId, action] = sessionMatch;
      const sessions = loadSessions();
      const session = sessions[sessionId];
      if (!session) return sendJson(res, 404, { error: 'Session not found' });

      if (req.method === 'GET' && !action) {
        return sendJson(res, 200, session);
      }

      if (req.method === 'POST' && action === 'message') {
        const { channel, text } = await parseBody(req);
        if (!text || !String(text).trim()) {
          return sendJson(res, 400, { error: 'Message text is required.' });
        }
        const userMsg = {
          id: `msg-${Date.now()}-u`,
          channel: channel || 'live-meet',
          speaker: `You (${session.config.roleFocus})`,
          time: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
          text: String(text).trim(),
          isUser: true
        };
        session.messages.push(userMsg);
        const replies = generateAgentReplies(session, userMsg.channel, userMsg.text);
        session.messages.push(...replies);
        saveSessions(sessions);
        return sendJson(res, 200, { session, replies });
      }

      if (req.method === 'POST' && action === 'artifacts') {
        const { kind, item } = await parseBody(req);
        if (!kind || !item || !session.artifacts[kind]) {
          return sendJson(res, 400, { error: 'Valid artifact kind and item required.' });
        }
        const list = session.artifacts[kind];
        const idx = item.id ? list.findIndex((x) => x.id === item.id) : -1;
        const versionEntry = ARTIFACT_VERSION_SCHEMA.createVersionEntry({
          version: item.version || 'v0.2',
          status: item.status || 'In Review',
          author: 'You',
          changeSummary: item.changeSummary || 'Updated via Workbench'
        });
        if (idx >= 0) {
          const prevHistory = Array.isArray(list[idx].versionHistory) ? list[idx].versionHistory : [];
          list[idx] = {
            ...list[idx],
            ...item,
            versionHistory: [...prevHistory, versionEntry]
          };
        } else {
          list.push({
            ...item,
            versionHistory: [versionEntry]
          });
        }
        saveSessions(sessions);
        return sendJson(res, 200, { artifacts: session.artifacts });
      }

      if (req.method === 'POST' && action === 'checkpoint') {
        const result = evaluateMilestoneCheckpoint(session);
        saveSessions(sessions);
        return sendJson(res, 200, { result, session });
      }
    }

    if (req.method === 'GET') {
      return serveStatic(pathname, res);
    }

    sendJson(res, 404, { error: 'Not found' });
  } catch (err) {
    sendJson(res, 500, { error: err.message || 'Internal server error' });
  }
});

if (require.main === module) {
  server.listen(PORT, () => {
    console.log(`LIKHI Simulator running at http://localhost:${PORT}`);
  });
}

module.exports = { server };
