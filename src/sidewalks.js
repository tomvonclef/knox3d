// What each street's sidewalk is made of. references/sidewalks.md lists the
// photographs behind each entry and says which ones are estimates.
//
// The ground shader finds a paving here by number. paintSidewalks() writes
// that number, and the direction of the street, into the material map before
// it goes to the graphics card. Curbs stay where they are mapped (curbs.js).

const rgb = hex => [1, 3, 5].map(i => Math.pow(parseInt(hex.slice(i, i + 2), 16) / 255, 2.2));

// Patterns
const SLABS = 0, FIELD = 1, HERRINGBONE = 2, COURSES = 3, DYED = 4, PEBBLES = 5, POLYGONS = 6;

// long, across: distance between joints along and across the walk, in
//   meters. An across of 0 leaves the walk one slab wide.
// age: 0 for new concrete to 1 for stained, cracked and patched
// strip: width of the brick laid behind the curb
// lot: how far the walk carries on in front of a parking lot
// over: true where it also covers paving that the map shows as a plaza
const base = {
  pattern: SLABS, long: 1.52, across: 1.52, tone: '#b1aba2', age: .5, strip: 0,
  curb: '#a9a49a', width: .17, yellow: 0, lot: 0, over: false, reach: 5
};
const style = o => ({ ...base, ...o });

export const pavings = {
  // Gay Street
  clay: style({ pattern: FIELD, tone: '#8f7f75', long: 3.9, across: 3.35, age: .12, curb: '#bdb5a6', width: .18, lot: 5, over: true, reach: 7 }),
  salmon: style({ pattern: DYED, tone: '#aa8a7a', long: 2.85, across: .95, age: .4, curb: '#b9b2a5', width: .2, lot: 5, over: true, reach: 7 }),
  stoneCurb: style({ long: 1.8, across: 1.5, tone: '#aba69d', curb: '#b7ac98', width: .24, lot: 2.4, over: true }),
  redBrick: style({ pattern: COURSES, tone: '#8a6e62', age: .25, curb: '#a8a49c', width: .2, lot: 5, over: true, reach: 7 }),
  northGay: style({ long: 2.4, across: 2.1, tone: '#c0b9ac', age: .2, curb: '#beb7aa', width: .2, lot: 2.2 }),

  // Market Street and Union, Clinch and Locust
  market: style({ long: 2.4, across: 2.3, tone: '#bcb9af', age: .08, strip: .72, curb: '#b9b6ad', width: .16, yellow: .75, lot: 2.8 }),
  marketNorth: style({ long: 1.9, across: 1.6, tone: '#b8a88f', age: .35, yellow: .6, lot: 2, over: true }),
  orange: style({ pattern: HERRINGBONE, tone: '#98755f', age: .4, yellow: .85, width: .19, lot: 3, over: true, reach: 6 }),
  pebble: style({ pattern: PEBBLES, long: 2.6, across: 0, tone: '#ab9f8b', age: .45, yellow: .3, lot: 2 }),
  union: style({ long: 2, across: 1.8, tone: '#aca79e', age: .4, yellow: .8, lot: 2 }),
  oldBrick: style({ pattern: COURSES, tone: '#8f6f60', age: 1, curb: '#b0aca2', width: .3, lot: 2.4, reach: 6 }),
  paleWide: style({ long: 2.2, across: 2.2, tone: '#bfb9ad', age: .1, curb: '#bab4a8', lot: 2.4 }),
  darkWide: style({ long: 2.3, across: 1.9, tone: '#96928a', age: .85, curb: '#96918a', lot: 2.2 }),
  tan: style({ long: 1.8, across: 1.8, tone: '#b9a68d', age: .35, curb: '#b0a28c', lot: 2.2 }),
  plain: style({ long: 1.5, across: 0, tone: '#afa99f', age: .5, yellow: .35, lot: 1.8 }),

  // The walks and plaza of Krutch Park, painted by krutchGround.js
  krutch: style({ long: 2.4, across: 2.4, tone: '#b3aea3', age: .45, yellow: .6, lot: 2 }),

  // South and east of Market Square
  small: style({ long: 1.05, across: 1.05, tone: '#aca598', age: .55, lot: 2.1 }),
  brown: style({ long: 1.5, across: 1.5, tone: '#a39484', age: .6, curb: '#9e9688', lot: 1.8 }),
  slate: style({ long: 1.8, across: 0, tone: '#77777a', age: .3, curb: '#918e88', width: .15, lot: 1.8 }),

  // Old City, Vine and Summit Hill
  patched: style({ long: 1.95, across: 1.75, tone: '#99938a', age: 1, curb: '#7c7871', width: .22, lot: 1.9 }),
  jackson: style({ long: 1.35, across: 1.35, tone: '#c0b7a8', age: .12, curb: '#bcb4a6', width: .2, lot: 2.4 }),
  vine: style({ long: 1.75, across: 0, tone: '#b7aa96', age: .35, lot: 1.8 }),
  narrow: style({ long: 1.5, across: 0, tone: '#a8a297', age: .55, lot: 1.6 }),

  // Fort Sanders, the campus and everywhere else
  fort: style({ long: 1.25, across: 0, tone: '#9d988e', age: .95, curb: '#969187', width: .21, lot: 1.4 }),
  fortNew: style({ long: 1.5, across: 0, tone: '#b2aca1', age: .4, width: .18, lot: 1.4 }),
  hill: style({ long: 1.5, across: 1.25, tone: '#8f8b84', age: .8, curb: '#a8a297', width: .4, lot: 2.4 }),
  campus: style({ long: 1.8, across: 1.8, tone: '#b8b1a5', age: .25, curb: '#b0aa9f', lot: 2 }),
  polygons: style({ pattern: POLYGONS, long: 2.7, across: 2.7, tone: '#bbb4a7', age: .15, curb: '#b3ada1', over: true, lot: 2.4 }),
  worn: style({ long: 1.25, across: 1.25, tone: '#a09a8f', age: .8 }),
  road: style({ long: 3, across: 0, tone: '#aeaaa1', age: .4, width: .15 })
};
const names = Object.keys(pavings);
export const pavingId = name => names.indexOf(name) + 1;

// The first line that fits a stretch of street decides it, and where two
// walks meet at a corner the earlier line carries on to its own curb.
// A box is [x0, x1, z0, z1] and side is the side of the street.
const all = [-1e4, 1e4, -1e4, 1e4];
const south = z => [-1e4, 1e4, z, 1e4], north = z => [-1e4, 1e4, -1e4, z];
const east = x => [x, 1e4, -1e4, 1e4], west = x => [-1e4, x, -1e4, 1e4];
const streets = [
  ['South Gay Street', 'salmon', north(-496)],
  ['South Gay Street', 'clay', north(110)],
  ['South Gay Street', 'stoneCurb', all, 'west'],
  ['South Gay Street', 'redBrick', all, 'east'],
  ['Union Avenue', 'orange', [160, 222, -1e4, 1e4], 'south'],
  ['Market Street Southwest', 'market', south(-124)],
  ['Market Street Southwest', 'marketNorth', all],
  ['Locust Street Southwest', 'oldBrick', [-110, -60, -172, -95], 'west'],
  ['Union Avenue', 'oldBrick', [-125, -80, -1e4, 1e4], 'south'],
  ['Union Avenue', 'pebble', [62, 140, -1e4, 1e4], 'north'],
  ['Union Avenue', 'union', all],
  ['North Gay Street', 'northGay', all],
  ['West Depot Avenue', 'northGay', [-99, 3, -901, -817], 'north'],
  ['West Jackson Avenue', 'jackson', all],
  ['South Central Street', 'patched', north(-600)],
  ['East Jackson Avenue', 'patched', all],
  ['Clinch Avenue', 'paleWide', [-80, 40, -1e4, 1e4]],
  ['Clinch Avenue', 'darkWide', [40, 110, -1e4, 1e4]],
  ['Clinch Avenue', 'plain', east(110)],
  ['Clinch Avenue', 'tan', [-560, -80, -1e4, 1e4]],
  ['Locust Street Southwest', 'paleWide', [-78, -20, -1e4, 1e4]],
  ['Main Street West', 'small', all], ['Main Street', 'small', all],
  ['West Hill Avenue', 'slate', east(440)],
  ['Cumberland Avenue', 'plain', east(-220)], ['Cumberland Avenue Southwest', 'plain', all],
  ['Cumberland Avenue', 'hill', [-745, -220, -1e4, 1e4]],
  ['Cumberland Avenue', 'paleWide', west(-745)],
  ['Phillip Fulmer Way', 'polygons', [-745, -600, 540, 760]],
  ['State Street', 'brown', all],
  ['Walnut Street', 'plain', all], ['Walnut Street Southwest', 'plain', all],
  ['Locust Street Southwest', 'plain', all],
  ['West Church Avenue', 'plain', all], ['East Church Avenue', 'brown', all],
  ['West Vine Avenue', 'vine', all], ['West Hill Avenue', 'plain', all],
  ['West Summit Hill Drive', 'narrow', all], ['Wall Avenue Southwest', 'tan', all],
  ['South Central Street', 'narrow', all],
  ['Henley Street', 'tan', all], ['Worlds Fair Park Drive', 'tan', all],
  ...['Volunteer Boulevard', 'Phillip Fulmer Way', 'Circle Drive', 'Circle Park Drive', 'Middle Drive', 'Lower Drive',
    'Peyton Manning Pass', 'South Stadium Drive', 'Melrose Avenue', 'Melrose Place'].map(name => [name, 'campus', all]),
  ...['Highland Avenue', 'Laurel Avenue', 'Forest Avenue', '12th Street', '14th Street', 'James Agee Street'].map(name => [name, 'fort', all]),
  ...['White Avenue', 'Grand Avenue', '11th Street', '13th Street', '16th Street', 'Clinch Avenue'].map(name => [name, 'fortNew', all])
];

// The paving beside a street at x, z, on the side that (nx, nz) points to.
// Returns [name, rank], or null for roads without a name.
export function pavingAt(street, kind, x, z, nx, nz) {
  if (!street || kind > 4) return null;
  // Downtown is turned about 25 degrees off the grid
  const fits = side => !side || (side === 'east' ? nx : side === 'west' ? -nx : side === 'south' ? nz : -nz) > .3;
  const i = streets.findIndex(([n, , b, side]) => n === street && x >= b[0] && x < b[1] && z >= b[2] && z < b[3] && fits(side));
  return i >= 0 ? [streets[i][1], i] : [kind < 4 ? 'road' : 'worn', streets.length + (kind < 4 ? 0 : 1)];
}

// Angle of a street in the units of the material map's blue channel,
// which counts just over half a turn.
const BACK = 24; // meters behind a curb that take the paving of its street
const TURN = 3.2044;
export const angleByte = a => Math.round((a % Math.PI + Math.PI) % Math.PI / TURN * 255), byteAngle = b => b / 255 * TURN;

// Writes into the RGBA pixels of kind.webp (2048 x 2048, 1 m): the number of
// the paving goes in alpha and, except on squares, the direction of the
// street goes in blue. Red and green stay as they are.
export function paintSidewalks(px, roads = [], size = 2048) {
  const half = size / 2, best = new Float32Array(size * size).fill(1e9);
  for (let i = 3; i < px.length; i += 4) px[i] = 0;
  for (const [p, width, kind, name, bridge] of roads) {
    if (!name || kind > 4 || bridge) continue;
    const hw = width / 20;
    for (let i = 0; i + 3 < p.length; i += 2) {
      const ax = p[i] / 10, az = p[i + 1] / 10, ex = p[i + 2] / 10 - ax, ez = p[i + 3] / 10 - az, l = Math.hypot(ex, ez);
      if (l < .1) continue;
      const ux = ex / l, uz = ez / l, far = hw + BACK, turn = angleByte(Math.atan2(ez, ex));
      const x0 = Math.max(0, Math.floor(Math.min(ax, ax + ex) - far + half)), x1 = Math.min(size - 1, Math.ceil(Math.max(ax, ax + ex) + far + half));
      const z0 = Math.max(0, Math.floor(Math.min(az, az + ez) - far + half)), z1 = Math.min(size - 1, Math.ceil(Math.max(az, az + ez) + far + half));
      // the paving on each side, a meter at a time
      const steps = [1, -1].map(s => Array.from({ length: Math.ceil(l) + 1 }, (_, t) => pavingAt(name, kind, ax + ux * t, az + uz * t, -uz * s, ux * s)));
      for (let j = z0; j <= z1; j++) {
        const z = j + .5 - half, dz = z - az;
        // where this row crosses the band beside the street
        const a = (dz * ux - far) / uz, b = (dz * ux + far) / uz, cut = Math.abs(uz) > .01;
        const k0 = cut ? Math.max(x0, Math.floor(ax + Math.min(a, b) + half) - 1) : x0, k1 = cut ? Math.min(x1, Math.ceil(ax + Math.max(a, b) + half) + 1) : x1;
        for (let k = k0; k <= k1; k++) {
          const x = k + .5 - half, dx = x - ax;
          const t = Math.max(0, Math.min(l, dx * ux + dz * uz)), nx = dx - ux * t, nz = dz - uz * t, d = Math.hypot(nx, nz);
          if (d > far) continue;
          const [paving, rank] = steps[dx * -uz + dz * ux < 0 ? 1 : 0][t | 0], inside = d <= hw + pavings[paving].reach;
          // the walks first, by rank; then the ground behind them, by distance
          const score = inside ? rank * 100 + d : 1e6 + d - hw, n = j * size + k;
          if (score >= best[n]) continue;
          best[n] = score;
          const o = n * 4, mapped = px[o + 1] % 16, square = px[o] > 128 && mapped > 0 && mapped < 10;
          if (square && !(inside && pavings[paving].over && mapped < 3)) { px[o + 3] = 0; continue; }
          px[o + 3] = pavingId(paving); px[o + 2] = turn;
        }
      }
    }
  }
}

const f = v => { const s = String(+v.toFixed(4)); return /[.e]/.test(s) ? s : s + '.'; };
const list = (name, row) => `const vec4 ${name}[${names.length + 1}]=vec4[${names.length + 1}](${[base, ...Object.values(pavings)].map(p => `vec4(${row(p).map(f)})`).join(',')});`;

// Needs the helpers of land.js: mt, seam, cell, fbm, vn, h21, gW, gD and gR.
// w: position on the map. q: the same, turned so that x runs along the
// street. o: distance behind the face of the curb.
export const pavingShader = `
${list('PV_A', p => [p.pattern, p.long, p.across, p.age])}
${list('PV_B', p => [...rgb(p.tone), p.strip])}
${list('PV_C', p => [...rgb(p.curb), p.width])}
${list('PV_D', p => [p.yellow, p.lot, p.over ? 1 : 0, 0])}
// One brick is 20 x 10 cm. Returns the distance to its edge in meters,
// a random number for the brick, and a second one.
vec3 bond(vec2 p,bool herring){ vec2 u=p*10., i=floor(u), f=fract(u); vec2 id; float d;
 if(herring){ float t=mod(i.x-i.y,4.); if(t<1.5){ id=vec2(i.x-t,i.y); f.x+=t; d=min(min(f.x,2.-f.x),min(f.y,1.-f.y)); } else { float k=3.-t; id=vec2(i.x,i.y-k)+.37; f.y+=k; d=min(min(f.y,2.-f.y),min(f.x,1.-f.x)); } }
 else { float r=floor(u.x); vec2 v=vec2(u.x-r,u.y*.5+.5*mod(r,2.)+.13*h21(vec2(r,7.))); id=vec2(r,floor(v.y)); v.y=fract(v.y)*2.; d=min(min(v.x,1.-v.x),min(v.y,2.-v.y)); }
 return vec3(d*.1,h21(id+.5),h21(id+19.)); }
vec3 bricks(vec2 w,vec2 p,vec3 tone,float age,bool herring,vec3 joint,float gap){ vec3 b=bond(p,herring); need[0]=vec3(w*.45,5.); need[1]=vec3(w*.8+7.,5.); need[2]=vec3(w*1.1+3.,5.); noises(age>.8?3:2); float e=max(gW,.0015), near=1.-smoothstep(.02,.07,gW);
 vec3 c=tone*mix(vec3(1.),mix(vec3(.72,.8,.92),vec3(1.24,1.12,1.02),b.y),near*(.25+.75*age)); c*=mix(1.,.62,near*step(1.-.2*sqrt(age),b.z));
 c*=mix(vec3(1.),mt(2.,w,1.1,.5),.8)*(.82+.36*got[0]); float m=1.-smoothstep(gap-e*.5,gap+e*.5,b.x); m=mix(gap*2.2*10.,m,near); c=mix(c,joint*mt(2.,w,1.7,.3),m*.85);
 c*=1.-.4*age*smoothstep(.5,.78,got[1]); if(age>.8) c=mix(c,vec3(.07,.085,.035),near*m*smoothstep(.52,.7,got[2])*.7); gR=.88; return c; }
vec3 flags(vec2 w,vec2 q,vec2 s,vec3 tone,float age){ bool one=s.y<.01; vec2 t=vec2(s.x,one?50.:s.y), i=floor(q/t); float h=cell(i,s.x); bool split=h>1.-.17*age&&gD>0.; need[0]=vec3(w*.19,5.); need[1]=vec3(w*.7+13.,5.); need[2]=vec3(w*2.3+40.,5.); need[3]=vec3(w*.55+h*30.,5.); noises(split?4:3); float g=got[0];
 vec3 c=mt(2.,w,3.6,.5)*tone*mix(.95,.84,age)*(1.+(h-.5)*mix(.1,.34,age))*(1.+(g-.5)*mix(.24,.6,age));
 c=mix(c,c*vec3(1.2,1.17,1.11),step(1.-.14*age,h)*.8); c*=1.-.34*age*smoothstep(.55,.8,got[1]); c*=1.-.2*age*smoothstep(.45,.7,got[2])*gD;
 if(age>.9){ float a=step(.955,h21(i+31.)); c=mix(c,mt(0.,w,1.8,.8)*vec3(.115,.112,.107),a*.9); }
 if(split) c*=1.-.5*gD*(1.-smoothstep(.0,.007+gW*.4,abs(got[3]-.47)));
 float jw=mix(.012,.02,age), j=max(seam(q.x/s.x,jw/s.x),one?0.:seam(q.y/s.y,jw/s.y));
 vec2 v=abs(fract(q/t)-.5)*t; float lip=min(.5*t.x-v.x,one?9.:.5*t.y-v.y); c*=1.+.07*(1.-age)*gD*(1.-smoothstep(.05,.07,lip));
 gR=.86; return c*(1.-mix(.42,.58,age)*j); }
vec3 crazy(vec2 w,float s,vec3 tone){ vec2 v=w/s, i=floor(v), g=vec2(0.), r=vec2(0.); float d=9., hh=0.; for(int a=-1;a<2;a++) for(int b=-1;b<2;b++){ vec2 o=vec2(a,b), p=o+.15+.7*vec2(h21(i+o),h21(i+o+9.))-fract(v); float k=dot(p,p); if(k<d){ d=k; r=p; g=o; hh=h21(i+o+3.); } }
 float e=9.; for(int a=-2;a<3;a++) for(int b=-2;b<3;b++){ vec2 o=g+vec2(a,b), p=o+.15+.7*vec2(h21(i+o),h21(i+o+9.))-fract(v); vec2 k=p-r; if(dot(k,k)>1e-4) e=min(e,dot(.5*(p+r),normalize(k))); }
 vec3 c=mt(2.,w,3.6,.5)*tone*(.92+.12*hh)*(.86+.28*fbm(w*.19)); float x=max(gW,.003); gR=.86; return c*(1.-.5*(1.-smoothstep(.012,.012+x,e*s))*clamp(.03/x,0.,1.)); }
vec3 paving(int k,vec2 w,vec2 q,float o){ vec4 A=PV_A[k], B=PV_B[k]; vec3 pale=vec3(.45,.425,.372), c; int m=int(A.x+.5);
 // One call each of flags() and bricks(), with what each kind of paving wants of them: a compiler copies the function into every call
 vec2 fq=q, fs=vec2(A.y,A.z>0.||o<2.7?A.z:A.y), bq=q; vec3 ft=B.rgb, joint=vec3(.42,.38,.31); float fa=A.w, gap=.006, strip=0., share=0.; bool herring=true;
 if(m==${FIELD}){ // brick between a strip at the curb, a cross band every few meters and the concrete along the shops
  float a=max(gW,.004), x=abs(fract(q.x/A.y)-.5)*A.y; share=smoothstep(.5-a,.5+a,o)*(1.-smoothstep(A.z+.5-a,A.z+.5+a,o)); share*=1.-smoothstep(.5*A.y-.18-a,.5*A.y-.18+a,x);
  fq=vec2(q.x-.5*A.y,o-A.z-.5); fs=vec2(A.y*.5,1.6); ft=pale; fa=.35; joint=vec3(.2,.18,.155); gap=.004; }
 else if(m==${HERRINGBONE}) share=1.;
 else if(m==${COURSES}){ share=1.; bq=q+(A.w>.5?.02*vec2(vn(w*3.),vn(w*3.+9.)):vec2(0.)); herring=false; joint=vec3(.15,.13,.105); gap=.0045; }
 else if(m==${DYED}){ float a=max(gW,.004), x=mod(q.x,A.y+.24); strip=smoothstep(A.y-a,A.y+a,x); fq=vec2(floor(q.x/(A.y+.24))*A.y+min(x,A.y),o-.2); fs=vec2(A.z); }
 else if(m==${PEBBLES}) fs=A.yz;
 if(m==${POLYGONS}) c=crazy(w,A.y,B.rgb);
 else if(m!=${HERRINGBONE}&&m!=${COURSES}) c=flags(w,fq,fs,ft,fa);
 if(m==${DYED}) c=mix(c,mt(2.,w,3.,.4)*pale*(.8+.3*fbm(w*.4)),strip);
 if(m==${PEBBLES}){ c*=mix(vec3(1.),mt(8.,w,.5,1.2),.55); gR=.92; }
 // its own bricks, then the row of them along the curb
 float edge=PV_C[k].w+.02, row=0.; if(B.w>0.){ float a=max(gW,.004); row=smoothstep(edge-a,edge+a,o)*(1.-smoothstep(edge+B.w-a,edge+B.w+a,o)); }
 for(int i=0;i<(row>.001?2:1);i++){ bool own=i==0; float part=own?share:row; if(part>.001){ vec2 n=gN;
  vec3 b=bricks(w,own?bq:vec2(o-edge,q.x),own?B.rgb:vec3(.225,.118,.098),own?A.w:.15,own&&herring,own?joint:vec3(.22,.18,.15),own?gap:.0045);
  if(own&&m!=${FIELD}) c=b; else { c=mix(c,b,part); gN=mix(n,gN,part); } } }
 return c; }
`;
