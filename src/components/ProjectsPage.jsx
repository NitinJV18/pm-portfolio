import React, { useMemo, useRef, useState } from 'react';
import { ChevronRight, FileText, ExternalLink, Search, X, Globe } from 'lucide-react';
import { CASE_STUDIES } from '../data/portfolioData';
import { trackEvent } from '../utils/analytics';
import { useSlidingIndicator } from '../hooks/useSlidingIndicator';

const CATEGORIES = [
  'All',
  'Technical & AI Builds',
  'Product & GTM Strategy',
  'Systems, PLM & Supply Chain'
];

export default function ProjectsPage({
  selectedCategory,
  onSelectCategory,
  onOpenCaseStudy,
  onHoverCaseStudy
}) {
  const [searchQuery, setSearchQuery] = useState('');
  const filterTrackRef = useRef(null);
  const filterPillStyle = useSlidingIndicator(filterTrackRef, selectedCategory);

  const filteredProjects = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (q) {
      return CASE_STUDIES.filter((p) => {
        const haystack = [
          p.title,
          p.subtitle,
          p.organization,
          p.role,
          p.category,
          p.summary,
          ...(p.heroStats || []).map((s) => `${s.label} ${s.value}`),
          ...(p.solutionPillars || []).map((s) => `${s.name} ${s.desc}`),
          ...(p.takeaways || [])
        ]
          .join(' ')
          .toLowerCase();
        return haystack.includes(q);
      });
    }
    if (selectedCategory === 'All') return CASE_STUDIES;
    return CASE_STUDIES.filter((p) => p.category === selectedCategory);
  }, [selectedCategory, searchQuery]);

  const hasActiveFilters = selectedCategory !== 'All' || Boolean(searchQuery.trim());

  const resetFilters = () => {
    onSelectCategory('All');
    setSearchQuery('');
  };

  return (
    <div key="projects" className="stack-lg page-transition">
      <div className="stack-md">
        <div className="page-header" style={{ paddingBottom: '1rem' }}>
          <div>
            <span className="eyebrow">Complete Portfolio Directory</span>
            <h1 className="page-title">
              Product Builds, AI Pipelines &amp; Strategic Case Studies ({filteredProjects.length})
            </h1>
            <p className="text-muted" style={{ fontSize: '0.88rem', marginTop: '0.25rem' }}>
              Select any project card to review the executive summary, solution architecture, go-to-market plan, and financial model.
            </p>
          </div>
        </div>

        <div className="projects-controls">
          <div
            ref={filterTrackRef}
            className="projects-filter-pills filter-bar sliding-pill-track sliding-pill-track-emerald"
            role="tablist"
            aria-label="Filter projects by category"
          >
            <span className="sliding-pill-indicator" style={filterPillStyle} aria-hidden="true" />
            {CATEGORIES.map((cat) => (
              <button
                type="button"
                role="tab"
                aria-selected={selectedCategory === cat}
                key={cat}
                onClick={() => {
                  setSearchQuery('');
                  onSelectCategory(cat);
                }}
                className={`nav-tab projects-filter-tab ${selectedCategory === cat ? 'active' : ''}`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="projects-search-wrap">
            <Search size={14} className="projects-search-icon" aria-hidden="true" />
            <input
              id="projects-search"
              name="projects-search"
              type="search"
              autoComplete="off"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search projects, skills, or tools…"
              aria-label="Search projects and case studies"
              className="projects-search-input"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="projects-search-clear"
                aria-label="Clear search"
              >
                <X size={13} />
              </button>
            )}
          </div>
        </div>
      </div>

      {filteredProjects.length === 0 ? (
        <div className="card stack-sm" style={{ alignItems: 'center', textAlign: 'center', padding: '2.5rem 1.5rem' }}>
          <p style={{ fontWeight: 700, fontSize: '1.05rem' }}>No matching projects found</p>
          <p className="text-muted" style={{ fontSize: '0.9rem' }}>
            Try another keyword or clear your active filters to view all {CASE_STUDIES.length} case studies.
          </p>
          {hasActiveFilters && (
            <button type="button" onClick={resetFilters} className="btn btn-outline" style={{ marginTop: '0.4rem' }}>
              Reset Filters
            </button>
          )}
        </div>
      ) : (
        <div key={selectedCategory} className="grid-2 stagger-grid">
          {filteredProjects.map((study, idx) => (
            <article
              key={study.id}
              data-reveal=""
              style={{ '--reveal-delay': `${(idx % 4) * 70}ms` }}
              role="button"
              tabIndex={0}
              aria-label={`Open case study: ${study.title}`}
              onClick={() => {
                onHoverCaseStudy?.(null);
                onOpenCaseStudy(study);
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onHoverCaseStudy?.(null);
                  onOpenCaseStudy(study);
                }
              }}
              className="card card-interactive spotlight-card project-card"
            >
              {study.visual && (
                <div
                  className="project-card-cover media-expand"
                  style={{ viewTransitionName: `project-cover-${study.id}` }}
                >
                  <img
                    src={study.visual.coverSrc || study.visual.src}
                    alt={study.visual.alt}
                    loading="lazy"
                    decoding="async"
                  />
                  <span className="badge project-card-badge">{study.category}</span>
                  {study.artifacts?.[0]?.src ? (
                    <a
                      href={study.artifacts[0].src}
                      target="_blank"
                      rel="noreferrer"
                      onClick={(e) => {
                        e.stopPropagation();
                        trackEvent('pdf', study.id);
                      }}
                      onKeyDown={(e) => e.stopPropagation()}
                      className="project-card-artifact-pill"
                      aria-label={`Open full PDF report for ${study.title}`}
                      title={`Open full PDF report (${study.artifacts[0].pages} pages)`}
                    >
                      <FileText size={12} />
                      <span>PDF Report</span>
                      <ExternalLink size={11} />
                    </a>
                  ) : study.liveUrl ? (
                    <a
                      href={study.liveUrl}
                      target="_blank"
                      rel="noreferrer"
                      onClick={(e) => {
                        e.stopPropagation();
                        trackEvent('outbound', study.id);
                      }}
                      onKeyDown={(e) => e.stopPropagation()}
                      className="project-card-artifact-pill"
                      aria-label={`${study.liveUrlLabel || 'Open live project'} for ${study.title}`}
                      title={study.liveUrlLabel || 'Open live project'}
                    >
                      <Globe size={12} />
                      <span>{study.liveUrlLabel === 'Open Live App' ? 'Live App' : 'Live Link'}</span>
                      <ExternalLink size={11} />
                    </a>
                  ) : null}
                </div>
              )}

              <div className="project-card-body">
                <div className="stack-md">
                  <div className="flex-between" style={{ gap: '0.5rem' }}>
                    <div className="btn-row" style={{ gap: '0.45rem' }}>
                      {study.projectType && (
                        <span className="tag font-mono" style={{ fontSize: '0.68rem', padding: '0.16rem 0.5rem' }}>
                          {study.projectType}
                        </span>
                      )}
                      <span className="text-muted font-mono" style={{ fontSize: '0.75rem' }}>
                        {study.organization}
                      </span>
                    </div>
                    <span className="text-muted font-mono" style={{ fontSize: '0.75rem' }}>
                      {study.date}
                    </span>
                  </div>

                  <div>
                    <h2 style={{ fontSize: '1.2rem', fontWeight: 700, lineHeight: 1.32 }}>{study.title}</h2>
                    <p className="text-muted" style={{ fontSize: '0.86rem', marginTop: '0.28rem', lineHeight: 1.5 }}>
                      {study.subtitle}
                    </p>
                  </div>

                  <p className="text-secondary line-clamp-3" style={{ fontSize: '0.91rem', lineHeight: 1.62 }}>
                    {study.summary}
                  </p>

                  <div className="stats-grid">
                    {study.heroStats.map((st, i) => (
                      <div key={i} className="subcard" style={{ padding: '0.7rem 0.8rem' }}>
                        <div className="text-muted" style={{ fontSize: '0.72rem' }}>{st.label}</div>
                        <div className="font-mono" style={{ fontSize: '0.82rem', fontWeight: 700, marginTop: '0.2rem' }}>
                          {st.value}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="divider-top flex-between" style={{ fontSize: '0.84rem', gap: '0.75rem', marginTop: '1.25rem' }}>
                  <span className="text-muted" style={{ minWidth: 0 }}>
                    Role: <strong style={{ color: 'var(--text-main)' }}>{study.role}</strong>
                  </span>
                  <span className="text-accent" style={{ fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: '0.25rem', flexShrink: 0 }}>
                    Open Case Study <ChevronRight size={15} className="icon-shift" />
                  </span>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
