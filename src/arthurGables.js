// First building on the west side of Arthur south of West 5th.
// The main 1:2 pitch continues into three steeper cross gables.
// Survey coordinates and estimates in references/roof-layouts/north.md.
import { Color } from 'three';
import { pitchedTone } from './roofColor.js';

const theta = Math.atan2(1, 3), c = Math.cos(theta), s = Math.sin(theta);
const world = ([u, v]) => [-979.9 + c * u - s * v, -968.8 + s * u + c * v];
const local = (x, z) => [c * (x + 979.9) + s * (z + 968.8), -s * (x + 979.9) + c * (z + 968.8)];
const left = 1.28, ridge = 9.2, right = 17.12, extension = 18.48;
const peak = 35.2, cross = 32.88, edge = 31.24, base = 31.09;
const centres = [2.23, 15.61, 23.72], half = 2.05;
const start = centres[0] - half, end = centres[2] + half;
const wall = [[1.64, start + .36], [16.76, start + .36], [16.76, end - .36], [1.64, end - .36]];
const ring = wall.flatMap(p => world(p).map(x => Math.round(10 * x)));

function height(u, v) {
  if (u < left || u > extension || v < start || v > end) return;
  const d = Math.min(...centres.map(mid => Math.abs(mid - v)));
  if (d > half && u > right) return;
  const top = peak - .5 * Math.abs(u - ridge);
  return u < ridge ? top : Math.max(top, cross - d * (cross - edge) / half);
}

export function arthurGableLevels(W) {
  const part = W.city.parts.find(([[p], , , , seed]) => seed === 632 && p[0] === -9704 && p[1] === -9383);
  if (!part) return;
  part[0] = [ring.slice()];
  for (let x = -989; x < -959; x += 2) for (let z = -969; z < -935; z += 2) {
    const [u, v] = local(x, z), y = height(u, v), i = (z + 1023) / 2 * 1024 + (x + 1023) / 2;
    if (y !== undefined) W.surf[i] = y;
    else if (u >= 0 && u <= 18.66 && v >= 0 && v <= 25.94) W.surf[i] = W.groundAt(x, z);
  }
  // Restore the two grass strips. Leave cells within a body radius of
  // the wall closed even where their centres are just outside.
  for (const [x, z] of [[-982, -962], [-986, -950], [-966, -954], [-970, -942]])
    W.cost0[W.cell(x, z)] = 17;
}

export function arthurGables(part, g, spans, facade) {
  if (part[4] !== 632 || !ring.every((x, i) => x === part[0][0][i])) return false;
  const bottom = part[1] / 10 - 1.5;
  g.push(-979.9, 0, -968.8, 0, -theta);
  for (let i = 0; i < wall.length; i++) {
    const a = wall[i], b = wall[(i + 1) % wall.length];
    facade(world(a), world(b), bottom, base);
    g.recordWall(spans, ...a, ...b, bottom, base);
  }
  const shingles = () => g.set(new Color(...pitchedTone(part[5])[0]), .89);
  const trim = () => g.set('#d8d4c8', .83);
  const endWall = (a, b, tip) => {
    const foot = p => [p[0], base, p[2]];
    trim().quad(foot(a), a, b, foot(b));
    g.set(part[3][1], .87).tri(a, tip, b);
  };
  // Faces sharing the valley use the same intersection with the main
  // east pitch. Cut that pitch back instead of burying a second roof.
  const valley = ridge + 2 * (peak - cross);
  const strip = (a, b, u, w, h, k) => shingles().quad([ridge, peak, a], [ridge, peak, b], [w, k, b], [u, h, a]);
  const soffit = (u, w, a, b) => trim().quad([u, base, a], [w, base, a], [w, base, b], [u, base, b]);
  const fascia = (u, v, w, t) => trim().quad([u, base, v], [u, edge, v], [w, edge, t], [w, base, t]);
  shingles().quad([left, edge, start], [left, edge, end], [ridge, peak, end], [ridge, peak, start]);
  endWall([left, edge, start], [right, edge, start], [ridge, peak, start]);
  endWall([right, edge, end], [left, edge, end], [ridge, peak, end]);
  fascia(left, end, left, start);
  soffit(left, right, start, start + .36);
  soffit(left, right, end - .36, end);
  soffit(left, 1.64, start + .36, end - .36);
  soffit(16.76, right, start + .36, end - .36);
  let prev = start;
  for (const mid of centres) {
    const a = mid - half, b = mid + half;
    if (a > prev) {
      strip(prev, a, right, right, edge, edge);
      fascia(right, prev, right, a);
    }
    strip(a, mid, right, valley, edge, cross);
    strip(mid, b, valley, right, cross, edge);
    const p = [valley, cross, mid], q = [extension, cross, mid];
    const l = [extension, edge, a], r = [extension, edge, b];
    shingles().quad([right, edge, a], p, q, l).quad(p, [right, edge, b], r, q);
    endWall(l, r, q);
    fascia(right, a, extension, a);
    fascia(extension, b, right, b);
    soffit(right, extension, a, b);
    prev = b;
  }
  g.pop();
  return true;
}
