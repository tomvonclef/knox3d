import { open } from '../browser.mjs';
import { BLOCKS } from './blocks.mjs';

// The same city that the blocks are exported from, without the marks that they leave out. Otherwise a change to a board with its mark
// gone would go unseen, and the old block would stay.
export const scanQuery = blocks => {
  const blank = [...new Set(blocks.flatMap(({ blank = [] }) => blank))];
  return '?view=78,62,-196,78,52,-250&q=high' + (blank.length ? '&blank=' + blank : '');
};

export async function scan(blocks = BLOCKS) {
  const { b, url, close } = await open(5403);
  try {
    const page = await b.newPage({ viewport: { width: 64, height: 64 } });
    await page.goto(url + scanQuery(blocks));
    await page.waitForFunction(() => document.title === 'ready', null, { timeout: 360000 });
    const hashes = {};
    for (const { id, box, name } of blocks) {
      hashes[id] = await page.evaluate(async options => {
        const { bakeTile } = await import('/tools/bake.js');
        const { fingerprint } = await import('/tools/city/fingerprint.js');
        return bakeTile({ ...options, marks: true, inspect: fingerprint });
      }, { box, name });
      console.log(id, hashes[id]);
    }
    return hashes;
  } finally {
    await close();
  }
}

if (import.meta.main) await scan();
