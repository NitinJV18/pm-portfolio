import React, { useState } from 'react';
import { Sliders, Sparkles } from 'lucide-react';

const SUPPORTED_MODELS = new Set(['openai-smb', 'caterpillar-taas', 'ocean-view-pil', 'nexaflow-cascade']);

export default function FinancialSimulator({ studyId, onAskAiWithScenario }) {
  // OpenAI SMB state
  const [openaiPrice, setOpenaiPrice] = useState(79);
  const [openaiYr3Accts, setOpenaiYr3Accts] = useState(587000);

  // Caterpillar TaaS state
  const [catFleet, setCatFleet] = useState(50);
  const [catFeePerTon, setCatFeePerTon] = useState(0.2);

  // Ocean View PIL state
  const [oceanSets, setOceanSets] = useState(3);
  const [oceanFabCost, setOceanFabCost] = useState(500);

  // NexaFlow state
  const [nexaOrders, setNexaOrders] = useState(25000);
  const [nexaLoss, setNexaLoss] = useState(1.6);

  if (!SUPPORTED_MODELS.has(studyId)) return null;

  let title = '';
  let controls = null;
  let metrics = [];
  let aiPrompt = '';

  if (studyId === 'openai-smb') {
    const scale = openaiYr3Accts / 587000;
    const priceRatio = openaiPrice / 79;
    const threeYrRevM = +((85.5 + 316 + 810) * scale * priceRatio).toFixed(1);
    const opProfitM = +(threeYrRevM * 0.535).toFixed(1);
    const cacPaybackMos = +(145 / (openaiPrice * 0.8)).toFixed(1);

    title = 'Interactive Deterministic P&L Simulator (OpenAI SMB)';
    metrics = [
      { label: '3-Year Revenue', value: `$${threeYrRevM >= 1000 ? `${(threeYrRevM / 1000).toFixed(2)}B` : `${threeYrRevM}M`}` },
      { label: '3-Year Op. Profit', value: `$${opProfitM}M` },
      { label: 'CAC Payback', value: `${cacPaybackMos} mos` }
    ];
    aiPrompt = `Run a financial simulation and explain the strategic tradeoffs for OpenAI ChatGPT Business if flat-rate pricing is $${openaiPrice}/month targeting ${openaiYr3Accts.toLocaleString()} Year-3 accounts.`;
    controls = (
      <div className="grid-2" style={{ gap: '0.85rem' }}>
        <div className="subcard stack-sm" style={{ gap: '0.4rem' }}>
          <div className="flex-between" style={{ fontSize: '0.82rem' }}>
            <span className="text-muted">Flat Monthly Price</span>
            <strong className="font-mono text-accent">${openaiPrice}/mo</strong>
          </div>
          <input type="range" min={39} max={149} step={5} value={openaiPrice} onChange={(e) => setOpenaiPrice(Number(e.target.value))} className="range-slider" />
        </div>
        <div className="subcard stack-sm" style={{ gap: '0.4rem' }}>
          <div className="flex-between" style={{ fontSize: '0.82rem' }}>
            <span className="text-muted">Year-3 Active Accounts</span>
            <strong className="font-mono text-accent">{(openaiYr3Accts / 1000).toFixed(0)}K</strong>
          </div>
          <input type="range" min={200000} max={1000000} step={25000} value={openaiYr3Accts} onChange={(e) => setOpenaiYr3Accts(Number(e.target.value))} className="range-slider" />
        </div>
      </div>
    );
  } else if (studyId === 'caterpillar-taas') {
    const arrPerTruck = 600000 + Math.round(catFeePerTon * 5000000);
    const fleetArrM = +((arrPerTruck * catFleet) / 1e6).toFixed(1);
    const tenYrLtvM = +(((arrPerTruck - 570000) * 10) / 1e6).toFixed(1);
    const recoveredM = +(catFleet * 3).toFixed(0);

    title = 'Interactive Deterministic Fleet ARR Simulator (Caterpillar TaaS)';
    metrics = [
      { label: `Fleet ARR (${catFleet} Trucks)`, value: `$${fleetArrM}M/yr` },
      { label: '10-Yr Asset LTV', value: `$${tenYrLtvM}M` },
      { label: 'Mine Rev. Recovered', value: `$${recoveredM}M/yr` }
    ];
    aiPrompt = `Simulate Caterpillar TaaS for a ${catFleet}-truck autonomous fleet priced at $${catFeePerTon.toFixed(2)}/ton and explain dealer SLA and Cat Financial tradeoffs.`;
    controls = (
      <div className="grid-2" style={{ gap: '0.85rem' }}>
        <div className="subcard stack-sm" style={{ gap: '0.4rem' }}>
          <div className="flex-between" style={{ fontSize: '0.82rem' }}>
            <span className="text-muted">Autonomous Fleet Size</span>
            <strong className="font-mono text-accent">{catFleet} trucks</strong>
          </div>
          <input type="range" min={15} max={120} step={5} value={catFleet} onChange={(e) => setCatFleet(Number(e.target.value))} className="range-slider" />
        </div>
        <div className="subcard stack-sm" style={{ gap: '0.4rem' }}>
          <div className="flex-between" style={{ fontSize: '0.82rem' }}>
            <span className="text-muted">Performance Fee / Ton</span>
            <strong className="font-mono text-accent">${catFeePerTon.toFixed(2)}/ton</strong>
          </div>
          <input type="range" min={0.1} max={0.35} step={0.02} value={catFeePerTon} onChange={(e) => setCatFeePerTon(Number(e.target.value))} className="range-slider" />
        </div>
      </div>
    );
  } else if (studyId === 'ocean-view-pil') {
    const hwPerSet = 5557.85 + oceanFabCost * 3;
    const costPerSet = Math.round(hwPerSet + 9753.6);
    const totalCapex = costPerSet * oceanSets;
    const estAnnualRev = (650 * 12 + 48 * 220) * oceanSets;
    const paybackMos = +(totalCapex / (estAnnualRev / 12)).toFixed(1);

    title = 'Interactive Deterministic BOM & Rollout Simulator (Ocean View PIL)';
    metrics = [
      { label: 'Cost / Kiosk Set', value: `$${costPerSet.toLocaleString()}` },
      { label: `Total CapEx (${oceanSets} Sets)`, value: `$${totalCapex.toLocaleString()}` },
      { label: 'Est. Operator Payback', value: `${paybackMos} mos` }
    ];
    aiPrompt = `Run a financial simulation for Ocean View PIL deploying ${oceanSets} kiosk sets at $${oceanFabCost} fabrication cost per kiosk and evaluate pilot unit economics.`;
    controls = (
      <div className="grid-2" style={{ gap: '0.85rem' }}>
        <div className="subcard stack-sm" style={{ gap: '0.4rem' }}>
          <div className="flex-between" style={{ fontSize: '0.82rem' }}>
            <span className="text-muted">Kiosk Sets Deployed</span>
            <strong className="font-mono text-accent">{oceanSets} sets</strong>
          </div>
          <input type="range" min={1} max={15} step={1} value={oceanSets} onChange={(e) => setOceanSets(Number(e.target.value))} className="range-slider" />
        </div>
        <div className="subcard stack-sm" style={{ gap: '0.4rem' }}>
          <div className="flex-between" style={{ fontSize: '0.82rem' }}>
            <span className="text-muted">Fabrication Cost / Kiosk</span>
            <strong className="font-mono text-accent">${oceanFabCost}</strong>
          </div>
          <input type="range" min={100} max={2000} step={100} value={oceanFabCost} onChange={(e) => setOceanFabCost(Number(e.target.value))} className="range-slider" />
        </div>
      </div>
    );
  } else {
    const dailyRecovery = Math.round(nexaOrders * nexaLoss * 0.94 + nexaOrders * 0.42);
    const paybackDays = +(300000 / Math.max(1, dailyRecovery)).toFixed(1);
    const annualM = +((dailyRecovery * 365) / 1e6).toFixed(2);

    title = 'Interactive Deterministic ROI Simulator (NexaFlow Cascade)';
    metrics = [
      { label: 'Daily Recovery', value: `$${dailyRecovery.toLocaleString()}/day` },
      { label: '$300K MVP Payback', value: `${paybackDays} days` },
      { label: 'Annualized Margin', value: `$${annualM}M/yr` }
    ];
    aiPrompt = `Simulate NexaFlow Cascade Interceptor at ${nexaOrders.toLocaleString()} orders/day with $${nexaLoss.toFixed(2)} carrier leakage per order and analyze the ROI.`;
    controls = (
      <div className="grid-2" style={{ gap: '0.85rem' }}>
        <div className="subcard stack-sm" style={{ gap: '0.4rem' }}>
          <div className="flex-between" style={{ fontSize: '0.82rem' }}>
            <span className="text-muted">Daily Order Volume</span>
            <strong className="font-mono text-accent">{nexaOrders.toLocaleString()}/day</strong>
          </div>
          <input type="range" min={10000} max={60000} step={2500} value={nexaOrders} onChange={(e) => setNexaOrders(Number(e.target.value))} className="range-slider" />
        </div>
        <div className="subcard stack-sm" style={{ gap: '0.4rem' }}>
          <div className="flex-between" style={{ fontSize: '0.82rem' }}>
            <span className="text-muted">Carrier Misassignment Loss</span>
            <strong className="font-mono text-accent">${nexaLoss.toFixed(2)}/order</strong>
          </div>
          <input type="range" min={0.8} max={3.0} step={0.1} value={nexaLoss} onChange={(e) => setNexaLoss(Number(e.target.value))} className="range-slider" />
        </div>
      </div>
    );
  }

  return (
    <div className="subcard stack-md" style={{ borderColor: 'var(--primary-border)' }}>
      <div className="flex-between">
        <div>
          <span className="eyebrow" style={{ marginBottom: '0.15rem' }}>
            Hybrid Neuro-Symbolic Tool • Exact JS Math + AI Analysis
          </span>
          <h4 className="section-title" style={{ fontSize: '1rem' }}>
            <Sliders size={16} className="text-accent" /> {title}
          </h4>
        </div>
        <button
          type="button"
          onClick={() => onAskAiWithScenario?.(aiPrompt)}
          className="btn btn-ai"
          style={{ padding: '0.45rem 0.85rem', fontSize: '0.8rem' }}
        >
          <Sparkles size={14} /> Ask AI Agent to Analyze
        </button>
      </div>

      {controls}

      <div className="grid-3" style={{ gap: '0.75rem' }}>
        {metrics.map((m) => (
          <div key={m.label} className="subcard" style={{ background: 'var(--bg-surface)', padding: '0.8rem' }}>
            <div className="text-muted" style={{ fontSize: '0.74rem' }}>{m.label}</div>
            <div className="metric-value" style={{ fontSize: '1.25rem', marginTop: '0.2rem' }}>{m.value}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
