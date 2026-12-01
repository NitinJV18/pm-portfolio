import { useState, useRef, useEffect, useCallback } from 'react';

const AI_BACKEND_BASE = (
  import.meta.env.VITE_AI_BACKEND_URL || 'https://pm-portfolio-backend-1qdk.onrender.com'
).replace(/\/+$/, '');
const CHAT_STORAGE_KEY = 'nv-portfolio-chat-v1';

function loadSavedChatHistory() {
  try {
    const raw = sessionStorage.getItem(CHAT_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(
        (m) =>
          m &&
          (m.sender === 'user' || m.sender === 'ai') &&
          typeof m.text === 'string' &&
          m.text.trim().length > 0
      )
      .slice(-40);
  } catch {
    return [];
  }
}

function sleepWithAbort(ms, signal) {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) {
      reject(new DOMException('Aborted', 'AbortError'));
      return;
    }
    const timer = setTimeout(() => {
      signal?.removeEventListener('abort', onAbort);
      resolve();
    }, ms);
    const onAbort = () => {
      clearTimeout(timer);
      reject(new DOMException('Aborted', 'AbortError'));
    };
    signal?.addEventListener('abort', onAbort, { once: true });
  });
}

export function usePortfolioChat(isChatActive) {
  const [chatQuery, setChatQuery] = useState('');
  const [chatHistory, setChatHistory] = useState(loadSavedChatHistory);
  const [isThinking, setIsThinking] = useState(false);
  const [serverStatus, setServerStatus] = useState('waking'); // 'waking' | 'ready' | 'offline'

  const wakeInFlightRef = useRef(false);
  const chatHistoryRef = useRef(chatHistory);
  const isThinkingRef = useRef(isThinking);
  const pendingPromptRef = useRef(null);
  const activeAbortRef = useRef(null);
  const chatEndRef = useRef(null);

  useEffect(() => {
    return () => {
      activeAbortRef.current?.abort();
    };
  }, []);

  useEffect(() => {
    chatHistoryRef.current = chatHistory;
    try {
      if (chatHistory.length === 0) {
        sessionStorage.removeItem(CHAT_STORAGE_KEY);
      } else {
        sessionStorage.setItem(CHAT_STORAGE_KEY, JSON.stringify(chatHistory.slice(-40)));
      }
    } catch {
      // Ignore storage quota or private-mode errors
    }
  }, [chatHistory]);

  useEffect(() => {
    isThinkingRef.current = isThinking;
  }, [isThinking]);

  const wakeBackend = useCallback(async () => {
    if (wakeInFlightRef.current) return;
    wakeInFlightRef.current = true;
    setServerStatus('waking');

    const pingOnce = async () => {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 65000);
      try {
        const res = await fetch(`${AI_BACKEND_BASE}/`, {
          method: 'GET',
          signal: controller.signal
        });
        return res.ok;
      } catch {
        return false;
      } finally {
        clearTimeout(timeoutId);
      }
    };

    try {
      let ok = await pingOnce();
      if (!ok) {
        await new Promise((resolve) => setTimeout(resolve, 3000));
        ok = await pingOnce();
      }
      setServerStatus(ok ? 'ready' : 'offline');
    } finally {
      wakeInFlightRef.current = false;
    }
  }, []);

  useEffect(() => {
    wakeBackend();
  }, [wakeBackend]);

  const stopGenerating = useCallback(() => {
    if (activeAbortRef.current) {
      activeAbortRef.current.abort();
      activeAbortRef.current = null;
    }
    setIsThinking(false);
  }, []);

  const sendChatMessage = useCallback(async (rawMessage) => {
    const userMsg = rawMessage.trim();
    if (!userMsg || isThinkingRef.current) return;

    const recentHistory = chatHistoryRef.current.slice(-8);
    const controller = new AbortController();
    activeAbortRef.current = controller;

    setChatQuery('');
    setChatHistory((prev) => [...prev, { sender: 'user', text: userMsg }]);
    setIsThinking(true);

    const executeRequest = async () => {
      const streamRes = await fetch(`${AI_BACKEND_BASE}/api/chat/stream`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: userMsg, history: recentHistory }),
        signal: controller.signal
      });

      const contentType = streamRes.headers.get('content-type') || '';
      if (streamRes.ok && streamRes.body && contentType.includes('text/event-stream')) {
        setServerStatus('ready');
        const reader = streamRes.body.getReader();
        const decoder = new TextDecoder();
        let buffer = '';
        let accumulated = '';
        let appendedBubble = false;

        while (true) {
          const { value, done } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });
          const frames = buffer.split('\n\n');
          buffer = frames.pop() || '';

          for (const frame of frames) {
            const dataLine = frame
              .split('\n')
              .find((l) => l.trim().startsWith('data:'));
            if (!dataLine) continue;
            try {
              const evt = JSON.parse(dataLine.slice(dataLine.indexOf(':') + 1).trim());
              if (evt.chunk) {
                accumulated += evt.chunk;
                if (!appendedBubble) {
                  appendedBubble = true;
                  setChatHistory((prev) => [...prev, { sender: 'ai', text: accumulated }]);
                } else {
                  setChatHistory((prev) => {
                    const copy = [...prev];
                    copy[copy.length - 1] = { sender: 'ai', text: accumulated };
                    return copy;
                  });
                }
              }
            } catch {
              // Ignore partial JSON frame
            }
          }
        }

        if (!appendedBubble && !controller.signal.aborted) {
          setChatHistory((prev) => [
            ...prev,
            { sender: 'ai', text: 'Sorry, no response was received. Please try again.' }
          ]);
        }
        return;
      }

      if (streamRes.status === 502 || streamRes.status === 503 || streamRes.status === 504) {
        const transientErr = new Error('Cold start wakeup');
        transientErr.isTransient = true;
        throw transientErr;
      }

      const response = await fetch(`${AI_BACKEND_BASE}/api/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: userMsg, history: recentHistory }),
        signal: controller.signal
      });

      if (response.status === 502 || response.status === 503 || response.status === 504) {
        const transientErr = new Error('Cold start wakeup');
        transientErr.isTransient = true;
        throw transientErr;
      }

      const data = await response.json();
      if (response.ok) {
        setServerStatus('ready');
      }

      setChatHistory((prev) => [
        ...prev,
        {
          sender: 'ai',
          text: data.reply || data.error || 'Sorry, no response received.'
        }
      ]);
    };

    try {
      try {
        await executeRequest();
      } catch (firstErr) {
        if (firstErr?.name === 'AbortError') throw firstErr;
        setServerStatus('waking');
        await sleepWithAbort(3500, controller.signal);
        await executeRequest();
      }
    } catch (err) {
      if (err?.name === 'AbortError') return;
      setChatHistory((prev) => [
        ...prev,
        {
          sender: 'ai',
          text: 'The AI server may still be waking up on Render. Please try sending your question again in a few seconds.'
        }
      ]);
    } finally {
      if (activeAbortRef.current === controller) {
        activeAbortRef.current = null;
      }
      setIsThinking(false);
    }
  }, []);

  useEffect(() => {
    if (isChatActive) {
      chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
      if (serverStatus === 'offline') {
        wakeBackend();
      }
      if (pendingPromptRef.current) {
        const queued = pendingPromptRef.current;
        pendingPromptRef.current = null;
        sendChatMessage(queued);
      }
    }
  }, [chatHistory, isThinking, isChatActive, serverStatus, wakeBackend, sendChatMessage]);

  const queuePrompt = useCallback((promptText) => {
    pendingPromptRef.current = promptText;
  }, []);

  const resetChat = useCallback(() => {
    stopGenerating();
    setChatHistory([]);
    setChatQuery('');
  }, [stopGenerating]);

  return {
    chatQuery,
    setChatQuery,
    chatHistory,
    isThinking,
    serverStatus,
    chatEndRef,
    wakeBackend,
    sendChatMessage,
    stopGenerating,
    queuePrompt,
    resetChat
  };
}
