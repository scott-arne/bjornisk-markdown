// Build the notebook renderer bundle.
//
// Notebook renderers are loaded as a single ES module in the webview, so the
// source files are bundled into dist/index.js (the manifest entrypoint).

import * as esbuild from 'esbuild';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const watch = process.argv.includes('--watch');

/** @type {import('esbuild').BuildOptions} */
const options = {
  entryPoints: [resolve(root, 'src/index.js')],
  outfile: resolve(root, 'dist/index.js'),
  bundle: true,
  format: 'esm',
  target: 'es2020',
  platform: 'browser',
  sourcemap: true,
  // VS Code provides no module externals to a renderer; everything is bundled.
};

if (watch) {
  const ctx = await esbuild.context(options);
  await ctx.watch();
  console.log('[bjornisk-markdown] watching…');
} else {
  await esbuild.build(options);
  console.log('[bjornisk-markdown] built dist/index.js');
}
