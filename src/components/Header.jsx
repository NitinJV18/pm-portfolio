import React, { useRef } from 'react';
import { Moon, Sun, Sparkles, Search } from 'lucide-react';
import { useSlidingIndicator } from '../hooks/useSlidingIndicator';

const LIGHT_LOGO_SRC = `${import.meta.env.BASE_URL}nitinjv_logo_N_monogram.png`;
const DARK_LOGO_SRC = `${import.meta.env.BASE_URL}nitinjv_logo_N_monogram_dark.png`;

export default function Header({
  navItems,
  activePage,
  navigateTo,
  onPrefetchPage,
  onOpenCommandPalette,
  theme,
  onToggleTheme,
  serverStatus,
  scrollProgress
}) {
  const logoSrc = theme === 'dark' ? DARK_LOGO_SRC : LIGHT_LOGO_SRC;
  const navRef = useRef(null);
  const navPillStyle = useSlidingIndicator(navRef, activePage);

  return (
    <header className="site-header">
      <div
        className="scroll-progress"
        style={{ transform: `scaleX(${scrollProgress})` }}
        aria-hidden="true"
      />
      <div className="container header-inner">
        <a
          href={`${import.meta.env.BASE_URL}`}
          className="brand"
          style={{ textDecoration: 'none' }}
          aria-label="Go to nitinjv.me Overview"
          onClick={(e) => {
            if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey && e.button === 0) {
              e.preventDefault();
              navigateTo('overview');
            }
          }}
        >
          <img
            src={logoSrc}
            width={32}
            height={32}
            decoding="async"
            data-theme-logo=""
            data-light-src={LIGHT_LOGO_SRC}
            data-dark-src={DARK_LOGO_SRC}
            alt="nitinjv.me N monogram logo"
            className="brand-logo"
          />
          <div className="brand-text">
            <div className="brand-name">nitinjv.me</div>
            <div className="brand-role">Nitin J Vedanand • MEM @ NC State</div>
          </div>
        </a>

        <nav ref={navRef} className="nav-bar header-nav sliding-pill-track" aria-label="Primary navigation">
          <span className="sliding-pill-indicator" style={navPillStyle} aria-hidden="true" />
          {navItems
            .filter((item) => !item.isAi)
            .map((item) => {
              const Icon = item.icon;
              return (
                <button
                  type="button"
                  key={item.id}
                  onClick={() => navigateTo(item.id)}
                  onMouseEnter={() => onPrefetchPage?.(item.id)}
                  onFocus={() => onPrefetchPage?.(item.id)}
                  aria-current={activePage === item.id ? 'page' : undefined}
                  className={`nav-tab header-nav-tab ${activePage === item.id ? 'active' : ''}`}
                >
                  <Icon size={15} aria-hidden="true" />
                  <span>{item.label}</span>
                </button>
              );
            })}
        </nav>

        <div className="header-actions">
          {onOpenCommandPalette && (
            <button
              type="button"
              onClick={onOpenCommandPalette}
              className="header-cmdk-btn"
              title="Quick Jump (Ctrl+K)"
              aria-label="Open quick jump command palette"
            >
              <Search size={14} aria-hidden="true" />
              <kbd className="header-cmdk-kbd">Ctrl&nbsp;K</kbd>
            </button>
          )}

          <button
            type="button"
            onClick={() => navigateTo('ai-assistant')}
            onMouseEnter={() => onPrefetchPage?.('ai-assistant')}
            onFocus={() => onPrefetchPage?.('ai-assistant')}
            aria-current={activePage === 'ai-assistant' ? 'page' : undefined}
            className={`header-ai-cta ${activePage === 'ai-assistant' ? 'active' : ''}`}
          >
            <Sparkles size={15} aria-hidden="true" />
            <span className="header-ai-label-full">Ask My AI</span>
            <span className="header-ai-label-short">Ask AI</span>
            <span
              className={`ai-live-dot ${serverStatus === 'waking' ? 'ai-live-dot-waking' : ''}`}
              aria-hidden="true"
            />
          </button>

          <button
            type="button"
            data-theme-toggle=""
            aria-pressed={theme === 'dark'}
            onClick={onToggleTheme}
            className="theme-btn header-theme-btn"
            title={theme === 'light' ? 'Switch to Dark Mode' : 'Switch to Light Mode'}
            aria-label={theme === 'light' ? 'Switch to Dark Mode' : 'Switch to Light Mode'}
          >
            {theme === 'light' ? <Moon size={16} aria-hidden="true" /> : <Sun size={16} aria-hidden="true" />}
          </button>
        </div>
      </div>
    </header>
  );
}
