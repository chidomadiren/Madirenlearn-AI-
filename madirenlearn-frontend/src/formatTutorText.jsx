import React from 'react';

function renderInlineBold(text) {
  const cleaned = String(text)
    .replace(/\*\*(.*?)\*\*/g, '[[BOLD]]$1[[/BOLD]]')
    .replace(/\*/g, '');
  const parts = cleaned.split(/(\[\[BOLD\]\].*?\[\[\/BOLD\]\])/g);

  return parts.map((part, idx) => {
    if (part.startsWith('[[BOLD]]') && part.endsWith('[[/BOLD]]')) {
      return (
        <strong key={idx} style={{ color: '#064e3b', fontWeight: 700 }}>
          {part.slice(8, -9)}
        </strong>
      );
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

export function formatTutorText(rawText) {
  if (!rawText) return null;

  // 1. Force line breaks before headings, inline bullets (• or -), and trailing questions after a list
  const normalized = String(rawText)
    .replace(/\r\n/g, '\n')
    .replace(/([.!?])\s+(#{1,4}\s+)/g, '$1\n\n$2')
    .replace(/([:：.!?])\s*([•*-])\s+/g, '$1\n$2 ')
    .replace(/([.!?])\s+(Which|What|Why|How|When|Where|Can|Could|Would|Do|Does)\b/g, '$1\n\n$2 ')
    .trim();

  const lines = normalized
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean);

  const blocks = [];
  let currentList = [];

  const flushList = (keyPrefix) => {
    if (currentList.length > 0) {
      blocks.push(
        <ul
          key={`${keyPrefix}-ul-${blocks.length}`}
          style={{
            margin: '0.5rem 0 0.85rem 1.35rem',
            padding: 0,
            listStyleType: 'disc',
            display: 'flex',
            flexDirection: 'column',
            gap: '0.5rem',
          }}
        >
          {currentList.map((itemText, i) => (
            <li key={i} style={{ lineHeight: 1.6, paddingLeft: '0.15rem' }}>
              {renderInlineBold(itemText)}
            </li>
          ))}
        </ul>
      );
      currentList = [];
    }
  };

  lines.forEach((line, idx) => {
    const headingMatch = line.match(/^#{1,4}\s+(.*)$/);
    const bulletMatch = line.match(/^[•*-]\s+(.*)$/);

    if (headingMatch) {
      flushList(`h-${idx}`);
      const cleanHeading = headingMatch[1].replace(/\*\*/g, '').replace(/\*+/g, '').trim();
      blocks.push(
        <h4
          key={`h-${idx}`}
          style={{
            margin: '0.85rem 0 0.35rem',
            fontSize: '1rem',
            fontWeight: 800,
            color: '#064e3b',
            borderBottom: '1px solid #d7e6e0',
            paddingBottom: '0.2rem',
          }}
        >
          {cleanHeading}
        </h4>
      );
    } else if (bulletMatch) {
      currentList.push(bulletMatch[1]);
    } else {
      flushList(`p-${idx}`);
      blocks.push(
        <p
          key={`p-${idx}`}
          style={{
            margin: '0.35rem 0 0.65rem',
            lineHeight: 1.6,
          }}
        >
          {renderInlineBold(line)}
        </p>
      );
    }
  });

  flushList('end');

  return <div className="formatted-tutor-response">{blocks}</div>;
}