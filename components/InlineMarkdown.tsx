import React from 'react';
import {
  tokenizeInlineMarkdown,
  type InlineToken,
} from '@/lib/inline-markdown';

/**
 * Renders course/lesson copy with its inline marks (`code`, **bold**,
 * *italic*) as real elements instead of leaking raw markdown artefacts.
 * Server-safe: no client hooks, usable from RSC pages and client components.
 */

function renderTokens(
  tokens: InlineToken[],
  variant: 'light' | 'dark',
  keyPrefix: string
): React.ReactNode[] {
  return tokens.map((token, idx) => {
    const key = `${keyPrefix}-${idx}`;
    switch (token.type) {
      case 'code':
        return (
          <code
            key={key}
            className={
              variant === 'dark'
                ? 'mx-0.5 inline-block max-w-full break-words rounded-md bg-white border border-[#0056D2]/30 px-1.5 py-0.5 font-mono text-[0.92em] font-semibold text-[#0F172A]'
                : 'mx-0.5 inline-block max-w-full break-words rounded-md bg-[#FEF3C7] border border-[#F2A900]/55 px-1.5 py-0.5 font-mono text-[0.92em] font-semibold text-[#0F172A]'
            }
          >
            {token.text}
          </code>
        );
      case 'bold':
        return (
          <strong key={key} className="font-bold text-[#0F172A]">
            {renderTokens(token.children, variant, key)}
          </strong>
        );
      case 'italic':
        return <em key={key}>{renderTokens(token.children, variant, key)}</em>;
      default:
        return <React.Fragment key={key}>{token.text}</React.Fragment>;
    }
  });
}

export function InlineMarkdown({
  text,
  variant = 'light',
}: {
  text: string;
  variant?: 'light' | 'dark';
}) {
  return <>{renderTokens(tokenizeInlineMarkdown(text), variant, 'im')}</>;
}

/** Drop-in replacement for the old LessonChallengeCards helper. */
export function renderInlineFormattedText(
  text: string,
  variant: 'light' | 'dark' = 'dark'
): React.ReactNode {
  return <InlineMarkdown text={text} variant={variant} />;
}
