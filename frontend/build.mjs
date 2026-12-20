// Bundles the panel, cards and strategy into the one file the integration serves.
// Safari 15 (iPadOS 15.8, the kitchen iPad Air 2) is the oldest browser it must run in.
import { build } from 'esbuild';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const here = path.dirname(fileURLToPath(import.meta.url));
export const OUTFILE = path.join(here, '..', 'custom_components', 'kitchensmith', 'frontend', 'kitchensmith.js');

export function options(outfile = OUTFILE) {
  return {
    entryPoints: [path.join(here, 'src', 'index.ts')],
    bundle: true,
    format: 'esm',
    target: ['safari15'],
    minify: true,
    legalComments: 'none',
    charset: 'ascii',
    outfile,
    logLevel: 'warning',
  };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  await build(options());
  console.log('Built ' + OUTFILE);
}
