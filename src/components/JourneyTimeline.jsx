import React, { useState } from 'react';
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

// Axis spans Aug 2019 -> Jun 2027 mapped onto SVG X [44..956]
const AXIS_START_MONTHS = 2019 * 12 + 7; // Aug 2019
const AXIS_END_MONTHS = 2027 * 12 + 5; // Jun 2027
const AXIS_TOTAL_MONTHS = AXIS_END_MONTHS - AXIS_START_MONTHS;
const X_MIN = 44;
const X_MAX = 956;
const AXIS_YEARS = [2020, 2021, 2022, 2023, 2024, 2025, 2026, 2027];

// Horizontal branch Y coordinates (like a rotated Git branch / metro graph)
const Y_EDU = 72; // Top branch (Cyan - Education)
const Y_MAIN = 144; // Center main spine (Teal - Work Experience)
const Y_LEAD = 212; // Bottom branch (Amber - Leadership)
const Y_SUB = 254; // Sub-branch off Leadership (Shelton Center)

// Pure module-level Today computation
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

// Smooth Git-graph S-curve from (x1, y1) -> (x2, y2)
function sCurve(x1, y1, x2, y2) {
  const dx = (x2 - x1) * 0.55;
  return `M ${x1} ${y1} C ${x1 + dx} ${y1}, ${x2 - dx} ${y2}, ${x2} ${y2}`;
}

// Build branch geometry (branch-out curve, main horizontal span, optional merge-back curve)
function buildBranchGeometry(item) {
  const xStart = monthsToX(parseYmToMonths(item.start));
  const rawEndMonths = parseYmToMonths(item.end);
  const xEnd = monthsToX(rawEndMonths);
  const extendsFuture = item.end !== 'present' && rawEndMonths > TODAY_MONTHS;
  const xSolidEnd = extendsFuture ? TODAY_X : xEnd;

  // Center main spine (Work Experience)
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

  // Point / short-event sub-branches off Leadership (Malaysia 3-day forum in Aug 2024 & Shelton Center in Mar 2026)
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

  // Top (Education) or Bottom (Leadership) branch off Y_MAIN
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
  // Keep Ignite & Church label cleanly above its line so it never touches Shelton below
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
  experience: { label: 'Work Experience', short: 'Experience', icon: Briefcase, cls: 'track-experience', color: '#14b8a6' },
  education: { label: 'Education', short: 'Education', icon: GraduationCap, cls: 'track-education', color: '#38bdf8' },
  leadership: { label: 'Leadership', short: 'Leadership', icon: Heart, cls: 'track-leadership', color: '#f59e0b' }
};

export default function JourneyTimeline({
  items,
  onViewFullResume,
  onAskAboutStory
}) {
  const [activeTrack, setActiveTrack] = useState('all');
  const [selectedId, setSelectedId] = useState('ncsu-edu');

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

  return (
    <section className="stack-md">
      <div className="flex-between">
        <div>
          <span className="eyebrow">
            <GitBranch size={12} style={{ display: 'inline', verticalAlign: '-1px', marginRight: '0.35rem' }} />
            Interactive Branch Roadmap • 2019 – 2027
          </span>
          <h2 className="section-title">My Journey: Past Milestones &amp; Where I Am Today</h2>
        </div>

        <div className="btn-row filter-bar" style={{ gap: '0.4rem' }}>
          {[
            { id: 'all', label: `All (${items.length})` },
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

        {/* Horizontal Git-Branch Graph */}
        <div className="gitgraph-scroll">
          <svg
            viewBox="0 0 1000 292"
            className="gitgraph-svg"
            role="img"
            aria-label="Horizontal git-branch timeline of Nitin Vedanand's education, work experience, and leadership from 2019 to 2027"
          >
            {/* Subtle Year Gridlines & Labels */}
            {AXIS_YEARS.map((yr) => {
              const x = monthsToX(yr * 12);
              return (
                <g key={yr}>
                  <line
                    x1={x}
                    y1={30}
                    x2={x}
                    y2={278}
                    className="gitgraph-gridline"
                  />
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

            {/* Continuous Main Trunk Spine (2019 -> Today) */}
            <line
              x1={X_MIN}
              y1={Y_MAIN}
              x2={TODAY_X}
              y2={Y_MAIN}
              className="gitgraph-trunk"
            />
            <line
              x1={TODAY_X}
              y1={Y_MAIN}
              x2={X_MAX}
              y2={Y_MAIN}
              className="gitgraph-trunk-future"
            />

            {/* Vertical Live TODAY Line */}
            <line
              x1={TODAY_X}
              y1={28}
              x2={TODAY_X}
              y2={280}
              className="gitgraph-today-line"
            />
            <rect
              x={TODAY_X - 24}
              y={5}
              width={48}
              height={17}
              rx={8.5}
              fill="#10b981"
            />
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
                .replace(' — B.Tech CS & Business', ' B.Tech')
                .replace(' — M.E.M. (3.9)', ' M.E.M.')
                .replace(' — SWE Associate', '')
                .replace(' — Program Mgr Asst', ' Ops')
                .replace('Zealous Community', 'Zealous')
                .replace('Malaysia Forum', "Malaysia (Aug '24)")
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
                  {/* Invisible wider hit area for effortless clicking */}
                  <path
                    d={geom.solidPath}
                    fill="none"
                    stroke="transparent"
                    strokeWidth={18}
                  />

                  {/* Glow halo when selected */}
                  {isSelected && (
                    <path
                      d={geom.solidPath}
                      fill="none"
                      stroke={meta.color}
                      strokeWidth={11}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      opacity={0.22}
                    />
                  )}

                  {/* Solid Branch Path */}
                  <path
                    d={geom.solidPath}
                    fill="none"
                    stroke={meta.color}
                    strokeWidth={isSelected ? 5.5 : 4}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />

                  {/* Projected Future Span (e.g. NC State M.E.M. -> May 2027) */}
                  {geom.futurePath && (
                    <>
                      <path
                        d={geom.futurePath}
                        fill="none"
                        stroke={meta.color}
                        strokeWidth={isSelected ? 4.5 : 3.5}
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

                  {/* Commit / Milestone Nodes */}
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
                        r={isSelected || node.kind === 'head' ? 6.5 : 5.2}
                        fill={isSelected || node.kind === 'head' ? meta.color : 'var(--bg-surface)'}
                        stroke={meta.color}
                        strokeWidth={3}
                      />
                    </g>
                  ))}

                  {/* Clean Branch Label */}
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

        {/* Selected Branch Detail Spotlight */}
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
                  Active Now • {current.duration}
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
