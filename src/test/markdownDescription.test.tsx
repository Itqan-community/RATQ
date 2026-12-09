import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { Markdown, looksLikeMarkdown } from '@/components/ui/Markdown';

describe('looksLikeMarkdown', () => {
  it('flags headings, tables, fences, bold and links', () => {
    for (const s of ['## Title', '| a | b |\n| --- | --- |', '```js\nx\n```', 'use **this** one', '[docs](https://x.org)', '- item']) {
      expect(looksLikeMarkdown(s)).toBe(true);
    }
  });
  it('leaves plain sentences alone', () => {
    for (const s of ['A high-quality recitation by Saber.', 'Line one\nLine two', 'Wrap 2 * 3 = 6 here']) {
      expect(looksLikeMarkdown(s)).toBe(false);
    }
  });
});

describe('Markdown', () => {
  it('renders structure instead of raw syntax', () => {
    const html = renderToStaticMarkup(<Markdown text={'## Fonts\n\n| A | B |\n| --- | --- |\n| 1 | 2 |\n\n```js\nconst x = 1;\n```'} />);
    expect(html).toContain('<h4');
    expect(html).toContain('<table');
    expect(html).toContain('<pre');
    expect(html).not.toContain('##');
    expect(html).not.toContain('```');
  });
  it('drops raw html and non-http links', () => {
    const html = renderToStaticMarkup(<Markdown text={'<script>alert(1)</script>\n\n[x](javascript:alert(1)) [ok](https://a.org)'} />);
    expect(html).not.toContain('<script');
    expect(html).not.toContain('javascript:');
    expect(html).toContain('href="https://a.org"');
  });
});
