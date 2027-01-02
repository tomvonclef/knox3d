// Pick a street view or one of the calibrated photographs in references/.
// Only a completed inspection belongs in the log. Running this prints a
// camera, without consuming a location or downloading reference photos.
import { readFile, readdir } from 'node:fs/promises';
import { randomInt } from 'node:crypto';
import { pathToFileURL } from 'node:url';
import { sourceLinks } from './spotSources.js';
import { inspectionMap } from './inspectionMap.js';
import { loadWorld, HALF } from '../src/world.js';
import { read } from '../src/read-node.js';

export const square = ([x, z]) => String.fromCharCode(65 + Math.floor((x + HALF) / 128)) + (1 + Math.floor((z + HALF) / 128));
const inside = p => p.every(n => n >= -HALF && n < HALF);
const close = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]) < 70;

export function photoSpots(notes) {
  const spots = [];
  for (const line of notes.split('\n')) {
    const row = line.split('|').map(s => s.trim());
    if (!/^\d+:\d+$/.test(row[3]) || !row[4]?.startsWith('`')) continue;
    const camera = row[4].slice(1, -1), [x, , z, u, , v] = camera.split('@')[0].split(',').map(Number);
    if (inside([u, v]) && [x, z].every(Number.isFinite)) spots.push({ place: row[1], at: [u, v], eye: [x, z], camera, aspect: row[3] });
  }
  return spots;
}

// The camera tables are split by area. Large areas have a folder too.
export async function referencePhotos() {
  const dir = new URL('../references/', import.meta.url);
  const files = (await readdir(dir, { recursive: true })).filter(f => f.endsWith('.md')).sort();
  return (await Promise.all(files.map(async f => photoSpots(await readFile(new URL(f, dir), 'utf8'))))).flat();
}

export function streetSpots(W) {
  const out = [], round = n => +n.toFixed(2);
  for (const [line, , grade, name] of W.city.roads) {
    if (!name || grade < 1 || grade > 5) continue;
    for (let i = 0; i + 3 < line.length; i += 2) {
      const dx = (line[i + 2] - line[i]) / 10, dz = (line[i + 3] - line[i + 1]) / 10;
      const len = Math.hypot(dx, dz);
      if (len < 6) continue;
      const n = Math.ceil(len / 60);
      for (let j = 0; j < n; j++) {
        const x = line[i] / 10 + dx * (j + .5) / n, z = line[i + 1] / 10 + dz * (j + .5) / n;
        if (!inside([x, z]) || !W.cost0[W.cell(x, z)]) continue;
        if (!inside([x + 24 * dx / len, z + 24 * dz / len]) ||
            !inside([x - 24 * dx / len, z - 24 * dz / len])) continue;
        const y = W.walkAt(x, z), at = [round(x), round(z)];
        // Both directions share the same inspection point.
        const camera = d => [x, y + 1.7, z, x + d * dx / len, y + 2.3, z + d * dz / len].map(round).join(',') + '@0@58';
        out.push({ place: name, at, eye: at, camera: camera(24), reverse: camera(-24), aspect: '3:2' });
      }
    }
  }
  return out;
}

export function available(spots, history) {
  const covered = new Set(history.map(h => square(h.at)));
  const previous = history.flatMap(h => [h.at, h.eye, h.detail].filter(Boolean));
  const cameras = new Set(history.map(h => h.camera));
  const byCell = new Map();
  for (const spot of spots) {
    const cell = square(spot.at);
    if (covered.has(cell) || cameras.has(spot.camera) ||
        previous.some(p => close(p, spot.at) || close(p, spot.eye))) continue;
    if (!byCell.has(cell)) byCell.set(cell, []);
    byCell.get(cell).push(spot);
  }
  return byCell;
}

// Spread checks over the sixteen 512 m districts as well as the smaller
// squares. Repeated visits to one site count only once for this purpose.
export function choose(byCell, history, pick = randomInt) {
  const district = ([x, z]) => Math.floor((x + HALF) / 512) + 4 * Math.floor((z + HALF) / 512);
  const counts = Array.from({ length: 16 }, () => new Set());
  for (const { at } of history) counts[district(at)].add(square(at));
  const cells = Array.from(byCell.values());
  if (!cells.length) return null;
  const count = group => counts[district(group[0].at)].size;
  const fewest = Math.min(...cells.map(count));
  const pool = cells.filter(group => count(group) === fewest);
  const choices = pool[pick(pool.length)];
  return choices[pick(choices.length)];
}

async function main() {
  const load = file => readFile(new URL('../' + file, import.meta.url), 'utf8');
  const history = JSON.parse(await load('checks/locations.json'));
  if (process.argv.includes('--map')) {
    const image = await readFile(new URL('../public/data/mini.webp', import.meta.url));
    const rows = history.slice().reverse().map(h => ({ ...h, cell: square(h.at) }));
    console.log(inspectionMap(rows, image.toString('base64'), process.argv.includes('--viewer')));
    return;
  }
  const occupied = new Set(history.map(h => square(h.at)));
  const photos = await referencePhotos();
  const streets = streetSpots(await loadWorld(read));
  const a = available(photos, history), b = available(streets, history);
  if (process.argv.includes('--coverage')) {
    console.log('    ABCDEFGHIJKLMNOP   north to south');
    for (let n = 1; n <= 16; n++) {
      const row = Array.from('ABCDEFGHIJKLMNOP', col => col + n);
      console.log(String(n).padStart(3), row.map(k => occupied.has(k) ? '#' : a.has(k) ? 'p' : b.has(k) ? '.' : ' ').join(''));
    }
    console.log('# checked, p reference photo, . street, blank no eligible camera');
    console.log(history.length, 'inspections in', occupied.size, 'of 256 squares.');
    return;
  }
  // Draw a square first so dense downtown intersections do not dominate.
  const spot = choose(process.argv.includes('--photo') ? a : b, history);
  if (!spot) { console.log('No unvisited squares with this kind of camera.'); return; }
  const cell = square(spot.at);
  const [w, h] = spot.aspect.split(':').map(Number), k = 960 / Math.max(w, h);
  console.log(cell, JSON.stringify(spot));
  const args = ['out/check-'+cell,spot.at.join(','),spot.camera,spot.reverse || '',spot.place,spot.aspect];
  const quote = v => "'" + v.replaceAll("'", "'\\''") + "'";
  console.log('node tools/inspect.mjs ' + args.map(quote).join(' '));
  console.log('Reference searches', sourceLinks(spot.at,spot.place));
  if (process.argv.includes('--inspect')) {
    const { inspect } = await import('./inspect.mjs');
    await inspect(...args);
  }
  const shots = [spot.camera, spot.reverse].filter(Boolean).map(s => '"' + s + '"').join(' ');
  console.log(`node tools/photo.mjs out/check-${cell}- ${Math.round(w * k)}x${Math.round(h * k)} ${shots}`);
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) await main();
