import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Search,
  Layers,
  GraduationCap,
  Briefcase,
  Award,
  Sparkles,
  FileText,
  Mail,
  Sun,
  Moon,
  ArrowUpRight,
  CornerDownLeft,
  X
} from 'lucide-react';
import { PROFILE, CASE_STUDIES } from '../data/portfolioData';
import { copyTextSafe } from '../utils/clipboard';
import { trackEvent } from '../utils/analytics';

export default function CommandPalette({
  isOpen,
  onClose,
  navigateTo,
  onOpenCaseStudy,
  theme,
  onToggleTheme
}) {
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const [copiedNotice, setCopiedNotice] = useState(false);
  const dialogRef = useRef(null);
  const inputRef = useRef(null);
  const listRef = useRef(null);

  const items = useMemo(() => {
    const navActions = [
      {
        id: 'nav-overview',
        group: 'Navigation',
        label: 'Overview & Story',
        hint: 'Home page & Git-branch journey timeline',
        icon: Layers,
        run: () => navigateTo('overview')
      },
      {
        id: 'nav-experience',
        group: 'Navigation',
        label: 'Experience & Bio',
        hint: 'Amdocs, NC State, education & skills',
        icon: GraduationCap,
        run: () => navigateTo('experience')
      },
      {
        id: 'nav-projects',
        group: 'Navigation',
        label: `All Projects & Case Studies (${CASE_STUDIES.length})`,
        hint: 'Browse full portfolio directory',
        icon: Briefcase,
        run: () => navigateTo('projects')
      },
      {
        id: 'nav-certifications',
        group: 'Navigation',
        label: 'Verified Credentials',
        hint: 'CSPO®, Shelton Center, Aha!, HRCI/SHRM',
        icon: Award,
        run: () => navigateTo('certifications')
      },
      {
        id: 'nav-ai',
        group: 'Navigation',
        label: 'Ask My Portfolio AI',
        hint: 'Chat about Nitin or paste a role description',
        icon: Sparkles,
        run: () => navigateTo('ai-assistant')
      }
    ];

    const projectActions = CASE_STUDIES.map((study) => ({
      id: `study-${study.id}`,
      group: 'Projects & Case Studies',
      label: study.title,
      hint: `${study.category} · ${study.organization}`,
      keywords: `${study.subtitle} ${study.role} ${study.summary}`,
      icon: Briefcase,
      run: () => {
        navigateTo('projects');
        onOpenCaseStudy(study);
      }
    }));

    const pdfActions = [
      {
        id: 'pdf-resume',
        group: 'PDF Artifacts',
        label: 'Resume PDF (Nitin Jeremiah Vedanand)',
        hint: 'Opens in a new browser tab',
        icon: FileText,
        external: true,
        run: () => {
          trackEvent('pdf', 'resume');
          window.open(PROFILE.resumePdfPath, '_blank', 'noopener,noreferrer');
        }
      },
      ...CASE_STUDIES.filter((s) => s.artifacts?.length > 0).map((study) => ({
        id: `pdf-${study.id}`,
        group: 'PDF Artifacts',
        label: `${study.artifacts[0].title} (${study.artifacts[0].pages}p PDF)`,
        hint: study.title,
        icon: FileText,
        external: true,
        run: () => {
          trackEvent('pdf', study.id);
          window.open(study.artifacts[0].src, '_blank', 'noopener,noreferrer');
        }
      }))
    ];

    const quickActions = [
      {
        id: 'act-email',
        group: 'Quick Actions',
        label: `Copy Email (${PROFILE.emailPrimary})`,
        hint: 'Copies directly to clipboard',
        icon: Mail,
        keepOpenBrief: true,
        run: async () => {
          const ok = await copyTextSafe(PROFILE.emailPrimary);
          if (ok) {
            setCopiedNotice(true);
            setTimeout(() => {
              setCopiedNotice(false);
              onClose();
            }, 700);
          } else {
            onClose();
          }
        }
      },
      {
        id: 'act-theme',
        group: 'Quick Actions',
        label: theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode',
        hint: 'Toggle portfolio color theme',
        icon: theme === 'dark' ? Sun : Moon,
        run: () => onToggleTheme()
      },
      {
        id: 'act-linkedin',
        group: 'Quick Actions',
        label: 'Open LinkedIn Profile',
        hint: 'linkedin.com/in/nitinjv',
        icon: ArrowUpRight,
        external: true,
        run: () => {
          trackEvent('outbound', 'linkedin');
          window.open(PROFILE.linkedin, '_blank', 'noopener,noreferrer');
        }
      }
    ];

    return [...navActions, ...projectActions, ...pdfActions, ...quickActions];
  }, [navigateTo, onOpenCaseStudy, onToggleTheme, theme, onClose]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items;
    return items.filter((item) =>
      `${item.label} ${item.hint} ${item.group} ${item.keywords || ''}`.toLowerCase().includes(q)
    );
  }, [items, query]);

  const safeIndex = filtered.length > 0 ? Math.min(activeIndex, filtered.length - 1) : 0;

  useEffect(() => {
    if (!isOpen) return undefined;
    const prevOverflow = document.body.style.overflow;
    const previouslyFocused = document.activeElement;
    document.body.style.overflow = 'hidden';
    const focusTimer = setTimeout(() => inputRef.current?.focus(), 20);

    // Capture-phase listener prevents Escape/Tab from leaking to an underlying CaseStudyModal
    const handleCaptureKey = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopImmediatePropagation();
        onClose();
        return;
      }
      if (e.key === 'Tab' && dialogRef.current) {
        const focusables = Array.from(
          dialogRef.current.querySelectorAll(
            'button:not([disabled]), input:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])'
          )
        );
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey) {
          if (document.activeElement === first || !dialogRef.current.contains(document.activeElement)) {
            e.preventDefault();
            e.stopImmediatePropagation();
            last.focus();
          }
        } else if (document.activeElement === last || !dialogRef.current.contains(document.activeElement)) {
          e.preventDefault();
          e.stopImmediatePropagation();
          first.focus();
        }
      }
    };

    window.addEventListener('keydown', handleCaptureKey, true);
    return () => {
      clearTimeout(focusTimer);
      window.removeEventListener('keydown', handleCaptureKey, true);
      document.body.style.overflow = prevOverflow;
      if (previouslyFocused && typeof previouslyFocused.focus === 'function') {
        previouslyFocused.focus();
      }
    };
  }, [isOpen, onClose]);

  useEffect(() => {
    if (!isOpen || !listRef.current) return;
    const activeEl = listRef.current.querySelector('[aria-selected="true"]');
    activeEl?.scrollIntoView({ block: 'nearest' });
  }, [safeIndex, isOpen]);

  if (!isOpen) return null;

  const executeItem = (item) => {
    if (!item) return;
    item.run();
    if (!item.keepOpenBrief) {
      setQuery('');
      setActiveIndex(0);
      onClose();
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((i) => (filtered.length ? (i + 1) % filtered.length : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((i) => (filtered.length ? (i - 1 + filtered.length) % filtered.length : 0));
    } else if (e.key === 'Enter' && filtered[safeIndex]) {
      e.preventDefault();
      executeItem(filtered[safeIndex]);
    }
  };

  return (
    <div className="cmdk-backdrop" onClick={onClose}>
      <div
        ref={dialogRef}
        className="cmdk-dialog"
        role="dialog"
        aria-modal="true"
        aria-label="Quick command palette"
        onClick={(e) => e.stopPropagation()}
        onKeyDown={handleKeyDown}
      >
        <div className="cmdk-input-row">
          <Search size={16} className="text-muted" aria-hidden="true" />
          <input
            ref={inputRef}
            id="command-palette-search"
            name="command-palette-search"
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setActiveIndex(0);
            }}
            placeholder="Jump to a project, PDF report, page, or action..."
            aria-label="Search commands, projects, and PDFs"
            className="cmdk-input"
          />
          {query && (
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setActiveIndex(0);
                inputRef.current?.focus();
              }}
              className="projects-search-clear"
              style={{ position: 'static' }}
              aria-label="Clear command search"
            >
              <X size={14} />
            </button>
          )}
          <kbd className="cmdk-kbd">Esc</kbd>
        </div>

        <div ref={listRef} className="cmdk-list" role="listbox" aria-label="Command results">
          {filtered.length === 0 ? (
            <div className="cmdk-empty">
              No matching pages, projects, or artifacts for &ldquo;{query}&rdquo;.
            </div>
          ) : (
            filtered.map((item, idx) => {
              const Icon = item.icon;
              const isSelected = idx === safeIndex;
              const prevGroup = idx > 0 ? filtered[idx - 1].group : null;
              const showGroup = item.group !== prevGroup;

              return (
                <React.Fragment key={item.id}>
                  {showGroup && <div className="cmdk-group-label">{item.group}</div>}
                  <button
                    type="button"
                    role="option"
                    aria-selected={isSelected}
                    onMouseEnter={() => setActiveIndex(idx)}
                    onClick={() => executeItem(item)}
                    className={`cmdk-item ${isSelected ? 'active' : ''}`}
                  >
                    <span className="cmdk-item-icon" aria-hidden="true">
                      <Icon size={15} />
                    </span>
                    <span className="cmdk-item-text">
                      <span className="cmdk-item-label">
                        {item.id === 'act-email' && copiedNotice ? 'Email Copied!' : item.label}
                      </span>
                      <span className="cmdk-item-hint">{item.hint}</span>
                    </span>
                    {isSelected && (
                      <span className="cmdk-enter-hint" aria-hidden="true">
                        <CornerDownLeft size={13} />
                      </span>
                    )}
                  </button>
                </React.Fragment>
              );
            })
          )}
        </div>

        <div className="cmdk-footer">
          <span>
            <kbd className="cmdk-kbd">↑</kbd> <kbd className="cmdk-kbd">↓</kbd> Navigate
          </span>
          <span>
            <kbd className="cmdk-kbd">↵</kbd> Open
          </span>
          <span>
            <kbd className="cmdk-kbd">Ctrl</kbd>+<kbd className="cmdk-kbd">K</kbd> Quick Jump
          </span>
        </div>
      </div>
    </div>
  );
}
