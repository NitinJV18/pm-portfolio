// Lightweight, cookieless portfolio analytics helper.
// 1. Sends anonymous aggregate events to the portfolio backend (/api/track) for immediate live stats (/api/stats).
// 2. Automatically forwards virtual pageviews to GoatCounter if VITE_GOATCOUNTER_CODE is configured.

const AI_BACKEND_BASE = (
  import.meta.env.VITE_AI_BACKEND_URL || 'https://pm-portfolio-backend-1qdk.onrender.com'
).replace(/\/+$/, '');

const GOATCOUNTER_CODE = (import.meta.env.VITE_GOATCOUNTER_CODE || '').trim();
let goatScriptLoaded = false;

export function initAnalytics() {
  if (!GOATCOUNTER_CODE || goatScriptLoaded || typeof document === 'undefined') return;
  goatScriptLoaded = true;

  window.goatcounter = { no_onload: true };
  const script = document.createElement('script');
  script.async = true;
  script.dataset.goatcounter = `https://${GOATCOUNTER_CODE}.goatcounter.com/count`;
  script.src = 'https://gc.zgo.at/count.js';
  document.head.appendChild(script);
}

export function trackEvent(type, target) {
  if (typeof window === 'undefined') return;
  const host = window.location.hostname;
  const isLocal = host === 'localhost' || host === '127.0.0.1';
  if (isLocal && !import.meta.env.VITE_ENABLE_LOCAL_ANALYTICS) return;

  const cleanType = String(type || '').slice(0, 32);
  const cleanTarget = String(target || '').slice(0, 120);
  if (!cleanType || !cleanTarget) return;

  // Forward to GoatCounter when configured
  if (GOATCOUNTER_CODE && typeof window.goatcounter?.count === 'function') {
    window.goatcounter.count({
      path: `${cleanType}/${cleanTarget}`,
      title: `${cleanType}: ${cleanTarget}`,
      event: cleanType !== 'page'
    });
  }

  // Send cookieless aggregate beacon to Render backend (fire-and-forget)
  try {
    const body = JSON.stringify({
      type: cleanType,
      target: cleanTarget,
      referrer: document.referrer ? new URL(document.referrer).hostname : 'direct'
    });

    fetch(`${AI_BACKEND_BASE}/api/track`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body,
      keepalive: true
    }).catch(() => {});
  } catch {
    // Never let analytics interfere with UX
  }
}
