// Blackstock at Hannah. Easting, north and south edges, and the top
// elevation in model metres. The east end has a darker
// inset in the October 2025 photograph. See sidewalks.md.
const sections = [
  [-753.7, -358.3, -357.65, 18.93], [-753.45, -358.8, -357.3, 18.93],
  [-753, -359.1, -356.95, 18.94], [-752.3, -359.3, -356.75, 18.936],
  [-751.2, -359.4, -356.7, 18.944], [-749.6, -359.55, -356.85, 18.947],
  [-748.1, -359.7, -357.15, 18.949], [-746.7, -359.95, -357.65, 18.953],
  [-745.25, -360.3, -358.15, 18.953], [-743.8, -360.8, -358.9, 18.953],
  [-742.1, -361.75, -359.75, 18.953], [-740.3, -362.8, -360.9, 18.953],
  [-738.85, -363.65, -361.9, 18.953], [-738.2, -363.8, -362.3, 18.953],
  [-737.75, -363.55, -362.65, 18.953], [-737.55, -363.25, -362.95, 18.953]
];

export function hannahHeight(x, z) {
  if (x < sections[0][0] || x > sections.at(-1)[0] || z < -364 || z > -356) return;
  for (let i = 1; i < sections.length; i++) {
    const a = sections[i-1], b = sections[i];
    if (x > b[0]) continue;
    const t = (x - a[0]) / (b[0] - a[0]);
    const at = k => a[k] + t * (b[k] - a[k]);
    if (z >= at(1) && z <= at(2)) return at(3);
    return;
  }
}

export function hannahIsland(g) {
  const foot = p => [p[0], 18.74, p[2]];
  const side = (a, b) => g.set('#a29c8f', .91).quad(a, foot(a), foot(b), b);
  let prev;
  for (const [x, n, s, top] of sections) {
    const lip = Math.min(.23, .23 * (s - n));
    const row = [n, n + lip, s - lip, s].map(z => [x, top, z]);
    if (!prev) side(row[0], row[3]);
    else {
      side(row[0], prev[0]);
      side(prev[3], row[3]);
      for (let i = 0; i < 3; i++) {
        const fill = i === 1 && x > -753 && x <= -738.85;
        g.set(fill ? (x > -745.25 ? '#a39d8d' : '#c4bfb1') : '#d6cfc0', .89, 0, 0, 15)
          .quad(prev[i], prev[i+1], row[i+1], row[i]);
      }
    }
    prev = row;
  }
  side(prev[3], prev[0]);
}
