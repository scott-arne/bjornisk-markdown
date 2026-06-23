# Bjørnisk Markdown

A VS Code extension that styles **rendered notebook markdown cells** with a
Bjørn-like theme — a clean, editorial look built on the Bear Sans UI and
Roboto Mono typefaces, with light and dark palettes that follow the active
VS Code theme.

## Why this exists

VS Code renders notebook markdown cells inside a sandboxed shadow DOM. Ordinary
settings expose only a few knobs (`notebook.markup.fontFamily`,
`notebook.markup.fontSize`, `notebook.markdown.lineHeight`,
`notebook.output.fontFamily`), and no supported setting injects arbitrary CSS.

There is, however, one supported seam: the built-in markdown renderer clones
every `<style class="markdown-style">` it finds in the document into each cell's
shadow root. KaTeX and Mermaid use this to ship their styles. This extension
declares a notebook renderer that `extends` the built-in
`vscode.markdown-it-renderer` and appends such a style element, so a full
stylesheet reaches the rendered cells — fonts, measure, heading scale, code
blocks, blockquotes, tables, and themed colors.

## What it styles

- **Typography** — Bear Sans UI for prose, Bear Sans UI Heading for headings,
  Roboto Mono for code.
- **Reading measure** — content capped at `48em` for comfortable line length.
- **Heading scale** — `h1` 2em → `h2` 1.6em → `h3` 1.27em, with matching spacing.
- **Code** — inline and fenced blocks with themed background, border, and radius.
- **Blockquotes** — accent bar in the theme color.
- **Callouts** — GitHub-style alerts (`> [!NOTE]`, `> [!TIP]`, `> [!IMPORTANT]`,
  `> [!WARNING]`, `> [!CAUTION]`) render as titled, color-coded boxes with an
  icon: NOTE blue, TIP green, IMPORTANT purple, WARNING yellow, CAUTION orange.
- **Highlights** — `==text==` renders as a highlighted `<mark>` using the
  theme's highlight color (soft green on light, blue on dark).
- **Tables** — themed borders and alternating row backgrounds.
- **Theme switching** — light and dark palettes selected from the VS Code theme
  via `:host-context(.vscode-dark/.vscode-light)`, with a `prefers-color-scheme`
  fallback.

## Fonts

The stylesheet references fonts by their installed family names
(`Bear Sans UI`, `Bear Sans UI Heading`, `Roboto Mono`). Install those families
on your system for the intended look; generic `sans-serif` / `monospace`
fallbacks keep cells readable otherwise.

## Develop

```sh
npm install
npm run build        # bundles src/ -> notebook-out/index.js
npm run watch        # rebuild on change
```

Then press **F5** ("Run Extension") to launch an Extension Development Host and
open any `.ipynb` to see styled markdown cells.

### Versioning

The extension version lives in `package.json` (the single source of truth) and
is mirrored into `package-lock.json`. Version changes are managed with
[`vrzn`](https://github.com/scott-arne/vrzn) via `vrzn.toml`; the npm scripts
below wrap it and resync the lock file automatically:

```sh
npm run version:check        # report the current version
npm run version:bump patch   # bump major | minor | patch
npm run version:set 1.2.3    # set an explicit version
```

## Build a .vsix

```sh
npm run package      # bundles src/ then writes dist/bjornisk-markdown-<version>.vsix
```

`package` is separate from `build` so the F5 dev loop stays fast: `build` only
produces the `dist/index.js` bundle, while `package` produces the installable
`.vsix`. Both artifacts land in `dist/`.

## Install locally

Build the vsix (above), then:

```sh
code --install-extension dist/bjornisk-markdown-*.vsix
```

Reload the window after installing.

## Scope and limits

- The renderer is global: styles apply to **all** notebooks, not per-file.
- Callout icons are recreations in the GitHub/Octicon visual style, not the
  reference app's original glyphs.
- The `markdown-style` cloning behavior is an internal VS Code implementation
  detail (long-relied-upon by KaTeX/Mermaid, but not a documented contract).

## License

MIT
