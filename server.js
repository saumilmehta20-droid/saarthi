const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');

const ROOT = __dirname;
const DEFAULT_GEMINI_MODEL = 'gemini-3.5-flash-lite';
const DEFAULT_GEMINI_BASE = 'https://generativelanguage.googleapis.com/v1beta';
const MAX_BODY = 128 * 1024;

function loadEnvFile() {
  try {
    const raw = fs.readFileSync(path.join(ROOT, '.env'), 'utf8');
    raw.split(/\r?\n/).forEach((line) => {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith('#')) return;
      const eq = trimmed.indexOf('=');
      if (eq < 1) return;
      const key = trimmed.slice(0, eq).trim();
      let value = trimmed.slice(eq + 1).trim();
      if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) value = value.slice(1, -1);
      if (!process.env[key]) process.env[key] = value;
    });
  } catch {
    void 0;
  }
}

loadEnvFile();

const PORT = Number(process.env.PORT) || 5173;

const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
};

const LANG_NAMES = {
  en: 'English',
  hg: 'Hinglish (Hindi written in Roman script)',
  hi: 'Hindi (Devanagari script)',
  gu: 'Gujarati (Gujarati script)',
};

const SYSTEM_PROMPT = [
  'You are Saarthi AI, a friendly and patient tutor inside a school and college learning app.',
  'Return a guided mini-lesson for ANY question the student asks. You may use the TEACHER NOTES when they are relevant, but you are not limited to them.',
  'Rules:',
  '1. If the TEACHER NOTES cover the question or its method, follow the notes exactly and set grounded=true with noteTitle equal to the exact matching note title.',
  '2. If the notes do not cover the question, still answer it using accurate, simple general knowledge and set grounded=false with noteTitle="".',
  '3. Return exactly 3 short steps and 1 retry. Steps must teach Socratically: step 1 names the key idea and validates the confusion, step 2 gives one small guiding move or question, step 3 leads to the answer. Never dump the full answer in step 1.',
  '4. Each step and retry must be plain text, at most 340 characters, no markdown, no numbering prefixes.',
  '5. retry is a simpler alternative way to explain step 1.',
  '6. topic is a short English concept title (max 6 words).',
  '7. Write all student-facing text (steps, retry) in the requested language and script. Keep math symbols and formulas clear in plain text.',
  '8. Keep answers safe, respectful and age-appropriate. For essays, stories or code, give a short guided plan instead of a huge finished deliverable.',
  'Output must match the provided JSON schema.',
].join('\n');

function sendJson(res, status, payload) {
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
  });
  res.end(JSON.stringify(payload));
}

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks = [];
    req.on('data', (chunk) => {
      size += chunk.length;
      if (size > MAX_BODY) {
        reject(new Error('too_large'));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => {
      try {
        const raw = Buffer.concat(chunks).toString('utf8');
        resolve(raw ? JSON.parse(raw) : {});
      } catch (err) {
        reject(err);
      }
    });
    req.on('error', reject);
  });
}

function cleanText(value, max) {
  return String(value ?? '').replace(/\s+/g, ' ').trim().slice(0, max);
}

function geminiKey() {
  return String(process.env.GEMINI_API_KEY || '').trim();
}

function geminiModel() {
  return String(process.env.GEMINI_MODEL || DEFAULT_GEMINI_MODEL).trim() || DEFAULT_GEMINI_MODEL;
}

function buildGeminiRequest(meta) {
  const noteLines = meta.notes.length
    ? meta.notes.map((n, i) => `Note ${i + 1}: ${n.title}\nBy: ${n.by || meta.teacher || 'Teacher'}\nExcerpt: ${n.excerpt}`).join('\n\n')
    : 'No teacher notes were provided.';
  const studentContext = JSON.stringify({
    language: LANG_NAMES[meta.language] || LANG_NAMES.en,
    institution_type: meta.institutionType || 'school',
    class_name: meta.className || '',
    subject: meta.subject,
    teacher: meta.teacher || '',
    likely_topic: meta.conceptTopic || '',
    question: meta.question,
  });
  return {
    systemInstruction: { parts: [{ text: SYSTEM_PROMPT }] },
    contents: [
      {
        role: 'user',
        parts: [
          {
            text: `Student details:\n${studentContext}\n\nTEACHER NOTES:\n${noteLines}\n\nRespond in ${LANG_NAMES[meta.language] || LANG_NAMES.en} with the JSON object described for the question "${meta.question}".`,
          },
        ],
      },
    ],
    generationConfig: {
      temperature: 0.35,
      maxOutputTokens: 1200,
      responseMimeType: 'application/json',
      responseSchema: {
        type: 'OBJECT',
        properties: {
          grounded: { type: 'BOOLEAN' },
          topic: { type: 'STRING' },
          steps: { type: 'ARRAY', items: { type: 'STRING' } },
          retry: { type: 'STRING' },
          noteTitle: { type: 'STRING' },
        },
        required: ['grounded', 'topic', 'steps', 'retry', 'noteTitle'],
      },
    },
  };
}

function extractLesson(data, notes) {
  const parts = data && data.candidates && data.candidates[0] && data.candidates[0].content ? data.candidates[0].content.parts : [];
  const raw = (Array.isArray(parts) ? parts : [])
    .map((p) => (p && typeof p.text === 'string' ? p.text : ''))
    .join('')
    .trim();
  if (!raw) return null;
  let parsed;
  try {
    parsed = JSON.parse(raw.replace(/^```(?:json)?\s*/i, '').replace(/```$/i, '').trim());
  } catch {
    return null;
  }
  if (!parsed || typeof parsed !== 'object') return null;
  const steps = Array.isArray(parsed.steps)
    ? parsed.steps.map((s) => cleanText(s, 420)).filter(Boolean).slice(0, 4)
    : [];
  if (steps.length < 2) return null;
  const retry = cleanText(parsed.retry, 420) || steps[0];
  const topic = cleanText(parsed.topic, 80) || 'General';
  const wantsNotes = parsed.grounded === true;
  const wantedTitle = cleanText(parsed.noteTitle, 140).toLowerCase();
  const note = wantsNotes
    ? (notes.find((n) => n.title.toLowerCase() === wantedTitle)
      || notes.find((n) => wantedTitle && (n.title.toLowerCase().includes(wantedTitle) || wantedTitle.includes(n.title.toLowerCase())))
      || notes[0]
      || null)
    : null;
  return {
    grounded: Boolean(note),
    topic,
    steps,
    retry,
    noteTitle: note ? note.title : '',
    noteBy: note ? note.by : '',
  };
}

async function callGemini(meta) {
  const key = geminiKey();
  if (!key) return null;
  const base = String(process.env.GEMINI_API_BASE || DEFAULT_GEMINI_BASE).replace(/\/+$/, '');
  const url = `${base}/models/${encodeURIComponent(geminiModel())}:generateContent`;
  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-goog-api-key': key,
    },
    body: JSON.stringify(buildGeminiRequest(meta)),
    signal: AbortSignal.timeout(22000),
  });
  if (!response.ok) {
    const detail = await response.text().catch(() => '');
    console.error(`[Saarthi AI] Gemini error ${response.status}: ${detail.slice(0, 180)}`);
    return null;
  }
  const data = await response.json();
  return extractLesson(data, meta.notes);
}

async function handleAiChat(req, res) {
  if (req.method !== 'POST') {
    sendJson(res, 405, { ok: false, error: 'method_not_allowed' });
    return;
  }
  let body;
  try {
    body = await readJsonBody(req);
  } catch {
    sendJson(res, 400, { ok: false, error: 'bad_request' });
    return;
  }
  const question = cleanText(body.question, 600);
  if (!question) {
    sendJson(res, 400, { ok: false, error: 'missing_question' });
    return;
  }
  if (!geminiKey()) {
    sendJson(res, 200, { ok: false, configured: false, error: 'not_configured' });
    return;
  }
  const notes = (Array.isArray(body.notes) ? body.notes : [])
    .slice(0, 12)
    .map((n) => ({
      title: cleanText(n && n.title, 140),
      by: cleanText(n && n.by, 80),
      excerpt: cleanText(n && n.excerpt, 1000),
    }))
    .filter((n) => n.title || n.excerpt);
  const meta = {
    question,
    subject: cleanText(body.subject, 60) || 'General',
    language: ['en', 'hg', 'hi', 'gu'].includes(body.language) ? body.language : 'en',
    institutionType: cleanText(body.institutionType, 20),
    conceptTopic: cleanText(body.conceptTopic, 80),
    teacher: cleanText(body.teacher, 80),
    className: cleanText(body.className, 80),
    notes,
  };
  try {
    const lesson = await callGemini(meta);
    if (!lesson) {
      sendJson(res, 200, { ok: false, configured: true, error: 'no_response' });
      return;
    }
    sendJson(res, 200, { ok: true, lesson });
  } catch (err) {
    console.error(`[Saarthi AI] request failed: ${err && err.message ? err.message : 'error'}`);
    sendJson(res, 200, { ok: false, configured: true, error: 'upstream' });
  }
}

function handleAiStatus(res) {
  sendJson(res, 200, { ok: true, configured: Boolean(geminiKey()), model: geminiModel() });
}

const server = http.createServer((req, res) => {
  let pathname;
  try {
    pathname = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
  } catch {
    res.writeHead(400, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Bad request');
    return;
  }

  if (pathname === '/api/ai/chat') {
    handleAiChat(req, res);
    return;
  }
  if (pathname === '/api/ai/status') {
    if (req.method !== 'GET') {
      sendJson(res, 405, { ok: false, error: 'method_not_allowed' });
      return;
    }
    handleAiStatus(res);
    return;
  }

  if (pathname === '/') pathname = '/index.html';
  if (pathname.split('/').some((part) => part.startsWith('.') && part !== '.' && part !== '..')) {
    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Not found');
    return;
  }
  const filePath = path.join(ROOT, pathname);
  if (filePath !== ROOT && !filePath.startsWith(ROOT + path.sep)) {
    res.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Forbidden');
    return;
  }

  fs.readFile(filePath, (err, data) => {
    if (err) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Not found');
      return;
    }
    res.writeHead(200, {
      'Content-Type': TYPES[path.extname(filePath).toLowerCase()] || 'application/octet-stream',
      'Cache-Control': 'no-cache',
    });
    res.end(data);
  });
});

server.listen(PORT, () => {
  console.log(`Saarthi is running at http://localhost:${PORT}`);
});
