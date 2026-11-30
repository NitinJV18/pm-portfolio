import React, { useState } from 'react';
import { ChevronRight, Sparkles } from 'lucide-react';

const FILTERS = [
  { id: 'all', label: 'Full Story' },
  { id: 'career', label: 'Career & Engineering' },
  { id: 'leadership', label: 'Culture & Leadership' },
  { id: 'education', label: 'Education' }
];

export default function JourneyTimeline({
  items,
  onViewFullResume,
  onAskAboutStory
}) {
  const [filter, setFilter] = useState('all');

  const visibleItems =
    filter === 'all' ? items : items.filter((item) => item.tracks.includes(filter));

  return (
    <section className="stack-md">
      <div className="flex-between">
        <div>
          <span className="eyebrow">My Story &amp; Journey</span>
          <h2 className="section-title">From Building Software to Leading for Global Impact</h2>
        </div>

        <div className="btn-row filter-bar" style={{ gap: '0.4rem' }}>
          {FILTERS.map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setFilter(f.id)}
              className={`nav-tab ${filter === f.id ? 'active' : ''}`}
              style={{ border: '1px solid var(--border-color)' }}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      <div key={filter} className="timeline-track stagger-grid">
        {visibleItems.map((item) => (
          <article
            key={item.id}
            className={`timeline-item ${item.accent ? 'timeline-item-accent' : ''}`}
          >
            <div className="timeline-node" aria-hidden="true">
              <span className="timeline-dot" />
            </div>

            <div className="card timeline-card stack-sm">
              <div className="flex-between">
                <div className="btn-row" style={{ gap: '0.45rem' }}>
                  <span className="badge font-mono">{item.period}</span>
                  <span className="eyebrow" style={{ marginBottom: 0 }}>{item.chapter}</span>
                </div>
                <span className="tag" style={{ fontSize: '0.73rem' }}>{item.tag}</span>
              </div>

              <div>
                <h3 className="timeline-title">{item.title}</h3>
                <div className="text-muted" style={{ fontSize: '0.84rem', marginTop: '0.15rem' }}>
                  {item.org}
                </div>
              </div>

              <p className="text-secondary timeline-story">{item.story}</p>

              <div className="btn-row" style={{ gap: '0.4rem', paddingTop: '0.2rem' }}>
                {item.highlights.map((hl, idx) => (
                  <span key={idx} className="tag font-mono" style={{ fontSize: '0.73rem' }}>
                    {hl}
                  </span>
                ))}
              </div>
            </div>
          </article>
        ))}
      </div>

      <div className="timeline-footer-bar">
        <button type="button" onClick={onViewFullResume} className="btn btn-outline">
          Read Full Resume, Coursework &amp; Skills
          <ChevronRight size={15} className="icon-shift" />
        </button>
        <button
          type="button"
          onClick={() =>
            onAskAboutStory?.(
              "Tell me about Nitin's turning point at Amdocs, his Malaysia leadership story, and what values drive him."
            )
          }
          className="btn btn-ai"
        >
          <Sparkles size={15} />
          Ask AI About My Story
        </button>
      </div>
    </section>
  );
}
