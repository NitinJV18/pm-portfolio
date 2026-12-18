import rawData from '../../server/portfolioData.json';

const BASE = import.meta.env.BASE_URL;

const withBase = (relPath) => (relPath ? `${BASE}${relPath.replace(/^\/+/, '')}` : relPath);

export const PROFILE = {
  ...rawData.PROFILE,
  resumePdfPath: withBase(rawData.PROFILE.resumePdfPath),
  photoPath: withBase(rawData.PROFILE.photoPath)
};

export const ABOUT_NARRATIVE = rawData.ABOUT_NARRATIVE;
export const JOURNEY_TIMELINE = rawData.JOURNEY_TIMELINE;
export const EDUCATION = rawData.EDUCATION;
export const EXPERIENCE = rawData.EXPERIENCE;
export const LEADERSHIP = rawData.LEADERSHIP;
export const SKILL_GROUPS = rawData.SKILL_GROUPS;
export const CERTIFICATIONS = rawData.CERTIFICATIONS;

export const CASE_STUDIES = rawData.CASE_STUDIES.map((study) => ({
  ...study,
  ...(study.visual
    ? {
        visual: {
          ...study.visual,
          src: withBase(study.visual.src),
          ...(study.visual.coverSrc ? { coverSrc: withBase(study.visual.coverSrc) } : {})
        }
      }
    : {}),
  ...(study.artifacts
    ? {
        artifacts: study.artifacts.map((artifact) => ({
          ...artifact,
          src: withBase(artifact.src)
        }))
      }
    : {})
}));
