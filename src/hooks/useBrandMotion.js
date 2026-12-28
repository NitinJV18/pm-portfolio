import { useEffect } from 'react';

/**
 * nitinjv.me — Inertial Spring-Lerped Motion Runtime (Zero-Dependency, GPU-Accelerated)
 * Drives:
 *  - Smooth damped scroll physics (0% idle CPU via auto-sleep)
 *  - Masked typography, staggered card reveals & paper-band reveals (MutationObserver-aware for React.lazy)
 *  - Scroll-scrubbed expanding media frames with inner image parallax
 *  - Desktop-only lerped emerald spotlight borders, 3D tactile tilt ([data-tilt]), and magnetic CTAs
 */
export function useBrandMotion(routeKey) {
  useEffect(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const canHover = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    const cleanups = [];

    // 1. Staggered Scroll Reveals, Masked Headings & Paper-Band Reveals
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
                  `${Math.min(visibleBatch, 6) * 65}ms`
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
      const revealTargets = document.querySelectorAll(
        '[data-reveal], [data-band-reveal], [data-reveal-mask]'
      );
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

    // 2. Continuous Inertial Lerp Scroll Loop (auto-sleeps when settled)
    let gridEl = null;
    let floatEls = [];
    let mediaFrames = [];
    let wakeScrollLoop = null;

    const scanScrollLayers = () => {
      if (prefersReducedMotion) return;
      gridEl = document.querySelector('.parallax-grid');
      floatEls = Array.from(document.querySelectorAll('.parallax-float'));
      mediaFrames = Array.from(document.querySelectorAll('.media-expand'));
      wakeScrollLoop?.();
    };

    if (!prefersReducedMotion) {
      let rafId = 0;
      let targetY = window.scrollY;
      let smoothY = window.scrollY;
      let forceFrame = true;

      const tickScroll = () => {
        rafId = 0;
        targetY = window.scrollY;
        const diff = targetY - smoothY;
        smoothY += diff * 0.12;
        const settled = Math.abs(diff) < 0.25;
        if (settled) smoothY = targetY;

        const vh = window.innerHeight || 800;

        // Batch DOM reads
        const floatReads = floatEls.map((el) => ({
          el,
          speed: parseFloat(el.dataset.parallaxSpeed || '0.28'),
          rect: el.getBoundingClientRect()
        }));

        const mediaReads = mediaFrames.map((frame) => ({
          frame,
          rect: frame.getBoundingClientRect()
        }));

        // Batch DOM writes
        if (gridEl) {
          const gridOffset = (smoothY * 0.14) % 28;
          gridEl.style.transform = `translate3d(0, ${-gridOffset.toFixed(2)}px, 0)`;
        }

        floatReads.forEach(({ el, speed, rect }) => {
          const centerOffset = (rect.top + rect.height / 2 - vh * 0.5) * speed * 0.16;
          const clamped = Math.max(-32, Math.min(32, centerOffset));
          el.style.transform = `translate3d(0, ${clamped.toFixed(1)}px, 0)`;
        });

        mediaReads.forEach(({ frame, rect }) => {
          const relCenter = (rect.top + rect.height / 2 - vh * 0.5) / (vh * 0.72);
          const clampedRel = Math.max(-1, Math.min(1, relCenter));
          const progress = 1 - Math.abs(clampedRel);
          const scale = 0.955 + progress * 0.045;
          const radius = 20 - progress * 6;
          const imgShift = clampedRel * -14;
          frame.style.setProperty('--media-scale', scale.toFixed(4));
          frame.style.setProperty('--media-radius', `${radius.toFixed(1)}px`);
          frame.style.setProperty('--img-parallax', `${imgShift.toFixed(1)}px`);
        });

        if (!settled || forceFrame) {
          forceFrame = false;
          if (!settled) {
            rafId = window.requestAnimationFrame(tickScroll);
          }
        }
      };

      wakeScrollLoop = () => {
        forceFrame = true;
        if (!rafId) rafId = window.requestAnimationFrame(tickScroll);
      };

      window.addEventListener('scroll', wakeScrollLoop, { passive: true });
      window.addEventListener('resize', wakeScrollLoop, { passive: true });
      cleanups.push(() => {
        window.removeEventListener('scroll', wakeScrollLoop);
        window.removeEventListener('resize', wakeScrollLoop);
        if (rafId) window.cancelAnimationFrame(rafId);
      });
    }

    // 3. Desktop-Only Emerald Spotlight Border, 3D Tactile Tilt & Magnetic CTAs
    const boundCards = new WeakSet();
    const boundTilt = new WeakSet();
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

      const tiltCards = document.querySelectorAll('[data-tilt]');
      tiltCards.forEach((card) => {
        if (boundTilt.has(card)) return;
        boundTilt.add(card);
        const maxTilt = parseFloat(card.dataset.tilt || '4.5');
        const onMove = (e) => {
          const rect = card.getBoundingClientRect();
          const px = (e.clientX - rect.left) / rect.width - 0.5;
          const py = (e.clientY - rect.top) / rect.height - 0.5;
          const rotY = (px * maxTilt * 2).toFixed(2);
          const rotX = (-py * maxTilt * 2).toFixed(2);
          card.style.setProperty('--tilt-x', `${rotX}deg`);
          card.style.setProperty('--tilt-y', `${rotY}deg`);
          card.style.setProperty('--glare-x', `${((px + 0.5) * 100).toFixed(1)}%`);
          card.style.setProperty('--glare-y', `${((py + 0.5) * 100).toFixed(1)}%`);
        };
        const onLeave = () => {
          card.style.setProperty('--tilt-x', '0deg');
          card.style.setProperty('--tilt-y', '0deg');
        };
        card.addEventListener('pointermove', onMove, { passive: true });
        card.addEventListener('pointerleave', onLeave);
        cleanups.push(() => {
          card.removeEventListener('pointermove', onMove);
          card.removeEventListener('pointerleave', onLeave);
          card.style.setProperty('--tilt-x', '0deg');
          card.style.setProperty('--tilt-y', '0deg');
        });
      });

      const magneticBtns = document.querySelectorAll(
        '.btn-primary, .header-ai-cta, .ai-fab, .btn-magnetic'
      );
      magneticBtns.forEach((btn) => {
        if (boundMagnetic.has(btn)) return;
        boundMagnetic.add(btn);
        const onMove = (e) => {
          const rect = btn.getBoundingClientRect();
          const dx = Math.max(-7, Math.min(7, (e.clientX - rect.left - rect.width / 2) * 0.24));
          const dy = Math.max(-5, Math.min(5, (e.clientY - rect.top - rect.height / 2) * 0.24));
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
