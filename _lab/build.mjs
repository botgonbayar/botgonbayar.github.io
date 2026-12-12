import { build } from 'esbuild';
import { readFileSync, writeFileSync, rmSync, readdirSync } from 'node:fs';
const output = '../assets/lab';
const source = (p) => readFileSync(p, 'utf8');
const licenses = [
  'Three.js (MIT)',
  source('node_modules/three/LICENSE'),
  'Rapier 3D (Apache-2.0) • Dimforge / Sébastien Crozet and contributors',
  source('Apache-2.0.txt'),
].join('\n');
const result = await build({
  entryPoints: ['src/main.ts'],
  bundle: true,
  splitting: true,
  format: 'esm',
  minify: true,
  target: 'es2022',
  legalComments: 'inline',
  outdir: output,
  chunkNames: 'bundle-[hash]',
  metafile: true,
  banner: { js: '/*! Secora • third-party notices in licenses.txt */' },
});
writeFileSync(output + '/licenses.txt', licenses);
for (const name of readdirSync(output)) {
  const path = output + '/' + name;
  if (/^bundle-[A-Z0-9]{8}\.js$/.test(name) && !(path in result.metafile.outputs)) rmSync(path);
}
