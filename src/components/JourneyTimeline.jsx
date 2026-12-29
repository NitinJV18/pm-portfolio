import React, { useRef, useState } from 'react';
import {
  Briefcase,
  GraduationCap,
  Heart,
  ChevronLeft,
  ChevronRight,
  Sparkles,
  Calendar,
  GitBranch
} from 'lucide-react';
import { useSlidingIndicator } from '../hooks/useSlidingIndicator';

// Axis spans Aug 2019 -> Jun 2027 mapped onto SVG X [44..956]
const AXIS_START_MONTHS = 2019 * 12 + 7; // Aug 2019
const AXIS_END_MONTHS = 2027 * 12 + 5; // Jun 2027
const AXIS_TOTAL_MONTHS = AXIS_END_MONTHS - AXIS_START_MONTHS;
const X_MIN = 44;
const X_MAX = 956;
const AXIS_YEARS = [2020, 2021, 2022, 2023, 2024, 2025, 2026, 2027];

// Horizontal branch Y coordinates (like a rotated Git branch / metro graph)
const Y_EDU = 72; // Top branch (Sky - Education)
const Y_MAIN = 144; // Center main spine (Teal - Work Experience)
const Y_LEAD = 212; // Bottom branch (Amber - Leadership)
const Y_SUB = 254; // Sub-branch off Leadership (Shelton Center)

const NOW = new Date();
const TODAY_MONTHS = Math.min(
  AXIS_END_MONTHS - 1,
  Math.max(AXIS_START_MONTHS + 1, NOW.getFullYear() * 12 + NOW.getMonth() + NOW.getDate() / 30)
);
const TODAY_LABEL = NOW.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });

function parseYmToMonths(ym) {
  if (ym === 'present') return TODAY_MONTHS;
  const [y, m] = String(ym).split('-').map(Number);
  return y * 12 + ((m || 1) - 1);
}

function monthsToX(m) {
  const ratio = Math.min(1, Math.max(0, (m - AXIS_START_MONTHS) / AXIS_TOTAL_MONTHS));
  return +(X_MIN + ratio * (X_MAX - X_MIN)).toFixed(1);
}

const TODAY_X = monthsToX(TODAY_MONTHS);

function sCurve(x1, y1, x2, y2) {
  const dx = (x2 - x1) * 0.55;
  return `M ${x1} ${y1} C ${x1 + dx} ${y1}, ${x2 - dx} ${y2}, ${x2} ${y2}`;
}

function buildBranchGeometry(item) {
  const xStart = monthsToX(parseYmToMonths(item.start));
  const rawEndMonths = parseYmToMonths(item.end);
  const xEnd = monthsToX(rawEndMonths);
  const extendsFuture = item.end !== 'present' && rawEndMonths > TODAY_MONTHS;
  const xSolidEnd = extendsFuture ? TODAY_X : xEnd;

  if (item.track === 'experience') {
    const xMid = +((xStart + xSolidEnd) / 2).toFixed(1);
    const labelAbove = item.id !== 'ecbee-exp';
    return {
      y: Y_MAIN,
      xStart,
      xEnd: xSolidEnd,
      xMid,
      extendsFuture: false,
      solidPath: `M ${xStart} ${Y_MAIN} L ${Math.max(xStart + 10, xSolidEnd)} ${Y_MAIN}`,
      futurePath: null,
      nodes: [
        { x: xStart, y: Y_MAIN, kind: 'start' },
        { x: Math.max(xStart + 10, xSolidEnd), y: Y_MAIN, kind: item.isCurrent ? 'head' : 'end' }
      ],
      labelX: xMid,
      labelY: labelAbove ? Y_MAIN - 17 : Y_MAIN + 26
    };
  }

  if (item.laneRow === 1) {
    if (item.id === 'malaysia-forum') {
      const xNode = xStart;
      const xOut = xNode - 24;
      const xMerge = xNode + 22;
      const curveOut = sCurve(xOut, Y_MAIN, xNode, Y_SUB);
      const curveIn = sCurve(xNode, Y_SUB, xMerge, Y_LEAD);
      return {
        y: Y_SUB,
        xStart: xNode,
        xEnd: xNode,
        xMid: xNode,
        extendsFuture: false,
        solidPath: `${curveOut} ${curveIn.replace(/^M [^ ]+ [^ ]+ /, '')}`,
        futurePath: null,
        nodes: [{ x: xNode, y: Y_SUB, kind: 'milestone' }],
        labelX: xNode - 8,
        labelY: Y_SUB + 22
      };
    }

    const xBranchStart = xStart - 16;
    const xBranchEnd = Math.max(xEnd, xStart + 26);
    const xMergeEnd = xBranchEnd + 16;
    const xMid = +((xStart + xBranchEnd) / 2).toFixed(1);
    const curveOut = sCurve(xBranchStart, Y_LEAD, xStart, Y_SUB);
    const curveIn = sCurve(xBranchEnd, Y_SUB, xMergeEnd, Y_LEAD);
    return {
      y: Y_SUB,
      xStart,
      xEnd: xBranchEnd,
      xMid,
      extendsFuture: false,
      solidPath: `${curveOut} L ${xBranchEnd} ${Y_SUB} ${curveIn.replace(/^M [^ ]+ [^ ]+ /, '')}`,
      futurePath: null,
      nodes: [{ x: xMid, y: Y_SUB, kind: 'milestone' }],
      labelX: xMid,
      labelY: Y_SUB + 22
    };
  }

  const yLane = item.track === 'education' ? Y_EDU : Y_LEAD;
  const bend = Math.min(26, Math.max(14, (xSolidEnd - xStart) * 0.16));
  const xFlatStart = +(xStart + bend).toFixed(1);
  const xFlatEnd = item.isCurrent ? xSolidEnd : +(xSolidEnd - bend).toFixed(1);

  const outCurve = sCurve(xStart, Y_MAIN, xFlatStart, yLane);
  let solidPath = `${outCurve} L ${xFlatEnd} ${yLane}`;

  if (!item.isCurrent) {
    const inCurve = sCurve(xFlatEnd, yLane, xSolidEnd, Y_MAIN);
    solidPath += ` ${inCurve.replace(/^M [^ ]+ [^ ]+ /, '')}`;
  }

  const futurePath = extendsFuture ? `M ${TODAY_X} ${yLane} L ${xEnd} ${yLane}` : null;

  const nodes = [
    { x: xFlatStart, y: yLane, kind: 'start' },
    {
      x: item.isCurrent ? TODAY_X : xFlatEnd,
      y: yLane,
      kind: item.isCurrent ? 'head' : 'end'
    }
  ];

  const xMid = +((xFlatStart + (extendsFuture ? xEnd : xFlatEnd)) / 2).toFixed(1);
  const labelY =
    item.track === 'education'
      ? yLane - 18
      : item.id === 'ministry-lead'
        ? yLane - 16
        : yLane + 25;

  const labelX = item.id === 'ministry-lead' ? xMid + 14 : xMid;

  return {
    y: yLane,
    xStart,
    xEnd,
    xMid,
    extendsFuture,
    solidPath,
    futurePath,
    nodes,
    labelX,
    labelY
  };
}

const TRACK_META = {
  experience: {
    label: 'Work Experience',
    short: 'Experience',
    icon: Briefcase,
    cls: 'track-experience',
    color: '#14b8a6'
  },
  education: {
    label: 'Education',
    short: 'Education',
    icon: GraduationCap,
    cls: 'track-education',
    color: '#38bdf8'
  },
  leadership: {
    label: 'Leadership',
    short: 'Leadership',
    icon: Heart,
    cls: 'track-leadership',
    color: '#f59e0b'
  }
};

export default function JourneyTimeline({
  items,
  onViewFullResume,
  onAskAboutStory
}) {
  const [activeTrack, setActiveTrack] = useState('all');
  const [selectedId, setSelectedId] = useState('ncsu-edu');
  const filterTrackRef = useRef(null);
  const filterPillStyle = useSlidingIndicator(filterTrackRef, activeTrack);

  const currentItems = items.filter((i) => i.isCurrent);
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
  const selectedGeom = buildBranchGeometry(current);

  const filterOptions = [
    { id: 'all', label: `All (${items.length})` },
    { id: 'experience', label: `Experience (${items.filter((i) => i.track === 'experience').length})`, icon: Briefcase },
    { id: 'education', label: `Education (${items.filter((i) => i.track === 'education').length})`, icon: GraduationCap },
    { id: 'leadership', label: `Leadership (${items.filter((i) => i.track === 'leadership').length})`, icon: Heart }
  ];

  return (
    <div className="roadmap-root">
      {/* Uniform Editorial Header + Sliding Pill Filter Dock */}
      <div className="editorial-section-head">
        <div>
          <span className="section-kicker font-mono">
            <GitBranch size={12} style={{ display: 'inline', verticalAlign: '-1px', marginRight: '0.35rem' }} />
            Career &amp; Leadership Roadmap · 2019 – 2027
          </span>
          <h2 className="editorial-heading">Career Progression &amp; Current Focus</h2>
        </div>

        <div
          ref={filterTrackRef}
          className="roadmap-filter-dock filter-bar sliding-pill-track sliding-pill-track-emerald"
          role="tablist"
          aria-label="Filter timeline by track"
        >
          <span className="sliding-pill-indicator" style={filterPillStyle} aria-hidden="true" />
          {filterOptions.map((f) => {
            const Icon = f.icon;
            return (
              <button
                key={f.id}
                type="button"
                role="tab"
                aria-selected={activeTrack === f.id}
                onClick={() => handleTrackChange(f.id)}
                className={`nav-tab roadmap-filter-tab ${activeTrack === f.id ? 'active' : ''}`}
              >
                {Icon && <Icon size={13} aria-hidden="true" />}
                <span>{f.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Single Seamless Architectural Surface (No Nested Boxes-in-Boxes) */}
      <div className={`roadmap-surface spotlight-card ${CurrentMeta.cls}`}>
        {/* Top Hairline Strip: Active Today */}
        <div className="roadmap-active-strip">
          <div className="roadmap-active-label">
            <span className="ai-live-dot" aria-hidden="true" />
            <span className="font-mono">Active Today ({TODAY_LABEL})</span>
          </div>
          <div className="roadmap-active-chips">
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
                  className={`roadmap-active-chip ${meta.cls} ${isSelected ? 'is-selected' : ''}`}
                >
                  <span className={`htimeline-swatch ${meta.cls}`} />
                  <span>{item.shortTitle}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Open-Canvas Interactive Git-Branch SVG */}
        <div className="roadmap-canvas-scroll">
          <svg
            viewBox="0 0 1000 292"
            className="gitgraph-svg"
            role="img"
            aria-label="Horizontal git-branch timeline of Nitin Jeremiah Vedanand's education, work experience, and leadership from 2019 to 2027"
          >
            <defs>
              <linearGradient id="roadmapBeam" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={CurrentMeta.color} stopOpacity="0.22" />
                <stop offset="100%" stopColor={CurrentMeta.color} stopOpacity="0" />
              </linearGradient>
              <filter id="branchGlow" x="-20%" y="-40%" width="140%" height="180%">
                <feGaussianBlur stdDeviation="4" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>

            {/* Subtle Vertical Tether Beam Linking Selected Node to Detail Panel Below */}
            <rect
              x={selectedGeom.xMid - 18}
              y={selectedGeom.y}
              width={36}
              height={292 - selectedGeom.y}
              fill="url(#roadmapBeam)"
              className="roadmap-tether-beam"
            />
            <line
              x1={selectedGeom.xMid}
              y1={selectedGeom.y}
              x2={selectedGeom.xMid}
              y2={292}
              stroke={CurrentMeta.color}
              strokeOpacity={0.38}
              strokeWidth={1.25}
              strokeDasharray="3 4"
            />

            {/* Subtle Year Gridlines & Labels */}
            {AXIS_YEARS.map((yr) => {
              const x = monthsToX(yr * 12);
              return (
                <g key={yr}>
                  <line x1={x} y1={30} x2={x} y2={278} className="gitgraph-gridline" />
                  <text x={x} y={18} textAnchor="middle" className="gitgraph-year">
                    {yr}
                  </text>
                </g>
              );
            })}

            {/* Subtle Left Track Labels */}
            <text x={10} y={Y_EDU + 4} className="gitgraph-lane-tag track-education">EDU</text>
            <text x={10} y={Y_MAIN + 4} className="gitgraph-lane-tag track-experience">WORK</text>
            <text x={10} y={Y_LEAD + 4} className="gitgraph-lane-tag track-leadership">LEAD</text>

            {/* Continuous Main Trunk Spine */}
            <line x1={X_MIN} y1={Y_MAIN} x2={TODAY_X} y2={Y_MAIN} className="gitgraph-trunk" />
            <line x1={TODAY_X} y1={Y_MAIN} x2={X_MAX} y2={Y_MAIN} className="gitgraph-trunk-future" />

            {/* Vertical Live TODAY Line */}
            <line x1={TODAY_X} y1={28} x2={TODAY_X} y2={280} className="gitgraph-today-line" />
            <rect x={TODAY_X - 24} y={5} width={48} height={17} rx={8.5} fill="#10b981" />
            <text x={TODAY_X} y={17} textAnchor="middle" className="gitgraph-today-text">
              TODAY
            </text>

            {/* Render All Branches & Commit Nodes */}
            {items.map((item) => {
              const geom = buildBranchGeometry(item);
              const meta = TRACK_META[item.track];
              const isSelected = item.id === current.id;
              const isDimmed = activeTrack !== 'all' && item.track !== activeTrack;

              const shortDisplay = item.shortTitle
                .replace(' B.Tech CS & Business', ' B.Tech')
                .replace(' MEM (3.9)', ' MEM')
                .replace(' SWE Associate', '')
                .replace(' Program Mgr Asst', ' Ops')
                .replace('Zealous Community', 'Zealous')
                .replace('ANOKHA-NGO Lead', 'ANOKHA-NGO')
                .replace('ECBEE Intern', 'ECBEE');

              return (
                <g
                  key={item.id}
                  onClick={() => {
                    if (isDimmed) setActiveTrack('all');
                    setSelectedId(item.id);
                  }}
                  className={`gitgraph-branch ${meta.cls} ${isSelected ? 'is-selected' : ''} ${isDimmed ? 'is-dimmed' : ''}`}
                  role="button"
                  tabIndex={0}
                  aria-label={`${item.title} (${item.period})`}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      if (isDimmed) setActiveTrack('all');
                      setSelectedId(item.id);
                    }
                  }}
                >
                  <path d={geom.solidPath} fill="none" stroke="transparent" strokeWidth={18} />

                  <path
                    d={geom.solidPath}
                    fill="none"
                    stroke={meta.color}
                    strokeWidth={isSelected ? 5 : 3.6}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    filter={isSelected ? 'url(#branchGlow)' : undefined}
                  />

                  {geom.futurePath && (
                    <>
                      <path
                        d={geom.futurePath}
                        fill="none"
                        stroke={meta.color}
                        strokeWidth={isSelected ? 4 : 3.2}
                        strokeDasharray="6 5"
                        strokeLinecap="round"
                        opacity={0.75}
                      />
                      <circle
                        cx={geom.xEnd}
                        cy={geom.y}
                        r={4.5}
                        fill="var(--bg-surface)"
                        stroke={meta.color}
                        strokeWidth={2.5}
                      />
                    </>
                  )}

                  {geom.nodes.map((node, nIdx) => (
                    <g key={nIdx}>
                      {node.kind === 'head' && (
                        <circle
                          cx={node.x}
                          cy={node.y}
                          r={11}
                          fill={meta.color}
                          opacity={0.22}
                          className="gitgraph-head-pulse"
                        />
                      )}
                      <circle
                        cx={node.x}
                        cy={node.y}
                        r={isSelected || node.kind === 'head' ? 6.2 : 5}
                        fill={isSelected || node.kind === 'head' ? meta.color : 'var(--bg-surface)'}
                        stroke={meta.color}
                        strokeWidth={2.8}
                      />
                    </g>
                  ))}

                  <text
                    x={geom.labelX}
                    y={geom.labelY}
                    textAnchor="middle"
                    className={`gitgraph-label ${isSelected ? 'is-selected' : ''}`}
                  >
                    {shortDisplay}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>

        {/* Open Editorial Detail Pane (Hairline-Separated, Zero Nested Card Box) */}
        <article key={current.id} className={`roadmap-detail-pane ${CurrentMeta.cls}`}>
          <div className="roadmap-detail-top">
            <div className="roadmap-meta-cluster">
              <span className={`htimeline-track-pill ${CurrentMeta.cls}`}>
                <CurrentIcon size={13} />
                {current.trackLabel}
              </span>
              <span className="roadmap-meta-period font-mono">
                <Calendar size={12} aria-hidden="true" />
                {current.period}
              </span>
              {current.isCurrent ? (
                <span className="gantt-status-live font-mono">
                  <span className="ai-live-dot" aria-hidden="true" />
                  Active Now · {current.duration}
                </span>
              ) : (
                <span className="roadmap-meta-duration font-mono">
                  Completed · {current.duration}
                </span>
              )}
            </div>

            <div className="roadmap-stepper">
              <span className="text-muted font-mono" style={{ fontSize: '0.75rem' }}>
                {String(activeIdx + 1).padStart(2, '0')} / {String(visibleItems.length).padStart(2, '0')}
              </span>
              <button
                type="button"
                onClick={() => stepMilestone(-1)}
                disabled={activeIdx === 0}
                className="roadmap-step-btn"
                aria-label="Previous milestone"
              >
                <ChevronLeft size={15} />
              </button>
              <button
                type="button"
                onClick={() => stepMilestone(1)}
                disabled={activeIdx === visibleItems.length - 1}
                className="roadmap-step-btn"
                aria-label="Next milestone"
              >
                <ChevronRight size={15} />
              </button>
            </div>
          </div>

          <div className="roadmap-detail-body">
            <div className="roadmap-detail-copy">
              <h3 className="roadmap-detail-title">{current.title}</h3>
              <div className="roadmap-detail-org">{current.org}</div>
              <p className="roadmap-detail-story">{current.story}</p>
            </div>

            <div className="roadmap-detail-highlights">
              <span className="roadmap-highlights-label font-mono">Key Highlights</span>
              <div className="roadmap-highlights-list">
                {current.highlights.map((hl, idx) => (
                  <span key={idx} className="roadmap-highlight-chip font-mono">
                    {hl}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </article>

        {/* Integrated Bottom Action Bar */}
        <div className="roadmap-footer-strip">
          <button type="button" onClick={onViewFullResume} className="btn btn-outline">
            Full Experience, Education &amp; Skills View
            <ChevronRight size={15} className="icon-shift arrow-nudge" />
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
    </div>
  );
}
