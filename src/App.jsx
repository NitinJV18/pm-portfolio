import React, { useState, useRef, useEffect, useMemo, useCallback } from 'react';
import {
  Briefcase,
  Award,
  Sparkles,
  Layers,
  ExternalLink,
  ChevronRight,
  CheckCircle2,
  AlertTriangle,
  ShieldCheck,
  Copy,
  Check,
  X,
  Mail,
  MapPin,
  Phone,
  GraduationCap,
  Sun,
  Moon,
  ArrowUpRight,
  Users,
  Download,
  Send,
  Heart,
  RotateCcw,
  Target,
  ClipboardCheck,
  Network,
  Cpu,
  Link2
} from 'lucide-react';
import {
  PROFILE,
  MANAGEMENT_PILLARS,
  IMPACT_METRICS,
  EDUCATION,
  EXPERIENCE,
  LEADERSHIP,
  SKILL_GROUPS,
  CASE_STUDIES,
  CERTIFICATIONS
} from './data/portfolioData';
import ChatMarkdown from './components/ChatMarkdown';
import AgentTracePanel from './components/AgentTracePanel';
import JdFitEvaluator from './components/JdFitEvaluator';
import CascadeSimulator from './components/CascadeSimulator';
import FinancialSimulator from './components/FinancialSimulator';

const CURRENT_YEAR = new Date().getFullYear();
const AI_BACKEND_BASE = 'https://pm-portfolio-backend-1qdk.onrender.com';
const FAVICON_SRC = `${import.meta.env.BASE_URL}favicon.svg`;

const PILLAR_ICONS = {
  product: Target,
  project: ClipboardCheck,
  program: Network,
  engineering: Cpu
};

const FEATURED_STUDY_IDS = ['ocean-view-pil', 'medical-nlp', 'openai-smb', 'caterpillar-taas'];

const INITIAL_CHAT_HISTORY = [
  {
    sender: 'ai',
    text: `Hi! I'm **Nitin's Portfolio Copilot Agent**. Ask me anything about Nitin's background, metrics, or projects—I call live tools to pull verified data, run exact what-if math, and navigate this portfolio for you.\n* Try: *"Show me Ocean View PIL and open its financials"*\n* Try: *"What if OpenAI SMB priced at $49/mo for 750K accounts?"*\n* Want to test Nitin's multi-agent builds? Check out the dedicated **AI Agent Lab** tab!`
  }
];

const VALID_PAGES = new Set(['overview', 'experience', 'projects', 'certifications', 'agent-lab', 'ai-assistant']);

function parseHashRoute() {
  const raw = window.location.hash.replace(/^#\/?/, '').trim();
  if (!raw) return { page: 'overview', study: null };

  const [segment, subId] = raw.split('/');
  if (segment === 'projects' && subId) {
    const matched = CASE_STUDIES.find((c) => c.id === subId) || null;
    return { page: 'projects', study: matched };
  }

  if (VALID_PAGES.has(segment)) {
    return { page: segment, study: null };
  }

  return { page: 'overview', study: null };
}

const SUGGESTED_PROMPTS = [
  'Show me Ocean View PIL and open its financials',
  'What if OpenAI SMB priced at $49/mo for 750K accounts?',
  "Summarize Nitin's evidence for an Engineering Manager role",
  "Explain Nitin's Agile & OKR impact at Amdocs"
];

const LinkedInLogo = ({ size = 16, ...props }) => (
  <svg
    viewBox="0 0 24 24"
    width={size}
    height={size}
    fill="currentColor"
    aria-hidden="true"
    focusable="false"
    {...props}
  >
    <path d="M6.94 8.5A1.75 1.75 0 1 1 6.94 5a1.75 1.75 0 0 1 0 3.5ZM5.89 10.45h2.1v8.55h-2.1V10.45Zm6.15 0h2.01v1.17h.03c.28-.53 1.01-1.09 2.08-1.09 2.22 0 2.63 1.46 2.63 3.36v4.91h-2.1v-4.6c0-1.09-.02-2.5-1.52-2.5-1.53 0-1.76 1.19-1.76 2.42v4.68h-2.1V10.45Z" />
  </svg>
);

export default function App() {
  const [theme, setTheme] = useState(() => {
    try {
      return localStorage.getItem('nv-portfolio-theme-v2') === 'light' ? 'light' : 'dark';
    } catch {
      return 'dark';
    }
  });
  const [activePage, setActivePage] = useState(() => parseHashRoute().page);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [activeCaseStudy, setActiveCaseStudy] = useState(() => parseHashRoute().study);
  const [modalTab, setModalTab] = useState('summary');
  const [copiedId, setCopiedId] = useState(null);
  const [copiedLink, setCopiedLink] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);

  // Sync browser Back/Forward navigation with hash routes
  useEffect(() => {
    const handleHashChange = () => {
      const next = parseHashRoute();
      setActivePage(next.page);
      setActiveCaseStudy(next.study);
      if (next.study) setModalTab('summary');
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  useEffect(() => {
    const isDark = theme === 'dark';
    document.documentElement.style.colorScheme = isDark ? 'dark' : 'light';
    document.body.style.backgroundColor = isDark ? '#060a14' : '#f4f7fa';
    const themeMeta = document.querySelector('meta[name="theme-color"]');
    if (themeMeta) {
      themeMeta.setAttribute('content', isDark ? '#0b1120' : '#ffffff');
    }
    try {
      localStorage.setItem('nv-portfolio-theme-v2', theme);
    } catch {
      // Ignore storage errors in restricted contexts
    }
  }, [theme]);

  useEffect(() => {
    const updateScroll = () => {
      const doc = document.documentElement;
      const scrollable = doc.scrollHeight - window.innerHeight;
      setScrollProgress(scrollable > 20 ? Math.min(1, Math.max(0, window.scrollY / scrollable)) : 0);
    };
    updateScroll();
    window.addEventListener('scroll', updateScroll, { passive: true });
    window.addEventListener('resize', updateScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', updateScroll);
      window.removeEventListener('resize', updateScroll);
    };
  }, [activePage]);

  // AI Agent Lab & Portfolio Copilot State
  const [labMode, setLabMode] = useState('jd-evaluator'); // 'jd-evaluator' | 'cascade-swarm'
  const [chatQuery, setChatQuery] = useState('');
  const [chatHistory, setChatHistory] = useState(INITIAL_CHAT_HISTORY);
  const [isThinking, setIsThinking] = useState(false);
  const [serverStatus, setServerStatus] = useState('waking'); // 'waking' | 'ready' | 'offline'
  const wakeInFlightRef = useRef(false);
  const chatEndRef = useRef(null);

  // Immediately wake up the Render free-tier backend when a visitor lands on the portfolio
  const wakeBackend = useCallback(async () => {
    if (wakeInFlightRef.current) return;
    wakeInFlightRef.current = true;
    setServerStatus('waking');

    const pingOnce = async () => {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 65000);
      try {
        const res = await fetch(`${AI_BACKEND_BASE}/`, {
          method: 'GET',
          signal: controller.signal
        });
        return res.ok;
      } catch {
        return false;
      } finally {
        clearTimeout(timeoutId);
      }
    };

    try {
      let ok = await pingOnce();
      if (!ok) {
        await new Promise((resolve) => setTimeout(resolve, 3000));
        ok = await pingOnce();
      }
      setServerStatus(ok ? 'ready' : 'offline');
    } finally {
      wakeInFlightRef.current = false;
    }
  }, []);

  useEffect(() => {
    wakeBackend();
  }, [wakeBackend]);

  useEffect(() => {
    if (activePage === 'ai-assistant') {
      chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
      if (serverStatus === 'offline') {
        wakeBackend();
      }
    }
  }, [chatHistory, isThinking, activePage, serverStatus, wakeBackend]);

  const openCaseStudy = useCallback((study, tab = 'summary') => {
    setActiveCaseStudy(study);
    setModalTab(tab);
    setCopiedLink(false);
    const nextHash = `#projects/${study.id}`;
    if (window.location.hash !== nextHash) {
      window.history.pushState(null, '', nextHash);
    }
  }, []);

  const openStudyById = useCallback(
    (studyId, tab = 'summary') => {
      const found = CASE_STUDIES.find((s) => s.id === studyId);
      if (found) {
        openCaseStudy(found, tab);
      }
    },
    [openCaseStudy]
  );

  const closeCaseStudy = useCallback(() => {
    setActiveCaseStudy(null);
    setCopiedLink(false);
    const fallbackHash = `#${activePage}`;
    if (window.location.hash !== fallbackHash) {
      window.history.pushState(null, '', fallbackHash);
    }
  }, [activePage]);

  // Lock background scroll & support Escape key while Case Study modal is open
  useEffect(() => {
    if (!activeCaseStudy) return undefined;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') closeCaseStudy();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [activeCaseStudy, closeCaseStudy]);

  const navItems = [
    { id: 'overview', label: 'Overview', shortLabel: 'Home', icon: Layers },
    { id: 'experience', label: 'Experience & Bio', shortLabel: 'Bio', icon: GraduationCap },
    {
      id: 'projects',
      label: `Projects (${CASE_STUDIES.length})`,
      shortLabel: 'Projects',
      icon: Briefcase
    },
    {
      id: 'certifications',
      label: `Credentials (${CERTIFICATIONS.length})`,
      shortLabel: 'Certs',
      icon: Award
    },
    { id: 'agent-lab', label: 'AI Agent Lab', shortLabel: 'Agents', icon: Network },
    { id: 'ai-assistant', label: 'Ask My Portfolio AI', shortLabel: 'Ask AI', icon: Sparkles, isAi: true }
  ];

  const navigateTo = (pageId) => {
    setActiveCaseStudy(null);
    setActivePage(pageId);
    const nextHash = `#${pageId}`;
    if (window.location.hash !== nextHash) {
      window.history.pushState(null, '', nextHash);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const copyShareLink = () => {
    if (!activeCaseStudy) return;
    const url = `${window.location.origin}${window.location.pathname}#projects/${activeCaseStudy.id}`;
    navigator.clipboard.writeText(url);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  const categories = [
    'All',
    'Technical & AI Builds',
    'Product & GTM Strategy',
    'Systems, PLM & Supply Chain'
  ];

  const filteredProjects = useMemo(() => {
    if (selectedCategory === 'All') return CASE_STUDIES;
    return CASE_STUDIES.filter((p) => p.category === selectedCategory);
  }, [selectedCategory]);

  const copyCertId = (id) => {
    navigator.clipboard.writeText(id);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const sendChatMessage = async (rawMessage) => {
    const userMsg = rawMessage.trim();
    if (!userMsg || isThinking) return;

    // Pass recent conversation turns (excluding the static greeting) for multi-turn memory
    const recentHistory = chatHistory.slice(1).slice(-8);

    setChatQuery('');
    setChatHistory((prev) => [...prev, { sender: 'user', text: userMsg }]);
    setIsThinking(true);

    try {
      const response = await fetch(`${AI_BACKEND_BASE}/api/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: userMsg, history: recentHistory })
      });

      const data = await response.json();
      if (response.ok) {
        setServerStatus('ready');
      }

      setChatHistory((prev) => [
        ...prev,
        {
          sender: 'ai',
          text: data.reply || data.error || 'Sorry, no response received.',
          trace: Array.isArray(data.trace) ? data.trace : [],
          citations: Array.isArray(data.citations) ? data.citations : [],
          actions: Array.isArray(data.actions) ? data.actions : [],
          totalMs: data.totalMs,
          guardrails: data.guardrails
        }
      ]);

      // Execute any UI tool actions triggered by the Copilot Agent
      if (Array.isArray(data.actions) && data.actions.length > 0) {
        for (const act of data.actions) {
          if (act.type === 'open_case_study' && act.studyId) {
            setTimeout(() => openStudyById(act.studyId, act.tab || 'summary'), 450);
          } else if (act.type === 'navigate' && act.page) {
            setTimeout(() => navigateTo(act.page), 450);
          } else if (act.type === 'download_resume') {
            window.open(PROFILE.resumePdfPath, '_blank', 'noreferrer');
          }
        }
      }
    } catch {
      setChatHistory((prev) => [
        ...prev,
        {
          sender: 'ai',
          text: 'The AI server may still be waking up on Render. Please try sending your question again in a few seconds.'
        }
      ]);
    } finally {
      setIsThinking(false);
    }
  };

  const handleAskAiWithScenario = (promptText) => {
    setActiveCaseStudy(null);
    setActivePage('ai-assistant');
    window.history.pushState(null, '', '#ai-assistant');
    window.scrollTo({ top: 0, behavior: 'smooth' });
    setTimeout(() => sendChatMessage(promptText), 120);
  };

  const handleSendMessage = (e) => {
    e.preventDefault();
    sendChatMessage(chatQuery);
  };

  const handleResetChat = () => {
    if (isThinking) return;
    setChatHistory(INITIAL_CHAT_HISTORY);
    setChatQuery('');
  };
  return (
    <div className={`app-shell ${theme === 'dark' ? 'dark-theme' : ''}`}>
      {/* Sticky Top Header */}
      <header className="site-header">
        <div
          className="scroll-progress"
          style={{ transform: `scaleX(${scrollProgress})` }}
          aria-hidden="true"
        />
        <div className="container header-inner">
          <div className="header-brand-row">
            <div className="brand" onClick={() => navigateTo('overview')}>
              <img src={FAVICON_SRC} alt="NV monogram" className="brand-logo" />
              <div className="brand-text">
                <div className="brand-name">
                  <span>{PROFILE.name}</span>
                  <span className="badge brand-badge">{PROFILE.credentialsBadge}</span>
                </div>
                <div className="brand-role">{PROFILE.role}</div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}
              className="theme-btn theme-btn-compact"
              title="Toggle Light / Dark Mode"
              aria-label="Toggle Light or Dark Mode"
            >
              {theme === 'light' ? <Moon size={16} /> : <Sun size={16} />}
            </button>
          </div>

          <nav className="nav-bar" aria-label="Primary navigation">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  type="button"
                  key={item.id}
                  onClick={() => navigateTo(item.id)}
                  className={`nav-tab ${item.isAi ? 'nav-tab-ai' : ''} ${activePage === item.id ? 'active' : ''}`}
                >
                  <Icon size={15} />
                  <span>{item.label}</span>
                  {item.isAi && (
                    <span
                      className={`ai-live-dot ${serverStatus === 'waking' ? 'ai-live-dot-waking' : ''}`}
                      aria-hidden="true"
                    />
                  )}
                </button>
              );
            })}

            <button
              type="button"
              onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}
              className="theme-btn theme-btn-desktop"
              title="Toggle Light / Dark Mode"
              aria-label="Toggle Light or Dark Mode"
            >
              {theme === 'light' ? <Moon size={16} /> : <Sun size={16} />}
            </button>
          </nav>
        </div>
      </header>

      {/* Main Router View */}
      <main className="container main-content">
        {/* ==================== PAGE 1: OVERVIEW ==================== */}
        {activePage === 'overview' && (
          <div key="overview" className="stack-lg page-transition">
            {/* Hero Section */}
            <section className="card card-lg hero-card stack-md">
              <div className="stack-sm">
                <div>
                  <span className="badge">
                    Engineering • Product • Project • Program Management
                  </span>
                </div>
                <h1 className="hero-title" style={{ margin: '0.25rem 0 0' }}>
                  Hi, I’m {PROFILE.shortName} — <span className="hero-highlight">{PROFILE.tagline}</span>
                </h1>
                <p className="text-secondary hero-bio">
                  {PROFILE.bio}
                </p>
              </div>

              <div className="btn-row hero-actions">
                <button type="button" onClick={() => navigateTo('projects')} className="btn btn-primary">
                  Explore Projects ({CASE_STUDIES.length})
                  <ChevronRight size={16} className="icon-shift" />
                </button>
                <button type="button" onClick={() => navigateTo('ai-assistant')} className="btn btn-ai">
                  <Sparkles size={16} />
                  Ask My Portfolio AI
                  <span
                    className={`ai-live-dot ${serverStatus === 'waking' ? 'ai-live-dot-waking' : ''}`}
                    aria-hidden="true"
                  />
                </button>
                <a
                  href={PROFILE.resumePdfPath}
                  target="_blank"
                  rel="noreferrer"
                  download="Nitin_Jeremiah_Vedanand_Resume.pdf"
                  className="btn btn-outline"
                >
                  <Download size={16} />
                  Resume PDF
                </a>
                <a
                  href={PROFILE.linkedin}
                  target="_blank"
                  rel="noreferrer"
                  className="btn btn-outline"
                >
                  <LinkedInLogo size={16} />
                  LinkedIn
                  <ArrowUpRight size={14} />
                </a>
              </div>

              <div className="meta-strip">
                <span className="meta-link">
                  <MapPin size={14} /> {PROFILE.location}
                </span>
                <a href={`mailto:${PROFILE.emailPrimary}`} className="meta-link">
                  <Mail size={14} /> {PROFILE.emailPrimary}
                </a>
                <a href={`tel:${PROFILE.phone}`} className="meta-link">
                  <Phone size={14} /> {PROFILE.phone}
                </a>
              </div>

              <div className="faith-note">
                <Heart size={14} className="text-accent" style={{ flexShrink: 0 }} />
                <span>
                  Student leader at <strong>Ignite Campus Ministry</strong> · Young adult leader &amp; worship team member at <strong>CityMovement Church Raleigh</strong>
                </span>
              </div>

              <div className="grid-4 divider-top stagger-grid">
                {IMPACT_METRICS.map((m, idx) => (
                  <div key={idx} className="subcard metric-card">
                    <div className="metric-value">{m.value}</div>
                    <div style={{ fontWeight: 700, fontSize: '0.94rem', marginTop: '0.35rem' }}>
                      {m.label}
                    </div>
                    <div className="text-muted" style={{ fontSize: '0.82rem', marginTop: '0.2rem', lineHeight: 1.45 }}>
                      {m.sub}
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* Engineering Management 4-Pillar Scope */}
            <section className="stack-md">
              <div className="flex-between">
                <div>
                  <span className="eyebrow">Core Focus</span>
                  <h2 className="section-title">How I Lead Across Disciplines</h2>
                </div>
              </div>

              <div className="grid-4 stagger-grid">
                {MANAGEMENT_PILLARS.map((pillar) => {
                  const PillarIcon = PILLAR_ICONS[pillar.id] || Layers;
                  return (
                    <div key={pillar.id} className="card pillar-card stack-sm">
                      <div className="pillar-icon-wrap">
                        <PillarIcon size={18} />
                      </div>
                      <span className="eyebrow" style={{ marginBottom: 0 }}>{pillar.eyebrow}</span>
                      <h3 style={{ fontSize: '1.04rem', fontWeight: 700, color: 'var(--text-main)' }}>
                        {pillar.title}
                      </h3>
                      <p className="text-secondary" style={{ fontSize: '0.88rem', lineHeight: 1.6, flex: 1 }}>
                        {pillar.summary}
                      </p>
                      <div className="btn-row" style={{ gap: '0.4rem', paddingTop: '0.4rem' }}>
                        {pillar.proof.map((item, idx) => (
                          <span key={idx} className="tag" style={{ fontSize: '0.74rem' }}>{item}</span>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* Concise Career & Education Snapshot */}
            <section className="grid-split">
              <div className="card stack-md">
                <div className="flex-between">
                  <div>
                    <span className="eyebrow">Experience Snapshot</span>
                    <h2 className="section-title">Career Track Record</h2>
                  </div>
                  <button
                    type="button"
                    onClick={() => navigateTo('experience')}
                    className="btn btn-outline"
                    style={{ padding: '0.45rem 0.85rem', fontSize: '0.82rem' }}
                  >
                    Full Bio & Resume <ChevronRight size={14} />
                  </button>
                </div>

                <div className="stack-sm">
                  {EXPERIENCE.map((exp) => (
                    <div key={exp.id} className="subcard stack-sm" style={{ padding: '1.05rem 1.15rem' }}>
                      <div className="flex-between">
                        <div>
                          <div style={{ fontWeight: 700, fontSize: '0.98rem', lineHeight: 1.35 }}>
                            {exp.role} <span className="text-accent">@ {exp.company}</span>
                          </div>
                          <div className="text-muted" style={{ fontSize: '0.82rem', marginTop: '0.15rem' }}>
                            {exp.type}
                          </div>
                        </div>
                        <span className="tag font-mono" style={{ fontSize: '0.75rem' }}>{exp.period}</span>
                      </div>
                      <div className="btn-row" style={{ gap: '0.4rem' }}>
                        {exp.metrics.map((metric, mIdx) => (
                          <span key={mIdx} className="badge font-mono" style={{ fontSize: '0.72rem' }}>
                            {metric}
                          </span>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="stack-md">
                <div className="card stack-md">
                  <div>
                    <span className="eyebrow">Academic Foundation</span>
                    <h2 className="section-title">Education</h2>
                  </div>
                  <div className="stack-sm">
                    {EDUCATION.map((edu, idx) => (
                      <div key={idx} className="subcard stack-sm" style={{ padding: '1.05rem 1.15rem' }}>
                        <div className="flex-between">
                          <div>
                            <div style={{ fontWeight: 700, fontSize: '0.98rem', lineHeight: 1.35 }}>{edu.school}</div>
                            <div className="text-accent" style={{ fontSize: '0.86rem', fontWeight: 600, marginTop: '0.15rem' }}>
                              {edu.degree}
                            </div>
                          </div>
                          <span className="badge font-mono">GPA: {edu.gpa}</span>
                        </div>
                        <div className="text-muted font-mono" style={{ fontSize: '0.78rem' }}>
                          {edu.period} • {edu.location}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="card stack-md">
                  <div className="flex-between">
                    <h2 className="section-title" style={{ fontSize: '1.15rem' }}>Core Toolkit</h2>
                    <button
                      type="button"
                      onClick={() => navigateTo('certifications')}
                      className="meta-link"
                      style={{ fontSize: '0.82rem', fontWeight: 600, background: 'none', border: 'none', cursor: 'pointer' }}
                    >
                      {CERTIFICATIONS.length} Credentials <ChevronRight size={14} />
                    </button>
                  </div>
                  {SKILL_GROUPS.map((grp, idx) => (
                    <div key={idx} className="stack-sm" style={{ gap: '0.5rem' }}>
                      <div className="eyebrow" style={{ marginBottom: 0 }}>{grp.title}</div>
                      <div className="btn-row" style={{ gap: '0.45rem' }}>
                        {grp.items.slice(0, 5).map((skill, sIdx) => (
                          <span key={sIdx} className="tag" style={{ fontSize: '0.76rem' }}>{skill}</span>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </section>

            {/* Featured Projects Grid */}
            <section className="stack-md">
              <div className="flex-between">
                <div>
                  <span className="eyebrow">Selected Work</span>
                  <h2 className="section-title">Featured Projects & Case Studies</h2>
                </div>
                <button type="button" onClick={() => navigateTo('projects')} className="btn btn-outline">
                  View All {CASE_STUDIES.length} Projects <ChevronRight size={15} />
                </button>
              </div>

              <div className="grid-2 stagger-grid">
                {CASE_STUDIES.filter((s) => FEATURED_STUDY_IDS.includes(s.id)).map((study) => (
                  <div
                    key={study.id}
                    onClick={() => openCaseStudy(study)}
                    className="card card-interactive"
                  >
                    <div className="stack-sm">
                      <div className="flex-between">
                        <span className="badge">{study.category}</span>
                        <span className="text-muted font-mono" style={{ fontSize: '0.78rem' }}>
                          {study.date}
                        </span>
                      </div>
                      <h3 style={{ fontSize: '1.15rem', fontWeight: 700, lineHeight: 1.32, marginTop: '0.2rem' }}>
                        {study.title}
                      </h3>
                      <p className="text-secondary line-clamp-2" style={{ fontSize: '0.92rem', lineHeight: 1.6 }}>
                        {study.summary}
                      </p>
                    </div>

                    <div className="divider-top stack-sm">
                      <div className="grid-2" style={{ gap: '0.65rem' }}>
                        {study.heroStats.slice(0, 2).map((st, idx) => (
                          <div key={idx} className="subcard" style={{ padding: '0.75rem 0.85rem' }}>
                            <div className="text-muted" style={{ fontSize: '0.74rem' }}>{st.label}</div>
                            <div className="font-mono" style={{ fontSize: '0.86rem', fontWeight: 700, marginTop: '0.2rem' }}>
                              {st.value}
                            </div>
                          </div>
                        ))}
                      </div>
                      <div className="flex-between text-accent" style={{ fontSize: '0.86rem', fontWeight: 600, paddingTop: '0.25rem' }}>
                        <span>Inspect Case Study</span>
                        <ArrowUpRight size={16} className="icon-shift" />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </div>
        )}

        {/* ==================== PAGE 2: EXPERIENCE & BIO ==================== */}
        {activePage === 'experience' && (
          <div key="experience" className="stack-lg page-transition">
            <div className="page-header">
              <div>
                <span className="eyebrow">Curriculum Vitae & Leadership</span>
                <h1 className="page-title">Work Experience, Education & Community Impact</h1>
                <p className="text-muted" style={{ fontSize: '0.88rem', marginTop: '0.25rem' }}>
                  {PROFILE.location} • {PROFILE.phone} • {PROFILE.emailPrimary}
                </p>
              </div>
              <div className="btn-row">
                <a
                  href={PROFILE.resumePdfPath}
                  target="_blank"
                  rel="noreferrer"
                  download="Nitin_Jeremiah_Vedanand_Resume.pdf"
                  className="btn btn-secondary"
                >
                  <Download size={15} />
                  Download Resume PDF
                </a>
                <a
                  href={PROFILE.linkedin}
                  target="_blank"
                  rel="noreferrer"
                  className="btn btn-primary"
                >
                  <LinkedInLogo size={15} />
                  Connect on LinkedIn
                  <ExternalLink size={14} />
                </a>
              </div>
            </div>

            <section className="stack-md">
              <h2 className="section-title">
                <Briefcase size={20} className="text-accent" /> Professional Experience
              </h2>
              <div className="stack-md">
                {EXPERIENCE.map((exp) => (
                  <div key={exp.id} className="card stack-md">
                    <div className="flex-between">
                      <div>
                        <span className="eyebrow">{exp.type}</span>
                        <h3 style={{ fontSize: '1.15rem', fontWeight: 700 }}>
                          {exp.role} — <span className="text-accent">{exp.company}</span>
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
                <Users size={20} className="text-accent" /> Leadership & Community Engagement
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
          </div>
        )}

        {/* ==================== PAGE 3: PROJECTS & CASE STUDIES ==================== */}
        {activePage === 'projects' && (
          <div key="projects" className="stack-lg page-transition">
            <div className="page-header">
              <div>
                <span className="eyebrow">Complete Portfolio Directory</span>
                <h1 className="page-title">
                  Product Builds, AI Pipelines & Strategic Case Studies ({filteredProjects.length})
                </h1>
                <p className="text-muted" style={{ fontSize: '0.88rem', marginTop: '0.25rem' }}>
                  Click any project card to open the full interactive dossier, architecture breakdown, and financial model.
                </p>
              </div>

              <div className="btn-row filter-bar" style={{ gap: '0.4rem' }}>
                {categories.map((cat) => (
                  <button
                    type="button"
                    key={cat}
                    onClick={() => setSelectedCategory(cat)}
                    className={`nav-tab ${selectedCategory === cat ? 'active' : ''}`}
                    style={{ border: '1px solid var(--border-color)' }}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            <div key={selectedCategory} className="grid-2 stagger-grid">
              {filteredProjects.map((study) => (
                <div
                  key={study.id}
                  onClick={() => openCaseStudy(study)}
                  className="card card-interactive"
                >
                  <div className="stack-md">
                    <div className="flex-between">
                      <span className="badge">{study.category}</span>
                      <span className="text-muted font-mono" style={{ fontSize: '0.75rem' }}>
                        {study.organization} • {study.date}
                      </span>
                    </div>

                    <div>
                      <h2 style={{ fontSize: '1.22rem', fontWeight: 700, lineHeight: 1.32 }}>{study.title}</h2>
                      <p className="text-muted" style={{ fontSize: '0.88rem', marginTop: '0.3rem', lineHeight: 1.5 }}>
                        {study.subtitle}
                      </p>
                    </div>

                    <p className="text-secondary" style={{ fontSize: '0.92rem', lineHeight: 1.65 }}>
                      {study.summary}
                    </p>

                    <div className="stats-grid">
                      {study.heroStats.map((st, i) => (
                        <div key={i} className="subcard" style={{ padding: '0.75rem 0.85rem' }}>
                          <div className="text-muted" style={{ fontSize: '0.73rem' }}>{st.label}</div>
                          <div className="font-mono" style={{ fontSize: '0.84rem', fontWeight: 700, marginTop: '0.2rem' }}>
                            {st.value}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="divider-top flex-between" style={{ fontSize: '0.85rem' }}>
                    <span className="text-muted">
                      My Role: <strong style={{ color: 'var(--text-main)' }}>{study.role}</strong>
                    </span>
                    <span className="text-accent" style={{ fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}>
                      Open Full Case Study <ChevronRight size={15} className="icon-shift" />
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ==================== PAGE 4: ASK MY PORTFOLIO AI (DEDICATED RECRUITER COPILOT) ==================== */}
        {activePage === 'ai-assistant' && (
          <div key="ai-assistant" className="ai-page-stack page-transition">
            <div className="page-header ai-page-header">
              <div>
                <span className="eyebrow">Tool-Calling Recruiter Copilot • Grounded Q&amp;A</span>
                <h1 className="page-title">Ask My Portfolio AI</h1>
                <p className="text-muted" style={{ fontSize: '0.92rem', marginTop: '0.3rem' }}>
                  Ask anything about Nitin's experience, metrics, or all {CASE_STUDIES.length} case studies—with live tool calling and inspectable traces.
                </p>
              </div>
              <button
                type="button"
                onClick={() => navigateTo('agent-lab')}
                className="btn btn-outline"
              >
                <Network size={15} />
                Explore Multi-Agent Lab
                <ChevronRight size={14} className="icon-shift" />
              </button>
            </div>

            <div className="card chat-container page-transition">
              <div className="chat-header">
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.7rem' }}>
                  <div className="chat-avatar chat-avatar-ai" style={{ width: '36px', height: '36px', marginTop: 0 }}>
                    <Sparkles size={16} />
                  </div>
                  <div>
                    <h3 style={{ fontSize: '1rem', fontWeight: 700, lineHeight: 1.2 }}>Portfolio Copilot Agent</h3>
                    <div className="text-muted" style={{ fontSize: '0.76rem' }}>
                      Gemini Function Calling • 6 Grounded Tools • UI Actions &amp; Live Trace
                    </div>
                  </div>
                </div>
                <div className="btn-row" style={{ gap: '0.5rem' }}>
                  {serverStatus === 'ready' && (
                    <span className="badge font-mono">
                      <span className="ai-live-dot" aria-hidden="true" />
                      Agent Ready
                    </span>
                  )}
                  {serverStatus === 'waking' && (
                    <span className="badge badge-amber font-mono" title="Render free-tier server is starting up in the background">
                      <span className="ai-live-dot ai-live-dot-waking" aria-hidden="true" />
                      Waking up Agent...
                    </span>
                  )}
                  {serverStatus === 'offline' && (
                    <button
                      type="button"
                      onClick={wakeBackend}
                      className="badge badge-amber font-mono"
                      style={{ cursor: 'pointer' }}
                    >
                      Wake Agent Server
                    </button>
                  )}
                  {chatHistory.length > 1 && (
                    <button
                      type="button"
                      onClick={handleResetChat}
                      disabled={isThinking}
                      className="btn btn-outline"
                      style={{ padding: '0.35rem 0.65rem', fontSize: '0.75rem' }}
                      title="Reset conversation"
                    >
                      <RotateCcw size={13} />
                      New Chat
                    </button>
                  )}
                </div>
              </div>

              <div className="chat-messages">
                {chatHistory.map((msg, idx) => (
                  <div
                    key={idx}
                    className={`chat-row ${msg.sender === 'user' ? 'chat-row-user' : 'chat-row-ai'}`}
                  >
                    <div className={`chat-avatar ${msg.sender === 'user' ? 'chat-avatar-user' : 'chat-avatar-ai'}`}>
                      {msg.sender === 'user' ? 'YOU' : <Sparkles size={14} />}
                    </div>
                    <div
                      className={`chat-bubble ${msg.sender === 'user' ? 'chat-bubble-user' : 'chat-bubble-ai'}`}
                    >
                      <span className="chat-sender">
                        {msg.sender === 'user' ? 'Recruiter / You' : 'Portfolio Copilot Agent'}
                      </span>
                      {msg.sender === 'ai' ? (
                        <>
                          <ChatMarkdown content={msg.text} />
                          <AgentTracePanel
                            trace={msg.trace}
                            citations={msg.citations}
                            actions={msg.actions}
                            totalMs={msg.totalMs}
                            guardrails={msg.guardrails}
                            onOpenStudyById={openStudyById}
                          />
                        </>
                      ) : (
                        <div>{msg.text}</div>
                      )}
                    </div>
                  </div>
                ))}

                {isThinking && (
                  <div className="chat-row chat-row-ai">
                    <div className="chat-avatar chat-avatar-ai">
                      <Sparkles size={14} />
                    </div>
                    <div className="chat-bubble chat-bubble-ai">
                      <span className="chat-sender">Portfolio Copilot Agent</span>
                      <div className="chat-typing">
                        <span>
                          {serverStatus === 'ready'
                            ? 'Selecting tools & grounding response'
                            : 'Waking up agent server & selecting tools (first reply may take ~30s)'}
                        </span>
                        <span className="chat-typing-dots" aria-hidden="true">
                          <span />
                          <span />
                          <span />
                        </span>
                      </div>
                    </div>
                  </div>
                )}

                <div ref={chatEndRef} />
              </div>

              <div className="chat-suggestions">
                {SUGGESTED_PROMPTS.map((prompt, idx) => (
                  <button
                    key={idx}
                    type="button"
                    disabled={isThinking}
                    onClick={() => sendChatMessage(prompt)}
                    className="chat-chip"
                  >
                    {prompt}
                  </button>
                ))}
              </div>

              <form onSubmit={handleSendMessage} className="chat-input-bar">
                <input
                  type="text"
                  placeholder="Ask about Nitin's experience, request a what-if P&L simulation, or tell the agent to open any project..."
                  value={chatQuery}
                  onChange={(e) => setChatQuery(e.target.value)}
                  disabled={isThinking}
                  className="input-field"
                  style={{ flex: 1 }}
                />
                <button
                  type="submit"
                  disabled={isThinking || !chatQuery.trim()}
                  className="btn btn-primary"
                >
                  <Send size={15} />
                  {isThinking ? 'Running...' : 'Send'}
                </button>
              </form>
            </div>
          </div>
        )}

        {/* ==================== PAGE 5: AI AGENT LAB (MULTI-AGENT SHOWCASE) ==================== */}
        {activePage === 'agent-lab' && (
          <div key="agent-lab" className="ai-page-stack page-transition">
            <div className="page-header ai-page-header">
              <div>
                <span className="eyebrow">Applied Agent Engineering • Multi-Agent Systems &amp; Hybrid Tools</span>
                <h1 className="page-title">AI Agent Lab</h1>
                <p className="text-muted" style={{ fontSize: '0.92rem', marginTop: '0.3rem' }}>
                  Interactive multi-agent workflows demonstrating orchestration, structured JSON scoring, deterministic calculation tools, and guardrails.
                </p>
              </div>

              <div className="ai-mode-switcher" role="tablist" aria-label="AI Agent Lab Demos">
                {[
                  { id: 'jd-evaluator', label: '1. 3-Agent JD Fit Evaluator', icon: Target },
                  { id: 'cascade-swarm', label: '2. 4-Brain Supply Chain Swarm', icon: Network }
                ].map((mode) => {
                  const ModeIcon = mode.icon;
                  return (
                    <button
                      key={mode.id}
                      type="button"
                      role="tab"
                      aria-selected={labMode === mode.id}
                      onClick={() => setLabMode(mode.id)}
                      className={`ai-mode-btn ${labMode === mode.id ? 'active' : ''}`}
                    >
                      <ModeIcon size={15} />
                      <span>{mode.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {labMode === 'jd-evaluator' && (
              <JdFitEvaluator
                apiBase={AI_BACKEND_BASE}
                onOpenStudyById={openStudyById}
                onServerReady={() => setServerStatus('ready')}
              />
            )}

            {labMode === 'cascade-swarm' && (
              <div className="agent-panel-shell">
                <CascadeSimulator apiBase={AI_BACKEND_BASE} />
              </div>
            )}

            {/* Quick-Launch Strip for Hybrid Neuro-Symbolic Financial Simulators */}
            <div className="agent-panel-shell">
              <div className="card stack-sm">
                <div className="flex-between">
                  <div>
                    <span className="eyebrow">Hybrid Neuro-Symbolic Simulators</span>
                    <h3 style={{ fontSize: '1.05rem', fontWeight: 700 }}>
                      Interactive Deterministic P&amp;L &amp; BOM Models
                    </h3>
                  </div>
                  <span className="text-muted" style={{ fontSize: '0.82rem' }}>
                    Exact JS math paired with AI strategic tradeoff analysis
                  </span>
                </div>
                <div className="btn-row" style={{ gap: '0.55rem', paddingTop: '0.25rem' }}>
                  {[
                    { id: 'openai-smb', label: 'OpenAI SMB 3-Yr P&L' },
                    { id: 'caterpillar-taas', label: 'Caterpillar Fleet ARR' },
                    { id: 'ocean-view-pil', label: 'Ocean View Kiosk BOM' },
                    { id: 'nexaflow-cascade', label: 'NexaFlow ROI Payback' }
                  ].map((sim) => (
                    <button
                      key={sim.id}
                      type="button"
                      onClick={() => openStudyById(sim.id, 'financials')}
                      className="btn btn-outline"
                      style={{ padding: '0.5rem 0.9rem', fontSize: '0.82rem' }}
                    >
                      {sim.label}
                      <ArrowUpRight size={14} className="icon-shift" />
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ==================== PAGE 5: CERTIFICATIONS ==================== */}
        {activePage === 'certifications' && (
          <div key="certifications" className="stack-lg page-transition">
            <div className="page-header">
              <div>
                <span className="eyebrow">Verified Professional Credentials</span>
                <h1 className="page-title">Certifications & Product Leadership Credentials</h1>
                <p className="text-muted" style={{ fontSize: '0.88rem', marginTop: '0.25rem' }}>
                  Scrum Alliance CSPO®, Aha! Product Management Professional, and HRCI® / SHRM® dual-accredited Engineering Management credentials.
                </p>
              </div>
            </div>

            <div className="grid-3 stagger-grid">
              {CERTIFICATIONS.map((cert) => {
                const verificationIds = cert.certIds || [{ label: null, value: cert.certId }];
                return (
                  <div key={cert.id} className="card stack-md" style={{ justifyContent: 'space-between', display: 'flex', flexDirection: 'column' }}>
                    <div className="stack-md">
                      <div className="flex-between">
                        <span className="badge">{cert.provider}</span>
                        <span className="text-accent" style={{ fontSize: '0.78rem', fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}>
                          <ShieldCheck size={15} /> {cert.status}
                        </span>
                      </div>

                      <h2 style={{ fontSize: '1.15rem', fontWeight: 700 }}>{cert.name}</h2>

                      <div className="grid-2" style={{ gap: '0.75rem' }}>
                        <div className="subcard">
                          <div className="text-muted" style={{ fontSize: '0.7rem' }}>Issued On</div>
                          <div className="font-mono" style={{ fontSize: '0.82rem', fontWeight: 700 }}>{cert.issued}</div>
                        </div>
                        <div className="subcard">
                          <div className="text-muted" style={{ fontSize: '0.7rem' }}>Valid Until</div>
                          <div className="font-mono" style={{ fontSize: '0.82rem', fontWeight: 700 }}>{cert.validUntil}</div>
                        </div>
                      </div>

                      <div className="stack-sm">
                        <div className="eyebrow">Core Competencies Verified</div>
                        <div className="btn-row" style={{ gap: '0.4rem' }}>
                          {cert.skills.map((sk, i) => (
                            <span key={i} className="tag">{sk}</span>
                          ))}
                        </div>
                      </div>
                    </div>

                    <div className="divider-top stack-sm">
                      <div className="eyebrow" style={{ marginBottom: 0 }}>
                        {verificationIds.length > 1 ? 'Verification Certificate IDs' : 'Verification Certificate ID'}
                      </div>
                      {verificationIds.map((item) => (
                        <div key={item.value} className="subcard flex-between" style={{ padding: '0.55rem 0.75rem', gap: '0.5rem', flexWrap: 'nowrap' }}>
                          <div style={{ minWidth: 0 }}>
                            {item.label && (
                              <span className="text-muted font-mono" style={{ display: 'block', fontSize: '0.68rem', fontWeight: 600 }}>
                                {item.label}
                              </span>
                            )}
                            <code className="font-mono" style={{ fontSize: '0.72rem', wordBreak: 'break-all' }}>
                              {item.value}
                            </code>
                          </div>
                          <button
                            type="button"
                            onClick={() => copyCertId(item.value)}
                            className="btn btn-outline"
                            style={{ padding: '0.3rem 0.55rem', fontSize: '0.75rem', flexShrink: 0 }}
                            title={`Copy ${item.label ? `${item.label} ` : ''}Certificate ID`}
                          >
                            {copiedId === item.value ? <Check size={14} /> : <Copy size={14} />}
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </main>

      {/* ==================== CASE STUDY DEEP-DIVE MODAL ==================== */}
      {activeCaseStudy && (
        <div className="modal-backdrop" onClick={closeCaseStudy}>
          <div className="modal-window" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div className="stack-sm">
                <div className="btn-row">
                  <span className="badge">{activeCaseStudy.category}</span>
                  <span className="text-muted font-mono" style={{ fontSize: '0.78rem' }}>
                    {activeCaseStudy.organization} • {activeCaseStudy.date}
                  </span>
                </div>
                <h2 style={{ fontSize: '1.35rem', fontWeight: 700 }}>{activeCaseStudy.title}</h2>
                <p className="text-muted" style={{ fontSize: '0.88rem' }}>{activeCaseStudy.subtitle}</p>
              </div>
              <button type="button" onClick={closeCaseStudy} className="theme-btn" aria-label="Close modal">
                <X size={18} />
              </button>
            </div>

            <div className="modal-tabs">
              {[
                { id: 'summary', label: '1. Executive Summary & Problem' },
                { id: 'architecture', label: '2. Product Architecture & Solution' },
                { id: 'gtm', label: '3. Execution, GTM & Governance' },
                { id: 'financials', label: '4. Metrics, P&L & Tradeoff Matrix' },
                ...(activeCaseStudy.id === 'nexaflow-cascade'
                  ? [{ id: 'sandbox', label: '5. Live 4-Agent Sandbox' }]
                  : [])
              ].map((t) => (
                <button
                  type="button"
                  key={t.id}
                  onClick={() => setModalTab(t.id)}
                  className={`nav-tab ${modalTab === t.id ? 'active' : ''}`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            <div className="modal-body stack-md">
              <div className="grid-4">
                {activeCaseStudy.heroStats.map((st, i) => (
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
                  {activeCaseStudy.visual && (
                    <figure className="modal-visual">
                      <img src={activeCaseStudy.visual.src} alt={activeCaseStudy.visual.alt} loading="lazy" />
                      {activeCaseStudy.visual.caption && (
                        <figcaption>{activeCaseStudy.visual.caption}</figcaption>
                      )}
                    </figure>
                  )}

                  <div className="subcard stack-sm">
                    <h3 style={{ fontSize: '1.05rem', fontWeight: 700 }}>Executive Summary</h3>
                    <p className="text-secondary" style={{ fontSize: '0.94rem', lineHeight: 1.68 }}>{activeCaseStudy.summary}</p>
                  </div>

                  <div className="stack-sm">
                    <h3 className="section-title" style={{ fontSize: '1.05rem' }}>
                      <AlertTriangle size={17} className="text-accent" /> Problem Statement & Structural Constraints
                    </h3>
                    {activeCaseStudy.problem.map((prob, idx) => (
                      <div key={idx} className="subcard" style={{ fontSize: '0.92rem', lineHeight: 1.65 }}>
                        <strong className="font-mono text-accent">0{idx + 1}. </strong>
                        <span className="text-secondary">{prob}</span>
                      </div>
                    ))}
                  </div>

                  <div className="stack-sm">
                    <h3 className="section-title" style={{ fontSize: '1.05rem' }}>
                      <CheckCircle2 size={17} className="text-accent" /> Key Product & Program Takeaways
                    </h3>
                    <div className="grid-3">
                      {activeCaseStudy.takeaways.map((tk, idx) => (
                        <div key={idx} className="subcard" style={{ fontSize: '0.88rem', lineHeight: 1.6 }}>
                          {tk}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {modalTab === 'architecture' && (
                <div key="architecture" className="grid-2 modal-tab-panel">
                  {activeCaseStudy.solutionPillars.map((pillar, idx) => (
                    <div key={idx} className="subcard stack-sm">
                      <span className="eyebrow">Pillar 0{idx + 1}</span>
                      <h4 style={{ fontSize: '1.02rem', fontWeight: 700 }}>{pillar.name}</h4>
                      <p className="text-secondary" style={{ fontSize: '0.9rem', lineHeight: 1.62 }}>{pillar.desc}</p>
                    </div>
                  ))}
                </div>
              )}

              {modalTab === 'gtm' && (
                <div key="gtm" className="stack-md modal-tab-panel">
                  <div className="subcard stack-sm">
                    <span className="eyebrow">Core Execution Thesis</span>
                    <h3 style={{ fontSize: '1.12rem', fontWeight: 700 }}>{activeCaseStudy.gtmStrategy.headline}</h3>
                    <p className="text-secondary" style={{ fontSize: '0.92rem', lineHeight: 1.65 }}>{activeCaseStudy.gtmStrategy.metrics}</p>
                  </div>

                  <div className="stack-sm">
                    {activeCaseStudy.gtmStrategy.channels.map((ch, idx) => (
                      <div key={idx} className="subcard stack-sm">
                        <div style={{ fontWeight: 700, fontSize: '0.96rem' }}>{ch.channel}</div>
                        <p className="text-secondary" style={{ fontSize: '0.9rem', lineHeight: 1.62 }}>{ch.detail}</p>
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
                          {activeCaseStudy.financials.headers.map((h, i) => (
                            <th key={i}>{h}</th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {activeCaseStudy.financials.rows.map((row, rIdx) => (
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
                    <span className="text-secondary">{activeCaseStudy.financials.note}</span>
                  </div>

                  <FinancialSimulator
                    studyId={activeCaseStudy.id}
                    onAskAiWithScenario={handleAskAiWithScenario}
                  />
                </div>
              )}

              {modalTab === 'sandbox' && activeCaseStudy.id === 'nexaflow-cascade' && (
                <div key="sandbox" className="modal-tab-panel">
                  <CascadeSimulator apiBase={AI_BACKEND_BASE} compact />
                </div>
              )}
            </div>

            <div className="modal-footer">
              <div className="text-muted" style={{ fontSize: '0.82rem' }}>
                Authored by <strong style={{ color: 'var(--text-main)' }}>{PROFILE.name}</strong>
              </div>
              <div className="btn-row">
                <button type="button" onClick={copyShareLink} className="btn btn-outline">
                  {copiedLink ? <Check size={14} /> : <Link2 size={14} />}
                  {copiedLink ? 'Link Copied' : 'Copy Share Link'}
                </button>
                {activeCaseStudy.liveUrl && (
                  <a
                    href={activeCaseStudy.liveUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="btn btn-primary"
                  >
                    Open Live Project Link <ExternalLink size={14} />
                  </a>
                )}
                <button type="button" onClick={closeCaseStudy} className="btn btn-secondary">
                  Close Window
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Floating Quick-Access AI Assistant Launcher (Tablet & Desktop) */}
      {activePage !== 'ai-assistant' && !activeCaseStudy && (
        <button
          type="button"
          onClick={() => navigateTo('ai-assistant')}
          className="ai-fab"
          aria-label="Open Ask My Portfolio AI Assistant"
        >
          <Sparkles size={16} />
          <span>Ask My Portfolio AI</span>
          <span
            className={`ai-live-dot ${serverStatus === 'waking' ? 'ai-live-dot-waking' : ''}`}
            aria-hidden="true"
          />
        </button>
      )}

      {/* Fixed Bottom Tab Bar for Mobile Phones */}
      <nav className="mobile-bottom-nav" aria-label="Mobile navigation">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <button
              type="button"
              key={item.id}
              onClick={() => navigateTo(item.id)}
              className={`mobile-nav-item ${item.isAi ? 'mobile-nav-item-ai' : ''} ${activePage === item.id ? 'active' : ''}`}
            >
              <span className="mobile-nav-icon">
                <Icon size={18} />
                {item.isAi && (
                  <span
                    className={`mobile-ai-dot ${serverStatus === 'waking' ? 'ai-live-dot-waking' : ''}`}
                    aria-hidden="true"
                  />
                )}
              </span>
              <span className="mobile-nav-label">{item.shortLabel}</span>
            </button>
          );
        })}
      </nav>

      {/* Footer */}
      <footer className="site-footer">
        <div className="container footer-inner">
          <div className="footer-copy">
            © {CURRENT_YEAR} <strong style={{ color: 'var(--text-main)' }}>{PROFILE.name}</strong> • {PROFILE.role}
          </div>
          <div className="footer-links">
            <a href={`mailto:${PROFILE.emailPrimary}`} className="meta-link">{PROFILE.emailPrimary}</a>
            <span className="footer-sep" aria-hidden="true">•</span>
            <a href={PROFILE.linkedin} target="_blank" rel="noreferrer" className="meta-link">linkedin.com/in/nitinjv</a>
            <span className="footer-sep" aria-hidden="true">•</span>
            <span>CSPO® Certified (ID: {CERTIFICATIONS[0].certId})</span>
          </div>
        </div>
      </footer>
    </div>
  );
}