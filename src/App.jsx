import React, { useState, useEffect, useCallback, lazy, Suspense } from 'react';
import { flushSync } from 'react-dom';
import {
  Briefcase,
  Award,
  Sparkles,
  Layers,
  GraduationCap
} from 'lucide-react';
import { PROFILE, CASE_STUDIES, CERTIFICATIONS } from './data/portfolioData';
import { usePortfolioChat } from './hooks/usePortfolioChat';
import { useBrandMotion } from './hooks/useBrandMotion';
import { initAnalytics, trackEvent } from './utils/analytics';
import Header from './components/Header';
import OverviewPage from './components/OverviewPage';
import CursorProjectPreview from './components/CursorProjectPreview';
import ErrorBoundary from './components/ErrorBoundary';

const loadExperiencePage = () => import('./components/ExperiencePage');
const loadProjectsPage = () => import('./components/ProjectsPage');
const loadCredentialsPage = () => import('./components/CredentialsPage');
const loadAiChatPage = () => import('./components/AiChatPage');
const loadCaseStudyModal = () => import('./components/CaseStudyModal');
const loadCommandPalette = () => import('./components/CommandPalette');

const ExperiencePage = lazy(loadExperiencePage);
const ProjectsPage = lazy(loadProjectsPage);
const CredentialsPage = lazy(loadCredentialsPage);
const AiChatPage = lazy(loadAiChatPage);
const CaseStudyModal = lazy(loadCaseStudyModal);
const CommandPalette = lazy(loadCommandPalette);

const PAGE_PREFETCHERS = {
  experience: loadExperiencePage,
  projects: () => {
    loadProjectsPage();
    loadCaseStudyModal();
  },
  certifications: loadCredentialsPage,
  'ai-assistant': loadAiChatPage
};

const CURRENT_YEAR = new Date().getFullYear();
const VALID_PAGES = new Set(['overview', 'experience', 'projects', 'certifications', 'ai-assistant']);
const BASE_PATH = import.meta.env.BASE_URL.replace(/\/+$/, '');
const LEGACY_PROJECT_ALIASES = {
  'ocean-view-pil': 'fitseal-pil'
};

function buildRoutePath(pageId, studyId = null) {
  if (studyId) {
    return `${BASE_PATH}/projects/${studyId}`;
  }
  if (!pageId || pageId === 'overview') {
    return `${BASE_PATH}/`;
  }
  return `${BASE_PATH}/${pageId}`;
}

function resolveProjectStudy(rawSlug) {
  if (!rawSlug) return { study: null, wasAlias: false };
  const normalized = decodeURIComponent(rawSlug).trim().toLowerCase();
  const mappedId = LEGACY_PROJECT_ALIASES[normalized] || normalized;
  const study = CASE_STUDIES.find((c) => c.id === mappedId) || null;
  return { study, wasAlias: Boolean(study && mappedId !== normalized) };
}

function parseRouteSegments(rawRoute) {
  const cleaned = rawRoute.replace(/^\/+|\/+$/g, '');
  if (!cleaned) return null;

  const [segment, subId] = cleaned.split('/');
  if (segment === 'projects' && subId) {
    const { study, wasAlias } = resolveProjectStudy(subId);
    return {
      page: 'projects',
      study,
      canonicalUrl: study ? buildRoutePath('projects', study.id) : null,
      wasAlias
    };
  }

  if (VALID_PAGES.has(segment)) {
    return {
      page: segment,
      study: null,
      canonicalUrl: buildRoutePath(segment),
      wasAlias: false
    };
  }

  return null;
}

function parseCurrentRoute() {
  // 1. Support legacy/internal hash routes (e.g. #projects/fitseal-pil, #experience)
  const rawHash = window.location.hash.replace(/^#\/?/, '').trim();
  if (rawHash) {
    const hashRoute = parseRouteSegments(rawHash);
    if (hashRoute) {
      return {
        page: hashRoute.page,
        study: hashRoute.study,
        canonicalUrl: hashRoute.canonicalUrl
      };
    }
  }

  // 2. Support query-string project links (e.g. ?project=fitseal-pil)
  const params = new URLSearchParams(window.location.search);
  const queryProject = params.get('project');
  if (queryProject) {
    const { study } = resolveProjectStudy(queryProject);
    if (study) {
      return {
        page: 'projects',
        study,
        canonicalUrl: buildRoutePath('projects', study.id)
      };
    }
  }

  // 3. Primary clean path routes (e.g. /pm-portfolio/projects/fitseal-pil)
  let relPath = window.location.pathname;
  if (BASE_PATH && relPath.startsWith(BASE_PATH)) {
    relPath = relPath.slice(BASE_PATH.length);
  }
  const pathRoute = parseRouteSegments(relPath);
  if (pathRoute) {
    return {
      page: pathRoute.page,
      study: pathRoute.study,
      canonicalUrl: pathRoute.wasAlias ? pathRoute.canonicalUrl : null
    };
  }

  return { page: 'overview', study: null, canonicalUrl: null };
}

export default function App() {
  const [theme, setTheme] = useState(() => {
    try {
      const saved =
        localStorage.getItem('nitinjv-theme') || localStorage.getItem('nv-portfolio-theme-v3');
      return saved === 'dark' ? 'dark' : 'light';
    } catch {
      return 'light';
    }
  });
  const [activePage, setActivePage] = useState(() => parseCurrentRoute().page);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [activeCaseStudy, setActiveCaseStudy] = useState(() => parseCurrentRoute().study);
  const [modalTab, setModalTab] = useState('summary');
  const [scrollProgress, setScrollProgress] = useState(0);
  const [isPaletteOpen, setIsPaletteOpen] = useState(false);
  const [hoveredStudy, setHoveredStudy] = useState(null);
  const [curtainKey, setCurtainKey] = useState(0);

  const chat = usePortfolioChat(activePage === 'ai-assistant');
  useBrandMotion(`${activePage}:${selectedCategory}`);

  useEffect(() => {
    initAnalytics();
  }, []);

  useEffect(() => {
    trackEvent('page', activePage);
  }, [activePage]);

  useEffect(() => {
    if (activeCaseStudy?.id) {
      trackEvent('project', activeCaseStudy.id);
    }
  }, [activeCaseStudy]);

  useEffect(() => {
    const handleGlobalShortcut = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        loadCommandPalette();
        setIsPaletteOpen((open) => !open);
      }
    };
    window.addEventListener('keydown', handleGlobalShortcut);
    return () => window.removeEventListener('keydown', handleGlobalShortcut);
  }, []);

  useEffect(() => {
    const pageTitles = {
      overview: 'Engineering Management & Leadership Portfolio',
      experience: 'Experience & Bio',
      projects: 'Projects & Case Studies',
      certifications: 'Verified Credentials',
      'ai-assistant': 'Portfolio AI'
    };
    const prefix = activeCaseStudy ? activeCaseStudy.title : pageTitles[activePage] || 'Portfolio';
    document.title = `${prefix} | ${PROFILE.name}`;
  }, [activePage, activeCaseStudy]);

  // Sync browser Back/Forward navigation, clean path URLs, and internal hash links
  useEffect(() => {
    const initial = parseCurrentRoute();
    if (initial.canonicalUrl) {
      window.history.replaceState(null, '', initial.canonicalUrl);
    }

    const handleRouteChange = () => {
      const next = parseCurrentRoute();
      if (next.canonicalUrl) {
        window.history.replaceState(null, '', next.canonicalUrl);
      }
      setActivePage(next.page);
      setActiveCaseStudy(next.study);
      if (next.study) setModalTab('summary');
      window.scrollTo({ top: 0 });
    };
    window.addEventListener('popstate', handleRouteChange);
    window.addEventListener('hashchange', handleRouteChange);
    return () => {
      window.removeEventListener('popstate', handleRouteChange);
      window.removeEventListener('hashchange', handleRouteChange);
    };
  }, []);

  useEffect(() => {
    const isDark = theme === 'dark';
    document.documentElement.setAttribute('data-theme', theme);
    document.documentElement.style.colorScheme = theme;
    const canvasColor = isDark ? '#0E1318' : '#F7F5F0';
    document.documentElement.style.backgroundColor = canvasColor;
    document.body.style.backgroundColor = canvasColor;
    const themeMeta = document.querySelector('meta[name="theme-color"]');
    if (themeMeta) {
      themeMeta.setAttribute('content', canvasColor);
    }
    try {
      localStorage.setItem('nitinjv-theme', theme);
      localStorage.setItem('nv-portfolio-theme-v3', theme);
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

  const prefetchPage = useCallback((pageId) => {
    PAGE_PREFETCHERS[pageId]?.();
  }, []);

  const runWithTransition = useCallback((updateFn, withCurtainFallback = false) => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!prefersReduced && typeof document.startViewTransition === 'function') {
      document.startViewTransition(() => {
        flushSync(updateFn);
      });
    } else {
      if (!prefersReduced && withCurtainFallback) {
        setCurtainKey((k) => k + 1);
      }
      updateFn();
    }
  }, []);

  const navigateTo = useCallback(
    (pageId) => {
      setHoveredStudy(null);
      runWithTransition(() => {
        setActiveCaseStudy(null);
        setActivePage(pageId);
        const nextUrl = buildRoutePath(pageId);
        if (window.location.pathname !== nextUrl || window.location.hash || window.location.search) {
          window.history.pushState(null, '', nextUrl);
        }
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }, true);
    },
    [runWithTransition]
  );

  const openCaseStudy = useCallback(
    (study, tab = 'summary') => {
      setHoveredStudy(null);
      runWithTransition(() => {
        setActiveCaseStudy(study);
        setModalTab(tab);
        const nextUrl = buildRoutePath('projects', study.id);
        if (window.location.pathname !== nextUrl || window.location.hash || window.location.search) {
          window.history.pushState(null, '', nextUrl);
        }
      }, false);
    },
    [runWithTransition]
  );

  const closeCaseStudy = useCallback(() => {
    runWithTransition(() => {
      setActiveCaseStudy(null);
      const fallbackUrl = buildRoutePath(activePage);
      if (window.location.pathname !== fallbackUrl || window.location.hash || window.location.search) {
        window.history.pushState(null, '', fallbackUrl);
      }
    }, false);
  }, [activePage, runWithTransition]);

  const handleAskAiWithScenario = useCallback(
    (promptText) => {
      chat.queuePrompt(promptText);
      setActiveCaseStudy(null);
      setActivePage('ai-assistant');
      window.history.pushState(null, '', buildRoutePath('ai-assistant'));
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [chat]
  );

  const navItems = [
    { id: 'overview', label: 'Overview', shortLabel: 'Home', icon: Layers },
    { id: 'experience', label: 'Experience', shortLabel: 'Bio', icon: GraduationCap },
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
    { id: 'ai-assistant', label: 'Ask My AI', shortLabel: 'Ask AI', icon: Sparkles, isAi: true }
  ];

  return (
    <div className={`app-shell ${theme === 'dark' ? 'dark-theme' : ''}`}>
      <div className="parallax-grid" aria-hidden="true" />
      {curtainKey > 0 && (
        <div key={curtainKey} className="page-curtain is-active" aria-hidden="true" />
      )}
      <CursorProjectPreview study={activeCaseStudy ? null : hoveredStudy} />
      <a href="#main-content" className="skip-link">
        Skip to content
      </a>

      <Header
        navItems={navItems}
        activePage={activePage}
        navigateTo={navigateTo}
        onPrefetchPage={prefetchPage}
        onOpenCommandPalette={() => {
          loadCommandPalette();
          setIsPaletteOpen(true);
        }}
        theme={theme}
        onToggleTheme={() => setTheme((t) => (t === 'light' ? 'dark' : 'light'))}
        serverStatus={chat.serverStatus}
        scrollProgress={scrollProgress}
      />

      <ErrorBoundary>
        <main
          id="main-content"
          tabIndex={-1}
          className={activePage === 'ai-assistant' ? 'main-content main-content-fullscreen' : 'container main-content'}
        >
          {activePage === 'overview' && (
            <OverviewPage
              navigateTo={navigateTo}
              onOpenCaseStudy={openCaseStudy}
              onHoverCaseStudy={setHoveredStudy}
              onPrefetchProjects={() => prefetchPage('projects')}
              serverStatus={chat.serverStatus}
              onAskAboutStory={handleAskAiWithScenario}
            />
          )}

          <Suspense fallback={<div className="container main-content text-muted" role="status" aria-live="polite">Loading section…</div>}>
            {activePage === 'experience' && <ExperiencePage />}

            {activePage === 'projects' && (
              <ProjectsPage
                selectedCategory={selectedCategory}
                onSelectCategory={setSelectedCategory}
                onOpenCaseStudy={openCaseStudy}
                onHoverCaseStudy={setHoveredStudy}
              />
            )}

            {activePage === 'ai-assistant' && (
              <AiChatPage
                chatHistory={chat.chatHistory}
                chatQuery={chat.chatQuery}
                onChatQueryChange={chat.setChatQuery}
                onSendMessage={chat.sendChatMessage}
                onStopGenerating={chat.stopGenerating}
                onResetChat={chat.resetChat}
                isThinking={chat.isThinking}
                serverStatus={chat.serverStatus}
                onWakeBackend={chat.wakeBackend}
                chatEndRef={chat.chatEndRef}
              />
            )}

            {activePage === 'certifications' && <CredentialsPage />}
          </Suspense>
        </main>

        {activeCaseStudy && (
          <Suspense fallback={null}>
            <CaseStudyModal
              study={activeCaseStudy}
              modalTab={modalTab}
              onTabChange={setModalTab}
              onSelectStudy={openCaseStudy}
              onClose={closeCaseStudy}
              onAskAi={handleAskAiWithScenario}
            />
          </Suspense>
        )}

        {isPaletteOpen && (
          <Suspense fallback={null}>
            <CommandPalette
              isOpen={isPaletteOpen}
              onClose={() => setIsPaletteOpen(false)}
              navigateTo={navigateTo}
              onOpenCaseStudy={openCaseStudy}
              theme={theme}
              onToggleTheme={() => setTheme((t) => (t === 'light' ? 'dark' : 'light'))}
            />
          </Suspense>
        )}
      </ErrorBoundary>

      {/* Floating Quick-Access AI Assistant Launcher (Tablet & Desktop) */}
      {activePage !== 'ai-assistant' && !activeCaseStudy && (
        <button
          type="button"
          onClick={() => navigateTo('ai-assistant')}
          onMouseEnter={() => prefetchPage('ai-assistant')}
          className="ai-fab"
          aria-label="Open Ask My Portfolio AI Assistant"
        >
          <Sparkles size={16} />
          <span>Ask My Portfolio AI</span>
          <span
            className={`ai-live-dot ${chat.serverStatus === 'waking' ? 'ai-live-dot-waking' : ''}`}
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
              aria-current={activePage === item.id ? 'page' : undefined}
              className={`mobile-nav-item ${item.isAi ? 'mobile-nav-item-ai' : ''} ${activePage === item.id ? 'active' : ''}`}
            >
              <span className="mobile-nav-icon">
                <Icon size={18} />
                {item.isAi && (
                  <span
                    className={`mobile-ai-dot ${chat.serverStatus === 'waking' ? 'ai-live-dot-waking' : ''}`}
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
              Built by <strong style={{ color: 'var(--text-primary)' }}>Nitin J Vedanand</strong> ·{' '}
              <a href="https://nitinjv.me" className="link-sweep" style={{ color: 'var(--accent-primary)', fontWeight: 600 }}>
                nitinjv.me
              </a>{' '}
              <span className="footer-sep" aria-hidden="true">•</span> © {CURRENT_YEAR}
            </div>
            <div className="footer-links">
              <a href="https://github.com/NitinJV18" target="_blank" rel="noreferrer" className="meta-link link-sweep">
                GitHub
              </a>
              <span className="footer-sep" aria-hidden="true">•</span>
              <a href={PROFILE.linkedin} target="_blank" rel="noreferrer" className="meta-link link-sweep">
                LinkedIn
              </a>
              <span className="footer-sep" aria-hidden="true">•</span>
              <a href={`mailto:${PROFILE.emailPrimary}`} className="meta-link link-sweep">
                {PROFILE.emailPrimary}
              </a>
              <span className="footer-sep" aria-hidden="true">•</span>
              <span className="font-mono" style={{ fontSize: '0.75rem' }}>
                CSPO® (ID: {CERTIFICATIONS.find((c) => c.id === 'cspo')?.certId})
              </span>
            </div>
          </div>
        </footer>
      )}
    </div>
  );
}
