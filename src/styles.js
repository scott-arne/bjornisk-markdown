// @ts-check
/**
 * Bjørn-like stylesheet for rendered notebook markdown cells.
 *
 * Design tokens follow a Bjørn-like editorial theme (light + dark palettes).
 * The reference renderer targets its own markup; VS Code notebook cells are
 * produced by markdown-it as plain `<h1>/<p>/<pre><code>/<blockquote>/<table>`
 * inside `#preview`, so the *visual rules* are reproduced here against that DOM
 * rather than copied verbatim.
 *
 * Theme switching: VS Code applies `vscode-dark` / `vscode-light` classes on the
 * webview root. `:host-context(.vscode-dark)` reaches across the shadow boundary
 * to that ancestor (supported in the Chromium that Electron ships). A
 * `prefers-color-scheme` block is included as a fallback for completeness.
 *
 * Fonts are referenced by their installed family names ("Bear Sans UI",
 * "Bear Sans UI Heading", "Roboto Mono"); they are present in the user's
 * ~/Library/Fonts. Generic fallbacks keep the cell readable if a face is missing.
 */

/** Shared structural rules (theme-independent). */
const structure = `
#preview, #preview * {
  box-sizing: border-box;
}

#preview {
  font-family: var(--bj-text-font);
  font-size: var(--bj-text-size);
  line-height: var(--bj-line-height);
  color: var(--bj-text-color);
  max-width: var(--bj-measure);
  text-rendering: optimizeLegibility;
  -webkit-font-smoothing: antialiased;
}

/* Headings — heading family + modular scale. */
#preview h1,
#preview h2,
#preview h3,
#preview h4,
#preview h5,
#preview h6 {
  font-family: var(--bj-headers-font);
  color: var(--bj-headers-color);
  line-height: var(--bj-headers-line-height);
  font-weight: 600;
}
#preview h1 { font-size: 2em;    padding-block: 0.8em 0.33em; }
#preview h2 { font-size: 1.6em;  padding-block: 0.66em 0.27em; }
#preview h3 { font-size: 1.27em; padding-block: 0.53em 0.27em; }
#preview h4,
#preview h5,
#preview h6 { padding-block: 0.4em 0.27em; }

/* Links use the theme accent. */
#preview a {
  color: var(--bj-link-color);
  text-decoration: none;
}
#preview a:hover {
  text-decoration: underline;
}

/* Lists. */
#preview ul,
#preview ol {
  padding-inline-start: 2.13em;
}
#preview li::marker {
  color: var(--bj-list-marker-color);
}

/* Inline code. */
#preview code {
  font-family: var(--bj-code-font);
  font-size: 0.91em;
  color: var(--bj-code-text-color);
  background-color: var(--bj-code-bg-color);
  padding: 0.15em 0.3em;
  border-radius: 0.25em;
}

/* ==highlight== marks. */
#preview mark {
  color: var(--bj-highlight-text);
  background-color: var(--bj-highlight-bg);
  padding: 0.1em 0.25em;
  border-radius: 0.25em;
}

/* Fenced / indented code blocks. */
#preview pre {
  font-family: var(--bj-code-font);
  font-size: 0.91em;
  line-height: 1.45;
  white-space: pre-wrap;
  color: var(--bj-code-text-color);
  background-color: var(--bj-code-bg-color);
  border: 1px solid var(--bj-code-border-color);
  border-radius: 0.4em;
  padding: 0.75em 1em;
}
#preview pre code {
  padding: 0;
  background: none;
  border-radius: 0;
  font-size: 1em;
}

/* Blockquotes — accent bar. */
#preview blockquote {
  margin: 0.8em 0;
  padding: 0 1em;
  border-left: 0.25em solid var(--bj-list-marker-color);
  color: var(--bj-text-secondary-color);
}

/* GitHub-style alerts (callouts). A callout blockquote drops the plain
   blockquote bar/indent in favor of a tinted box with a colored left bar and a
   colored, icon-prefixed title. Colors come from the per-kind tokens below. */
#preview blockquote.bj-callout {
  margin: 1em 0;
  padding: 0.6em 1em;
  color: var(--bj-text-color);
  border: 1px solid var(--bj-callout-border);
  border-left: 0.25em solid var(--bj-callout-bar);
  border-radius: 0.4em;
  background-color: var(--bj-callout-bg);
}
#preview blockquote.bj-callout > :first-child { margin-top: 0; }
#preview blockquote.bj-callout > :last-child { margin-bottom: 0; }

#preview .bj-callout-title {
  display: flex;
  align-items: center;
  gap: 0.4em;
  margin: 0 0 0.4em 0;
  font-family: var(--bj-headers-font);
  font-weight: 600;
  color: var(--bj-callout-title);
}
#preview .bj-callout-title svg {
  flex: 0 0 auto;
  fill: currentColor;
}

#preview .bj-callout-note      { --bj-callout-bar: var(--bj-cl-note-bar);      --bj-callout-bg: var(--bj-cl-note-bg);      --bj-callout-border: var(--bj-cl-note-border);      --bj-callout-title: var(--bj-cl-note-title); }
#preview .bj-callout-tip       { --bj-callout-bar: var(--bj-cl-tip-bar);       --bj-callout-bg: var(--bj-cl-tip-bg);       --bj-callout-border: var(--bj-cl-tip-border);       --bj-callout-title: var(--bj-cl-tip-title); }
#preview .bj-callout-important { --bj-callout-bar: var(--bj-cl-important-bar); --bj-callout-bg: var(--bj-cl-important-bg); --bj-callout-border: var(--bj-cl-important-border); --bj-callout-title: var(--bj-cl-important-title); }
#preview .bj-callout-warning   { --bj-callout-bar: var(--bj-cl-warning-bar);   --bj-callout-bg: var(--bj-cl-warning-bg);   --bj-callout-border: var(--bj-cl-warning-border);   --bj-callout-title: var(--bj-cl-warning-title); }
#preview .bj-callout-caution   { --bj-callout-bar: var(--bj-cl-caution-bar);   --bj-callout-bg: var(--bj-cl-caution-bg);   --bj-callout-border: var(--bj-cl-caution-border);   --bj-callout-title: var(--bj-cl-caution-title); }

/* Thematic break. */
#preview hr {
  border: none;
  border-top: 1px solid var(--bj-separator-color);
  margin: 1.5em 0;
}

/* Tables — alternating row backgrounds, themed borders. */
#preview table {
  border-collapse: collapse;
  border-spacing: 0;
  margin: 0.8em 0;
}
#preview table th,
#preview table td {
  border: 1px solid var(--bj-table-border-color);
  padding: 5px 10px;
}
#preview table th {
  text-align: left;
  background-color: var(--bj-table-alt-bg-color);
}
#preview table tbody tr:nth-child(even) td {
  background-color: var(--bj-table-alt-bg-color);
}

/* Images shouldn't overflow the measure. */
#preview img {
  max-width: 100%;
  height: auto;
}
`;

/**
 * Theme token block. Reused for light and dark by swapping values.
 *
 * @param {{ text: string, textSecondary: string, bgSecondary: string, stroke: string, accent: string, hlBg: string, hlText: string, callouts: string }} t
 * @returns {string}
 */
function tokens(t) {
  return `
  --bj-text-font: "Bear Sans UI", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
  --bj-headers-font: "Bear Sans UI Heading", "Bear Sans UI", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
  --bj-code-font: "Roboto Mono", Menlo, "SFMono-Regular", Consolas, monospace;

  --bj-text-size: 15px;
  --bj-line-height: 1.755;          /* 1.5 * 1.17 transform factor */
  --bj-headers-line-height: 1.638;  /* 1.4 * 1.17 */
  --bj-measure: 48em;

  --bj-text-color: ${t.text};
  --bj-text-secondary-color: ${t.textSecondary};
  --bj-headers-color: ${t.text};
  --bj-link-color: ${t.accent};
  --bj-list-marker-color: ${t.accent};

  --bj-code-text-color: ${t.text};
  --bj-code-bg-color: ${t.bgSecondary};
  --bj-code-border-color: ${t.stroke};

  --bj-separator-color: ${t.stroke};
  --bj-table-border-color: ${t.stroke};
  --bj-table-alt-bg-color: ${t.bgSecondary};

  --bj-highlight-bg: ${t.hlBg};
  --bj-highlight-text: ${t.hlText};
${t.callouts}`;
}

/**
 * Per-kind callout color tokens. Hues match the reference theme: NOTE blue
 * (209), TIP green (103), IMPORTANT purple (298), WARNING yellow (45), CAUTION
 * orange/red (31). The bar is a strong hue, the background a low-alpha tint, and
 * the title a saturated hue tuned for contrast against the surface.
 *
 * @param {'light' | 'dark'} mode
 * @returns {string}
 */
function callouts(mode) {
  // hsl triples per kind: [hue, sat%, light% used for the bar].
  const hue = {
    note: 209,
    tip: 103,
    important: 298,
    warning: 45,
    caution: 31,
  };
  // Title lightness/saturation differ by theme so text stays legible: darker,
  // saturated titles on light surfaces; lighter, airier titles on dark.
  const title = mode === 'dark'
    ? { s: 70, l: 68 }
    : { s: 70, l: 38 };
  const barL = mode === 'dark' ? 55 : 42;
  const bgA = mode === 'dark' ? 0.14 : 0.12;
  const borderA = mode === 'dark' ? 0.30 : 0.22;

  return Object.entries(hue)
    .map(([k, h]) => `
  --bj-cl-${k}-bar: hsl(${h}, 70%, ${barL}%);
  --bj-cl-${k}-bg: hsla(${h}, 70%, ${mode === 'dark' ? 45 : 55}%, ${bgA});
  --bj-cl-${k}-border: hsla(${h}, 60%, ${mode === 'dark' ? 55 : 40}%, ${borderA});
  --bj-cl-${k}-title: hsl(${h}, ${title.s}%, ${title.l}%);`)
    .join('');
}

// Light theme base color values.
const light = {
  text: '#444444',
  textSecondary: '#888888',
  bgSecondary: '#F3F5F7',
  stroke: '#d9d9d9',
  accent: '#1874D3',
  hlBg: '#D3FFA4',   // reference default highlight (soft green) + dark text
  hlText: '#1A3200',
  callouts: callouts('light'),
};

// Dark theme base color values.
const dark = {
  text: '#DFE0E0',
  textSecondary: '#A2A3A4',
  bgSecondary: '#2E2F30',
  stroke: '#525354',
  accent: '#44a2e5',
  hlBg: '#215176',   // reference default highlight (blue) + light text
  hlText: '#FFFFFF',
  callouts: callouts('dark'),
};

export const bjornCss = `
/* Light theme is the default. */
#preview { ${tokens(light)} }

/* VS Code applies these classes on the webview root. */
:host-context(.vscode-dark) #preview { ${tokens(dark)} }
:host-context(.vscode-light) #preview { ${tokens(light)} }
:host-context(.vscode-high-contrast:not(.vscode-high-contrast-light)) #preview { ${tokens(dark)} }

/* Fallback for environments without the host-context classes. */
@media (prefers-color-scheme: dark) {
  #preview { ${tokens(dark)} }
}

${structure}
`;
