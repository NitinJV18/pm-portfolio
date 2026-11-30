import React, { useState } from 'react';
import { ChevronDown, ChevronUp, ShieldCheck, Wrench, Clock, BookOpen, Zap } from 'lucide-react';

export default function AgentTracePanel({
  trace = [],
  citations = [],
  actions = [],
  totalMs,
  guardrails,
  onOpenStudyById
}) {
  const [expanded, setExpanded] = useState(false);

  const hasTrace = Array.isArray(trace) && trace.length > 0;
  const hasCitations = Array.isArray(citations) && citations.length > 0;
  const hasActions = Array.isArray(actions) && actions.length > 0;

  if (!hasTrace && !hasCitations && !hasActions) return null;

  const toolCallsCount = trace.filter((t) => t.agent === 'Tool Executor').length;

  return (
    <div className="agent-trace-wrap">
      {hasActions && (
        <div className="agent-action-strip">
          {actions.map((act, idx) => (
            <span key={idx} className="agent-action-pill font-mono">
              <Zap size={12} />
              {act.type === 'open_case_study' && `UI Action: Opened ${act.title} (${act.tab})`}
              {act.type === 'navigate' && `UI Action: Navigated to ${act.page}`}
              {act.type === 'download_resume' && 'UI Action: Opened Resume PDF'}
            </span>
          ))}
        </div>
      )}

      {hasCitations && (
        <div className="agent-citations">
          <span className="agent-cite-label font-mono">
            <BookOpen size={12} /> Grounded Sources:
          </span>
          {citations.map((cite) => (
            <button
              key={cite.id}
              type="button"
              onClick={() => onOpenStudyById?.(cite.id)}
              className="agent-cite-chip"
            >
              {cite.title}
            </button>
          ))}
        </div>
      )}

      {hasTrace && (
        <div className="agent-trace-box">
          <button
            type="button"
            onClick={() => setExpanded((prev) => !prev)}
            className="agent-trace-toggle"
          >
            <span className="agent-trace-meta">
              <Wrench size={13} className="text-accent" />
              <span>
                Agent Trace ({trace.length} steps
                {toolCallsCount > 0 ? ` • ${toolCallsCount} tool${toolCallsCount > 1 ? 's' : ''}` : ''})
              </span>
              {guardrails?.inputSafe !== false && (
                <span className="agent-guard-ok">
                  <ShieldCheck size={12} /> Guardrails Passed
                </span>
              )}
              {typeof totalMs === 'number' && (
                <span className="agent-latency font-mono">
                  <Clock size={11} /> {(totalMs / 1000).toFixed(2)}s
                </span>
              )}
            </span>
            {expanded ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
          </button>

          {expanded && (
            <ol className="agent-trace-steps">
              {trace.map((item, idx) => (
                <li key={idx} className="agent-trace-step">
                  <div className="agent-trace-step-head">
                    <span className="agent-trace-agent font-mono">{item.agent}</span>
                    <span className="agent-trace-name">{item.step}</span>
                    {typeof item.durationMs === 'number' && (
                      <span className="agent-trace-ms font-mono">{item.durationMs}ms</span>
                    )}
                  </div>
                  {item.detail && <div className="agent-trace-detail">{item.detail}</div>}
                </li>
              ))}
            </ol>
          )}
        </div>
      )}
    </div>
  );
}
