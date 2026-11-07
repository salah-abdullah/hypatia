import { describe, it, expect } from 'vitest';
import { renderMarkdown } from '@/services/markdown';

describe('renderMarkdown', () => {
  it('returns an empty string for empty input', () => {
    expect(renderMarkdown('')).toBe('');
  });

  it('escapes raw HTML so model output cannot inject markup', () => {
    const html = renderMarkdown('<img src=x onerror="alert(1)"><script>alert(2)</script>');
    expect(html).not.toContain('<img');
    expect(html).not.toContain('<script');
    expect(html).toContain('&lt;script&gt;');
  });

  it('renders bold, italics, inline code, code blocks and newlines', () => {
    expect(renderMarkdown('**b** and *i*')).toBe('<strong>b</strong> and <em>i</em>');
    expect(renderMarkdown('use `x`')).toBe('use <code>x</code>');
    expect(renderMarkdown('```a```')).toBe('<pre><code>a</code></pre>');
    expect(renderMarkdown('a\nb')).toBe('a<br/>b');
  });

  it('wraps a closed <think> block in a collapsed details element', () => {
    const html = renderMarkdown('<think>hmm</think>answer');
    expect(html).toContain('<details class="ai-thought-process">');
    expect(html).toContain('Thought Process');
    expect(html).toContain('answer');
  });

  it('shows a streaming, unclosed <think> block as open', () => {
    const html = renderMarkdown('<think>still thinking');
    expect(html).toContain('<details class="ai-thought-process" open>');
    expect(html).toContain('Thinking');
  });
});
