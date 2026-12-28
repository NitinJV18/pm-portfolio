import React, { useState } from 'react';
import {
  ShieldCheck,
  ChevronDown,
  Copy,
  Check,
  ArrowUpRight,
  ExternalLink
} from 'lucide-react';
import { CERTIFICATIONS } from '../data/portfolioData';
import LinkedInLogo from './LinkedInLogo';
import { useCopyFeedback } from '../hooks/useCopyFeedback';

function formatCredentialId(value) {
  if (!value) return '';
  if (value.length > 34 && /^[a-f0-9]+$/i.test(value)) {
    return `${value.slice(0, 12)}...${value.slice(-10)}`;
  }
  return value;
}

export default function CredentialsPage() {
  const { copiedKey: copiedId, copy } = useCopyFeedback();
  const [expandedCertId, setExpandedCertId] = useState(null);

  const handleCopyId = (value) => copy(value, value);

  return (
    <div key="certifications" className="stack-lg page-transition">
      <div className="page-header">
        <div>
          <span className="eyebrow">Verified Professional Credentials</span>
          <h1 className="page-title">Certifications &amp; Leadership Credentials</h1>
          <p className="text-muted" style={{ fontSize: '0.9rem', marginTop: '0.25rem' }}>
            Verified credentials spanning product ownership, roadmap strategy, engineering leadership, and interdisciplinary team culture.
          </p>
        </div>
      </div>

      <div className="grid-2 cert-grid stagger-grid">
        {CERTIFICATIONS.map((cert, idx) => {
          const verificationIds = cert.certIds || [{ label: 'Credential ID', value: cert.certId }];
          const hasModules = Array.isArray(cert.modules) && cert.modules.length > 0;
          const isExpanded = expandedCertId === cert.id;
          return (
            <article
              key={cert.id}
              data-reveal=""
              style={{ '--reveal-delay': `${idx * 70}ms` }}
              className="card spotlight-card cert-card"
            >
              <div className="cert-card-top">
                <div className="cert-card-header">
                  <span className="badge">{cert.provider}</span>
                  <span className="cert-status">
                    <ShieldCheck size={14} /> {cert.status}
                  </span>
                </div>

                <div className="cert-title-block">
                  <h2 className="cert-title">{cert.name}</h2>
                  <p className="cert-summary">{cert.summary}</p>
                </div>

                <div className="cert-meta-bar">
                  <div className="cert-meta-item">
                    <span className="cert-meta-label">Issued</span>
                    <span className="cert-meta-val font-mono">{cert.issued}</span>
                  </div>
                  <div className="cert-meta-divider" aria-hidden="true" />
                  <div className="cert-meta-item">
                    <span className="cert-meta-label">Validity</span>
                    <span className="cert-meta-val font-mono">{cert.validUntil}</span>
                  </div>
                </div>

                <div className="stack-sm" style={{ gap: '0.5rem' }}>
                  <div className="eyebrow" style={{ marginBottom: 0 }}>Core Competencies</div>
                  <div className="cert-skills">
                    {cert.skills.map((sk, i) => (
                      <span key={i} className="tag">{sk}</span>
                    ))}
                  </div>
                </div>

                {hasModules && (
                  <div className="cert-modules-wrap">
                    <button
                      type="button"
                      onClick={() => setExpandedCertId(isExpanded ? null : cert.id)}
                      className="cert-modules-toggle"
                      aria-expanded={isExpanded}
                    >
                      <span>
                        {isExpanded ? 'Hide 4 Completed Workshop Modules' : 'View 4 Completed Workshop Modules'}
                      </span>
                      <ChevronDown
                        size={15}
                        style={{
                          transform: isExpanded ? 'rotate(180deg)' : 'rotate(0deg)',
                          transition: 'transform 0.2s ease'
                        }}
                      />
                    </button>
                    {isExpanded && (
                      <div className="cert-modules-list">
                        {cert.modules.map((mod, mIdx) => (
                          <div key={mIdx} className="cert-module-item">
                            <div className="cert-module-title">
                              <span className="font-mono text-accent">0{mIdx + 1}.</span> {mod.title}
                            </div>
                            <p className="cert-module-detail">{mod.detail}</p>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>

              <div className="cert-card-footer">
                <div className="cert-id-list">
                  {verificationIds.map((item) => (
                    <div key={item.value} className="cert-id-row">
                      <div className="cert-id-text">
                        <span className="cert-id-label font-mono">{item.label}</span>
                        <code className="cert-id-code font-mono" title={item.value}>
                          {formatCredentialId(item.value)}
                        </code>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleCopyId(item.value)}
                        className="cert-copy-btn"
                        title={`Copy full ${item.label}`}
                      >
                        {copiedId === item.value ? (
                          <>
                            <Check size={13} />
                            <span>Copied</span>
                          </>
                        ) : (
                          <>
                            <Copy size={13} />
                            <span>Copy</span>
                          </>
                        )}
                      </button>
                    </div>
                  ))}
                </div>

                {(cert.postUrl || cert.programUrl) && (
                  <div className="cert-links-row">
                    {cert.postUrl && (
                      <a
                        href={cert.postUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="cert-link-pill"
                      >
                        <LinkedInLogo size={13} />
                        <span>LinkedIn Post</span>
                        <ArrowUpRight size={12} />
                      </a>
                    )}
                    {cert.programUrl && (
                      <a
                        href={cert.programUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="cert-link-pill"
                      >
                        <span>Program Details</span>
                        <ExternalLink size={12} />
                      </a>
                    )}
                  </div>
                )}
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
