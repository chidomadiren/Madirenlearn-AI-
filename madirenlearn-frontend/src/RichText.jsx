import { Fragment } from 'react';
import { parseBlocks, parseInline } from './richTextParser';

function Inline({ text }) {
  return parseInline(text).map((token, index) => {
    if (token.type === 'bold') return <strong key={index}>{token.value}</strong>;
    if (token.type === 'italic') return <em key={index}>{token.value}</em>;
    if (token.type === 'code') return <code key={index}>{token.value}</code>;
    return <Fragment key={index}>{token.value}</Fragment>;
  });
}

export function RichText({ text, capsHeadings = false, className = '' }) {
  const blocks = parseBlocks(text, { capsHeadings });
  return (
    <div className={`mu-rich ${className}`.trim()}>
      {blocks.map((block, index) => {
        if (block.type === 'heading') {
          const Tag = block.level === 3 ? 'h3' : 'h4';
          return (
            <Tag key={index}>
              <Inline text={block.text} />
            </Tag>
          );
        }
        if (block.type === 'ul') {
          return (
            <ul key={index}>
              {block.items.map((item, i) => (
                <li key={i}>
                  <Inline text={item} />
                </li>
              ))}
            </ul>
          );
        }
        if (block.type === 'ol') {
          return (
            <ol key={index} start={block.start}>
              {block.items.map((item, i) => (
                <li key={i}>
                  <Inline text={item} />
                </li>
              ))}
            </ol>
          );
        }
        return (
          <p key={index}>
            <Inline text={block.text} />
          </p>
        );
      })}
    </div>
  );
}

export default RichText;