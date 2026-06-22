// @ts-check
/**
 * `==highlight==` support for markdown-it.
 *
 * Default markdown-it does not parse `==`; VS Code's notebook markdown-it is
 * configured with the inline rules autolink/backticks/emphasis/entity/escape/
 * html_inline/image/link/newline/text only. This adds an inline rule that turns
 * a `==…==` run into `<mark>…</mark>`.
 *
 * `<mark>` is in the notebook renderer's DOMPurify allow-list, so the element
 * survives sanitization. The reference theme's *colored* highlights are driven
 * by a class on the mark applied through its editor UI, not by a distinct
 * markdown syntax, so only the plain (default-color) `==…==` form is portable
 * Markdown and is what we implement here.
 *
 * The tokenizer mirrors markdown-it's own paired-delimiter rules (e.g. emphasis)
 * so that escaping, nesting, and run-length edge cases behave predictably:
 *   - a marker is exactly two `=`; `=`, `===`, etc. do not open/close a mark,
 *   - delimiters participate in `balance_pairs`, so `==a== ==b==` pairs correctly.
 */

const MARKER = 0x3d; // '='

/**
 * Tokenize `==` runs into openable/closeable delimiters.
 *
 * @param {any} state markdown-it inline state.
 * @param {boolean} silent when true, scanning only (no tokens emitted).
 * @returns {boolean} whether a marker was consumed.
 */
function tokenize(state, silent) {
  const start = state.pos;
  const marker = state.src.charCodeAt(start);

  if (silent || marker !== MARKER) {
    return false;
  }

  const scanned = state.scanDelims(state.pos, true);
  let len = scanned.length;

  // Need at least a pair of `=`.
  if (len < 2) {
    return false;
  }

  // Emit one delimiter token per `==` pair; a stray trailing `=` stays text.
  if (len % 2) {
    const t = state.push('text', '', 0);
    t.content = '=';
    len--;
  }

  for (let i = 0; i < len; i += 2) {
    const token = state.push('text', '', 0);
    token.content = '==';
    state.delimiters.push({
      marker,
      length: 0, // only `===…` would matter; `=` runs are paired in twos
      jump: i / 2,
      token: state.tokens.length - 1,
      end: -1,
      open: scanned.can_open,
      close: scanned.can_close,
    });
  }

  // Advance past the entire `=` run (including any stray odd `=` already
  // emitted as text); using the decremented `len` would leave a char unconsumed
  // and desync the parser (e.g. `===x===` → `=<mark>=x</mark>==`).
  state.pos += scanned.length;
  return true;
}

/**
 * Convert balanced `==` delimiter pairs into `mark_open` / `mark_close` tokens.
 *
 * @param {any} state markdown-it inline state.
 * @param {Array<any>} delimiters delimiter list to post-process.
 */
function postProcess(state, delimiters) {
  /** @type {number[]} */
  const loneMarkers = [];
  const max = delimiters.length;

  for (let i = 0; i < max; i++) {
    const startDelim = delimiters[i];
    if (startDelim.marker !== MARKER || startDelim.end === -1) {
      continue;
    }

    const endDelim = delimiters[startDelim.end];

    const open = state.tokens[startDelim.token];
    open.type = 'mark_open';
    open.tag = 'mark';
    open.nesting = 1;
    open.markup = '==';
    open.content = '';

    const close = state.tokens[endDelim.token];
    close.type = 'mark_close';
    close.tag = 'mark';
    close.nesting = -1;
    close.markup = '==';
    close.content = '';

    if (
      state.tokens[endDelim.token - 1].type === 'text' &&
      state.tokens[endDelim.token - 1].content === '='
    ) {
      loneMarkers.push(endDelim.token - 1);
    }
  }

  // Merge a leftover lone `=` into the following text token.
  while (loneMarkers.length) {
    const i = /** @type {number} */ (loneMarkers.pop());
    let j = i + 1; // i is defined: guarded by while (loneMarkers.length)
    while (j < state.tokens.length && state.tokens[j].type === 'mark_close') {
      j++;
    }
    j--;
    if (i !== j) {
      const token = state.tokens[j];
      state.tokens[j] = state.tokens[i];
      state.tokens[i] = token;
    }
  }
}

/**
 * Register `==highlight==` support on a markdown-it instance.
 *
 * @param {any} md markdown-it instance supplied via `extendMarkdownIt`.
 * @returns {any} the same instance, for chaining.
 */
export function highlightPlugin(md) {
  md.inline.ruler.before('emphasis', 'bj_mark', tokenize);
  md.inline.ruler2.before('emphasis', 'bj_mark', (/** @type {any} */ state) => {
    const tokensMeta = state.tokens_meta;
    const max = (state.delimiters || []).length;
    postProcess(state, state.delimiters);
    for (let curr = 0; curr < max; curr++) {
      if (tokensMeta[curr] && tokensMeta[curr].delimiters) {
        postProcess(state, tokensMeta[curr].delimiters);
      }
    }
    return true;
  });

  return md;
}
