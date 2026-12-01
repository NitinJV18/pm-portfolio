import React from 'react';

const INLINE_TOKEN_RE =
  /(\*\*[^*]+?\*\*|__[^_]+?__|`[^`]+?`|\[[^\]]+?\]\((?:https?:\/\/|mailto:)[^)\s]+?\)|\*[^\s*](?:[^*\n]*[^\s*])?\*)/g;

function renderInline(text, keyPrefix) {
  const parts = text.split(INLINE_TOKEN_RE);

  return parts.map((part, idx) => {
    if (!part) return null;
    const key = `${keyPrefix}-${idx}`;

    if (
      (part.startsWith('**') && part.endsWith('**')) ||
      (part.startsWith('__') && part.endsWith('__'))
    ) {
      return (
        <strong key={key} className="chat-md-strong">
          {part.slice(2, -2)}
        </strong>
      );
    }

    if (part.startsWith('`') && part.endsWith('`')) {
      return (
        <code key={key} className="chat-md-code">
          {part.slice(1, -1)}
        </code>
      );
    }

    if (part.startsWith('[') && part.includes('](') && part.endsWith(')')) {
      const splitIdx = part.indexOf('](');
      const label = part.slice(1, splitIdx);
      const href = part.slice(splitIdx + 2, -1);
      return (
        <a
          key={key}
          href={href}
          target="_blank"
          rel="noreferrer"
          className="chat-md-link"
        >
          {label}
        </a>
      );
    }

    if (part.startsWith('*') && part.endsWith('*') && part.length > 2) {
      return <em key={key}>{part.slice(1, -1)}</em>;
    }

    return <React.Fragment key={key}>{part}</React.Fragment>;
  });
}

function normalizeMarkdown(rawText) {
  if (!rawText) return '';
  let text = String(rawText).replace(/\r\n/g, '\n').trim();

  // If the LLM returns inline bullet lists without newlines (e.g. "include: * **Title:** ... * **Next:** ..."),
  // split them onto their own lines so they render as clean bullet items.
  text = text.replace(/([:.!?])\s+\*\s+(\*\*)/g, '$1\n* $2');

  // Keep output clean and free of sentence em-dashes
  text = text.replace(/\s*—\s*/g, ', ');

  return text;
}

export default function ChatMarkdown({ content }) {
  const normalized = normalizeMarkdown(content);
  const lines = normalized.split('\n');

  const blocks = [];
  let i = 0;

  while (i < lines.length) {
    const trimmed = lines[i].trim();

    if (!trimmed) {
      i += 1;
      continue;
    }

    // Headings (#, ##, ###)
    const headingMatch = trimmed.match(/^(#{1,3})\s+(.+)$/);
    if (headingMatch) {
      blocks.push({
        type: 'heading',
        level: headingMatch[1].length,
        text: headingMatch[2]
      });
      i += 1;
      continue;
    }

    // Unordered list (*, -, •)
    if (/^(?:[-*•])\s+/.test(trimmed)) {
      const items = [];
      while (i < lines.length) {
        const line = lines[i].trim();
        const match = line.match(/^(?:[-*•])\s+(.+)$/);
        if (match) {
          items.push(match[1]);
          i += 1;
        } else {
          break;
        }
      }
      blocks.push({ type: 'ul', items });
      continue;
    }

    // Ordered list (1., 2., ...)
    if (/^\d+\.\s+/.test(trimmed)) {
      const items = [];
      while (i < lines.length) {
        const line = lines[i].trim();
        const match = line.match(/^\d+\.\s+(.+)$/);
        if (match) {
          items.push(match[1]);
          i += 1;
        } else {
          break;
        }
      }
      blocks.push({ type: 'ol', items });
      continue;
    }

    // Paragraph (collect consecutive plain lines)
    const paraLines = [];
    while (i < lines.length) {
      const line = lines[i].trim();
      if (
        !line ||
        /^(#{1,3})\s+/.test(line) ||
        /^(?:[-*•])\s+/.test(line) ||
        /^\d+\.\s+/.test(line)
      ) {
        break;
      }
      paraLines.push(line);
      i += 1;
    }
    blocks.push({ type: 'p', text: paraLines.join(' ') });
  }

  return (
    <div className="chat-md">
      {blocks.map((block, bIdx) => {
        if (block.type === 'heading') {
          return (
            <div key={bIdx} className={`chat-md-heading chat-md-h${block.level}`}>
              {renderInline(block.text, `h-${bIdx}`)}
            </div>
          );
        }

        if (block.type === 'ul') {
          return (
            <ul key={bIdx} className="chat-md-list">
              {block.items.map((item, itemIdx) => (
                <li key={itemIdx}>{renderInline(item, `ul-${bIdx}-${itemIdx}`)}</li>
              ))}
            </ul>
          );
        }

        if (block.type === 'ol') {
          return (
            <ol key={bIdx} className="chat-md-list chat-md-ol">
              {block.items.map((item, itemIdx) => (
                <li key={itemIdx}>{renderInline(item, `ol-${bIdx}-${itemIdx}`)}</li>
              ))}
            </ol>
          );
        }

        return (
          <p key={bIdx} className="chat-md-p">
            {renderInline(block.text, `p-${bIdx}`)}
          </p>
        );
      })}
    </div>
  );
}
