import React, { useEffect, useRef, useState, useCallback, lazy, Suspense } from 'react';
import {
  X,
  AlertTriangle,
  CheckCircle2,
  Sparkles,
  Check,
  Link2,
  ExternalLink,
  FileText,
  ChevronLeft,
  ChevronRight,
  Maximize2,
  Globe,
  Code2
} from 'lucide-react';
import { PROFILE, CASE_STUDIES } from '../data/portfolioData';
import { useCopyFeedback } from '../hooks/useCopyFeedback';
import { useSlidingIndicator } from '../hooks/useSlidingIndicator';
import { trackEvent } from '../utils/analytics';

const CaseStudyDiagram = lazy(() => import('./CaseStudyDiagram'));

const MODAL_TABS = [
  { id: 'summary', label: '1. Overview & Problem' },
  { id: 'architecture', label: '2. Solution & Architecture' },
  { id: 'gtm', label: '3. GTM & Governance' },
  { id: 'financials', label: '4. Metrics & Financials' }
];

const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])';

export default function CaseStudyModal({
  study,
  modalTab,
  onTabChange,
  onSelectStudy,
  onClose,
  onAskAi
}) {
  const { copiedKey, copy, clearCopied } = useCopyFeedback();
  const copiedLink = copiedKey === study.id;
  const [zoomedContent, setZoomedContent] = useState(null);
  const [isClosing, setIsClosing] = useState(false);
  const closeTimerRef = useRef(null);
  const modalWindowRef = useRef(null);
  const lightboxRef = useRef(null);
  const modalBodyRef = useRef(null);
  const modalTabsRef = useRef(null);
  const closeBtnRef = useRef(null);
  const tabPillStyle = useSlidingIndicator(modalTabsRef, `${study.id}:${modalTab}`);

  const requestClose = useCallback(() => {
    if (isClosing) return;
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      onClose();
      return;
    }
    setIsClosing(true);
    closeTimerRef.current = window.setTimeout(() => {
      onClose();
    }, 200);
  }, [isClosing, onClose]);

  useEffect(() => {
    return () => {
      if (closeTimerRef.current) window.clearTimeout(closeTimerRef.current);
    };
  }, []);

  const currentIdx = CASE_STUDIES.findIndex((c) => c.id === study.id);
  const totalStudies = CASE_STUDIES.length;
  const prevStudy =
    currentIdx >= 0 ? CASE_STUDIES[(currentIdx - 1 + totalStudies) % totalStudies] : null;
  const nextStudy =
    currentIdx >= 0 ? CASE_STUDIES[(currentIdx + 1) % totalStudies] : null;
  const activeZoom = zoomedContent && zoomedContent.studyId === study.id ? zoomedContent : null;

  const navigateStudy = (targetStudy) => {
    if (!onSelectStudy || !targetStudy) return;
    setZoomedContent(null);
    clearCopied();
    onSelectStudy(targetStudy, 'summary');
  };

  useEffect(() => {
    if (modalBodyRef.current) {
      modalBodyRef.current.scrollTop = 0;
    }
  }, [study.id, modalTab]);

  useEffect(() => {
    const previouslyFocused = document.activeElement;
    const prevOverflow = document.body.style.overflow;
    const prevPaddingRight = document.body.style.paddingRight;
    const scrollbarW = window.innerWidth - document.documentElement.clientWidth;

    document.body.style.overflow = 'hidden';
    if (scrollbarW > 0) {
      document.body.style.paddingRight = `${scrollbarW}px`;
      document.documentElement.style.setProperty('--scrollbar-comp', `${scrollbarW}px`);
    }
    closeBtnRef.current?.focus();

    return () => {
      document.body.style.overflow = prevOverflow;
      document.body.style.paddingRight = prevPaddingRight;
      document.documentElement.style.removeProperty('--scrollbar-comp');
      if (previouslyFocused && typeof previouslyFocused.focus === 'function') {
        previouslyFocused.focus();
      }
    };
  }, []);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        if (activeZoom) {
          setZoomedContent(null);
        } else {
          requestClose();
        }
        return;
      }

      if (e.key === 'Tab') {
        const container = activeZoom ? lightboxRef.current : modalWindowRef.current;
        if (!container) return;
        const focusables = Array.from(container.querySelectorAll(FOCUSABLE_SELECTOR));
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];

        if (e.shiftKey) {
          if (document.activeElement === first || !container.contains(document.activeElement)) {
            e.preventDefault();
            last.focus();
          }
        } else if (document.activeElement === last || !container.contains(document.activeElement)) {
          e.preventDefault();
          first.focus();
        }
        return;
      }

      if (!activeZoom && onSelectStudy && !e.metaKey && !e.ctrlKey && !e.altKey) {
        const tag = document.activeElement?.tagName;
        if (tag === 'INPUT' || tag === 'TEXTAREA') return;
        if (e.key === 'ArrowLeft' && prevStudy) {
          e.preventDefault();
          setZoomedContent(null);
          clearCopied();
          onSelectStudy(prevStudy, 'summary');
        } else if (e.key === 'ArrowRight' && nextStudy) {
          e.preventDefault();
          setZoomedContent(null);
          clearCopied();
          onSelectStudy(nextStudy, 'summary');
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeZoom, requestClose, onSelectStudy, prevStudy, nextStudy, clearCopied]);

  const handleCopyShareLink = () => {
    const base = import.meta.env.BASE_URL.replace(/\/+$/, '');
    const url = `${window.location.origin}${base}/projects/${study.id}`;
    copy(url, study.id);
  };

  return (
    <div
      className={`modal-backdrop ${isClosing ? 'is-closing' : ''}`}
      onClick={requestClose}
    >
      <div
        ref={modalWindowRef}
        className={`modal-window ${isClosing ? 'is-closing' : ''}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby="case-study-modal-title"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-header">
          <div className="stack-sm">
            <div className="btn-row">
              <span className="badge">{study.category}</span>
              {study.projectType && (
                <span className="tag font-mono" style={{ fontSize: '0.72rem', padding: '0.18rem 0.55rem' }}>
                  {study.projectType}
                </span>
              )}
              <span className="text-muted font-mono" style={{ fontSize: '0.78rem' }}>
                {study.organization} • {study.date}
              </span>
            </div>
            <h2 id="case-study-modal-title" className="modal-title">
              {study.title}
            </h2>
            <p className="text-muted modal-subtitle">{study.subtitle}</p>
          </div>
          <div className="modal-header-controls">
            {onSelectStudy && currentIdx >= 0 && (
              <div className="modal-nav-group" aria-label="Case study pagination">
                <span className="font-mono text-muted modal-counter">
                  {currentIdx + 1} / {totalStudies}
                </span>
                <button
                  type="button"
                  onClick={() => navigateStudy(prevStudy)}
                  className="theme-btn modal-nav-btn"
                  aria-label={`Previous case study: ${prevStudy.title}`}
                  title={`Previous: ${prevStudy.title} (Left Arrow)`}
                >
                  <ChevronLeft size={17} />
                </button>
                <button
                  type="button"
                  onClick={() => navigateStudy(nextStudy)}
                  className="theme-btn modal-nav-btn"
                  aria-label={`Next case study: ${nextStudy.title}`}
                  title={`Next: ${nextStudy.title} (Right Arrow)`}
                >
                  <ChevronRight size={17} />
                </button>
              </div>
            )}
            <button
              ref={closeBtnRef}
              type="button"
              onClick={requestClose}
              className="theme-btn"
              aria-label="Close case study modal"
            >
              <X size={18} />
            </button>
          </div>
        </div>

        <div
          ref={modalTabsRef}
          className="modal-tabs sliding-pill-track sliding-pill-track-emerald"
          role="tablist"
          aria-label="Case study sections"
        >
          <span className="sliding-pill-indicator" style={tabPillStyle} aria-hidden="true" />
          {MODAL_TABS.map((t) => (
            <button
              type="button"
              role="tab"
              aria-selected={modalTab === t.id}
              key={t.id}
              onClick={() => onTabChange(t.id)}
              className={`nav-tab modal-tab-btn ${modalTab === t.id ? 'active' : ''}`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div ref={modalBodyRef} className="modal-body stack-md">
          <div key={study.id} className="stack-md modal-study-swap">
          <div className="grid-4">
            {study.heroStats.map((st, i) => (
              <div key={i} className="subcard">
                <div className="text-muted" style={{ fontSize: '0.7rem' }}>{st.label}</div>
                <div className="font-mono" style={{ fontSize: '0.9rem', fontWeight: 700, marginTop: '0.2rem' }}>
                  {st.value}
                </div>
              </div>
            ))}
          </div>

          {modalTab === 'summary' && (
            <div key="summary" className="stack-md modal-tab-panel">
              {study.visual && (
                <figure className={`modal-visual ${study.visual.contain ? 'modal-visual-contain' : ''}`}>
                  <button
                    type="button"
                    className="modal-visual-trigger"
                    onClick={() =>
                      setZoomedContent({ type: 'image', studyId: study.id, visual: study.visual })
                    }
                    aria-label={`Expand visual full screen: ${study.visual.alt}`}
                  >
                    <img src={study.visual.src} alt={study.visual.alt} loading="lazy" decoding="async" />
                    <span className="modal-visual-zoom-pill" aria-hidden="true">
                      <Maximize2 size={13} />
                      <span>Click to expand</span>
                    </span>
                  </button>
                  {study.visual.caption && (
                    <figcaption>{study.visual.caption}</figcaption>
                  )}
                </figure>
              )}

              <div className="subcard stack-sm">
                <h3 style={{ fontSize: '1.05rem', fontWeight: 700 }}>Executive Summary</h3>
                <p className="text-secondary" style={{ fontSize: '0.94rem', lineHeight: 1.68 }}>
                  {study.summary}
                </p>
              </div>

              {(study.artifacts?.length > 0 || study.liveUrl || study.repoUrl) && (
                <div className="stack-sm">
                  <h3 className="section-title" style={{ fontSize: '1.05rem' }}>
                    <FileText size={17} className="text-accent" /> Project Artifacts &amp; Links
                  </h3>
                  {study.artifacts?.map((artifact, idx) => (
                    <div key={`pdf-${idx}`} className="artifact-card">
                      <div className="artifact-card-main">
                        <div className="artifact-icon-box" aria-hidden="true">
                          <FileText size={19} />
                        </div>
                        <div style={{ minWidth: 0 }}>
                          <div className="artifact-meta-row">
                            <span className="artifact-title">{artifact.title}</span>
                            <span className="badge font-mono">
                              PDF{artifact.pages ? ` • ${artifact.pages} Pages` : ''}
                            </span>
                          </div>
                          {artifact.subtitle && (
                            <p className="artifact-subtitle">{artifact.subtitle}</p>
                          )}
                        </div>
                      </div>
                      <a
                        href={artifact.src}
                        target="_blank"
                        rel="noreferrer"
                        onClick={() => trackEvent('pdf', study.id)}
                        className="btn btn-primary"
                      >
                        Open PDF <ExternalLink size={14} />
                      </a>
                    </div>
                  ))}
                  {study.liveUrl && (
                    <div className="artifact-card">
                      <div className="artifact-card-main">
                        <div className="artifact-icon-box" aria-hidden="true">
                          <Globe size={19} />
                        </div>
                        <div style={{ minWidth: 0 }}>
                          <div className="artifact-meta-row">
                            <span className="artifact-title">
                              {study.liveUrlLabel || 'Live Interactive Project'}
                            </span>
                            <span className="badge font-mono">Live Link</span>
                          </div>
                          <p className="artifact-subtitle">{study.liveUrl}</p>
                        </div>
                      </div>
                      <a
                        href={study.liveUrl}
                        target="_blank"
                        rel="noreferrer"
                        onClick={() => trackEvent('outbound', `${study.id}:live`)}
                        className="btn btn-primary"
                      >
                        {study.liveUrlLabel || 'Open Link'} <ExternalLink size={14} />
                      </a>
                    </div>
                  )}
                  {study.repoUrl && (
                    <div className="artifact-card">
                      <div className="artifact-card-main">
                        <div className="artifact-icon-box" aria-hidden="true">
                          <Code2 size={19} />
                        </div>
                        <div style={{ minWidth: 0 }}>
                          <div className="artifact-meta-row">
                            <span className="artifact-title">GitHub Source Repository</span>
                            <span className="badge font-mono">Open Source</span>
                          </div>
                          <p className="artifact-subtitle">{study.repoUrl}</p>
                        </div>
                      </div>
                      <a
                        href={study.repoUrl}
                        target="_blank"
                        rel="noreferrer"
                        onClick={() => trackEvent('outbound', `${study.id}:repo`)}
                        className="btn btn-outline"
                      >
                        View Repo <ExternalLink size={14} />
                      </a>
                    </div>
                  )}
                </div>
              )}

              <div className="stack-sm">
                <h3 className="section-title" style={{ fontSize: '1.05rem' }}>
                  <AlertTriangle size={17} className="text-accent" /> Problem Statement &amp; Structural Constraints
                </h3>
                {study.problem.map((prob, idx) => (
                  <div key={idx} className="subcard" style={{ fontSize: '0.92rem', lineHeight: 1.65 }}>
                    <strong className="font-mono text-accent">0{idx + 1}. </strong>
                    <span className="text-secondary">{prob}</span>
                  </div>
                ))}
              </div>

              <div className="stack-sm">
                <h3 className="section-title" style={{ fontSize: '1.05rem' }}>
                  <CheckCircle2 size={17} className="text-accent" /> Key Product &amp; Program Takeaways
                </h3>
                <div className={study.takeaways.length === 2 ? 'grid-2' : 'grid-3'}>
                  {study.takeaways.map((tk, idx) => (
                    <div key={idx} className="subcard" style={{ fontSize: '0.88rem', lineHeight: 1.6 }}>
                      {tk}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {modalTab === 'architecture' && (
            <div key="architecture" className="stack-md modal-tab-panel">
              {activeZoom?.type === 'diagram' ? (
                <div className="subcard text-muted">Viewing architecture diagram full screen...</div>
              ) : (
                <Suspense fallback={<div className="subcard text-muted">Loading architecture diagram...</div>}>
                  <CaseStudyDiagram
                    studyId={study.id}
                    onExpand={() => setZoomedContent({ type: 'diagram', studyId: study.id })}
                  />
                </Suspense>
              )}
              <div className="grid-2">
                {study.solutionPillars.map((pillar, idx) => (
                  <div key={idx} className="subcard stack-sm">
                    <span className="eyebrow">Pillar 0{idx + 1}</span>
                    <h4 style={{ fontSize: '1.02rem', fontWeight: 700 }}>{pillar.name}</h4>
                    <p className="text-secondary" style={{ fontSize: '0.9rem', lineHeight: 1.62 }}>
                      {pillar.desc}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {modalTab === 'gtm' && (
            <div key="gtm" className="stack-md modal-tab-panel">
              <div className="subcard stack-sm">
                <span className="eyebrow">Core Execution Thesis</span>
                <h3 style={{ fontSize: '1.12rem', fontWeight: 700 }}>{study.gtmStrategy.headline}</h3>
                <p className="text-secondary" style={{ fontSize: '0.92rem', lineHeight: 1.65 }}>
                  {study.gtmStrategy.metrics}
                </p>
              </div>

              <div className="stack-sm">
                {study.gtmStrategy.channels.map((ch, idx) => (
                  <div key={idx} className="subcard stack-sm">
                    <div style={{ fontWeight: 700, fontSize: '0.96rem' }}>{ch.channel}</div>
                    <p className="text-secondary" style={{ fontSize: '0.9rem', lineHeight: 1.62 }}>
                      {ch.detail}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {modalTab === 'financials' && (
            <div key="financials" className="stack-md modal-tab-panel">
              <div className="table-wrapper">
                <table className="data-table">
                  <thead>
                    <tr>
                      {study.financials.headers.map((h, i) => (
                        <th key={i}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {study.financials.rows.map((row, rIdx) => (
                      <tr key={rIdx}>
                        {row.map((cell, cIdx) => (
                          <td
                            key={cIdx}
                            className={cIdx === 0 ? '' : 'font-mono'}
                            style={cIdx === 0 ? { fontWeight: 700, color: 'var(--text-main)' } : {}}
                          >
                            {cell}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="subcard" style={{ fontSize: '0.88rem', lineHeight: 1.6 }}>
                <strong className="text-accent">Executive Model Note: </strong>
                <span className="text-secondary">{study.financials.note}</span>
              </div>
            </div>
          )}
          </div>
        </div>

        <div className="modal-footer">
          <div className="modal-footer-author text-muted" style={{ fontSize: '0.82rem' }}>
            Authored by <strong style={{ color: 'var(--text-main)' }}>{PROFILE.name}</strong>
          </div>
          <div className="btn-row">
            <button
              type="button"
              onClick={() =>
                onAskAi(
                  `Walk me through Nitin's specific role, key decisions, and headline metrics in the "${study.title}" case study.`
                )
              }
              className="btn btn-ai"
            >
              <Sparkles size={14} />
              Ask AI About This Project
            </button>
            <button type="button" onClick={handleCopyShareLink} className="btn btn-outline">
              {copiedLink ? <Check size={14} /> : <Link2 size={14} />}
              {copiedLink ? 'Link Copied' : 'Copy Share Link'}
            </button>
            {study.artifacts?.[0]?.src && (
              <a
                href={study.artifacts[0].src}
                target="_blank"
                rel="noreferrer"
                onClick={() => trackEvent('pdf', study.id)}
                className="btn btn-primary"
              >
                <FileText size={14} /> Open Report PDF <ExternalLink size={14} />
              </a>
            )}
            {study.liveUrl && (
              <a
                href={study.liveUrl}
                target="_blank"
                rel="noreferrer"
                onClick={() => trackEvent('outbound', `${study.id}:live`)}
                className={study.artifacts?.length ? 'btn btn-outline' : 'btn btn-primary'}
              >
                {study.liveUrlLabel || 'Open Live Project Link'} <ExternalLink size={14} />
              </a>
            )}
            {study.repoUrl && (
              <a
                href={study.repoUrl}
                target="_blank"
                rel="noreferrer"
                onClick={() => trackEvent('outbound', `${study.id}:repo`)}
                className="btn btn-outline"
              >
                <Code2 size={14} /> GitHub Repo <ExternalLink size={14} />
              </a>
            )}
            <button type="button" onClick={requestClose} className="btn btn-secondary">
              Close
            </button>
          </div>
        </div>
      </div>

      {activeZoom && (
        <div
          className="lightbox-backdrop"
          onClick={(e) => {
            e.stopPropagation();
            setZoomedContent(null);
          }}
        >
          <div
            ref={lightboxRef}
            className="lightbox-window"
            role="dialog"
            aria-modal="true"
            aria-label="Expanded visual view"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="lightbox-header">
              <span className="font-mono text-muted" style={{ fontSize: '0.78rem' }}>
                {study.title}
              </span>
              <button
                type="button"
                onClick={() => setZoomedContent(null)}
                className="theme-btn"
                aria-label="Close expanded view"
                autoFocus
              >
                <X size={18} />
              </button>
            </div>
            <div className="lightbox-body">
              {activeZoom.type === 'image' ? (
                <figure className="lightbox-figure">
                  <img
                    src={activeZoom.visual.src}
                    alt={activeZoom.visual.alt}
                    className={activeZoom.visual.contain ? 'lightbox-img-contain' : ''}
                  />
                  {activeZoom.visual.caption && (
                    <figcaption>{activeZoom.visual.caption}</figcaption>
                  )}
                </figure>
              ) : (
                <Suspense fallback={<div className="subcard text-muted">Loading diagram...</div>}>
                  <CaseStudyDiagram studyId={activeZoom.studyId} expanded />
                </Suspense>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
