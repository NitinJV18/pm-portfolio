import React from 'react';
import {
  ChevronRight,
  Sparkles,
  FileText,
  ArrowUpRight,
  MapPin,
  Mail,
  Phone,
  Heart,
  GraduationCap,
  Briefcase,
  Award,
  Copy,
  Check
} from 'lucide-react';
import {
  PROFILE,
  ABOUT_NARRATIVE,
  JOURNEY_TIMELINE,
  CASE_STUDIES,
  CERTIFICATIONS
} from '../data/portfolioData';
import JourneyTimeline from './JourneyTimeline';
import LinkedInLogo from './LinkedInLogo';
import { useCopyFeedback } from '../hooks/useCopyFeedback';
import { trackEvent } from '../utils/analytics';

const FEATURED_IDS = ['fitseal-pil', 'ncsu-camp', 'student-ai-math-ml'];

const DISCIPLINE_ITEMS = [
  'Product Management',
  'Applied AI Systems',
  'PLM & Supply Chain',
  'Agile Delivery · CSPO®',
  'NC State MEM (3.9 GPA)',
  'Amdocs Enterprise SWE',
  'GTM & Financial Modeling',
  'Human-Centered Leadership'
];

export default function OverviewPage({
  navigateTo,
  onOpenCaseStudy,
  onHoverCaseStudy,
  onPrefetchProjects,
  serverStatus,
  onAskAboutStory
}) {
  const { copiedKey, copy } = useCopyFeedback();
  const copiedEmail = copiedKey === 'email';

  const featuredStudies = FEATURED_IDS.map((id) =>
    CASE_STUDIES.find((c) => c.id === id)
  ).filter(Boolean);
  const [leadStudy, ...pairStudies] = featuredStudies;
  const archiveStudies = CASE_STUDIES.filter((c) => !FEATURED_IDS.includes(c.id));

  const handleCopyEmail = () => copy(PROFILE.emailPrimary, 'email');

  return (
    <div key="overview" className="editorial-flow page-transition">
      {/* 1. Architectural Editorial Hero (No Outer Box, No Random Floating Chips) */}
      <section className="editorial-hero" aria-label="Introduction">
        <div className="editorial-hero-aurora" aria-hidden="true" />

        <div className="editorial-hero-grid">
          <div className="editorial-hero-copy">
            <div className="hero-entrance" style={{ '--enter-delay': '0ms' }}>
              <span className="hero-status-pill font-mono">
                <span className="hero-status-dot" aria-hidden="true" />
                NC State MEM &apos;27 · 3.9 GPA · CSPO® · Raleigh, NC
              </span>
            </div>

            <h1 className="editorial-hero-title">
              <span className="hero-mask-line" style={{ '--enter-delay': '70ms' }}>
                <span>Hi, I&apos;m {PROFILE.name}.</span>
              </span>
              <span className="hero-mask-line hero-mask-accent" style={{ '--enter-delay': '150ms' }}>
                <span>{PROFILE.tagline}</span>
              </span>
            </h1>

            <p
              className="editorial-hero-bio hero-entrance"
              style={{ '--enter-delay': '230ms' }}
            >
              {PROFILE.bio}
            </p>

            <div
              className="btn-row hero-actions hero-entrance"
              style={{ '--enter-delay': '300ms' }}
            >
              <button
                type="button"
                onClick={() => navigateTo('projects')}
                onMouseEnter={onPrefetchProjects}
                className="btn btn-primary btn-magnetic"
              >
                Explore Projects ({CASE_STUDIES.length})
                <ChevronRight size={16} className="icon-shift arrow-nudge" />
              </button>
              <button
                type="button"
                onClick={() => navigateTo('ai-assistant')}
                className="btn btn-ai"
              >
                <Sparkles size={16} />
                Ask My Portfolio AI
                <span
                  className={`ai-live-dot ${serverStatus === 'waking' ? 'ai-live-dot-waking' : ''}`}
                  aria-hidden="true"
                />
              </button>
              <a
                href={PROFILE.resumePdfPath}
                target="_blank"
                rel="noreferrer"
                onClick={() => trackEvent('pdf', 'resume')}
                className="btn btn-outline"
              >
                <FileText size={16} />
                Resume PDF
                <ArrowUpRight size={14} className="arrow-nudge" />
              </a>
              <a
                href={PROFILE.linkedin}
                target="_blank"
                rel="noreferrer"
                onClick={() => trackEvent('outbound', 'linkedin')}
                className="btn btn-outline"
              >
                <LinkedInLogo size={16} />
                LinkedIn
                <ArrowUpRight size={14} className="arrow-nudge" />
              </a>
            </div>

            <div
              className="editorial-contact-strip hero-entrance"
              style={{ '--enter-delay': '360ms' }}
            >
              <span className="meta-link">
                <MapPin size={14} /> {PROFILE.location}
              </span>
              <span className="meta-email-group">
                <a href={`mailto:${PROFILE.emailPrimary}`} className="meta-link link-sweep">
                  <Mail size={14} /> {PROFILE.emailPrimary}
                </a>
                <button
                  type="button"
                  onClick={handleCopyEmail}
                  className="meta-copy-btn"
                  title="Copy email address"
                  aria-label="Copy email address"
                >
                  {copiedEmail ? (
                    <>
                      <Check size={12} />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy size={12} />
                      <span>Copy</span>
                    </>
                  )}
                </button>
              </span>
              <a href={`tel:${PROFILE.phone}`} className="meta-link link-sweep">
                <Phone size={14} /> {PROFILE.phone}
              </a>
            </div>
          </div>

          {/* Right Column: Tactile 3D-Tilting Portrait & Live Telemetry Dossier */}
          <aside
            className="hero-dossier spotlight-card hero-entrance"
            data-tilt="3.5"
            style={{ '--enter-delay': '180ms' }}
            aria-label="Personal overview"
          >
            <div className="dossier-glare" aria-hidden="true" />
            {PROFILE.photoPath && (
              <div className="dossier-head">
                <img
                  src={PROFILE.photoPath}
                  alt={PROFILE.name}
                  width={80}
                  height={80}
                  decoding="async"
                  fetchPriority="high"
                  className="dossier-avatar"
                />
                <div className="dossier-identity">
                  <div className="dossier-name">{PROFILE.shortName}</div>
                  <div className="dossier-role">MEM Student @ NC State · CSPO®</div>
                  <span className="dossier-loc font-mono">Raleigh, NC</span>
                </div>
              </div>
            )}

            <dl className="dossier-ledger">
              <div className="dossier-row">
                <dt>Currently</dt>
                <dd>MEM Student at NC State (3.9 GPA) &amp; Program Manager Assistant</dd>
              </div>
              <div className="dossier-row">
                <dt>Background</dt>
                <dd>2 years in enterprise software engineering &amp; Agile delivery at Amdocs</dd>
              </div>
              <div className="dossier-row">
                <dt>Values</dt>
                <dd>Faith values: empathy, forgiveness, integrity &amp; going the extra mile</dd>
              </div>
              <div className="dossier-row">
                <dt>Community</dt>
                <dd>
                  <Heart
                    size={13}
                    className="text-accent"
                    style={{ display: 'inline', verticalAlign: '-2px', marginRight: '0.35rem' }}
                  />
                  Ignite Campus Ministry &amp; CityMovement Church Raleigh
                </dd>
              </div>
            </dl>
          </aside>
        </div>

        {/* Architectural Discipline Ticker */}
        <div className="discipline-marquee" aria-label="Core disciplines">
          <div className="discipline-track">
            {[...DISCIPLINE_ITEMS, ...DISCIPLINE_ITEMS].map((item, idx) => (
              <span key={idx} className="discipline-item font-mono">
                <span className="discipline-dot" aria-hidden="true" />
                {item}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* 2. Interactive Git-Branch Career Roadmap */}
      <section className="editorial-section" data-band-reveal="">
        <JourneyTimeline
          items={JOURNEY_TIMELINE}
          onViewFullResume={() => navigateTo('experience')}
          onAskAboutStory={onAskAboutStory}
        />
      </section>

      {/* 3. Signature Selected Work: Asymmetric Lead Bento + Pair + Non-Duplicate Interactive Archive */}
      {leadStudy && (
        <section
          className="editorial-section stack-lg"
          data-band-reveal=""
          aria-labelledby="selected-work-heading"
        >
          <div className="editorial-section-head">
            <div>
              <span className="section-kicker font-mono">Selected Work</span>
              <h2 id="selected-work-heading" className="editorial-heading">
                Featured Builds &amp; Case Studies
              </h2>
            </div>
            <button
              type="button"
              onClick={() => navigateTo('projects')}
              onMouseEnter={onPrefetchProjects}
              className="btn btn-outline"
            >
              View All {CASE_STUDIES.length} Projects
              <ChevronRight size={15} className="icon-shift arrow-nudge" />
            </button>
          </div>

          {/* Lead Asymmetric Spotlight */}
          <button
            type="button"
            data-reveal=""
            data-tilt="2"
            onClick={() => onOpenCaseStudy?.(leadStudy)}
            onMouseEnter={onPrefetchProjects}
            onFocus={onPrefetchProjects}
            className="card card-interactive spotlight-card bento-lead"
          >
            {leadStudy.visual && (
              <div
                className="bento-lead-media media-expand"
                style={{ viewTransitionName: `project-cover-${leadStudy.id}` }}
              >
                <img
                  src={leadStudy.visual.coverSrc || leadStudy.visual.src}
                  alt={leadStudy.visual.alt}
                  loading="lazy"
                  decoding="async"
                />
                {leadStudy.projectType && (
                  <span className="featured-project-type font-mono">{leadStudy.projectType}</span>
                )}
              </div>
            )}
            <div className="bento-lead-body">
              <div className="bento-meta font-mono">
                <span>Featured Flagship</span>
                <span>·</span>
                <span>{leadStudy.organization}</span>
                <span>·</span>
                <span>{leadStudy.date}</span>
              </div>
              <h3
                className="bento-lead-title"
                style={{ viewTransitionName: `project-title-${leadStudy.id}` }}
              >
                {leadStudy.title}
              </h3>
              <p className="bento-lead-sub">{leadStudy.subtitle}</p>
              <p className="bento-lead-summary">{leadStudy.summary}</p>
              <div className="bento-lead-stats">
                {leadStudy.heroStats.slice(0, 3).map((stat, i) => (
                  <div key={i} className="bento-stat-pill">
                    <span className="bento-stat-val font-mono">{stat.value}</span>
                    <span className="bento-stat-lbl">{stat.label}</span>
                  </div>
                ))}
              </div>
              <div className="featured-project-cta">
                <span>Read Full Case Study</span>
                <ArrowUpRight size={15} className="icon-shift arrow-nudge" />
              </div>
            </div>
          </button>

          {/* Secondary 2-Column Featured Pair */}
          {pairStudies.length > 0 && (
            <div className="bento-pair">
              {pairStudies.map((study, idx) => (
                <button
                  key={study.id}
                  type="button"
                  data-reveal=""
                  data-tilt="2.5"
                  style={{ '--reveal-delay': `${idx * 80}ms` }}
                  onClick={() => onOpenCaseStudy?.(study)}
                  onMouseEnter={onPrefetchProjects}
                  onFocus={onPrefetchProjects}
                  className="card card-interactive spotlight-card featured-project-card"
                >
                  {study.visual && (
                    <div
                      className="featured-project-media media-expand"
                      style={{ viewTransitionName: `project-cover-${study.id}` }}
                    >
                      <img
                        src={study.visual.coverSrc || study.visual.src}
                        alt={study.visual.alt}
                        loading="lazy"
                        decoding="async"
                      />
                      {study.projectType && (
                        <span className="featured-project-type font-mono">{study.projectType}</span>
                      )}
                    </div>
                  )}
                  <div className="featured-project-body">
                    <span className="bento-meta font-mono">
                      {study.organization} · {study.date}
                    </span>
                    <h3
                      className="featured-project-title"
                      style={{ viewTransitionName: `project-title-${study.id}` }}
                    >
                      {study.title}
                    </h3>
                    <p className="featured-project-sub">{study.subtitle}</p>
                    <div className="featured-project-stats">
                      {study.heroStats.slice(0, 2).map((stat, i) => (
                        <div key={i} className="featured-project-stat">
                          <span className="featured-project-stat-val font-mono">{stat.value}</span>
                          <span className="featured-project-stat-lbl">{stat.label}</span>
                        </div>
                      ))}
                    </div>
                    <div className="featured-project-cta">
                      <span>Open Case Study</span>
                      <ArrowUpRight size={14} className="icon-shift arrow-nudge" />
                    </div>
                  </div>
                </button>
              ))}
            </div>
          )}

          {/* Non-Duplicate Interactive Archive Index (Hover triggers velocity-banking cursor preview) */}
          {archiveStudies.length > 0 && (
            <div className="archive-ledger-wrap" data-reveal="">
              <div className="archive-ledger-head">
                <span className="section-kicker font-mono">More Case Studies ({archiveStudies.length})</span>
                <span className="archive-ledger-hint font-mono">Hover to preview · Click to open</span>
              </div>
              <div className="project-index-list">
                {archiveStudies.map((study, idx) => (
                  <button
                    key={`idx-${study.id}`}
                    type="button"
                    className="project-index-row"
                    onMouseEnter={() => {
                      onPrefetchProjects?.();
                      onHoverCaseStudy?.(study);
                    }}
                    onMouseLeave={() => onHoverCaseStudy?.(null)}
                    onFocus={() => onHoverCaseStudy?.(study)}
                    onBlur={() => onHoverCaseStudy?.(null)}
                    onClick={() => {
                      onHoverCaseStudy?.(null);
                      onOpenCaseStudy?.(study);
                    }}
                  >
                    <div className="project-index-left">
                      <span className="project-index-num">
                        {String(idx + 4).padStart(2, '0')}
                      </span>
                      <span className="project-index-title">{study.title}</span>
                      <span className="project-index-org">{study.organization}</span>
                    </div>
                    <div className="project-index-right">
                      {study.heroStats?.[0] && (
                        <span className="project-index-metric">{study.heroStats[0].value}</span>
                      )}
                      <ArrowUpRight size={15} className="arrow-nudge text-accent" />
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}
        </section>
      )}

      {/* 4. Editorial Monograph: Open 3-Column Narrative (Breaks up card monotony) */}
      <section className="editorial-section editorial-monograph" data-band-reveal="">
        <div className="editorial-section-head">
          <div>
            <span className="section-kicker font-mono">Perspective &amp; Craft</span>
            <h2 className="editorial-heading">My Story, Values &amp; How I Lead</h2>
          </div>
        </div>

        <div className="monograph-grid">
          {ABOUT_NARRATIVE.map((item, idx) => (
            <article
              key={item.id}
              data-reveal=""
              style={{ '--reveal-delay': `${idx * 80}ms` }}
              className="monograph-col"
            >
              <div className="monograph-meta font-mono">
                <span className="monograph-index">{String(idx + 1).padStart(2, '0')}</span>
                <span>{item.eyebrow.replace(/^\d+\s*[·•-]\s*/, '')}</span>
              </div>
              <h3 className="monograph-title">{item.title}</h3>
              <p className="monograph-body">{item.body}</p>
            </article>
          ))}
        </div>
      </section>

      {/* 5. High-Contrast Destination Bento */}
      <section className="editorial-section stack-md" data-band-reveal="">
        <div className="editorial-section-head">
          <div>
            <span className="section-kicker font-mono">Explore Further</span>
            <h2 className="editorial-heading">Dive Deeper Into My Work</h2>
          </div>
        </div>

        <div className="doorway-bento">
          <button
            type="button"
            data-reveal=""
            onClick={() => navigateTo('experience')}
            className="card card-interactive spotlight-card explore-card"
          >
            <div className="explore-card-head">
              <GraduationCap size={18} className="text-accent" />
              <ArrowUpRight size={16} className="text-muted icon-shift arrow-nudge" />
            </div>
            <h3 className="explore-card-title">Experience &amp; Skills</h3>
            <p className="explore-card-desc">
              Amdocs Agile delivery, NC State club operations, internships, leadership roles, and technical toolkit.
            </p>
          </button>

          <button
            type="button"
            data-reveal=""
            style={{ '--reveal-delay': '60ms' }}
            onClick={() => navigateTo('projects')}
            className="card card-interactive spotlight-card explore-card"
          >
            <div className="explore-card-head">
              <Briefcase size={18} className="text-accent" />
              <ArrowUpRight size={16} className="text-muted icon-shift arrow-nudge" />
            </div>
            <h3 className="explore-card-title">All {CASE_STUDIES.length} Case Studies</h3>
            <p className="explore-card-desc">
              Filter by Technical &amp; AI Builds, Product &amp; GTM Strategy, or Systems, PLM &amp; Supply Chain.
            </p>
          </button>

          <button
            type="button"
            data-reveal=""
            style={{ '--reveal-delay': '120ms' }}
            onClick={() => navigateTo('certifications')}
            className="card card-interactive spotlight-card explore-card"
          >
            <div className="explore-card-head">
              <Award size={18} className="text-accent" />
              <ArrowUpRight size={16} className="text-muted icon-shift arrow-nudge" />
            </div>
            <h3 className="explore-card-title">Verified Credentials ({CERTIFICATIONS.length})</h3>
            <p className="explore-card-desc">
              Shelton Leadership Center, CSPO®, Aha! Product Management, and HRCI® / SHRM® Engineering Management.
            </p>
          </button>

          <button
            type="button"
            data-reveal=""
            style={{ '--reveal-delay': '180ms' }}
            onClick={() => navigateTo('ai-assistant')}
            className="card card-interactive doorway-ai-card"
          >
            <div className="explore-card-head">
              <Sparkles size={18} />
              <ArrowUpRight size={16} className="icon-shift arrow-nudge" />
            </div>
            <h3 className="explore-card-title">Ask My Portfolio AI</h3>
            <p className="explore-card-desc">
              Interview an AI grounded in my resume, Amdocs &amp; NC State stories, and all {CASE_STUDIES.length} case studies.
            </p>
          </button>
        </div>
      </section>
    </div>
  );
}
