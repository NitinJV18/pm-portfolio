const fs = require('fs');
const path = require('path');
const assert = require('assert');
const data = require('./portfolioData.json');
const { PORTFOLIO_KNOWLEDGE, loadPersonalStoryMarkdown } = require('./portfolioKnowledge');

const publicDir = path.join(__dirname, '..', 'public');

// 1. Validate core profile and data collections
assert.ok(data.PROFILE?.name === 'Nitin Jeremiah Vedanand', 'PROFILE.name must be full name');
assert.ok(data.PROFILE?.emailPrimary?.includes('@'), 'PROFILE.emailPrimary must be valid');
assert.ok(Array.isArray(data.CASE_STUDIES) && data.CASE_STUDIES.length >= 10, 'Expected at least 10 case studies');
assert.ok(Array.isArray(data.CERTIFICATIONS) && data.CERTIFICATIONS.length >= 4, 'Expected at least 4 certifications');
assert.ok(Array.isArray(data.JOURNEY_TIMELINE) && data.JOURNEY_TIMELINE.length >= 10, 'Expected full timeline milestones');

// 2. Verify all referenced public assets exist on disk
const resumePath = path.join(publicDir, data.PROFILE.resumePdfPath);
assert.ok(fs.existsSync(resumePath), `Missing resume asset: ${data.PROFILE.resumePdfPath}`);

let artifactCount = 0;
for (const study of data.CASE_STUDIES) {
  assert.ok(study.id && study.title && study.summary, `Incomplete case study: ${study.id}`);
  assert.ok(Array.isArray(study.heroStats) && study.heroStats.length === 4, `${study.id} should have 4 heroStats`);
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
assert.ok(artifactCount >= 6, `Expected at least 6 PDF artifacts, found ${artifactCount}`);

// 3. Verify AI knowledge loader & personal story markdown
const storyMd = loadPersonalStoryMarkdown();
assert.ok(storyMd.length > 500, 'Personal story markdown appears empty');
assert.strictEqual(PORTFOLIO_KNOWLEDGE.caseStudies.length, data.CASE_STUDIES.length, 'AI knowledge study count mismatch');

// 4. Guard standing copy rules (no em-dashes or "candidate")
const rawJsonText = fs.readFileSync(path.join(__dirname, 'portfolioData.json'), 'utf8');
assert.ok(!rawJsonText.includes('—'), 'Found disallowed em-dash in server/portfolioData.json');
assert.ok(!storyMd.includes('—'), 'Found disallowed em-dash in server/nitin_story.md');
assert.ok(!/\bcandidate\b/i.test(rawJsonText), 'Found disallowed "candidate" wording in server/portfolioData.json');
assert.ok(!/\bcandidate\b/i.test(storyMd), 'Found disallowed "candidate" wording in server/nitin_story.md');

console.log(
  `Smoke test passed: ${data.CASE_STUDIES.length} case studies, ${artifactCount} PDF artifacts, ${data.CERTIFICATIONS.length} credentials, ${data.JOURNEY_TIMELINE.length} timeline items, all public assets verified.`
);
