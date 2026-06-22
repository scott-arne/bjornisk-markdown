// @ts-check
/**
 * GitHub-style alert (callout) support for markdown-it.
 *
 * VS Code's notebook markdown renderer has no alert support: a blockquote
 * beginning with `[!NOTE]`, `[!TIP]`, `[!IMPORTANT]`, `[!WARNING]`, or
 * `[!CAUTION]` renders as an ordinary blockquote. This plugin rewrites such
 * blockquotes into a titled callout:
 *
 *   <blockquote class="bj-callout bj-callout-tip">
 *     <p class="bj-callout-title"><svg…/>Tip</p>
 *     …remaining blockquote content…
 *   </blockquote>
 *
 * The marker paragraph (`[!TIP]`) is removed; if it carried trailing text on
 * the same line, that text is preserved as the first paragraph.
 *
 * Output is plain tokens (a class on the existing blockquote plus an injected
 * title paragraph with an inline SVG). The notebook renderer runs DOMPurify
 * with the default HTML + SVG profiles and `class` in ALLOWED_ATTR, so this
 * markup survives sanitization (the same path KaTeX's SVG output relies on).
 */

/**
 * Recognized alert kinds and their visible labels.
 *
 * @type {Record<string, string>}
 */
const KINDS = {
  NOTE: 'Note',
  TIP: 'Tip',
  IMPORTANT: 'Important',
  WARNING: 'Warning',
  CAUTION: 'Caution',
};

/**
 * Inline SVG icons (recreations in the GitHub/Octicon visual style; the
 * originals live in the reference app's code, not its exported stylesheet).
 * `currentColor` lets each icon inherit its callout's title color.
 *
 * @type {Record<string, string>}
 */
const ICONS = {
  // info circle
  NOTE: '<svg viewBox="0 0 16 16" width="16" height="16" fill="currentColor" aria-hidden="true"><path d="M0 8a8 8 0 1 1 16 0A8 8 0 0 1 0 8Zm8-6.5a6.5 6.5 0 1 0 0 13 6.5 6.5 0 0 0 0-13ZM6.5 7.75A.75.75 0 0 1 7.25 7h1a.75.75 0 0 1 .75.75v2.75h.25a.75.75 0 0 1 0 1.5h-2a.75.75 0 0 1 0-1.5h.25v-2h-.25a.75.75 0 0 1-.75-.75ZM8 6a1 1 0 1 1 0-2 1 1 0 0 1 0 2Z"/></svg>',
  // lightbulb
  TIP: '<svg viewBox="0 0 16 16" width="16" height="16" fill="currentColor" aria-hidden="true"><path d="M8 1.5c-2.363 0-4 1.69-4 3.75 0 .984.424 1.625.984 2.304l.214.253c.223.264.47.556.673.86.284.426.546.91.682 1.498H5.426a.75.75 0 1 0 0 1.5h5.148a.75.75 0 0 0 0-1.5H9.447c.136-.589.398-1.073.682-1.498.203-.304.45-.596.673-.86l.214-.253c.56-.679.984-1.32.984-2.304 0-2.06-1.637-3.75-4-3.75ZM6 15.25a.75.75 0 0 1 .75-.75h2.5a.75.75 0 0 1 0 1.5h-2.5a.75.75 0 0 1-.75-.75Z"/></svg>',
  // report / message
  IMPORTANT: '<svg viewBox="0 0 16 16" width="16" height="16" fill="currentColor" aria-hidden="true"><path d="M0 1.75C0 .784.784 0 1.75 0h12.5C15.216 0 16 .784 16 1.75v9.5A1.75 1.75 0 0 1 14.25 13H8.06l-2.573 2.573A1.458 1.458 0 0 1 3 14.543V13H1.75A1.75 1.75 0 0 1 0 11.25Zm7 2.25v3a.75.75 0 0 0 1.5 0v-3A.75.75 0 0 0 7 4Zm1 6a1 1 0 1 0 0-2 1 1 0 0 0 0 2Z"/></svg>',
  // alert triangle
  WARNING: '<svg viewBox="0 0 16 16" width="16" height="16" fill="currentColor" aria-hidden="true"><path d="M6.457 1.047c.659-1.234 2.427-1.234 3.086 0l6.082 11.378A1.75 1.75 0 0 1 14.082 15H1.918a1.75 1.75 0 0 1-1.543-2.575Zm1.763.707a.25.25 0 0 0-.44 0L1.698 13.132a.25.25 0 0 0 .22.368h12.164a.25.25 0 0 0 .22-.368Zm.53 3.996v2.5a.75.75 0 0 1-1.5 0v-2.5a.75.75 0 0 1 1.5 0ZM9 11a1 1 0 1 1-2 0 1 1 0 0 1 2 0Z"/></svg>',
  // stop octagon
  CAUTION: '<svg viewBox="0 0 16 16" width="16" height="16" fill="currentColor" aria-hidden="true"><path d="M4.47.22A.749.749 0 0 1 5 0h6c.199 0 .39.079.53.22l4.25 4.25c.141.14.22.331.22.53v6a.749.749 0 0 1-.22.53l-4.25 4.25A.749.749 0 0 1 11 16H5a.749.749 0 0 1-.53-.22L.22 11.53A.749.749 0 0 1 0 11V5c0-.199.079-.39.22-.53Zm.84 1.28L1.5 5.31v5.38l3.81 3.81h5.38l3.81-3.81V5.31L10.69 1.5ZM8 4a.75.75 0 0 1 .75.75v3a.75.75 0 0 1-1.5 0v-3A.75.75 0 0 1 8 4Zm0 8a1 1 0 1 1 0-2 1 1 0 0 1 0 2Z"/></svg>',
};

const MARKER_RE = /^\[!(NOTE|TIP|IMPORTANT|WARNING|CAUTION)\]\s*/i;

/**
 * Register the alert transform on a markdown-it instance.
 *
 * @param {any} md markdown-it instance supplied by `extendMarkdownIt`.
 * @returns {any} the same instance, for chaining.
 */
export function alertsPlugin(md) {
  md.core.ruler.after('block', 'bj_alerts', (/** @type {any} */ state) => {
    const tokens = state.tokens;
    for (let i = 0; i < tokens.length; i++) {
      if (tokens[i].type !== 'blockquote_open') {
        continue;
      }
      const open = tokens[i];

      // Find this blockquote's matching close (markdown-it sets `level`).
      let close = -1;
      for (let j = i + 1; j < tokens.length; j++) {
        if (tokens[j].type === 'blockquote_close' && tokens[j].level === open.level) {
          close = j;
          break;
        }
      }
      if (close === -1) {
        continue;
      }

      // The first paragraph must start with a `[!KIND]` marker. Layout is
      // paragraph_open, inline, paragraph_close.
      const pOpen = i + 1;
      if (tokens[pOpen]?.type !== 'paragraph_open' || tokens[pOpen + 1]?.type !== 'inline') {
        continue;
      }
      const inline = tokens[pOpen + 1];
      const m = MARKER_RE.exec(inline.content);
      if (!m) {
        continue;
      }

      const kind = m[1].toUpperCase();
      const label = KINDS[kind];

      // Tag the blockquote so the stylesheet can theme it.
      open.attrJoin('class', `bj-callout bj-callout-${kind.toLowerCase()}`);

      // Strip the marker from the inline content. markdown-it also keeps the
      // marker in the first child token of `inline.children`; trim both so the
      // rendered text doesn't show `[!TIP]`.
      const rest = inline.content.replace(MARKER_RE, '');
      inline.content = rest;
      if (inline.children && inline.children.length) {
        inline.children[0].content = inline.children[0].content.replace(MARKER_RE, '');
      }

      // Build the title paragraph: <p class="bj-callout-title">icon + label</p>.
      const titleOpen = new state.Token('paragraph_open', 'p', 1);
      titleOpen.attrSet('class', 'bj-callout-title');
      titleOpen.block = true;

      const titleInline = new state.Token('inline', '', 0);
      const iconTok = new state.Token('html_inline', '', 0);
      iconTok.content = ICONS[kind];
      const textTok = new state.Token('text', '', 0);
      textTok.content = label;
      titleInline.children = [iconTok, textTok];
      // Leave content empty: the later `inline` core rule re-parses an inline
      // token's `content` and appends the result to `children`. With the label
      // already present as a child, a non-empty content would duplicate it
      // (e.g. "TipTip" after text_collapse merges the adjacent text tokens).
      titleInline.content = '';

      const titleClose = new state.Token('paragraph_close', 'p', -1);
      titleClose.block = true;

      // If the marker line had no trailing text, drop the now-empty first
      // paragraph; otherwise keep it as body text.
      const emptyFirst = rest.trim().length === 0;
      const removeFrom = pOpen;
      const removeCount = emptyFirst ? 3 : 0; // paragraph_open, inline, paragraph_close

      tokens.splice(removeFrom, removeCount, titleOpen, titleInline, titleClose);
    }
    return true;
  });

  return md;
}
