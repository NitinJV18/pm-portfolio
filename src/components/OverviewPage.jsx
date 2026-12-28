import React, { useRef } from 'react';
import {
  ChevronLeft,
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
  const stripRef = useRef(null);
  const featuredStudies = FEATURED_IDS.map((id) => CASE_STUDIES.find((c) => c.id === id)).filter(Boolean);
  const galleryStudies = CASE_STUDIES.filter((c) => c.visual?.coverSrc || c.visual?.src);

  const nudgeStrip = (direction) => {
    const strip = stripRef.current;
    if (!strip || !strip.parentElement) return;
    const maxShift = Math.max(0, strip.scrollWidth - strip.parentElement.clientWidth);
    const current = parseFloat(strip.dataset.manualOffset || '0');
    const next = Math.max(0, Math.min(maxShift, current + direction * 240));
    strip.dataset.manualOffset = String(next);
    window.dispatchEvent(new Event('scroll'));
  };

  const handleCopyEmail = () => copy(PROFILE.emailPrimary, 'email');
  return (
    <div key="overview" className="stack-lg page-transition">
      {/* Clean Two-Column Personal Bio Hero */}
      <section className="card spotlight-card hero-card hero-compact">
        <span className="hero-depth-chip hero-depth-chip-a parallax-float" data-parallax-speed="0.34" aria-hidden="true">
          CSPO® • Applied AI &amp; PLM
        </span>
        <span className="hero-depth-chip hero-depth-chip-b parallax-float" data-parallax-speed="-0.28" aria-hidden="true">
          11 Case Studies • 3.9 GPA
        </span>
        <div className="hero-grid">
          <div className="stack-sm" style={{ gap: '0.95rem' }}>
            <div>
              <span className="badge">
                NC State MEM Student (3.9 GPA) • CSPO® • Raleigh, NC
              </span>
            </div>

            <h1 className="hero-title hero-title-compact">
              Hi, I’m {PROFILE.name}.{' '}
              <span className="hero-highlight">{PROFILE.tagline}</span>
            </h1>

            <p className="text-secondary hero-bio-compact">
              {PROFILE.bio}
            </p>

            <div className="btn-row hero-actions" style={{ paddingTop: '0.2rem' }}>
              <button type="button" onClick={() => navigateTo('projects')} className="btn btn-primary btn-magnetic">
                Explore Projects ({CASE_STUDIES.length})
                <ChevronRight size={16} className="icon-shift arrow-nudge" />
              </button>
              <button type="button" onClick={() => navigateTo('ai-assistant')} className="btn btn-ai">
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
          </div>

          {/* Right Column: Portrait & Minimalist Bio Quick-Facts */}
          <aside className="hero-bio-panel" aria-label="Personal overview">
            {PROFILE.photoPath && (
              <div className="hero-profile-head">
                <img
                  src={PROFILE.photoPath}
                  alt={PROFILE.name}
                  width={84}
                  height={84}
                  decoding="async"
                  fetchPriority="high"
                  className="hero-avatar"
                />
                <div className="hero-profile-meta">
                  <div className="hero-profile-name">{PROFILE.shortName}</div>
                  <div className="hero-profile-sub">MEM Student @ NC State • CSPO®</div>
                  <span className="hero-profile-loc font-mono">Raleigh, NC</span>
                </div>
              </div>
            )}
            <div className="hero-bio-item">
              <span className="hero-bio-label">Currently</span>
              <span className="hero-bio-value">
                MEM Student at NC State (3.9 GPA) &amp; Program Manager Assistant
              </span>
            </div>
            <div className="hero-bio-item">
              <span className="hero-bio-label">Background</span>
              <span className="hero-bio-value">
                2 years in enterprise software engineering &amp; Agile delivery at Amdocs
              </span>
            </div>
            <div className="hero-bio-item">
              <span className="hero-bio-label">Values</span>
              <span className="hero-bio-value">
                Faith values: empathy, forgiveness, integrity &amp; going the extra mile
              </span>
            </div>
            <div className="hero-bio-item">
              <span className="hero-bio-label">Community</span>
              <span className="hero-bio-value">
                <Heart size={13} className="text-accent" style={{ display: 'inline', verticalAlign: '-2px', marginRight: '0.35rem' }} />
                Ignite Campus Ministry &amp; CityMovement Church Raleigh
              </span>
            </div>
          </aside>
        </div>

        <div className="hero-bottom-bar divider-top">
          <div className="meta-strip" style={{ paddingTop: 0 }}>
            <span className="meta-link">
              <MapPin size={14} /> {PROFILE.location}
            </span>
            <span className="meta-email-group">
              <a href={`mailto:${PROFILE.emailPrimary}`} className="meta-link">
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
            <a href={`tel:${PROFILE.phone}`} className="meta-link">
              <Phone size={14} /> {PROFILE.phone}
            </a>
          </div>
          <span className="text-accent font-mono" style={{ fontSize: '0.76rem', fontWeight: 600 }}>
            Management, Product, Operations &amp; Leadership
          </span>
        </div>
      </section>

      {/* Curved Emerald-Tinted Arc Divider */}
      <div className="band-arc-divider" aria-hidden="true">
        <svg viewBox="0 0 1200 36" preserveAspectRatio="none">
          <path
            d="M0,36 Q600,-12 1200,36"
            fill="none"
            stroke="var(--emerald-border)"
            strokeWidth="1.5"
          />
        </svg>
      </div>

      {/* Interactive Story & Journey Timeline */}
      <div className="paper-band paper-band-elevated" data-band-reveal="">
        <JourneyTimeline
          items={JOURNEY_TIMELINE}
          onViewFullResume={() => navigateTo('experience')}
          onAskAboutStory={onAskAboutStory}
        />
      </div>

      {/* Selected Work: Paper-Stack Band + Expanding Media Frames + Scroll Parallax Strip + Cursor Preview Index */}
      {featuredStudies.length > 0 && (
        <section className="paper-band stack-md" data-band-reveal="" aria-labelledby="selected-work-heading">
          <div className="flex-between sticky-band-header" style={{ alignItems: 'flex-end' }}>
            <div>
              <span className="eyebrow">Selected Work</span>
              <h2 id="selected-work-heading" className="section-title">
                Featured Builds &amp; Case Studies
              </h2>
            </div>
            <button
              type="button"
              onClick={() => navigateTo('projects')}
              onMouseEnter={onPrefetchProjects}
              className="btn btn-outline"
              style={{ padding: '0.45rem 0.9rem', fontSize: '0.82rem' }}
            >
              View All {CASE_STUDIES.length} Projects
              <ChevronRight size={15} className="icon-shift arrow-nudge" />
            </button>
          </div>

          <div className="grid-3 stagger-grid">
            {featuredStudies.map((study, idx) => (
              <button
                key={study.id}
                type="button"
                data-reveal=""
                style={{ '--reveal-delay': `${idx * 70}ms` }}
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
                  <span className="eyebrow" style={{ marginBottom: 0 }}>
                    {study.organization} • {study.date}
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

          {/* Layer 6: Scroll-Linked Horizontal Parallax Visual Showcase Strip */}
          {galleryStudies.length > 0 && (
            <div className="stack-sm" style={{ marginTop: '0.5rem' }}>
              <div className="flex-between" style={{ alignItems: 'center' }}>
                <span className="eyebrow" style={{ marginBottom: 0 }}>
                  Visual Showcase Strip — Scroll or use arrows to browse prototypes
                </span>
                <div className="strip-controls">
                  <button
                    type="button"
                    className="strip-nav-btn"
                    onClick={() => nudgeStrip(-1)}
                    aria-label="Scroll showcase strip left"
                  >
                    <ChevronLeft size={16} aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    className="strip-nav-btn"
                    onClick={() => nudgeStrip(1)}
                    aria-label="Scroll showcase strip right"
                  >
                    <ChevronRight size={16} aria-hidden="true" />
                  </button>
                </div>
              </div>
              <div className="parallax-media-strip-wrap">
                <div ref={stripRef} className="parallax-media-strip">
                  {galleryStudies.map((study) => (
                    <button
                      key={`strip-${study.id}`}
                      type="button"
                      className="parallax-strip-item"
                      onClick={() => onOpenCaseStudy?.(study)}
                      onMouseEnter={() => onPrefetchProjects?.()}
                    >
                      <img
                        src={study.visual.coverSrc || study.visual.src}
                        alt={study.visual.alt}
                        width={220}
                        height={112}
                        loading="lazy"
                        decoding="async"
                      />
                      <div className="parallax-strip-caption">
                        <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          {study.title}
                        </span>
                        <ArrowUpRight size={12} aria-hidden="true" />
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Layer 5: Interactive Project Index (Hover any row for cursor-tracked floating preview) */}
          <div className="stack-sm" style={{ marginTop: '0.5rem' }}>
            <span className="eyebrow" style={{ marginBottom: 0 }}>
              Quick Index — Hover any project to preview, click to open
            </span>
            <div className="project-index-list">
              {CASE_STUDIES.slice(0, 6).map((study, idx) => (
                <button
                  key={`idx-${study.id}`}
                  type="button"
                  data-reveal=""
                  style={{ '--reveal-delay': `${idx * 60}ms` }}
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
                    <span className="project-index-num">{String(idx + 1).padStart(2, '0')}</span>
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
        </section>
      )}

      {/* Get to Know Me: Clean Personal Narrative */}
      <section className="paper-band paper-band-elevated stack-md" data-band-reveal="">
        <div className="sticky-band-header">
          <span className="eyebrow">Get to Know Me</span>
          <h2 className="section-title">My Story, Values &amp; Perspective</h2>
        </div>

        <div className="grid-3 stagger-grid">
          {ABOUT_NARRATIVE.map((item, idx) => (
            <article
              key={item.id}
              data-reveal=""
              style={{ '--reveal-delay': `${idx * 70}ms` }}
              className="card spotlight-card story-card"
            >
              <span className="eyebrow" style={{ marginBottom: 0 }}>{item.eyebrow}</span>
              <h3 className="story-card-title">{item.title}</h3>
              <p className="story-card-body">{item.body}</p>
            </article>
          ))}
        </div>
      </section>

      {/* Lightweight Doorways to Explore Deeper */}
      <section className="paper-band stack-md" data-band-reveal="">
        <div className="sticky-band-header">
          <span className="eyebrow">Explore Further</span>
          <h2 className="section-title">Dive Deeper Into My Work</h2>
        </div>

        <div className="grid-3 stagger-grid">
          <button
            type="button"
            data-reveal=""
            style={{ '--reveal-delay': '0ms' }}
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
            style={{ '--reveal-delay': '70ms' }}
            onClick={() => navigateTo('projects')}
            className="card card-interactive spotlight-card explore-card"
          >
            <div className="explore-card-head">
              <Briefcase size={18} className="text-accent" />
              <ArrowUpRight size={16} className="text-muted icon-shift arrow-nudge" />
            </div>
            <h3 className="explore-card-title">Projects &amp; Case Studies ({CASE_STUDIES.length})</h3>
            <p className="explore-card-desc">
              FitSeal (NC State PIL), NCSU Camp AI Simulator, Student-AI Math ML Capstone, OpenAI SMB, Caterpillar TaaS, NVIDIA Rubin, and more.
            </p>
          </button>

          <button
            type="button"
            data-reveal=""
            style={{ '--reveal-delay': '140ms' }}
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
        </div>
      </section>
    </div>
  );
}
