// The kitchen iPad Air 2 runs Safari 15 (iPadOS 15.8): nothing newer may reach it (spec 3.1, "Safari 15 only").
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';
import { options, OUTFILE } from '../build.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const SRC = path.join(here, '..', 'src');

/** Features newer than Safari 15.0, as they are spelled in source or in the bundle. */
const BANNED: Array<[string, RegExp]> = [
  ['<dialog>', /<dialog[\s>]|showModal\(/],
  [':has()', /:has\(/],
  ['container queries', /@container|container-type|container-name/],
  ['CSS nesting', /\n\s*&[\s.:[>+~]/],
  ['screen wake lock', /wakeLock/],
  ['structuredClone', /structuredClone/],
  ['Array.prototype.at', /\]\.at\(|\)\.at\(|\w\.at\(-?\d/],
  ['findLast', /findLast(Index)?\(/],
  ['Object.hasOwn', /Object\.hasOwn\(/],
  ['crypto.randomUUID', /randomUUID/],
  ['dynamic viewport units', /\d(dvh|svh|lvh|dvw|svw|lvw)\b/],
  [':focus-visible', /:focus-visible/],
  ['inert', /\binert\b/],
  ['toSorted and friends', /\.(toSorted|toReversed|toSpliced|with)\(/],
  ['Array grouping', /Object\.groupBy|Map\.groupBy/],
  ['text-wrap', /text-wrap\s*:/],
  ['popover', /\bpopover\b|showPopover/],
];

function sources(dir: string): string[] {
  const out: string[] = [];
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) out.push(...sources(p));
    else if (e.name.endsWith('.ts')) out.push(p);
  }
  return out;
}

function scan(text: string): string[] {
  return BANNED.filter(([, re]) => re.test(text)).map(([name]) => name);
}

test('the scan catches what it is meant to', () => {
  assert.deepEqual(scan('a.at(-1)'), ['Array.prototype.at']);
  assert.deepEqual(scan('<dialog open>'), ['<dialog>']);
  assert.deepEqual(scan('.x:has(.y){}'), [':has()']);
  assert.deepEqual(scan('height: 100dvh'), ['dynamic viewport units']);
  assert.deepEqual(scan('.a {\n  & .b {}'), ['CSS nesting']);
  assert.deepEqual(scan('format(date)'), []);
});

test('no source file uses anything newer than Safari 15', () => {
  for (const file of sources(SRC)) {
    assert.deepEqual(scan(fs.readFileSync(file, 'utf8')), [], path.relative(SRC, file));
  }
});

test('the built file uses nothing newer than Safari 15', () => {
  assert.deepEqual(scan(fs.readFileSync(OUTFILE, 'utf8')), []);
});

test('the sources and the built file are ASCII only', () => {
  for (const file of [...sources(SRC), OUTFILE]) {
    assert.ok(!/[^\x00-\x7f]/.test(fs.readFileSync(file, 'utf8')), file);
  }
});

test('esbuild builds for Safari 15, and the checked-in file is that build', async () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'ks-build-'));
  try {
    const out = path.join(tmp, 'kitchensmith.js');
    const result = await build({ ...options(out), logLevel: 'silent' });
    assert.deepEqual(result.errors, []);
    const built = fs.readFileSync(out, 'utf8');
    assert.equal(built, fs.readFileSync(OUTFILE, 'utf8'), 'run npm run build and commit the result');
    assert.ok(!/^\s*import\s|\bimport\(/m.test(built), 'the bundle must load nothing else');
    assert.ok(!/https?:\/\/(?!github\.com\/VibeForgeDev\/)/.test(built.replace(/http:\/\/www\.w3\.org\/[^"'`]*/g, '')), 'the bundle must load nothing from the internet');
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});
