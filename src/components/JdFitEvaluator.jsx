import React, { useState } from 'react';
import { Sparkles, CheckCircle2, AlertTriangle, HelpCircle, ArrowUpRight, Layers, Cpu, ShieldCheck } from 'lucide-react';
import AgentTracePanel from './AgentTracePanel';

const SAMPLE_JDS = [
  {
    label: 'AI Product Manager',
    text: 'Seeking an AI Product Manager to own 0-to-1 LLM/ML product strategy, pricing & GTM, and cross-functional Agile roadmaps. Must have hands-on technical fluency (Python/NLP/MLOps), strong financial modeling (P&L, CAC/LTV), customer discovery experience, and CSPO or Scrum experience working closely with engineering teams.'
  },
  {
    label: 'Technical Program Manager (TPM)',
    text: 'Looking for a Technical Program Manager to drive multi-pillar software and hardware lifecycle programs (PLM), enforce operational risk and compliance governance, align cross-functional engineering stakeholders in JIRA/Azure DevOps, and improve sprint predictability and release velocity across complex systems.'
  },
  {
    label: 'Engineering Manager',
    text: 'Hiring an Engineering Manager with a software engineering background and engineering management graduate training to lead cross-functional product teams, coach developers, partner with product/business leaders on OKRs and architecture tradeoffs, and deliver scalable AI and web platforms on schedule.'
  }
];

export default function JdFitEvaluator({ apiBase, onOpenStudyById, onServerReady }) {
  const [jdText, setJdText] = useState(SAMPLE_JDS[0].text);
  const [isRunning, setIsRunning] = useState(false);
  const [activeStage, setActiveStage] = useState(0);
  const [result, setResult] = useState(null);
  const [errorMsg, setErrorMsg] = useState('');

  const handleEvaluate = async (e) => {
    e.preventDefault();
    if (!jdText.trim() || isRunning) return;

    setIsRunning(true);
    setErrorMsg('');
    setResult(null);
    setActiveStage(1);

    const tStage2 = setTimeout(() => setActiveStage(2), 900);
    const tStage3 = setTimeout(() => setActiveStage(3), 1800);

    try {
      const resp = await fetch(`${apiBase}/api/evaluate-jd`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ jobDescription: jdText })
      });
      const data = await resp.json();
      if (!resp.ok) {
        throw new Error(data.error || 'Could not evaluate job description.');
      }
      onServerReady?.();
      setResult(data);
    } catch (err) {
      setErrorMsg(
        err.message ||
          'The Render server may still be waking up. Please try running the 3-agent evaluation again in a few seconds.'
      );
    } finally {
      clearTimeout(tStage2);
      clearTimeout(tStage3);
      setIsRunning(false);
      setActiveStage(0);
    }
  };

  const evalData = result?.evaluation;
  const trackMap = evalData?.trackAlignment || {};

  return (
    <div className="agent-panel-shell stack-md">
      {/* Pipeline Architecture Banner */}
      <div className="card stack-md">
        <div className="flex-between">
          <div>
            <span className="eyebrow">Multi-Agent Pipeline • Structured JSON + Critic Pattern</span>
            <h2 className="section-title" style={{ fontSize: '1.2rem' }}>
              3-Agent Job Description Fit Evaluator
            </h2>
          </div>
          <span className="badge font-mono">Parser → Retriever → Critic</span>
        </div>

        <div className="pipeline-stepper">
          {[
            { num: 1, title: 'Agent 1 · JD Parser', sub: 'Extracts skills & role track', icon: Layers },
            { num: 2, title: 'Agent 2 · Evidence Matcher', sub: 'Queries grounded portfolio data', icon: Cpu },
            { num: 3, title: 'Agent 3 · Hiring Critic', sub: 'Scores fit, gaps & ramp plan', icon: ShieldCheck }
          ].map((st) => {
            const Icon = st.icon;
            const isActive = isRunning && activeStage === st.num;
            const isDone = (!isRunning && Boolean(result)) || (isRunning && activeStage > st.num);
            return (
              <div
                key={st.num}
                className={`pipeline-node ${isActive ? 'is-active' : ''} ${isDone ? 'is-done' : ''}`}
              >
                <div className="pipeline-node-head">
                  <Icon size={15} />
                  <span>{st.title}</span>
                </div>
                <div className="text-muted" style={{ fontSize: '0.78rem' }}>{st.sub}</div>
              </div>
            );
          })}
        </div>

        <form onSubmit={handleEvaluate} className="stack-sm">
          <div className="flex-between">
            <span className="text-muted" style={{ fontSize: '0.84rem' }}>
              Try a sample role or paste any Job Description:
            </span>
            <div className="btn-row" style={{ gap: '0.4rem' }}>
              {SAMPLE_JDS.map((sample) => (
                <button
                  key={sample.label}
                  type="button"
                  disabled={isRunning}
                  onClick={() => setJdText(sample.text)}
                  className="chat-chip"
                >
                  {sample.label}
                </button>
              ))}
            </div>
          </div>

          <textarea
            rows={4}
            value={jdText}
            onChange={(e) => setJdText(e.target.value)}
            disabled={isRunning}
            placeholder="Paste a Product Manager, TPM, Project Manager, or Engineering Manager job description here..."
            className="input-field jd-textarea"
          />

          <div className="flex-between">
            <span className="text-muted" style={{ fontSize: '0.78rem' }}>
              Zero-hallucination guardrail: strictly evaluated against Nitin's verified portfolio records.
            </span>
            <button
              type="submit"
              disabled={isRunning || jdText.trim().length < 30}
              className="btn btn-primary"
            >
              <Sparkles size={15} />
              {isRunning ? `Running Agent ${activeStage} of 3...` : 'Run 3-Agent Fit Evaluation'}
            </button>
          </div>
        </form>

        {errorMsg && (
          <div className="subcard" style={{ borderColor: 'var(--amber-border)', background: 'var(--amber-soft)', color: 'var(--amber-text)', fontSize: '0.88rem' }}>
            {errorMsg}
          </div>
        )}
      </div>

      {/* Scorecard Output */}
      {evalData && (
        <div className="card stack-md page-transition">
          <div className="flex-between">
            <div>
              <span className="eyebrow">
                {result.parsedJd?.primaryTrack || 'Target'} Track • {result.parsedJd?.seniority || 'Candidate Assessment'}
              </span>
              <h3 style={{ fontSize: '1.3rem', fontWeight: 700 }}>
                {result.parsedJd?.roleTitle || 'Role Fit Scorecard'}
              </h3>
              <p className="text-secondary" style={{ fontSize: '0.94rem', marginTop: '0.35rem', maxWidth: '72ch' }}>
                {evalData.executiveSummary}
              </p>
            </div>

            <div className="fit-score-badge">
              <div className="metric-value" style={{ fontSize: '2rem', lineHeight: 1 }}>
                {evalData.overallScore}
                <span style={{ fontSize: '0.95rem', opacity: 0.7 }}>/100</span>
              </div>
              <span className="badge" style={{ marginTop: '0.35rem' }}>{evalData.verdict}</span>
            </div>
          </div>

          {/* 4-Track Alignment Bars */}
          <div className="grid-4">
            {[
              { key: 'product', label: 'Product' },
              { key: 'project', label: 'Project' },
              { key: 'program', label: 'Program (TPM)' },
              { key: 'engineering', label: 'Engineering' }
            ].map((track) => {
              const score = Math.min(100, Math.max(0, Number(trackMap[track.key]) || 0));
              return (
                <div key={track.key} className="subcard stack-sm" style={{ gap: '0.45rem' }}>
                  <div className="flex-between" style={{ fontSize: '0.82rem' }}>
                    <span style={{ fontWeight: 600 }}>{track.label}</span>
                    <span className="font-mono text-accent" style={{ fontWeight: 700 }}>{score}%</span>
                  </div>
                  <div className="score-bar-track">
                    <div className="score-bar-fill" style={{ width: `${score}%` }} />
                  </div>
                </div>
              );
            })}
          </div>

          {/* Strengths & Honest Gaps */}
          <div className="grid-2">
            <div className="subcard stack-sm">
              <h4 className="section-title" style={{ fontSize: '1rem' }}>
                <CheckCircle2 size={17} className="text-accent" /> Verified Strengths
              </h4>
              <div className="stack-sm">
                {(evalData.strengths || []).map((st, idx) => (
                  <div key={idx} className="jd-item-card">
                    <div style={{ fontWeight: 700, fontSize: '0.9rem', color: 'var(--text-main)' }}>
                      {st.point}
                    </div>
                    <p className="text-secondary" style={{ fontSize: '0.85rem', marginTop: '0.2rem' }}>
                      {st.evidence}
                    </p>
                    {st.studyId && (
                      <button
                        type="button"
                        onClick={() => onOpenStudyById?.(st.studyId)}
                        className="agent-cite-chip"
                        style={{ marginTop: '0.45rem' }}
                      >
                        Inspect Cited Case Study <ArrowUpRight size={12} />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>

            <div className="subcard stack-sm">
              <h4 className="section-title" style={{ fontSize: '1rem' }}>
                <AlertTriangle size={17} style={{ color: 'var(--amber-text)' }} /> Honest Gaps & Ramp Plan
              </h4>
              <div className="stack-sm">
                {(evalData.gapsAndRamp || []).map((g, idx) => (
                  <div key={idx} className="jd-item-card">
                    <div style={{ fontWeight: 700, fontSize: '0.9rem', color: 'var(--text-main)' }}>
                      {g.gap}
                    </div>
                    <p className="text-secondary" style={{ fontSize: '0.85rem', marginTop: '0.2rem' }}>
                      <strong className="text-accent">Ramp Plan: </strong>
                      {g.rampPlan}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Tailored Interview Questions */}
          {Array.isArray(evalData.interviewQuestions) && evalData.interviewQuestions.length > 0 && (
            <div className="subcard stack-sm">
              <h4 className="section-title" style={{ fontSize: '1rem' }}>
                <HelpCircle size={17} className="text-accent" /> Recommended Interview Questions to Ask Nitin
              </h4>
              <div className="grid-2" style={{ gap: '0.75rem' }}>
                {evalData.interviewQuestions.map((q, idx) => (
                  <div key={idx} className="jd-item-card" style={{ fontSize: '0.86rem' }}>
                    <strong className="font-mono text-accent">Q{idx + 1}. </strong>
                    <span className="text-secondary">{q}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          <AgentTracePanel
            trace={result.trace}
            citations={result.matchedStudies}
            totalMs={result.totalMs}
            guardrails={{ inputSafe: true, grounded: true }}
            onOpenStudyById={onOpenStudyById}
          />
        </div>
      )}
    </div>
  );
}
