// The local fork and the npm baseline have the same package name. Bundle the
// fork separately so a comparison never mixes their scene or resource state.
import { copyFile, access } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { build, defaultClientConditions } from 'vite';
import { prepareTerrain } from './terrain-prepare.mjs';

const fork = resolve(process.argv[2] || '../babylon-lite-infinity');
const entry = resolve(fork, 'packages/babylon-lite/build/lib/index.js');
const decoder = resolve(fork, 'lab/public/meshopt_decoder.js');
const outDir = 'out/block-streaming-infinity';
await access(entry);
await access(decoder);
// Older builds still support the original preview.
const adapter = existsSync(resolve(fork, 'packages/babylon-lite/build/lib/block-streaming/stream.js'))
  ? 'engine-window.js' : 'infinity.js';
await build({
  configFile: false, publicDir: false,
  resolve: {
    alias: { '@babylonjs/lite': entry },
    conditions: ['babylon-lite-rh', ...defaultClientConditions],
  },
  build: {
    outDir, copyPublicDir: false,
    lib: { entry: 'experiments/block-streaming/' + adapter, formats: ['es'], fileName: () => 'infinity.js' },
  },
});
await copyFile(decoder, resolve(outDir, 'meshopt_decoder.js'));
await prepareTerrain(outDir);
await import('./vegetation.mjs');
