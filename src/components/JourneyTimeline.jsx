import React, { useState } from 'react';
import {
  Briefcase,
  GraduationCap,
  Heart,
  ChevronLeft,
  ChevronRight,
  Sparkles,
  Calendar
} from 'lucide-react';

// Axis range: Aug 2019 -> Jun 2027 (in continuous months)
const AXIS_START_MONTHS = 2019 * 12 + 7; // Aug 2019 (0-indexed month 7)
const AXIS_END_MONTHS = 2027 * 12 + 5; // Jun 2027
const AXIS_TOTAL_MONTHS = AXIS_END_MONTHS - AXIS_START_MONTHS;

const AXIS_YEARS = [2020, 2021, 2022, 2023, 2024, 2025, 2026, 2027];

// Compute "Today" once outside render to stay pure
const NOW = new Date();
const TODAY_MONTHS = Math.min(
  AXIS_END_MONTHS - 1,
  Math.max(AXIS_START_MONTHS + 1, NOW.getFullYear() * 12 + NOW.getMonth() + NOW.getDate() / 30)
);
const TODAY_LABEL = NOW.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
const TODAY_PCT = ((TODAY_MONTHS - AXIS_START_MONTHS) / AXIS_TOTAL_MONTHS) * 100;

function parseYmToMonths(ym) {
  if (ym === 'present') return TODAY_MONTHS;
  const [y, m] = String(ym).split('-').map(Number);
  return y * 12 + ((m || 1) - 1);
}

function getBarGeometry(item) {
  const startM = parseYmToMonths(item.start);
  const rawEndM = parseYmToMonths(item.end);
  const endM = Math.max(startM + 1.5, rawEndM);

  const leftPct = Math.max(0, ((startM - AXIS_START_MONTHS) / AXIS_TOTAL_MONTHS) * 100);
  const rightPct = Math.min(100, ((endM - AXIS_START_MONTHS) / AXIS_TOTAL_MONTHS) * 100);
  // Enforce a comfortable clickable minimum width for short 2-month internships/workshops
  const widthPct = Math.max(5.5, rightPct - leftPct);

  // If the bar extends past Today (e.g. NC State M.E.M. ending May 2027), compute completed %
  const extendsFuture = item.end !== 'present' && rawEndM > TODAY_MONTHS;
  const completedPct = extendsFuture
    ? Math.min(100, Math.max(12, ((TODAY_MONTHS - startM) / (rawEndM - startM)) * 100))
    : 100;

  return { leftPct, widthPct, extendsFuture, completedPct };
}

const LANES = [
  { id: 'experience', label: 'Work Experience', icon: Briefcase, cls: 'track-experience' },
  { id: 'education', label: 'Education', icon: GraduationCap, cls: 'track-education' },
  { id: 'leadership', label: 'Leadership', icon: Heart, cls: 'track-leadership' }
];

const TRACK_META = {
  experience: LANES[0],
  education: LANES[1],
  leadership: LANES[2]
};

export default function JourneyTimeline({
  items,
  onViewFullResume,
  onAskAboutStory
}) {
  const [activeTrack, setActiveTrack] = useState('all');
  const [selectedId, setSelectedId] = useState('ncsu-edu');

  const currentItems = items.filter((i) => i.isCurrent);
  const visibleLanes = activeTrack === 'all' ? LANES : LANES.filter((l) => l.id === activeTrack);
  const visibleItems = activeTrack === 'all' ? items : items.filter((i) => i.track === activeTrack);

  const activeIdx = Math.max(
    0,
    visibleItems.findIndex((i) => i.id === selectedId)
  );
  const current = visibleItems[activeIdx] || visibleItems[0];

  const handleTrackChange = (trackId) => {
    setActiveTrack(trackId);
    const nextList = trackId === 'all' ? items : items.filter((i) => i.track === trackId);
    const preferred =
      nextList.find((i) => i.isCurrent) || nextList[nextList.length - 1] || nextList[0];
    if (preferred) setSelectedId(preferred.id);
  };

  const stepMilestone = (delta) => {
    const nextIdx = Math.min(visibleItems.length - 1, Math.max(0, activeIdx + delta));
    if (visibleItems[nextIdx]) {
      setSelectedId(visibleItems[nextIdx].id);
    }
  };

  if (!current) return null;

  const CurrentMeta = TRACK_META[current.track] || TRACK_META.experience;
  const CurrentIcon = CurrentMeta.icon;

  return (
    <section className="stack-md">
      <div className="flex-between">
        <div>
          <span className="eyebrow">Interactive Time-Span Roadmap • 2019 – 2027</span>
          <h2 className="section-title">My Journey: Past Milestones &amp; Where I Am Today</h2>
        </div>

        <div className="btn-row filter-bar" style={{ gap: '0.4rem' }}>
          {[
            { id: 'all', label: `All Tracks (${items.length})` },
            { id: 'experience', label: `Experience (${items.filter((i) => i.track === 'experience').length})`, icon: Briefcase },
            { id: 'education', label: `Education (${items.filter((i) => i.track === 'education').length})`, icon: GraduationCap },
            { id: 'leadership', label: `Leadership (${items.filter((i) => i.track === 'leadership').length})`, icon: Heart }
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

      <div className="card gantt-shell stack-md">
        {/* Active As Of Today Strip */}
        <div className="gantt-active-bar">
          <div className="gantt-active-label">
            <span className="ai-live-dot" aria-hidden="true" />
            <span className="font-mono">Active Today ({TODAY_LABEL}):</span>
          </div>
          <div className="btn-row" style={{ gap: '0.45rem' }}>
            {currentItems.map((item) => {
              const meta = TRACK_META[item.track];
              const isSelected = item.id === current.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    if (activeTrack !== 'all' && activeTrack !== item.track) {
                      setActiveTrack('all');
                    }
                    setSelectedId(item.id);
                  }}
                  className={`gantt-active-chip ${meta.cls} ${isSelected ? 'is-selected' : ''}`}
                >
                  <span className={`htimeline-swatch ${meta.cls}`} />
                  <span>{item.shortTitle}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Horizontal Time-Period Gantt Chart */}
        <div className="gantt-scroll">
          <div className="gantt-board">
            {/* Year Axis Header */}
            <div className="gantt-axis-row">
              <div className="gantt-lane-head-spacer text-muted font-mono">TRACK</div>
              <div className="gantt-axis-track">
                {AXIS_YEARS.map((yr) => {
                  const pct = (((yr * 12) - AXIS_START_MONTHS) / AXIS_TOTAL_MONTHS) * 100;
                  return (
                    <span
                      key={yr}
                      className="gantt-year-tick font-mono"
                      style={{ left: `${pct}%` }}
                    >
                      {yr}
                    </span>
                  );
                })}
                <span
                  className="gantt-today-pill font-mono"
                  style={{ left: `${TODAY_PCT}%` }}
                  title={`Current date: ${TODAY_LABEL}`}
                >
                  TODAY
                </span>
              </div>
            </div>

            {/* Swimlanes */}
            <div className="gantt-lanes">
              {visibleLanes.map((lane) => {
                const LaneIcon = lane.icon;
                const laneItems = items.filter((i) => i.track === lane.id);
                const maxRow = laneItems.reduce((acc, i) => Math.max(acc, i.laneRow || 0), 0);
                const rowCount = maxRow + 1;

                return (
                  <div key={lane.id} className="gantt-lane-row">
                    <div className="gantt-lane-label">
                      <span className={`htimeline-swatch ${lane.cls}`} />
                      <LaneIcon size={14} className="text-muted" />
                      <span>{lane.label}</span>
                    </div>

                    <div
                      className="gantt-lane-track"
                      style={{ height: `${rowCount * 42 + 12}px` }}
                    >
                      {/* Subtle vertical year gridlines */}
                      {AXIS_YEARS.map((yr) => {
                        const pct = (((yr * 12) - AXIS_START_MONTHS) / AXIS_TOTAL_MONTHS) * 100;
                        return (
                          <span
                            key={yr}
                            className="gantt-gridline"
                            style={{ left: `${pct}%` }}
                            aria-hidden="true"
                          />
                        );
                      })}

                      {/* Live vertical TODAY indicator */}
                      <span
                        className="gantt-today-line"
                        style={{ left: `${TODAY_PCT}%` }}
                        aria-hidden="true"
                      />

                      {/* Time-period bars */}
                      {laneItems.map((item) => {
                        const { leftPct, widthPct, extendsFuture, completedPct } = getBarGeometry(item);
                        const isSelected = item.id === current.id;
                        const topPx = (item.laneRow || 0) * 42 + 6;
                        const isNarrow = widthPct < 10;

                        return (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() => setSelectedId(item.id)}
                            title={`${item.title} (${item.period})`}
                            className={`gantt-bar ${lane.cls} ${isSelected ? 'is-selected' : ''} ${item.isCurrent ? 'is-current' : ''} ${extendsFuture ? 'is-projected' : ''}`}
                            style={{
                              left: `${leftPct}%`,
                              width: `${widthPct}%`,
                              top: `${topPx}px`
                            }}
                          >
                            {extendsFuture && (
                              <span
                                className="gantt-bar-progress"
                                style={{ width: `${completedPct}%` }}
                                aria-hidden="true"
                              />
                            )}
                            <span className="gantt-bar-content">
                              {item.isCurrent && <span className="gantt-bar-pulse" aria-hidden="true" />}
                              <span className="gantt-bar-text">
                                {isNarrow ? item.shortTitle.split(' ')[0] : item.shortTitle}
                              </span>
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Selected Period Detail Spotlight */}
        <article key={current.id} className={`subcard htimeline-spotlight ${CurrentMeta.cls} modal-tab-panel`}>
          <div className="flex-between">
            <div className="btn-row" style={{ gap: '0.5rem' }}>
              <span className={`htimeline-track-pill ${CurrentMeta.cls}`}>
                <CurrentIcon size={13} />
                {current.trackLabel}
              </span>
              <span className="badge font-mono">
                <Calendar size={12} />
                {current.period}
              </span>
              {current.isCurrent ? (
                <span className="gantt-status-live font-mono">
                  <span className="ai-live-dot" aria-hidden="true" />
                  Current • {current.duration}
                </span>
              ) : (
                <span className="tag font-mono" style={{ fontSize: '0.73rem' }}>
                  Completed • {current.duration}
                </span>
              )}
            </div>

            <div className="btn-row" style={{ gap: '0.35rem' }}>
              <span className="text-muted font-mono" style={{ fontSize: '0.74rem', marginRight: '0.2rem' }}>
                {activeIdx + 1} / {visibleItems.length}
              </span>
              <button
                type="button"
                onClick={() => stepMilestone(-1)}
                disabled={activeIdx === 0}
                className="theme-btn"
                aria-label="Previous milestone"
                style={{ padding: '0.35rem', opacity: activeIdx === 0 ? 0.35 : 1 }}
              >
                <ChevronLeft size={15} />
              </button>
              <button
                type="button"
                onClick={() => stepMilestone(1)}
                disabled={activeIdx === visibleItems.length - 1}
                className="theme-btn"
                aria-label="Next milestone"
                style={{ padding: '0.35rem', opacity: activeIdx === visibleItems.length - 1 ? 0.35 : 1 }}
              >
                <ChevronRight size={15} />
              </button>
            </div>
          </div>

          <div>
            <h3 className="timeline-title">{current.title}</h3>
            <div className="text-muted" style={{ fontSize: '0.86rem', marginTop: '0.2rem' }}>
              {current.org}
            </div>
          </div>

          <p className="text-secondary timeline-story">{current.story}</p>

          <div className="btn-row" style={{ gap: '0.45rem', paddingTop: '0.2rem' }}>
            {current.highlights.map((hl, idx) => (
              <span key={idx} className="tag font-mono" style={{ fontSize: '0.75rem' }}>
                {hl}
              </span>
            ))}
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
                "Tell me about Nitin's turning point at Amdocs, his Malaysia leadership story, and what he's currently working on at NC State."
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
