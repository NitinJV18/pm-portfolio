import React from 'react';
import { Maximize2 } from 'lucide-react';

function ArrowDefs({ idPrefix }) {
  return (
    <defs>
      <marker
        id={`${idPrefix}-arrow`}
        viewBox="0 0 10 10"
        refX="8.5"
        refY="5"
        markerWidth="6.5"
        markerHeight="6.5"
        orient="auto-start-reverse"
      >
        <path d="M 0 1.5 L 9 5 L 0 8.5 z" className="diag-arrow-head" />
      </marker>
      <marker
        id={`${idPrefix}-arrow-amber`}
        viewBox="0 0 10 10"
        refX="8.5"
        refY="5"
        markerWidth="6.5"
        markerHeight="6.5"
        orient="auto-start-reverse"
      >
        <path d="M 0 1.5 L 9 5 L 0 8.5 z" className="diag-arrow-head-amber" />
      </marker>
    </defs>
  );
}

function NodeBox({ x, y, w, h, eyebrow, title, sub, variant = 'default' }) {
  const boxCls =
    variant === 'accent'
      ? 'diag-box diag-box-accent'
      : variant === 'amber'
        ? 'diag-box diag-box-amber'
        : 'diag-box';
  const cx = x + w / 2;
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx={12} className={boxCls} />
      {eyebrow && (
        <text
          x={cx}
          y={y + 22}
          textAnchor="middle"
          className={variant === 'amber' ? 'diag-eyebrow-amber' : 'diag-eyebrow'}
        >
          {eyebrow}
        </text>
      )}
      <text
        x={cx}
        y={eyebrow ? y + 44 : y + h / 2 - 4}
        textAnchor="middle"
        className="diag-title"
      >
        {title}
      </text>
      {sub && (
        <text
          x={cx}
          y={eyebrow ? y + 65 : y + h / 2 + 16}
          textAnchor="middle"
          className="diag-sub"
        >
          {sub}
        </text>
      )}
    </g>
  );
}

const DIAGRAM_META = {
  'naomi-ai': {
    eyebrow: 'Hybrid Local-First Voice, GPU Inference & Multi-Device Sync Architecture',
    caption: '0-VRAM local wake word, CUDA faster-whisper STT, sub-100ms fast-path router, warm Ollama 6GB VRAM brain, Kokoro-ONNX streaming TTS, and Manifest V3 Chrome + iCloud 2-way sync'
  },
  'ncsu-camp': {
    eyebrow: 'Dual-Mode AI Simulation & Telemetry Architecture',
    caption: 'Classroom 8-round simulation and personal diagnostic space backed by Gemini 3.5 Flash with 429 exponential backoff and live RegEx metric parsing'
  },
  'student-ai-math-ml': {
    eyebrow: 'End-to-End ML & Educator Triage Pipeline',
    caption: 'SHA-256 verified Bastani et al. (2025) linkage through student-grouped 5-fold CV and 10% capacity Streamlit educator triage'
  },
  'medical-nlp': {
    eyebrow: 'MLOps Privacy Pipeline',
    caption: 'Automated BERT de-identification workflow achieving 99% PHI recall with 60% less manual review'
  },
  'eeg-ml': {
    eyebrow: 'Biometric ML Pipeline',
    caption: 'Multi-channel EEG signal processing through classical ML benchmarking and deep learning'
  },
  'fitseal-pil': {
    eyebrow: 'B2B Scan-to-Fit SaaS & 3-Station Kiosk Architecture',
    caption: 'Brand-neutral face-scan app plugging into operator fleets & booking tools with optional 3-station kiosks ($7,028 BOM → $2.14M Yr 5 Rev)'
  },
  'openai-smb': {
    eyebrow: 'Market Positioning & Embedded GTM Flow',
    caption: 'Capturing "The Missing Middle" (33.2M SMBs) via $79 flat pricing and native partner distribution'
  },
  'nvidia-rubin': {
    eyebrow: '7-Chip AI Factory & 3-Year Sovereign Ladder',
    caption: 'Rack-only allocation sequenced across Sovereigns, DGX Cloud/OEMs, and recurring software lock-in'
  },
  'caterpillar-taas': {
    eyebrow: 'Hub & Spoke Autonomous Uptime Model',
    caption: 'Combining 5-minute Helios AI remote patches with predictive dealer SLAs to triple truck LTV'
  },
  'tesla-cybertruck': {
    eyebrow: 'PLM Engineering Tradeoffs & Dual-Roadmap Fix',
    caption: 'Separating factory cost optimization from customer serviceability to unlock sub-$50K fleet demand'
  },
  'nexaflow-cascade': {
    eyebrow: '4-Brain Agentic Supply Chain Orchestration',
    caption: 'Autonomous real-time routing across SAP, WMS, and 6 Carrier APIs achieving 8-day (192 hr) payback'
  },
  'jwst-csa': {
    eyebrow: 'Orbital Attitude Loop & NASA-CSA Governance',
    caption: 'Distinguishing mission-essential pointing control (FGS) from mission-enhancing science (NIRISS)'
  }
};

export default function CaseStudyDiagram({ studyId, onExpand, expanded = false }) {
  const meta = DIAGRAM_META[studyId];
  if (!meta) return null;

  const renderSvg = () => {
    switch (studyId) {
      case 'naomi-ai':
        return (
          <svg viewBox="0 0 880 245" className="diag-svg" role="img" aria-label={meta.caption}>
            <ArrowDefs idPrefix="naomi" />
            <NodeBox x={18} y={18} w={184} h={108} eyebrow="01 · LOCAL AUDIO" title="Silero VAD + STT" sub="0-VRAM Wake • CUDA int8" variant="accent" />
            <line x1={202} y1={72} x2={236} y2={72} className="diag-line" markerEnd="url(#naomi-arrow)" />

            <NodeBox x={242} y={18} w={196} h={108} eyebrow="02 · HYBRID ROUTER" title="Fast-Path + Ollama" sub="<100ms Cmds • qwen2.5:3b" variant="accent" />
            <line x1={438} y1={72} x2={472} y2={72} className="diag-line" markerEnd="url(#naomi-arrow)" />

            <NodeBox x={478} y={18} w={188} h={108} eyebrow="03 · MEMORY & PACKS" title="SQLite + @naomi_tool" sub="Vectors • Win32 • ESV" />
            <line x1={666} y1={72} x2={700} y2={72} className="diag-line-amber" markerEnd="url(#naomi-arrow-amber)" />

            <NodeBox x={706} y={18} w={156} h={108} eyebrow="04 · OUTPUT & SYNC" title="Kokoro + MV3" sub="Orb HUD • iCloud 2-Way" variant="amber" />

            <rect x={18} y={154} width={844} height={68} rx={10} className="diag-strip" />
            <text x={440} y={179} textAnchor="middle" className="diag-strip-text">
              Local-First RTX 2060 (6GB VRAM) Budget • Optional Free Gemini Flash-Lite / Groq Fallback • Zero Telemetry Leakage
            </text>
            <text x={440} y={201} textAnchor="middle" className="diag-sub">
              WebSocket Bridge (ws://127.0.0.1:8765) → Chrome MV3 (YT Music, YouTube, 3-Way iCloud Sync) | FastAPI Dashboard (:8766)
            </text>
          </svg>
        );

      case 'ncsu-camp':
        return (
          <svg viewBox="0 0 880 240" className="diag-svg" role="img" aria-label={meta.caption}>
            <ArrowDefs idPrefix="camp" />
            <NodeBox x={18} y={16} w={190} h={68} eyebrow="MODE 1 · CLASSROOM" title="Inside Alex's Brain" sub="8 Rounds • 4 Team Roles" variant="accent" />
            <NodeBox x={18} y={96} w={190} h={68} eyebrow="MODE 2 · 1-ON-1 STUDIO" title="My Strategy Space" sub="8-Stage Personal Audit" />

            <line x1={208} y1={50} x2={252} y2={78} className="diag-line" markerEnd="url(#camp-arrow)" />
            <line x1={208} y1={130} x2={252} y2={104} className="diag-line" markerEnd="url(#camp-arrow)" />

            <NodeBox x={258} y={34} w={196} h={112} eyebrow="EXPRESS API + RETRY" title="Gemini 3.5 Flash" sub="5x Exp. Backoff on 429" variant="accent" />
            <line x1={454} y1={90} x2={492} y2={90} className="diag-line" markerEnd="url(#camp-arrow)" />

            <NodeBox x={498} y={34} w={172} h={112} eyebrow="LEDGER PARSER" title="4-Pillar RegEx" sub="Clamped 0–95 Live Scores" />
            <line x1={670} y1={90} x2={706} y2={90} className="diag-line-amber" markerEnd="url(#camp-arrow-amber)" />

            <NodeBox x={712} y={34} w={150} h={112} eyebrow="END-OF-SESSION" title="AI Audit Report" sub="Archetype + Risk Plan" variant="amber" />

            <rect x={18} y={182} width={844} height={42} rx={10} className="diag-strip" />
            <text x={440} y={208} textAnchor="middle" className="diag-strip-text">
              4 Live Metrics: Academic Power • Impact &amp; Passion • Unique Story • Mental Health / Budget | Mobile 2x2 Grid &amp; Render Hosting
            </text>
          </svg>
        );

      case 'student-ai-math-ml':
        return (
          <svg viewBox="0 0 880 230" className="diag-svg" role="img" aria-label={meta.caption}>
            <ArrowDefs idPrefix="edml" />
            <NodeBox x={18} y={24} w={184} h={108} eyebrow="01 · SHA-256 LINKAGE" title="3,255 Scores + 64.5K Logs" sub="1,702 Matched (83.2%)" />
            <line x1={202} y1={78} x2={236} y2={78} className="diag-line" markerEnd="url(#edml-arrow)" />

            <NodeBox x={242} y={24} w={184} h={108} eyebrow="02 · FEATURE ENGINE" title="4 Academic + 6 Chat" sub="EN/TR Heuristics • Audit" variant="accent" />
            <line x1={426} y1={78} x2={460} y2={78} className="diag-line" markerEnd="url(#edml-arrow)" />

            <NodeBox x={466} y={24} w={188} h={108} eyebrow="03 · GROUPED 5-FOLD CV" title="Ridge + Logistic" sub="0.2203 RMSE • 0.763 AUC" variant="accent" />
            <line x1={654} y1={78} x2={688} y2={78} className="diag-line-amber" markerEnd="url(#edml-arrow-amber)" />

            <NodeBox x={694} y={24} w={168} h={108} eyebrow="04 · STREAMLIT APP" title="Top 10% Triage" sub="59% Precision • Human Loop" variant="amber" />

            <rect x={18} y={156} width={844} height={50} rx={10} className="diag-strip" />
            <text x={440} y={178} textAnchor="middle" className="diag-strip-text">
              Zero-Leakage Student Folds (406 Students) • Welch Selection-Bias Audit (p &lt; 0.001) • Joblib Frozen Pipelines
            </text>
            <text x={440} y={196} textAnchor="middle" className="diag-sub">
              Educator-Reviewed Screening Only: Academic-First Default • Explicit Non-Causal &amp; Non-Labeling Guardrails
            </text>
          </svg>
        );

      case 'medical-nlp':
        return (
          <svg viewBox="0 0 880 215" className="diag-svg" role="img" aria-label={meta.caption}>
            <ArrowDefs idPrefix="nlp" />
            <NodeBox x={18} y={32} w={180} h={92} eyebrow="01 · INPUT" title="Clinical Notes" sub="Unstructured EHR Text" />
            <line x1={198} y1={78} x2={236} y2={78} className="diag-line" markerEnd="url(#nlp-arrow)" />
            <NodeBox x={242} y={32} w={185} h={92} eyebrow="02 · TRANSFORMER" title="Fine-Tuned BERT" sub="Contextual Token NER" variant="accent" />
            <line x1={427} y1={78} x2={465} y2={78} className="diag-line" markerEnd="url(#nlp-arrow)" />
            <NodeBox x={471} y={32} w={185} h={92} eyebrow="03 · REDACTION" title="Auto PHI Masking" sub="99.0% Detection Accuracy" variant="accent" />
            <line x1={656} y1={78} x2={694} y2={78} className="diag-line" markerEnd="url(#nlp-arrow)" />
            <NodeBox x={700} y={32} w={162} h={92} eyebrow="04 · GOVERNANCE" title="Audit Queue" sub="-60% Manual Effort" variant="amber" />

            <rect x={18} y={148} width={844} height={46} rx={10} className="diag-strip" />
            <text x={440} y={176} textAnchor="middle" className="diag-strip-text">
              Automated MLOps Ingestion • Audit Logging • Edge-Case Escalation • Research-Ready De-Identified Output
            </text>
          </svg>
        );

      case 'eeg-ml':
        return (
          <svg viewBox="0 0 880 215" className="diag-svg" role="img" aria-label={meta.caption}>
            <ArrowDefs idPrefix="eeg" />
            <NodeBox x={18} y={32} w={178} h={92} eyebrow="01 · TELEMETRY" title="Raw EEG Signals" sub="Noisy Biometric Streams" />
            <line x1={196} y1={78} x2={234} y2={78} className="diag-line" markerEnd="url(#eeg-arrow)" />
            <NodeBox x={240} y={32} w={184} h={92} eyebrow="02 · FULL EDA" title="Signal Cleaning" sub="Pandas & Spectral Filter" />
            <line x1={424} y1={78} x2={462} y2={78} className="diag-line" markerEnd="url(#eeg-arrow)" />
            <NodeBox x={468} y={32} w={186} h={92} eyebrow="03 · BENCHMARK" title="Scikit-Learn ML" sub="Scaling & Baseline Models" variant="accent" />
            <line x1={654} y1={78} x2={692} y2={78} className="diag-line" markerEnd="url(#eeg-arrow)" />
            <NodeBox x={698} y={32} w={164} h={92} eyebrow="04 · DEEP NET" title="TensorFlow" sub="98.0% Classification" variant="accent" />

            <rect x={18} y={148} width={844} height={46} rx={10} className="diag-strip" />
            <text x={440} y={176} textAnchor="middle" className="diag-strip-text">
              Cross-Validated Cognitive State Decoding • Published Reproducible Notebook on Kaggle
            </text>
          </svg>
        );

      case 'fitseal-pil':
        return (
          <svg viewBox="0 0 880 250" className="diag-svg" role="img" aria-label={meta.caption}>
            <ArrowDefs idPrefix="fs" />
            <NodeBox x={18} y={40} w={196} h={124} eyebrow="BRAND-NEUTRAL APP" title="FitSeal Face Scan" sub="15+ Seal Metrics" variant="accent" />
            <text x={116} y={142} textAnchor="middle" className="diag-sub">
              Works With Any Fleet
            </text>

            <line x1={214} y1={102} x2={256} y2={42} className="diag-line" markerEnd="url(#fs-arrow)" />
            <line x1={214} y1={102} x2={256} y2={102} className="diag-line" markerEnd="url(#fs-arrow)" />
            <line x1={214} y1={102} x2={256} y2={162} className="diag-line" markerEnd="url(#fs-arrow)" />

            <NodeBox x={264} y={12} w={296} h={58} title="Station A: Onsite Scanning" sub="$3,752 BOM (27&quot; PCAP + Camera)" />
            <NodeBox x={264} y={76} w={296} h={58} title="Station B: Storage &amp; Check-Out" sub="$1,631 BOM (4-Size Drawers &amp; Charge)" />
            <NodeBox x={264} y={140} w={296} h={58} title="Station C: RFID Return &amp; Wash" sub="$1,645 BOM (Reef-Safe Cleaning)" />

            <line x1={560} y1={41} x2={610} y2={102} className="diag-line" markerEnd="url(#fs-arrow)" />
            <line x1={560} y1={105} x2={610} y2={102} className="diag-line" markerEnd="url(#fs-arrow)" />
            <line x1={560} y1={169} x2={610} y2={102} className="diag-line" markerEnd="url(#fs-arrow)" />

            <NodeBox x={618} y={32} w={244} h={140} eyebrow="5-YEAR B2B SCALE" title="$2.14M Yr 5 Rev" sub="400 Shops • +$670K Profit" variant="amber" />
            <text x={740} y={150} textAnchor="middle" className="diag-sub">
              $7,028 Kiosk BOM / $10K Pkg
            </text>

            <rect x={18} y={208} width={844} height={32} rx={8} className="diag-strip" />
            <text x={440} y={229} textAnchor="middle" className="diag-strip-text">
              Software-First GTM: FareHarbor / Peek / Rezdy Integration • $99–$199/mo SaaS • Mfr. Listings &amp; Fit Data
            </text>
          </svg>
        );

      case 'openai-smb':
        return (
          <svg viewBox="0 0 880 250" className="diag-svg" role="img" aria-label={meta.caption}>
            <ArrowDefs idPrefix="oai" />
            <NodeBox x={18} y={14} w={236} h={76} eyebrow="CONSUMER TIER" title="$20 / mo Plus" sub="High Churn • No Team Controls" />
            <NodeBox x={294} y={14} w={292} h={76} eyebrow="THE MISSING MIDDLE" title="$79 / mo ChatGPT Business" sub="33.2M US SMBs • Flat Rate • 17–25 Hrs Saved" variant="accent" />
            <NodeBox x={626} y={14} w={236} h={76} eyebrow="ENTERPRISE TIER" title="$60–$100 / Seat" sub="6-Mo Sales • Heavy IT Overhead" />

            <line x1={440} y1={90} x2={155} y2={128} className="diag-line" markerEnd="url(#oai-arrow)" />
            <line x1={440} y1={90} x2={440} y2={128} className="diag-line" markerEnd="url(#oai-arrow)" />
            <line x1={440} y1={90} x2={725} y2={128} className="diag-line" markerEnd="url(#oai-arrow)" />

            <NodeBox x={18} y={134} w={265} h={64} title="Embedded Partners (40%)" sub="Shopify, QuickBooks, HubSpot • $95 CAC" />
            <NodeBox x={307} y={134} w={266} h={64} title="Trusted Advisors (30%)" sub="10,000 Accountants & SMB Consultants" />
            <NodeBox x={597} y={134} w={265} h={64} title="3-Yr P&L Projection" sub="$1.21B Rev • $648M Profit (115% ROI)" variant="amber" />

            <rect x={18} y={210} width={844} height={30} rx={8} className="diag-strip" />
            <text x={440} y={230} textAnchor="middle" className="diag-strip-text">
              Blended CAC: $145 / Account • 85% Annual Retention • 587K Active Accounts by Year 3
            </text>
          </svg>
        );

      case 'nvidia-rubin':
        return (
          <svg viewBox="0 0 880 245" className="diag-svg" role="img" aria-label={meta.caption}>
            <ArrowDefs idPrefix="nv" />
            <NodeBox x={18} y={24} w={235} h={168} eyebrow="RACK-ONLY SYSTEM" title="7-Chip AI Factory" sub="NVL72 / NVL144 ($10M–$15M)" variant="accent" />
            <text x={135} y={118} textAnchor="middle" className="diag-sub">Vera Rubin GPU + Vera CPU</text>
            <text x={135} y={139} textAnchor="middle" className="diag-sub">NVLink 6 + ConnectX-9 + Spectrum-6</text>
            <text x={135} y={160} textAnchor="middle" className="diag-sub">BlueField-4 DPU + Groq 3 LPX</text>

            <line x1={253} y1={108} x2={292} y2={52} className="diag-line" markerEnd="url(#nv-arrow)" />
            <line x1={253} y1={108} x2={292} y2={108} className="diag-line" markerEnd="url(#nv-arrow)" />
            <line x1={253} y1={108} x2={292} y2={164} className="diag-line" markerEnd="url(#nv-arrow)" />

            <NodeBox x={300} y={18} w={325} h={58} title="Year 1: Entrench (Direct Only)" sub="Sovereigns & Frontier Labs • $30B → $50B+" />
            <NodeBox x={300} y={84} w={325} h={58} title="Year 2: Expand (Controlled Access)" sub="Hyperscalers via DGX Cloud • OEMs Cleared" />
            <NodeBox x={300} y={150} w={325} h={58} title="Year 3: Lock (Ecosystem Gravity)" sub="Sovereign JVs • Software > Hardware Rev" variant="amber" />

            <line x1={625} y1={108} x2={662} y2={108} className="diag-line" markerEnd="url(#nv-arrow)" />
            <NodeBox x={670} y={44} w={192} h={128} eyebrow="10-YR MOAT" title="CUDA + Scale" sub="6M Developers" variant="accent" />
            <text x={766} y={138} textAnchor="middle" className="diag-sub">10x Lower Cost/Token</text>
          </svg>
        );

      case 'caterpillar-taas':
        return (
          <svg viewBox="0 0 880 240" className="diag-svg" role="img" aria-label={meta.caption}>
            <ArrowDefs idPrefix="cat" />
            <NodeBox x={18} y={54} w={205} h={112} eyebrow="TIER-1 MINE" title="50-Truck Fleet" sub="4TB/Day • <20ms Latency" />
            <text x={120} y={145} textAnchor="middle" className="diag-sub">$50K/hr Downtime Risk</text>

            <line x1={223} y1={96} x2={274} y2={62} className="diag-line" markerEnd="url(#cat-arrow)" />
            <line x1={223} y1={124} x2={274} y2={158} className="diag-line-amber" markerEnd="url(#cat-arrow-amber)" />

            <NodeBox x={282} y={20} w={310} h={82} eyebrow="DIGITAL HUB (CAT HQ)" title="Helios AI Remote NOC" sub="5-Min OTA Patches Resolve 60% of Faults" variant="accent" />
            <NodeBox x={282} y={120} w={310} h={82} eyebrow="PREDICTIVE SPOKE (DEALERS)" title="Certified Systems Integrators" sub="$25M Upskilling • Paid on Uptime SLA" variant="amber" />

            <line x1={592} y1={62} x2={644} y2={98} className="diag-line" markerEnd="url(#cat-arrow)" />
            <line x1={592} y1={160} x2={644} y2={122} className="diag-line-amber" markerEnd="url(#cat-arrow-amber)" />

            <NodeBox x={652} y={42} w={210} h={136} eyebrow="TAAS ECONOMICS" title="95% Availability" sub="$80M Fleet ARR" variant="accent" />
            <text x={757} y={140} textAnchor="middle" className="diag-sub">4x Operator ROI ($150M)</text>
            <text x={757} y={160} textAnchor="middle" className="diag-sub">LTV: $3.5M → $10M+</text>
          </svg>
        );

      case 'tesla-cybertruck':
        return (
          <svg viewBox="0 0 880 240" className="diag-svg" role="img" aria-label={meta.caption}>
            <ArrowDefs idPrefix="tsla" />
            <NodeBox x={18} y={48} w={215} h={124} eyebrow="DESIGN CHOICES" title="Radical Architecture" sub="Stainless Exoskeleton" />
            <text x={125} y={136} textAnchor="middle" className="diag-sub">Air-Bending + 48V Bus</text>
            <text x={125} y={156} textAnchor="middle" className="diag-sub">Steer-by-Wire</text>

            <line x1={233} y1={94} x2={280} y2={62} className="diag-line" markerEnd="url(#tsla-arrow)" />
            <line x1={233} y1={126} x2={280} y2={158} className="diag-line-amber" markerEnd="url(#tsla-arrow-amber)" />

            <NodeBox x={288} y={20} w={286} h={80} eyebrow="FACTORY BENEFIT" title="CapEx Savings & Halo" sub="Skipped $400M–$600M Paint Shop" variant="accent" />
            <NodeBox x={288} y={120} w={286} h={80} eyebrow="LIFECYCLE FRICTION" title="Ownership & Ramp Risk" sub="-48% Sales • 10 Recalls • $20K+ Repairs" variant="amber" />

            <line x1={574} y1={62} x2={624} y2={98} className="diag-line" markerEnd="url(#tsla-arrow)" />
            <line x1={574} y1={160} x2={624} y2={122} className="diag-line-amber" markerEnd="url(#tsla-arrow-amber)" />

            <NodeBox x={632} y={36} w={230} h={148} eyebrow="PLM TURNAROUND" title="Dual Roadmap" sub="1. Stainless Halo Flagship" variant="accent" />
            <text x={747} y={136} textAnchor="middle" className="diag-sub">2. &lt;$50K Aluminum Fleet</text>
            <text x={747} y={156} textAnchor="middle" className="diag-sub">Design for Serviceability</text>
          </svg>
        );

      case 'nexaflow-cascade':
        return (
          <svg viewBox="0 0 880 245" className="diag-svg" role="img" aria-label={meta.caption}>
            <ArrowDefs idPrefix="nf" />
            <NodeBox x={18} y={48} w={184} h={132} eyebrow="LIVE DATA FEEDS" title="Enterprise Stack" sub="SAP ERP + WMS" />
            <text x={110} y={142} textAnchor="middle" className="diag-sub">6 Carrier APIs</text>
            <text x={110} y={162} textAnchor="middle" className="diag-sub">25,000 Orders/Day</text>

            <line x1={202} y1={114} x2={244} y2={68} className="diag-line" markerEnd="url(#nf-arrow)" />
            <line x1={202} y1={114} x2={244} y2={160} className="diag-line" markerEnd="url(#nf-arrow)" />

            <NodeBox x={252} y={20} w={188} h={84} eyebrow="BRAIN 01" title="Carrier Brain" sub="<1s Match • +$1.60/ord" variant="accent" />
            <NodeBox x={452} y={20} w={188} h={84} eyebrow="BRAIN 02" title="Warehouse Brain" sub="60m Congestion Lookahead" variant="accent" />
            <NodeBox x={252} y={120} w={188} h={84} eyebrow="BRAIN 03" title="Returns Brain" sub="11d → 2d Resale Cycle" variant="accent" />
            <NodeBox x={452} y={120} w={188} h={84} eyebrow="BRAIN 04" title="Shadow Buyer" sub="Proactive Backup Stock" variant="accent" />

            <line x1={640} y1={62} x2={680} y2={104} className="diag-line" markerEnd="url(#nf-arrow)" />
            <line x1={640} y1={162} x2={680} y2={122} className="diag-line" markerEnd="url(#nf-arrow)" />

            <NodeBox x={688} y={46} w={174} h={134} eyebrow="BOARD ROI" title="8-Day Payback" sub="$300K MVP Cost" variant="amber" />
            <text x={775} y={142} textAnchor="middle" className="diag-sub">192-Hour Recovery</text>
            <text x={775} y={162} textAnchor="middle" className="diag-sub">Up to $40K/day Saved</text>
          </svg>
        );

      case 'jwst-csa':
        return (
          <svg viewBox="0 0 880 250" className="diag-svg" role="img" aria-label={meta.caption}>
            <ArrowDefs idPrefix="jwst" />
            <NodeBox x={18} y={44} w={184} h={112} eyebrow="ORBITAL REALITY" title="40K (-240°C)" sub="Zero Orbital Repair" />
            <text x={110} y={136} textAnchor="middle" className="diag-sub">Single-Source Vendor</text>

            <line x1={202} y1={84} x2={250} y2={58} className="diag-line" markerEnd="url(#jwst-arrow)" />
            <line x1={202} y1={116} x2={250} y2={146} className="diag-line-amber" markerEnd="url(#jwst-arrow-amber)" />

            <NodeBox x={258} y={16} w={322} h={80} eyebrow="MISSION-ESSENTIAL (CSA / COM DEV)" title="FGS Fine Guidance Sensor" sub="1/1,000,000th Deg • Active Pointing Loop" variant="accent" />
            <NodeBox x={258} y={110} w={322} h={80} eyebrow="MISSION-ENHANCING" title="NIRISS Spectrograph" sub="Redesigned After TFI Cryo Test Failure" variant="amber" />

            <line x1={580} y1={56} x2={632} y2={88} className="diag-line" markerEnd="url(#jwst-arrow)" />
            <line x1={580} y1={150} x2={632} y2={116} className="diag-line-amber" markerEnd="url(#jwst-arrow-amber)" />

            <NodeBox x={640} y={36} w={222} h={132} eyebrow="FLAWLESS LAUNCH" title="Full-Loop Stability" sub="Dec 25, 2021 Deployment" variant="accent" />
            <text x={751} y={138} textAnchor="middle" className="diag-sub">End-to-End Spacecraft Tests</text>

            <rect x={18} y={206} width={844} height={32} rx={8} className="diag-strip" />
            <text x={440} y={227} textAnchor="middle" className="diag-strip-text">
              Governance Backbone: NASA-CSA Structured Liaison Model • 40K Cryogenic Qualification • Executive Risk Escalation
            </text>
          </svg>
        );

      default:
        return null;
    }
  };

  return (
    <figure className={`diag-card ${expanded ? 'diag-card-expanded' : ''}`}>
      <div className="diag-card-head">
        <span className="eyebrow" style={{ marginBottom: 0 }}>
          System &amp; Strategy Diagram · {meta.eyebrow}
        </span>
        {onExpand && !expanded && (
          <button
            type="button"
            onClick={onExpand}
            className="diag-expand-btn"
            aria-label={`Expand ${meta.eyebrow} diagram full screen`}
          >
            <Maximize2 size={13} />
            <span>Expand</span>
          </button>
        )}
      </div>
      <div className="diag-scroll">{renderSvg()}</div>
      <figcaption className="diag-caption">{meta.caption}</figcaption>
    </figure>
  );
}
