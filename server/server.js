const express = require('express');
const cors = require('cors');
require('dotenv').config();
const { PORTFOLIO_KNOWLEDGE } = require('./portfolioKnowledge');
const { createRateLimiter, createAnalyticsStore, validateAndPrepareChatBody } = require('./chatCore');

const app = express();
app.set('trust proxy', 1);
app.disable('x-powered-by');

app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'no-referrer');
  next();
});

const GEMINI_MODEL = process.env.GEMINI_MODEL || 'gemini-3.7-flash';
const GEMINI_TIMEOUT_MS = 35000;

const DEFAULT_ALLOWED_ORIGINS = [
  'https://nitinjv.me',
  'https://www.nitinjv.me',
  'https://nitinjv18.github.io',
  'http://localhost:5173',
  'http://localhost:4173',
  'http://127.0.0.1:5173',
  'http://127.0.0.1:4173'
];

const extraOrigins = (process.env.ALLOWED_ORIGINS || '')
  .split(',')
  .map((o) => o.trim())
  .filter(Boolean);

const ALLOWED_ORIGINS = new Set([...DEFAULT_ALLOWED_ORIGINS, ...extraOrigins]);

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || ALLOWED_ORIGINS.has(origin)) {
        return callback(null, true);
      }
      return callback(new Error('Origin not allowed by CORS policy'));
    },
    methods: ['GET', 'POST', 'OPTIONS'],
    allowedHeaders: ['Content-Type']
  })
);

app.use(express.json({ limit: '48kb' }));

const rateLimitChat = createRateLimiter();
const rateLimitTrack = createRateLimiter({ windowMs: 5 * 60 * 1000, maxRequests: 120 });
const analytics = createAnalyticsStore();

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function renderStatsHtml(snap) {
  const renderRows = (items, emptyLabel) =>
    items.length === 0
      ? `<tr><td colspan="2" style="color:#94a3b8">${emptyLabel}</td></tr>`
      : items
          .map(
            (item) =>
              `<tr><td>${escapeHtml(item.name)}</td><td style="text-align:right;font-family:monospace;font-weight:700;color:#5eead4">${item.count}</td></tr>`
          )
          .join('');

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1" />
  <title>Portfolio Analytics | Nitin Jeremiah Vedanand</title>
  <style>
    body{margin:0;padding:28px 18px;background:#060a14;color:#f8fafc;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif}
    .wrap{max-width:920px;margin:0 auto}
    h1{margin:0 0 6px;font-size:1.5rem}
    .sub{color:#94a3b8;font-size:.88rem;margin:0 0 22px}
    .kpis{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:12px;margin-bottom:22px}
    .kpi{background:#0f172a;border:1px solid rgba(148,163,184,.2);border-radius:14px;padding:14px 16px}
    .kpi-label{font-size:.74rem;text-transform:uppercase;letter-spacing:.05em;color:#94a3b8}
    .kpi-val{font-size:1.6rem;font-weight:700;color:#5eead4;font-family:monospace;margin-top:4px}
    .grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:16px}
    .card{background:#0f172a;border:1px solid rgba(148,163,184,.2);border-radius:14px;padding:16px}
    h2{margin:0 0 10px;font-size:.98rem;color:#e2e8f0}
    table{width:100%;border-collapse:collapse;font-size:.86rem}
    td{padding:7px 2px;border-bottom:1px solid rgba(148,163,184,.12)}
    tr:last-child td{border-bottom:none}
    .note{margin-top:20px;color:#64748b;font-size:.78rem}
  </style>
</head>
<body>
  <div class="wrap">
    <h1>Portfolio Live Analytics</h1>
    <p class="sub">Cookieless aggregate counts since server start (${escapeHtml(snap.startedAt)} · uptime ${snap.uptimeMinutes} min). Append <code>?format=json</code> for raw JSON.</p>
    <div class="kpis">
      <div class="kpi"><div class="kpi-label">Page Views</div><div class="kpi-val">${snap.totals.pageViews}</div></div>
      <div class="kpi"><div class="kpi-label">Projects Opened</div><div class="kpi-val">${snap.totals.projectOpens}</div></div>
      <div class="kpi"><div class="kpi-label">PDFs Opened</div><div class="kpi-val">${snap.totals.pdfClicks}</div></div>
      <div class="kpi"><div class="kpi-label">AI Chats</div><div class="kpi-val">${snap.totals.aiChats}</div></div>
      <div class="kpi"><div class="kpi-label">Outbound Links</div><div class="kpi-val">${snap.totals.outboundClicks}</div></div>
    </div>
    <div class="grid">
      <div class="card"><h2>Top Pages</h2><table>${renderRows(snap.pages, 'No page views recorded yet')}</table></div>
      <div class="card"><h2>Top Projects Opened</h2><table>${renderRows(snap.projects, 'No projects opened yet')}</table></div>
      <div class="card"><h2>PDF Reports Opened</h2><table>${renderRows(snap.pdfs, 'No PDFs opened yet')}</table></div>
      <div class="card"><h2>Top Referrers</h2><table>${renderRows(snap.referrers, 'No referrers recorded yet')}</table></div>
    </div>
    <p class="note">Note: Counters are held in memory on the Render instance (kept warm during daytime hours). For permanent multi-month history, connect a free GoatCounter site code via VITE_GOATCOUNTER_CODE.</p>
  </div>
</body>
</html>`;
}

function sleepWithSignal(ms, signal) {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) {
      const err = new Error('Aborted');
      err.name = 'AbortError';
      return reject(err);
    }
    const timer = setTimeout(() => {
      signal?.removeEventListener('abort', onAbort);
      resolve();
    }, ms);
    const onAbort = () => {
      clearTimeout(timer);
      const err = new Error('Aborted');
      err.name = 'AbortError';
      reject(err);
    };
    signal?.addEventListener('abort', onAbort, { once: true });
  });
}

async function fetchGeminiWithRetry(url, options, { signal, timeoutMs = GEMINI_TIMEOUT_MS, retryDelayMs = 1500 } = {}) {
  for (let attempt = 0; attempt < 2; attempt += 1) {
    const controller = new AbortController();
    const onExternalAbort = () => controller.abort();
    if (signal) {
      if (signal.aborted) controller.abort();
      else signal.addEventListener('abort', onExternalAbort, { once: true });
    }
    const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

    try {
      const res = await fetch(url, { ...options, signal: controller.signal });
      if ((res.status === 429 || res.status === 503) && attempt === 0) {
        await res.text().catch(() => '');
        await sleepWithSignal(retryDelayMs, signal);
        continue;
      }
      return res;
    } finally {
      clearTimeout(timeoutId);
      signal?.removeEventListener('abort', onExternalAbort);
    }
  }
  throw new Error('Upstream Gemini request failed after retry');
}

app.get('/', (req, res) => {
  res.json({ status: "Nitin's Portfolio AI Backend is live and running!" });
});

app.get('/healthz', (req, res) => {
  res.json({
    ok: true,
    model: GEMINI_MODEL,
    uptimeSec: Math.round(process.uptime()),
    caseStudies: PORTFOLIO_KNOWLEDGE.caseStudies.length
  });
});

app.post('/api/track', rateLimitTrack, (req, res) => {
  const ok = analytics.recordEvent(req.body || {});
  if (!ok) {
    return res.status(400).json({ error: 'Invalid analytics event.' });
  }
  return res.status(204).end();
});

app.get('/api/stats', (req, res) => {
  const snap = analytics.snapshot();
  if (req.query.format !== 'json' && req.accepts('html')) {
    return res.type('html').send(renderStatsHtml(snap));
  }
  return res.json(snap);
});

app.post('/api/chat', rateLimitChat, async (req, res) => {
  try {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      console.error('API Key missing on server environment.');
      return res.status(500).json({ error: 'AI service is temporarily unavailable.' });
    }

    const prepared = validateAndPrepareChatBody(req.body);
    if (prepared.error) {
      return res.status(prepared.status).json({ error: prepared.error });
    }
    analytics.recordChat();

    const apiResponse = await fetchGeminiWithRetry(
      `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-goog-api-key': apiKey
        },
        body: JSON.stringify(prepared.payload)
      }
    );

    const data = await apiResponse.json();
    if (!apiResponse.ok || data.error) {
      console.error('Gemini API Error:', data?.error?.message || apiResponse.statusText);
      return res.status(502).json({ error: 'Unable to generate a response right now. Please try again.' });
    }

    const reply =
      data.candidates?.[0]?.content?.parts?.[0]?.text ||
      data.candidates?.[0]?.output ||
      "Sorry, I couldn't generate a response right now.";

    return res.json({ reply });
  } catch (error) {
    const isTimeout = error?.name === 'AbortError';
    console.error('Server Error (/api/chat):', error?.message || error);
    return res.status(isTimeout ? 504 : 500).json({
      error: isTimeout
        ? 'The AI took too long to respond. Please try again.'
        : 'Something went wrong while generating a reply. Please try again.'
    });
  }
});

// Streaming Server-Sent Events (SSE) endpoint for low-latency word-by-word replies
app.post('/api/chat/stream', rateLimitChat, async (req, res) => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    console.error('API Key missing on server environment.');
    return res.status(500).json({ error: 'AI service is temporarily unavailable.' });
  }

  const prepared = validateAndPrepareChatBody(req.body);
  if (prepared.error) {
    return res.status(prepared.status).json({ error: prepared.error });
  }
  analytics.recordChat();

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), GEMINI_TIMEOUT_MS);
  res.on('close', () => {
    if (!res.writableEnded) {
      controller.abort();
    }
  });

  try {
    const upstream = await fetchGeminiWithRetry(
      `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:streamGenerateContent?alt=sse`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-goog-api-key': apiKey
        },
        body: JSON.stringify(prepared.payload)
      },
      { signal: controller.signal }
    );

    if (!upstream.ok || !upstream.body) {
      const errText = await upstream.text().catch(() => '');
      console.error('Gemini Stream Error:', upstream.status, errText.slice(0, 300));
      return res.status(502).json({ error: 'Unable to stream response right now.' });
    }

    res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
    res.setHeader('Cache-Control', 'no-cache, no-transform');
    res.setHeader('Connection', 'keep-alive');
    res.setHeader('X-Accel-Buffering', 'no');
    res.flushHeaders?.();

    const reader = upstream.body.getReader();
    const decoder = new TextDecoder();
    let buffer = '';

    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });

      const lines = buffer.split('\n');
      buffer = lines.pop() || '';

      for (const rawLine of lines) {
        const line = rawLine.trim();
        if (!line.startsWith('data:')) continue;
        const jsonStr = line.slice(5).trim();
        if (!jsonStr || jsonStr === '[DONE]') continue;

        try {
          const parsed = JSON.parse(jsonStr);
          const chunkText = parsed.candidates?.[0]?.content?.parts
            ?.map((p) => p.text || '')
            .join('');
          if (chunkText) {
            res.write(`data: ${JSON.stringify({ chunk: chunkText })}\n\n`);
          }
        } catch {
          // Skip malformed partial frame
        }
      }
    }

    res.write('data: {"done":true}\n\n');
    return res.end();
  } catch (error) {
    if (error?.name !== 'AbortError') {
      console.error('Server Stream Error:', error?.message || error);
    }
    if (!res.headersSent) {
      return res.status(error?.name === 'AbortError' ? 504 : 500).json({
        error: 'Unable to complete response. Please try again.'
      });
    }
    res.write(`data: ${JSON.stringify({ error: 'Stream interrupted.' })}\n\n`);
    return res.end();
  } finally {
    clearTimeout(timeoutId);
  }
});

// Structured JSON error handler (CORS rejections, oversized/malformed JSON)
app.use((err, req, res, _next) => {
  if (err?.message === 'Origin not allowed by CORS policy') {
    return res.status(403).json({ error: 'Origin not allowed.' });
  }
  if (err?.type === 'entity.too.large') {
    return res.status(413).json({ error: 'Request payload is too large.' });
  }
  if (err instanceof SyntaxError && err.status === 400) {
    return res.status(400).json({ error: 'Invalid JSON request body.' });
  }
  console.error('Unhandled Express Error:', err?.message || err);
  return res.status(500).json({ error: 'Internal server error.' });
});

const PORT = process.env.PORT || 3000;

if (require.main === module) {
  const server = app.listen(PORT, () => console.log(`Server running on port ${PORT}`));

  const gracefulShutdown = (signal) => {
    console.log(`Received ${signal}, closing HTTP server cleanly...`);
    rateLimitChat.stop();
    rateLimitTrack.stop();
    server.close(() => {
      process.exit(0);
    });
    setTimeout(() => process.exit(1), 10000).unref();
  };

  process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
  process.on('SIGINT', () => gracefulShutdown('SIGINT'));
}

module.exports = { app };
