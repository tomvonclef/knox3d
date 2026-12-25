// The Sunsphere. Dimensions from the 2016 USGS flight, steelwork and glazing from photographs.
// 266 feet to the top, the ball 75 feet across. Classic Blue again since the 2023 repaint.
import { Geo, rng } from './common.js';
export const TOP = 81.1, BALL = 11.43;
export function sunsphereGeo() {
  const G = new Geo(), r = rng(1982), TAU = Math.PI * 2, C = TOP - BALL, phase = .108, R = 5.36, BLUE = '#194484', DARK = '#123465';
  // The centre of the glass is (-253.15, 85.18, 101.62), slightly off the centre of the round court.
  G.push(.85, -.32, .62);
  const point = (a, y, d) => [Math.cos(a) * d, y, Math.sin(a) * d], at = (k, y, d = R) => point(phase + k * TAU / 6, y, d);
  const levels = [13.7]; for (let i = 0; i <= 13; i++) levels.push(16.9 + 3.2 * i);
  const neck = levels.at(-1), collar = C + BALL * Math.sin(-55 * TAU / 360);
  // Six upright posts, with a pair of braces meeting at the middle of each beam.
  // Each buttress curves out past the shaft to a separate footing. Heights and radii read at the beam ends.
  const flare = [[.65, 15.5], [3.1, 14.05], [6.9, 11.85], [10.25, 9.95], [13.7, 8.23], [16.9, 7.15], [20.1, 6.43], [23.3, 5.94], [26.5, 5.62], [29.7, R]];
  for (let k = 0; k < 6; k++) {
    const f = at(k, 0, flare[0][1]);
    G.push(f[0], 0, f[2], 0, -phase - k * TAU / 6).set('#aaa395', .92, 0, 0, 15);
    const shoe = (side,top) => [top ? .61 : 1.12,top ? .65 : -.55,side*.79];
    for(const side of [-1,1]) G.quad([-.85,-.55,side*.79],shoe(side,false),shoe(side,true),[-.85,.65,side*.79]);
    G.quad(shoe(-1,false),shoe(1,false),shoe(1,true),shoe(-1,true))
      .quad([-.85,.65,-.79],[-.85,.65,.79],shoe(1,true),shoe(-1,true))
      .quad([-.85,-.55,-.79],[-.85,-.55,.79],[-.85,.65,.79],[-.85,.65,-.79]);
    G.set('#4b4f4d',.55,.6,0,5).box(-.09,.7,0,1.4,.1,1.2);
    for(const side of [-1,1]) {
      const z=side*.27;
      G.set(BLUE,.52,.38).tri([-.6,.74,z],[.38,.74,z],[-.35,1.25,z]);
      for(const x of [-.39,-.1,.19]) G.set(DARK,.4,.6).cyl(x,.82,z,.05,.09,6,1,Math.PI/2);
    }
    for (const [u, v] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) G.cyl(u * .55, .8, v * .45, .06, .2, 6);
    G.pop();
    G.push(...at(k, neck / 2), 0, -phase - k * TAU / 6);
    G.set(DARK, .5, .35, 0, 5).box(0,0,0,.48,neck,.21);
    for (const side of [-1,1]) G.set(BLUE,.5,.35,0,5).box(side*.218,0,0,.078,neck,.425);
    G.pop();
    G.set(BLUE,.5,.35,0,5);
    for (let i = 1; i < flare.length; i++) {
      const [y, d] = flare[i], tip = at(k, y, d);
      G.bar(at(k, ...flare[i - 1]), tip, .24);
      if (d > R) G.bar(at(k, y), tip, .14);
    }
    G.bar(at(k, 6.9), at(k + 1, 6.9), .19);
    for (let i = 0; i < levels.length; i++) {
      const y = levels[i], apex = at(k + .5, y, R * Math.cos(TAU / 12));
      G.set(BLUE, .5, .35, 0, 5).bar(at(k, y), at(k + 1, y), i === levels.length - 1 ? .54 : .21).bar(at(k, y), at(k, y, 4.25), .1);
      if (i > 0) G.set(k === 0 || k === 3 ? '#abafa9' : DARK, .55, .35, 0, 5).bar(at(k, levels[i - 1]), apex, .091).bar(at(k + 1, levels[i - 1]), apex, .091);
    }
  }
  // Blue box girder beneath the glazing and a projecting return on each flange.
  for (let k=0; k<6; k++) {
    const a = phase + (k+.5)*TAU/6;
    G.push(...at(k+.5,neck-.05,R*Math.cos(TAU/12)),0,-a);
    G.set(DARK,.53,.3,0,5).box(0,0,0,.5,1.03,R);
    for (const y of [-.51,.51]) G.set(BLUE,.46,.35,0,5).box(0,y,0,.74,.095,R+.06);
    G.pop();
  }
  // A ribbed lift shaft with stair flights in the two recessed faces. The backing closes the gaps between ribs.
  for (let k = 0; k < 6; k++) {
    const open = k === 1 || k === 4, d = open ? 3.25 : 4.34;
    G.set(open ? '#141c23' : '#869199', .8, .1).quad(at(k + 1, .5, d), at(k, .5, d), at(k, neck, d), at(k + 1, neck, d));
    if (open) {
      G.quad(at(k, .5, d), at(k, .5, 4.34), at(k, neck, 4.34), at(k, neck, d))
        .quad(at(k + 1, .5, 4.34), at(k + 1, .5, d), at(k + 1, neck, d), at(k + 1, neck, 4.34));
      for (let i = 0; i < 36; i++) { const h = .9 + i * 1.6; G.set('#3d4a55', .6, .4, 0, 5).bar(at(k + i % 2, h, 4), at(k + 1 - i % 2, h + 1.6, 4), .09); }
    } else {
      const P = (i, y) => { const a = at(k, y, 4.4), b = at(k + 1, y, 4.4); return [a[0] + (b[0] - a[0]) * i / 10, y, a[2] + (b[2] - a[2]) * i / 10]; };
      // The slats cover only part of the bay on the southwest, leaving a dark strip of exposed steel.
      const start = k === 2 ? 5 : k === 5 ? 2 : 0;
      if (start) G.set('#232e36').quad(P(start, .5), P(0, .5), P(0, neck), P(start, neck));
      for (let i = start; i < 10; i++) G.set(i % 3 === 1 ? '#cfd3cd' : '#c7ccc6', .62, .1, 0, 5).quad(P(i + .87, .5), P(i, .5), P(i, neck), P(i + .87, neck));
    }
  }
  // The six-sided girder carries a circular lattice just under the first row of glass.
  G.set('#121c28', .8, .2).cyl(0, neck + .24, 0, 5.3, .34, 24);
  const rim = i => point(phase + i * TAU / 30, collar, 6.5);
  for (let i = 0; i < 30; i++) {
    const foot = at(i / 5, neck + .3, 5.65), tip = rim(i);
    G.set(BLUE, .5, .35, 0, 5).bar(foot, tip, .083).bar(foot, rim(i + 1), .071).bar(tip, rim(i + 1), .088);
  }
  // The visible glass stops at the broad, dull cap. Twelve bands and 30 divisions
  // are counts from the photographs, not a manufacturer's schedule.
  const step = TAU / 30, deg = TAU / 360, seam = 54, rows = 12;
  const skin = (i, lat, d = BALL) => point(phase + i * step, C + d * Math.sin(lat * deg), d * Math.cos(lat * deg));
  const mix = (a, b, t) => a.map((x, i) => x + t * (b[i] - x));
  // All four vertices lie on two parallel chords. Interpolate on that plane so
  // the frame meets both neighbours at the same edge, even in the short top row.
  function panel(i, lo, hi, d) {
    const a = skin(i, lo, d), b = skin(i + 1, lo, d), c = skin(i, hi, d), e = skin(i + 1, hi, d);
    return (u, v) => mix(mix(a, b, u), mix(c, e, u), v);
  }
  const face = (P, left, bottom, right, top) =>
    G.quad(P(right, bottom), P(left, bottom), P(left, top), P(right, top));
  // A shallow channel with a folded lip on each side. The upright has a dark
  // central groove and laps over the ends of the horizontal rails.
  function rail(a, b, width, depth, upright) {
    const up = p => [p[0], p[1] - C, p[2]];
    const unit = v => v.map(x => x / Math.hypot(...v));
    const axis = unit(b.map((x, j) => x - a[j])), [x,y,z] = axis;
    const [u,v,w] = unit(up(mix(a,b,.5)));
    const side = unit([y*w-z*v, z*u-x*w, x*v-y*u]);
    const normal = [side[1]*z-side[2]*y, side[2]*x-side[0]*z, side[0]*y-side[1]*x];
    const pt = (p, s, h) => p.map((q,k) => q + width * side[k] * s + normal[k] * (depth + h));
    const strip = (s,h,t,j,colour) => G.set(colour,.48,.48).quad(pt(a,t,j),pt(b,t,j),pt(b,s,h),pt(a,s,h));
    strip(-.5,-.058,-.5,-.012,'#372e27');
    strip(-.5,-.012,-.42,0,'#b4a181');
    if (upright) {
      strip(-.42,0,-.065,0,'#9e907c');
      strip(-.065,0,.065,0,'#4e4234');
      strip(.065,0,.42,0,'#978671');
    } else strip(-.42,0,.42,0,'#998a74');
    strip(.42,0,.5,-.012,'#b4a589');
    strip(.5,-.012,.5,-.058,'#44362a');
  }
  const lat = j => -55 + j * (seam + 55) / rows;
  // The reveal behind the glass prevents sky leaking between the pressure plates.
  for (let j = 0; j < rows; j++) for (let i = 0; i < 30; i++) {
    G.set('#302923',.67,.18);
    face(panel(i,lat(j),lat(j+1),BALL-.06), 0,0,1,1);
    rail(skin(i,lat(j)),skin(i,lat(j+1)),.238,.051,true);
    rail(skin(i,lat(j)),skin(i+1,lat(j)),.196,.027,false);
    if (j === rows-1) rail(skin(i, seam),skin(i+1,seam),.15,.034,false);
  }
  // Keep the glazing in row order. A slight twist of the normal per window
  // breaks up the reflected skyline without twisting the plane of the glass.
  for (let j = 0; j < rows; j++) for (let i = 0; i < 30; i++) {
    const lo = lat(j), hi = lat(j+1), a = panel(i, lo, hi, BALL);
    const inset = y => .087 / (2 * BALL * Math.cos(y * deg) * Math.sin(step / 2));
    const l = inset(lo), h = inset(hi), edge = .038;
    const first = G.n.length;
    const light = .86 + .14 * r();
    G.set(j < 6 ? '#d0a355' : '#d6b673', .104 + r()*.05, .95, 0, 29);
    G.col = G.col.map(c => c * light);
    G.quad(a(1-l,edge),a(l,edge),a(h,1-edge),a(1-h,1-edge));
    const tilt = (r()-.5) * .024, yaw = (r()-.5) * .034;
    const p = skin(i+.5,(lo+hi)*.5 + tilt/deg,1);
    for (let t=first; t<G.n.length; t+=3) {
      G.n[t] = p[0]*Math.cos(yaw) - p[2]*Math.sin(yaw);
      G.n[t+1] = p[1]-C;
      G.n[t+2] = p[2]*Math.cos(yaw) + p[0]*Math.sin(yaw);
    }
  }
  // Three courses of weathered sheet metal, with much finer joints than the
  // glazing. The circular opening is real: no hidden sphere spans the well.
  const cap = [seam, 63.1, 72.2, 81.35];
  for (let j = 0; j < cap.length-1; j++) for (let i = 0; i < 30; i++) {
    const lo = cap[j], hi = cap[j+1];
    const q = panel(i,lo,hi,BALL);
    G.set('#7c6951',.69,.24);
    face(q,0,0,1,1);
    G.set('#b39a78',.61+.08*r(),.29,0,30);
    const stain = .91+r()*.09;
    G.col = G.col.map(c => c * stain);
    face(panel(i,lo,hi,BALL+.015),.007,.004,.993,.996);
  }
  // The USGS points drop about 90 cm inside the rim, then rise again in
  // the middle. Fit the assembly to that profile. Small hardware is approximate.
  const deck = C + 10.30, lip = C + 11.25;
  G.set('#393631',.77,.17).cyl(0,deck-.06,0,1.76,.12,48);
  G.set('#554739',.63,.35).cyl(0,(lip+deck)/2,0,1.675,lip-deck,48,1,0,0,0,true);
  G.set('#b49f7f',.45,.54).tor(0,lip,0,1.72,.065,6,60);
  G.set('#72736e',.59,.45).cyl(0,deck+.23,0,.78,.46,32,.91);
  G.set('#b9b6a8',.42,.45).cyl(0,deck+.56,0,.685,.22,32,.83)
    .cyl(0,deck+.67,0,.63,.055,32).cyl(0,deck+.8,0,.45,.23,32,.83);
  G.set('#85847e',.51,.45).cyl(0,deck+.95,0,.38,.08,32);
  for (let i=0; i<3; i++) {
    const [x,,z] = at(i*2+.35,0,1.66);
    G.set('#79736a',.38,.64).cyl(x,lip+.094,z,.04,.32,8);
    G.set('#e3dfcf',.34,.26).cyl(x,lip+.29,z,.12,.14,12).dome(x,lip+.36,z,.118,12,4,.68);
  }
  G.set('#595b58',.46,.56).cyl(-.37,lip+.34,.12,.021,1.13,6)
    .cyl(1.42,lip+.86,-.62,.023,2.08,6).cyl(1.42,lip+.1,-.62,.062,.25,8);
  G.pop();
  return G;
}
