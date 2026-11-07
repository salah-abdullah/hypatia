// Minimal, XSS-safe markdown renderer for AI replies shown with v-html.
// All input is HTML-escaped first; only the tags generated below can appear in the output.

const escapeHtml = (text: string) =>
  text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');

// Reasoning models wrap their thoughts in <think>...</think> (escaped by now as &lt;think&gt;).
const renderThinkBlocks = (html: string) =>
  html
    // Closed block: the model has finished thinking.
    .replace(/&lt;think&gt;([\s\S]*?)&lt;\/think&gt;/gi, (_match, content) =>
      `<details class="ai-thought-process"><summary class="thought-header"><span class="thought-title">Thought Process</span></summary><div class="thought-content">${content}</div></details>`)
    // Unclosed block: the model is still streaming its thoughts.
    .replace(/&lt;think&gt;([\s\S]*)$/i, (_match, content) =>
      `<details class="ai-thought-process" open><summary class="thought-header active-thinking"><span class="thought-title">Thinking</span><span class="pulsing-dot"></span></summary><div class="thought-content">${content}</div></details>`);

export const renderMarkdown = (text: string) => {
  if (!text) return '';

  return renderThinkBlocks(escapeHtml(text))
    .replace(/```([\s\S]*?)```/g, '<pre><code>$1</code></pre>')
    .replace(/`([^`]+)`/g, '<code>$1</code>')
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    .replace(/\*([^*]+)\*/g, '<em>$1</em>')
    .replace(/\n/g, '<br/>');
};
