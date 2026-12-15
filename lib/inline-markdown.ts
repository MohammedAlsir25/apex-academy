/**
 * Minimal, safe inline-markdown tokenizer for course/lesson copy.
 *
 * Course data is authored with three inline marks: `code`, **bold** and
 * *italic* (including nesting such as **Optimistic (`O`)**). Rendering that
 * copy as plain text leaked the raw backticks/asterisks to learners, so every
 * surface that shows course copy renders it through these tokens instead
 * (see components/InlineMarkdown.tsx). Anything that does not form a complete
 * pair is left as literal text, except stray unmatched ` or ** markers, which
 * are dropped rather than shown.
 */

export type InlineToken =
  | { type: 'text'; text: string }
  | { type: 'code'; text: string }
  | { type: 'bold'; children: InlineToken[] }
  | { type: 'italic'; children: InlineToken[] };

function pushText(tokens: InlineToken[], text: string) {
  if (!text) return;
  const last = tokens[tokens.length - 1];
  if (last?.type === 'text') last.text += text;
  else tokens.push({ type: 'text', text });
}

export function tokenizeInlineMarkdown(input: string): InlineToken[] {
  const tokens: InlineToken[] = [];
  let i = 0;

  while (i < input.length) {
    const ch = input[i];

    // `code span` — content is literal, never re-parsed.
    if (ch === '`') {
      const end = input.indexOf('`', i + 1);
      if (end > i + 1 && !input.slice(i + 1, end).includes('\n')) {
        tokens.push({ type: 'code', text: input.slice(i + 1, end) });
        i = end + 1;
        continue;
      }
      // Stray unmatched backtick: drop the artefact, keep the words.
      i += 1;
      continue;
    }

    // **bold** — children are parsed so `code` inside bold still renders.
    if (ch === '*' && input[i + 1] === '*') {
      const end = input.indexOf('**', i + 2);
      const inner = end > i + 2 ? input.slice(i + 2, end) : '';
      if (inner && !inner.includes('\n') && inner.trim() === inner) {
        tokens.push({ type: 'bold', children: tokenizeInlineMarkdown(inner) });
        i = end + 2;
        continue;
      }
      // Unmatched ** (e.g. an exponent written outside a code span in prose
      // that never closes): drop the artefact rather than show it raw.
      i += 2;
      continue;
    }

    // *italic* — require tight boundaries so multiplication ("2 * 3 * 4")
    // and spaced asterisks stay literal.
    if (ch === '*') {
      const next = input[i + 1] ?? '';
      if (next && !/\s/.test(next)) {
        const end = input.indexOf('*', i + 1);
        const inner = end > i + 1 ? input.slice(i + 1, end) : '';
        if (
          inner.length >= 2 &&
          !inner.includes('\n') &&
          !/\s$/.test(inner) &&
          /[A-Za-z"“]/.test(inner[0])
        ) {
          tokens.push({
            type: 'italic',
            children: tokenizeInlineMarkdown(inner),
          });
          i = end + 1;
          continue;
        }
      }
      pushText(tokens, ch);
      i += 1;
      continue;
    }

    // Plain run up to the next possible marker.
    let j = i;
    while (j < input.length && input[j] !== '`' && input[j] !== '*') j += 1;
    pushText(tokens, input.slice(i, j));
    i = j;
  }

  return tokens;
}

/** Plain-text version (metadata, aria labels, search): marks stripped. */
export function stripInlineMarkdown(input: string): string {
  const render = (tokens: InlineToken[]): string =>
    tokens
      .map((token) =>
        token.type === 'text' || token.type === 'code'
          ? token.text
          : render(token.children)
      )
      .join('');
  return render(tokenizeInlineMarkdown(input));
}
