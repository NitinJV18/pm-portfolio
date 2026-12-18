const fs = require('fs');
const path = require('path');
const assert = require('assert');
const data = require('./portfolioData.json');
const { PORTFOLIO_KNOWLEDGE, loadPersonalStoryMarkdown } = require('./portfolioKnowledge');
const {
  validateAndPrepareChatBody,
  createRateLimiter,
  createAnalyticsStore,
  buildSystemInstruction
} = require('./chatCore');

const rootDir = path.join(__dirname, '..');
const publicDir = path.join(rootDir, 'public');

function assertUniqueIds(list, label) {
  const seen = new Set();
  for (const item of list) {
    assert.ok(item.id, `Missing id in ${label}`);
    assert.ok(!seen.has(item.id), `Duplicate id "${item.id}" in ${label}`);
    seen.add(item.id);
  }
}

// 1. Validate core profile, data collections & unique IDs
assert.ok(data.PROFILE?.name === 'Nitin Jeremiah Vedanand', 'PROFILE.name must be full name');
assert.ok(data.PROFILE?.emailPrimary?.includes('@'), 'PROFILE.emailPrimary must be valid');
assert.ok(Array.isArray(data.CASE_STUDIES) && data.CASE_STUDIES.length >= 11, 'Expected at least 11 case studies');
assert.ok(Array.isArray(data.CERTIFICATIONS) && data.CERTIFICATIONS.length >= 4, 'Expected at least 4 certifications');
assert.ok(Array.isArray(data.JOURNEY_TIMELINE) && data.JOURNEY_TIMELINE.length >= 10, 'Expected full timeline milestones');

assertUniqueIds(data.CASE_STUDIES, 'CASE_STUDIES');
assertUniqueIds(data.EXPERIENCE, 'EXPERIENCE');
assertUniqueIds(data.CERTIFICATIONS, 'CERTIFICATIONS');
assertUniqueIds(data.JOURNEY_TIMELINE, 'JOURNEY_TIMELINE');

// 2. Verify all referenced public assets exist on disk
const resumePath = path.join(publicDir, data.PROFILE.resumePdfPath);
assert.ok(fs.existsSync(resumePath), `Missing resume asset: ${data.PROFILE.resumePdfPath}`);
const photoPath = path.join(publicDir, data.PROFILE.photoPath);
assert.ok(fs.existsSync(photoPath), `Missing profile photo asset: ${data.PROFILE.photoPath}`);
assert.ok(fs.existsSync(path.join(publicDir, 'og-preview.jpg')), 'Missing optimized og-preview.jpg');
assert.ok(fs.existsSync(path.join(publicDir, 'robots.txt')), 'Missing public/robots.txt');
assert.ok(fs.existsSync(path.join(publicDir, 'sitemap.xml')), 'Missing public/sitemap.xml');
assert.strictEqual(
  fs.readFileSync(path.join(publicDir, 'CNAME'), 'utf8').trim(),
  'nitinjv.me',
  'public/CNAME must match custom domain nitinjv.me'
);

const sitemapSource = fs.readFileSync(path.join(publicDir, 'sitemap.xml'), 'utf8');

const diagramSource = fs.readFileSync(
  path.join(rootDir, 'src', 'components', 'CaseStudyDiagram.jsx'),
  'utf8'
);

let artifactCount = 0;
for (const study of data.CASE_STUDIES) {
  assert.ok(study.id && study.title && study.summary && study.projectType, `Incomplete case study: ${study.id}`);
  assert.ok(Array.isArray(study.heroStats) && study.heroStats.length === 4, `${study.id} should have 4 heroStats`);
  assert.ok(
    diagramSource.includes(`'${study.id}'`),
    `Missing diagram definition in CaseStudyDiagram.jsx for study "${study.id}"`
  );
  assert.ok(
    sitemapSource.includes(`/projects/${study.id}</loc>`),
    `Missing sitemap entry for /projects/${study.id}`
  );
  if (study.liveUrl) {
    assert.ok(!/\/edit\/?$/i.test(study.liveUrl), `Public liveUrl should not end with /edit on ${study.id}`);
  }
  if (study.visual?.src) {
    assert.ok(fs.existsSync(path.join(publicDir, study.visual.src)), `Missing image: ${study.visual.src}`);
  }
  if (study.visual?.coverSrc) {
    assert.ok(fs.existsSync(path.join(publicDir, study.visual.coverSrc)), `Missing cover image: ${study.visual.coverSrc}`);
  }
  if (Array.isArray(study.artifacts)) {
    for (const artifact of study.artifacts) {
      assert.ok(artifact.title && artifact.src, `Incomplete artifact on ${study.id}`);
      const fullPath = path.join(publicDir, artifact.src);
      assert.ok(fs.existsSync(fullPath), `Missing artifact file: ${artifact.src}`);
      assert.ok(fs.statSync(fullPath).size > 0, `Empty artifact file: ${artifact.src}`);
      artifactCount += 1;
    }
  }
}
assert.ok(artifactCount >= 7, `Expected at least 7 PDF artifacts, found ${artifactCount}`);

// 3. Verify AI knowledge loader & personal story markdown
const storyMd = loadPersonalStoryMarkdown();
assert.ok(storyMd.length > 500, 'Personal story markdown appears empty');
assert.strictEqual(PORTFOLIO_KNOWLEDGE.caseStudies.length, data.CASE_STUDIES.length, 'AI knowledge study count mismatch');

const systemPrompt = buildSystemInstruction();
assert.ok(systemPrompt.includes('#projects/<id>'), 'System prompt should document internal case study links');
assert.ok(!systemPrompt.includes('  "caseStudies"'), 'System prompt should serialize PORTFOLIO_KNOWLEDGE compactly');

// 4. Backend input validation & history sanitization unit tests
assert.strictEqual(validateAndPrepareChatBody({ message: '   ' }).status, 400, 'Blank message must return 400');
assert.strictEqual(
  validateAndPrepareChatBody({ message: 'x'.repeat(6001) }).status,
  400,
  'Oversized message (>6000 chars) must return 400'
);

const longHistory = Array.from({ length: 12 }, (_, idx) => ({
  sender: idx % 2 === 0 ? 'user' : 'ai',
  text: `Turn ${idx}`
}));
const validReq = validateAndPrepareChatBody({ message: 'Tell me about Amdocs', history: longHistory });
assert.ok(validReq.payload, 'Valid request should return Gemini payload');
assert.strictEqual(
  validReq.payload.contents.length,
  9,
  'History should be capped to 8 recent turns plus 1 current user turn'
);

// 5. Rate limiter unit tests
const limiter = createRateLimiter({ windowMs: 60_000, maxRequests: 2 });
try {
  let nextCount = 0;
  let lastStatus = null;
  let retryAfter = null;
  const mockReq = { ip: '203.0.113.10' };
  const mockRes = {
    set(k, v) {
      if (k === 'Retry-After') retryAfter = v;
    },
    status(code) {
      lastStatus = code;
      return { json: () => ({ status: code }) };
    }
  };
  limiter(mockReq, mockRes, () => {
    nextCount += 1;
  });
  limiter(mockReq, mockRes, () => {
    nextCount += 1;
  });
  limiter(mockReq, mockRes, () => {
    nextCount += 1;
  });
  assert.strictEqual(nextCount, 2, 'Rate limiter should allow exactly maxRequests before blocking');
  assert.strictEqual(lastStatus, 429, 'Rate limiter should return 429 on excess requests');
  assert.ok(Number(retryAfter) > 0, 'Rate limiter should set positive Retry-After header');
} finally {
  limiter.stop();
}

// 6. Analytics store unit tests
const stats = createAnalyticsStore();
assert.strictEqual(stats.recordEvent({ type: 'invalid', target: 'x' }), false, 'Reject unknown event type');
assert.strictEqual(stats.recordEvent({ type: 'page', target: 'overview', referrer: 'linkedin.com' }), true);
assert.strictEqual(stats.recordEvent({ type: 'project', target: 'ncsu-camp' }), true);
assert.strictEqual(stats.recordEvent({ type: 'pdf', target: 'openai-smb' }), true);
stats.recordChat();
const snap = stats.snapshot();
assert.strictEqual(snap.totals.pageViews, 1);
assert.strictEqual(snap.totals.projectOpens, 1);
assert.strictEqual(snap.totals.pdfClicks, 1);
assert.strictEqual(snap.totals.aiChats, 1);
assert.strictEqual(snap.referrers[0]?.name, 'linkedin.com');

// 7. Guard standing copy rules (no em-dashes or "candidate")
const rawJsonText = fs.readFileSync(path.join(__dirname, 'portfolioData.json'), 'utf8');
assert.ok(!rawJsonText.includes('—'), 'Found disallowed em-dash in server/portfolioData.json');
assert.ok(!storyMd.includes('—'), 'Found disallowed em-dash in server/nitin_story.md');
assert.ok(!/\bcandidate\b/i.test(rawJsonText), 'Found disallowed "candidate" wording in server/portfolioData.json');
assert.ok(!/\bcandidate\b/i.test(storyMd), 'Found disallowed "candidate" wording in server/nitin_story.md');

console.log(
  `Smoke test passed: ${data.CASE_STUDIES.length} case studies (all with diagrams), ${artifactCount} PDF artifacts, ${data.CERTIFICATIONS.length} credentials, ${data.JOURNEY_TIMELINE.length} timeline items, and backend unit checks verified.`
);
