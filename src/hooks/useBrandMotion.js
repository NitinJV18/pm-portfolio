import { useEffect } from 'react';

/**
 * nitinjv.me — 7-Layer Motion System Runtime (Zero-Dependency, GPU-Accelerated)
 * Drives:
 *  - Layer 1 & 4: Staggered scroll reveals ([data-reveal], [data-band-reveal])
 *  - Layer 3: Multi-layer parallax (0.15x dot-grid + 0.35x floating depth elements)
 *  - Layer 5: Desktop-only emerald spotlight borders (--mouse-x, --mouse-y) & magnetic CTAs (--mag-x, --mag-y)
 *  - Layer 6: Scroll-linked expanding media frames (.media-expand) & horizontal parallax strip (.parallax-media-strip)
 */
export function useBrandMotion(routeKey) {
  useEffect(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const canHover = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    const cleanups = [];

    // Layers 1 & 4: Staggered Scroll Reveals & Paper-Band Clip-Path Reveals
    const observedReveals = new WeakSet();
    let revealObserver = null;

    if (!prefersReducedMotion && 'IntersectionObserver' in window) {
      revealObserver = new IntersectionObserver(
        (entries) => {
          let visibleBatch = 0;
          entries.forEach((entry) => {
            if (entry.isIntersecting || entry.boundingClientRect.bottom <= 0) {
              if (!entry.target.style.getPropertyValue('--reveal-delay')) {
                entry.target.style.setProperty(
                  '--reveal-delay',
                  `${Math.min(visibleBatch, 6) * 70}ms`
                );
              }
              entry.target.classList.add('is-visible');
              revealObserver.unobserve(entry.target);
              visibleBatch += 1;
            }
          });
        },
        { threshold: 0, rootMargin: '0px 0px -24px 0px' }
      );
      cleanups.push(() => revealObserver.disconnect());
    }

    const scanReveals = () => {
      const revealTargets = document.querySelectorAll('[data-reveal], [data-band-reveal]');
      revealTargets.forEach((el) => {
        if (observedReveals.has(el)) return;
        observedReveals.add(el);

        if (prefersReducedMotion || !revealObserver) {
          el.classList.add('is-visible');
        } else {
          revealObserver.observe(el);
        }
      });
    };

    // Layers 3 & 6: Scroll-Linked Parallax (Dot-Grid 0.15x, Floats 0.35x, Expanding Media Frames, Horizontal Strip)
    let gridEl = null;
    let floatEls = [];
    let mediaFrames = [];
    let horizontalStrips = [];
    let onScroll = null;

    const scanScrollLayers = () => {
      if (prefersReducedMotion) return;
      gridEl = document.querySelector('.parallax-grid');
      floatEls = Array.from(document.querySelectorAll('.parallax-float'));
      mediaFrames = Array.from(document.querySelectorAll('.media-expand'));
      horizontalStrips = Array.from(document.querySelectorAll('.parallax-media-strip'));
      onScroll?.();
    };

    if (!prefersReducedMotion) {
      let rafId = 0;
      const updateScrollLayers = () => {
        rafId = 0;
        const scrollY = window.scrollY;
        const vh = window.innerHeight || 800;

        // Batch ALL DOM reads first (prevents layout thrashing)
        const floatReads = floatEls.map((el) => ({
          el,
          speed: parseFloat(el.dataset.parallaxSpeed || '0.35'),
          rect: el.getBoundingClientRect()
        }));

        const mediaReads = mediaFrames.map((frame) => ({
          frame,
          rect: frame.getBoundingClientRect()
        }));

        const stripReads = horizontalStrips
          .map((strip) => {
            const wrap = strip.parentElement;
            if (!wrap) return null;
            return {
              strip,
              rect: wrap.getBoundingClientRect(),
              scrollWidth: strip.scrollWidth,
              clientWidth: wrap.clientWidth,
              manualOffset: parseFloat(strip.dataset.manualOffset || '0')
            };
          })
          .filter(Boolean);

        // Batch ALL DOM writes second
        if (gridEl) {
          const gridOffset = (scrollY * 0.15) % 24;
          gridEl.style.transform = `translate3d(0, ${-gridOffset.toFixed(2)}px, 0)`;
        }

        floatReads.forEach(({ el, speed, rect }) => {
          const delta = (rect.top + rect.height / 2 - vh / 2) * speed * 0.18;
          const clamped = Math.max(-42, Math.min(42, delta));
          el.style.transform = `translate3d(0, ${clamped.toFixed(1)}px, 0)`;
        });

        mediaReads.forEach(({ frame, rect }) => {
          const centerDist = Math.abs(rect.top + rect.height / 2 - vh * 0.52);
          const progress = Math.max(0, Math.min(1, 1 - centerDist / (vh * 0.65)));
          const scale = 0.92 + progress * 0.08;
          const radius = 22 - progress * 10;
          frame.style.setProperty('--media-scale', scale.toFixed(4));
          frame.style.setProperty('--media-radius', `${radius.toFixed(1)}px`);
        });

        stripReads.forEach(({ strip, rect, scrollWidth, clientWidth, manualOffset }) => {
          const progress = Math.max(0, Math.min(1, (vh - rect.top) / (vh + rect.height)));
          const maxShift = Math.max(0, scrollWidth - clientWidth);
          const scrollShift = progress * Math.min(maxShift, 260);
          const totalShift = Math.max(0, Math.min(maxShift, scrollShift + manualOffset));
          strip.style.transform = `translate3d(${-totalShift.toFixed(1)}px, 0, 0)`;
        });
      };

      onScroll = () => {
        if (!rafId) rafId = window.requestAnimationFrame(updateScrollLayers);
      };

      window.addEventListener('scroll', onScroll, { passive: true });
      window.addEventListener('resize', onScroll, { passive: true });
      cleanups.push(() => {
        window.removeEventListener('scroll', onScroll);
        window.removeEventListener('resize', onScroll);
        if (rafId) window.cancelAnimationFrame(rafId);
      });
    }

    // Layer 5: Desktop-Only Emerald Spotlight Border & Magnetic CTA Pull (4–6px)
    const boundCards = new WeakSet();
    const boundMagnetic = new WeakSet();

    const scanInteractions = () => {
      if (!canHover || prefersReducedMotion) return;

      const cards = document.querySelectorAll('.card, .spotlight-card');
      cards.forEach((card) => {
        if (boundCards.has(card)) return;
        boundCards.add(card);
        const onMove = (e) => {
          const rect = card.getBoundingClientRect();
          card.style.setProperty('--mouse-x', `${(e.clientX - rect.left).toFixed(1)}px`);
          card.style.setProperty('--mouse-y', `${(e.clientY - rect.top).toFixed(1)}px`);
        };
        card.addEventListener('pointermove', onMove, { passive: true });
        cleanups.push(() => card.removeEventListener('pointermove', onMove));
      });

      const magneticBtns = document.querySelectorAll(
        '.btn-primary, .header-ai-cta, .ai-fab, .btn-magnetic'
      );
      magneticBtns.forEach((btn) => {
        if (boundMagnetic.has(btn)) return;
        boundMagnetic.add(btn);
        const onMove = (e) => {
          const rect = btn.getBoundingClientRect();
          const dx = Math.max(-6, Math.min(6, (e.clientX - rect.left - rect.width / 2) * 0.22));
          const dy = Math.max(-5, Math.min(5, (e.clientY - rect.top - rect.height / 2) * 0.22));
          btn.style.setProperty('--mag-x', `${dx.toFixed(1)}px`);
          btn.style.setProperty('--mag-y', `${dy.toFixed(1)}px`);
        };
        const onLeave = () => {
          btn.style.setProperty('--mag-x', '0px');
          btn.style.setProperty('--mag-y', '0px');
        };
        btn.addEventListener('pointermove', onMove, { passive: true });
        btn.addEventListener('pointerleave', onLeave);
        cleanups.push(() => {
          btn.removeEventListener('pointermove', onMove);
          btn.removeEventListener('pointerleave', onLeave);
          btn.style.setProperty('--mag-x', '0px');
          btn.style.setProperty('--mag-y', '0px');
        });
      });
    };

    const scanDom = () => {
      scanReveals();
      scanScrollLayers();
      scanInteractions();
    };

    scanDom();

    // Watch for lazy-loaded Suspense routes and dynamic filter/search DOM updates
    if ('MutationObserver' in window) {
      const observeRoot = document.getElementById('main-content') || document.body;
      let mutationRafId = 0;
      const mutationObserver = new MutationObserver(() => {
        if (mutationRafId) return;
        mutationRafId = window.requestAnimationFrame(() => {
          mutationRafId = 0;
          scanDom();
        });
      });
      mutationObserver.observe(observeRoot, { childList: true, subtree: true });
      cleanups.push(() => {
        mutationObserver.disconnect();
        if (mutationRafId) window.cancelAnimationFrame(mutationRafId);
      });
    }

    return () => {
      cleanups.forEach((fn) => fn());
    };
  }, [routeKey]);
}
