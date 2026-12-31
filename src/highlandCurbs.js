// At the Highland T, the 14th Street walk is substantially narrower
// than the mapped approach. Share the curb stations with 2h_widths.py.
// Rows give station and signed left/right bounds along the mapped road.
import profiles from './highlandCurbs.json' with { type: 'json' };

export function highlandProfile(r) {
  if (r.name === 'Highland Avenue' && r.p.at(-1)[0] === -1054 ||
      r.name === '14th Street' && r.p.at(-1)[0] === -803.5) return profiles[r.name];
}

export function highlandFrame(rows, s) {
  if (!rows || s < rows[0][0] || s > rows.at(-1)[0]) return;
  const i = rows.findIndex(([t]) => t >= s);
  const [a,b,c] = rows[Math.max(0,i-1)], [d,e,f] = rows[i], k = (s-a)/(d-a || 1);
  const l = b + (e-b)*k, r = c + (f-c)*k;
  return { center: (l+r)/2, half: (r-l)/2 };
}

// The short fragments beside the two eastern entrances cannot fit a
// parked car. Keep car centers half a pickup length behind the first
// 14th Street stall line. A detection on that line overlaps the zebra.
export function highlandClear(rows, s) {
  return rows === profiles['Highland Avenue'] ? s > 184 && s < 201 :
    rows === profiles['14th Street'] && s > 285.29 - 2.9;
}
