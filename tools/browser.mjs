// A development server on this folder and a headless browser to open it in, for the tools.
import { resolve, dirname } from 'node:path'; import { fileURLToPath } from 'node:url'; import { createRequire } from 'node:module'; import { createServer } from 'vite';
export const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
// gpu draws on a Mac's graphics card, for work that would take hours without one.
export async function open(port, { allow = [], plugins = [], gpu = false } = {}) {
  let pw; try { pw = createRequire(import.meta.url)('playwright'); } catch { try { pw = createRequire('/')('playwright'); } catch { throw Error('Playwright is missing. Run: npm install --no-save playwright && npx playwright install chromium'); } }
  const server = await createServer({ root: ROOT, logLevel: 'error', server: { port, strictPort: true, hmr: false, watch: null, fs: { allow: [ROOT, ...allow] } }, plugins }); await server.listen();
  let b; try { b = await pw.chromium.launch(gpu && process.platform === 'darwin' ? { channel: 'chromium', args: ['--use-angle=metal'] } : { args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }); } catch (e) { await server.close(); throw e; }
  return { b, url: `http://localhost:${port}/`, close: async () => { await b.close(); await server.close(); } };
}
export function listen(p, log = []) { p.on('console', m => { if (/error|warn/.test(m.type()) && !/GL Driver/.test(m.text())) log.push(m.text().slice(0, 600)); }); p.on('pageerror', e => log.push('ERR ' + (e.stack || e.message).slice(0, 800))); return log; }
