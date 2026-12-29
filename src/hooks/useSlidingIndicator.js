import { useEffect, useState, useCallback } from 'react';

/**
 * Measures the active button inside a container ref and returns inline style
 * for a smoothly sliding pill indicator (.sliding-pill-indicator).
 */
export function useSlidingIndicator(containerRef, activeKey) {
  const [pillStyle, setPillStyle] = useState({ opacity: 0 });

  const measure = useCallback(() => {
    const container = containerRef.current;
    if (!container) return;
    const activeBtn = container.querySelector('.active');
    if (!activeBtn) {
      setPillStyle({ opacity: 0 });
      return;
    }
    setPillStyle({
      opacity: 1,
      width: `${activeBtn.offsetWidth}px`,
      height: `${activeBtn.offsetHeight}px`,
      transform: `translate3d(${activeBtn.offsetLeft}px, ${activeBtn.offsetTop}px, 0)`
    });
  }, [containerRef]);

  useEffect(() => {
    const raf = window.requestAnimationFrame(measure);
    window.addEventListener('resize', measure, { passive: true });
    return () => {
      window.cancelAnimationFrame(raf);
      window.removeEventListener('resize', measure);
    };
  }, [measure, activeKey]);

  return pillStyle;
}
