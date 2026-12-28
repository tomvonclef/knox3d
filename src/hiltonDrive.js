// The west drive faces the pool terrace, north hotel elevation and garage.
// In each facade frame x runs to the viewer's right and +z faces outside.
import { driveStations, entrance, frame, point, postCount } from './hiltonPlan.js';
import { hilton, hiltonPodium, hiltonGarage } from './hilton.js';

const pearl = '#cccac5', metal = '#88939a', charcoal = '#3f4850', mullion = '#423b38';
function face(G, x, y, right, top, z = 0) {
  G.quad([x,y,z], [right,y,z], [right,top,z], [x,top,z]);
}

// Select only complete faces. The remainder of each building still uses
// its ordinary material, inward parapet and roof cap.
export function driveWall(G, draw, { a, b, L, an }, base, top, spans = []) {
  if (draw !== hilton && draw !== hiltonPodium && draw !== hiltonGarage) return false;
  const [x, z, t] = frame, c = Math.cos(t), s = Math.sin(t);
  const dx = (a.x + b.x) / 2 - x, dz = (a.y + b.y) / 2 - z;
  const u = dx * c - dz * s, v = dx * s + dz * c;
  let paint;
  if (draw === hilton) {
    if (v < -8.5) paint = windows;
    else if (u < -25.9) paint = endWall;
  } else if (draw === hiltonPodium && u < -10 && v > -34) {
    paint = u < -24.65 && L > 9 ? service : curve;
  } else if (draw === hiltonGarage && (u < -39 || v > -35)) paint = garage;
  if (!paint) return false;
  G.push(b.x, 0, b.y, 0, Math.PI - an);
  paint(G, L, base, top, spans);
  // The panel joints are painted opaque strips, flush with the panels.
  if (paint === endWall || paint === service) G.recordWall(spans, L, 0, 0, 0, base, top);
  G.pop();
  return true;
}

function panels(G, w, base, top, bands) {
  let y = base;
  for (const [h, color] of bands) {
    G.set(color, .88, .03, 0, 5);
    face(G, 0, y, w, h);
    if (h < top) {
      G.set('#676867', .8);
      face(G, 0, h, w, h + .037);
    }
    y = h + .037;
  }
}
function curve(G, w, base, top) {
  panels(G, w, base, top, [[34.8, '#a9a59e'], [37.6, pearl], [40.5, '#d5d3ce'], [top, '#98a2a8']]);
}
function service(G, w, base, top) {
  curve(G, w, base, top);
  // The high end of the pool enclosure sits behind the drive parapet.
  G.set('#979fa4', .85, .07, 0, 5);
  face(G, .32, top - .04, w - .3, 45.48, .075);
  for (const [x, d] of [[.32, 1], [w - .3, -1]]) {
    const p = [[x, top - .04, .075], [x, top - .04, -.6], [x, 45.48, -.6], [x, 45.48, .075]];
    G.quad(...(d > 0 ? p.reverse() : p));
  }
  G.set(metal, .55, .22).box(w / 2, 45.51, -.24, w - .56, .08, .68);
  G.set('#5b5a56', .73).box(w - 2.1, 35.48, .05, .74, 2.47, .1);
  G.set('#959994', .58, .23);
  for (let i = 0; i < 18; i++) G.box(w - 2.1, 34.39 + .13 * i, .15, .7, .042, .125, .39);
  G.box(w - 3.5, 35.35, .18, .74, .9, .36);
  for (const x of [w - 3.4, w - 3.62]) G.cyl(x, 34.4, .09, .048, 1.15, 8);
  G.set(charcoal, .84).box(6, 31.49, .055, 2.45, 2.66, .11);
  for (const x of [5.4, 6.6]) G.set('#726f69', .64).box(x, 31.46, .13, 1.17, 2.58, .055);
}

function garage(G, w, base, top, spans) {
  // Only the west end and the section facing the drive have exposed decks.
  const end = w > 50 ? 15.3 : w;
  G.set('#8b8981', .93, 0, 0, 15);
  if (end < w) face(G, end, base, w, top);
  if (end < w) G.recordWall(spans, w, 0, end, 0, base, top);
  const n = Math.round(end / 5.3);
  for (const h of [31.94, 34.99, 38.04]) {
    const y = h === 31.94 ? base : h - 1.54;
    G.set('#858581', .9, 0, 0, 15);
    face(G, 0, y, end, h);
    G.recordWall(spans, end, 0, 0, 0, y, h);
    G.set('#1a1c20', .95);
    face(G, 0, h, end, h + 1.51, -1.36);
    G.recordWall(spans, end, -1.36, 0, -1.36, h, h + 1.51);
    G.set('#686968', .92);
    G.quad([0,h,0], [end,h,0], [end,h,-1.36], [0,h,-1.36]);
    const hi = h + 1.51;
    G.quad([0,hi,0], [0,hi,-1.36], [end,hi,-1.36], [end,hi,0]);
    G.set('#c8c6bc', .87, 0, 0, 15).box(end / 2, hi - .04, .03, end, .28, .18);
    for (let j = 0; j <= n; j++) G.box(.2 + (end - .4) * j / n, h + .74, -.63, .4, 1.54, 1.42);
  }
  G.set('#888883', .87, 0, 0, 15);
  face(G, 0, 39.55, end, top);
}

// Raised lettering assembled from trim, with the oval monogram above.
function nameplate(G, x, y, z) {
  G.push(x, y, z);
  const stroke = (u, v, w, h) => G.box(u, v, .077, w, h, .154);
  G.set('#283045', .4, .25);
  for (const u of [-2.22, -1.51, -1, -.52]) stroke(u, u === -1 ? .32 : .47, .14, u === -1 ? .64 : .94);
  stroke(-1.865, .5, .57, .12);
  for (const u of [-2.22, -1.51, -1, -.52]) {
    stroke(u, .035, .32, .07);
    if (u !== -1) stroke(u, .915, .32, .07);
  }
  G.cyl(-1, .85, .08, .092, .16, 10, 1, Math.PI / 2);
  stroke(-.01, .43, .14, .82); stroke(.04, .62, .42, .1); stroke(.1, .055, .25, .11);
  stroke(1.33, .34, .14, .68); stroke(1.93, .27, .14, .54);
  for (let i = 0; i < 8; i++) {
    const a = i * Math.PI / 8, b = a + Math.PI / 8;
    const p = t => [1.63 + .3 * Math.cos(t), .48 + .16 * Math.sin(t), .076];
    G.bar(p(a), p(b), .083, 6);
  }
  G.tor(.68, .34, .08, .294, .07, 6, 18, 0);
  const oval = t => [1.13 * Math.cos(t), 1.7 + .59 * Math.sin(t), .08];
  for (let i = 0; i < 28; i++) G.bar(oval(i * Math.PI / 14), oval((i + 1) * Math.PI / 14), .091, 6, 1, true);
  for (const u of [-.28, .28]) G.box(u, 1.7, .08, .17, .83, .16, 0, 0, -.19);
  stroke(0, 1.71, .45, .14);
  G.pop();
}
function endWall(G, w, base, top) {
  const courses = [[36.2, '#b7b1a8']];
  for (let i = 1; i <= 16; i++) courses.push([36.2 + (top - 36.2) * i / 16, '#d8b4a8']);
  panels(G, w, base, top, courses);
  G.set('#677e89', .7, .18).box(1.18, 42.2, .09, 2.36, 12, .18);
  nameplate(G, w * .5, top - 4.55, .02);
}

// Work in the north wall frame. The drive is on +z, the lobby on -z.
// Only the exposed western bays step back. Keep the joint at the terrace.
function lobby(G, w, base, spans) {
  const { depth, head } = entrance, back = -depth;
  const a = w - entrance.jamb, b = w - entrance.pier;
  const soffit = (x, right, y, from, to) =>
    G.quad([x,y,from], [x,y,to], [right,y,to], [right,y,from]);
  const cheek = (x, y, top, from, to) =>
    G.quad([x,y,from], [x,y,to], [x,top,to], [x,top,from]);

  // At the upper floors the window grid bridges the entire opening. Below
  // it the left return runs to the back wall and the right pier steps in
  // again at pedestrian height.
  G.set('#929da3', .87, .03, 0, 5);
  face(G, 0, base, a, head, -1.08);
  G.recordWall(spans, a, -1.08, 0, -1.08, base, head);
  G.set('#687882', .8, .06).box(.29, (head + base) / 2, -.31, .58, head - base, 1.66);
  G.set('#adb0ab', .86, 0, 0, 5);
  face(G, a, base, b, head, back);
  G.recordWall(spans, b, back, a, back, base, head);
  for (const y of [35.98, 38.36]) {
    G.set('#757c7e', .78).box((a + b) / 2, y, back + .018, b - a, .052, .036);
  }
  G.set('#858e93', .86).box(a - .14, (head + base) / 2, back / 2, .28, head - base, depth + .1);
  G.set('#657681', .82, .05, 0, 5);
  const step = 36.2, inset = -entrance.inset, lining = w - entrance.lining;
  cheek(b, base, head, back, inset);
  cheek(b, step, head, inset, .43);
  G.recordWall(spans, a, back, a, 0, base, head);
  G.recordWall(spans, b, inset, b, back, base, head);
  G.recordWall(spans, lining, inset, b, inset, base, step);
  G.recordWall(spans, w, .43, b, .43, step, head);
  // Line the inside of the short wing. The end wall faces the street
  // and is single-sided, so it cannot close this view from the doors.
  cheek(lining, base, step, inset, 0);
  face(G, lining, base, w, step, 0);
  face(G, b, base, lining, step, inset);
  face(G, b, step, w, head, .43);
  cheek(w, step, head, .43, 0);
  G.set('#95948e', .88);
  soffit(b, w, step, .43, inset);
  soffit(0, a, head, -.21, -1.08);
  soffit(a, b, head, -.21, back);
  // Two rows of downlights make the depth of the sheltered walk legible.
  for (const z of [-.92, back + .91]) for (let i = 0; i < 6; i++) {
    const x = a + (i + .5) * (b - a) / 6;
    // Open at the ceiling. The lens closes the inside of the trim ring.
    const y = head - .073;
    G.set('#464c50', .54, .3).lathe([[.125, y], [.173, y], [.173, head]], 12, x, 0, z);
    const rim = k => [x + .125 * Math.cos(k * Math.PI / 6), y, z + .125 * Math.sin(k * Math.PI / 6)];
    G.set('#ffebbb', .35, .1, .58);
    for (let k = 1; k < 11; k++) G.tri(rim(0), rim(k), rim(k + 1));
  }

  // Door, transom and hardware move as a unit with the rear plane.
  const center = w - 14.3;
  G.push(center, 0, back);
  G.set('#303e47', .19, .39).box(0, 33.78, .06, 2.39, 3.02, .12);
  G.set('#777776', .49, .43);
  for (const x of [-1.2, 0, 1.2]) G.box(x, 33.78, .16, .085, 3.1, .11);
  for (const y of [34.61, 35.31]) G.box(0, y, .15, 2.48, .09, .12);
  for (const dx of [-.15, .15]) {
    G.cyl(dx, 33.4, .27, .022, .58, 8);
    for (const y of [33.16, 33.64]) G.bar([dx,y,.12], [dx,y,.27], .019, 8, 1, true);
  }
  G.pop();
}

function windows(G, w, base, top, spans) {
  const band = 5.8, pitch = (w - band) / 12, left = pitch * 6, right = left + band;
  const level = entrance.head, floor = (top - level) / 14, sill = level + 1.06;
  G.recordWall(spans, w, 0, 0, 0, sill, top);
  G.recordWall(spans, w, .43, 0, .43, level, sill);
  lobby(G, w, base, spans);
  G.set('#586976', .73, .1).box(w / 2, level + .53, .11, w, 1.06, .64);
  for (let side = 0; side < 2; side++) {
    const start = side ? right : 0;
    for (let k = 0; k < 14; k++) {
      const y = level + k * floor, low = y + (k ? .53 : 1.06);
      G.set(mullion, .57, .29);
      if (k) face(G, start, y, start + left, low);
      G.set('#877a75', .74, .15).box(start + left / 2, low - .087, .15, left, .17, .38);
      for (let i = 0; i < 6; i++) {
        const x = start + pitch * i;
        G.set(['#435565','#576473','#515b69','#425462'][(i * 5 + k * 3 + side + (k >> 1)) % 4], .21, .42);
        face(G, x, low, x + pitch, y + floor);
        G.set(mullion, .58, .38);
        for (const u of [.23, .77]) face(G, x + u * pitch - .035, low, x + u * pitch + .035, y + floor, .045);
      }
    }
    for (let i = 0; i <= 6; i++) {
      const x = start + i * pitch;
      G.set(i === (side ? 6 : 0) ? '#c49584' : mullion, .76, .23)
        .box(x, (top + sill) / 2, .16, .31, top - sill, .46);
    }
  }
  G.set('#b3bec4', .85, .04, 0, 5).box(w / 2, (top + sill) / 2, .23, band, top - sill, .54);
  for (let i = 1; i < 14; i++) G.set('#797e82', .8).box(w / 2, level + i * floor, .516, band, .04, .032);
  nameplate(G, w / 2, top - 5.33, .53);
}

// A succession of barrel vaults spans the sidewalk. The straight and curved
// sections share the posts at the turn and climb with the grade.
export function coveredDrive(G, W) {
  const stops = driveStations();
  G.push(frame[0], 0, frame[1], 0, frame[2]);
  for (let i = 0; i < stops.length; i++) {
    const [wall, post, y] = stops[i], [u, v] = post;
    const foot = W.groundAt(...point(u, v)) - .09;
    if (i < postCount) {
      G.set('#525757', .58, .37).cyl(u, (y + foot) / 2, v, .061, y - foot, 8);
      G.set('#797a75', .78).cyl(u, foot + .16, v, .123, .32, 8);
    } else if (i < stops.length - 1) {
      G.set(charcoal, .6, .29).cyl(u, (entrance.head + y) / 2, v, .031, entrance.head - y, 8);
    }
    const at = ([x,z], h) => [x,h,z];
    G.set(charcoal, .63, .3).bar(at(wall,y), at(post,y), .074);
    if (!i) continue;
    const [prev, outer, last] = stops[i - 1];
    G.bar(at(outer,last), at(post,y), .079, 4, 1, true);
    const corner = i === 6 || i === 7;
    const section = (a,b,t,dy) => [a[0] + t * (b[0] - a[0]),
      last + (y - last) * t + dy, a[1] + t * (b[1] - a[1])];
    const crown = (t, h) => section(outer, post, t, h + .49 * Math.sin(t * Math.PI));
    const back = (t, h) => corner ? at(stops[5][0], stops[5][2] + h) :
      section(prev, wall, t, h + .49 * Math.sin(t * Math.PI));
    for (let j = 0; j < 10; j++) {
      const a = j / 10, b = (j + 1) / 10;
      G.set('#424348', .89);
      if (corner) G.tri(back(a,0), crown(a,0), crown(b,0));
      else G.quad(back(a,0), crown(a,0), crown(b,0), back(b,0));
      G.set('#68696a', .9);
      if (corner) G.tri(back(a,-.055), crown(b,-.055), crown(a,-.055));
      else G.quad(back(b,-.055), crown(b,-.055), crown(a,-.055), back(a,-.055));
      G.set('#49494b', .91).quad(section(outer, post, a, -.04), section(outer, post, b, -.04), crown(b,0), crown(a,0));
    }
  }
  G.pop();
}

// One detection lies across the last divider near the canopy. Center the
// vehicle in its bay while keeping its orientation, paint and shuffle slot.
// Masked detections never reach the viewer, so they cannot occupy a bay.
const first = -26.9, spacing = 2.9;
export function driveParking(W, spots) {
  const [east, south] = point(-16.2, -12.8);
  const parked = spots.filter(([x, z, , y]) => y === undefined &&
    Math.hypot(x - east, z - south) < 15 && !W.parkingArtifact(x, z) && !W.inTraffic(x, z));
  const truck = parked.find(([x, z]) => Math.hypot(x - east, z - south) < .3);
  if (truck) [truck[0], truck[1]] = point(first + 3 * spacing, -12);
  for (let i = 0; i < 4; i++) {
    const [x, z] = point(first + i * spacing, -12);
    if (!parked.some(([a, b]) => Math.hypot(a - x, b - z) < 2.75))
      spots.push([x, z, frame[2] + Math.PI]);
  }
}

export function driveStripes() {
  return Array.from({ length: 5 }, (_, i) => {
    const u = first + (i - .5) * spacing;
    return [...point(u, -14.55), ...point(u, -9.45)];
  });
}
