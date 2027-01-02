// Lists the railroad tracks: how much of each lies on ties, where its rails
// run through pavement, and where ties are missing or lie on a street.
//   node tools/rails.mjs [--all]
// --all prints every stretch of every track.
import { drawnCity } from './holes.js';
import { asphalt, measure } from './rails.js';

const { tracks, onPavement, covered } = measure(await drawnCity(), await asphalt()), total = {}, at = ([x, z]) => `${x.toFixed(1)}, ${z.toFixed(1)}`;
for (const t of tracks) for (const r of t.runs) { const k = `${t.dead ? 'unused' : 'used'} ${r.what}`; total[k] = (total[k] || 0) + r.length; if (process.argv.includes('--all') || r.what !== 'ties' && r.length > 1) console.log(`track ${t.id}${t.dead ? ' (unused)' : ''}  ${r.what}  ${r.length.toFixed(1)} m  ${at(r.from)} to ${at(r.to)}`); }
for (const p of onPavement.slice(0, 40)) console.log('tie on pavement ', at(p));
console.log(`${onPavement.length} pieces of ties on pavement`);
for (const c of covered.slice(0, 40)) console.log('tie over a rail ', at(c.at), `${(c.over * 100).toFixed(0)} cm`);
console.log(`${covered.length} spots where a tie covers a rail`);
for (const [k, v] of Object.entries(total).sort()) console.log(`${k}: ${v.toFixed(0)} m`);
