// @ts-check
/**
 * Bjørnisk Markdown — notebook renderer that styles rendered markdown cells
 * with a Bjørn-like theme.
 *
 * Mechanism (verified against VS Code 1.125's built-in renderers):
 *
 *   The built-in notebook markdown renderer
 *   (`markdown-language-features/notebook-out/index.js`) renders each cell into
 *   a shadow root, then clones every `<style class="markdown-style">` and
 *   `<link class="markdown-style">` found in `document.head` into that shadow
 *   root. KaTeX and Mermaid both rely on this seam. By declaring an
 *   `entrypoint.extends: "vscode.markdown-it-renderer"` renderer and appending a
 *   `markdown-style` element here, our CSS lands inside every cell's shadow DOM —
 *   the only supported way to reach that otherwise-encapsulated markup.
 *
 * Beyond styling, this module adds GitHub-style alert (callout) parsing via the
 * `extendMarkdownIt` hook so `[!NOTE]`/`[!TIP]`/etc. blockquotes render as
 * titled callouts. We still resolve the base renderer first (matching KaTeX) to
 * guarantee its stylesheet is present before ours.
 */

import { bjornCss } from './styles.js';
import { alertsPlugin } from './alerts.js';

/**
 * Notebook renderer entrypoint.
 *
 * @param {{ getRenderer(id: string): Promise<unknown> }} ctx
 * @returns {Promise<{ extendMarkdownIt(md: unknown): void }>}
 */
export async function activate(ctx) {
  // Ensure the base markdown-it renderer is loaded; its own `markdown-style`
  // element must exist so the cell shadow roots are set up to clone ours too.
  const base = await ctx.getRenderer('vscode.markdown-it-renderer');
  if (!base) {
    throw new Error("Bjørnisk Markdown could not load 'vscode.markdown-it-renderer'");
  }

  injectStyleOnce();

  return {
    // Add GitHub-style alert (callout) parsing.
    extendMarkdownIt(md) {
      return alertsPlugin(md);
    },
  };
}

/** Element id guard so repeated renderer loads don't stack duplicate styles. */
const STYLE_ID = 'bjornisk-markdown-style';

function injectStyleOnce() {
  if (document.getElementById(STYLE_ID)) {
    return;
  }
  const style = document.createElement('style');
  style.id = STYLE_ID;
  // The base renderer clones elements carrying this class into each cell's
  // shadow root. Without the class, the style stays outside the shadow boundary
  // and has no effect on rendered cells.
  style.classList.add('markdown-style');
  style.textContent = bjornCss;
  document.head.appendChild(style);
}
