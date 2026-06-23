// Keep package-lock.json's version in sync with package.json.
//
// vrzn owns package.json (the single source of truth). The lock file mirrors
// that version in two places: the top-level `version` and the root package
// entry `packages[""].version`. `npm install --package-lock-only` does not
// reliably propagate a hand-edited version bump (it treats the dependency tree
// as already up to date), and a full reinstall trips the repo's allow-scripts
// policy. Editing just those two version fields is precise and side-effect free
// — dependency entries are untouched.

import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const pkgPath = resolve(root, 'package.json');
const lockPath = resolve(root, 'package-lock.json');

const version = JSON.parse(readFileSync(pkgPath, 'utf8')).version;

const lock = JSON.parse(readFileSync(lockPath, 'utf8'));
lock.version = version;
if (lock.packages && lock.packages['']) {
  lock.packages[''].version = version;
}

// Preserve npm's two-space indentation and trailing newline.
writeFileSync(lockPath, JSON.stringify(lock, null, 2) + '\n');

console.log(`[sync-lock] package-lock.json version -> ${version}`);
