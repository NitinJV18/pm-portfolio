import React from 'react';

const INLINE_TOKEN_RE =
  /(\*\*[^*]+?\*\*|__[^_]+?__|`[^`]+?`|\[[^\]]+?\]\((?:(?:https?:\/\/|mailto:)[^)\s]+?|#(?:projects\/[^)\s]+?|overview|experience|projects|certifications|ai-assistant))\)|\*[^\s*](?:[^*\n]*[^\s*])?\*)/g;

function renderInline(text, keyPrefix, depth = 0) {
  if (!text) return null;
  if (depth > 3) return text;

  const parts = text.split(INLINE_TOKEN_RE);

  return parts.map((part, idx) => {
    if (!part) return null;
    const key = `${keyPrefix}-${idx}`;

    if (
      (part.startsWith('**') && part.endsWith('**') && part.length > 4) ||
      (part.startsWith('__') && part.endsWith('__') && part.length > 4)
    ) {
      return (
        <strong key={key} className="chat-md-strong">
          {renderInline(part.slice(2, -2), `${key}-b`, depth + 1)}
        </strong>
      );
    }

    if (part.startsWith('`') && part.endsWith('`') && part.length > 2) {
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
      const isInternal = href.startsWith('#');
      return (
        <a
          key={key}
          href={href}
          target={isInternal ? undefined : '_blank'}
          rel={isInternal ? undefined : 'noreferrer'}
          className={`chat-md-link ${isInternal ? 'chat-md-internal-link' : ''}`}
        >
          {renderInline(label, `${key}-l`, depth + 1)}
        </a>
      );
    }

    if (part.startsWith('*') && part.endsWith('*') && part.length > 2) {
      return <em key={key}>{renderInline(part.slice(1, -1), `${key}-i`, depth + 1)}</em>;
    }

    return <React.Fragment key={key}>{part}</React.Fragment>;
  });
}

function parseTableRow(line) {
  return line
    .replace(/^\|/, '')
    .replace(/\|$/, '')
    .split('|')
    .map((cell) => cell.trim());
}

function isTableSeparator(line) {
  return /^\|?(\s*:?-{3,}:?\s*\|)+\s*:?-{3,}:?\s*\|?$/.test(line);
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

    // Markdown pipe table (header row + separator row + body rows)
    if (
      trimmed.includes('|') &&
      i + 1 < lines.length &&
      isTableSeparator(lines[i + 1].trim())
    ) {
      const headers = parseTableRow(trimmed);
      i += 2;
      const rows = [];
      while (i < lines.length) {
        const rowLine = lines[i].trim();
        if (!rowLine || !rowLine.includes('|')) break;
        rows.push(parseTableRow(rowLine));
        i += 1;
      }
      blocks.push({ type: 'table', headers, rows });
      continue;
    }

    // Blockquote (> ...)
    if (/^>\s?/.test(trimmed)) {
      const quoteLines = [];
      while (i < lines.length) {
        const qLine = lines[i].trim();
        const match = qLine.match(/^>\s?(.*)$/);
        if (match) {
          quoteLines.push(match[1]);
          i += 1;
        } else {
          break;
        }
      }
      blocks.push({ type: 'quote', text: quoteLines.join(' ') });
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
        /^\d+\.\s+/.test(line) ||
        /^>\s?/.test(line) ||
        (line.includes('|') && i + 1 < lines.length && isTableSeparator(lines[i + 1].trim()))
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

        if (block.type === 'table') {
          return (
            <div key={bIdx} className="chat-md-table-wrap">
              <table className="chat-md-table">
                <thead>
                  <tr>
                    {block.headers.map((h, hIdx) => (
                      <th key={hIdx}>{renderInline(h, `th-${bIdx}-${hIdx}`)}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {block.rows.map((row, rIdx) => (
                    <tr key={rIdx}>
                      {row.map((cell, cIdx) => (
                        <td key={cIdx}>{renderInline(cell, `td-${bIdx}-${rIdx}-${cIdx}`)}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          );
        }

        if (block.type === 'quote') {
          return (
            <blockquote key={bIdx} className="chat-md-quote">
              {renderInline(block.text, `q-${bIdx}`)}
            </blockquote>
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
