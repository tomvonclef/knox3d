// Trees: limbs and twig sprays in several growth forms, bent differently for every instance. Each 256 m tile holds one broadleaf form and the pines.
import * as T from 'three';
import { promenadeTrees } from './henleyLawn.js';
import { siteCleared } from './depotSite.js';
import { YOUNG, closeWinter, cornerPoint, millPoint, oakTrunk, toMill } from './depotPlan.js';
import { bareMaterial, bareShapes, handGrown } from './bareTrees.js';
import { LEAF_COLOR, LEAF_PARS, SEASON, bareInWinter, inSeason } from './seasons.js';
import { terminalPoint, depotGrade, depotPath, depotTrunks } from './terminalPlan.js';
import { atGroveCrown, groveTrunk, groveFoliage } from './marketOak.js';
import { KAO_TREES, kaoShrubs, kaoTree } from './kaoGrounds.js';
import { cathedralTrees, marketTrees, replacedOnWalnut, streetTrees } from './plants.js';
import { regasTrees } from './regasSite.js';
import { jacksonLeaves } from './jacksonTree.js';
import { courtLeaves } from './jacksonCourt.js';
import { peayBeds } from './austinPeay.js';
import { ayresBeds, westAyresBeds } from './ayresHall.js';
import { collegeBeds } from './southCollege.js';
import { fortMyrtles, fortFoliage } from './fort.js';
import { onClinchPromenade } from './clinch.js';
import { krutchCrowns, krutchShrubs, replacedInKrutch, rootInKrutch } from './krutchTrees.js';
import { U, patch, rng, clamp, FADE } from './common.js';

// left half: a spray of small leaves on twigs; right half: a needle bough, stem along u
export function leafSheet() {
  const c = document.createElement('canvas'); c.width = 1024; c.height = 512; const x = c.getContext('2d'), r = rng(9);
  const leaf = (px, py, a, s, l) => { x.save(); x.translate(px, py); x.rotate(a); x.fillStyle = `rgb(${l},${l},${l * .94 | 0})`; x.beginPath(); x.moveTo(0, 0); x.quadraticCurveTo(s * .45, -s * .42, s, 0); x.quadraticCurveTo(s * .45, s * .42, 0, 0); x.fill(); x.strokeStyle = `rgba(0,0,0,.16)`; x.lineWidth = 1; x.beginPath(); x.moveTo(0, 0); x.lineTo(s, 0); x.stroke(); x.restore(); };
  for (let pass = 0; pass < 5; pass++) for (let t = 0; t < 13; t++) { const a0 = r() * 6.283, d0 = r() * 120; let a = a0 + (r() - .5) * 1.9, px = 256 + Math.cos(a0) * d0, py = 256 + Math.sin(a0) * d0; const n = 9 + r() * 7 | 0, bend = (r() - .5) * .16; x.strokeStyle = '#5a4c40'; x.lineWidth = 2.6 - pass * .35; x.beginPath(); x.moveTo(px, py); const pts = []; for (let i = 0; i < n; i++) { a += bend; px += Math.cos(a) * 12; py += Math.sin(a) * 12; if (Math.hypot(px - 256, py - 256) > 226) break; pts.push([px, py, a]); x.lineTo(px, py); } x.stroke(); pts.forEach(([qx, qy, qa], i) => { for (const s of [-1, 1]) if (r() < .88) leaf(qx, qy, qa + s * (.5 + r() * .7), 11 + r() * 10, clamp(62 + pass * 32 + i * 3 + r() * 58, 45, 255) | 0); }); }
  for (let i = 0; i < 22; i++) for (const s of [-1, 1]) { const f = i / 22, bx = 520 + f * 470, by = 256 + (r() - .5) * 6, L = 205 * (1 - f * .72) * (.7 + r() * .45), a = s * (.95 - f * .35 + r() * .2); x.strokeStyle = '#4d4036'; x.lineWidth = 2; x.beginPath(); x.moveTo(bx, by); x.lineTo(bx + Math.cos(a) * L, by + Math.sin(a) * L); x.stroke(); for (let d = 6; d < L; d += 4.2) { const l = 95 + d / L * 95 + r() * 60 | 0, qx = bx + Math.cos(a) * d, qy = by + Math.sin(a) * d; x.strokeStyle = `rgb(${l},${l},${l})`; x.lineWidth = 1.5; for (const k of [-1, 1]) { const b = a + k * (.55 + r() * .5), n = 8 + r() * 7; x.beginPath(); x.moveTo(qx, qy); x.lineTo(Math.min(1020, qx + Math.cos(b) * n), qy + Math.sin(b) * n); x.stroke(); } } }
  const im = x.getImageData(0, 0, 1024, 512); for (let i = 0; i < im.data.length; i += 4) if (im.data[i + 3] < 8) im.data[i] = im.data[i + 1] = im.data[i + 2] = 165; x.putImageData(im, 0, 0); const t = new T.CanvasTexture(c); t.anisotropy = 4; return t;
}

// one tree, a meter tall. kind 0 vase, 1 oval, 2 spreading, 3 pine, 4 shrub, 5 narrow oval; aLeaf = (0 bark or light reaching the leaf, random per spray)
export function grow(kind, cards, size, wood) {
  const g = { p: [], n: [], u: [], l: [], i: [] }, r = rng(77 + kind * 31), V = (...a) => new T.Vector3(...a); let k = 0;
  // The pieces of a trunk end in level rings, so that they meet all round.
  const limb = (a, b, ra, rb, seg = 4, level) => { const d = level ? V(0, 1, 0) : V(...b).sub(V(...a)).normalize(), s = d.clone().cross(Math.abs(d.y) > .9 ? V(1, 0, 0) : V(0, 1, 0)).normalize(), t = s.clone().cross(d); for (let j = 0; j <= seg; j++) { const q = j / seg * 6.283, n = s.clone().multiplyScalar(Math.cos(q)).addScaledVector(t, Math.sin(q)); for (const [e, w, v] of [[a, ra, 0], [b, rb, 1]]) { g.p.push(e[0] + n.x * w, e[1] + n.y * w, e[2] + n.z * w); g.n.push(n.x, n.y, n.z); g.u.push(j / seg, v); g.l.push(0, .5); } if (j < seg) g.i.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); k += 2; } };
  const card = (c, t1, t2, S, nor, sh, pine) => { const w = r(); for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { const P = V(...c).addScaledVector(t1, a * S).addScaledVector(t2, b * S * (pine ? .8 : 1)); g.p.push(P.x, P.y, P.z); g.n.push(nor.x, nor.y, nor.z); g.u.push((pine ? .505 : .005) + (a * .5 + .5) * .49, b * .5 + .5); g.l.push(sh, w); } g.i.push(k, k + 1, k + 2, k, k + 2, k + 3); k += 4; };
  // The far form needs a trunk too, or its crown floats above the ground.
  if (!wood && kind !== 4) limb([0, -.03, 0], [0, kind === 3 || kind === 5 ? .3 : .5, 0], .03, .014);
  if (kind === 4) { for (let i = 0; i < cards; i++) { const y = 1 - (i + .5) / cards, a = i * 2.39996 + r() * .7, q = Math.sqrt(1 - y * y), d = V(Math.cos(a) * q, y, Math.sin(a) * q), rad = .7 + .3 * r(), c = [d.x * .56 * rad, .1 + d.y * .72 * rad, d.z * .56 * rad], nn = d.clone().add(V((r() - .5) * .8, r() * .6, (r() - .5) * .8)).normalize(), t1 = nn.clone().cross(V(r() - .5, r() - .5, r() - .5)).normalize(); card(c, t1, nn.clone().cross(t1), size * (.8 + .5 * r()), V(d.x, d.y + .5, d.z).normalize(), clamp(.42 + y * .55 + r() * .15, .3, 1), false); } }
  else if (kind === 5) {
    // A low fork and ascending limbs under the long, narrow crowns on the lawn.
    const radius = f => .24 * Math.sin(Math.PI * f) ** .55 * (1.13 - .32 * f);
    if (wood) {
      limb([0, -.03, 0], [0, .06, 0], .021, .014, 8);
      limb([0, .06, 0], [0, .93, 0], .014, .002, 8);
      for (let i = 0; i < 36; i++) {
        const f = (i + .5) / 36, a = i * 2.4, x = Math.cos(a) * radius(f), z = Math.sin(a) * radius(f);
        const y = .04 + f * .64, joint = [x * .59, y + .035 + f * .09, z * .59];
        limb([0, y, 0], joint, .0065, .0035);
        limb(joint, [x, .14 + f * .8, z], .0035, .001);
      }
    }
    for (let i = 0; i < cards; i++) {
      const f = (i + .5) / cards, a = i * 2.39996 + r() * .7;
      const d = V(Math.cos(a), 0, Math.sin(a)), reach = radius(f) * (.45 + r() * .54);
      const normal = d.clone().add(V(r() - .5, r() - .4, r() - .5)).normalize();
      const axis = normal.clone().cross(V(r() - .5, r() - .5, r() - .5)).normalize();
      const c = [d.x * reach, .096 + f * .84, d.z * reach];
      card(c, axis, normal.clone().cross(axis), size * (.8 + .35 * r()),
        d.setY(f - .25).normalize(), .46 + .37 * f + .16 * r(), false);
    }
  }
  else if (kind === 3) {
    if (wood) limb([0, -.03, 0], [0, .06, 0], .024, .017, 8), limb([0, .06, 0], [0, .5, 0], .017, .01, 8), limb([0, .5, 0], [.004, .97, 0], .01, .002, 8, true);
    for (let i = 0; i < cards; i++) { const f = (i + .5) / cards, tier = Math.floor(f * 15) / 15, y = .1 + .87 * (tier * .75 + f * .25) ** .92, a = i * 2.39996 + r() * .9, R = (.235 * (1 - f) ** .8 + .022) * (.62 + r() * .45), S = clamp(R * .55, .03, size * 1.05), d = V(Math.cos(a), .2 - .55 * (1 - f) + (r() - .5) * .4, Math.sin(a)).normalize(), t2 = d.clone().cross(V(0, 1, 0)).normalize().applyAxisAngle(d, r() * 3.14), o = Math.max(0, (i % 3 ? R : R * .5) - S), c = [d.x * o, y + d.y * o, d.z * o]; card(c, d, t2, S, V(d.x, .75, d.z).normalize(), clamp(.42 + R * 2.4 + r() * .25, .3, 1), true); }
  } else {
    const lb = []; if (kind === 0) { for (let i = 0; i < 6; i++) { const a = i * 1.047 + r() * .5; lb.push([Math.cos(a) * .25, .6 + r() * .08, Math.sin(a) * .25, .135 + r() * .03]); } for (let i = 0; i < 4; i++) { const a = i * 1.571 + r(); lb.push([Math.cos(a) * .125, .78 + r() * .05, Math.sin(a) * .125, .14]); } lb.push([0, .89, 0, .1], [0, .64, 0, .17]); }
    else if (kind === 1) { for (const [y, R, n, s] of [[.4, .15, 4, .125], [.56, .18, 5, .14], [.72, .13, 4, .135], [.86, .05, 2, .11]]) for (let i = 0; i < n; i++) { const a = (i + r() * .5) / n * 6.283 + y * 9; lb.push([Math.cos(a) * R, y + (r() - .5) * .06, Math.sin(a) * R, s * (.85 + r() * .3)]); } }
    else for (let i = 0; i < 12; i++) { const a = i * 2.39996 + r() * .5, y = .42 + .44 * ((i * .618) % 1), R = (.3 - Math.abs(y - .55) * .55) * (.6 + r() * .5); lb.push([Math.cos(a) * R, y, Math.sin(a) * R, .11 + r() * .055]); }
    const th = [.2, .33, .25][kind], tp = [0, th, 0]; if (wood) { const t1 = [.0015, .022, .001], t2 = [-.0015, .07, .002], t3 = [.0035, th * .62, -.002]; limb([0, -.03, 0], t1, .043, .027, 10, true); limb(t1, t2, .027, .0205, 10, true); limb(t2, t3, .0205, .0175, 10, true); limb(t3, tp, .0175, .0155, 10, true); lb.forEach((b, i) => { if (i % 2 && kind !== 0 || i > 7) return; const m = kind === 1 ? [b[0] * .3, th + (b[1] - th) * .55, b[2] * .3] : [b[0] * .42, th + (b[1] - th) * .5, b[2] * .42]; limb([tp[0], tp[1] - .012, tp[2]], m, .012, .0078, 5); limb(m, [b[0] * .95, b[1] + b[3] * .3, b[2] * .95], .0075, .003, 3); }); }
    const cy = kind === 1 ? .6 : .58; for (let i = 0; i < cards; i++) { const b = lb[i % lb.length], j = Math.floor(i / lb.length), m = Math.ceil(cards / lb.length), y = 1 - 2 * (j + .5) / m + (r() - .5) * .3, a = i * 2.39996 + r(), q = Math.sqrt(Math.max(0, 1 - y * y)), inner = i % 4 === 3, rad = inner ? .1 + r() * .35 : .66 + .34 * r(), d = V(Math.cos(a) * q, y, Math.sin(a) * q), c = [b[0] + d.x * b[3] * rad, b[1] + d.y * b[3] * rad, b[2] + d.z * b[3] * rad];
      // light left after the rest of the crown
      let dep = 0; for (const e of lb) dep = Math.max(dep, 1 - Math.hypot(c[0] - e[0], c[1] - e[1], c[2] - e[2]) / e[3]); const sh = clamp(1.05 - dep * 1.05 - Math.max(0, .5 - c[1]) * .9, .3, 1) * (inner ? .74 : 1);
      const nn = d.clone().multiplyScalar(.9).add(V(r() - .5, r() * .7, r() - .5)).normalize(), t1 = nn.clone().cross(V(r() - .5, r() - .5, r() - .5)).normalize(), t2 = nn.clone().cross(t1); card(c, t1, t2, size * (.72 + .56 * r()) * (inner ? 1.35 : 1), V(c[0] * 1.7 + d.x * .28, (c[1] - cy) * 1.7 + d.y * .28 + .08, c[2] * 1.7 + d.z * .28).normalize(), sh, false); }
  }
  const G = new T.BufferGeometry(), F = (a, n) => new T.Float32BufferAttribute(a, n); G.setAttribute('position', F(g.p, 3)); G.setAttribute('normal', F(g.n, 3)); G.setAttribute('uv', F(g.u, 2)); G.setAttribute('aLeaf', F(g.l, 2)); G.setIndex(g.i); return G;
}

// Between Neyland Drive and the river, overlapping crowns read as a single tree
// in places. LiDAR (2570589NE) and the Oct 2025 aerial show the strip continuing
// past the edge of trees.dat onto the terrain rim. x, z, top above water, radius.
const BANK = [
  [-189, 853, 10.4, 4], [-193, 865, 10, 4], [-201, 876, 10, 4.7],
  [-208, 889, 9.5, 4.4], [-215, 901, 8.1, 4.1], [-220, 906, 7.8, 3.8],
  [-220, 919, 10, 4.6], [-229, 931, 10.5, 4.5], [-235, 939, 16.5, 6.3],
  [-238, 962, 12.4, 5.3], [-244, 979, 16, 6.8], [-251, 995, 15, 6.5],
  [-257, 1008, 12.2, 5], [-262, 1015, 15.8, 5.3], [-262, 1027, 16, 5.8],
  [-268, 1035, 16.1, 6.3], [-269, 1043, 14.6, 5.5], [-273, 1055, 17.7, 6],
  [-277, 1064, 17.6, 6.3], [-278, 1072, 13.6, 4.3], [-282, 1081, 7.6, 3.3],
  [-284, 1091, 6.6, 3.1], [-287, 1100, 5.8, 3], [-291, 1112, 9.8, 4.1],
];
const PINES = [[-345, 190, 34], [-365, 215, 26], [-120, -430, 34]]; // stands of evergreens seen in photographs
// The tall tree and the four smaller ones just inside the City County
// Building wall. Centers from the scan, heights and radii in April 2025.
const LAWN = [
  [231.3, 212.8, 61.3, 6.7], [222.43, 215.03, 39.57, 1.9], [226.38, 218.23, 38.56, 1.78],
  [237.21, 226.98, 39.83, 2.02], [241.42, 230.39, 38.77, 1.76]
];

// Every growth form, by its kind: grow()'s first six, then the dense courthouse oval (6) and the oval pruned above head height (7).
// hi is for near the camera and lo for far away. leaves: how dense they are, 46 in the viewer at its best. A game can plant these where buildTrees does.
export function treeShapes(leaves = 46) {
  const n = leaves;
  const hi = [0, 1, 2, 3, 4].map(k => k === 4 ? grow(4, 15, .3, false) : grow(k, Math.round(n * (k === 3 ? 3 : 3.2)), k === 3 ? .07 : .098, true)), lo = [0, 1, 2, 3, 4].map(k => k === 4 ? grow(4, 6, .46, false) : grow(k, k === 3 ? 26 : 34, k === 3 ? .12 : .175, false));
  hi.push(grow(5, n * 10, .079, true));
  lo.push(grow(5, 61, .155, false));
  // Four mature hardwoods on the courthouse lawn. Keep the branching
  // form of the broad oval tree. Denser sprays fill the gaps between
  // its large limbs in front of the tower, even at low detail.
  hi.push(grow(1, n * 18, .115, true));
  lo.push(grow(1, 84, .198, false));
  // Pruned street trees on Jackson and Market Square. Lengthen
  // the trunk below the lowest fork and preserve the top of the oval.
  function pruned(cards, size, wood) {
    const g = grow(1, cards, size, wood);
    const p = g.attributes.position, normal = g.attributes.normal;
    const v = new T.Vector3();
    for (let i = 0; i < p.count; i++) {
      const y = p.getY(i), scale = y < .19 ? 2 : .62 / .81;
      p.setY(i, y < .19 ? y * scale : 1 - (1 - y) * scale);
      v.fromBufferAttribute(normal, i); v.y /= scale; v.normalize();
      normal.setXYZ(i, v.x, v.y, v.z);
    }
    return g;
  }
  hi.push(pruned(n * 14, .107, true));
  lo.push(pruned(68, .154, false));
  return { hi, lo };
}

function hillFlatsTree(x, z) {
  // South lawn of the hill flats. In both recent flights the large
  // central crowns from 2016 have given way to widely spaced saplings.
  if (x === 686.8 && z === -490.5) return [690.1, -489.3, 4.6, 1.4];
  if (x === 699.1 && z === -486.5) return [696.3, -479, 4.8, 1.65];
  if (x === 709.3 && z === -497.3) return [703, -473.1, 4.1, 1.5];
  if (x === 706.1 && z === -482.7) return [707.2, -481.1, 3.1, 1.05];
  if (x === 715.7 && z === -482.8) return [718, -482.4, 4.4, 1.85];
  if (x === 698.5 && z === -463.7) return [694.8, -463.2, 4.9, 1.9];
  if (x === 678.3 && z === -480.6 || x === 679.3 && z === -493.2) return null;
}

// The four low crowns east of Town View follow a line of USGS returns.
// [trunk x, trunk z, estimated 2025 height, radius]. Null marks a false
// detection on the lawn or the access strip. Leave all other survey records unchanged.
export function townViewTree(x, z) {
  // West of the bend, a mapped sapling on bare turf corresponds to the
  // missing mature crown southwest of it. See references/east-side/summit-hill-and-hall-of-fame.md.
  if (x === 982.8 && z === -725.4) return [974.6, -720.3, 14.2, 7];
  if (x === 726.7 && z === -739.5) return [726.7, -734.9, 5.3, 1.6];
  if (x === 727.1 && z === -726.5) return [728.6, -723.1, 5.6, 2.2];
  if (x === 725.4 && z === -716.7) return [731, -711.5, 6.2, 2.6];
  if (x === 729.3 && z === -708.6) return [733.5, -698.7, 4.7, 1.8];
  if (x === 740.7 && z === -708.4 || x === 751.2 && z === -717.3 || x === 755.5 && z === -686.3) return null;
}

// No tree is drawn inside the stadium.
export const inStadium = ({ city: { stadium: s }, stadM }) => (x, z) => { const i = (x - s.x) >> 1, j = (z - s.z) >> 1; return i >= 0 && j >= 0 && i < s.w && j < s.h && stadM[j * s.w + i]; };

// Give out a list to learn where each tree stands: { x, z, y, h, crown } with
// the foot, the height and the crown's width, and the id of a mapped tree.
export function buildTrees(W, out, scene, q, inStad, low = [], inPond = () => false) {
  const map = leafSheet(), { hi, lo } = treeShapes(q.leaves);
  const VP = 'attribute vec2 aLeaf; varying vec2 vL; varying float vTop; varying vec2 vXZ;', BV = `{ vec3 o=instanceMatrix[3].xyz; float s=length(instanceMatrix[1].xyz), sd=fract(o.x*.137+o.z*.311)*6.283; float cr=smoothstep(.2,.5,position.y); if(aLeaf.x<.05) transformed.xz*=mix(min(1.,.82*s/length(instanceMatrix[0].xyz)),1.,smoothstep(.16,.45,position.y)); transformed.xz*=1.+cr*(.15*sin(position.y*8.+sd*2.)+.12*sin(atan(position.z,position.x)*2.+sd)); transformed.y+=cr*.05*sin(position.x*9.+sd*3.); transformed.xz+=vec2(cos(sd),sin(sd))*.07*position.y*position.y; float w=max(position.y-.15,0.); vec2 wd=vec2(sin(uTime*1.3+o.x*.06+position.y*3.),cos(uTime*1.05+o.z*.07+position.x*4.))*.022*w*uWind; transformed.xz+=wd; vec2 aw=o.xz-uHero.xz; float d=length(aw); float k=(1.-smoothstep(3.,11.,d))*step(uHero.y-6.,o.y+s); transformed.xz+=(d>.01?aw/d:vec2(1.,0.))*k*w*.75; transformed.y-=k*w*.35; vL=aLeaf; if(aLeaf.x<.05) vL.y=length(instanceMatrix[0].xyz); vTop=position.y; vXZ=o.xz; }`;
  // far mips of an alpha-tested spray thin out to nothing, so the cut-off follows the mip level
  const CUT = 'float lod=max(0.,log2(max(length(dFdx(vMapUv)*vec2(2.,1.)),length(dFdy(vMapUv)*vec2(2.,1.)))*512.)); lf.a*=1.+lod*.13;';
  // Leaf materials: evergreen, one that follows the seasons, and the same with
  // a color chosen for each tree.
  const HANG = 'if(vL.y>uLeaf) discard; ', leafy = (turns, own) => patch(new T.MeshStandardMaterial({ map, alphaTest: .42, side: T.DoubleSide, roughness: .95, envMapIntensity: .55 }), { uniforms: { uLamp: U.uLamp, ...SEASON }, vpars: VP + (own ? 'attribute float aTurn; varying float vTurn;' : ''), v: { begin_vertex: own ? BV + ' vTurn=aTurn;' : BV }, fpars: (own ? 'varying float vTurn; ' : '') + 'varying vec2 vL; varying float vTop; varying vec2 vXZ; uniform sampler2D uLamp; vec2 bark=vec2(0.);' + LEAF_PARS + LEAF_COLOR, f: { clipping_planes_fragment: FADE, normal_fragment_begin: 'normal=normalize(vNormal); if(vL.x<.05){ vec3 sx=dFdx(-vViewPosition), sy=dFdy(-vViewPosition), a=cross(sy,normal), b=cross(normal,sx); float bh=bark.x*.022, det=dot(sx,a); normal=normalize(abs(det)*normal-sign(det)*(dFdx(bh)*a+dFdy(bh)*b)); }', map_fragment: `vec4 lf=texture2D(map,vMapUv); if(vL.x>.05){ ${turns ? HANG : ''}${CUT} diffuseColor.a=lf.a; vec3 tn=mix(vec3(.76,1.,.8),vec3(1.1,1.04,.78),vL.y); diffuseColor.rgb*=vColor.rgb*tn*lf.rgb*1.75*vL.x*mix(.62,1.1,smoothstep(.3,.95,vTop));${turns ? ` diffuseColor.rgb=seasonal(diffuseColor.rgb,${own ? 'vTurn' : 'h21(floor(vXZ*1.7)+3.)'});` : ''} } else { // furrowed bark: long plates split by dark cracks, each tree its own grey or brown, lichen here and there
      vec2 q=vec2(vMapUv.x*floor(clamp(vL.y*2.3,11.,46.))+sin(vTop*37.+vXZ.x)*.5,vTop*62.); q.x+=.8*vn(q*vec2(.9,.55)+vXZ); float fw=fwidth(q.x), f=abs(fract(q.x)-.5)*2., cr=smoothstep(.95,.42,f)*(.55+.45*smoothstep(.12,.4,abs(fract(q.y*.31+h21(vec2(floor(q.x),3.)))-.5)*2.)), g=vn(q*vec2(3.1,1.7)); bark.x=(cr*.8+g*.35)*min(1.,16./vL.y)*clamp(1.4-fw*2.2,0.,1.); float k=h21(floor(vXZ)); cr=mix(.62,cr,clamp(1.4-fw*2.2,0.,1.));
      diffuseColor.rgb=mix(vec3(.15,.118,.09),vec3(.205,.195,.18),k)*mix(.5,1.08,cr)*(.72+.55*g); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.23,.25,.19),smoothstep(.62,.85,fbm(vec2(vMapUv.x*3.,vTop*14.)+vXZ))*.45); diffuseColor.rgb*=mix(.55,1.,smoothstep(-.01,.035,vTop)); }`, emissivemap_fragment: '{ vec3 e=normalize((vec4(vHz,0.)*viewMatrix).xyz); float b=pow(max(dot(e,uSunDir),0.),3.); totalEmissiveRadiance+=step(.05,vL.x)*diffuseColor.rgb*uSunCol*(.05+.28*b); totalEmissiveRadiance+=diffuseColor.rgb*texture2D(uLamp,(vXZ+1024.)/2048.).rgb*uNight*1.1*(1.-vTop*.7); }' } });
  const shade = turns => patch(new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking, map, alphaTest: .42, side: T.DoubleSide }), { fog: false, uniforms: SEASON, vpars: 'attribute vec2 aLeaf;varying vec2 vL;varying float vTop;varying vec2 vXZ;', v: { begin_vertex: BV }, fpars: 'varying vec2 vL; varying vec2 vXZ;' + LEAF_PARS, f: { map_fragment: `if(vL.x>.05){ ${turns ? HANG : ''}vec4 lf=texture2D(map,vMapUv); ${CUT} diffuseColor.a=lf.a; vec2 hq=vMapUv*vec2(17.,8.5)+vXZ+vL.y*31.; if(vn(hq)*.7+vn(hq*2.3)*.3>.47) discard; /* gaps between the leaves: sun comes through in flecks */ } else diffuseColor.a=1.;` } });
  const tm = leafy(false), fall = leafy(true), chosen = leafy(true, true), dmat = shade(false), fallDepth = shade(true);
  // how far each form's crown reaches for a tree a meter tall, so a tree can be given the crown width measured from above
  const reach = hi.map(G => { const p = G.attributes.position, l = G.attributes.aLeaf, d = []; for (let i = 0; i < p.count; i++) if (l.getX(i) > .05) d.push(Math.hypot(p.getX(i), p.getZ(i))); d.sort((a, b) => a - b); return d[Math.floor(d.length * .93)]; });
  const t = W.trees, by = new Map(), h1 = (a, b) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };
  const from = W.nFill ?? W.nTrees;     // the trees from here on fill the woods
  for (let i = 0; i < from; i++) { const x = t.x[i] / 10, z = t.z[i] / 10; if (inStad(x, z)) continue; const kx = Math.floor(x / 256), kz = Math.floor(z / 256), pine = PINES.some(p => Math.hypot(x - p[0], z - p[1]) < p[2]) ? h1(i, 3) < .8 : !(x > -60 && x < 480 && z > -560 && z < 300) && t.c[i * 3 + 1] < 118 && t.r[i] < 90 && h1(i, 7) < (h1(Math.floor(x / 44), Math.floor(z / 44)) > .8 ? .4 : .02), k = [kx, kz, pine ? 3 : t.f?.[i] >= 0 ? t.f[i] : Math.floor(h1(kx, kz) * 2.999)].join(); if (!by.has(k)) by.set(k, []); by.get(k).push(i); }
  // a handful of pines isn't worth a draw of its own: they grow as whatever the block grows
  for (const [k, v] of [...by]) { const [kx, kz, kind] = k.split(',').map(Number), o = [kx, kz, Math.floor(h1(kx, kz) * 2.999)].join(); if (kind === 3 && v.length < 9 && by.has(o)) { by.get(o).push(...v); by.delete(k); } }
  low.forEach((s, i) => { const k = [Math.floor(s[0] / 256), Math.floor(s[1] / 256), 4].join(); if (!by.has(k)) by.set(k, []); by.get(k).push(i); });
  // They join the block's own trees, so they cost no draw, and take their random numbers from a list of their own, so no other tree changes.
  for (let i = from; i < W.nTrees; i++) { const x = t.x[i] / 10, z = t.z[i] / 10; if (inStad(x, z)) continue; const kx = Math.floor(x / 256), kz = Math.floor(z / 256), k = kind => [kx, kz, kind].join(), own = k(Math.floor(h1(kx, kz) * 2.999)), pines = by.get(k(3)), ids = pines && t.c[i * 3 + 1] < 118 && h1(Math.floor(x / 44), Math.floor(z / 44)) > .8 && h1(x, z) < .4 ? pines : by.get(own); if (ids) ids.push(i); else by.set(own, [i]); }
  const M = new T.Matrix4(), Q = new T.Quaternion(), up = new T.Vector3(0, 1, 0), col = new T.Color(), r = rng(5), filling = rng(4131), hsl = {};
  // The June 2025 fountain view shows broad, low crowns over the
  // open rings. Keep the five survey centers and the west fountain
  // trunk. Their sparse counterparts still seed the rest of the city.
  const marketCanopy = streetTrees.filter(t => !t.pit)
    .map(t => [t.x, t.z, W.walkAt(t.x, t.z) + t.h, t.r]);
  marketCanopy.push([86.7, -271.1, 46.37, 5.57]);
  const broad = marketCanopy.slice(2);
  const river = rng(318), shapes = bareShapes(reach), [barkMat, barkDepth] = bareMaterial(), NONE = new T.Matrix4().makeScale(0, 0, 0);
  // Near West Depot each tree gets a winter form of its own.
  const grown = [], part = [new T.Vector3(), new T.Quaternion(), new T.Vector3()];
  const strip = (m, kind) => { m.decompose(...part); const [p, , q] = part, [u, w] = toMill(p.x, p.z), big = q.y > 9; grown.push([p.x, p.y, p.z, q.y, q.x * reach[kind] * 1.06, big && Math.abs(w + 16.6) < 1.5 && u > -20 && u < 65 ? 0 : Math.hypot(u - 40, w + 5) < 110 ? 1 : 2]); };
  for (const [k, ids] of by) {
    const [kx, kz, kind] = k.split(',').map(Number);
    tile(kx * 256 + 128, kz * 256 + 128, kind, ids);
  }
  // Add the bank last so the random rotations and colors elsewhere stay fixed.
  // The low growth follows the water side of the crowns, down the steep slope.
  const brush = [];
  for (let i = 1; i < BANK.length; i++) {
    const [x, z, top] = BANK[i - 1], [x1, z1, top1] = BANK[i];
    const n = Math.ceil(Math.hypot(x1 - x, z1 - z) / 4.5);
    for (let j = 0; j < n; j++) {
      const t = (j + .5) / n, a = x + (x1 - x) * t + 1 + river() * 2, b = z + (z1 - z) * t;
      if (W.outAt(a, b) > 0) brush.push([a, b, (top + (top1 - top) * t) * (.44 + river() * .18), 3 + river() * 1.6]);
    }
  }
  tile(-240, 982, 1, BANK, true);
  tile(-240, 982, 4, brush, true);
  tile(232, 223, 5, LAWN, true);
  // Five distinct crowns follow the curved bed. The grassy center
  // is clear in both the 2016 point cloud and the October 2025 aerial.
  const terrace = [[23, 13.26], [61, 13.07], [108, 12.56], [155, 13.22], [192, 13.77]];
  tile(-247, 804, 1, terrace.map(([angle, top]) => {
    const a = angle * Math.PI / 180;
    return [-247.06 + 13.38 * Math.cos(a), 803.65 + 13.38 * Math.sin(a), top, 1.24, angle < 120 ? 9.54 : 9.25];
  }), true);
  // Main Street entrance of the City County Building. The April 2025
  // photograph and low returns in 2584597SW show three pairs of trunks
  // under joined crowns. The near east trunk is already in trees.dat.
  tile(296, 176, 0, [
    [286.57, 168.52, 45, 6.9],
    [302.47, 172.59, 47.6, 5.3], [286.78, 179.72, 41.6, 3.1],
    [306.28, 180.99, 48.5, 6.3], [290.72, 188.21, 47.8, 6]
  ], true);
  // Crowns in the sculpture garden beneath the two stepped walls.
  tile(-418, 46, 2, [
    [-413.65, 45.16, 37.8, 5.1], [-409.52, 50.54, 37.6, 5.35],
    [-431.74, 45.07, 37.1, 5.1]
  ], true);
  // The broad clipped crown of the island on World's Fair Park Drive
  // reaches 20.36 m above datum and spans just over 8 m in the 3DEP tile.
  tile(-279, 43, 2, Array.from({ length: 7 }, (_, i) => {
    const a = i * Math.PI / 3, r = i ? 1.48 : 0;
    // One tree in seven pieces: the list has the middle one, at full width.
    return [-278.94 + r * Math.cos(a), 42.98 + r * Math.sin(a), i ? 20.23 : 20.36, 2.42, 16.02, undefined, { crown: i ? 0 : 7.8 }];
  }), true);
  // The two tree wells south of the Bijou sit farther out than the
  // marquee lamps. The higher returns reach 44.1 and 43.4 m.
  tile(348, 58, 1, [[346.65, 53.9, 44.1, 3.25], [349.95, 61.13, 43.4, 3.54]], true);
  // The taller central tree in the Church Avenue plaza is already in
  // trees.dat. Add the lower crowns over the two ends of the planter.
  tile(261, -75, 1, [[255.08, -71.7, 50.68, 3.7], [265.61, -79.88, 49.91, 3.9]], true);
  // Main Street. The merged canopy opposite the flagstaff obscures two
  // trunks in the aerial. Resolve them in the two April 2025 obliques.
  tile(134, 220, 0, [
    [115.63, 218.70, 45, 5.4], [123.07, 215.68, 44.2, 4.7], [141.56, 206.99, 46, 5.9]
  ], true);
  tile(145, 228, 1, [
    [132.36, 233.67, 41.99, 3.9], [140.54, 230.33, 40.08, 2.96],
    [149.11, 226.67, 37.24, 2.15]
  ], true);
  // Separate the low crown on the church lawn from the taller
  // tree by Walnut. The two groups resolve at 40 and 45 m.
  tile(189, 240, 1, [
    [188.34, 244.61, 39.98, 3.76], [190.55, 236.50, 44.52, 4.13]
  ], true);
  tile(157, 223, 0, [[157.56, 223.16, 37.62, 1.28]], true);
  // Summit Hill. The two 2026 views put the crown line above the 2016
  // returns, particularly behind the park. Keep the curbside trunks
  // in the planted strips visible in the 2025 aerial.
  tile(113, -551, 1, [
    [97.51, -561.43, 46.1, 5.4], [116.21, -559.47, 47.9, 4.65],
    [124.07, -543.31, 49.6, 6.1], [127.53, -547.72, 49.2, 6.08],
    [94.8, -551.8, 44.35, 4.43], [100.89, -533.34, 43.35, 4.61],
    [96.35, -545.08, 44.37, 4.64]
  ], true);
  // Gate trees on the two sides of the Baker courthouse. Heights
  // include growth since the 2016 flight, from the April 2025 photos.
  tile(247, 70, 1, [
    [242.04, 71.75, 41.44, 2.62], [251.61, 67.53, 41.22, 2.6]
  ], true);
  tile(190, 181, 1, [
    [197.93, 187.04, 40.52, 2.55], [204.03, 184.36, 40.45, 2.9], [193.1, 189.57, 36.3, 1.43],
    [177.68, 168.03, 37.75, 1.84], [180.11, 173.52, 37.42, 1.84],
    [182.53, 179.01, 36.98, 1.84]
  ], true);
  tile(279, 141, 1, [
    [271.24, 144.24, 38.54, 2.12], [286.18, 137.54, 39.35, 2.26],
    [266.23, 123.26, 44.29, 3.23]
  ], true);
  // The remaining tree at the Methodist side gate is on the grass strip.
  tile(-8, 359, 0, [[-8, 359, 38, 1.6]], true);
  // The two largest crowns flank the steps. The other two stand
  // beside the obelisk and on the Gay Street side of the lawn.
  // In 2025 the two front crowns reach into the clock and belfry.
  // Their tops project about 5 m above the 2016 canopy. The other
  // two heights come directly from the scan.
  tile(354, 149, 6, [
    [346.45, 152.71, 58.43, 9.75], [332.43, 158.57, 54.95, 7.56],
    [361.64, 142.28, 51.88, 7.4], [375.80, 140.18, 51.21, 7.2]
  ], true);
  tile(144, 81, 1, cathedralTrees, true);
  // Jackson at Central. The two crowns next to the parking entrance
  // appear in both 2023 and 2025. The 2020 view separates the trunks
  // from the lamps at the two outer ends of the planting strip.
  // The eastern tree is now built in jacksonTree.js. Consume its
  // rotation and HSL draws so every subsequent tree stays unchanged.
  for (let i = 0; i < 4; i++) river();
  tile(190, -847, 7, [[186.60, -844.25, 29.86, 3.21]], true);
  tile(88, -301, 6, marketTrees, true);
  tile(113, -248, 4, groveFoliage, true, 'shoots');
  // In the view from the stage the lowest sprays of the first two
  // west trees sit about 80 cm higher, revealing the hanging baskets.
  tile(68, -315, 7, marketCanopy.slice(0, 2), true);
  tile(81, -297, 6, broad, true);
  // Austin Peay. A tall magnolia stands behind the nearer deciduous
  // crown. The October 2022 view resolves separate trunks in this row.
  tile(-594, 587, 6, [
    [-582.24, 601.16, 50.87, 4.28]
  ], true);
  // Views 29 and 36 show the arch and light clear of low foliage.
  // Retain the surveyed crown and trunk position, raising the first fork.
  tile(-588.9, 601.59, 7, [[-588.9, 601.59, 55.68, 4.49]], true);
  tile(-594, 587, 6, [
    [-590, 594.36, 45.33, 1.74], [-590.24, 590.83, 50.02, 3.11],
    [-592.33, 586.26, 47.03, 2.34], [-594.98, 580.73, 47.93, 2.69],
    [-597.54, 575.58, 47.26, 2.48], [-600.48, 570.17, 45.06, 2.72]
  ], true);
  // Beyond the stair side of the building the 2016 survey separates
  // a large roadside tree from the smaller crown over the service drive.
  tile(-623, 561, 6, [
    [-623.87, 561.3, 51.9, 5.36], [-629.2, 565.5, 49.07, 3.6]
  ], true);
  // James White’s Fort. The mapped roof once covered the courtyard.
  tile(744, -5, 6, [
    [750.64, 6.89, 43.88, 8.75], [732.44, -9.17, 40, 4.45],
    ...fortMyrtles
  ], true);
  tile(744, -5, 4, fortFoliage(W), true);
  // October 2022, from the south walk on The Hill. The 2016 scan
  // puts the tree to the left of the flagstaff at less than 4 m.
  tile(-498, 591, 6, [
    [-518.45, 601.93, 62, 6.5],
    [-510.50, 592.18, 58.66, 6.1],
    [-488.48, 581.62, 62.54, 5.12],
    [-475.60, 578.61, 54.51, 3.95]
  ], true);
  // South College. The two lawn trees stand outside the corners of
  // the entrance bed. At the far end the crepe myrtle screens the porch.
  tile(-452, 591, 6, [
    [-465.7, 584.94, 55.86, 4.34], [-457.14, 604.1, 57.78, 4.22],
    [-439.74, 606.01, 49.46, 3.19], [-435.7, 603.1, 51.96, 3.17]
  ], true);

  // The north walk looks through a high fork to the windows. In the
  // October photographs the remaining leaves form a thin yellow crown.
  tile(-453, 564, 0, [[-453.1, 563.5, 55.98, 4.41]], true);

  // North lawn of Ayres Hall. The small tree near the foot of the
  // hill appeared after 2016. Its shadow in 2025 spans much less than
  // a full-grown crown. A taller pair flanks the upper flight.
  tile(-529, 501, 6, [
    [-529.5, 486.3, 39.6, 2.17], [-518.91, 510.0, 56.94, 6.84],
    [-543.42, 522.55, 63.31, 11.45]
  ], true);
  // Overlapping leaf sprays form the low hedges on The Hill. The
  // positions come from the same coordinate frames as the doorways.
  const beds = [], leaf = rng(114);
  function row(point, u0, v0, u1, v1, height, radius) {
    const n = Math.ceil(Math.hypot(u1 - u0, v1 - v0) / (radius * .85));
    for (let i = 0; i <= n; i++) {
      const t = n ? i / n : 0;
      const [x, z] = point(u0 + t * (u1 - u0), v0 + t * (v1 - v0));
      const y = W.groundAt(x, z);
      for (let j = 0; j < 5; j++) {
        const a = leaf() * Math.PI * 2, r = j ? radius * (.31 + leaf() * .3) : 0;
        const h = height * (j ? .56 + leaf() * .38 : .93 + leaf() * .12);
        beds.push([x + r * Math.cos(a), z + r * Math.sin(a), y + .12 + h,
          radius * (j ? .62 : .87), y + .094]);
      }
    }
  }
  peayBeds(row);
  ayresBeds(row);
  collegeBeds(row);
  westAyresBeds(row);
  tile(-530, 595, 4, beds, true);

  // Krutch Park's planting is in krutchTrees.js, added last. Consume the
  // draws of the 13 plants that stood here so the later ones keep theirs.
  for (let i = 0; i < 13 * 4; i++) river();
  // Append measured crowns at the end to preserve existing seeds.
  tile(-400, 425, 1, KAO_TREES, true);
  tile(-400, 425, 4, kaoShrubs(W), true);
  tile(-78, -857, 1, regasTrees(W), true);
  // Nine trees that the photographs disprove used four draws each.
  for (let i = 0; i < 36; i++) river();
  // The hedge grows below the iron fence, with its tips just below
  // the loops. Add it last to keep the other plantings deterministic.
  const hedge = [];
  for (let u = depotPath.start + .35; u < depotPath.end - .5; u += .36) {
    const [x, z] = terminalPoint(u, depotPath.rail + .72 + .12 * Math.sin(u * 7));
    hedge.push([x, z, depotGrade(u) + 1.28 + .08 * Math.sin(u * 2.3), .57]);
  }
  tile(-53, -838, 4, hedge, true);
  tile(158, -192, 6, krutchCrowns(W), true);
  tile(146, -182, 4, krutchShrubs(W), true);
  // December 2026: a bushy tree beside Ogden's sidewalk, and a cedar inside
  // the station's iron fence.
  const ogden = millPoint(103.6, -.55), cedar = millPoint(-2.6, -21.4);
  tile(94, -975, 1, [[...ogden, W.groundAt(...ogden) + 6.7, 2.35]], true);
  tile(19, -891, 3, [[...cedar, W.groundAt(...cedar) + 6.6, 2.5, W.groundAt(...cedar), [.3, .22, .035]]], true);
  // Sweetgums on Central, whose winter form depotStreet.js draws by hand.
  tile(166, -951, 5, YOUNG.map(([s, t, h]) => { const p = cornerPoint(s, t); return [...p, W.groundAt(...p) + h * .97, h * .235]; }), true, 'own');
  // Beside the Jackson lot and in the round court: leaves for limbs that are
  // modeled one by one.
  tile(195, -859, 4, [...jacksonLeaves(W), ...courtLeaves()], true, 'shoots');
  // Carmichael. The aerials and high returns agree on overlapping
  // crowns across the east bank. Trunk centers are estimates.
  tile(889, 923, 1, [
    [898.6, 916.1, 60.8, 6.1], [884.4, 926.9, 64.9, 7.2],
    [895.8, 931.4, 59.2, 5.9], [867.3, 937.5, 76.8, 7]
  ], true);
  // Six separated crowns between the truck yard and the water. The
  // April and October aerials resolve the row better than the old scan.
  tile(719, 501, 1, [
    [707.4, 510.1, 5.9, 2.27], [711.9, 505.6, 5.5, 2.15],
    [717.2, 502.4, 5.7, 2.22], [721.9, 498.8, 6, 2.37],
    [727.4, 495.4, 5.6, 2.15], [731.8, 491.8, 5.8, 2.26]
  ].map(([x,z,h,r]) => [x, z, W.groundAt(x,z) + h, r]), true);
  // L14. Four taller clumps and the brush on both sides of the drain.
  // The uppermost laser returns and spring infrared bands locate the
  // groups. Their roots follow the steep bank, including at low detail.
  const bankPlant = ([x, z, h, r]) => {
    const y = W.groundAt(x, z);
    return [x, z, y + h, r, y];
  };
  tile(400, 734, 1, [
    [350.1, 761.7, 6.1, 3.3], [370.1, 750.4, 5.3, 3.3], [410.4, 724.6, 6.1, 3.5],
    [430.2, 730.9, 7.2, 4.3]
  ].map(bankPlant), true);
  tile(400, 734, 4, [
    [341.7, 764.6, 2.8, 2.9], [345.9, 762.6, 2.7, 2.4], [347.4, 753.2, 3.4, 3.1],
    [354.6, 760, 2.5, 2.7], [355.4, 756.1, 2.5, 2.8], [360.4, 757.9, 2.1, 2.5],
    [360.6, 753.1, 3.3, 3.4], [364.6, 757.8, 2.3, 2.7], [364.9, 751.1, 3.4, 3],
    [368.3, 754.5, 1.8, 2.5], [370.3, 747.2, 3.1, 3.2], [372.7, 753.1, 2.5, 2],
    [384.7, 743, 3.5, 3.3], [386.7, 748.3, 3.8, 2.5], [392.3, 736.4, 3.5, 3.7],
    [394.8, 742.4, 2.5, 2.7], [399.9, 733.1, 3.5, 3.4], [400.8, 740.2, 2.1, 2.4],
    [404.1, 730.3, 3.3, 2.6], [406, 725.8, 3, 2.7], [413, 739.5, 3.5, 2.4],
    [416.1, 723.8, 3.9, 3.2], [416.8, 734.7, 3.4, 3], [420.4, 738.5, 2.5, 2],
    [424.2, 723.6, 2.2, 2.3], [425.2, 735.7, 2.8, 2.3], [426.3, 731.5, 3.4, 3],
    [434.4, 718.4, 2.7, 2.6], [435, 727.4, 3.8, 3], [438.1, 717.3, 2, 2.1],
    [439.5, 724.3, 3.4, 2.7], [442.1, 714.5, 2.3, 2.1], [442.6, 722.2, 2.7, 2.3],
    [448.7, 720.3, 3.6, 3.2], [450.5, 706.7, 4, 3.3], [452.8, 712.2, 3.2, 3],
    [455.8, 717.3, 3, 2.7], [456.3, 708, 3.3, 3.2], [458.4, 703.5, 3.5, 2.7]
  ].map(bankPlant), true);
  // Low scrub on the exposed slope under Henley and along the water.
  // The two views of the bridge show gaps in the rock face between
  // groups. Keep this measured tile after the other seeded plantings.
  tile(252, 808, 4, [
    [188.9, 853.9, 3.5, 3.2], [192.8, 850.1, 3.1, 2.8], [195.5, 847.3, 3.8, 3.5],
    [198.6, 841.5, 2.5, 2.7], [201.0, 838.6, 2.9, 2.9], [202.9, 846.8, 3, 2.8],
    [205.0, 835.6, 4, 3.9], [209.3, 834.8, 3.6, 3.6], [210.6, 840.3, 4.3, 3.9],
    [214.2, 830.8, 4.1, 3.4], [214.7, 838.6, 3.8, 3.9], [215.2, 844.3, 3.7, 2.9],
    [217.9, 826.7, 2.9, 2.6], [218.6, 835.9, 4.1, 3.2], [218.8, 843.2, 4.7, 3.8],
    [220.8, 824.2, 4, 2.8], [223.7, 826.8, 4, 3], [223.8, 837.1, 3.8, 3.3],
    [225.4, 818.4, 3.3, 2.6], [229.1, 817.2, 3.4, 3.2], [250.1, 804.6, 2.8, 2.1],
    [250.9, 799.7, 3, 2.3], [251.3, 813.2, 3, 2.6], [252.3, 801.8, 3.4, 3.2],
    [253.8, 797.4, 2.6, 2.3], [253.8, 812.9, 3.8, 3.2], [255.4, 797.1, 3.9, 3.0],
    [255.7, 800.3, 2.5, 2.1], [257.9, 793.9, 2.9, 2.3], [259.0, 794.2, 3.2, 2.4],
    [259.1, 798.3, 2.3, 2.1], [260.7, 793.4, 2.4, 2.1], [263.0, 789.6, 1.8, 2.1],
    [267.9, 792.3, 3.4, 3], [270.2, 783.6, 2.4, 2], [270.3, 793.4, 3.4, 2.9],
    [270.7, 787.5, 4.5, 3.5], [273.1, 781.2, 4.2, 3], [276.1, 779.0, 3.8, 3.1],
    [278.8, 779.6, 3.2, 2.8], [282.9, 777.4, 3.6, 3.5], [287.1, 776, 2.4, 2.6],
    [287.6, 773.5, 3, 2.9], [291.3, 772.8, 2.6, 3.3], [295.3, 769.6, 3.4, 2.8],
    [298.5, 769.7, 2.1, 2.3], [301.2, 767.9, 3.3, 2.8], [304.6, 769.2, 2.6, 2.4],
    [308.3, 765.9, 3.4, 3.6], [311, 766.2, 2.3, 2.2]
  ].map(bankPlant), true);
  // Young crowns between the parkway and the flyover. The 2025
  // aerial resolves the pair by the ramp and a new tree farther west.
  tile(648, -78, 1, [
    [628, -108.9, 6.6, 1.98], [641.2, -86.7, 5.6, 1.45],
    [646.5, -80.5, 6.25, 3.12], [658.8, -70.5, 5.9, 2.56],
    [642.8, -65.8, 6, 2.84], [650.1, -60.8, 5.2, 2.31]
  ].map(bankPlant), true);
  // Low brush on the rocky shelf west of Gay Street Bridge. Leave
  // the pale gully in the center and keep the existing taller trees.
  tile(495, 685, 4, [
    [469.7, 702, 2.3, 2], [471.1, 696.1, 2.9, 2.1], [475.3, 695.6, 2, 2.1],
    [479.6, 693.5, 1.9, 1.9], [478.7, 700, 2.2, 2.1], [482.1, 692.5, 2.8, 1.6],
    [483, 697.8, 2.7, 2.3], [487.1, 692.1, 1.7, 1.6], [490.2, 698, 1.5, 1.6],
    [492.6, 691.1, 2, 2], [494.8, 690.1, 1.4, 1.4],
    [502.9, 686.2, 1.9, 1.8], [505.4, 683.9, 2.4, 2.2], [506.9, 680.2, 2.2, 1.5],
    [511.2, 680.2, 3, 2.4], [512.2, 675.1, 3.1, 2.1], [511, 671.2, 2.6, 1.6],
    [513.7, 665.6, 4.3, 2.8], [519.3, 668.8, 3.7, 2.2], [519.5, 663.9, 4.7, 2.5],
    [521.1, 667.2, 3, 1.8], [524.5, 665.2, 2.8, 2.2]
  ].map(bankPlant), true);
  // October infrared picks out a second lobe on the Second Creek bank,
  // south of the small tree beside the upper landing.
  tile(-138,774,4,[
    [-135.9,770.6,2.3,1.56],[-138.4,773.9,1.98,1.47],[-139,775.8,1.67,1.25]
  ].map(bankPlant),true);
  // Five small crowns in the planted islands southwest of Vision.
  tile(901, -94, 1, [
    [887.49, -102.44, 4.7, 1.75], [892.53, -105.18, 2.8, 1.58],
    [905.24, -82.34, 2.5, 1.67], [901.52, -75.91, 3.2, 1.76],
    [913.49, -91.45, 3.6, 1.9]
  ].map(([x, z, h, r]) => {
    const y = W.walkAt(x, z);
    return [x, z, y + h, r, y];
  }), true);
  // The wooded hollow north of Nelson Avenue. These clusters of tall
  // returns continue between the mapped crowns. Preserve the clearing
  // on the east and the opening above the concrete drive.
  tile(848,-935,1,[
    [809,-966,30.9,5.2], [817,-968,27.6,4.4], [825,-967,31.8,4.1],
    [834,-967,34.1,5.3], [840,-968,26.7,3.9], [844,-968,25.2,3.4],
    [852.8,-968.9,31.5,4.2], [867,-963,37.2,4],
    [819,-952,35.1,4.8], [827.6,-943.9,39,5.6], [841.6,-950.8,37.3,4.3],
    [847.7,-945.3,40.5,6.2], [804,-942,36.4,5.4], [813.3,-935.3,43.5,5.5],
    [870.3,-938.1,40.6,6.2], [878.9,-939.1,42.8,6.8], [883.3,-929.7,45.2,6.7],
    [806,-931,40.4,4.9], [820,-924,39.3,4.3], [820,-916,40.3,4.4],
    [827,-912,41.5,4.1], [844.3,-920.8,49.9,6.4], [849,-918.4,50.8,7.2],
    [853,-926.4,46.9,6.8], [870,-920,44.7,6.8], [881,-919.7,45.4,6.4],
    [874.1,-913.4,48.7,5.9], [865.8,-906.5,55.2,7], [850.5,-904.3,53.2,6.2],
    [838,-907,46.1,4.9], [845,-907,52.6,5.9],
    [854,-944,39.6,5.6], [831,-950,36.5,4.7], [812,-952,35.6,5.2],
    [824,-919,40.6,3.6], [893,-944,36.5,5.2], [867.5,-899.7,54.1,6.1]
  ],true);
  // Short growth is visible along the two margins, including the
  // southern verge that was bare in the older laser survey.
  tile(846,-935,4,[
    [814,-911,1.8,2.3], [817.2,-909.8,2,2.4], [820,-910,3.5,2.9],
    [824,-909,3.7,3.3], [827.8,-907.7,4,3.5], [831,-906,4.3,3.6],
    [833,-902,3,2.9], [855,-958,2.8,3.1], [857,-955,2.7,2.9],
    [859.8,-954.1,2.5,2.8], [855.8,-946.9,3.4,3.2]
  ].map(bankPlant),true);
  // The crown at the head of the east Vision median is shrub height.
  const bedY = W.walkAt(906.37, -113.04);
  tile(906, -113, 4, [[906.37, -113.04, bedY + 1.22, 1.99, bedY]], true);
  // Staggered rows behind Coliseum Garage C. Preserve the narrow
  // break in the upper row near the entrance at the east end.
  tile(970,-320,1,[
    [930.4,-304.6,36.5,4.6], [943.3,-310.3,35.4,4.7], [951.5,-316.0,39.4,5.6],
    [961.1,-321.4,39.2,6], [969.0,-325.8,42.1,5.6], [992.6,-338.8,40.6,5.3],
    [1005.7,-345.1,47.1,5.9], [1006.7,-350.4,48.1,5.4],
    [934.3,-295.9,38.6,5.9], [941.4,-299.6,39.1,5.8], [949.0,-302.4,40.1,6.2],
    [960.9,-309.7,40.7,6.1], [966.9,-313.4,41.5,6.2], [971.4,-317.7,41.3,4.8],
    [980.7,-321.5,41.5,5.9], [985.6,-325.1,44.8,6.6], [997.4,-332.6,42.5,5.1],
    [1000.0,-327.0,41.9,4.8], [1004.4,-336.4,42.8,6.5],
  ],true);
  // Below Henley, near the railroad bridge. Laser returns put the
  // outer crowns above open water. Place their feet on the bank and
  // lean the trunks toward those returns, including the bare branches.
  tile(174, 870, 1, [
    [151.5, 898.1, 16.6, 4.8, -2.8, -4.4],
    [176.8, 876.8, 16.1, 4.2, -7.7, -12.1],
    [184.2, 859.2, 14.4, 4.2, -10, -1.2],
    [187.9, 849.7, 16.4, 5.1, -11.1, -5],
    [190.8, 849.2, 15.9, 4.8, -4, -4.2],
    [196.4, 842.6, 11.8, 4.6, -10.4, -4.2],
    [191.3, 862.5, 28.1, 5.3, -3.2, 0.9]
  ].map(([x,z,h,r,dx,dz]) => [x,z,h,r,W.groundAt(x,z),null,{lean:[dx,dz]}]), true);
  tile(174, 870, 4, [
    [149.2, 900.3, 3.3, 3.1], [153.6, 897.6, 3, 2.7], [155.5, 901.3, 3.2, 3.5],
    [158.8, 894.7, 2.6, 2.7], [162.1, 892.7, 3.2, 3.1], [165.2, 889.4, 3, 2.5],
    [173.9, 882.7, 2.4, 2.4], [177.1, 879.9, 3.2, 3.2], [178.2, 875.3, 2.9, 2.6],
    [181.7, 871.1, 2.4, 2.7], [184, 868.1, 3.6, 3], [182.8, 864.4, 3.1, 2.6],
    [184.7, 862.1, 3.6, 2.9], [187.3, 860, 3.1, 2.8], [186.5, 856.3, 3.8, 3.1],
    [191.9, 855.5, 3.9, 3.8], [191.3, 849.4, 3.8, 3.1]
  ].map(bankPlant), true);
  // Four deciduous crowns along the theatre path. The two tighter
  // rows behind the fountain stay green in the April aerial.
  tile(-910,993,1,[
    [-915.35,985.35,49,2.32], [-914.1,991.35,49.5,2.35],
    [-909.8,996.55,49.65,2.4], [-904.95,998.3,48.8,2.23]
  ],true);
  tile(-899,982,4,[
    [-910.5,977.1,46.7,1.77], [-908.2,976.2,46.9,1.81],
    [-905.7,975.65,47.05,1.88], [-903.1,975.6,47.4,1.9],
    [-900.5,976.05,47.1,1.86], [-898.2,977.2,47,1.74],
    [-893.9,982.2,46.95,1.7], [-892.95,984.6,46.8,1.76],
    [-892.62,987.1,46.6,1.81], [-892.92,989.55,46.4,1.69],
    [-893.8,992.05,46.5,1.8], [-895.1,994.23,46.6,1.76]
  ],true);
  // The larger crown west of the riverboat projects over water.
  // Keep the base at the bank and follow the high laser returns.
  tile(575, 337, 1, [
    [589.8, 330.7, 15.9, 5.8, 4.3, 7.9],
    [544, 348.4, 15.8, 4.3, -1.8, -5.8],
    [559.7, 342, 8.4, 3.4, .7, 1.4],
    [574.4, 335.2, 9.1, 3.5, 1.7, 2.4],
    [584.3, 332.7, 8.9, 3.4, 1.2, 2.8],
    [602.2, 323.8, 7.2, 3.2, .7, 1.4]
  ].map(([x,z,h,r,dx,dz]) => [x,z,h,r,W.groundAt(x,z),null,{lean:[dx,dz]}]), true);
  tile(575, 337, 4, [
    [540.1,351.1,2.4,1.8], [549.1,346.2,2.3,2.1],
    [552.8,345.1,2,2.1], [566.4,339.6,1.6,1.7], [569.5,338.5,1.9,1.7],
    [581.2,333.9,2.5,2.1], [586.6,331.4,3.3,2.5],
    [596.5,328.7,2.6,2.1], [599.4,326.8,2.2,1.8]
  ].map(bankPlant), true);
  // Two rows between the river walk and the upper drive. The existing
  // crowns at (566,315) and (607,312) remain in the mapped set.
  tile(562, 326, 1, [
    [536.5,329.8,11.5,4.1], [544.3,326,11.2,3.6], [559,319.5,10.9,3.2],
    [572.3,313.9,10,3.5], [580.8,310.1,10.2,3.5],
    [550,338.5,11.2,3.5], [556.6,336,9.9,3.4],
    [571.3,329,10.1,3.1], [585.5,322,10.1,3.9]
  ], true);
  // Four young trees around the south apron of the Performance Lawn.
  // Both NAIP flights resolve the crowns and the shadows cast onto
  // the paving. At their centers the older scan sees bare ground.
  tile(-355, 294, 1, [
    [-377.2, 310.8, 22.45, 3.42], [-369.1, 311.8, 22.65, 3.54],
    [-389.75, 284, 21.75, 2.65], [-321.45, 274.45, 22.15, 2.52]
  ], true);
  // Beside the grass terraces east of Henley. Keep the three crowns
  // on the paving separate from the lower planting at the path fork.
  tile(312,808,1,promenadeTrees.map(bankPlant),true);
  tile(323,810,4,[
    [320.6,804.7,2.3,1.74], [322.2,806.8,3.1,1.81],
    [323.9,809.9,3.6,1.86], [325.2,812.95,4.2,2.44]
  ].map(bankPlant),true);
  // The row east of James White Parkway follows the bend in the
  // maintenance track. Three crowns share the large detection by the
  // upper curve. Two more stand in the median across the road.
  tile(459, -552, 1, [
    [446.3,-584.8,30.6,3.1], [465.4,-573.5,32.3,3.1],
    [465.9,-568.7,30.3,2.35], [467.2,-564.3,30.9,2.55],
    [452,-565.8,28.6,2.5], [479.4,-544.8,31.8,2.4],
    [476.2,-532.8,30.8,2.6], [473,-522.7,27.4,2.5],
    [476,-511.5,28.1,2.65], [416.8,-527.3,29.6,2.9],
    [391.4,-520.1,24.4,2.65], [457.8,-545.7,30.1,3.95],
    [400.6,-548.7,24.6,2.9]
  ], true);
  // Low shrubs beside the western hill flats, south of Town View.
  tile(679, -494, 4, [
    [677.5,-496.3,1.35,.78], [678.6,-494.45,1.1,.72],
    [679.85,-492.3,1.25,.8], [681.3,-490.5,.9,.63]
  ].map(bankPlant), true);
  // East of Gay Street Bridge, two groups divided by a clear
  // stone apron. The low brush grows on the graded riverbank.
  tile(622, 576, 4, [
    [581.7,606.9,3.6,1.95], [583.5,606.5,3.8,2.13], [585.8,604.4,4.1,2.32],
    [588.1,602.1,4.3,2.24], [590.7,601.4,4.2,2.35], [593.1,598.5,4.5,2.5],
    [595.9,597.7,4.9,2.54], [598.5,597.9,3.8,2.1], [601.3,596.4,3.65,1.96],
    [603.5,594.8,4.3,2.16], [605.6,593.8,3.35,1.75], [607.6,593.1,3.1,1.77],
    [609.7,591.2,3.6,2.11], [612.2,588.8,3.4,1.98], [614.7,587.5,3.1,2.04],
    [617,584.4,3.25,1.87], [619,582.1,3.2,1.66], [621.2,580.7,3.5,1.97],
    [623.3,578.6,2.6,1.72], [625.1,577.0,2.46,1.72], [627.5,575.1,3.15,2.02],
    [629.2,573.0,2.6,1.72], [631.4,570.6,2.5,1.81], [633.6,568.8,2.4,1.46],
    [635.7,567.8,2.15,1.77], [637.4,566.9,1.8,1.32], [645.4,559.0,2.8,1.72],
    [647.2,556.2,3.85,2.15], [649.4,554.4,3.45,2.03], [651.3,552.6,3.35,2.04],
    [653.3,552.4,2.86,1.67], [655.2,551.2,2.9,1.63], [657.2,549.3,3.15,1.73],
    [659.2,548.7,3.15,1.85], [661.5,547.2,3.42,1.77], [663.5,546.0,3,1.77]
  ].map(bankPlant), true);
  // The low patch between the tapered roof at Rock Street and the
  // westbound lanes on Neyland. Keep the grass in the median open.
  tile(22, 530, 4, [
    [18.4,532.1,1.14,1.4], [20.1,532.6,1.35,1.56],
    [22.2,531.3,1.44,1.65], [23.8,529.7,1.17,1.5],
    [25.4,528.6,1.28,1.38]
  ].map(bankPlant), true);
  // Two overlapping crowns above the smaller roadside tree at the
  // southwest tip. The profile climbs from y 28 to 32 toward Neyland.
  tile(11,541,0,[
    [8.1,538.8,28.1,5.36], [13.25,543.7,32.25,6.45]
  ].map(([x,z,top,r]) => [x,z,top,r,W.groundAt(x,z)]), true);
  // The median of West Summit Hill Drive. Positions and crowns are from the
  // aerials of April 2023 and October 2025, heights from the 2016 survey or
  // judged from the shadow (references/summit-hill-median.md).
  tile(-60, -410, 1, [
    [-203.3,-245.7,5,1.5], [-197.3,-248.2,5,1.5], [-191,-251,5,1.7], [-172.5,-267,7,2.2], [-162,-281.3,5.5,1.9],
    [-115.5,-370,9,3.4],
    [-64,-425.6,6,2.5], [-57.6,-429.7,7,2.7], [-51.3,-433.8,7,2.8], [-45.3,-437.6,7.5,2.9],
    [-36.5,-441.2,8.5,3], [-31,-443.5,9,3], [-22,-447.3,10.3,3.2], [-9.3,-453,10.4,3.6],
    [7.8,-462,6,2.6], [25,-471.3,10,3.4], [36.5,-476,10.3,3.4],
    [73.8,-492,8.6,3.4], [183.2,-614,5,2.3], [203.8,-634.6,8.7,3.1]
  ].map(bankPlant), true);
  scene.add(inSeason(handGrown(grown), 'winter'));
  function tile(cx, cz, kind, ids, measured = false, winter = '') {
    let count = ids.length; const green = kind === 3 || kind === 4 && !winter, turns = measured && ids[0]?.[6]?.turn && new T.InstancedBufferAttribute(new Float32Array(ids.map(p => p[6].turn)), 1), leaf = green ? tm : turns ? chosen : fall, leafDepth = green ? dmat : fallDepth;
    const limbs = shapes[kind] && winter !== 'own' ? [shapes[kind].hi, shapes[kind].lo].map(G => { const m = new T.InstancedMesh(G, barkMat, ids.length); m.customDepthMaterial = barkDepth; m.receiveShadow = true; return m; }) : null;
    const bare = (at, x, z) => { if (!limbs) return; const own = closeWinter(x, z); if (own) strip(M, kind); for (const m of limbs) m.setMatrixAt(at, own ? NONE : M); };
    // Clusters that hang on one tree share its color.
    const mesh = [hi[kind], lo[kind]].map(G => { if (turns) { const own = new T.BufferGeometry(); own.setIndex(G.index); for (const k in G.attributes) own.setAttribute(k, G.attributes[k]); G = own.setAttribute('aTurn', turns); } const m = new T.InstancedMesh(G, leaf, ids.length); m.customDepthMaterial = leafDepth; m.receiveShadow = true; return m; });
    // Foliage that falls goes after the rest, so that winter can leave it out.
    const falling = measured ? ids.filter(p => p[6]?.falls).length : 0; let stay = 0, gone = ids.length - falling;
    if (measured) ids.forEach(([x, z, top, radius, y = W.outAt(x, z), tint, { crown = 2 * radius, falls, lean } = {}], j) => {
      const w = radius / reach[kind], h = Math.max(kind === 4 ? .16 : 2, top - y);
      Q.setFromAxisAngle(up, river() * 6.28);
      const scale = new T.Vector3(w,h,w);
      if (lean) {
        // Rotate the whole tree around its root. Use a longer trunk
        // for the same rise so the GLB's rotation and scale match.
        const axis = new T.Vector3(lean[0],h,lean[1]);
        scale.y = axis.length();
        Q.premultiply(new T.Quaternion().setFromUnitVectors(up,axis.normalize()));
      }
      M.compose(new T.Vector3(x, y - .15, z), Q, scale);
      col.setHSL(.23 + river() * .07, .4 + river() * .13, (kind === 4 ? .075 : .115) + river() * .06);
      if (kind === 7) col.multiplyScalar(.64);
      if (tint) { const f = .9 + .2 * h1(j, 23); col.setHSL(tint[0], tint[1] * f, tint[2] * f); }
      if (ids === broad || ids === marketTrees) col.multiplyScalar(.73);
      // Yellow leaves above the west rail in the north view of Ayres.
      if (x === -543.42 && z === 522.55) col.setHSL(.103, .764, .201);
      if (x === -453.1 && z === 563.5) col.setHSL(.115, .66, .243);
      if (x === -435.7 && z === 603.1 || x === -590 && z === 594.36) col.setHSL(.039, .466, .152);
      if (x === -582.24 && z === 601.16) col.setHSL(.164, .613, .182);
      if (x === -588.9 && z === 601.59) col.setHSL(.276, .292, .068);
      const at = falling ? falls ? gone++ : stay++ : j;
      for (const m of mesh) { m.setMatrixAt(at, M); m.setColorAt(at, col); }
      bare(at, x, z);
      if (kind !== 4 && crown) out.list?.push({ x, z, y, h, crown });
    });
    else if (kind === 4) ids.forEach((id, j) => { const [x, z, h, y, ever] = low[id], w = h * (1.05 + r() * .55); M.compose(new T.Vector3(x, (y ?? W.groundAt(x, z)) - .12, z), Q.setFromAxisAngle(up, r() * 6.28), new T.Vector3(w, h, w * (.85 + r() * .3))); const f = r(); col.setHSL(f < .8 ? .22 + r() * .09 : f < .93 ? .03 + r() * .05 : .12, f < .8 ? .3 + r() * .2 : .5, f < .8 ? .07 + r() * .055 : .13); if (ever > 1) col.setHSL(.13 + r() * .07, .3 + r() * .2, .2 + r() * .14); else if (ever) col.setHSL(.255 + r() * .05, .42 + r() * .16, .085 + r() * .05);
      // Discard false bank shrubs after assigning color and size so
      // that the rest of the city keeps its seeded vegetation.
      if (y === null && (onClinchPromenade(x, z) || inPond(x, z) || (x > -237 && x < -224 && z > 86 && z < 104))) { count--; return; }
      const at = j - (ids.length - count);
      for (const m of mesh) { m.setMatrixAt(at, M); m.setColorAt(at, col); }
    });
    else ids.forEach((id, j) => (r => { const x = t.x[id] / 10, z = t.z[id] / 10, sq = Math.abs((x - 78) * .41 + (z + 326) * .912) < 92 && Math.abs((x - 78) * .912 - (z + 326) * .41) < 26, h = clamp(t.h[id] / 7, sq ? 6.5 + r() * 2.5 : 3.5, 30) * (kind === 3 ? 1.12 : 1), w = clamp(t.r[id] / 20 / reach[kind], h * (kind === 3 ? .8 : .62), h * (kind === 3 ? 1.1 : 1.75)); M.compose(new T.Vector3(x, (t.on?.[id] || W.groundAt(x, z)) - .1, z), Q.setFromAxisAngle(up, r() * 6.28), new T.Vector3(w * (.94 + r() * .12), h, w * (.94 + r() * .12))); const made = M.clone().elements;
      if (kind === 3) col.setHSL(.24 + r() * .07, .3 + r() * .18, .085 + r() * .05); else { col.setRGB(t.c[id * 3] / 255, t.c[id * 3 + 1] / 255, t.c[id * 3 + 2] / 255, T.SRGBColorSpace); col.getHSL(hsl); // turned leaves only where the October photo shows them, and a maple here and there
        const f = t.f?.[id] >= 0 ? .5 : r(), g = f < .035 ? .02 + r() * .025 : hsl.h < .125 ? .05 + r() * .04 : hsl.h < .17 ? .115 + r() * .04 : .185 + clamp((hsl.h - .17) * .5, 0, .06) + r() * .035, warm = g < .1; col.setHSL(g, warm ? .5 + r() * .2 : Math.min(.5, hsl.s * 1.1 + .2), warm ? .16 + r() * .07 : clamp(hsl.l * (.7 + r() * .3), .07, .2));
        // The photographs show summer. Most crowns that the October aerial
        // caught turning go back to a deep green, after the same random
        // draws so that no other tree changes.
        const turned = warm && h1(id, 11) < .1; col.getHSL(hsl); if (!turned) col.setHSL(.225 + h1(id, 13) * .055, .36 + h1(id, 17) * .14, warm ? .105 + h1(id, 19) * .05 : clamp(hsl.l * .95, .085, .165)); }
      // Preserve the random draws and the existing tile at both distances.
      // Bare verge beside the west parking row at South Bell.
      if (x === 965.6 && z === -1003.2) { count--; return; }
      const town = z > -510 ? hillFlatsTree(x, z) : townViewTree(x, z);
      if (town === null) { count--; return; }
      if (town) {
        const [a, b, height, radius] = town, width = radius / reach[kind];
        M.compose(new T.Vector3(a, W.groundAt(a, b) - .1, b), Q, new T.Vector3(width, height, width));
      }
      // The canopy detections straddle the West Depot walk. Keep the
      // western overhang on the bank and the other trunks by the curb.
      const depotTree = depotTrunks.get(x);
      if (depotTree && depotTree[0] === z) {
        const [, u, radius, v = depotPath.treeRow] = depotTree, [a, b] = terminalPoint(u, v);
        const w = radius / reach[kind];
        M.compose(new T.Vector3(a, W.groundAt(a, b) - .1, b), Q, new T.Vector3(w, h, w));
      }
      // The same row toward Central. The December 2026 photographs fix
      // the trunks, the crown widths and the heights.
      const oak = oakTrunk(x, z);
      if (oak) {
        const [a, b, height, radius] = oak, w = radius / reach[kind];
        M.compose(new T.Vector3(a, W.groundAt(a, b) + .05, b), Q, new T.Vector3(w, height, w));
      }
      // The 2016 crowns reach 49.34 m and 51.77 m respectively.
      // Move the roots from the paths into the mapped planting beds,
      // after assigning the existing size, color and orientation.
      const root = rootInKrutch(x, z);
      if (root) M.setPosition(root[0], W.groundAt(...root) - .1, root[1]);
      if (atGroveCrown(x, z)) {
        const [u, , v] = groveTrunk;
        M.setPosition(u, W.groundAt(u, v) - .1, v);
      }
      // The old Ayres crown was on the lawn. The 2025 aerial and the two
      // southwest views place a smaller tree beside the west side door.
      if (x === -540.3 && z === 603.7) {
        const base = new T.Vector3(-539.26, W.groundAt(-539.26, 593.78) - .1, 593.78);
        M.compose(base, Q, new T.Vector3(1.827 / reach[kind], 51.49 - base.y, 1.827 / reach[kind]));
        col.setHSL(.202, .404, .205);
      }
      // The crown north of West Hill runs along the City County walkway.
      // In 2584597SW the branches leave its parapet clear at deck level.
      if (x === 316.8 && z === 242.6) {
        M.compose(new T.Vector3().setFromMatrixPosition(M), Q.setFromAxisAngle(up, .424 + Math.PI), new T.Vector3(6.8, h, 13.2));
      }
      // The 2026 skyline view places this crown at 49 m. Keep the
      // existing tree and its rotation and color.
      if (x === 102.5 && z === -558.3) {
        const base = new T.Vector3().setFromMatrixPosition(M);
        M.compose(base, Q, new T.Vector3(5.9 / reach[kind], 49.2 - base.y, 5.9 / reach[kind]));
      }
      // The crown at Carhart sits below the cornice in both street
      // views. Keep the trunk and the canopy width from the aerial.
      if (x === 141.6 && z === -802.3) {
        const base = new T.Vector3().setFromMatrixPosition(M);
        M.compose(base, Q, new T.Vector3(3.48 / reach[kind], 7.54, 3.48 / reach[kind]));
      }
      // Replace generic crowns only after consuming their original
      // random samples, so all other trees keep their colors and rotations.
      // The two pergolas outside the art museum register as tree crowns.
      // The two older trees behind Craighead-Jackson are gone by 2025.
      if (!t.h[id] || siteCleared(x, z) || x === -518.2 && z === 601.6 || x === -511.7 && z === 592.8 ||
          x === -487.6 && z === 581.2 || x === -474.8 && z === 578.3) { count--; return; }
      if (x === 197.7 && z === -861.8 || marketCanopy.some(([a, b]) => x === a && z === b) ||
          replacedOnWalnut(x, z) || replacedInKrutch(x, z) || kaoTree(x, z) || x === 347.2 && z === 153.7 || x === 333.9 && z === 156.2 ||
          x === -584.4 && z === 605.4 || x === -589.7 && z === 594.1 ||
          x === -600.3 && z === 568.2 || x === -629.2 && z === 565.5 ||
          // This crown grows inside the stockade, opposite the office.
          x === 755.8 && z === -6.1 ||
          // The upright detection is replaced by the leaning tree above.
          x === 589.8 && z === 330.7 ||
          // Crown centres over the covered stairs and brick blocks at the hill flats.
          x === 754.6 && z === -502.3 || x === 676.4 && z === -503.4 ||
          x === 685.8 && z === -540.4 || x === 613.4 && z === -489.2 ||
          x === 659.5 && z === -540.2 || x === 635.9 && z === -448.6 ||
          x === 722.3 && z === -498.5 || x === 738.1 && z === -511.4 ||
          x === 700.6 && z === -533.8 || x === 714.4 && z === -524.5 ||
          x === 661.5 && z === -504.3 ||
          // The planted walk of Knoxville Station, seen again on the ground below it.
          x === 518.8 && z === -204.7 || x === 553.6 && z === -224.1 ||
          x === 571.2 && z === -234.5 || x === 590.4 && z === -239.5 ||
          // Canopy over the tracks does not locate a trunk beside the rails.
          x === -205.2 && z === 867.3 || x === 792.3 && z === 474.1 ||
          // Six false detections on turf north of Garage C. The west
          // tree shifts to the row and the east crown gets narrower.
          x === 954.1 && z === -338.8 || x === 985.8 && z === -357.3 ||
          x === 969.4 && z === -352.8 || x === 960.8 && z === -346.3 ||
          x === 933.7 && z === -318.8 || x === 930.8 && z === -329.7 ||
          x === 924.2 && z === -313.2 || x === 1005.7 && z === -345.1 ||
          // Parkway lawn. Two grass detections and eight crowns replaced
          // at the smaller trees along the track after the seeded draws.
          x === 458.3 && z === -544.4 || x === 398.1 && z === -548.6 ||
          x === 485.5 && z === -582.1 || x === 472.7 && z === -590.3 ||
          x === 465.2 && z === -568.1 || x === 454.2 && z === -566.5 ||
          x === 477.4 && z === -551.2 || x === 473.3 && z === -539.6 ||
          x === 477.8 && z === -518.4 || x === 476.4 && z === -531.3 ||
          // Open verge and median beside the Cinderella mast and sign.
          x === -823.5 && z === -699.1 || x === -841.1 && z === -612.6 ||
          // The Tulip mast, grass slope and ramp shoulders in both flights.
          x === -895.8 && z === -518.5 || x === -900.1 && z === -511.6 ||
          x === -894.4 && z === -499.2 || x === -870.1 && z === -542.2 ||
          x === -877.4 && z === -539.9 || x === -890.5 && z === -528.6 ||
          x === -879.9 && z === -517.3 || x === -874.3 && z === -527.8 ||
          x === -911.2 && z === -549.6 ||
          // Three detections merge the rows at the theatre fountain.
          x === -900.7 && z === 975.7 || x === -909.3 && z === 996.7 ||
          x === -913.9 && z === 991.8 ||
          // The six parkway detections include a roadside sign, turf
          // and an oversized crown over two smaller plantings.
          x === 646.4 && z === -64.4 || x === 658.5 && z === -73.8 ||
          x === 647.4 && z === -81.4 || x === 644.2 && z === -88.6 ||
          x === 670.8 && z === -84.2 || x === 667.9 && z === -76.5 ||
          // No tall returns on the Rock Street slope or in the
          // gap between Neyland's fourth and fifth median trees.
          x === 21.5 && z === 533.5 || x === 27.7 && z === 526.7 ||
          x === 46.3 && z === 536.4 ||
          // Low brush along the trailer yard, with a gap by the apron.
          x === 582.4 && z === 609.3 || x === 591.3 && z === 599.6 ||
          x === 615.4 && z === 585.8 || x === 648.8 && z === 554.1 ||
          x === 658.6 && z === 548.6 ||
          // Replace the two merged south-bank detections with the row above.
          x === 703.6 && z === 511.4 || x === 726.7 && z === 493.8 ||
          // Sherrod at Mimosa. Open turf beneath the overhead lines.
          x === 726.8 && z === 879.7 ||
          // Lawn outside James White’s Fort, clear in the survey and 2025 aerial.
          x === 744.2 && z === 35.4 || x === 761.3 && z === 32.3 || x === 738.1 && z === 22.1 ||
          x === -458.2 && z === 603.4 || x === -453.1 && z === 563.5 ||
          x === -463.2 && z === 585.4 || x === -435.7 && z === 603.1 ||
          x === -459.1 && z === 570.9 ||
          x === -529.5 && z === 486.3 || x === -520.7 && z === 510.8 ||
          x === -546.4 && z === 522.7 ||
          x === 358.6 && z === 146.1 || x === 378.9 && z === 141.2 ||
          x === -15.7 && z === 333.7 || x === -9.1 && z === 341.7 || x === -5.5 && z === 357.4 ||
          x === 177.8 && z === 168.8 || x === 116.6 && z === 216.8 || x === 142.8 && z === 205.5 ||
          x === 551.2 && z === 172.2 || x === 546.5 && z === 168.4 ||
          x === -402.6 && z === 33.5 || x === -418.5 && z === -18.7 ||
          x === -422.1 && z === -29.1 || x === -399.6 && z === 41.6 ||
          x === -415.8 && z === -9.9 || x === -428.2 && z === -45.4 ||
          x === 231.3 && z === 212.8 || x === 240.3 && z === 227.5 ||
          x === 305.2 && z === 176.6 || x === 288.5 && z === 186.6 ||
          x === -242.4 && z === 807.5 || x === -252.7 && z === 807.6 || x === -236.9 && z === 812.7) { count--; return; }
      const at = j - (ids.length - count);
      for (const m of mesh) { m.setMatrixAt(at, M); m.setColorAt(at, col); } bare(at, x, z);
      // The survey's own size, unless one of the corrections above changed it.
      if (out.list) { const e = M.elements, same = e[0] === made[0] && e[5] === made[5] && e[10] === made[10], X = e[12], Z = e[14];
        out.list.push({ id, x: X, z: Z, y: t.on?.[id] || W.groundAt(X, Z), h: same ? t.h[id] / 7 : e[5], crown: same ? 2 * w * reach[kind] : reach[kind] * (Math.hypot(e[0], e[2]) + Math.hypot(e[8], e[10])), ...same && { found: t.r[id] / 10 }, ...id >= from && { fill: true } }); } })(id < from ? r : filling));
    for (const m of limbs ? [...mesh, ...limbs] : mesh) m.count = count;
    if (falling) for (const m of mesh) bareInWinter(m, count - falling);
    if (kind === 4 && !measured) mesh[1] = new T.Object3D(); // only the large riverside shrubs read from a distance
    for (const m of mesh) if (m.isMesh) { m.computeBoundingSphere(); m.boundingSphere.radius += 6; scene.add(m); } { // the light tree throws the near trees' shadows: it has instances only while the shadow map is drawn
      const cast = (near, G, mat, depth) => { const s = new T.InstancedMesh(G, mat, ids.length); s.instanceMatrix = near.instanceMatrix; s.instanceColor = near.instanceColor; s.customDepthMaterial = depth; s.castShadow = true; s.boundingSphere = near.boundingSphere.clone(); s.count = 0; s.onBeforeShadow = () => { s.count = near.count; }; s.onAfterShadow = () => { s.count = 0; }; near.add(s); };
      cast(mesh[0], lo[kind], leaf, leafDepth); if (limbs) { for (const m of limbs) { m.boundingSphere = mesh[0].boundingSphere.clone(); m.visible = false; scene.add(m); } cast(limbs[0], shapes[kind].lo, barkMat, barkDepth); } }
    if (winter) for (const m of mesh) if (m.isMesh) { const G = new T.Object3D(); G.name = 'leaves_only'; scene.remove(m); G.add(m); scene.add(inSeason(G, 'spring', 'summer', 'autumn')); }
    out.trees.push({ x: cx, z: cz, kind, hi: mesh[0], lo: mesh[1], bare: limbs && { hi: limbs[0], lo: limbs[1] } });
  }
}
