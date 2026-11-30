import React, { useState } from 'react';
import { Play, Cpu, CheckCircle2, Terminal, RotateCcw } from 'lucide-react';

const SCENARIOS = [
  {
    id: 'carrier-congestion',
    label: 'Peak-Day Carrier Outage + Warehouse Congestion',
    dailyOrders: 25000,
    carrierLossPerOrder: 1.6,
    mvpCapex: 300000
  },
  {
    id: 'holiday-surge',
    label: 'Holiday 2x Volume Surge & Return Tsunami',
    dailyOrders: 50000,
    carrierLossPerOrder: 1.85,
    mvpCapex: 300000
  },
  {
    id: 'supplier-delay',
    label: 'Tier-1 Supplier Disruption + Rural Routing Drift',
    dailyOrders: 35000,
    carrierLossPerOrder: 2.1,
    mvpCapex: 350000
  }
];

function computeDeterministicCascade(dailyOrders, carrierLossPerOrder, mvpCapex) {
  const dailyCarrierRecoveryUsd = Math.round(dailyOrders * carrierLossPerOrder * 0.94);
  const dailyThroughputRecoveryUsd = Math.round(dailyOrders * 0.42);
  const totalDailyRecoveryUsd = dailyCarrierRecoveryUsd + dailyThroughputRecoveryUsd;
  const paybackDays = +(mvpCapex / Math.max(1, totalDailyRecoveryUsd)).toFixed(1);
  const paybackHours = Math.round(paybackDays * 24);
  const annualizedMarginRecoveryMillions = +((totalDailyRecoveryUsd * 365) / 1e6).toFixed(2);

  return {
    outputs: {
      dailyCarrierRecoveryUsd,
      dailyThroughputRecoveryUsd,
      totalDailyRecoveryUsd,
      paybackDays,
      paybackHours,
      annualizedMarginRecoveryMillions
    },
    brains: [
      {
        brain: '1. Carrier Brain',
        toolCall: `carrier_api.reroute(orders=${dailyOrders.toLocaleString()}, maxLatencyMs=950)`,
        action: `Re-scored 6 Carrier APIs against rural failure memory in <1s, recovering $${dailyCarrierRecoveryUsd.toLocaleString()}/day.`,
        impact: `+$${dailyCarrierRecoveryUsd.toLocaleString()}/day`
      },
      {
        brain: '2. Warehouse Brain',
        toolCall: 'wms_api.rebalance_zones(lookaheadMins=60, targetThroughput=100%)',
        action: `Detected pack-zone bottleneck 60 minutes out and redistributed workers, recovering $${dailyThroughputRecoveryUsd.toLocaleString()}/day.`,
        impact: '+30% throughput'
      },
      {
        brain: '3. Returns Brain',
        toolCall: 'wms_api.preallocate_resale_bins(returnProbThreshold=0.72)',
        action: 'Pre-allocated shelf bins before returns arrived, compressing restock-to-resale turnaround from 11 days to 2 days.',
        impact: '11d → 2d cycle'
      },
      {
        brain: '4. Shadow Buyer',
        toolCall: 'sap_erp.reserve_backup_stock(leadTimeBufferDays=3)',
        action: 'Locked backup Tier-2 supplier inventory ahead of formal carrier delay alerts, preventing downstream stockout cascades.',
        impact: 'Zero stockouts'
      }
    ]
  };
}

export default function CascadeSimulator({ apiBase, compact = false }) {
  const [scenarioLabel, setScenarioLabel] = useState(SCENARIOS[0].label);
  const [dailyOrders, setDailyOrders] = useState(SCENARIOS[0].dailyOrders);
  const [carrierLoss, setCarrierLoss] = useState(SCENARIOS[0].carrierLossPerOrder);
  const [mvpCapex, setMvpCapex] = useState(SCENARIOS[0].mvpCapex);

  const [isRunning, setIsRunning] = useState(false);
  const [revealedBrains, setRevealedBrains] = useState(0);
  const [simResult, setSimResult] = useState(null);
  const [sourceMode, setSourceMode] = useState('');

  const applyPreset = (preset) => {
    setScenarioLabel(preset.label);
    setDailyOrders(preset.dailyOrders);
    setCarrierLoss(preset.carrierLossPerOrder);
    setMvpCapex(preset.mvpCapex);
    setSimResult(null);
    setRevealedBrains(0);
  };

  const runSwarm = async () => {
    if (isRunning) return;
    setIsRunning(true);
    setSimResult(null);
    setRevealedBrains(1);

    const localCalc = computeDeterministicCascade(dailyOrders, carrierLoss, mvpCapex);

    // Animate the 4 specialist brains firing in coordinated sequence
    const timers = [
      setTimeout(() => setRevealedBrains(2), 380),
      setTimeout(() => setRevealedBrains(3), 760),
      setTimeout(() => setRevealedBrains(4), 1140)
    ];

    try {
      const controller = new AbortController();
      const abortTimer = setTimeout(() => controller.abort(), 9000);
      const resp = await fetch(`${apiBase}/api/simulate-cascade`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          scenario: scenarioLabel,
          dailyOrders,
          carrierLossPerOrder: carrierLoss,
          mvpCapex
        })
      });
      clearTimeout(abortTimer);

      if (resp.ok) {
        const data = await resp.json();
        setSimResult({
          outputs: data.math?.outputs || localCalc.outputs,
          brains: data.brains || localCalc.brains,
          executiveBrief: data.executiveBrief
        });
        setSourceMode('Live Multi-Agent Backend + Deterministic Math');
      } else {
        throw new Error('Fallback to local deterministic engine');
      }
    } catch {
      setSimResult({
        outputs: localCalc.outputs,
        brains: localCalc.brains,
        executiveBrief: `Under "${scenarioLabel}" at ${dailyOrders.toLocaleString()} orders/day, the 4-Brain Cascade Interceptor recovers $${localCalc.outputs.totalDailyRecoveryUsd.toLocaleString()}/day ($${localCalc.outputs.annualizedMarginRecoveryMillions}M annualized), achieving full $${mvpCapex.toLocaleString()} MVP payback in ${localCalc.outputs.paybackDays} days (${localCalc.outputs.paybackHours} hrs).`
      });
      setSourceMode('Deterministic Local Swarm Engine');
    } finally {
      setTimeout(() => {
        timers.forEach(clearTimeout);
        setRevealedBrains(4);
        setIsRunning(false);
      }, 1200);
    }
  };

  const liveMath = simResult?.outputs || computeDeterministicCascade(dailyOrders, carrierLoss, mvpCapex).outputs;

  return (
    <div className="stack-md">
      <div className={compact ? 'subcard stack-md' : 'card stack-md'}>
        <div className="flex-between">
          <div>
            <span className="eyebrow">Multi-Agent Supply Chain Sandbox • NexaFlow Case Study</span>
            <h3 className="section-title" style={{ fontSize: compact ? '1.08rem' : '1.22rem' }}>
              <Cpu size={18} className="text-accent" /> The Cascade Interceptor (4-Brain Agent Swarm)
            </h3>
          </div>
          <span className="badge font-mono">SAP • WMS • 6 Carrier APIs</span>
        </div>

        <div className="btn-row" style={{ gap: '0.45rem' }}>
          {SCENARIOS.map((sc) => (
            <button
              key={sc.id}
              type="button"
              onClick={() => applyPreset(sc)}
              className={`chat-chip ${scenarioLabel === sc.label ? 'chat-chip-active' : ''}`}
            >
              {sc.label}
            </button>
          ))}
        </div>

        <div className="grid-3">
          <div className="subcard stack-sm" style={{ gap: '0.4rem' }}>
            <div className="flex-between" style={{ fontSize: '0.82rem' }}>
              <span className="text-muted">Daily Order Volume</span>
              <strong className="font-mono text-accent">{dailyOrders.toLocaleString()}/day</strong>
            </div>
            <input
              type="range"
              min={10000}
              max={60000}
              step={2500}
              value={dailyOrders}
              onChange={(e) => setDailyOrders(Number(e.target.value))}
              className="range-slider"
            />
          </div>

          <div className="subcard stack-sm" style={{ gap: '0.4rem' }}>
            <div className="flex-between" style={{ fontSize: '0.82rem' }}>
              <span className="text-muted">Carrier Leakage / Order</span>
              <strong className="font-mono text-accent">${carrierLoss.toFixed(2)}</strong>
            </div>
            <input
              type="range"
              min={0.8}
              max={3.0}
              step={0.1}
              value={carrierLoss}
              onChange={(e) => setCarrierLoss(Number(e.target.value))}
              className="range-slider"
            />
          </div>

          <div className="subcard stack-sm" style={{ gap: '0.4rem' }}>
            <div className="flex-between" style={{ fontSize: '0.82rem' }}>
              <span className="text-muted">MVP Investment Ask</span>
              <strong className="font-mono text-accent">${(mvpCapex / 1000).toFixed(0)}K</strong>
            </div>
            <input
              type="range"
              min={150000}
              max={600000}
              step={25000}
              value={mvpCapex}
              onChange={(e) => setMvpCapex(Number(e.target.value))}
              className="range-slider"
            />
          </div>
        </div>

        <div className="flex-between">
          <div className="btn-row" style={{ gap: '0.5rem' }}>
            <button type="button" onClick={runSwarm} disabled={isRunning} className="btn btn-primary">
              <Play size={15} />
              {isRunning ? 'Orchestrating 4-Brain Swarm...' : 'Run 4-Brain Agent Swarm'}
            </button>
            {simResult && (
              <button
                type="button"
                onClick={() => {
                  setSimResult(null);
                  setRevealedBrains(0);
                }}
                className="btn btn-outline"
              >
                <RotateCcw size={14} /> Reset
              </button>
            )}
          </div>
          <span className="text-muted font-mono" style={{ fontSize: '0.76rem' }}>
            Est. Payback: <strong className="text-accent">{liveMath.paybackDays} days ({liveMath.paybackHours} hrs)</strong>
          </span>
        </div>
      </div>

      {/* Live 4-Brain Execution Grid */}
      {(isRunning || simResult) && (
        <div className="stack-md page-transition">
          <div className="grid-4">
            <div className="subcard metric-card">
              <div className="text-muted" style={{ fontSize: '0.74rem' }}>Daily Recovery</div>
              <div className="metric-value" style={{ fontSize: '1.35rem' }}>
                ${liveMath.totalDailyRecoveryUsd.toLocaleString()}
              </div>
            </div>
            <div className="subcard metric-card">
              <div className="text-muted" style={{ fontSize: '0.74rem' }}>MVP Payback</div>
              <div className="metric-value" style={{ fontSize: '1.35rem' }}>
                {liveMath.paybackDays} Days
              </div>
            </div>
            <div className="subcard metric-card">
              <div className="text-muted" style={{ fontSize: '0.74rem' }}>Payback Window</div>
              <div className="metric-value" style={{ fontSize: '1.35rem' }}>
                {liveMath.paybackHours} Hours
              </div>
            </div>
            <div className="subcard metric-card">
              <div className="text-muted" style={{ fontSize: '0.74rem' }}>Annualized Impact</div>
              <div className="metric-value" style={{ fontSize: '1.35rem' }}>
                ${liveMath.annualizedMarginRecoveryMillions}M
              </div>
            </div>
          </div>

          <div className="grid-2">
            {(simResult?.brains || computeDeterministicCascade(dailyOrders, carrierLoss, mvpCapex).brains).map(
              (b, idx) => {
                const visible = revealedBrains >= idx + 1;
                return (
                  <div
                    key={b.brain}
                    className={`subcard stack-sm swarm-brain-card ${visible ? 'is-ready' : 'is-pending'}`}
                  >
                    <div className="flex-between">
                      <span style={{ fontWeight: 700, fontSize: '0.96rem', display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}>
                        <CheckCircle2 size={15} className="text-accent" />
                        {b.brain}
                      </span>
                      <span className="badge font-mono">{b.impact}</span>
                    </div>
                    <div className="swarm-tool-line font-mono">
                      <Terminal size={12} /> {b.toolCall}
                    </div>
                    <p className="text-secondary" style={{ fontSize: '0.88rem', lineHeight: 1.55 }}>
                      {b.action}
                    </p>
                  </div>
                );
              }
            )}
          </div>

          {simResult?.executiveBrief && (
            <div className="subcard stack-sm" style={{ borderColor: 'var(--primary-border)' }}>
              <div className="flex-between">
                <span className="eyebrow" style={{ marginBottom: 0 }}>Orchestrator Synthesis</span>
                <span className="text-muted font-mono" style={{ fontSize: '0.72rem' }}>{sourceMode}</span>
              </div>
              <p className="text-secondary" style={{ fontSize: '0.92rem', lineHeight: 1.65 }}>
                {simResult.executiveBrief}
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
