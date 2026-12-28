import React, { useEffect, useRef } from 'react';

/**
 * Desktop-only cursor-tracked floating project preview card with spring damping
 * and velocity-based kinetic banking (auto-sleeps when hidden).
 */
export default function CursorProjectPreview({ study }) {
  const previewRef = useRef(null);
  const targetRef = useRef({ x: -999, y: -999 });
  const currentRef = useRef({ x: -999, y: -999, rot: 0 });
  const activeRef = useRef(false);
  const rafRef = useRef(0);

  useEffect(() => {
    const canHover = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!canHover || prefersReduced) return undefined;

    const tick = () => {
      rafRef.current = 0;
      const el = previewRef.current;
      if (!el || !activeRef.current) return;

      const curr = currentRef.current;
      const tgt = targetRef.current;
      const vx = tgt.x - curr.x;
      const vy = tgt.y - curr.y;

      curr.x += vx * 0.14;
      curr.y += vy * 0.14;

      const targetRot = Math.max(-5.5, Math.min(5.5, vx * 0.08));
      curr.rot += (targetRot - curr.rot) * 0.18;

      el.style.transform = `translate3d(${curr.x.toFixed(1)}px, ${curr.y.toFixed(1)}px, 0) rotate(${curr.rot.toFixed(2)}deg) scale(1)`;

      if (Math.abs(vx) > 0.35 || Math.abs(vy) > 0.35 || Math.abs(curr.rot) > 0.08) {
        rafRef.current = window.requestAnimationFrame(tick);
      }
    };

    const wake = () => {
      if (!rafRef.current && activeRef.current) {
        rafRef.current = window.requestAnimationFrame(tick);
      }
    };

    const onPointerMove = (e) => {
      const cardW = 296;
      const cardH = 228;
      const offsetX = e.clientX + 26 + cardW > window.innerWidth ? -(cardW + 20) : 24;
      const offsetY = e.clientY + cardH > window.innerHeight ? -(cardH - 24) : 18;
      const nextX = e.clientX + offsetX;
      const nextY = e.clientY + offsetY;
      targetRef.current = { x: nextX, y: nextY };
      if (!activeRef.current) {
        currentRef.current = { x: nextX, y: nextY, rot: 0 };
      } else {
        wake();
      }
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    return () => {
      window.removeEventListener('pointermove', onPointerMove);
      if (rafRef.current) window.cancelAnimationFrame(rafRef.current);
    };
  }, []);

  useEffect(() => {
    activeRef.current = Boolean(study);
    const el = previewRef.current;
    if (!el) return;
    if (study) {
      el.style.transform = `translate3d(${currentRef.current.x.toFixed(1)}px, ${currentRef.current.y.toFixed(1)}px, 0) rotate(0deg) scale(1)`;
    } else {
      el.style.transform = `translate3d(${currentRef.current.x.toFixed(1)}px, ${currentRef.current.y.toFixed(1)}px, 0) rotate(0deg) scale(0.92)`;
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
              {topStat.value} · {topStat.label}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
