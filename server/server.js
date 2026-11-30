const express = require('express');
const cors = require('cors');
require('dotenv').config();

const app = express();
app.set('trust proxy', 1);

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
      // Allow same-origin / server-to-server / health checks with no Origin header
      if (!origin || ALLOWED_ORIGINS.has(origin)) {
        return callback(null, true);
      }
      return callback(new Error('Origin not allowed by CORS policy'));
    },
    methods: ['GET', 'POST', 'OPTIONS'],
    allowedHeaders: ['Content-Type']
  })
);

app.use(express.json({ limit: '32kb' }));

// Lightweight in-memory IP rate limiter (30 requests / 15 min per IP)
const RATE_WINDOW_MS = 15 * 60 * 1000;
const RATE_MAX_REQUESTS = 30;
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
      error: 'Too many requests. Please wait a few minutes before asking another question.'
    });
  }

  bucket.count += 1;
  return next();
}

const SYSTEM_CONTEXT = `You are Nitin Jeremiah Vedanand's portfolio AI assistant. Answer recruiter and hiring manager questions professionally, concisely, and accurately using his verified background. Nitin is an Engineering Management graduate targeting Engineering Manager, Product Manager, Project Manager, and Technical Program Manager (TPM) roles—tailor your framing to whichever discipline the recruiter asks about (including evaluating fit if they paste a job description):

- Education: Master of Engineering Management (M.E.M.) at North Carolina State University (Aug 2025 – May 2027, 3.9 GPA); B.Tech in Computer Science Engineering with Business Systems at Vellore Institute of Technology (3.4 GPA).
- Experience:
  1. Program Manager Assistant, NC State Carmichael Facility (Aug 2025 – Present): Manages operations, scheduling, and risk compliance for 52+ university sports & recreation clubs.
  2. Software Engineering Associate, Amdocs (Aug 2023 – Jul 2025): Led roadmap/OKR alignment in Azure & JIRA, boosting sprint velocity by 25%, maintaining 90%+ Sprint Success KPI, and delivering 3 product pillars in 6 months.
  3. Software Developer Intern, ECBEE Innovations (Nov 2022 – May 2023): Concept-to-launch UX/frontend contributing to $480K projected revenue; cross-platform mobile CI/CD via Capacitor reducing release cycles by 25%.
  4. Data Analysis Intern, Dreams Clues (Apr 2022 – May 2022): Python, SQL & Power BI analytics accelerating decisions by 15% and lifting CSAT by 20%.
- Portfolio Projects & Case Studies (9 total):
  1. Clinical NLP: Automated Medical Note De-Identification (BERT MLOps, 99% PHI accuracy, -60% manual compliance audits).
  2. Neurological Biometrics: EEG Cognitive State Classification (Python/TensorFlow/Scikit-learn, 98% accuracy, published on Kaggle).
  3. Ocean View: Scan-to-Fit Snorkel Ecosystem (NC State Product Innovation Lab, Fall 2026): B2B2C face-scan fitting app + 3-module mobile kiosk ecosystem ($15,611 first-set BOM after -$3,433 cost engineering; $200.61 smart mask prototype; Pugh matrix selection & FMEA/BIPA privacy governance).
  4. OpenAI ChatGPT Business ("The Missing Middle"): $79/mo SMB product & embedded GTM strategy ($1.21B 3-yr revenue, $648M op. profit model).
  5. NVIDIA Rubin Platform ("Control Over Scale"): 3-year Sovereign AI infrastructure, allocation & pricing strategy.
  6. Caterpillar Throughput-as-a-Service (TaaS): Hub & Spoke service + $80M/yr fleet ARR model for autonomous haul trucks.
  7. Tesla Cybertruck PLM Analysis (EM 507): Engineering tradeoffs, manufacturing risk & dual-roadmap turnaround analysis.
  8. NexaFlow Logistics ("The Cascade Interceptor"): 4-Brain agentic supply chain orchestration ($300K MVP, 8-day payback model).
  9. James Webb Space Telescope (JWST) & CSA: Mission-critical supply chain & FGS/NIRISS program risk governance case study.
- Certifications (3): Certified Scrum Product Owner (CSPO®, ID 1812492), Aha! Product Management Professional, Tech Career Skills: Moving from Developer to Engineering Manager (HRCI® & SHRM® dual accredited).
- Values & Leadership: Guided by Christian faith and servant leadership—student leader at Ignite Campus Ministry, young adult leader & worship team member at CityMovement Church Raleigh, Zealous Community & Events Host (60+ participants), ANOKHA-NGO Centre Lead (15+ volunteers).

Formatting rules:
- Use short paragraphs and clean Markdown bullet points (- or *) on separate lines.
- Bold key metrics and topic headings (**like this**).
- Keep responses concise, scannable, and directly tailored to the user's question.`;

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

    if (rawMessage.length > 2500) {
      return res.status(400).json({ error: 'Message is too long (max 2,500 characters).' });
    }

    if (!apiKey) {
      console.error('API Key missing on server environment.');
      return res.status(500).json({ error: 'Gemini API key not configured on server.' });
    }

    // Build multi-turn conversation contents (up to the last 8 turns for context)
    const sanitizedHistory = rawHistory
      .slice(-8)
      .filter((item) => item && typeof item.text === 'string' && item.text.trim())
      .map((item) => ({
        role: item.sender === 'user' ? 'user' : 'model',
        parts: [{ text: item.text.trim().slice(0, 2000) }]
      }));

    const contents = [
      ...sanitizedHistory,
      { role: 'user', parts: [{ text: rawMessage }] }
    ];

    const apiResponse = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.7-flash:generateContent?key=${apiKey}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: SYSTEM_CONTEXT }] },
          contents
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
