// Single-source portfolio knowledge loader for the Portfolio AI server.
const fs = require('fs');
const path = require('path');
const rawData = require('./portfolioData.json');

function loadPersonalStoryMarkdown() {
  try {
    return fs.readFileSync(path.join(__dirname, 'nitin_story.md'), 'utf8').trim();
  } catch {
    return '';
  }
}

const PORTFOLIO_KNOWLEDGE = {
  profile: {
    name: rawData.PROFILE.name,
    location: rawData.PROFILE.location,
    email: rawData.PROFILE.emailPrimary,
    role: rawData.PROFILE.role,
    bio: rawData.PROFILE.bio,
    managementFocus: rawData.PROFILE.managementFocus || [],
    workingStyleAndInterests: rawData.PROFILE.workingStyleAndInterests || [],
    education: rawData.EDUCATION,
    leadership: rawData.LEADERSHIP
  },
  experience: rawData.EXPERIENCE.map((exp) => ({
    id: exp.id,
    role: exp.role,
    company: exp.company,
    location: exp.location,
    period: exp.period,
    type: exp.type,
    metrics: exp.metrics,
    highlights: exp.highlights
  })),
  skills: rawData.SKILL_GROUPS,
  certifications: rawData.CERTIFICATIONS.map((cert) => ({
    id: cert.id,
    name: cert.name,
    provider: cert.provider,
    issued: cert.issued,
    validUntil: cert.validUntil,
    status: cert.status,
    summary: cert.summary,
    skills: cert.skills,
    ...(cert.modules ? { modules: cert.modules } : {})
  })),
  caseStudies: rawData.CASE_STUDIES.map((study) => ({
    id: study.id,
    title: study.title,
    projectType: study.projectType,
    category: study.category,
    date: study.date,
    organization: study.organization,
    role: study.role,
    heroStats: study.heroStats,
    summary: study.summary,
    problem: study.problem,
    solutionPillars: study.solutionPillars,
    gtmHeadline: study.gtmStrategy?.headline,
    gtmMetrics: study.gtmStrategy?.metrics,
    financialNote: study.financials?.note,
    takeaways: study.takeaways,
    ...(study.liveUrl ? { liveUrl: study.liveUrl } : {}),
    ...(study.repoUrl ? { repoUrl: study.repoUrl } : {}),
    ...(study.artifacts
      ? {
          artifacts: study.artifacts.map(({ type, title, pages }) => ({
            type,
            title,
            pages
          }))
        }
      : {})
  }))
};

module.exports = {
  PORTFOLIO_KNOWLEDGE,
  loadPersonalStoryMarkdown
};
