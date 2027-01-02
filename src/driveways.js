// Where driveways, alleys and parking lots cut the curb.
// pipeline/2j_driveways.py finds each place and writes it into city.dat as
// `drives`. roadPaint() in land.js draws them over the curb and the walk.
// references/sidewalks.md says what was measured and what is estimated.
import { sidewalk } from './curbs.js';
import { pavingAt, pavings } from './sidewalks.js';
import { DRIVES, offLine } from './railDrives.js';

export const KIND = { apron: 0, end: 1, mouth: 2 };
const FLARE = .9;                 // how much wider an apron is at the curb
const MARGIN = .3;                // room around the shape for its soft edge

const linear = hex => [1, 3, 5].map(i => Math.pow(parseInt(hex.slice(i, i + 2), 16) / 255, 2.2));

// The driveways of a city in meters. x, z is on the curb and nx, nz points away
// from the street. width is between the flared sides, depth from the curb back.
export function readDriveways(city) {
  return (city.drives ?? []).map(([x10, z10, nx, nz, w, kind, road]) => {
    const l = Math.hypot(nx, nz), r = city.roads[road];
    const d = { x: x10 / 10, z: z10 / 10, nx: nx / l, nz: nz / l, width: w / 10, kind, road };
    // where curbs.js moves the curb into the street, follow it
    for (let i = 0; i < 30 && sidewalk(d.x, d.z) > 0; i++) { d.x -= d.nx * .2; d.z -= d.nz * .2; }
    const found = pavingAt(r[3], r[2], d.x, d.z, d.nx, d.nz), walk = pavings[found?.[0] ?? 'worn'];
    // the driveway of a brick or a colored walk is plain concrete
    d.tone = linear(walk.pattern ? '#b1aba2' : walk.tone);
    d.age = walk.age;
    d.depth = kind === KIND.apron ? Math.min(1.8, Math.max(1.2, walk.lot * .75 || 1.5)) : kind === KIND.end ? 2.5 : 3;
    // The new field entrance on Blackstock has an 8 m asphalt drive
    // behind a much wider concrete apron spanning the sidewalk.
    if (x10 === -9483 && z10 === -2410) {
      d.x += .82 * d.nz;
      d.z -= .82 * d.nx;
      d.width = 15.6;
      d.depth = 2.87;
      d.age = .05;
      d.tone = linear('#cecac3');
    }
    return d;
  });
}

// Whether a single quad lies on the ground: at most 4 cm under it or 8 cm over
function flat(groundAt, world, half, front, back) {
  const h = (i, k) => groundAt(...world(-half + half * 2 * i, front + (back - front) * k)), corners = [h(0, 0), h(1, 0), h(0, 1), h(1, 1)];
  for (let i = 0; i <= 8; i++) for (let k = 0; k <= 4; k++) {
    const a = i / 8, b = k / 4, [p, q, r, t] = corners;
    // the quad is split from the first corner to the last
    const y = a > b ? p + (q - p) * a + (t - q) * b : p + (r - p) * b + (t - r) * a;
    const over = h(a, b) - y;
    if (over > .04 || over < -.08) return false;
  }
  return true;
}

// vert is that of roadPaint(). The shape itself is cut out in the shader, which
// knows how far each point lies behind the curb.
export function drawDriveways(city, vert, groundAt) {
  for (const { x, z, nx, nz, width, depth, kind, tone, age } of readDriveways(city)) {
    const half = width / 2 + (kind === KIND.apron ? FLARE : kind === KIND.mouth ? depth : 0) + MARGIN;
    // Both walkDepth and the curb map reach 3 m behind a sidewalk.
    // Beyond that a deep apron can repeat as the distance falls again.
    const front = kind === KIND.end ? -width / 2 - MARGIN : -1.2;
    const back = kind === KIND.apron ? Math.min(3, depth + .8) : depth + 1;
    // a point in the street, whose surface carries on through an open end
    const inside = [x - nx * (kind === KIND.end ? width / 2 + 2 : 2), z - nz * (kind === KIND.end ? width / 2 + 2 : 2)];
    const world = (u, v) => [x - nz * u + nx * v, z + nx * u + nz * v];
    // large triangles where the ground is flat enough for them
    const size = flat(groundAt, world, half, front, back) ? 1e3 : 2;
    const cols = Math.ceil(half * 2 / size), rows = Math.ceil((back - front) / size);
    const point = (u, v) => {
      const [px, pz] = world(u, v);
      vert(px, groundAt(px, pz) + .05, pz, [u, v, width / 2, -10], [depth, kind, ...inside], [...tone, age]);
    };
    // Where a track crosses, smaller pieces leave slots for its rails
    const track = Object.values(DRIVES).find(P => offLine(P, x, z) < 6);
    const piece = (u0, v0, u1, v1) => {
      if (track) {
        const reach = Math.hypot(u1 - u0, v1 - v0) / 2, d = Math.abs(offLine(track, ...world((u0 + u1) / 2, (v0 + v1) / 2)) - .7);
        if (reach < .2 ? d < .2 : d < .2 + reach) {
          if (reach < .2) return;
          const u = (u0 + u1) / 2, v = (v0 + v1) / 2;
          for (const [a, b] of [[u0, u], [u, u1]]) for (const [c, e] of [[v0, v], [v, v1]]) piece(a, c, b, e);
          return;
        }
      }
      for (const [u, v] of [[u0, v0], [u1, v0], [u1, v1], [u0, v0], [u1, v1], [u0, v1]]) point(u, v);
    };
    const across = i => -half + half * 2 * i / cols, along = k => front + (back - front) * k / rows;
    for (let i = 0; i < cols; i++) for (let k = 0; k < rows; k++) piece(across(i), along(k), across(i + 1), along(k + 1));
  }
}

// The stretches of a road where a driveway leaves no room to park, by the
// index of the road: { from, to, side }, with 1 for the right side.
export function openings(city) {
  const list = new Map();
  for (const { x, z, nx, nz, width, road } of readDriveways(city)) {
    const p = city.roads[road][0];
    let best = null, s = 0;
    for (let k = 0; k + 3 < p.length; k += 2) {
      const ax = p[k] / 10, az = p[k + 1] / 10, ex = p[k + 2] / 10 - ax, ez = p[k + 3] / 10 - az, l = Math.hypot(ex, ez);
      if (!l) continue;
      const t = Math.max(0, Math.min(1, ((x - ax) * ex + (z - az) * ez) / (l * l)));
      const d = Math.hypot(ax + ex * t - x, az + ez * t - z);
      if (!best || d < best.d) best = { d, s: s + l * t, side: Math.sign(nz * ex - nx * ez) };
      s += l;
    }
    if (!list.has(road)) list.set(road, []);
    list.get(road).push({ from: best.s - width / 2 - FLARE, to: best.s + width / 2 + FLARE, side: best.side });
  }
  return list;
}

// Finds the opening around x, z: { d, u, o }, with u meters along the curb from
// its middle and o meters behind the curb. Null where there is none.
export function drivewayFinder(city) {
  const CELL = 16, grid = new Map(), key = (i, k) => `${i},${k}`;
  for (const d of readDriveways(city)) {
    const i = Math.floor(d.x / CELL), k = Math.floor(d.z / CELL);
    for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) {
      const at = key(i + a, k + b);
      if (!grid.has(at)) grid.set(at, []);
      grid.get(at).push(d);
    }
  }
  return (x, z, room = 0) => {
    for (const d of grid.get(key(Math.floor(x / CELL), Math.floor(z / CELL))) ?? []) {
      const u = (z - d.z) * d.nx - (x - d.x) * d.nz, o = (x - d.x) * d.nx + (z - d.z) * d.nz;
      if (Math.abs(u) < d.width / 2 + room && o > -2.3 && o < d.depth + 1) return { d, u, o };
    }
    return null;
  };
}

// A post, a hydrant or a bench in an opening moves along the curb to the
// nearer side. Everything else stays where it is.
export function besideDriveway(find, x, z) {
  const at = find?.(x, z, .3);
  if (!at) return [x, z];
  const { d, u } = at, by = (u < 0 ? -1 : 1) * (d.width / 2 + FLARE + .3) - u;
  return [x - d.nz * by, z + d.nx * by];
}

// Needs the helpers of land.js and curbs.js, and ov() of roadPaint().
// vA: meters along the curb from the middle, meters behind it, half the width.
// vB: depth, kind and a point in the street. vC: color and age of the concrete.
export const drivewayShader = `
void driveway(vec2 w){
 vec2 uv=(w+1024.)/2048.; float o=max((128.-texture2D(tK,uv).r*255.)*(3./127.),walkDepth(w));
 float u=abs(vA.x), hw=vA.z, D=vB.x, e=max(gW*.6,.02), g=fbm(w*.19); vec3 dim=vec3(mix(.38,1.,texture2D(tS,uv).r));
 if(vB.y>.5){ // asphalt that carries on from the street
  bool end=vB.y<1.5; float r=D-clamp(o,0.,D), lim=end?hw:hw+D-sqrt(max(D*D-r*r,0.));
  float back=end?vA.y:o, a=(1.-smoothstep(lim-e,lim+e,u))*smoothstep(-.6,-.4,o)*(1.-smoothstep(D-.7,D+.3,back+(vn(w*1.7)-.5)*.5));
  if(a<.004) return;
  vec3 c, tone=toneAt(w); float paved=mod(floor(texelFetch(tI,ivec2(vB.zw+1024.),0).g*255.+.5),16.);
  if(paved>9.5) c=mt(2.,w,3.4,.7)*vec3(.34,.327,.302)*(.7+.5*fbm(w*.1))*mix(vec3(1.),tone,.5);
  else c=tar(w,w,vec3(.262,.254,.24))*tone;
  if(!end&&o>.0){ float k=(1.-smoothstep(.16,.16+e*2.,lim-u))*(1.-smoothstep(D*.6,D,o)); c=mix(c,vC.rgb*(.75+.4*vn(w*1.3)),k); }
  ov(c*dim,a); return;
 }
 float lim=hw+${FLARE.toFixed(1)}*(1.-clamp(o/D,0.,1.));
 float a=(1.-smoothstep(lim-e,lim+e,u))*smoothstep(-.14-e,-.14+e,o)*(1.-smoothstep(D-e,D+e,o));
 if(a<.004) return;
 vec3 c=mt(2.,w,3.6,.5)*vC.rgb*mix(1.08,.94,vC.a)*(.86+.28*g);
 c*=1.-.3*vC.a*smoothstep(.55,.8,fbm(w*.7+13.));
 c*=1.-.13*smoothstep(hw,hw*.3,u);                              // tires
 c*=mix(1.,1.07,smoothstep(hw-e,hw+e,u));                       // the sloping sides
 float n=max(1.,floor(hw*2./3.+.5)), j=ln(u-hw,.012)+ln(D-.02-o,.016);
 if(n>1.5) j=max(j,ln((abs(fract(vA.x/(2.*hw)*n+.5*n+.5)-.5))*2.*hw/n,.01)*step(u,hw));
 c*=1.-.42*min(j,1.); c*=1.-.4*ln(o,.02);                       // joints and the lip at the gutter
 gR=.88; ov(c*dim,a);
}`;
