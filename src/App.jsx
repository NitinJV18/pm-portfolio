import React, { useState, useRef, useEffect, useMemo, useCallback } from 'react';
import {
  Briefcase,
  Award,
  Sparkles,
  Layers,
  ExternalLink,
  ChevronRight,
  ChevronDown,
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
  EXECUTIVE_SNAPSHOT,
  ABOUT_NARRATIVE,
  JOURNEY_TIMELINE,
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
import JourneyTimeline from './components/JourneyTimeline';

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

const INITIAL_CHAT_HISTORY = [];

const VALID_PAGES = new Set(['overview', 'experience', 'projects', 'certifications', 'ai-assistant']);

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

const WELCOME_PROMPT_CARDS = [
  {
    tag: 'Personal Story',
    title: 'Turning Point & Leadership',
    prompt: "Walk me through Nitin's turning point at Amdocs, his Malaysia leadership story, and core values."
  },
  {
    tag: 'JD Role Fit',
    title: 'AI Product Manager Fit',
    prompt: 'Evaluate Nitin for an AI Product Manager role with matching metrics, case studies, and ramp areas.'
  },
  {
    tag: 'JD Role Fit',
    title: 'Technical Program Manager Fit',
    prompt: 'Evaluate Nitin for a Technical Program Manager (TPM) role with verified experience and governance proof.'
  },
  {
    tag: 'Case Studies',
    title: 'Ocean View PIL & OpenAI SMB',
    prompt: 'Summarize the key decisions, architecture, and numbers behind Ocean View PIL and OpenAI ChatGPT Business.'
  }
];

const SUGGESTED_PROMPTS = [
  "Nitin's Amdocs turning point & values",
  'Evaluate for AI Product Manager',
  'Evaluate for Technical Program Manager',
  'Top metrics across case studies'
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
  const [copiedMsgIdx, setCopiedMsgIdx] = useState(null);
  const [expandedCertId, setExpandedCertId] = useState(null);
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

  // Portfolio Copilot Agent State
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

  const formatCredentialId = (value) => {
    if (!value) return '';
    if (value.length > 34 && /^[a-f0-9]+$/i.test(value)) {
      return `${value.slice(0, 12)}...${value.slice(-10)}`;
    }
    return value;
  };

  const copyChatReply = (text, idx) => {
    navigator.clipboard.writeText(text);
    setCopiedMsgIdx(idx);
    setTimeout(() => setCopiedMsgIdx(null), 2000);
  };

  const sendChatMessage = async (rawMessage) => {
    const userMsg = rawMessage.trim();
    if (!userMsg || isThinking) return;

    // Pass recent conversation turns for multi-turn memory
    const recentHistory = chatHistory.slice(-8);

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
          text: data.reply || data.error || 'Sorry, no response received.'
        }
      ]);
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

  const handleChatKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendChatMessage(chatQuery);
    }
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
          </nav>

          <button
            type="button"
            onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}
            className="theme-btn header-theme-btn"
            title={theme === 'light' ? 'Switch to Dark Mode' : 'Switch to Light Mode'}
            aria-label={theme === 'light' ? 'Switch to Dark Mode' : 'Switch to Light Mode'}
          >
            {theme === 'light' ? <Moon size={16} /> : <Sun size={16} />}
          </button>
        </div>
      </header>

      {/* Main Router View */}
      <main className={activePage === 'ai-assistant' ? 'main-content main-content-fullscreen' : 'container main-content'}>
        {/* ==================== PAGE 1: OVERVIEW ==================== */}
        {activePage === 'overview' && (
          <div key="overview" className="stack-lg page-transition">
            {/* Executive Hero Section */}
            <section className="card card-lg hero-card stack-md">
              <div className="hero-grid">
                <div className="stack-md">
                  <div className="stack-sm">
                    <div>
                      <span className="badge">
                        Engineering • Product • Project • Program Leadership
                      </span>
                    </div>
                    <h1 className="hero-title" style={{ margin: '0.25rem 0 0' }}>
                      Hi, I’m {PROFILE.shortName}. <span className="hero-highlight">{PROFILE.tagline}</span>
                    </h1>
                    <p className="text-secondary hero-bio">
                      {PROFILE.bio}
                    </p>
                  </div>

                  <div className="btn-row hero-actions">
                    <button type="button" onClick={() => navigateTo('projects')} className="btn btn-primary">
                      Explore Case Studies ({CASE_STUDIES.length})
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
                </div>

                {/* Right Column: Executive Profile At a Glance */}
                <aside className="hero-snapshot" aria-label="Executive profile snapshot">
                  <div className="hero-snapshot-head">
                    <span className="eyebrow" style={{ marginBottom: 0 }}>Executive Snapshot</span>
                    <span className="gantt-status-live font-mono">
                      <span className="ai-live-dot" aria-hidden="true" />
                      Raleigh, NC
                    </span>
                  </div>

                  <div className="snapshot-list">
                    <div className="snapshot-row">
                      <span className="snapshot-label">Current Focus</span>
                      <span className="snapshot-value">{EXECUTIVE_SNAPSHOT.currentFocus}</span>
                    </div>

                    <div className="snapshot-row">
                      <span className="snapshot-label">Industry Foundation</span>
                      <span className="snapshot-value">{EXECUTIVE_SNAPSHOT.priorIndustry}</span>
                    </div>

                    <div className="snapshot-row">
                      <span className="snapshot-label">Target Roles</span>
                      <span className="snapshot-value text-accent" style={{ fontWeight: 600 }}>
                        {EXECUTIVE_SNAPSHOT.availability}
                      </span>
                    </div>

                    <div className="snapshot-row">
                      <span className="snapshot-label">Verified Credentials</span>
                      <div className="btn-row" style={{ gap: '0.35rem', marginTop: '0.15rem' }}>
                        {EXECUTIVE_SNAPSHOT.credentials.map((cred) => (
                          <span key={cred} className="tag font-mono" style={{ fontSize: '0.72rem', padding: '0.2rem 0.55rem' }}>
                            {cred}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="snapshot-row">
                      <span className="snapshot-label">Leadership Principles</span>
                      <div className="btn-row" style={{ gap: '0.35rem', marginTop: '0.15rem' }}>
                        {EXECUTIVE_SNAPSHOT.values.map((val) => (
                          <span key={val} className="badge" style={{ fontSize: '0.72rem', padding: '0.2rem 0.6rem' }}>
                            {val}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="faith-note divider-top" style={{ paddingTop: '0.75rem', fontSize: '0.82rem' }}>
                    <Heart size={14} className="text-accent" style={{ flexShrink: 0 }} />
                    <span>
                      Student leader at <strong>Ignite Campus Ministry</strong> · Young adult leader &amp; worship team at <strong>CityMovement Church Raleigh</strong>
                    </span>
                  </div>
                </aside>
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

            {/* Interactive Story & Journey Timeline */}
            <JourneyTimeline
              items={JOURNEY_TIMELINE}
              onViewFullResume={() => navigateTo('experience')}
              onAskAboutStory={handleAskAiWithScenario}
            />

            {/* Get to Know Me: Personal Story, Leadership & Purpose */}
            <section className="stack-md">
              <div className="flex-between">
                <div>
                  <span className="eyebrow">Get to Know Me</span>
                  <h2 className="section-title">My Story, Values &amp; Leadership Perspective</h2>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    handleAskAiWithScenario(
                      "Give me a concise executive introduction to Nitin: his turning point from Amdocs to NC State M.E.M., his Malaysia leadership story, and the values he brings to a team."
                    )
                  }
                  className="btn btn-outline"
                >
                  <Sparkles size={15} />
                  Ask AI About My Story
                </button>
              </div>

              <div className="grid-3 stagger-grid">
                {ABOUT_NARRATIVE.map((item) => (
                  <article key={item.id} className="card story-card">
                    <span className="eyebrow" style={{ marginBottom: 0 }}>{item.eyebrow}</span>
                    <h3 className="story-card-title">{item.title}</h3>
                    <p className="story-card-body">{item.body}</p>
                    <div className="btn-row" style={{ gap: '0.4rem', paddingTop: '0.35rem' }}>
                      {item.tags.map((tag) => (
                        <span key={tag} className="tag" style={{ fontSize: '0.73rem' }}>
                          {tag}
                        </span>
                      ))}
                    </div>
                  </article>
                ))}
              </div>
            </section>

            {/* Engineering Management 4-Pillar Scope */}
            <section className="stack-md">
              <div className="flex-between">
                <div>
                  <span className="eyebrow">Core Capabilities</span>
                  <h2 className="section-title">How I Deliver Across Disciplines</h2>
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
                        <span>Review Case Study</span>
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
                  Select any project card to review the executive summary, solution architecture, go-to-market plan, and financial model.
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

        {/* ==================== PAGE 4: ASK MY PORTFOLIO AI (FULL-SCREEN Q&A + JD FITTER) ==================== */}
        {activePage === 'ai-assistant' && (
          <div key="ai-assistant" className="chat-container page-transition">
            <div className="chat-header">
              <div className="chat-header-inner">
                <div className="chat-brand-bar">
                  <div className="chat-avatar chat-avatar-ai chat-brand-icon">
                    <Sparkles size={17} />
                  </div>
                  <div style={{ minWidth: 0 }}>
                    <div className="chat-title-row">
                      <h1 className="chat-header-title">
                        Portfolio AI &amp; JD Fitter
                      </h1>
                      <span className="tag font-mono" style={{ fontSize: '0.68rem', padding: '0.16rem 0.5rem' }}>
                        Q&amp;A + Role Fit
                      </span>
                    </div>
                    <p className="text-muted chat-header-sub">
                      Grounded in Nitin&apos;s verified experience, {CASE_STUDIES.length} case studies &amp; leadership story
                    </p>
                  </div>
                </div>
                <div className="btn-row" style={{ gap: '0.5rem', flexShrink: 0 }}>
                  {serverStatus === 'ready' && (
                    <span className="badge font-mono">
                      <span className="ai-live-dot" aria-hidden="true" />
                      AI Ready
                    </span>
                  )}
                  {serverStatus === 'waking' && (
                    <span className="badge badge-amber font-mono" title="Render free-tier server is starting up in the background">
                      <span className="ai-live-dot ai-live-dot-waking" aria-hidden="true" />
                      Waking up AI...
                    </span>
                  )}
                  {serverStatus === 'offline' && (
                    <button
                      type="button"
                      onClick={wakeBackend}
                      className="badge badge-amber font-mono"
                      style={{ cursor: 'pointer' }}
                    >
                      Wake AI Server
                    </button>
                  )}
                  {chatHistory.length > 0 && (
                    <button
                      type="button"
                      onClick={handleResetChat}
                      disabled={isThinking}
                      className="btn btn-outline"
                      style={{ padding: '0.4rem 0.8rem', fontSize: '0.78rem' }}
                      title="Start a fresh conversation"
                    >
                      <RotateCcw size={13} />
                      New Chat
                    </button>
                  )}
                </div>
              </div>
            </div>

            <div className="chat-messages">
              <div className="chat-messages-inner">
                {chatHistory.length === 0 ? (
                  <div className="chat-welcome">
                    <div className="chat-welcome-icon">
                      <Sparkles size={24} />
                    </div>
                    <h2 className="chat-welcome-title">
                      Ask anything about Nitin, or paste a full Job Description.
                    </h2>
                    <p className="chat-welcome-sub">
                      Get direct, verified answers with exact metrics, or paste a Job Description below for an instant structured Role-Fit Breakdown.
                    </p>

                    <div className="chat-welcome-grid">
                      {WELCOME_PROMPT_CARDS.map((card, idx) => (
                        <button
                          key={idx}
                          type="button"
                          disabled={isThinking}
                          onClick={() => sendChatMessage(card.prompt)}
                          className="chat-prompt-card"
                        >
                          <div className="chat-prompt-card-top">
                            <span className="eyebrow" style={{ marginBottom: 0 }}>{card.tag}</span>
                            <ArrowUpRight size={15} className="text-muted chat-prompt-arrow" />
                          </div>
                          <div className="chat-prompt-card-title">{card.title}</div>
                          <div className="chat-prompt-card-desc">{card.prompt}</div>
                        </button>
                      ))}
                    </div>
                  </div>
                ) : (
                  <>
                    {chatHistory.map((msg, idx) => (
                      <div
                        key={idx}
                        className={`chat-row ${msg.sender === 'user' ? 'chat-row-user' : 'chat-row-ai'}`}
                      >
                        <div className={`chat-avatar ${msg.sender === 'user' ? 'chat-avatar-user' : 'chat-avatar-ai'}`}>
                          {msg.sender === 'user' ? 'YOU' : <Sparkles size={15} />}
                        </div>
                        <div
                          className={`chat-bubble ${msg.sender === 'user' ? 'chat-bubble-user' : 'chat-bubble-ai'}`}
                        >
                          <div className="chat-bubble-head">
                            <span className="chat-sender" style={{ marginBottom: 0 }}>
                              {msg.sender === 'user' ? 'You' : 'Portfolio Assistant'}
                            </span>
                            {msg.sender === 'ai' && (
                              <button
                                type="button"
                                onClick={() => copyChatReply(msg.text, idx)}
                                className="chat-copy-btn"
                                title="Copy response"
                              >
                                {copiedMsgIdx === idx ? (
                                  <>
                                    <Check size={12} />
                                    <span>Copied</span>
                                  </>
                                ) : (
                                  <>
                                    <Copy size={12} />
                                    <span>Copy</span>
                                  </>
                                )}
                              </button>
                            )}
                          </div>
                          {msg.sender === 'ai' ? (
                            <ChatMarkdown content={msg.text} />
                          ) : (
                            <div style={{ whiteSpace: 'pre-wrap' }}>{msg.text}</div>
                          )}
                        </div>
                      </div>
                    ))}

                    {isThinking && (
                      <div className="chat-row chat-row-ai">
                        <div className="chat-avatar chat-avatar-ai">
                          <Sparkles size={15} />
                        </div>
                        <div className="chat-bubble chat-bubble-ai">
                          <span className="chat-sender">Portfolio Assistant</span>
                          <div className="chat-typing">
                            <span>
                              {serverStatus === 'ready'
                                ? 'Analyzing verified portfolio data'
                                : 'Waking up server & analyzing (first reply may take ~30s)'}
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
                  </>
                )}

                <div ref={chatEndRef} />
              </div>
            </div>

            <div className="chat-composer-wrap">
              <div className="chat-composer-inner">
                {chatHistory.length > 0 && (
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
                )}

                <form onSubmit={handleSendMessage} className="chat-composer-box">
                  <textarea
                    rows={3}
                    placeholder="Ask a direct question about Nitin, or paste a full Job Description here to evaluate role fit..."
                    value={chatQuery}
                    onChange={(e) => setChatQuery(e.target.value)}
                    onKeyDown={handleChatKeyDown}
                    disabled={isThinking}
                    className="chat-composer-textarea"
                  />
                  <div className="chat-composer-bar">
                    <span className="chat-composer-hint">
                      Enter to send · Shift + Enter for new line · Supports full Job Descriptions
                    </span>
                    <button
                      type="submit"
                      disabled={isThinking || !chatQuery.trim()}
                      className="btn btn-primary chat-send-btn"
                    >
                      <Send size={15} />
                      <span>{isThinking ? 'Sending...' : 'Send'}</span>
                    </button>
                  </div>
                </form>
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
                <h1 className="page-title">Certifications &amp; Leadership Credentials</h1>
                <p className="text-muted" style={{ fontSize: '0.9rem', marginTop: '0.25rem' }}>
                  Verified credentials spanning product ownership, roadmap strategy, engineering leadership, and interdisciplinary team culture.
                </p>
              </div>
            </div>

            <div className="grid-2 cert-grid stagger-grid">
              {CERTIFICATIONS.map((cert) => {
                const verificationIds = cert.certIds || [{ label: 'Credential ID', value: cert.certId }];
                const hasModules = Array.isArray(cert.modules) && cert.modules.length > 0;
                const isExpanded = expandedCertId === cert.id;
                return (
                  <article key={cert.id} className="card cert-card">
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
                              onClick={() => copyCertId(item.value)}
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
                { id: 'financials', label: '4. Metrics, P&L & Tradeoff Matrix' }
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

      {/* Footer (hidden on full-screen AI workspace) */}
      {activePage !== 'ai-assistant' && (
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
              <span>CSPO® Certified (ID: {CERTIFICATIONS.find((c) => c.id === 'cspo')?.certId})</span>
            </div>
          </div>
        </footer>
      )}
    </div>
  );
}