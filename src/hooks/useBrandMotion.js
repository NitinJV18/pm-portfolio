import { useEffect } from 'react';

/**
 * nitinjv.me — 7-Layer Motion System Runtime for React SPA
 * Re-binds scroll reveals, expanding media frames, parallax dot-grid,
 * desktop-only spotlight cards, and magnetic primary CTAs on route changes.
 */
export function useBrandMotion(routeKey) {
  useEffect(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const canHover = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    const cleanups = [];

    // Layer 3: Subtle 0.15x Parallax on Background Dot-Grid
    const gridEl = document.querySelector('.parallax-grid');
    if (gridEl && !prefersReducedMotion) {
      let rafId = 0;
      const onScroll = () => {
        if (rafId) return;
        rafId = window.requestAnimationFrame(() => {
          const offset = Math.min(window.scrollY * 0.15, 160);
          gridEl.style.transform = `translate3d(0, ${-offset.toFixed(1)}px, 0)`;
          rafId = 0;
        });
      };
      window.addEventListener('scroll', onScroll, { passive: true });
      cleanups.push(() => {
        window.removeEventListener('scroll', onScroll);
        if (rafId) window.cancelAnimationFrame(rafId);
      });
    }

    // Layers 4 & 6: Staggered Scroll Reveals & Expanding Media Frames
    const revealTargets = Array.from(document.querySelectorAll('[data-reveal], .media-frame'));
    if (revealTargets.length > 0) {
      if (prefersReducedMotion || !('IntersectionObserver' in window)) {
        revealTargets.forEach((el) => el.classList.add('is-visible'));
      } else {
        const observer = new IntersectionObserver(
          (entries) => {
            entries.forEach((entry, index) => {
              if (entry.isIntersecting) {
                if (!entry.target.style.getPropertyValue('--reveal-delay')) {
                  entry.target.style.setProperty('--reveal-delay', `${Math.min(index, 5) * 60}ms`);
                }
                entry.target.classList.add('is-visible');
                observer.unobserve(entry.target);
              }
            });
          },
          { threshold: 0.08, rootMargin: '0px 0px -24px 0px' }
        );
        revealTargets.forEach((el) => observer.observe(el));
        cleanups.push(() => observer.disconnect());
      }
    }

    // Layer 5: Desktop-Only Cursor Interactions (Emerald Spotlight & Magnetic CTAs)
    if (canHover && !prefersReducedMotion) {
      const cards = Array.from(document.querySelectorAll('.card, .spotlight-card'));
      cards.forEach((card) => {
        const onMove = (e) => {
          const rect = card.getBoundingClientRect();
          card.style.setProperty('--mouse-x', `${(e.clientX - rect.left).toFixed(1)}px`);
          card.style.setProperty('--mouse-y', `${(e.clientY - rect.top).toFixed(1)}px`);
        };
        card.addEventListener('pointermove', onMove, { passive: true });
        cleanups.push(() => card.removeEventListener('pointermove', onMove));
      });

      const magneticBtns = Array.from(
        document.querySelectorAll('.btn-primary, .header-ai-cta, .ai-fab')
      );
      magneticBtns.forEach((btn) => {
        const onMove = (e) => {
          const rect = btn.getBoundingClientRect();
          const dx = Math.max(-5, Math.min(5, (e.clientX - rect.left - rect.width / 2) * 0.14));
          const dy = Math.max(-4, Math.min(4, (e.clientY - rect.top - rect.height / 2) * 0.14));
          btn.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0)`;
        };
        const onLeave = () => {
          btn.style.transform = '';
        };
        btn.addEventListener('pointermove', onMove, { passive: true });
        btn.addEventListener('pointerleave', onLeave);
        cleanups.push(() => {
          btn.removeEventListener('pointermove', onMove);
          btn.removeEventListener('pointerleave', onLeave);
          btn.style.transform = '';
        });
      });
    }

    return () => {
      cleanups.forEach((fn) => fn());
    };
  }, [routeKey]);
}
