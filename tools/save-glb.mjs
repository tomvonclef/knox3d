import { randomUUID } from 'node:crypto';
import { createWriteStream } from 'node:fs';
import { rename, rm } from 'node:fs/promises';
import { join } from 'node:path';
import { pipeline } from 'node:stream/promises';

export function saveGlb(out, jobs) {
  const files = new Set(jobs.map(job => job.name + '.glb'));
  return async (req, res) => {
    const file = new URL(req.url, 'http://localhost').searchParams.get('f');
    if (req.method !== 'POST' || !files.has(file)) {
      res.statusCode = 400;
      return res.end('Invalid export job');
    }
    const target = join(out, file);
    const temp = target + '.' + randomUUID() + '.tmp';
    try {
      await pipeline(req, createWriteStream(temp, { flags: 'wx' }));
      await rename(temp, target);
      res.end('ok');
    } catch (error) {
      await rm(temp, { force: true }).catch(console.error);
      console.error(file, error);
      res.statusCode = 500;
      res.end(error.code || 'Save failed');
    }
  };
}
