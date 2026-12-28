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
    <div key="experience" className="stack-lg page-transition">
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
            <span className="eyebrow">Curriculum Vitae &amp; Leadership</span>
            <h1 className="page-title">Work Experience, Education &amp; Community Impact</h1>
            <p className="text-muted" style={{ fontSize: '0.88rem', marginTop: '0.25rem' }}>
              {PROFILE.location} • {PROFILE.phone} • {PROFILE.emailPrimary}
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
            className="btn btn-primary"
          >
            <LinkedInLogo size={15} />
            Connect on LinkedIn
            <ExternalLink size={14} />
          </a>
        </div>
      </div>

      <section className="paper-band stack-md" data-band-reveal="">
        <h2 className="section-title sticky-band-header">
          <Briefcase size={20} className="text-accent" /> Professional Experience
        </h2>
        <div className="stack-md">
          {EXPERIENCE.map((exp, idx) => (
            <div
              key={exp.id}
              data-reveal=""
              style={{ '--reveal-delay': `${idx * 70}ms` }}
              className="card spotlight-card stack-md"
            >
              <div className="flex-between">
                <div>
                  <span className="eyebrow">{exp.type}</span>
                  <h3 style={{ fontSize: '1.15rem', fontWeight: 700 }}>
                    {exp.role} at <span className="text-accent">{exp.company}</span>
                  </h3>
                  <div className="text-muted" style={{ fontSize: '0.8rem' }}>{exp.location}</div>
                </div>
                <span className="tag font-mono">{exp.period}</span>
              </div>

              <ul className="stack-sm text-secondary" style={{ paddingLeft: '1.25rem', fontSize: '0.94rem', lineHeight: 1.68 }}>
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
          ))}
        </div>
      </section>

      <section className="stack-md">
        <h2 className="section-title">
          <GraduationCap size={20} className="text-accent" /> Academic Background
        </h2>
        <div className="grid-2">
          {EDUCATION.map((edu, i) => (
            <div key={i} className="card stack-sm">
              <div className="flex-between">
                <div>
                  <h3 style={{ fontSize: '1.05rem', fontWeight: 700 }}>{edu.school}</h3>
                  <p className="text-accent" style={{ fontSize: '0.88rem', fontWeight: 600 }}>
                    {edu.degree}
                  </p>
                </div>
                <span className="badge font-mono">GPA: {edu.gpa}</span>
              </div>
              <div className="text-muted font-mono" style={{ fontSize: '0.78rem' }}>
                {edu.period} • {edu.location}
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

      <section className="stack-md">
        <h2 className="section-title">
          <Users size={20} className="text-accent" /> Leadership &amp; Community Engagement
        </h2>
        <div className="grid-3">
          {LEADERSHIP.map((item, idx) => (
            <div key={idx} className="card stack-sm">
              <span className="eyebrow">{item.period}</span>
              <h3 style={{ fontSize: '1.05rem', fontWeight: 700 }}>{item.role}</h3>
              <div className="text-muted" style={{ fontSize: '0.84rem', fontWeight: 600 }}>
                {item.org}
              </div>
              <p className="text-secondary" style={{ fontSize: '0.9rem', lineHeight: 1.62 }}>
                {item.detail}
              </p>
            </div>
          ))}
        </div>
      </section>

      <section className="stack-md">
        <h2 className="section-title">
          <Cpu size={20} className="text-accent" /> Engineering, Product, Project &amp; Program Toolkit
        </h2>
        <div className="grid-3">
          {SKILL_GROUPS.map((grp, idx) => (
            <div key={idx} className="card stack-sm">
              <div className="eyebrow" style={{ marginBottom: 0 }}>{grp.title}</div>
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
