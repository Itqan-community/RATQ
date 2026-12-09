import React from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { isHttpUrl } from '@/lib/resourceMapping';

// Headings, lists, tables, code fences, bold or links at line level. Plain sentences never match, so they keep the pre-line path.
const MARKDOWN = /(^|\n)(#{1,6} |\s*[-*] |\s*\d+\. |\|.*\|)|```|\*\*[^*\n]+\*\*|\[[^\]\n]+\]\(https?:/;
export const looksLikeMarkdown = (text: string) => MARKDOWN.test(text);

// react-markdown drops raw HTML by default, so CMS text cannot inject markup.
export function Markdown({ text }: { text: string }) {
  return (
    <ReactMarkdown
      remarkPlugins={[remarkGfm]}
      urlTransform={(url) => (isHttpUrl(url) ? url : '')}
      components={{
        h1: (p) => <h4 className="text-sm font-bold mt-4 mb-2" {...p} />,
        h2: (p) => <h4 className="text-sm font-bold mt-4 mb-2" {...p} />,
        h3: (p) => <h5 className="text-xs font-bold mt-3 mb-1" {...p} />,
        h4: (p) => <h5 className="text-xs font-bold mt-3 mb-1" {...p} />,
        p: (p) => <p className="my-2" {...p} />,
        ul: (p) => <ul className="list-disc ps-5 my-2" {...p} />,
        ol: (p) => <ol className="list-decimal ps-5 my-2" {...p} />,
        a: (p) => <a className="text-primary underline" target="_blank" rel="noopener noreferrer" {...p} />,
        pre: (p) => <pre dir="ltr" className="my-2 overflow-x-auto rounded-lg bg-subtle p-3 font-mono text-[11px] leading-relaxed" {...p} />,
        code: (p) => <code className="font-mono text-[11px]" {...p} />,
        table: (p) => (
          <div className="my-2 overflow-x-auto">
            <table className="w-full border-collapse text-start" {...p} />
          </div>
        ),
        th: (p) => <th className="border border-border-subtle px-2 py-1 text-start font-bold" {...p} />,
        td: (p) => <td className="border border-border-subtle px-2 py-1 text-start" {...p} />,
      }}
    >
      {text}
    </ReactMarkdown>
  );
}
