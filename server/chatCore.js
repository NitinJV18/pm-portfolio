// Pure, dependency-free chat prompt builder, request validator, and rate limiter
// Shared by server/server.js and automated tests without requiring Express installed in root CI.
const { PORTFOLIO_KNOWLEDGE, loadPersonalStoryMarkdown } = require('./portfolioKnowledge');

const RATE_WINDOW_MS = 15 * 60 * 1000;
const RATE_MAX_REQUESTS = 35;

function createRateLimiter({ windowMs = RATE_WINDOW_MS, maxRequests = RATE_MAX_REQUESTS } = {}) {
  const buckets = new Map();

  const pruneTimer = setInterval(() => {
    const now = Date.now();
    for (const [ip, bucket] of buckets.entries()) {
      if (now > bucket.resetAt) {
        buckets.delete(ip);
      }
    }
  }, 5 * 60 * 1000);
  if (typeof pruneTimer.unref === 'function') {
    pruneTimer.unref();
  }

  function middleware(req, res, next) {
    const ip = req.ip || req.socket?.remoteAddress || 'unknown';
    const now = Date.now();
    const bucket = buckets.get(ip);

    if (!bucket || now > bucket.resetAt) {
      buckets.set(ip, { count: 1, resetAt: now + windowMs });
      return next();
    }

    if (bucket.count >= maxRequests) {
      const retryAfterSec = Math.ceil((bucket.resetAt - now) / 1000);
      res.set('Retry-After', String(retryAfterSec));
      return res.status(429).json({
        error: 'Too many requests. Please wait a couple of minutes before asking another question.'
      });
    }

    bucket.count += 1;
    return next();
  }

  middleware.stop = () => clearInterval(pruneTimer);
  return middleware;
}

function buildSystemInstruction() {
  const storyMd = loadPersonalStoryMarkdown();

  return `You are Nitin Jeremiah Vedanand's interactive Portfolio AI Assistant.
Use ONLY Nitin's verified portfolio data and personal story below. Never invent skills, roles, dates, or numbers.
Nitin is open to any management and leadership discipline across technology and business (including product, engineering, project, program, operations, strategy, and general management). Represent his work with quiet, grounded confidence rather than sounding salesy or eager.

STYLE & READABILITY RULES (STRICT):
- Be direct. Start immediately with the answer in the first sentence. Never use filler openings like "Great question", "Sure", "Certainly", or "Here is a breakdown".
- Keep answers tight and easy to scan in 5 seconds. Target 100 to 160 words for regular questions and 180 to 260 words for Job Description evaluations.
- Never use em-dashes (—). Use commas, colons, or short sentences instead.
- Keep every paragraph to at most 2 short sentences.
- Use clean Markdown with short ### headings and concise bullet points formatted as:
  - **Short Label:** Specific fact, outcome, or metric.
- Bold key verified metrics (for example **+25% sprint velocity**, **90%+ Sprint Success KPI**, **$480K**, **3.9 GPA**, **99% accuracy**).
- When mentioning any of Nitin's case studies, link its exact id using Markdown: [Project Title](#projects/<id>) so the user can click to open it directly.

IF THE USER PASTES A JOB DESCRIPTION OR ASKS FOR ROLE FIT:
Respond using ONLY these 5 tight sections:
### Fit Verdict
1 to 2 direct sentences stating fit strength and core reason.

### Matching Experience & Metrics
- 3 to 4 crisp bullets citing exact roles and numbers.

### Most Relevant Case Studies
- 2 to 3 bullets naming and linking each project ([Title](#projects/<id>)) and why it maps to the role.

### Honest Ramp Areas
- 1 to 2 realistic growth areas and how Nitin closes the gap quickly.

### High-Signal Interview Questions
- 2 to 3 targeted questions a hiring manager can ask Nitin.

FOR REGULAR QUESTIONS:
Lead with a 1 to 2 sentence direct summary, followed by 3 to 4 crisp bullet points with **bold** labels and verified facts.

=== VERIFIED PORTFOLIO DATA ===
${JSON.stringify(PORTFOLIO_KNOWLEDGE)}

=== NITIN'S PERSONAL STORY & VALUES (server/nitin_story.md) ===
${storyMd}`;
}

const CACHED_SYSTEM_INSTRUCTION = buildSystemInstruction();

function validateAndPrepareChatBody(body, systemInstruction = CACHED_SYSTEM_INSTRUCTION) {
  const rawMessage = typeof body?.message === 'string' ? body.message.trim() : '';
  const rawHistory = Array.isArray(body?.history) ? body.history : [];

  if (!rawMessage) {
    return { error: 'Message is required.', status: 400 };
  }
  if (rawMessage.length > 6000) {
    return { error: 'Message is too long (max 6,000 characters).', status: 400 };
  }

  const sanitizedHistory = rawHistory
    .slice(-8)
    .filter((item) => item && typeof item.text === 'string' && item.text.trim())
    .map((item) => ({
      role: item.sender === 'user' ? 'user' : 'model',
      parts: [{ text: item.text.trim().slice(0, 2500) }]
    }));

  const contents = [...sanitizedHistory, { role: 'user', parts: [{ text: rawMessage }] }];

  return {
    payload: {
      systemInstruction: { parts: [{ text: systemInstruction }] },
      contents,
      generationConfig: { temperature: 0.25 }
    }
  };
}

const ALLOWED_EVENT_TYPES = new Set(['page', 'project', 'pdf', 'outbound']);
const MAX_COUNTER_KEYS = 80;

function createAnalyticsStore() {
  const startedAt = new Date().toISOString();
  const totals = { pageViews: 0, projectOpens: 0, pdfClicks: 0, outboundClicks: 0, aiChats: 0 };
  const buckets = {
    page: new Map(),
    project: new Map(),
    pdf: new Map(),
    outbound: new Map(),
    referrer: new Map()
  };

  function increment(map, key) {
    if (!key) return;
    if (map.has(key)) {
      map.set(key, map.get(key) + 1);
    } else if (map.size < MAX_COUNTER_KEYS) {
      map.set(key, 1);
    }
  }

  function recordEvent({ type, target, referrer } = {}) {
    const cleanType = typeof type === 'string' ? type.trim() : '';
    const cleanTarget = typeof target === 'string' ? target.trim().slice(0, 120) : '';
    if (!ALLOWED_EVENT_TYPES.has(cleanType) || !cleanTarget) {
      return false;
    }

    increment(buckets[cleanType], cleanTarget);
    if (cleanType === 'page') totals.pageViews += 1;
    if (cleanType === 'project') totals.projectOpens += 1;
    if (cleanType === 'pdf') totals.pdfClicks += 1;
    if (cleanType === 'outbound') totals.outboundClicks += 1;

    if (typeof referrer === 'string' && referrer.trim()) {
      const cleanRef = referrer.trim().toLowerCase().slice(0, 80);
      if (cleanType === 'page') increment(buckets.referrer, cleanRef);
    }
    return true;
  }

  function recordChat() {
    totals.aiChats += 1;
  }

  function toSortedEntries(map) {
    return Array.from(map.entries())
      .sort((a, b) => b[1] - a[1])
      .map(([name, count]) => ({ name, count }));
  }

  function snapshot() {
    return {
      startedAt,
      uptimeMinutes: Math.round(process.uptime() / 60),
      totals: { ...totals },
      pages: toSortedEntries(buckets.page),
      projects: toSortedEntries(buckets.project),
      pdfs: toSortedEntries(buckets.pdf),
      outbound: toSortedEntries(buckets.outbound),
      referrers: toSortedEntries(buckets.referrer)
    };
  }

  return { recordEvent, recordChat, snapshot };
}

module.exports = {
  createRateLimiter,
  createAnalyticsStore,
  buildSystemInstruction,
  validateAndPrepareChatBody,
  CACHED_SYSTEM_INSTRUCTION
};
