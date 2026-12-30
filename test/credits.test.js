// OpenStreetMap's license asks for a visible credit. The viewer shows it at startup and then keeps it one click away.
import test from 'node:test'; import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs'; import { fileURLToPath } from 'node:url';
import config from '../vite.config.js';

const file = path => new URL('../' + path, import.meta.url), read = path => readFileSync(file(path), 'utf8');
const links = html => [...html.matchAll(/<a\b[^>]*?href="([^"]+)"[^>]*>(.*?)<\/a>/g)].map(([, href, text]) => ({ href, text }));
const OSM = 'https://www.openstreetmap.org/copyright';

test('the credits page credits OpenStreetMap and links to the licenses', () => {
  const page = links(read('credits.html')), hrefs = page.map(a => a.href);
  assert.ok(page.some(a => a.href === OSM && a.text === '© OpenStreetMap contributors'));
  assert.ok(hrefs.includes('https://opendatacommons.org/licenses/odbl/1-0/'));
  for (const name of ['CREDITS.md', 'LICENSE.md']) {
    assert.ok(hrefs.includes('https://github.com/tomvonclef/knox3d/blob/main/' + name), name);
    assert.ok(existsSync(file(name)), name);
  }
  assert.ok(hrefs.includes('./index.html'), 'a way back to the viewer');
});

test('the viewer shows the credit while it loads, then a Credits link', () => {
  const bar = read('index.html').match(/<div id="bar".*<\/div>/)?.[0] ?? '', viewer = read('src/viewer.js');
  assert.match(bar, /id="progress"/);
  assert.match(bar.replace(/<[^>]+>/g, ''), /Map data © OpenStreetMap contributors/);
  assert.ok(links(bar).some(a => a.href === OSM));
  assert.doesNotMatch(viewer, /bar\.(textContent|innerHTML) *=/, 'progress text must not wipe the credit');
  assert.match(viewer, /\+ 5000 - now/, 'the credit stays for five seconds');
  assert.match(viewer, /more\.href = 'credits\.html'; more\.textContent = 'Credits'/);
  assert.match(viewer, /credited\.then\(\(\) => credit\.replaceWith\(more\)\)/);
});

test('the streaming preview shows the credit first, then a Credits link', () => {
  const folder = 'experiments/block-streaming/', html = read(folder + 'index.html');
  assert.ok(links(html).some(a => a.href === OSM && a.text === 'Map data © OpenStreetMap contributors'));
  const target = html.match(/link\.href = '([^']+)'/)?.[1];
  assert.equal(new URL(target, file(folder)).href, file('credits.html').href);
  assert.match(html, /link\.textContent = 'Credits'/);
});

test('the build includes the viewer and the credits page', () => {
  const inputs = Object.values(config.build.rolldownOptions.input);
  for (const page of ['index.html', 'credits.html']) assert.ok(inputs.includes(fileURLToPath(file(page))), page);
});
