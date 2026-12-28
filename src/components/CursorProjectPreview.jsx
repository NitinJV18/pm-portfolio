import React, { useEffect, useRef } from 'react';

/**
 * Desktop-only cursor-tracked floating project preview card with smooth RAF spring damping.
 */
export default function CursorProjectPreview({ study }) {
  const previewRef = useRef(null);
  const targetRef = useRef({ x: -999, y: -999 });
  const currentRef = useRef({ x: -999, y: -999 });
  const activeRef = useRef(false);

  useEffect(() => {
    const canHover = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!canHover || prefersReduced) return undefined;

    let rafId = 0;

    const tick = () => {
      const el = previewRef.current;
      if (el && activeRef.current) {
        const curr = currentRef.current;
        const tgt = targetRef.current;
        curr.x += (tgt.x - curr.x) * 0.16;
        curr.y += (tgt.y - curr.y) * 0.16;
        el.style.transform = `translate3d(${curr.x.toFixed(1)}px, ${curr.y.toFixed(1)}px, 0) scale(1)`;
      }
      rafId = window.requestAnimationFrame(tick);
    };

    const onPointerMove = (e) => {
      const offsetX = e.clientX + 24 + 270 > window.innerWidth ? -290 : 22;
      const offsetY = e.clientY + 210 > window.innerHeight ? -185 : 18;
      const nextX = e.clientX + offsetX;
      const nextY = e.clientY + offsetY;
      targetRef.current = { x: nextX, y: nextY };
      if (!activeRef.current) {
        currentRef.current = { x: nextX, y: nextY };
      }
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.removeEventListener('pointermove', onPointerMove);
      window.cancelAnimationFrame(rafId);
    };
  }, []);

  useEffect(() => {
    activeRef.current = Boolean(study);
    if (!study && previewRef.current) {
      previewRef.current.style.transform = `translate3d(${currentRef.current.x.toFixed(1)}px, ${currentRef.current.y.toFixed(1)}px, 0) scale(0.92)`;
    }
  }, [study]);

  const visualSrc = study?.visual?.coverSrc || study?.visual?.src;
  const topStat = study?.heroStats?.[0];

  return (
    <div
      ref={previewRef}
      className={`cursor-preview ${study ? 'is-visible' : ''}`}
      aria-hidden="true"
    >
      {visualSrc && (
        <div className="cursor-preview-media">
          <img src={visualSrc} alt="" decoding="async" />
        </div>
      )}
      {study && (
        <div className="cursor-preview-body">
          <span className="cursor-preview-cat">{study.category}</span>
          <div className="cursor-preview-title">{study.title}</div>
          {topStat && (
            <div className="cursor-preview-stat">
              {topStat.value} — {topStat.label}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
