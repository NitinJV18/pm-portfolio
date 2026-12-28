import React from 'react';
import {
  FileText,
  ExternalLink,
  Briefcase,
  GraduationCap,
  Users,
  Cpu
} from 'lucide-react';
import {
  PROFILE,
  EXPERIENCE,
  EDUCATION,
  LEADERSHIP,
  SKILL_GROUPS
} from '../data/portfolioData';
import LinkedInLogo from './LinkedInLogo';
import { trackEvent } from '../utils/analytics';

export default function ExperiencePage() {
  return (
    <div key="experience" className="editorial-flow page-transition">
      <div className="page-header">
        <div className="exp-header-identity">
          {PROFILE.photoPath && (
            <img
              src={PROFILE.photoPath}
              alt={PROFILE.name}
              width={68}
              height={68}
              decoding="async"
              className="exp-avatar"
            />
          )}
          <div>
            <span className="section-kicker font-mono">Curriculum Vitae &amp; Leadership</span>
            <h1 className="page-title">Work Experience, Education &amp; Community Impact</h1>
            <p className="text-muted" style={{ fontSize: '0.88rem', marginTop: '0.25rem' }}>
              {PROFILE.location} · {PROFILE.phone} · {PROFILE.emailPrimary}
            </p>
          </div>
        </div>
        <div className="btn-row">
          <a
            href={PROFILE.resumePdfPath}
            target="_blank"
            rel="noreferrer"
            onClick={() => trackEvent('pdf', 'resume')}
            className="btn btn-secondary"
          >
            <FileText size={15} />
            View Resume PDF
            <ExternalLink size={14} />
          </a>
          <a
            href={PROFILE.linkedin}
            target="_blank"
            rel="noreferrer"
            onClick={() => trackEvent('outbound', 'linkedin')}
            className="btn btn-primary btn-magnetic"
          >
            <LinkedInLogo size={15} />
            Connect on LinkedIn
            <ExternalLink size={14} />
          </a>
        </div>
      </div>

      {/* Professional Experience with Architectural Timeline Rail */}
      <section className="editorial-section stack-md">
        <h2 className="section-title">
          <Briefcase size={20} className="text-accent" /> Professional Experience
        </h2>
        <div className="exp-timeline-list">
          {EXPERIENCE.map((exp, idx) => (
            <article
              key={exp.id}
              data-reveal=""
              style={{ '--reveal-delay': `${idx * 75}ms` }}
              className="exp-timeline-item"
            >
              <div className="exp-timeline-rail" aria-hidden="true">
                <span className={`exp-timeline-node ${idx === 0 ? 'is-current' : ''}`} />
                {idx < EXPERIENCE.length - 1 && <span className="exp-timeline-line" />}
              </div>

              <div className="card spotlight-card exp-role-card stack-md">
                <div className="flex-between">
                  <div>
                    <span className="section-kicker font-mono">{exp.type}</span>
                    <h3 className="exp-role-title">
                      {exp.role} <span className="text-muted" style={{ fontWeight: 500 }}>at</span>{' '}
                      <span className="text-accent">{exp.company}</span>
                    </h3>
                    <div className="text-muted" style={{ fontSize: '0.82rem', marginTop: '0.15rem' }}>
                      {exp.location}
                    </div>
                  </div>
                  <span className="tag font-mono">{exp.period}</span>
                </div>

                <ul className="stack-sm text-secondary exp-highlights">
                  {exp.highlights.map((h, i) => (
                    <li key={i}>{h}</li>
                  ))}
                </ul>

                <div className="btn-row">
                  {exp.metrics.map((m, i) => (
                    <span key={i} className="badge font-mono">{m}</span>
                  ))}
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Academic Background */}
      <section className="editorial-section stack-md">
        <h2 className="section-title">
          <GraduationCap size={20} className="text-accent" /> Academic Background
        </h2>
        <div className="grid-2">
          {EDUCATION.map((edu, i) => (
            <div
              key={i}
              data-reveal=""
              style={{ '--reveal-delay': `${i * 75}ms` }}
              className="card spotlight-card stack-sm"
            >
              <div className="flex-between" style={{ alignItems: 'flex-start', flexWrap: 'nowrap', gap: '0.75rem' }}>
                <div style={{ minWidth: 0, flex: 1 }}>
                  <h3 style={{ fontSize: '1.08rem', fontWeight: 700 }}>{edu.school}</h3>
                  <p className="text-accent" style={{ fontSize: '0.88rem', fontWeight: 600 }}>
                    {edu.degree}
                  </p>
                </div>
                <span className="badge font-mono" style={{ flexShrink: 0 }}>GPA: {edu.gpa}</span>
              </div>
              <div className="text-muted font-mono" style={{ fontSize: '0.78rem' }}>
                {edu.period} · {edu.location}
              </div>
              <div className="btn-row" style={{ gap: '0.4rem', marginTop: '0.5rem' }}>
                {edu.coursework.map((c, idx) => (
                  <span key={idx} className="tag">{c}</span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Leadership & Community Engagement */}
      <section className="editorial-section stack-md">
        <h2 className="section-title">
          <Users size={20} className="text-accent" /> Leadership &amp; Community Engagement
        </h2>
        <div className="monograph-grid">
          {LEADERSHIP.map((item, idx) => (
            <article
              key={idx}
              data-reveal=""
              style={{ '--reveal-delay': `${idx * 75}ms` }}
              className="monograph-col"
            >
              <div className="monograph-meta font-mono">
                <span className="monograph-index">{String(idx + 1).padStart(2, '0')}</span>
                <span>{item.period}</span>
              </div>
              <h3 className="monograph-title">{item.role}</h3>
              <div className="text-accent" style={{ fontSize: '0.84rem', fontWeight: 600 }}>
                {item.org}
              </div>
              <p className="monograph-body">{item.detail}</p>
            </article>
          ))}
        </div>
      </section>

      {/* Toolkit */}
      <section className="editorial-section stack-md">
        <h2 className="section-title">
          <Cpu size={20} className="text-accent" /> Engineering, Product, Project &amp; Program Toolkit
        </h2>
        <div className="grid-3">
          {SKILL_GROUPS.map((grp, idx) => (
            <div
              key={idx}
              data-reveal=""
              style={{ '--reveal-delay': `${idx * 55}ms` }}
              className="card spotlight-card stack-sm"
            >
              <div className="section-kicker font-mono" style={{ marginBottom: 0 }}>{grp.title}</div>
              <div className="btn-row" style={{ gap: '0.45rem', paddingTop: '0.25rem' }}>
                {grp.items.map((skill, sIdx) => (
                  <span key={sIdx} className="tag">{skill}</span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
