import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { Markdown, looksLikeMarkdown } from '@/components/ui/Markdown';

describe('looksLikeMarkdown', () => {
  it('flags headings, tables, fences, bold and links', () => {
    for (const s of ['## Title', '| a | b |\n| --- | --- |', '```js\nx\n```', 'use **this** one', '[docs](https://x.org)']) {
      expect(looksLikeMarkdown(s)).toBe(true);
    }
  });
  it('leaves plain prose and bare lists alone', () => {
    for (const s of ['A high-quality recitation by Saber.', 'Line one\nLine two', 'Wrap 2 * 3 = 6 here', 'Features:\n1. Audio\n2. Text', 'Includes\n- a\n- b']) {
      expect(looksLikeMarkdown(s)).toBe(false);
    }
  });
});

describe('Markdown', () => {
  it('renders structure instead of raw syntax, without leaking the node prop', () => {
    const html = renderToStaticMarkup(<Markdown text={'## Fonts\n\n| A | B |\n| --- | --- |\n| 1 | 2 |\n\n```js\nconst x = 1;\n```'} />);
    expect(html).toContain('<h4');
    expect(html).toContain('<table');
    expect(html).toContain('<pre');
    expect(html).not.toContain('##');
    expect(html).not.toContain('```');
    expect(html).not.toContain('[object Object]');
    expect(html).toContain('font-mono');
  });
  it('shows raw html as text, never as markup', () => {
    const html = renderToStaticMarkup(<Markdown text={'<script>alert(1)</script>'} />);
    expect(html).not.toContain('<script');
  });
  it('keeps only http links and renders others as plain text', () => {
    const html = renderToStaticMarkup(<Markdown text={'[a](javascript:x) [b](/docs) [c](data:text/html,x) [ok](https://a.org)'} />);
    expect(html).not.toContain('javascript:');
    expect(html).not.toContain('href="/docs"');
    expect(html).not.toContain('data:');
    expect(html.match(/<a /g)).toHaveLength(1);
    expect(html).toContain('href="https://a.org"');
  });
  it('does not render images', () => {
    expect(renderToStaticMarkup(<Markdown text={'![x](https://t.example/p.png)'} />)).not.toContain('<img');
  });
});
