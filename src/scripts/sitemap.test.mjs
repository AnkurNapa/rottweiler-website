// Fails if a built page is missing from the sitemap or robots.txt does not point to it.
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative, sep } from 'node:path';

const pages = [];
const walk = (d) => readdirSync(d).forEach((f) => { const p = join(d, f); statSync(p).isDirectory() ? walk(p) : f === 'index.html' && pages.push(p); });
walk('dist');
assert.ok(pages.length, 'run npm run build first');
assert.ok(existsSync('dist/sitemap-index.xml'), 'sitemap-index.xml is built');

const urls = readdirSync('dist').filter((f) => /^sitemap-\d+\.xml$/.test(f))
  .flatMap((f) => [...readFileSync(join('dist', f), 'utf8').matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => new URL(m[1]).pathname));
for (const p of pages) {
  const path = '/' + relative('dist', p).split(sep).slice(0, -1).map((s) => s + '/').join('');
  assert.ok(urls.some((u) => u.endsWith(path)), `${path} is in the sitemap`);
}
assert.ok(!urls.some((u) => u.includes('404')), 'the 404 page stays out of the sitemap');
assert.match(readFileSync('dist/robots.txt', 'utf8'), /Sitemap: https?:\/\/\S+\/sitemap-index\.xml/, 'robots.txt names the sitemap');
console.log(`sitemap ok (${pages.length} pages)`);
