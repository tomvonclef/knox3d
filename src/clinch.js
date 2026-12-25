// Clinch Avenue over World's Fair Park. The measured parapets are slightly
// skew to the mapped centre line. Stations increase west from Henley.
import * as T from 'three';
import { paintSign } from './signs.js';
import { Geo, mix } from './common.js';
import { lit } from './crossover.js';

const X = -190.6, Z = 33.1, yaw = Math.PI + .433;
const c = Math.cos(yaw), s = Math.sin(yaw);
const station = (x, z) => (x - X) * c - (z - Z) * s;
const cross = (x, z) => (x - X) * s + (z - Z) * c;
const centre = u => .01296 * u - 1.89;
const P = (u, t, y) => [u, y, centre(u) + t];
const at = (u, t) => [X + u * c + (centre(u) + t) * s, Z - u * s + (centre(u) + t) * c];
const half = 7.84, under = 6.89, curb = 4.94;
const sides = [-1, 1], concrete = '#b5a696', cap = '#b1a18c', sill = '#cabba8';
const north = [60.62, 77.5, 93.64, 109.8, 124.6, 139.46, 153.9, 168.45, 182.94, 199.01];
const south = [64.57, 81.68, 98.67, 113.28, 127.16, 141.5, 155.23, 169, 184.31, 199.35];
const vault = ['#612eb5', '#096cc8', '#0098c3', '#90ae0c', '#eed509', '#cb731c', '#b9223f', '#ad3c79', '#783d86'];
const ramp = [[66.35, 15.5], [68.32, 14], [70.21, 12], [72.12, 11], [73.7, 10], [78.5, 8.63], [81.68, 8.1]];
const terrace = t => 23.23 + .017 * Math.max(0, -t - 16);
const [edge, bend] = ramp[0], end = 32;
// The south edge is a paved connection, with a return rail only
// on the park side. Use the actual terrace corners for the infill.
export const terraceEnd = [edge,54].map(u => {
  const [x,z] = at(u,-end);
  return [x,terrace(-end),z];
});
const marker = [92.78, 10.54];

// Surface reflections in the north end of the lake. Work in station and
// cross-street metres, shearing each pier back into a rectangle for the
// ray test. Reuse the two pairs of surveyed ends and adjacent vault colours.
const paint = i => new T.Color(vault[i]).toArray().map(v => v.toFixed(4)).join(',');
export const CLINCH_REFLECTION = `
void clinchPool(vec3 p, vec3 r, vec3 light, inout vec3 sky, inout vec3 deep, inout float glint) {
  mat2 frame=mat2(${c},${s},${-s},${c});
  vec2 a=frame*(p.xz-vec2(${X},${Z})), d=frame*r.xz;
  a.y-=.01296*a.x-1.89;
  d.y-=.01296*d.x;
  float reach=1.-smoothstep(18.,40.,abs(a.y));
  if(reach<=0.) return;
  const float width=${under};
  const vec2 south=vec2(${south[3]},${south[4]}), north=vec2(${north[3]},${north[4]});
  const vec3 blue=vec3(${paint(2)}), green=vec3(${paint(3)}), yellow=vec3(${paint(4)});
  // Light from the painted sides and shade beneath the deck.
  vec2 spans=mix(south,north,clamp(.5+.5*a.y/width,0.,1.));
  vec3 tint=mix(mix(blue,green,smoothstep(spans.x-1.,spans.x+1.,a.x)),yellow,smoothstep(spans.y-1.,spans.y+1.,a.x));
  float shade=1.-smoothstep(width-1.,width+2.5,abs(a.y));
  vec3 pool=(vec3(.053,.157,.135)+tint*.048)*(1.-.44*shade);
  float nearest=1e4;
  vec3 col=sky;
  // A plane near the crowns approximates the undersides of the arches.
  float ceiling=(21.7-p.y)/max(.001,r.y);
  vec2 roof=a+d*ceiling;
  if(abs(roof.y)<width && roof.x>94. && roof.x<140.) {
    vec2 ends=mix(south,north,.5+.5*roof.y/width);
    col=light*.18*(roof.x<ends.x ? blue : roof.x<ends.y ? green : yellow);
    nearest=ceiling;
  }
  for(int i=0;i<2;i++){
    float skew=(north[i]-south[i])/(2.*width);
    vec2 q=vec2(a.x-(north[i]+south[i])*.5-skew*a.y,a.y);
    vec2 v=vec2(d.x-skew*d.y,d.y);
    vec2 box=vec2(.82,width);
    float gap=length(max(abs(q)-box-vec2(.41,.5),0.));
    pool*=.54+.46*smoothstep(0.,1.25,gap);
    vec2 inv=mix(vec2(-1.),vec2(1.),step(vec2(0.),v))/max(abs(v),vec2(.0001));
    vec2 lo=(-box-q)*inv, hi=(box-q)*inv, enter=min(lo,hi), leave=max(lo,hi);
    float t=max(enter.x,enter.y);
    if(t<=0. || t>=nearest || t>min(leave.x,leave.y)) continue;
    float y=p.y+t*r.y;
    if(y>24.5) continue;
    vec3 wall=i==0 ? (v.x>0. ? blue : green) : (v.x>0. ? green : yellow);
    float stone=enter.y>enter.x ? 1. : 1.-smoothstep(14.5,14.8,y)+smoothstep(20.6,21.1,y);
    col=light*mix(wall*.42,vec3(.34,.31,.26),stone);
    nearest=t;
  }
  if(nearest<1e4) glint*=1.-reach;
  deep=mix(deep,pool*light,reach);
  sky=mix(sky,col,reach);
}`;

// Two short links over Henley share the same street name.
const isViaduct = ([p, , , name]) => name === 'Clinch Avenue' && station(p.at(-3) / 10, p.at(-2) / 10) > 204;

function profile(d) {
  const rows = [];
  for (let i = 0; i < d.length; i += 3) rows.push([station(d[i] / 10, d[i + 1] / 10), d[i + 2] / 10]);
  const road = u => {
    const i = Math.max(1, rows.findIndex(q => q[0] >= u));
    const [a, h] = rows[i - 1], [b, k] = rows[i];
    return mix(h, k, (u - a) / (b - a));
  };
  return { road, rows: rows.filter(([u]) => u > 46 && u < 204) };
}

// The existing deck still carries all the lane paint. Only trim the
// outside edges, blending them back into the approaches over two segments.
export function clinchDeck(dk) {
  if (!isViaduct(dk.src)) return;
  const u = dk.P.map(([x, , z]) => station(x, z));
  for (let i = 0; i < u.length; i++) {
    const [x, , z] = dk.P[i], t = centre(u[i]) - cross(x, z);
    const f = Math.max(0, Math.min(1, (u[i] - 36) / 12, (213.5 - u[i]) / 12));
    dk.lo[i] = mix(dk.lo[i], t - 8, f);
    dk.hi[i] = mix(dk.hi[i], t + 8, f);
  }
  return i => u[i] > 46 && u[i + 1] < 204;
}

// The single globes stand on alternate pier heads, staggered across
// the roadway. Keep the renderer and street-light atlas in agreement.
const standards = [
  [60.62, 1, 28.94], [93.64, 1, 29.2], [124.6, 1, 29.2], [153.9, 1, 29.2], [182.94, 1, 29.12],
  [81.68, -1, 29.1], [113.28, -1, 29.2], [141.5, -1, 29.2], [169, -1, 29.2], [199.35, -1, 28.9]
];
export const CLINCH_LAMPS = standards.map(([u, k, y]) => {
  const [x, z] = at(u, k * half);
  return [x, y, z];
});
export function clinchLamp(x, y, z) {
  const u = station(x, z);
  return u > 48 && u < 201 && y > 22.6 && y < 23.6 && Math.abs(Math.abs(cross(x, z)) - 7.55) < .32;
}

function sidewalks(rows, draw) {
  for (const k of sides) for (let i = 1; i < rows.length; i++) {
    const [a, h] = rows[i - 1], [b, l] = rows[i];
    draw(k, a, b, h + .13, l + .13);
  }
}

export function clinchWalk(W) {
  const src = W.city.decks.find(isViaduct);
  const decks = [], fences = [];
  if (!src) return [decks, fences];
  const { road, rows } = profile(src[0]);
  // Both walks already have mapped decks. Fill the corner between the
  // curved approach and the convention centre's upper terrace.
  const entry = (a, b, t) => {
    const [x, z] = at(a - .05, (-8 - t) / 2), [x1, z1] = at(b + .05, (-8 - t) / 2);
    decks.push([x, road(a) + .13, z, x1, road(b) + .13, z1, t - 8 + .04]);
  };
  const middle = (54 + edge) / 2, [x, z] = at(middle, -8), [a, b] = at(middle, -end);
  decks.push([x, terrace(-8), z, a, terrace(-end), b, edge - 54]);
  const rail = (u, t, v, q) => fences.push([...at(u, t), ...at(v, q), Math.min(road(u), road(v)), 1.51]);
  for (const k of sides) {
    const piers = k > 0 ? north : south;
    for (let i = k > 0 ? 0 : 1; i < piers.length - 1; i++) rail(piers[i], k * half, piers[i + 1], k * half);
  }
  for (let i = 1; i < ramp.length; i++) {
    const [a, v] = ramp[i - 1], [b, w] = ramp[i];
    // Narrow rectangles follow the curve right to the guardrail.
    const count = Math.ceil((v - w) / .55);
    for (let j = 0; j < count; j++)
      entry(mix(a, b, j / count), mix(a, b, (j + 1) / count), mix(v, w, j / count));
    rail(a, -v, b, -w);
  }
  rail(edge, -bend, edge, -end);

  fences.push([...at(marker[0] - .38, marker[1]), ...at(marker[0] + .38, marker[1]), 15, 7.45]);
  for (let i = 1; i < shore.length; i++)
    decks.push(edgeDeck(...shore[i - 1], ...shore[i], -5.6, grade));
  steps((t, q, u, v, a, b, h) => {
    decks.push(edgeDeck(u, t, v, q, Math.min(a - u, b - v), h));
  });
  rail(rows[0][0], half, north[0], half);
  for (const k of sides) rail(k > 0 ? north.at(-1) : south.at(-1), half * k, rows.at(-1)[0], half * k);
  // A solid wall across the deck's underside, with a clear passage
  // for World's Fair Park Drive between the seventh and eighth walls.
  for (let i = 0; i < north.length; i++) for (const k of sides) {
    fences.push([...at(north[i] + k * .8, under), ...at(south[i] + k * .8, -under), 13, 7.2]);
  }
  return [decks, fences];
}

function piers(G, road) {
  for (let i = 0; i < north.length; i++) {
    const a = south[i], b = north[i], lake = i === 3 || i === 4, y = lake ? 13.32 : 12.9;
    const h = road(a) - 3.07, j = road(b) - 3.07;
    const ring = (w, d, lo, hi) => [
      P(a - w, -d, lo), P(a + w, -d, lo), P(b + w, d, hi), P(b - w, d, hi)
    ];
    const skirt = (q, r, painted = false) => {
      for (let n = 0; n < 4; n++) {
        const m = (n + 1) % 4;
        const color = painted && (n === 1 ? vault[i] : n === 3 && vault[i - 1]);
        G.set(color || concrete, .83, 0, color ? .13 : 0, color ? 5 : 15).quad(q[n], q[m], r[m], r[n]);
      }
    };
    const base = lake ? 14.16 : y;
    if (base > y) {
      skirt(ring(1.23, under + .5, y, y), ring(1.23, under + .5, base, base));
      skirt(ring(1.23, under + .5, base, base), ring(.82, under, base + .55, base + .55));
    }
    skirt(ring(.82, under, base > y ? base + .55 : y, base > y ? base + .55 : y), ring(.74, under, h - .22, j - .22), true);
    skirt(ring(.74, under, h - .22, j - .22), ring(.87, under + .07, h - .16, j - .16), true);
    skirt(ring(.87, under + .07, h - .16, j - .16), ring(.87, under + .07, h + .16, j + .16), true);
    skirt(ring(.87, under + .07, h + .16, j + .16), ring(.74, under, h + .16, j + .16), true);
    skirt(ring(.74, under, h + .16, j + .16), ring(.74, under, h + .47, j + .47), true);
    skirt(ring(.74, under, h + .47, j + .47), ring(.74, under, h + 2.78, j + 2.78));
    for (const k of sides) {
      const u = k > 0 ? b : a, t = k * (under + .028), top = road(u);
      G.set(cap, .87, 0, 0, 15).quad(P(u - .73, t, top - 2.6), P(u + .73, t, top - 2.6),
        P(u + .48, t, top - 1.83), P(u - .48, t, top - 1.83));
      for (let n = 0; n < 4; n++) {
        G.set(sill, .8, 0, 0, 15).box(...P(u, k * (under + .1 * n), top - .99 + .16 * n), .47, .175, .17 + .17 * n);
      }
    }
  }
}

function arches(G, road) {
  // Each coloured vault joins the two long, skewed walls under it.
  for (let i = 0; i < south.length - 1; i++) {
    const slice = (ends, k, t) => {
      const a = ends[i] + .74, b = ends[i + 1] - .74, u = mix(a, b, t);
      const h = road(u), y = h - 2.6 + 1.78 * Math.pow(4 * t * (1 - t), .82);
      const point = (v, dy) => P(u, v * k, y + dy);
      return [point(under, 0), point(under + .024, .22), P(u, under * k, h - .28)];
    };
    let prev;
    for (let n = 0; n <= 24; n++) {
      const curr = [slice(south, -1, n / 24), slice(north, 1, n / 24)];
      if (prev) {
        G.set(vault[i], .82, 0, .105, 5).quad(prev[0][0], curr[0][0], curr[1][0], prev[1][0]);
        for (let j = 0; j < 2; j++) {
          const [a, b, q] = prev[j], [d, e, r] = curr[j];
          G.set(sill, .86, 0, 0, 15).quad(a, d, e, b);
          G.set(concrete, .89, 0, 0, 15).quad(b, e, r, q);
          // Small lights line the arch immediately behind its stone fascia.
          const bulb = (p, v = .07) => [p[0], p[1] - .046, p[2] + (j ? -v : v)];
          G.set('#605e56').bar(bulb(a), bulb(d), .019, 4, 1, true);
          G.set('#e3dac5', .48, .05, -.3).sph(...bulb(d), .047, 5, 3);
        }
      }
      prev = curr;
    }
  }
}

function walkway(G, road, rows) {
  sidewalks(rows, (k, a, b, h, l) => {
    const A = (t, d) => P(a, k * t, h + d), B = (t, d) => P(b, k * t, l + d);
    G.set('#a99f93', .81, 0, 0, 5).quad(A(curb, 0), B(curb, 0), B(8.06, 0), A(8.06, 0));
    G.set(concrete, .83, 0, 0, 15).quad(A(curb, -.14), B(curb, -.14), B(curb, 0), A(curb, 0));
    G.quad(A(8.06, -.45), B(8.06, -.45), B(8.06, 0), A(8.06, 0));
    G.set('#776f65', .87, 0, 0, 15).quad(A(under, -.45), B(under, -.45), B(8.06, -.45), A(8.06, -.45));
    if (k === 1) G.quad(A(-under, -.45), B(-under, -.45), B(under, -.45), A(under, -.45));
  });
  const rail = (a, b, t, q, level = u => road(u) + .13) => {
    const floor = (u, v, h) => P(u, v, level(u, v) + h);
    G.set('#acaeac', .49, .27);
    for (const dy of [.09, 1.03]) G.bar(floor(a, t, dy), floor(b, q, dy), .055, 5, 1, true);
    const n = Math.ceil(Math.hypot(b - a, q - t) / .21);
    for (let j = 0; j < n; j++) {
      const f = j / n;
      G.box(...floor(mix(a, b, f), mix(t, q, f), .55), .042, 1.02, .042);
    }
  };
  rail(rows[0][0], north[0], half, half);
  for (const k of sides) rail(k > 0 ? north.at(-1) : south.at(-1), rows.at(-1)[0], k * half, k * half);
  // The one-in-fifty slope up to the convention centre has a retaining
  // wall above the Sunsphere court. The terrain smooths out its 4.7 m drop.
  const top = (u, t) => P(u, -t, t === 8.06 ? road(u) + .13 : terrace(-t)), low = (u, t) => P(u, -t, 17.2);
  G.set('#aaa498', .86, 0, 0, 5);
  for (const [t, q] of [[8.06, bend], [bend, end]]) {
    G.quad(top(54, t), top(edge, t), top(edge, q), top(54, q))
      .quad(top(edge, t), low(edge, t), low(edge, q), top(edge, q));
  }
  G.quad(top(54, end), top(edge, end), low(edge, end), low(54, end));
  rail(edge, edge, -end, -bend, (_, t) => terrace(t));

  // The south sidewalk flares out to the convention centre and stair.
  for (let i = 1; i < ramp.length; i++) {
    const [a, v] = ramp[i - 1], [b, w] = ramp[i];
    const A = (t, d) => P(a, -t, road(a) + d), B = (t, d) => P(b, -t, road(b) + d);
    G.set('#b2a89d', .86, 0, 0, 15).quad(A(8.06, .13), B(8.06, .13), B(w, .13), A(v, .13))
      .quad(A(v, .13), B(w, .13), B(w, -1.55), A(v, -1.55))
      .quad(A(8, -1.55), B(8, -1.55), B(w, -1.55), A(v, -1.55));
    // Fine joints across the pale, form-lined concrete on the curve.
    G.set('#867b70').bar(A(v + .016, -.68), B(w + .016, -.68), .015, 4, 1, true);
    rail(a, b, -v, -w);
  }
}

// Recessed quatrefoils alternate with the short ribs along the parapets.
// A shallow folded border catches the light on the lower half of each lobe.
function relief(G, u, v, y, w, k) {
  const point = (angle, r, d) => {
    const radius = (.253 + .048 * Math.cos(4 * angle)) * r;
    return P(u + w * radius * Math.cos(angle), v + d * k, y + radius * Math.sin(angle));
  };
  const n = 24;
  let a = point(0, 1, 0), b = point(0, .8, .017);
  for (let j = 1; j <= n; j++) {
    const t = j * 2 * Math.PI / n, p = point(t, 1, 0), q = point(t, .8, .017);
    G.set(j <= n / 2 ? '#706251' : '#c6b5a0').quad(a, p, q, b);
    a = p; b = q;
  }
}

function parapet(G, road, k, piers) {
  const at = (u, y, v = 0) => P(u, k * (half + v), road(u) + y);
  const beam = (a, b, dh, h, d, color) => {
    const px = at(a, dh), qx = at(b, dh);
    const dx = b - a, dz = qx[2] - px[2];
    G.set(color, .85, 0, 0, 15).box(...at((a + b) / 2, dh), Math.hypot(dx, dz) + .012, h, d,
      0, -Math.atan2(dz, dx), Math.atan2(qx[1] - px[1], dx));
  };
  const start = k > 0 ? 0 : 1;
  for (let i = start; i < piers.length; i++) {
    const u = piers[i];
    G.set(cap, .86, 0, 0, 15).box(...at(u, .71), 1.08, 1.18, .53);
    G.set(sill, .76).box(...at(u, 1.27), 1.13, .095, .62).box(...at(u, .22), 1.11, .23, .59);
    relief(G, u, k * (half + .28), road(u) + .76, 1, k);
    if (i === start) continue;
    const a = piers[i - 1] + .525, b = u - .525;
    const n = Math.round((b - a) / 1.04), w = (b - a) / n;
    beam(a, b, .62, .97, .315, cap);
    beam(a, b, 1.084, .124, .4, sill);
    beam(a, b, .195, .134, .392, sill);
    for (let j = 0; j < n; j++) {
      const x = a + w * (j + .5);
      G.set('#a69986', .86, 0, 0, 15).box(...at(x - w / 2, .651), .107, .821, .374);
      relief(G, x, k * (half + .179), road(x) + .641, Math.min(1.15, w), k);
    }
  }
}

function lighting(G, road) {
  for (const [u, k, y] of standards) {
    const bottom = road(u) + 1.28, h = y - bottom, point = (dx, dy, t = 0) => P(u + dx, k * half + t, y + dy);
    G.push(...P(u, k * half, bottom));
    G.set('#292d31', .46, .49).lathe([[.24, 0], [.24, .09], [.16, .15], [.115, .35], [.084, .68],
      [.06, h - .56], [.096, h - .42], [.157, h - .39], [.174, h - .29]], 8);
    G.set('#dadbc9', .31, .05, -.52).lathe([[.174, h - .29], [.199, h - .26], [.226, h + .12], [.217, h + .14]], 10);
    G.set('#24292d', .42, .47).lathe([[.24, h + .135], [.24, h + .19], [.19, h + .2], [.104, h + .32], [.03, h + .35], [.005, h + .48]], 10);
    G.pop();
    for (const dy of [-1.03, -2.82]) G.set('#393b3c', .45, .46).bar(point(0, dy), point(0, dy, -k * .79), .023, 5);
    G.set('#293451', .86, 0, 0, 14).box(...point(0, -1.92, -k * .45), .029, 1.76, .624);
    for (const dx of sides) {
      G.set('#a98c54').box(...point(dx * .026, -1.37, -k * .45), .021, .45, .44, .785);
      for (const dy of [-2.2, -2.36, -2.56]) G.set('#c8c4b8').box(...point(dx * .026, dy, -k * .45), .021, .051, .45);
    }
  }
}

// The 4 m terrain grid softens the vertical face at the waterline.
// These points follow the same mapped shore as the lake, in bridge axes.
const shore = [[118.9, -31], [117.5, -24.31], [107.38, -9.91], [104.98, -2.06], [105.16, 6.83], [107.05, 11.54]];
const grade = 15.16;

// Bank vegetation follows the terrain slope. The vertical curb and
// concrete paving replace that slope beside the convention centre.
export function onClinchPromenade(x, z) {
  const u = station(x, z), t = cross(x, z) - centre(u);
  if (u < 98 || u > shore[0][0] || t < shore[0][1] || t > shore.at(-1)[1]) return false;
  for (let i = 1; i < shore.length; i++) {
    const [a, v] = shore[i - 1], [b, w] = shore[i];
    if (t <= w) return u <= mix(a, b, (t - v) / (w - v));
  }
  return false;
}

// Approximate the skew shore strips with rectangular walking surfaces.
// Project the paving depth onto each edge's normal. Extend the ends so
// that adjacent pieces meet, including after walk.js rounds to centimetres.
function edgeDeck(u, t, v, q, depth, y) {
  const [x, z] = at(u, t), [a, b] = at(v, q), [p, r] = at(u + depth, t);
  const l = Math.hypot(a - x, b - z), dx = (a - x) / l, dz = (b - z) / l;
  const w = p - x, h = r - z, e = Math.abs(w * dx + h * dz) / 2 + .015;
  return [x + w / 2 - dx * e, y, z + h / 2 - dz * e, a + w / 2 + dx * e, y, b + h / 2 + dz * e,
    Math.abs(w * dz - h * dx) + .03];
}

const plazaY = (W, u, t) => Math.max(grade, W.groundAt(...at(u, t)) + .045);
// Three low treads follow the arc of the far shore under the yellow span.
const treads = [[-.04, 14.74], [.34, 14.91], [.72, 15.08], [1.1, 15.25]];
function steps(draw) {
  const u = t => 135.23 - .0182 * t * t;
  for (let t = -15; t < 12; t += 3) {
    const q = t + 3;
    for (let i = 0; i < treads.length; i++) {
      const [d, h] = treads[i], last = i === treads.length - 1;
      draw(t, q, u(t) + d, u(q) + d, last ? 143 : u(t) + d + .38, last ? 143 : u(q) + d + .38, h, i ? h - .17 : 13.4);
    }
  }
}

function promenade(G, W) {
  const floor = (u, t, d = 0) => P(u, t, plazaY(W, u, t) + d);
  const pavement = '#a4a19d';
  // The concrete continues under the purple and blue spans. Keep its
  // upper face just above the sloping terrain farther back from the pond.
  for (let i = 1; i < shore.length; i++) {
    const [u, t] = shore[i - 1], [v, q] = shore[i];
    const m = Math.ceil((q - t) / 1.3), n = 30;
    const point = (j, k) => {
      const d = mix(t, q, j / m), right = mix(u, v, j / m);
      const left = Math.max(70.5, 74.5 + .32 * d);
      return floor(mix(left, right, k / n), d);
    };
    G.set(pavement, .82, 0, 0, 5);
    for (let j = 0; j < m; j++) for (let k = 0; k < n; k++)
      G.quad(point(j, k), point(j + 1, k), point(j + 1, k + 1), point(j, k + 1));
    G.set('#ada89e', .91, 0, 0, 15).quad(floor(u, t, .135), floor(v, q, .135), P(v, q, 13.4), P(u, t, 13.4));
    G.set('#c4bfb5', .86).quad(floor(u, t, .135), floor(v, q, .135), floor(v - .25, q, .135), floor(u - .25, t, .135))
      .quad(floor(u - .25, t, .135), floor(v - .25, q, .135), floor(v - .25, q, -.2), floor(u - .25, t, -.2));
  }

  for (const [u, t] of [shore[0], shore.at(-1)]) {
    G.set('#a9a399', .86, 0, 0, 15).quad(floor(u, t), floor(u - 4, t), P(u - 4, t, 13.4), P(u, t, 13.4));
    G.quad(floor(u, t), floor(u, t, .135), floor(u - .25, t, .135), floor(u - .25, t));
  }
  steps((t, q, u, v, a, b, h, low) => {
    G.set('#847f76', .91, 0, 0, 15).quad(P(u, t, low), P(v, q, low), P(v, q, h), P(u, t, h));
    G.set('#b5afa2', .91, 0, 0, 15).quad(P(u, t, h), P(v, q, h), P(b, q, h), P(a, t, h));
    for (const [x, y, d] of [[u, a, t], [v, b, q]]) if (d === -15 || d === 12)
      G.quad(P(x, d, h), P(y, d, h), P(y, d, 13.4), P(x, d, 13.4));
  });

  // Aggregate bands concentric with the Sunsphere and radial saw cuts.
  const radial = (r, a, d) => floor(85.53 + r * Math.cos(a), -35.17 + r * Math.sin(a), d);
  for (const r of [18.1, 22.1, 26.25]) {
    G.set('#78746e', .9, 0, 0, 5);
    for (let j = 0; j < 56; j++) {
      const a = .25 + j * .032, b = a + .032;
      G.quad(radial(r - .21, a, .02), radial(r - .21, b, .02), radial(r + .21, b, .02), radial(r + .21, a, .02));
    }
  }
  G.set('#797671', .9);
  for (let j = 0; j <= 13; j++) {
    const a = .28 + j * .135;
    for (let r = 15; r < 29; r++) {
      G.quad(radial(r, a - .0006, .013), radial(r + 1, a - .0006, .013), radial(r + 1, a + .0006, .013), radial(r, a + .0006, .013));
    }
  }

  // Short silver bollards tight to the walls. The passage stays open.
  for (const [u, t] of [[79.66, -4.3], [96.42, -4.37], [95.33, -1.37], [93.1, 5.22], [139.18, 2.6]]) {
    G.push(...floor(u, t)).set('#c2c3c3', .47, .46).cyl(0, .34, 0, .102, .91, 10, 1, 0, 0, 0, true)
      .set('#50585f', .46, .5).cyl(0, .85, 0, .104, .11, 10, 1, 0, 0, 0, true)
      .set('#aaaeb0', .44, .46).dome(0, .9, 0, .104, 10, 3, .67).pop();
  }
  // White park direction post with a fan of rods above the six blades.
  G.push(...floor(108.9, -21.6), 0, .41);
  G.set('#8a2441').box(0, .028, 0, .32, .066, .32).cyl(0, .21, 0, .1, .34);
  G.set('#d3d5d3', .57, .23).cyl(0, 1.53, 0, .056, 2.39);
  for (let i = -2; i <= 2; i++) G.bar([0, 2.69, 0], [.16 * i, 3.39, 0], .013, 4);
  for (let j = 0; j < 3; j++) for (const k of sides)
    G.set('#cbd5da').box(.5 * k, 2.16 + .17 * j, 0, .92, .149, .044)
      .set('#283c50').box(.88 * k, 2.16 + .17 * j, 0, .058, .058, .052, 0, 0, .785);
  G.pop();
  // Narrow black framed notices between the plaza and the pond.
  for (const [u, t, angle] of [[103.65, -13, -.71], [110.35, -22.93, -1.05]]) {
    G.push(...floor(u, t), 0, angle);
    for (const k of sides) G.set('#1d2224', .59, .27).cyl(k * .54, .56, 0, .046, 1.18, 7).sph(k * .54, 1.18, 0, .062, 6, 4);
    G.box(0, .76, 0, 1.12, .59, .041).set('#c5c3b6').box(0, .76, 0, .96, .52, .057).pop();
  }
}

// The traffic island north of Clinch has a clipped crown over dark mulch,
// a concrete ring and a low curb. Its through lane curves round the south
// side before turning away towards the lawn, with two narrow yellow lines.
function island(G, W) {
  const center = [-278.94, 42.98];
  const surface = (x, z, dy) => [station(x, z), W.groundAt(x, z) + dy, cross(x, z)];
  const point = (r, a, dy) => {
    const x = center[0] + r * Math.cos(.433 - a), z = center[1] - r * Math.sin(.433 - a);
    return surface(x, z, dy);
  };
  const yellow = '#f5b52f';
  const strip = (a, b, r, h, q, y) => G.quad(point(r, a, h), point(r, b, h), point(q, b, y), point(q, a, y));
  for (let i = 0; i < 48; i++) {
    const a = i * Math.PI / 24, b = a + Math.PI / 24;
    G.set('#413927', .9, 0, 0, 5).tri(point(0, a, .38), point(4.27, b, .18), point(4.27, a, .18));
    if (i % 2) G.set(i % 4 === 1 ? '#455627' : '#384726').sph(...point(3.42 + .26 * Math.sin(7 * i), a, .24), .64, 6, 4, .56);
    G.set('#aca89d', .88, 0, 0, 15);
    strip(a, b, 4.27, .18, 5.92, .115);
    strip(a, b, 5.92, .115, 5.94, .152);
    strip(a, b, 5.94, .152, 6.1, .152);
    G.set('#837c70');
    strip(a, b, 6.1, .152, 6.1, .035);
    G.set('#47453e');
    strip(a, b, 6.1, .035, 6.16, -.06);
  }
  // The curb and double yellow were measured in the view looking
  // from the circle towards the convention centre marker.
  for (let i = 0; i < 50; i++) {
    const a = .42 + .041 * i, b = a + .041;
    G.set(yellow, .79, 0, 0, 5);
    for (const r of [13.42, 13.73]) strip(a, b, r, .068, r + .105, .068);
    strip(a, b, 17.04, -.05, 17.04, .118);
    strip(a, b, 17.04, .118, 17.2, .118);
    G.set('#aaa598', .91, 0, 0, 15);
    strip(a, b, 17.2, .118, 18.72, .068);
  }

  // The view approaching from the north shows a second painted curb
  // and a pair of yellow lines bending west towards the zebra crossing.
  function edge(z, dx, dy) {
    const q = z - 16, x = -277.41 + q * (.23 + .0314 * q);
    return surface(x + dx, z, dy * Math.min(1, z - 13, 26 - z) + Math.min(0, dy));
  }
  for (let i = 0; i < 26; i++) {
    const a = 13 + i / 2, b = a + .5;
    const band = (d, h, e, k) => G.quad(edge(a, d, h), edge(b, d, h), edge(b, e, k), edge(a, e, k));
    G.set('#a9a698', .88, 0, 0, 15);
    band(-.21, -.055, -.21, .105);
    band(-.21, .105, 0, .118);
    G.set(yellow, .79, 0, 0, 5);
    band(0, .118, .16, .118);
    G.set('#aaa598', .91, 0, 0, 15);
    band(.16, .118, 1.78, .036);
    band(1.78, .036, 1.9, -.035);
  }
  const bend = new T.CubicBezierCurve(new T.Vector2(-282.57, 23.64), new T.Vector2(-283.04, 29.9),
    new T.Vector2(-286.69, 37.2), new T.Vector2(-292.3, 42.6));
  function stripe(t, d) {
    const { x, y } = bend.getPoint(t), n = bend.getTangent(t);
    return surface(x + n.y * d, y - n.x * d, .068);
  }
  G.set(yellow, .79, 0, 0, 5);
  for (let i = 0; i < 32; i++) for (const d of [-.205, .1]) {
    const a = i / 32, b = (i + 1) / 32;
    G.quad(stripe(a, d), stripe(b, d), stripe(b, d + .105), stripe(a, d + .105));
  }
  crossing(G, surface(-297.6, 42.4, 0));
}

// Fluorescent diamond and down-left arrow beside the crosswalk.
function crossing(G, base) {
  const black = '#191e20';
  G.push(...base, 0, -1.55).set('#adb0aa', .55, .36).box(0, 1.37, 0, .077, 2.86, .053);
  for (const [z, d, color] of [[.04, 0, black], [.055, .044, '#e1ea25']]) {
    G.set(color).box(0, 2.86, z, .765 - d, .765 - d, .016, 0, 0, Math.PI / 4)
      .box(0, 2.16, z, .65 - d, .3 - d, .016);
  }
  G.set(black).sph(-.08, 3.13, .075, .043, 7, 5);
  const line = (x, y, u, v, r) => G.bar([x, y, .076], [u, v, .076], r, 6);
  line(-.046, 3.06, -.01, 2.84, .059);
  line(-.04, 3.02, -.21, 2.91, .025);
  line(-.05, 3.046, .11, 2.976, .026);
  line(.1, 2.98, .117, 2.86, .024);
  line(0, 2.87, .112, 2.61, .035);
  line(-.02, 2.87, -.133, 2.6, .035);
  line(-.08, 2.13, .11, 2.23, .035);
  G.tri([-.17, 2.07, .084], [-.075, 2.24, .084], [-.008, 2.096, .084]).pop();
}

function wayfinding(G) {
  // Surveyed convention centre marker north of the blue span.
  G.push(...P(...marker, 0)).set('#8e8a84', .8, 0, 0, 15).box(0, 15.6, 0, .79, 1.18, .79)
    .set('#862030').box(0, 16.215, 0, .79, .058, .79).box(0, 22.25, 0, .79, .055, .79)
    .set('#d5d9df').box(0, 19.23, 0, .785, 5.98, .785).box(0, 22.36, 0, .798, .17, .798).pop();
  G.set('#bdbec2').box(...P(98.67, -7.11, 16.23), .54, 2.2, .22);
}

function lettering(mesh, W) {
  const panel = (name, material, width, height, p, yaw, horizontal = false) => {
    const face = new T.Mesh(new T.PlaneGeometry(width, height), material);
    face.name = name;
    face.position.set(...p);
    face.rotation.set(horizontal ? -Math.PI / 2 : 0, yaw, 0, 'YXZ');
    face.receiveShadow = true;
    mesh.add(face);
  };
  const center = paintSign(160, 1200, '#d5d9df', p => {
    p.translate(80, 600); p.rotate(-Math.PI / 2);
    p.fillStyle = '#264270'; p.font = '97px Georgia, serif';
    p.fillText('Knoxville Convention Center', 0, 0, 1110);
  }, .04);
  for (const k of [0, 1]) {
    const point = P(...marker, 19.23);
    point[k * 2] += k ? .405 : -.405;
    panel('knoxville_convention_center_pylon', center, .784, 5.98, point, k ? 0 : -Math.PI / 2);
  }
  const rules = paintSign(208, 842, '#d5d7da', p => {
    p.fillStyle = '#253452'; p.font = '23px Georgia, serif';
    p.fillText('World’s Fair Park', 104, 43);
    p.font = '16px sans-serif';
    for (const [i, line] of ['For the enjoyment of all', 'please observe the', 'following rules'].entries())
      p.fillText(line, 104, 91 + 21 * i);
    p.fillStyle = '#872936'; p.fillRect(0, 169, 208, 12);
    p.fillStyle = '#554174'; p.fillRect(7, 191, 194, 280);
    p.fillStyle = '#f1ede7'; p.font = 'bold 19px Georgia, serif'; p.fillText('WORLD’S FAIR PARK', 104, 215, 184);
    p.font = '13px sans-serif';
    for (const [i, line] of ['PARK HOURS: 6 AM UNTIL MIDNIGHT', 'No skateboarding', 'No littering', 'No pets allowed in the fountain area'].entries())
      p.fillText(line, 104, 241 + 53 * i, 183);
    p.fillStyle = '#333a46'; p.font = '16px sans-serif';
    p.fillText('Park Hours', 104, 596);
    p.fillText('6:00 a.m. to Midnight', 104, 621);
  }, .03);
  panel('worlds_fair_park_hours', rules, .54, 2.2, P(98.67, -7.23, 16.23), Math.PI);
  const fire = paintSign(420, 192, '#393c40', p => {
    p.font = 'bold 83px sans-serif'; p.fillStyle = '#efece6';
    p.fillText('NO PARKING', 210, 54, 380); p.fillText('FIRE LANE', 210, 142, 380);
  }, .01);
  panel('sunsphere_fire_lane', fire, 2.12, .92, P(95.75, -18.15, plazaY(W, 95.75, -18.15) + .025), -1.07, true);
}

export function viaduct(W, add) {
  const src = W.city.decks.find(isViaduct);
  if (!src) return;
  const { road, rows } = profile(src[0]), G = new Geo();
  piers(G, road);
  arches(G, road);
  walkway(G, road, rows);
  parapet(G, road, 1, north);
  parapet(G, road, -1, south);
  lighting(G, road);
  promenade(G, W);
  island(G, W);
  wayfinding(G);
  const mesh = add(G, X, 0, Z, yaw);
  mesh.name = 'clinch_avenue_viaduct';
  mesh.material = lit();
  lettering(mesh, W);
}
