Brand Identity: nitinjv.me (Warm Modern Product Builder)
Drop this file into .agent/rules/brand.md inside any repository so Google Antigravity automatically applies your personal brand system and 7-layer motion architecture.
1. Visual & Aesthetic Philosophy
* Calm, tactile, high-craft product engineering. Editorial warmth meets precision software motion.
* Surfaces feel layered like fine paper over a quiet dot-grid; motion feels weighted, spring-based, and purposeful—never bouncy or cartoonish.
2. Logo & Brand Anchors
* Primary Mark: nitinjv_logo_N_monogram.png (geometric intertwined N monogram in #0B6E4F deep emerald and #16202C slate charcoal, transparent PNG).
* Wordmark: nitinjv.me set in Plus Jakarta Sans Bold (-0.025em tracking).
* Header Anchor: N monogram + nitinjv.me wordmark top-left; glassmorphic sticky nav bar (backdrop-filter: blur(12px)).
* Footer Signature: Built by Nitin J Vedanand · nitinjv.me linking back to the portfolio hub.
3. Color Palette (Semantic Tokens)
Light Mode (Default)
* --bg-canvas: #F7F5F0 (Warm Cream)
* --bg-surface: #FFFFFF (Crisp Card Surface)
* --bg-elevated: #EFECE5 (Soft Stone / Hover / Track)
* --text-primary: #16202C (Deep Slate Charcoal)
* --text-secondary: #4E5B6B (Muted Slate)
* --accent-primary: #0B6E4F (Deep Emerald)
* --accent-bright: #10B981 (Vibrant Emerald — focus rings, active indicators, micro-glows)
* --border-subtle: rgba(22, 32, 44, 0.08)
Dark Mode ([data-theme="dark"] — Optional Toggle)
* --bg-canvas: #0E1318 (Warm Obsidian Slate)
* --bg-surface: #151C24 (Elevated Charcoal)
* --bg-elevated: #1D2630 (Interactive Surface)
* --text-primary: #F3F1EC (Soft Off-White)
* --text-secondary: #94A3B8 (Cool Slate)
* --accent-primary: #10B981 (Vibrant Emerald)
* --accent-bright: #34D399 (Mint Highlight)
* --border-subtle: rgba(243, 241, 236, 0.09)
4. Typography (Google Fonts)
* Display / Headings: Plus Jakarta Sans (Weights: 600, 700; tracking -0.025em)
* Body / UI: Inter (Weights: 400, 500, 600)
* Technical / Metadata / Code: JetBrains Mono (Weights: 400, 500; badges, metrics, version tags)
5. Signature UI Details
* Border Radius: Cards 16px, buttons/inputs 10px, badges/pills 9999px.
* Borders: 1px solid var(--border-subtle) on every card and sticky header.
* Background Texture: Subtle dot-grid (radial-gradient) at 3–4% opacity across hero and transition bands.
6. The 7-Layer Motion System (Always Enforce)
Respect prefers-reduced-motion: reduce and animate ONLY GPU-accelerated properties (transform, opacity, clip-path). Global easing curve: cubic-bezier(0.22, 1, 0.36, 1).


1. Section Transitions: Overlapping rounded sections (border-radius: 24px) + smooth clip-path/arc reveals between major bands.
2. Page Transitions: Native View Transitions API (@view-transition { navigation: auto; }) with shared-element morphing on project cards/titles.
3. Parallax: Subtle 0.15x background grid and 0.35x floating visual layers (main text locked at 1x).
4. Scroll Animations: Staggered reveals (60ms delay, translateY(24px) -> 0) using animation-timeline: view() or IntersectionObserver.
5. Cursor Interactions: Desktop-only (@media (hover: hover)): magnetic primary CTA buttons (4–6px pull), cursor-tracked floating project previews, and emerald spotlight borders (--mouse-x, --mouse-y).
6. Media Showcase: Scroll-linked expanding frames (scale(0.92) -> 1) for demo videos/screenshots and staggered photo entrances.
7. Micro-Interactions: Nudging button arrows (+4px), sliding active tab pills, left-to-right emerald underline sweeps, and tactile card lifts.
7. Ready-to-Use Antigravity Prompt
Read .agent/rules/brand.md and tokens.css. Refactor this repository to match my nitinjv.me Warm Modern Product Builder brand system. Replace all hardcoded colors with the semantic CSS variables, load Plus Jakarta Sans, Inter, and JetBrains Mono, place nitinjv_logo_N_monogram.png in the navbar and favicon, add a light/dark mode toggle, and implement all 7 motion layers. Keep animations GPU-accelerated and respect prefers-reduced-motion.