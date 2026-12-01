import React, { useState, useRef, useEffect, useCallback, lazy, Suspense } from 'react';
import {
  Briefcase,
  Award,
  Sparkles,
  Layers,
  GraduationCap
} from 'lucide-react';
import { PROFILE, CASE_STUDIES, CERTIFICATIONS } from './data/portfolioData';
import Header from './components/Header';
import OverviewPage from './components/OverviewPage';
import ErrorBoundary from './components/ErrorBoundary';

const ExperiencePage = lazy(() => import('./components/ExperiencePage'));
const ProjectsPage = lazy(() => import('./components/ProjectsPage'));
const CredentialsPage = lazy(() => import('./components/CredentialsPage'));
const AiChatPage = lazy(() => import('./components/AiChatPage'));
const CaseStudyModal = lazy(() => import('./components/CaseStudyModal'));

const CURRENT_YEAR = new Date().getFullYear();
const AI_BACKEND_BASE = (
  import.meta.env.VITE_AI_BACKEND_URL || 'https://pm-portfolio-backend-1qdk.onrender.com'
).replace(/\/+$/, '');
const CHAT_STORAGE_KEY = 'nv-portfolio-chat-v1';
const VALID_PAGES = new Set(['overview', 'experience', 'projects', 'certifications', 'ai-assistant']);

function loadSavedChatHistory() {
  try {
    const raw = sessionStorage.getItem(CHAT_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(
        (m) =>
          m &&
          (m.sender === 'user' || m.sender === 'ai') &&
          typeof m.text === 'string' &&
          m.text.trim().length > 0
      )
      .slice(-40);
  } catch {
    return [];
  }
}

function sleepWithAbort(ms, signal) {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) {
      reject(new DOMException('Aborted', 'AbortError'));
      return;
    }
    const timer = setTimeout(() => {
      signal?.removeEventListener('abort', onAbort);
      resolve();
    }, ms);
    const onAbort = () => {
      clearTimeout(timer);
      reject(new DOMException('Aborted', 'AbortError'));
    };
    signal?.addEventListener('abort', onAbort, { once: true });
  });
}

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
  const [scrollProgress, setScrollProgress] = useState(0);

  // Portfolio AI Chat State
  const [chatQuery, setChatQuery] = useState('');
  const [chatHistory, setChatHistory] = useState(loadSavedChatHistory);
  const [isThinking, setIsThinking] = useState(false);
  const [serverStatus, setServerStatus] = useState('waking'); // 'waking' | 'ready' | 'offline'
  const wakeInFlightRef = useRef(false);
  const chatHistoryRef = useRef(chatHistory);
  const isThinkingRef = useRef(isThinking);
  const pendingPromptRef = useRef(null);
  const activeAbortRef = useRef(null);
  const chatEndRef = useRef(null);

  useEffect(() => {
    return () => {
      activeAbortRef.current?.abort();
    };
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

  useEffect(() => {
    chatHistoryRef.current = chatHistory;
    try {
      if (chatHistory.length === 0) {
        sessionStorage.removeItem(CHAT_STORAGE_KEY);
      } else {
        sessionStorage.setItem(CHAT_STORAGE_KEY, JSON.stringify(chatHistory.slice(-40)));
      }
    } catch {
      // Ignore storage quota or private-mode errors
    }
  }, [chatHistory]);

  useEffect(() => {
    isThinkingRef.current = isThinking;
  }, [isThinking]);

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

  // Wake up Render free-tier backend as soon as a visitor lands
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

  const stopGenerating = useCallback(() => {
    if (activeAbortRef.current) {
      activeAbortRef.current.abort();
      activeAbortRef.current = null;
    }
    setIsThinking(false);
  }, []);

  const sendChatMessage = useCallback(async (rawMessage) => {
    const userMsg = rawMessage.trim();
    if (!userMsg || isThinkingRef.current) return;

    const recentHistory = chatHistoryRef.current.slice(-8);
    const controller = new AbortController();
    activeAbortRef.current = controller;

    setChatQuery('');
    setChatHistory((prev) => [...prev, { sender: 'user', text: userMsg }]);
    setIsThinking(true);

    const executeRequest = async () => {
      // Attempt low-latency SSE streaming first
      const streamRes = await fetch(`${AI_BACKEND_BASE}/api/chat/stream`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: userMsg, history: recentHistory }),
        signal: controller.signal
      });

      const contentType = streamRes.headers.get('content-type') || '';
      if (streamRes.ok && streamRes.body && contentType.includes('text/event-stream')) {
        setServerStatus('ready');
        const reader = streamRes.body.getReader();
        const decoder = new TextDecoder();
        let buffer = '';
        let accumulated = '';
        let appendedBubble = false;

        while (true) {
          const { value, done } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });
          const frames = buffer.split('\n\n');
          buffer = frames.pop() || '';

          for (const frame of frames) {
            const dataLine = frame
              .split('\n')
              .find((l) => l.trim().startsWith('data:'));
            if (!dataLine) continue;
            try {
              const evt = JSON.parse(dataLine.slice(dataLine.indexOf(':') + 1).trim());
              if (evt.chunk) {
                accumulated += evt.chunk;
                if (!appendedBubble) {
                  appendedBubble = true;
                  setChatHistory((prev) => [...prev, { sender: 'ai', text: accumulated }]);
                } else {
                  setChatHistory((prev) => {
                    const copy = [...prev];
                    copy[copy.length - 1] = { sender: 'ai', text: accumulated };
                    return copy;
                  });
                }
              }
            } catch {
              // Ignore partial JSON frame
            }
          }
        }

        if (!appendedBubble && !controller.signal.aborted) {
          setChatHistory((prev) => [
            ...prev,
            { sender: 'ai', text: 'Sorry, no response was received. Please try again.' }
          ]);
        }
        return;
      }

      if (streamRes.status === 502 || streamRes.status === 503 || streamRes.status === 504) {
        const transientErr = new Error('Cold start wakeup');
        transientErr.isTransient = true;
        throw transientErr;
      }

      // Graceful fallback to standard JSON endpoint
      const response = await fetch(`${AI_BACKEND_BASE}/api/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: userMsg, history: recentHistory }),
        signal: controller.signal
      });

      if (response.status === 502 || response.status === 503 || response.status === 504) {
        const transientErr = new Error('Cold start wakeup');
        transientErr.isTransient = true;
        throw transientErr;
      }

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
    };

    try {
      try {
        await executeRequest();
      } catch (firstErr) {
        if (firstErr?.name === 'AbortError') throw firstErr;
        // Auto-retry once on Render cold-start network or 502/503/504 wakeup
        setServerStatus('waking');
        await sleepWithAbort(3500, controller.signal);
        await executeRequest();
      }
    } catch (err) {
      if (err?.name === 'AbortError') return;
      setChatHistory((prev) => [
        ...prev,
        {
          sender: 'ai',
          text: 'The AI server may still be waking up on Render. Please try sending your question again in a few seconds.'
        }
      ]);
    } finally {
      if (activeAbortRef.current === controller) {
        activeAbortRef.current = null;
      }
      setIsThinking(false);
    }
  }, []);

  useEffect(() => {
    if (activePage === 'ai-assistant') {
      chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
      if (serverStatus === 'offline') {
        wakeBackend();
      }
      if (pendingPromptRef.current) {
        const queued = pendingPromptRef.current;
        pendingPromptRef.current = null;
        sendChatMessage(queued);
      }
    }
  }, [chatHistory, isThinking, activePage, serverStatus, wakeBackend, sendChatMessage]);

  const navigateTo = useCallback((pageId) => {
    setActiveCaseStudy(null);
    setActivePage(pageId);
    const nextHash = `#${pageId}`;
    if (window.location.hash !== nextHash) {
      window.history.pushState(null, '', nextHash);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const openCaseStudy = useCallback((study, tab = 'summary') => {
    setActiveCaseStudy(study);
    setModalTab(tab);
    const nextHash = `#projects/${study.id}`;
    if (window.location.hash !== nextHash) {
      window.history.pushState(null, '', nextHash);
    }
  }, []);

  const closeCaseStudy = useCallback(() => {
    setActiveCaseStudy(null);
    const fallbackHash = `#${activePage}`;
    if (window.location.hash !== fallbackHash) {
      window.history.pushState(null, '', fallbackHash);
    }
  }, [activePage]);

  const handleAskAiWithScenario = useCallback(
    (promptText) => {
      pendingPromptRef.current = promptText;
      setActiveCaseStudy(null);
      setActivePage('ai-assistant');
      window.history.pushState(null, '', '#ai-assistant');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    []
  );

  const handleResetChat = () => {
    stopGenerating();
    setChatHistory([]);
    setChatQuery('');
  };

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
      <a href="#main-content" className="skip-link">
        Skip to content
      </a>

      <Header
        navItems={navItems}
        activePage={activePage}
        navigateTo={navigateTo}
        theme={theme}
        onToggleTheme={() => setTheme((t) => (t === 'light' ? 'dark' : 'light'))}
        serverStatus={serverStatus}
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
              serverStatus={serverStatus}
              onAskAboutStory={handleAskAiWithScenario}
            />
          )}

          <Suspense fallback={<div className="container main-content text-muted">Loading section...</div>}>
            {activePage === 'experience' && <ExperiencePage />}

            {activePage === 'projects' && (
              <ProjectsPage
                selectedCategory={selectedCategory}
                onSelectCategory={setSelectedCategory}
                onOpenCaseStudy={openCaseStudy}
              />
            )}

            {activePage === 'ai-assistant' && (
              <AiChatPage
                chatHistory={chatHistory}
                chatQuery={chatQuery}
                onChatQueryChange={setChatQuery}
                onSendMessage={sendChatMessage}
                onStopGenerating={stopGenerating}
                onResetChat={handleResetChat}
                isThinking={isThinking}
                serverStatus={serverStatus}
                onWakeBackend={wakeBackend}
                chatEndRef={chatEndRef}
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
      </ErrorBoundary>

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
              aria-current={activePage === item.id ? 'page' : undefined}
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
