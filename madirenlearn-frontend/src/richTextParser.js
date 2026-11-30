// Pure helpers that turn AI text (markdown-ish or plain uppercase notes) into
// simple blocks. No HTML is ever injected: RichText.jsx maps these blocks to
// React elements, so the output is safe to render.

const ACRONYMS = new Set([
  'FRS', 'ZIMSEC', 'AI', 'HIV', 'AIDS', 'GDP', 'BODMAS', 'DNA', 'RNA', 'ATP', 'VAT',
  'USA', 'UK', 'UN', 'AU', 'SADC', 'OAU', 'UDI', 'BSAC', 'ZANU', 'ZAPU', 'II', 'III', 'IV',
  'CPU', 'ICT', 'PH', 'LCM', 'HCF', 'SI', 'NGO', 'ESAP',
]);
const SMALL_WORDS = new Set(['and', 'of', 'the', 'in', 'to', 'for', 'a', 'an', 'on', 'or', 'vs', 'with', 'by']);

export function cleanMath(input) {
  return String(input ?? '')
    .replace(/\$\$([\s\S]*?)\$\$/g, '$1')
    .replace(/\$([^$\n]+)\$/g, (whole, inner) =>
      /^[A-Za-z\\]/.test(inner) || /[\\^_{}=]/.test(inner) ? inner : whole
    )
    .replace(/\\\(|\\\)|\\\[|\\\]/g, '')
    .replace(/\\text\{([^{}]*)\}/g, '$1')
    .replace(/\\frac\{([^{}]+)\}\{([^{}]+)\}/g, '($1)/($2)')
    .replace(/\\sqrt\{([^{}]+)\}/g, '√($1)')
    .replace(/\\times/g, '×')
    .replace(/\\div/g, '÷')
    .replace(/\\cdot/g, '·')
    .replace(/\\pm/g, '±')
    .replace(/\\leq?/g, '≤')
    .replace(/\\geq?/g, '≥')
    .replace(/\\neq/g, '≠')
    .replace(/\\approx/g, '≈')
    .replace(/\\pi/g, 'π')
    .replace(/\\theta/g, 'θ')
    .replace(/\\(left|right)/g, '')
    .replace(/\^2(?!\d)/g, '²')
    .replace(/\^3(?!\d)/g, '³')
    .replace(/â€”|â€“/g, ' - ');
}

export function toTitleCase(value) {
  return String(value)
    .toLowerCase()
    .split(/(\s+)/)
    .map((part, index) => {
      if (!part.trim()) return part;
      const bare = part.replace(/[^A-Za-z0-9]/g, '');
      if (ACRONYMS.has(bare.toUpperCase()) || /\d/.test(part)) return part.toUpperCase();
      if (index > 0 && SMALL_WORDS.has(bare)) return part;
      return part.replace(/(^|[-/(])([a-z])/g, (m, lead, ch) => lead + ch.toUpperCase());
    })
    .join('');
}

function isCapsHeading(line) {
  const letters = line.replace(/[^A-Za-z]/g, '');
  return (
    letters.length >= 3 &&
    letters === letters.toUpperCase() &&
    line.length <= 90 &&
    !/[.!?]$/.test(line)
  );
}

const INLINE = /(\*\*[^*\n]+?\*\*|`[^`\n]+`|(?<![*\w])\*[^*\s][^*\n]*?\*(?![*\w]))/g;

export function parseInline(text) {
  const out = [];
  let last = 0;
  const source = String(text ?? '');
  const pushText = (value) => {
    const clean = value.replace(/\*\*/g, '');
    if (clean) out.push({ type: 'text', value: clean });
  };
  for (const match of source.matchAll(INLINE)) {
    pushText(source.slice(last, match.index));
    const token = match[0];
    if (token.startsWith('**')) out.push({ type: 'bold', value: token.slice(2, -2) });
    else if (token.startsWith('`')) out.push({ type: 'code', value: token.slice(1, -1) });
    else out.push({ type: 'italic', value: token.slice(1, -1) });
    last = match.index + token.length;
  }
  pushText(source.slice(last));
  return out;
}

export function parseBlocks(raw, { capsHeadings = false } = {}) {
  const lines = cleanMath(String(raw ?? '').replace(/\r\n?/g, '\n')).split('\n');
  const blocks = [];
  let list = null;
  let firstCaps = true;

  const flush = () => {
    if (list) {
      blocks.push(list);
      list = null;
    }
  };

  for (const original of lines) {
    const trimmed = original.trim();
    if (!trimmed) {
      flush();
      continue;
    }
    if (/^([-*_])\1{2,}$/.test(trimmed)) {
      flush();
      continue;
    }

    let m = trimmed.match(/^(#{1,6})\s+(.+?)\s*#*$/);
    if (m) {
      flush();
      blocks.push({ type: 'heading', level: m[1].length <= 2 ? 3 : 4, text: m[2].replace(/\*\*/g, '') });
      continue;
    }

    m = trimmed.match(/^[-*•]\s+(.+)$/);
    if (m) {
      if (!list || list.type !== 'ul') {
        flush();
        list = { type: 'ul', items: [] };
      }
      list.items.push(m[1]);
      continue;
    }

    m = trimmed.match(/^(\d+)[.)]\s+(.+)$/);
    if (m) {
      if (!list || list.type !== 'ol') {
        flush();
        list = { type: 'ol', items: [], start: Number(m[1]) };
      }
      list.items.push(m[2]);
      continue;
    }

    m = trimmed.match(/^\*\*([^*]+?)\*\*:?$/);
    if (m) {
      flush();
      blocks.push({ type: 'heading', level: 4, text: m[1].replace(/:$/, '') });
      continue;
    }

    if (capsHeadings && isCapsHeading(trimmed)) {
      flush();
      blocks.push({
        type: 'heading',
        level: firstCaps ? 3 : 4,
        text: toTitleCase(trimmed.replace(/:$/, '')),
      });
      firstCaps = false;
      continue;
    }

    flush();
    blocks.push({ type: 'p', text: trimmed });
  }
  flush();
  return blocks;
}