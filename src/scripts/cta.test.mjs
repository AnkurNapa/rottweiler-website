// Fails if a WhatsApp link skips the ctas list, so analytics would miss it.
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

const config = readFileSync('src/data/site.js', 'utf8');
const block = config.slice(config.indexOf('export const ctas'));
const names = new Set([...block.matchAll(/^\s+(\w+): \{ label:/gm)].map((m) => m[1]));
assert.ok(names.size, 'ctas list found in src/data/site.js');

const files = [];
const walk = (d) => readdirSync(d).forEach((f) => { const p = join(d, f); statSync(p).isDirectory() ? walk(p) : p.endsWith('.html') && files.push(p); });
walk('dist');
assert.ok(files.length, 'run npm run build first');
let count = 0;
for (const f of files) {
  for (const [tag] of readFileSync(f, 'utf8').matchAll(/<a\b[^>]*>/g)) {
    const name = tag.match(/data-cta="(\w+)"/)?.[1];
    if (tag.includes('wa.me')) assert.ok(name, `${f} has a WhatsApp link without data-cta`);
    if (name) { assert.ok(names.has(name), `${f} uses unknown CTA "${name}"`); count++; }
  }
}
console.log(`cta ok (${count} links)`);
