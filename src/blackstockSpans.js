// Middle level of the Blackstock interchange. The initial elevation
// sample blended two crossing flyovers into these two lower decks.
// Centerline stations in decimeters. See references/stripes/interstates.md.
import {deckShapes, sampleDeck} from './decks.js';
import {forkShoulders} from './i40.js';
import {callawaySpans} from './callawayRamp.js';

const east = {ends:[-4545,-3619,-7857,-7330], n:84, start:64,
  heights:[339,338,338,338,338,337,337,336,336,336,336]};
const west = {ends:[-8438,-5606,-8139,-7153], n:27, start:12,
  heights:[335,335,336,336,336,336,337,337,337,338,338,338,338,339]};
function profile([p,w,c]) {
  return w===91 && c===0 && [east,west].find(({ends:[x,z,u,v],n}) =>
    p.length===3*n && p[0]===x && p[1]===z && p.at(-3)===u && p.at(-2)===v);
}

// The upper ramp also pulled up three terrain samples along the
// western shoulder. Match the pavement on either side of its shadow.
function westShoulder(W,changed) {
  for (const [z,y] of [[-720,33.45],[-716,33.45],[-712,33.35]]) {
    const k = (1024+z)/4*513+51; // x = -820
    W.ground[k] = Math.min(W.ground[k],y);
  }
  for (let z=-722; z<=-710; z+=4) for (const x of [-822,-818]) {
    W.navH[W.cell(x,z)] = W.groundAt(x,z);
    for (const u of [x-1,x+1]) for (const v of [z-1,z+1]) {
      const k = (1023+v)/2*1024+(1023+u)/2;
      W.surf[k] = W.groundAt(u,v);
      changed.add(k);
    }
  }
}

export function gradeBlackstock(W) {
  const decks = (W.city.decks ?? []).filter(d=>profile(d));
  if (!decks.length) return;
  for (const d of decks) {
    const {start,heights} = profile(d);
    heights.forEach((h,i)=>{ d[0][3*(start+i)+2] = h; });
  }
  const {D} = deckShapes(decks);
  forkShoulders(D);
  const changed = new Set();
  if (decks.some(d=>profile(d)===west)) westShoulder(W,changed);
  for (const d of D) {
    const {start,heights} = profile(d.src);
    sampleDeck({...d,P:d.P.slice(0,start+heights.length+1)},start-1,(k,y)=>{
      W.surf[k] = Math.max(W.groundAt((k%1024)*2-1023,(k>>10)*2-1023),y);
      changed.add(k);
    });
  }
  // Restore the upper slabs where the triangles overlap. The lower
  // streets stay on the existing walking grid below both levels.
  const upper = W.city.decks.filter(([p,w,c]) =>
    c===0 && w===56 && (p[0]===-8732 && p[1]===-7942 || p[0]===-8684 && p[1]===-7954));
  const ramps = deckShapes(upper).D;
  callawaySpans(ramps);
  for (const d of ramps) sampleDeck(d,0,(k,y)=>{
    if (changed.has(k)) W.surf[k]=Math.max(W.surf[k],y);
  });
}

export function middleSpan(d) {
  return !!profile(d.src);
}

export function westTerminal(d,i) {
  return profile(d.src)===west && i===west.n-2;
}

// The procedural pier test only knows about streets at ground level.
// Seat the supports on the sloping bank, omit arches across a roadway,
// and move one paired support past the middle deck, one station east.
export function blackstockPier(d,i) {
  if (d.axis) {
    if (d.src[0][0]===-8732 && i===26) return i;
    if (d.src[0][0]===-8684 && (i===19 || i===26 || i===34)) return i===19 ? 20 : i;
  }
  if (!middleSpan(d)) return;
  if (d.P.length===84 ? i===65 || i===72 : i===12 || i===19) return i;
}
