import { useCallback, useEffect, useRef, useState } from 'react';
import { copyTextSafe } from '../utils/clipboard';

export function useCopyFeedback(durationMs = 2000) {
  const [copiedKey, setCopiedKey] = useState(null);
  const timerRef = useRef(null);

  const clearCopied = useCallback(() => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    setCopiedKey(null);
  }, []);

  useEffect(() => clearCopied, [clearCopied]);

  const copy = useCallback(
    async (text, key = true) => {
      const ok = await copyTextSafe(text);
      if (ok) {
        if (timerRef.current) clearTimeout(timerRef.current);
        setCopiedKey(key);
        timerRef.current = setTimeout(() => {
          timerRef.current = null;
          setCopiedKey(null);
        }, durationMs);
      }
      return ok;
    },
    [durationMs]
  );

  return { copiedKey, copy, clearCopied };
}
