import React, { useState, useRef } from 'react';
import {
  Briefcase,
  GraduationCap,
  Heart,
  ChevronLeft,
  ChevronRight,
  Sparkles
} from 'lucide-react';

const TRACK_META = {
  experience: { label: 'Experience', icon: Briefcase, cls: 'track-experience' },
  education: { label: 'Education', icon: GraduationCap, cls: 'track-education' },
  leadership: { label: 'Leadership', icon: Heart, cls: 'track-leadership' }
};

export default function JourneyTimeline({
  items,
  onViewFullResume,
  onAskAboutStory
}) {
  const [activeTrack, setActiveTrack] = useState('all');
  const [selectedId, setSelectedId] = useState('amdocs-exp');
  const railRef = useRef(null);

  const counts = {
    all: items.length,
    experience: items.filter((i) => i.track === 'experience').length,
    education: items.filter((i) => i.track === 'education').length,
    leadership: items.filter((i) => i.track === 'leadership').length
  };

  const visibleItems =
    activeTrack === 'all' ? items : items.filter((i) => i.track === activeTrack);

  const activeIdx = Math.max(
    0,
    visibleItems.findIndex((i) => i.id === selectedId)
  );
  const current = visibleItems[activeIdx] || visibleItems[0];

  const handleTrackChange = (trackId) => {
    setActiveTrack(trackId);
    const nextList = trackId === 'all' ? items : items.filter((i) => i.track === trackId);
    const preferred =
      nextList.find((i) => i.accent) || nextList[nextList.length - 1] || nextList[0];
    if (preferred) setSelectedId(preferred.id);
  };

  const stepMilestone = (delta) => {
    const nextIdx = Math.min(visibleItems.length - 1, Math.max(0, activeIdx + delta));
    const nextItem = visibleItems[nextIdx];
    if (nextItem) {
      setSelectedId(nextItem.id);
      const nodeEl = railRef.current?.querySelector(`[data-node-id="${nextItem.id}"]`);
      nodeEl?.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
    }
  };

  if (!current) return null;

  const CurrentTrackMeta = TRACK_META[current.track] || TRACK_META.experience;
  const CurrentTrackIcon = CurrentTrackMeta.icon;

  return (
    <section className="stack-md">
      <div className="flex-between">
        <div>
          <span className="eyebrow">My Journey • Interactive Timeline</span>
          <h2 className="section-title">Experience, Education &amp; Leadership</h2>
        </div>

        <div className="btn-row filter-bar" style={{ gap: '0.4rem' }}>
          {[
            { id: 'all', label: `All (${counts.all})` },
            { id: 'experience', label: `Experience (${counts.experience})`, icon: Briefcase },
            { id: 'education', label: `Education (${counts.education})`, icon: GraduationCap },
            { id: 'leadership', label: `Leadership (${counts.leadership})`, icon: Heart }
          ].map((f) => {
            const Icon = f.icon;
            return (
              <button
                key={f.id}
                type="button"
                onClick={() => handleTrackChange(f.id)}
                className={`nav-tab ${activeTrack === f.id ? 'active' : ''}`}
                style={{ border: '1px solid var(--border-color)' }}
              >
                {Icon && <Icon size={14} />}
                <span>{f.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="card htimeline-shell stack-md">
        {/* Track Legend + Prev/Next Controls */}
        <div className="flex-between">
          <div className="htimeline-legend">
            <span className="htimeline-legend-item">
              <span className="htimeline-swatch track-experience" /> Experience
            </span>
            <span className="htimeline-legend-item">
              <span className="htimeline-swatch track-education" /> Education
            </span>
            <span className="htimeline-legend-item">
              <span className="htimeline-swatch track-leadership" /> Leadership
            </span>
          </div>

          <div className="btn-row" style={{ gap: '0.4rem' }}>
            <span className="text-muted font-mono" style={{ fontSize: '0.76rem', marginRight: '0.25rem' }}>
              {activeIdx + 1} / {visibleItems.length}
            </span>
            <button
              type="button"
              onClick={() => stepMilestone(-1)}
              disabled={activeIdx === 0}
              className="theme-btn"
              aria-label="Previous milestone"
              style={{ opacity: activeIdx === 0 ? 0.4 : 1 }}
            >
              <ChevronLeft size={16} />
            </button>
            <button
              type="button"
              onClick={() => stepMilestone(1)}
              disabled={activeIdx === visibleItems.length - 1}
              className="theme-btn"
              aria-label="Next milestone"
              style={{ opacity: activeIdx === visibleItems.length - 1 ? 0.4 : 1 }}
            >
              <ChevronRight size={16} />
            </button>
          </div>
        </div>

        {/* Horizontal Interactive Rail */}
        <div ref={railRef} className="htimeline-rail" role="tablist" aria-label="Journey milestones">
          <div className="htimeline-nodes">
            {visibleItems.map((item) => {
              const meta = TRACK_META[item.track] || TRACK_META.experience;
              const isSelected = item.id === current.id;
              return (
                <button
                  key={item.id}
                  data-node-id={item.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setSelectedId(item.id)}
                  className={`htimeline-node ${meta.cls} ${isSelected ? 'is-selected' : ''}`}
                >
                  <span className="htimeline-date font-mono">{item.shortDate}</span>
                  <span className="htimeline-dot-wrap" aria-hidden="true">
                    <span className="htimeline-dot" />
                  </span>
                  <span className="htimeline-label">{item.shortTitle}</span>
                  <span className="htimeline-subtag">{item.trackLabel}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Focused Spotlight Story Card */}
        <article key={current.id} className={`subcard htimeline-spotlight ${CurrentTrackMeta.cls} modal-tab-panel`}>
          <div className="flex-between">
            <div className="btn-row" style={{ gap: '0.5rem' }}>
              <span className={`htimeline-track-pill ${CurrentTrackMeta.cls}`}>
                <CurrentTrackIcon size={13} />
                {current.trackLabel}
              </span>
              <span className="badge font-mono">{current.period}</span>
              <span className="eyebrow" style={{ marginBottom: 0 }}>{current.chapter}</span>
            </div>
          </div>

          <div>
            <h3 className="timeline-title">{current.title}</h3>
            <div className="text-muted" style={{ fontSize: '0.86rem', marginTop: '0.2rem' }}>
              {current.org}
            </div>
          </div>

          <p className="text-secondary timeline-story">{current.story}</p>

          <div className="flex-between" style={{ paddingTop: '0.25rem' }}>
            <div className="btn-row" style={{ gap: '0.45rem' }}>
              {current.highlights.map((hl, idx) => (
                <span key={idx} className="tag font-mono" style={{ fontSize: '0.75rem' }}>
                  {hl}
                </span>
              ))}
            </div>
          </div>
        </article>

        {/* Bottom Actions */}
        <div className="timeline-footer-bar">
          <button type="button" onClick={onViewFullResume} className="btn btn-outline">
            Full Experience, Education &amp; Skills View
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
      </div>
    </section>
  );
}
