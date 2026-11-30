const express = require('express');
const cors = require('cors');
require('dotenv').config();
const { PORTFOLIO_KNOWLEDGE, loadPersonalStoryMarkdown } = require('./portfolioKnowledge');

const app = express();
app.set('trust proxy', 1);

const GEMINI_MODEL = 'gemini-3.7-flash';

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

// Lightweight in-memory IP rate limiter (35 requests / 15 min per IP)
const RATE_WINDOW_MS = 15 * 60 * 1000;
const RATE_MAX_REQUESTS = 35;
const rateBuckets = new Map();

function rateLimitChat(req, res, next) {
  const ip = req.ip || req.socket?.remoteAddress || 'unknown';
  const now = Date.now();
  const bucket = rateBuckets.get(ip);

  if (!bucket || now > bucket.resetAt) {
    rateBuckets.set(ip, { count: 1, resetAt: now + RATE_WINDOW_MS });
    return next();
  }

  if (bucket.count >= RATE_MAX_REQUESTS) {
    const retryAfterSec = Math.ceil((bucket.resetAt - now) / 1000);
    res.set('Retry-After', String(retryAfterSec));
    return res.status(429).json({
      error: 'Too many requests. Please wait a couple of minutes before asking another question.'
    });
  }

  bucket.count += 1;
  return next();
}

function buildSystemInstruction() {
  const storyMd = loadPersonalStoryMarkdown();

  return `You are Nitin Jeremiah Vedanand's Portfolio AI Assistant and Role-Fit Evaluator.
Answer recruiter and hiring manager questions accurately, warmly, and concisely using ONLY Nitin's verified portfolio data and personal story below. Never fabricate skills, roles, or numbers.

If the user pastes a Job Description or asks how Nitin fits a specific role (Engineering Manager, Product Manager, Project Manager, Technical Program Manager, etc.), automatically respond as a structured **Role Fit Breakdown** in clean Markdown:
- **Overall Fit Verdict & Summary** (honest 2-sentence assessment)
- **Matching Verified Experience & Metrics** (bullet list with exact numbers)
- **Most Relevant Case Studies** (2-3 matching projects from his 9 case studies)
- **Honest Ramp Areas** (1-2 realistic growth areas and how he ramps quickly)
- **Great Interview Questions to Ask Nitin** (2-3 tailored questions)

For normal portfolio or personal-story questions, reply concisely in polished, executive, easy-to-understand English without em-dashes, using short paragraphs, clean bullet points on separate lines, and **bold** highlights for key metrics and takeaways.

=== VERIFIED PORTFOLIO DATA ===
${JSON.stringify(PORTFOLIO_KNOWLEDGE, null, 2)}

=== NITIN'S PERSONAL STORY & VALUES (server/nitin_story.md) ===
${storyMd}`;
}

app.get('/', (req, res) => {
  res.json({ status: "Nitin's Portfolio AI Backend is live and running!" });
});

app.post('/api/chat', rateLimitChat, async (req, res) => {
  try {
    const rawMessage = typeof req.body?.message === 'string' ? req.body.message.trim() : '';
    const rawHistory = Array.isArray(req.body?.history) ? req.body.history : [];
    const apiKey = process.env.GEMINI_API_KEY;

    if (!rawMessage) {
      return res.status(400).json({ error: 'Message is required.' });
    }
    if (rawMessage.length > 6000) {
      return res.status(400).json({ error: 'Message is too long (max 6,000 characters).' });
    }
    if (!apiKey) {
      console.error('API Key missing on server environment.');
      return res.status(500).json({ error: 'Gemini API key not configured on server.' });
    }

    const sanitizedHistory = rawHistory
      .slice(-8)
      .filter((item) => item && typeof item.text === 'string' && item.text.trim())
      .map((item) => ({
        role: item.sender === 'user' ? 'user' : 'model',
        parts: [{ text: item.text.trim().slice(0, 2500) }]
      }));

    const contents = [...sanitizedHistory, { role: 'user', parts: [{ text: rawMessage }] }];

    const apiResponse = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent?key=${apiKey}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: buildSystemInstruction() }] },
          contents,
          generationConfig: { temperature: 0.35 }
        })
      }
    );

    const data = await apiResponse.json();

    if (data.error) {
      console.error('Gemini API Error:', data.error.message);
      return res.status(500).json({ error: data.error.message });
    }

    const reply =
      data.candidates?.[0]?.content?.parts?.[0]?.text ||
      data.candidates?.[0]?.output ||
      "Sorry, I couldn't generate a response right now.";

    res.json({ reply });
  } catch (error) {
    console.error('Server Error:', error);
    res.status(500).json({ error: error.message });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
