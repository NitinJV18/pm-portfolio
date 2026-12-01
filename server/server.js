const express = require('express');
const cors = require('cors');
require('dotenv').config();
const { PORTFOLIO_KNOWLEDGE } = require('./portfolioKnowledge');
const { createRateLimiter, validateAndPrepareChatBody } = require('./chatCore');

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

async function fetchWithTimeout(url, options, timeoutMs = GEMINI_TIMEOUT_MS) {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { ...options, signal: controller.signal });
  } finally {
    clearTimeout(timeoutId);
  }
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

    const apiResponse = await fetchWithTimeout(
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

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), GEMINI_TIMEOUT_MS);
  res.on('close', () => {
    if (!res.writableEnded) {
      controller.abort();
    }
  });

  try {
    const upstream = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:streamGenerateContent?alt=sse`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-goog-api-key': apiKey
        },
        body: JSON.stringify(prepared.payload),
        signal: controller.signal
      }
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
    server.close(() => {
      process.exit(0);
    });
    setTimeout(() => process.exit(1), 10000).unref();
  };

  process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
  process.on('SIGINT', () => gracefulShutdown('SIGINT'));
}

module.exports = { app };
