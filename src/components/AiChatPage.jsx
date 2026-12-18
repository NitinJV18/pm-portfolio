import React, { useRef, useEffect } from 'react';
import {
  Sparkles,
  RotateCcw,
  ArrowUpRight,
  Copy,
  Check,
  Send,
  Square,
  FileText
} from 'lucide-react';
import { CASE_STUDIES } from '../data/portfolioData';
import ChatMarkdown from './ChatMarkdown';
import { useCopyFeedback } from '../hooks/useCopyFeedback';

const WELCOME_PROMPT_CARDS = [
  {
    tag: 'Personal Story',
    title: 'Turning Point & Leadership',
    prompt: "Walk me through Nitin's turning point at Amdocs, his Malaysia leadership story, and core values."
  },
  {
    tag: 'Case Studies',
    title: 'FitSeal PIL & OpenAI SMB',
    prompt: 'Summarize the key decisions, VOC pivot, architecture, and numbers behind FitSeal (NC State PIL) and OpenAI ChatGPT Business.'
  },
  {
    tag: 'Execution & Ops',
    title: 'Cross-Functional Leadership',
    prompt: 'How does Nitin lead teams, improve Agile delivery, and manage operations across enterprise software and 52+ university clubs?'
  },
  {
    tag: 'Management Scope',
    title: 'Fit Across Management Roles',
    prompt: "How does Nitin's background translate across Product, Program, Operations, Strategy, and Engineering Management roles?"
  }
];

const SUGGESTED_PROMPTS = [
  "Nitin's Amdocs turning point & values",
  'How Nitin leads cross-functional teams',
  `Top metrics across ${CASE_STUDIES.length} case studies`,
  'Fit across management & leadership roles'
];

const ROLE_FIT_TRACKS = [
  {
    label: 'Product Manager',
    prompt: "Evaluate Nitin's fit for a Product Manager role, highlighting his strongest case studies, VOC/GTM decisions, and metrics."
  },
  {
    label: 'Program / Ops Manager',
    prompt: "Evaluate Nitin's fit for a Program or Operations Manager role, citing his Agile delivery, NC State club operations, and governance work."
  },
  {
    label: 'Engineering Manager',
    prompt: "Evaluate Nitin's fit for an Engineering Manager or technical leadership track, connecting his Amdocs SWE experience with his NC State MEM."
  },
  {
    label: 'AI / Technical PM',
    prompt: "Evaluate Nitin's fit for an AI / Technical Product Manager role, highlighting NCSU Camp, Student-AI Math ML, Clinical NLP, and OpenAI SMB."
  }
];

export default function AiChatPage({
  chatHistory,
  chatQuery,
  onChatQueryChange,
  onSendMessage,
  onStopGenerating,
  onResetChat,
  isThinking,
  serverStatus,
  onWakeBackend,
  chatEndRef
}) {
  const { copiedKey: copiedMsgIdx, copy } = useCopyFeedback();
  const textareaRef = useRef(null);

  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${Math.min(220, Math.max(76, el.scrollHeight))}px`;
  }, [chatQuery]);

  const handleCopyReply = (text, idx) => copy(text, idx);

  const handleStartJdEvaluation = () => {
    const template = "Evaluate Nitin's fit for this role:\n\n";
    if (!chatQuery.trim()) {
      onChatQueryChange(template);
    }
    requestAnimationFrame(() => {
      const el = textareaRef.current;
      if (!el) return;
      el.focus();
      const len = el.value.length;
      el.setSelectionRange(len, len);
    });
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      onSendMessage(chatQuery);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSendMessage(chatQuery);
  };

  const showThinkingBubble =
    isThinking &&
    (chatHistory.length === 0 || chatHistory[chatHistory.length - 1]?.sender === 'user');

  return (
    <div key="ai-assistant" className="chat-container page-transition">
      <div className="chat-header">
        <div className="chat-header-inner">
          <div className="chat-brand-bar">
            <div className="chat-avatar chat-avatar-ai chat-brand-icon">
              <Sparkles size={17} />
            </div>
            <div style={{ minWidth: 0 }}>
              <div className="chat-title-row">
                <h1 className="chat-header-title">
                  Nitin&apos;s Portfolio AI
                </h1>
                <span className="tag font-mono" style={{ fontSize: '0.68rem', padding: '0.16rem 0.5rem' }}>
                  Interactive Bio &amp; Role Fit
                </span>
              </div>
              <p className="text-muted chat-header-sub">
                Grounded in Nitin&apos;s verified experience, {CASE_STUDIES.length} case studies &amp; leadership story
              </p>
            </div>
          </div>

          <div className="btn-row" style={{ gap: '0.5rem', flexShrink: 0 }}>
            {serverStatus === 'ready' && (
              <span className="badge font-mono">
                <span className="ai-live-dot" aria-hidden="true" />
                AI Ready
              </span>
            )}
            {serverStatus === 'waking' && (
              <span className="badge badge-amber font-mono" title="Render free-tier server is starting up in the background">
                <span className="ai-live-dot ai-live-dot-waking" aria-hidden="true" />
                Waking up AI...
              </span>
            )}
            {serverStatus === 'offline' && (
              <button
                type="button"
                onClick={onWakeBackend}
                className="badge badge-amber font-mono"
                style={{ cursor: 'pointer' }}
              >
                Wake AI Server
              </button>
            )}
            {chatHistory.length > 0 && (
              <button
                type="button"
                onClick={onResetChat}
                className="btn btn-outline"
                style={{ padding: '0.4rem 0.8rem', fontSize: '0.78rem' }}
                title="Start a fresh conversation"
              >
                <RotateCcw size={13} />
                New Chat
              </button>
            )}
          </div>
        </div>
      </div>

      <div className="chat-messages">
        <div className="chat-messages-inner">
          {chatHistory.length === 0 ? (
            <div className="chat-welcome">
              <div className="chat-welcome-icon">
                <Sparkles size={24} />
              </div>
              <h2 className="chat-welcome-title">
                Ask anything about Nitin, his work, or management alignment.
              </h2>
              <p className="chat-welcome-sub">
                Get direct, verified answers across his experience, {CASE_STUDIES.length} case studies, and leadership philosophy. You can also paste any management role description for a tailored fit perspective.
              </p>

              <div className="chat-jd-banner">
                <div className="chat-jd-banner-copy">
                  <span className="badge font-mono" style={{ width: 'fit-content' }}>
                    Recruiter Tool · 5-Section Fit Report
                  </span>
                  <div className="chat-jd-banner-title">
                    Evaluate Nitin Against a Job Description
                  </div>
                  <p className="chat-jd-banner-desc">
                    Paste any Product, Program, Operations, or Engineering Management JD to get a grounded Fit Verdict, matching metrics, relevant case studies, honest ramp areas, and interview questions.
                  </p>
                </div>
                <button
                  type="button"
                  disabled={isThinking}
                  onClick={handleStartJdEvaluation}
                  className="btn btn-primary chat-jd-btn"
                >
                  <FileText size={15} />
                  <span>Paste a Job Description</span>
                </button>
              </div>

              <div className="chat-role-tracks" aria-label="Quick role fit checks">
                <span className="chat-role-tracks-label font-mono">Quick Role Fit:</span>
                {ROLE_FIT_TRACKS.map((track) => (
                  <button
                    key={track.label}
                    type="button"
                    disabled={isThinking}
                    onClick={() => onSendMessage(track.prompt)}
                    className="chat-chip"
                  >
                    {track.label}
                  </button>
                ))}
              </div>

              <div className="chat-welcome-grid">
                {WELCOME_PROMPT_CARDS.map((card, idx) => (
                  <button
                    key={idx}
                    type="button"
                    disabled={isThinking}
                    onClick={() => onSendMessage(card.prompt)}
                    className="chat-prompt-card"
                  >
                    <div className="chat-prompt-card-top">
                      <span className="eyebrow" style={{ marginBottom: 0 }}>{card.tag}</span>
                      <ArrowUpRight size={15} className="text-muted chat-prompt-arrow" />
                    </div>
                    <div className="chat-prompt-card-title">{card.title}</div>
                    <div className="chat-prompt-card-desc">{card.prompt}</div>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <>
              {chatHistory.map((msg, idx) => (
                <div
                  key={idx}
                  className={`chat-row ${msg.sender === 'user' ? 'chat-row-user' : 'chat-row-ai'}`}
                >
                  <div className={`chat-avatar ${msg.sender === 'user' ? 'chat-avatar-user' : 'chat-avatar-ai'}`}>
                    {msg.sender === 'user' ? 'YOU' : <Sparkles size={15} />}
                  </div>
                  <div
                    className={`chat-bubble ${msg.sender === 'user' ? 'chat-bubble-user' : 'chat-bubble-ai'}`}
                  >
                    <div className="chat-bubble-head">
                      <span className="chat-sender" style={{ marginBottom: 0 }}>
                        {msg.sender === 'user' ? 'You' : 'Portfolio Assistant'}
                      </span>
                      {msg.sender === 'ai' && msg.text && (
                        <button
                          type="button"
                          onClick={() => handleCopyReply(msg.text, idx)}
                          className="chat-copy-btn"
                          title="Copy response"
                        >
                          {copiedMsgIdx === idx ? (
                            <>
                              <Check size={12} />
                              <span>Copied</span>
                            </>
                          ) : (
                            <>
                              <Copy size={12} />
                              <span>Copy</span>
                            </>
                          )}
                        </button>
                      )}
                    </div>
                    {msg.sender === 'ai' ? (
                      <ChatMarkdown content={msg.text} />
                    ) : (
                      <div style={{ whiteSpace: 'pre-wrap' }}>{msg.text}</div>
                    )}
                  </div>
                </div>
              ))}

              {showThinkingBubble && (
                <div className="chat-row chat-row-ai">
                  <div className="chat-avatar chat-avatar-ai">
                    <Sparkles size={15} />
                  </div>
                  <div className="chat-bubble chat-bubble-ai">
                    <span className="chat-sender">Portfolio Assistant</span>
                    <div className="chat-typing">
                      <span>
                        {serverStatus === 'ready'
                          ? 'Analyzing verified portfolio data'
                          : 'Waking up server & analyzing (first reply may take ~30s)'}
                      </span>
                      <span className="chat-typing-dots" aria-hidden="true">
                        <span />
                        <span />
                        <span />
                      </span>
                    </div>
                  </div>
                </div>
              )}
            </>
          )}

          <div ref={chatEndRef} />
        </div>
      </div>

      <div className="chat-composer-wrap">
        <div className="chat-composer-inner">
          {chatHistory.length > 0 && (
            <div className="chat-suggestions">
              {SUGGESTED_PROMPTS.map((prompt, idx) => (
                <button
                  key={idx}
                  type="button"
                  disabled={isThinking}
                  onClick={() => onSendMessage(prompt)}
                  className="chat-chip"
                >
                  {prompt}
                </button>
              ))}
            </div>
          )}

          <form onSubmit={handleSubmit} className="chat-composer-box">
            <textarea
              ref={textareaRef}
              id="portfolio-ai-prompt"
              name="portfolio-ai-prompt"
              aria-label="Ask a question about Nitin's work or paste a job description"
              rows={2}
              placeholder="Ask anything about Nitin's work and story, or paste a role description to explore alignment..."
              value={chatQuery}
              onChange={(e) => onChatQueryChange(e.target.value)}
              onKeyDown={handleKeyDown}
              disabled={isThinking}
              className="chat-composer-textarea"
            />
            <div className="chat-composer-bar">
              <span className="chat-composer-hint">
                Enter to send · Shift + Enter for new line · Also supports pasting any management role description
              </span>
              {isThinking ? (
                <button
                  type="button"
                  onClick={onStopGenerating}
                  className="btn btn-secondary chat-send-btn"
                >
                  <Square size={14} />
                  <span>Stop</span>
                </button>
              ) : (
                <button
                  type="submit"
                  disabled={!chatQuery.trim()}
                  className="btn btn-primary chat-send-btn"
                >
                  <Send size={15} />
                  <span>Send</span>
                </button>
              )}
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
