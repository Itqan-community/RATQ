import React from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { isHttpUrl } from '@/lib/resourceMapping';

// Headings, tables, code fences, bold or http links. Bare bullet or numbered lines are left out on purpose:
// plain prose uses them too, and rendering them would merge its line breaks.
const MARKDOWN = /(^|\n)(#{1,6} |\|.*\|)|```|\*\*[^*\n]+\*\*|\[[^\]\n]+\]\(https?:/;
export const looksLikeMarkdown = (text: string) => MARKDOWN.test(text);

// react-markdown escapes raw HTML (shown as text, never parsed), and images are not rendered.
export function Markdown({ text }: { text: string }) {
  return (
    <ReactMarkdown
      remarkPlugins={[remarkGfm]}
      urlTransform={(url) => (isHttpUrl(url) ? url : '')}
      disallowedElements={['img']}
      components={{
        h1: ({ node, ...p }) => <h4 className="text-sm font-bold mt-4 mb-2" {...p} />,
        h2: ({ node, ...p }) => <h4 className="text-sm font-bold mt-4 mb-2" {...p} />,
        h3: ({ node, ...p }) => <h5 className="text-xs font-bold mt-3 mb-1" {...p} />,
        h4: ({ node, ...p }) => <h5 className="text-xs font-bold mt-3 mb-1" {...p} />,
        p: ({ node, ...p }) => <p className="my-2" {...p} />,
        ul: ({ node, ...p }) => <ul className="list-disc ps-5 my-2" {...p} />,
        ol: ({ node, ...p }) => <ol className="list-decimal ps-5 my-2" {...p} />,
        a: ({ node, href, ...p }) =>
          href ? <a className="text-primary underline" href={href} target="_blank" rel="noopener noreferrer" {...p} /> : <span {...p} />,
        pre: ({ node, ...p }) => <pre dir="ltr" className="my-2 overflow-x-auto rounded-lg bg-subtle p-3 font-mono text-[11px] leading-relaxed" {...p} />,
        code: ({ node, className, ...p }) => <code className={`font-mono text-[11px] ${className ?? ''}`} {...p} />,
        table: ({ node, ...p }) => (
          <div className="my-2 overflow-x-auto">
            <table className="w-full border-collapse text-start" {...p} />
          </div>
        ),
        th: ({ node, ...p }) => <th className="border border-border-subtle px-2 py-1 text-start font-bold" {...p} />,
        td: ({ node, ...p }) => <td className="border border-border-subtle px-2 py-1 text-start" {...p} />,
      }}
    >
      {text}
    </ReactMarkdown>
  );
}
