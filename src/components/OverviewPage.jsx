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

export default function OverviewPage({
  navigateTo,
  serverStatus,
  onAskAboutStory
}) {
  const { copiedKey, copy } = useCopyFeedback();
  const copiedEmail = copiedKey === 'email';

  const handleCopyEmail = () => copy(PROFILE.emailPrimary, 'email');
  return (
    <div key="overview" className="stack-lg page-transition">
      {/* Clean Two-Column Personal Bio Hero */}
      <section className="card hero-card hero-compact">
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
              <button type="button" onClick={() => navigateTo('projects')} className="btn btn-primary">
                Explore Projects ({CASE_STUDIES.length})
                <ChevronRight size={16} className="icon-shift" />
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
                <ArrowUpRight size={14} />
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
                <ArrowUpRight size={14} />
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

      {/* Interactive Story & Journey Timeline */}
      <JourneyTimeline
        items={JOURNEY_TIMELINE}
        onViewFullResume={() => navigateTo('experience')}
        onAskAboutStory={onAskAboutStory}
      />

      {/* Get to Know Me: Clean Personal Narrative */}
      <section className="stack-md">
        <div>
          <span className="eyebrow">Get to Know Me</span>
          <h2 className="section-title">My Story, Values &amp; Perspective</h2>
        </div>

        <div className="grid-3 stagger-grid">
          {ABOUT_NARRATIVE.map((item) => (
            <article key={item.id} className="card story-card">
              <span className="eyebrow" style={{ marginBottom: 0 }}>{item.eyebrow}</span>
              <h3 className="story-card-title">{item.title}</h3>
              <p className="story-card-body">{item.body}</p>
            </article>
          ))}
        </div>
      </section>

      {/* Lightweight Doorways to Explore Deeper */}
      <section className="stack-md">
        <div>
          <span className="eyebrow">Explore Further</span>
          <h2 className="section-title">Dive Deeper Into My Work</h2>
        </div>

        <div className="grid-3 stagger-grid">
          <button
            type="button"
            onClick={() => navigateTo('experience')}
            className="card card-interactive explore-card"
          >
            <div className="explore-card-head">
              <GraduationCap size={18} className="text-accent" />
              <ArrowUpRight size={16} className="text-muted icon-shift" />
            </div>
            <h3 className="explore-card-title">Experience &amp; Skills</h3>
            <p className="explore-card-desc">
              Amdocs Agile delivery, NC State club operations, internships, leadership roles, and technical toolkit.
            </p>
          </button>

          <button
            type="button"
            onClick={() => navigateTo('projects')}
            className="card card-interactive explore-card"
          >
            <div className="explore-card-head">
              <Briefcase size={18} className="text-accent" />
              <ArrowUpRight size={16} className="text-muted icon-shift" />
            </div>
            <h3 className="explore-card-title">Projects &amp; Case Studies ({CASE_STUDIES.length})</h3>
            <p className="explore-card-desc">
              FitSeal (NC State PIL), NCSU Camp AI Simulator, Student-AI Math ML Capstone, OpenAI SMB, Caterpillar TaaS, NVIDIA Rubin, and more.
            </p>
          </button>

          <button
            type="button"
            onClick={() => navigateTo('certifications')}
            className="card card-interactive explore-card"
          >
            <div className="explore-card-head">
              <Award size={18} className="text-accent" />
              <ArrowUpRight size={16} className="text-muted icon-shift" />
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
