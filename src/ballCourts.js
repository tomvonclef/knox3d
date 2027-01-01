// Two outdoor courts west of Hall of Fame Drive. Across the 2016 USGS
// tile boundary, high-intensity ground returns locate the painted lines
// more closely than the two rounded patches of green in the land map.
// Local z is the long axis. Share one alignment for the paint and hoops.
import { Geo } from './common.js';
import { centres, yaw } from './courtGround.js';

const s = Math.sin(yaw), c = Math.cos(yaw);
const board = 13.1064, rim = 12.73; // 47 ft from centre to baseline, 4 ft back to glass
const axis = [c, s, -s, c].map(v => v.toFixed(8));
// Green Magnet, from the October 2025 aerial. The play equipment stands
// 14 m southeast of the centre. Swings run parallel to the court.
export const schoolCourt = [788.2, -685.5];
export const schoolYaw = Math.PI / 6;
export function playPlacement(x, z, angle) {
  if (Math.hypot(x - schoolCourt[0], z - schoolCourt[1]) > 12) return [x,z,angle];
  return [schoolCourt[0] + 14 * Math.sin(schoolYaw), schoolCourt[1] + 14 * Math.cos(schoolYaw), schoolYaw + Math.PI / 2];
}
const u = Math.cos(schoolYaw).toFixed(8), v = Math.sin(schoolYaw).toFixed(8);
export const courtPaint = `
vec2 schoolFrame(vec2 w) {
  return mat2(${u},${v},-${v},${u}) * (w - vec2(${schoolCourt}));
}
float schoolPad(vec2 p) {
  float ball=min(9.6-abs(p.x),6.5-abs(p.y));
  float play=min(min(p.x+8.,25.-p.x),min(p.y-(p.x<8.6?7.7:10.8),22.-p.y));
  return max(ball,play);
}
vec2 courtFrame(vec2 w) {
  return mat2(${axis}) * (w - vec2(${centres[0]}));
}
// A single paved pad, inset along the toe of the eastern bank, where
// the 4 m grid cannot resolve the step between the slab and the lawn.
float courtPad(vec2 a) {
  return min(min(10.8 - a.x, a.x + 32.), min(17.4 - abs(a.y - .2), 25.65 - a.x - a.y));
}
// The October 2025 NAIP pass resolves the individual color boundaries.
// Work in meters from the east center spot. The two halves meet on a
// slight diagonal. Use straight edges and circular arcs for clean detail
// even when a single source pixel would cover a foot of paving.
vec3 courtColour(vec2 a) {
  float x = a.x, y = a.y + .031 * (a.x + 1.);
  vec3 teal = vec3(.057,.39,.42), mint = vec3(.33,.61,.57);
  vec3 rose = vec3(.54,.158,.166), violet = vec3(.202,.23,.39);
  vec3 grey = vec3(.159,.17,.174), sage = vec3(.258,.311,.229);
  vec3 ivory = vec3(.675,.651,.58), straw = vec3(.724,.599,.318);
  vec3 blush = vec3(.663,.45,.518), peach = vec3(.736,.461,.331);

  // Border strips. The west edge is partly under trees in both views.
  if(x < -27.45) {
    if(y < -7.) return x < -29.25 + .24 * y ? blush : straw;
    return y < -4. ? violet : y < 3. ? mint : straw;
  }
  if(x > 7.62) {
    if(y < -2.1) return x < 9.4 + .08 * y ? straw : peach;
    return y < 3.9 ? blush : y < 5.75 ? violet : y < 12.7 ? mint : peach;
  }
  if(y < -14.326) {
    if(x < -21.6) return x < -25.9 ? violet : ivory;
    if(x < -7.62) return x < -16.5 ? straw : sage;
    return x < 1.85 ? rose : violet;
  }
  if(y > 14.326) {
    if(x < -18.2) return x < -19.2 ? violet : blush;
    if(x < -7.62) return x + y < -1.2 ? rose : peach;
    return x < -2.1 ? teal : sage;
  }

  if(y < 0.) {
    if(x < -21.6) return y < -6.1 ? ivory : teal;
    if(x < -18.2) return rose;
    if(x < -16.5) return mint;
    if(x < -7.62) return length(vec2(x + 21.25, y + 14.35)) < 15.1 ? peach : violet;
    if(x < 1.85) {
      if(y < -9.7) {
        float d = length(vec2(x + 7.6, y + 9.7));
        return d < 7.1 ? ivory : d < 9.35 ? blush : rose;
      }
      if(y < -8.54) return mint;
      return length(vec2(x + 3.05, y)) < 4.12 ? straw : teal;
    }
    return length(max(vec2(x - 1.85, y + 4.), 0.)) < 4.03 ? grey : sage;
  }
  if(x < -18.2) return grey;
  if(x < -7.62) {
    float d = length(vec2(x + 7.62, y));
    if(d < 8.94) return d < 4.36 ? ivory : d < 6.15 ? blush : straw;
    return x < -12.3 ? sage : mint;
  }
  if(x < -1.84) return y < 2.28 ? sage : violet;
  if(x < 6.06) {
    if(y > 11.34) return rose;
    return length(vec2(x - 6.06, min(y - 8.04, 0.))) > 8.03 ? peach : ivory;
  }
  return teal;
}

vec3 courtSurface(vec2 a, vec2 w, float aa) {
  // Two green play surfaces at World's Fair Park. The school has a
  // separate pale court with blue ends and a small centre circle.
  if(w.x<0.) return w.y<0. ? vec3(.24,.29,.21) : vec3(.28,.30,.20);
  if(w.x>750.){
    if(a.y>7.) return vec3(.19,.29,.18);
    vec2 p=abs(a);
    float d=min(length(p)-1.5, length(vec2(p.x-9.6,p.y))-4.7);
    return mix(vec3(.69,.68,.65),vec3(.23,.43,.64),1.-smoothstep(-aa,aa,d));
  }
  vec2 b = mat2(${axis}) * (w - vec2(${centres[1]}));
  vec2 p = abs(abs(a.x) < abs(b.x) ? a : b);
  // Fold both ends about halfway. Distances in meters on a 94 by 50 ft court.
  float edge = min(7.62 - p.x, 14.326 - p.y);
  float key = min(1.829 - p.x, p.y - 8.534);
  float lines = min(abs(edge), min(p.y, abs(key)));
  lines = min(lines, abs(length(p) - 1.829));
  lines = min(lines, abs(length(p - vec2(0., 8.534)) - 1.829));
  lines = min(lines, abs(length(vec2(p.x, min(p.y - ${rim}, 0.))) - 6.02));
  // Filter narrow painted lines for the distant view and the ground bake.
  float band = max(.029, aa);
  float paint = (1. - smoothstep(max(.0, .029 - aa), .029 + band, lines)) * .029 / band;
  return mix(courtColour(a), vec3(.97, .954, .88), paint * smoothstep(-.05 - aa, -.05, edge));
}

// Concrete walks meet the two ends of the courts. The north one turns
// through the trees, the south one leads to the car park by the crossing.
float courtWalk(vec2 p) {
  float d = .87 - sgD(p,vec2(-23.4,-16.4),vec2(-23.4,-23.4));
  d=max(d,1.32-sgD(p,vec2(-26.,-23.1),vec2(15.,-27.4)));
  d=max(d,1.-sgD(p,vec2(15.,-27.4),vec2(10.,-35.4)));
  d=max(d,1.-sgD(p,vec2(10.,-35.4),vec2(9.35,-39.)));
  d=max(d,1.-sgD(p,vec2(9.35,-39.),vec2(10.6,-42.4)));
  d=max(d,1.-sgD(p,vec2(10.6,-42.4),vec2(25.1,-61.6)));
  d=max(d,.88-sgD(p,vec2(16.,-68.),vec2(30.6,-57.8)));
  d=max(d,1.06-sgD(p,vec2(-15.,17.),vec2(-11.95,33.1)));
  d=max(d,1.06-sgD(p,vec2(-11.95,33.1),vec2(9.21,57.9)));
  d=max(d,1.02-sgD(p,vec2(9.21,57.9),vec2(12.5,57.5)));
  return d;
}
`;

export function ballCourts(W, add) {
  const G = new Geo();
  for (const [x, z] of centres) for (const d of [-1, 1]) {
    // Mount the rim 10 ft above the local playing surface. The apron
    // slopes across the court, so calculate each foot separately.
    const height = t => W.groundAt(x + s * d * t, z + c * d * t);
    const origin = height(rim), post = 1.97, base = height(board + post) - origin;
    G.push(x + d * s * board, origin, z + d * c * board, 0, yaw + (d < 0 ? Math.PI : 0));
    G.set('#7e807c', .54, .56).cyl(0, (3 + base) / 2, post, .073, 3.3 - base, 10)
      .bar([0, 3.12, post], [0, 3.49, post - .34], .076, 10)
      .bar([0, 3.49, post - .34], [0, 3.49, .045], .076, 10)
      .set('#545959', .54, .62).cyl(0, base + .02, post, .146, .09);
    for (const side of [-1, 1]) {
      G.bar([0, 2.81, post], [side * .59, 3.24, .045], .029, 6)
        .bar([0, 3.49, post - .5], [side * .59, 3.68, .045], .026, 6)
        .box(side * .59, 3.44, .043, .051, .65, .046);
    }
    G.set('#505856', .44, .41).box(0, 3.37, .016, 1.825, 1.02, .063)
      .set('#d5d6ce', .58).box(0, 3.37, -.02, 1.745, .94, .022)
      .set('#363939').box(0, 3.277, -.036, .61, .46, .016)
      .set('#d5d6ce').box(0, 3.277, -.048, .515, .37, .013)
      .set('#c25025', .55, .41).box(0, 3.015, -.111, .157, .081, .2)
      .tor(0, 3.038, rim - board, .238, .011, 6, 32);
    // The survey doesn't resolve the net. Model a loose diamond weave.
    const cord = (i, j) => {
      const t = (i + j * .5) * Math.PI / 6, r = [.228, .191, .148, .132, .127][j];
      return [r * Math.cos(t), 3.036 - j * .103, rim - board + r * Math.sin(t)];
    };
    G.set('#c9c6b7', .91);
    for (let i = 0; i < 12; i++) for (let j = 0; j < 4; j++) {
      const knot = cord(i, j);
      for (const k of [i - 1, i]) G.bar(knot, cord(k, j + 1), .004, 3, 1, true);
    }
    G.pop();
  }
  add(G, 0, 0, 0).name = 'hall_of_fame_drive_basketball_courts';
}
