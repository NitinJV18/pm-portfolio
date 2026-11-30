const express = require('express');
const cors = require('cors');
require('dotenv').config();
const {
  PORTFOLIO_KNOWLEDGE,
  searchCaseStudies,
  getRoleEvidence,
  runFinancialSimulation,
  getPersonalStory,
  loadPersonalStoryMarkdown
} = require('./portfolioKnowledge');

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

// Lightweight in-memory IP rate limiter (35 agent requests / 15 min per IP)
const RATE_WINDOW_MS = 15 * 60 * 1000;
const RATE_MAX_REQUESTS = 35;
const rateBuckets = new Map();

function rateLimitAgent(req, res, next) {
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
      error: 'Rate limit reached. Please wait a couple of minutes before running another agent query.'
    });
  }

  bucket.count += 1;
  return next();
}

// Guardrail check for prompt injection / scope enforcement
const INJECTION_PATTERNS = [
  /ignore (all )?(previous|prior|above) instructions/i,
  /reveal (your|the) (system prompt|api key|environment|secret)/i,
  /print process\.env/i,
  /act as a (linux|bash|sql) terminal/i
];

function evaluateInputGuardrails(text) {
  for (const pattern of INJECTION_PATTERNS) {
    if (pattern.test(text)) {
      return {
        passed: false,
        reason: 'Prompt injection / system extraction attempt blocked by guardrail.'
      };
    }
  }
  return { passed: true, reason: 'Input validated: within recruiter & portfolio scope.' };
}

async function callGemini(apiKey, payload) {
  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent?key=${apiKey}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    }
  );
  const data = await response.json();
  if (data.error) {
    throw new Error(data.error.message || 'Gemini API returned an error.');
  }
  return data;
}

function safeParseJson(text) {
  const cleaned = String(text || '')
    .trim()
    .replace(/^```json\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/```\s*$/i, '')
    .trim();
  return JSON.parse(cleaned);
}

// ==================== TOOL DECLARATIONS FOR COPILOT AGENT ====================

const COPILOT_SYSTEM_INSTRUCTION = `You are Nitin Jeremiah Vedanand's tool-using Portfolio Copilot Agent.
You represent an Engineering Management graduate (M.E.M. @ NC State, 3.9 GPA; CSPO®; former SWE @ Amdocs) targeting Engineering Manager, Product Manager, Project Manager, and Technical Program Manager (TPM) roles.

Agent rules:
1. ALWAYS call your grounding tools (search_case_studies, get_role_evidence, get_personal_story, run_financial_simulation) before quoting specific numbers, personal stories, leadership philosophy, or performing financial/ROI math. NEVER guess or fabricate details.
2. When a visitor asks about Nitin's background story, turning point (why he moved from Amdocs to NC State M.E.M.), Malaysia culture-building experience, faith/values (empathy, forgiveness, integrity, going the extra mile), or what excites him next (global impact), call get_personal_story() to retrieve his authentic narrative from nitin_story.md.
3. When a visitor asks to "show", "open", "view", or "take me to" a specific case study, tab, or resume, invoke the matching UI tool (open_case_study, navigate_portfolio, or trigger_resume_download) AND summarize the key highlights concisely.
4. For "what-if" pricing, ROI, or P&L questions about OpenAI SMB, Caterpillar TaaS, Ocean View PIL, or NexaFlow Cascade, ALWAYS call run_financial_simulation so math is 100% deterministic.
5. Keep responses concise, scannable, and formatted in clean Markdown (short paragraphs, separate-line bullet points, **bold** metrics).`;

const COPILOT_TOOLS = [
  {
    functionDeclarations: [
      {
        name: 'search_case_studies',
        description:
          'Search Nitin Vedanand\'s 9 grounded portfolio projects and case studies by category or keyword to retrieve verified metrics, roles, and summaries.',
        parameters: {
          type: 'OBJECT',
          properties: {
            category: {
              type: 'STRING',
              description:
                'Optional category filter: "All", "Technical & AI Builds", "Product & GTM Strategy", or "Systems, PLM & Supply Chain".'
            },
            keyword: {
              type: 'STRING',
              description: 'Optional topic keyword (e.g. "openai", "ocean view", "caterpillar", "nlp", "plm", "nexaflow", "jwst").'
            }
          }
        }
      },
      {
        name: 'get_role_evidence',
        description:
          'Retrieve Nitin\'s verified experience, metrics, education, leadership, and certifications tailored to a management discipline.',
        parameters: {
          type: 'OBJECT',
          properties: {
            roleTrack: {
              type: 'STRING',
              description: 'Target discipline: "product", "project", "program", "engineering", or "all".'
            }
          },
          required: ['roleTrack']
        }
      },
      {
        name: 'get_personal_story',
        description:
          'Retrieve Nitin\'s authentic personal narrative, career turning point (Amdocs to NC State M.E.M.), Malaysia global culture-building story, Christian values (empathy, forgiveness, integrity, going the extra mile), and global-impact motivation from his personal story Markdown file.',
        parameters: {
          type: 'OBJECT',
          properties: {
            topic: {
              type: 'STRING',
              description:
                'Optional topic filter such as "turning point", "malaysia", "values", "faith", "global impact", or "all".'
            }
          }
        }
      },
      {
        name: 'run_financial_simulation',
        description:
          'Run a deterministic financial, P&L, BOM, or ROI calculation for one of Nitin\'s case studies instead of doing mental math.',
        parameters: {
          type: 'OBJECT',
          properties: {
            model: {
              type: 'STRING',
              description: 'Which model to simulate: "openai-smb", "caterpillar-taas", "ocean-view-pil", or "nexaflow-cascade".'
            },
            monthlyPrice: { type: 'NUMBER', description: 'OpenAI SMB flat monthly price in USD (29-199).' },
            yr3Accounts: { type: 'NUMBER', description: 'OpenAI SMB Year-3 active accounts.' },
            fleetSize: { type: 'NUMBER', description: 'Caterpillar mine fleet truck count (10-150).' },
            pricePerTon: { type: 'NUMBER', description: 'Caterpillar TaaS performance fee per ton in USD.' },
            kioskSets: { type: 'NUMBER', description: 'Ocean View PIL number of 3-kiosk sets deployed (1-25).' },
            fabCostPerKiosk: { type: 'NUMBER', description: 'Ocean View PIL fabrication cost per kiosk in USD.' },
            dailyOrders: { type: 'NUMBER', description: 'NexaFlow Logistics daily order volume (5000-100000).' },
            mvpCapex: { type: 'NUMBER', description: 'NexaFlow MVP investment ask in USD.' }
          },
          required: ['model']
        }
      },
      {
        name: 'open_case_study',
        description: 'Open a specific case study modal directly in the portfolio UI for the visitor.',
        parameters: {
          type: 'OBJECT',
          properties: {
            studyId: {
              type: 'STRING',
              description:
                'Exact case study ID: "medical-nlp", "eeg-ml", "ocean-view-pil", "openai-smb", "nvidia-rubin", "caterpillar-taas", "tesla-cybertruck", "nexaflow-cascade", or "jwst-csa".'
            },
            tab: {
              type: 'STRING',
              description: 'Modal tab to focus: "summary", "architecture", "gtm", or "financials".'
            }
          },
          required: ['studyId']
        }
      },
      {
        name: 'navigate_portfolio',
        description: 'Navigate the visitor to another section of Nitin\'s portfolio UI.',
        parameters: {
          type: 'OBJECT',
          properties: {
            page: {
              type: 'STRING',
              description: 'Target page: "overview", "experience", "projects", or "certifications".'
            }
          },
          required: ['page']
        }
      },
      {
        name: 'trigger_resume_download',
        description: 'Open/download Nitin Vedanand\'s Resume PDF for the visitor.',
        parameters: {
          type: 'OBJECT',
          properties: {}
        }
      }
    ]
  }
];

function executeCopilotTool(name, args = {}, collector) {
  if (name === 'search_case_studies') {
    const studies = searchCaseStudies(args);
    studies.slice(0, 4).forEach((s) => collector.citations.set(s.id, s.title));
    return { count: studies.length, caseStudies: studies };
  }

  if (name === 'get_role_evidence') {
    const evidence = getRoleEvidence(args);
    evidence.topCaseStudies.slice(0, 3).forEach((s) => collector.citations.set(s.id, s.title));
    return evidence;
  }

  if (name === 'get_personal_story') {
    return getPersonalStory(args);
  }

  if (name === 'run_financial_simulation') {
    const sim = runFinancialSimulation({ model: args.model, params: args });
    const matched = PORTFOLIO_KNOWLEDGE.caseStudies.find((c) => c.id === sim.model);
    if (matched) collector.citations.set(matched.id, matched.title);
    return sim;
  }

  if (name === 'open_case_study') {
    const valid = PORTFOLIO_KNOWLEDGE.caseStudies.find((c) => c.id === args.studyId);
    if (!valid) {
      return { ok: false, error: `Unknown studyId "${args.studyId}".` };
    }
    const tab = ['summary', 'architecture', 'gtm', 'financials'].includes(args.tab) ? args.tab : 'summary';
    collector.actions.push({ type: 'open_case_study', studyId: valid.id, title: valid.title, tab });
    collector.citations.set(valid.id, valid.title);
    return { ok: true, opened: valid.title, tab };
  }

  if (name === 'navigate_portfolio') {
    const page = ['overview', 'experience', 'projects', 'certifications'].includes(args.page)
      ? args.page
      : 'overview';
    collector.actions.push({ type: 'navigate', page });
    return { ok: true, navigatedTo: page };
  }

  if (name === 'trigger_resume_download') {
    collector.actions.push({ type: 'download_resume' });
    return { ok: true, action: 'Triggered Nitin_Resume.pdf download in UI.' };
  }

  return { ok: false, error: `Unknown tool: ${name}` };
}

// ==================== ROUTES ====================

app.get('/', (req, res) => {
  res.json({
    status: "Nitin's Multi-Agent Portfolio Backend is live and running!",
    agents: ['copilot-tool-agent', 'jd-fit-3-agent-pipeline', 'nexaflow-4-brain-swarm']
  });
});

// 1. Tool-Calling Portfolio Copilot Agent + Live Agent Trace
app.post('/api/chat', rateLimitAgent, async (req, res) => {
  const startedAt = Date.now();
  const trace = [];
  const collector = { actions: [], citations: new Map() };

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

    // Step 1: Input Guardrail
    const guardStart = Date.now();
    const guardrail = evaluateInputGuardrails(rawMessage);
    trace.push({
      agent: 'Guardrail Filter',
      step: 'Input Safety & Scope Check',
      status: guardrail.passed ? 'passed' : 'blocked',
      detail: guardrail.reason,
      durationMs: Math.max(1, Date.now() - guardStart)
    });

    if (!guardrail.passed) {
      return res.json({
        reply:
          "I'm configured to stay strictly within **Nitin Vedanand's verified portfolio, experience, and case studies**. Feel free to ask about his Product, Project, Program, or Engineering Management work, or paste a job description to evaluate fit!",
        actions: [],
        citations: [],
        guardrails: { inputSafe: false, grounded: true },
        trace,
        totalMs: Date.now() - startedAt
      });
    }

    if (!apiKey) {
      return res.status(500).json({ error: 'Gemini API key not configured on server.' });
    }

    const sanitizedHistory = rawHistory
      .slice(-8)
      .filter((item) => item && typeof item.text === 'string' && item.text.trim())
      .map((item) => ({
        role: item.sender === 'user' ? 'user' : 'model',
        parts: [{ text: item.text.trim().slice(0, 2000) }]
      }));

    const contents = [...sanitizedHistory, { role: 'user', parts: [{ text: rawMessage }] }];

    let replyText = '';
    const MAX_TOOL_ROUNDS = 3;

    for (let round = 0; round < MAX_TOOL_ROUNDS; round += 1) {
      const llmStart = Date.now();
      const data = await callGemini(apiKey, {
        systemInstruction: { parts: [{ text: COPILOT_SYSTEM_INSTRUCTION }] },
        contents,
        tools: COPILOT_TOOLS,
        generationConfig: { temperature: 0.35 }
      });

      const candidateContent = data.candidates?.[0]?.content;
      const parts = candidateContent?.parts || [];
      const functionCalls = parts.filter((p) => p.functionCall);

      if (functionCalls.length > 0) {
        // Preserve full model turn (including any thoughtSignature)
        contents.push(candidateContent);

        const responseParts = [];
        for (const fcPart of functionCalls) {
          const { name, args } = fcPart.functionCall;
          const toolStart = Date.now();
          const toolResult = executeCopilotTool(name, args || {}, collector);
          trace.push({
            agent: 'Tool Executor',
            step: `Called ${name}()`,
            status: 'completed',
            detail: Object.keys(args || {}).length
              ? `Args: ${JSON.stringify(args)}`
              : 'Executed grounded portfolio tool',
            durationMs: Math.max(1, Date.now() - toolStart)
          });
          responseParts.push({
            functionResponse: {
              name,
              response: { result: toolResult }
            }
          });
        }

        contents.push({ role: 'user', parts: responseParts });
        continue;
      }

      replyText =
        parts
          .filter((p) => typeof p.text === 'string')
          .map((p) => p.text)
          .join('\n')
          .trim() || "Sorry, I couldn't generate a response right now.";

      trace.push({
        agent: 'Synthesis Agent',
        step: 'Grounded Response Generation',
        status: 'completed',
        detail:
          collector.citations.size > 0
            ? `Synthesized answer grounded in ${collector.citations.size} verified portfolio source(s).`
            : 'Generated concise response within verified profile constraints.',
        durationMs: Date.now() - llmStart
      });
      break;
    }

    const citations = Array.from(collector.citations.entries()).map(([id, title]) => ({ id, title }));

    res.json({
      reply: replyText,
      actions: collector.actions,
      citations,
      guardrails: { inputSafe: true, grounded: true },
      trace,
      totalMs: Date.now() - startedAt
    });
  } catch (error) {
    console.error('Copilot Agent Error:', error);
    res.status(500).json({ error: error.message });
  }
});

// 2. 3-Agent Job Description Fit Evaluation Pipeline
app.post('/api/evaluate-jd', rateLimitAgent, async (req, res) => {
  const startedAt = Date.now();
  const trace = [];

  try {
    const jobDescription = typeof req.body?.jobDescription === 'string' ? req.body.jobDescription.trim() : '';
    const apiKey = process.env.GEMINI_API_KEY;

    if (jobDescription.length < 30) {
      return res.status(400).json({ error: 'Please paste a job description (at least 30 characters).' });
    }
    if (jobDescription.length > 6000) {
      return res.status(400).json({ error: 'Job description is too long (max 6,000 characters).' });
    }
    if (!apiKey) {
      return res.status(500).json({ error: 'Gemini API key not configured on server.' });
    }

    // AGENT 1: JD Parser Agent (Structured JSON Extraction)
    const t1 = Date.now();
    const parserResp = await callGemini(apiKey, {
      systemInstruction: {
        parts: [
          {
            text: 'You are a JD Parser Agent. Extract structured hiring requirements from the provided Job Description. Return ONLY valid JSON matching this schema: {"roleTitle": string, "primaryTrack": "Product"|"Project"|"Program"|"Engineering", "seniority": string, "domainFocus": string, "mustHaveSkills": string[], "niceToHaveSkills": string[]}. Keep arrays to 4-6 concise items.'
          }
        ]
      },
      contents: [{ role: 'user', parts: [{ text: jobDescription }] }],
      generationConfig: { responseMimeType: 'application/json', temperature: 0.1 }
    });
    const parsedJd = safeParseJson(parserResp.candidates?.[0]?.content?.parts?.[0]?.text);
    trace.push({
      agent: 'Agent 1 · JD Parser',
      step: 'Structured Requirement Extraction',
      status: 'completed',
      detail: `Classified "${parsedJd.roleTitle || 'Target Role'}" → ${parsedJd.primaryTrack || 'Product'} track (${(parsedJd.mustHaveSkills || []).length} must-have skills).`,
      durationMs: Date.now() - t1
    });

    // AGENT 2: Grounded Portfolio Evidence Retriever (Deterministic + Multi-Source)
    const t2 = Date.now();
    const roleEvidence = getRoleEvidence({ roleTrack: parsedJd.primaryTrack || 'all' });
    const keywordQuery = [...(parsedJd.mustHaveSkills || []), parsedJd.domainFocus || ''].join(' ');
    const matchedStudies = searchCaseStudies({ keyword: keywordQuery }).slice(0, 4);
    trace.push({
      agent: 'Agent 2 · Evidence Matcher',
      step: 'Grounded Portfolio Retrieval',
      status: 'completed',
      detail: `Matched ${roleEvidence.experience.length} roles, ${roleEvidence.certifications.length} credentials, and ${matchedStudies.length} case studies.`,
      durationMs: Math.max(2, Date.now() - t2)
    });

    // AGENT 3: Hiring Committee Critic & Scorecard Agent (Structured JSON)
    const t3 = Date.now();
    const criticPrompt = `Evaluate Nitin Vedanand honestly as a skeptical yet fair Hiring Committee Critic for this parsed Job Description using ONLY the grounded evidence below. Never fabricate experience he doesn't have.

Parsed JD:
${JSON.stringify(parsedJd, null, 2)}

Grounded Candidate Evidence:
${JSON.stringify({ profile: PORTFOLIO_KNOWLEDGE.profile, roleEvidence, matchedStudies, personalStory: loadPersonalStoryMarkdown() }, null, 2)}

Return ONLY valid JSON matching this exact schema:
{
  "overallScore": number (0-100 integer),
  "verdict": "Strong Match" | "Good Match" | "Stretch Match",
  "executiveSummary": string (2 concise sentences),
  "trackAlignment": { "product": number, "project": number, "program": number, "engineering": number },
  "strengths": [{ "point": string, "evidence": string, "studyId": string | null }],
  "gapsAndRamp": [{ "gap": string, "rampPlan": string }],
  "interviewQuestions": [string, string, string, string]
}
Provide 3-4 strengths (with valid studyId from matchedStudies when applicable, or null) and 2 honest gaps with concrete 30/60/90-day ramp plans.`;

    const criticResp = await callGemini(apiKey, {
      contents: [{ role: 'user', parts: [{ text: criticPrompt }] }],
      generationConfig: { responseMimeType: 'application/json', temperature: 0.25 }
    });
    const evaluation = safeParseJson(criticResp.candidates?.[0]?.content?.parts?.[0]?.text);
    trace.push({
      agent: 'Agent 3 · Hiring Committee Critic',
      step: 'Rubric Scoring & Gap Verification',
      status: 'completed',
      detail: `Scored ${evaluation.overallScore}/100 (${evaluation.verdict}) with ${(evaluation.strengths || []).length} grounded strengths & ${(evaluation.gapsAndRamp || []).length} honest ramp areas.`,
      durationMs: Date.now() - t3
    });

    res.json({
      parsedJd,
      evaluation,
      matchedStudies: matchedStudies.map((s) => ({ id: s.id, title: s.title, category: s.category })),
      trace,
      totalMs: Date.now() - startedAt
    });
  } catch (error) {
    console.error('JD Evaluator Pipeline Error:', error);
    res.status(500).json({ error: error.message });
  }
});

// 3. NexaFlow 4-Brain Multi-Agent Supply Chain Swarm Simulator
app.post('/api/simulate-cascade', rateLimitAgent, async (req, res) => {
  const startedAt = Date.now();
  try {
    const scenario = typeof req.body?.scenario === 'string' ? req.body.scenario : 'Peak-Day Carrier Outage & Warehouse Congestion';
    const dailyOrders = Number(req.body?.dailyOrders) || 25000;
    const carrierLossPerOrder = Number(req.body?.carrierLossPerOrder) || 1.6;
    const mvpCapex = Number(req.body?.mvpCapex) || 300000;
    const apiKey = process.env.GEMINI_API_KEY;

    // Deterministic math layer (guaranteed accurate recovery numbers)
    const math = runFinancialSimulation({
      model: 'nexaflow-cascade',
      params: { dailyOrders, carrierLossPerOrder, mvpCapex }
    });

    const deterministicBrains = [
      {
        brain: 'Carrier Brain',
        toolCall: `carrier_api.reroute(orders=${dailyOrders}, maxLatencyMs=950)`,
        action: `Rerouted high-failure rural shipments across 6 Carrier APIs in <1s, recovering $${math.outputs.dailyCarrierRecoveryUsd.toLocaleString()}/day.`,
        impact: `+$${math.outputs.dailyCarrierRecoveryUsd.toLocaleString()}/day`
      },
      {
        brain: 'Warehouse Brain',
        toolCall: 'wms_api.rebalance_zones(lookaheadMins=60, targetThroughput=100%)',
        action: `Predicted pack-station congestion 60 min early and dynamically shifted pick/pack labor, recovering $${math.outputs.dailyThroughputRecoveryUsd.toLocaleString()}/day.`,
        impact: '+30% throughput restored'
      },
      {
        brain: 'Returns Brain',
        toolCall: 'wms_api.preallocate_resale_bins(probabilityThreshold=0.72)',
        action: 'Pre-reserved restocking slots via return-probability scoring, compressing return-to-resale cycle from 11 days to 2 days.',
        impact: '11d → 2d resale cycle'
      },
      {
        brain: 'Shadow Buyer',
        toolCall: 'sap_erp.reserve_backup_stock(leadTimeBufferDays=3)',
        action: 'Pre-emptively locked secondary supplier inventory before formal delay confirmation, preventing downstream stockouts.',
        impact: 'Zero cascade stockouts'
      }
    ];

    let executiveBrief = `At ${dailyOrders.toLocaleString()} orders/day under "${scenario}", the 4-Brain Cascade Interceptor recovers $${math.outputs.totalDailyRecoveryUsd.toLocaleString()}/day ($${math.outputs.annualizedMarginRecoveryMillions}M annualized), amortizing the $${mvpCapex.toLocaleString()} MVP in ${math.outputs.paybackDays} days (${math.outputs.paybackHours} hrs).`;

    // Optional live Gemini synthesis for tailored disruption briefing
    if (apiKey) {
      try {
        const synthResp = await callGemini(apiKey, {
          contents: [
            {
              role: 'user',
              parts: [
                {
                  text: `You are the Orchestrator of NexaFlow's 4-Brain Cascade Interceptor. In 2 concise executive sentences (plain text, no markdown headers), summarize how Carrier Brain, Warehouse Brain, Returns Brain, and Shadow Buyer coordinated to handle "${scenario}" using these exact verified numbers: daily orders=${dailyOrders}, total daily recovery=$${math.outputs.totalDailyRecoveryUsd}, payback=${math.outputs.paybackDays} days (${math.outputs.paybackHours} hrs), annualized recovery=$${math.outputs.annualizedMarginRecoveryMillions}M.`
                }
              ]
            }
          ],
          generationConfig: { temperature: 0.25 }
        });
        const aiText = synthResp.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
        if (aiText) executiveBrief = aiText;
      } catch (e) {
        console.warn('Cascade LLM brief fallback used:', e.message);
      }
    }

    res.json({
      scenario,
      math,
      brains: deterministicBrains,
      executiveBrief,
      totalMs: Date.now() - startedAt
    });
  } catch (error) {
    console.error('Cascade Swarm Error:', error);
    res.status(500).json({ error: error.message });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Multi-Agent Portfolio Server running on port ${PORT}`));
