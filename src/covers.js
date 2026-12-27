// What is set into the sidewalks: tree pits, cellar gratings, vault lights and
// the covers of the utilities. pipeline/2k_covers.mjs places each one and
// writes it into city.dat as `covers`. roadPaint() in land.js draws them flat,
// two triangles each, so they cost the ground shader nothing.
// references/sidewalks.md says which were seen in photographs.

// Each kind: length along the street and width across it, in meters.
export const COVERS = [
  { name: 'manhole', size: [.74, .74] },      // round cast iron
  { name: 'valve', size: [.26, .26] },        // small round lid of a water or gas valve
  { name: 'handhole', size: [.62, .62] },     // square iron lid with a raised grid
  { name: 'pair', size: [1.36, .7] },         // two iron lids in one frame
  { name: 'box', size: [.62, .38] },          // composite meter box
  { name: 'grating', size: [2.2, 1.15] },     // steel bars over a cellar
  { name: 'vault', size: [2.7, 1.4] },        // glass blocks in concrete that light a cellar
  { name: 'channel', size: [.2, 1.7] },       // steel strip over a gutter that crosses the walk
  { name: 'soil', size: [1.3, 1.3] },         // tree pit with bare soil and mulch
  { name: 'mulch', size: [2.5, 1.6] }         // the long pits at Union and Market
];
export const coverKind = name => COVERS.findIndex(k => k.name === name);
const PIT = coverKind('soil');

// The covers of a city in meters. angle turns x toward the way the street
// runs. A pit may be smaller than its kind: the last number is its scale.
export const readCovers = city => (city.covers ?? []).map(([x, z, degrees, kind, scale = 100]) => {
  const angle = degrees * Math.PI / 180, [along, across] = COVERS[kind].size.map(v => v * scale / 100);
  return { x: x / 100, z: z / 100, ux: Math.cos(angle), uz: Math.sin(angle), along, across, kind, pit: kind >= PIT };
});

export function drawCovers(city, vert, groundAt) {
  readCovers(city).forEach(({ x, z, ux, uz, along, across, kind }, n) => {
    const a = along / 2 + .06, b = across / 2 + .06, seed = n * .618 % 1;
    const point = (u, v) => {
      const px = x + ux * u - uz * v, pz = z + uz * u + ux * v;
      vert(px, groundAt(px, pz) + .055, pz, [u, v, kind, -20], [along / 2, across / 2, seed, 0], [0, 0, 0, 0]);
    };
    for (const [u, v] of [[-a, -b], [a, b], [a, -b], [-a, -b], [-a, b], [a, b]]) point(u, v);
  });
}

// Finds what is set into the walk at x, z, with room around it: { d, u, v }
export function coverFinder(city) {
  const CELL = 8, grid = new Map(), key = (i, k) => `${i},${k}`;
  for (const d of readCovers(city)) {
    const i = Math.floor(d.x / CELL), k = Math.floor(d.z / CELL);
    for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) {
      const at = key(i + a, k + b);
      if (!grid.has(at)) grid.set(at, []);
      grid.get(at).push(d);
    }
  }
  return (x, z, room = 0) => {
    for (const d of grid.get(key(Math.floor(x / CELL), Math.floor(z / CELL))) ?? []) {
      const dx = x - d.x, dz = z - d.z, u = dx * d.ux + dz * d.uz, v = dz * d.ux - dx * d.uz;
      if (Math.abs(u) < d.along / 2 + room && Math.abs(v) < d.across / 2 + room) return { d, u, v };
    }
    return null;
  };
}

// Street furniture moves along the curb until it no longer stands on a cover.
export function besideCover(find, x, z, room = .22) {
  let way = null;
  for (let k = 0; k < 6; k++) {
    const at = find?.(x, z, room);
    if (!at) break;
    const { d, u } = at, s = way ? Math.sign(way[0] * d.ux + way[1] * d.uz) || 1 : u < 0 ? -1 : 1;
    const by = s * (d.along / 2 + room + .13) - u;
    way ??= [d.ux * s, d.uz * s];
    x += d.ux * by; z += d.uz * by;
  }
  return [x, z];
}

// Needs the helpers of land.js, and ov() of roadPaint().
// vA: meters along and across from the middle, kind. vB: half the length, half
// the width, a random number. Detail fades to its average before it can shimmer.
export const coverShader = `
void cover(vec2 w){
 vec2 p=vA.xy, h=vB.xy; float k=floor(vA.z+.5), sd=vB.z, e=max(gW*.6,.004), g=vn(w*2.3), rust=smoothstep(.45,.75,fbm(w*1.7+sd*40.));
 float near=1.-smoothstep(.004,.016,gW), mid=1.-smoothstep(.012,.05,gW), light=mix(.38,1.,texture2D(tS,(w+1024.)/2048.).r);
 vec2 q=h-abs(p); float in_=min(q.x,q.y); vec3 iron=mix(vec3(.072,.07,.068),vec3(.115,.075,.05),rust*(.35+.65*sd))*(.8+.45*g), c; gR=.62;
 if(k<1.5){ // round lids
  float r=length(p), R=h.x; in_=R-r; float rim=smoothstep(.035-e,.035+e,in_);
  float lug=smoothstep(.2,.32,abs(fract(p.x*(k<.5?17.:30.))-.5))*smoothstep(.2,.32,abs(fract(p.y*(k<.5?17.:30.))-.5));
  float ring=k<.5?ln(r-R*.62,.012):0.; lug=mix(.36,lug,near)*(1.-ring)*step(r,R-.06);
  c=iron*(.75+.75*lug); c*=1.-.6*ln(in_-.04,.007)*mid; c=mix(iron*1.25,c,rim);
  if(k<.5) c*=1.-.8*(1.-smoothstep(.012,.016+e,length(vec2(abs(p.x)-R*.72,p.y))))*near;
 } else if(k<3.5){ // square lids, one or two to a frame
  vec2 o=p, m=h; if(k>2.5){ m.x=h.x*.5; o.x=abs(p.x)-m.x; } vec2 s=m-abs(o); float lid=min(s.x,s.y)-.05;
  vec2 d=mat2(.7071,.7071,-.7071,.7071)*o*(sd>.5?15.:21.), f=abs(fract(d)-.5); float bar=max(smoothstep(.27,.36,f.x),smoothstep(.27,.36,f.y));
  bar=mix(.5,bar,near)*step(.03,lid); float plate=(1.-smoothstep(.0,.01+e,max(abs(o.x)-.11,abs(o.y)-.055)))*mid;
  c=iron*(.7+.75*bar*(1.-plate)+.35*plate); c=mix(iron*1.3,c,smoothstep(-e,e,lid)); c*=1.-.65*ln(lid,.006)*mid;
 } else if(k<4.5){ // composite box
  c=mix(vec3(.17,.172,.165),vec3(.1,.115,.1),step(.6,sd))*(.85+.25*g); float t=fract((p.x+p.y)*28.); c*=1.-.14*near*step(.5,t);
  c*=1.-.55*ln(in_-.035,.006)*mid; c*=1.-.6*(1.-smoothstep(.016,.02+e,length(vec2(abs(p.x)-h.x*.6,p.y))))*near; gR=.8;
 } else if(k<5.5){ // cellar grating: bars across, ties along, dark below
  float x=abs(fract(p.x/.036)-.5), y=abs(fract(p.y/.29+.5)-.5)*.29, bw=e/.036; float bar=smoothstep(.27-bw,.27+bw,x); bar=mix(.45,bar,near);
  bar=max(bar,(1.-smoothstep(.006,.006+e,y))*mid*.8); float leaf=smoothstep(.7,.76,vn(w*31.))*smoothstep(.45,.65,fbm(w*2.+7.));
  c=mix(vec3(.006),iron*1.5,bar); c=mix(c,vec3(.16,.095,.045),leaf*.5*mid); c=mix(c,iron*1.35,1.-smoothstep(.012,.012+e,abs(p.x)));
  c=mix(iron*1.5,c,smoothstep(.045-e,.045+e,in_)); c*=1.-.5*ln(in_-.045,.006)*mid; gR=.55;
 } else if(k<6.5){ // glass blocks, 10 cm apart, in a steel frame
  vec2 s=vec2(.125,.115), i=floor(p/s), f=(fract(p/s)-.5)*s; float b=min(.036-abs(f.x),.036-abs(f.y)), field=smoothstep(.12,.13,in_);
  float glass=mix(.36,smoothstep(-e,e,b),mid)*field, hh=h21(i+sd*31.); vec3 stone=mt(2.,w,1.7,.4)*vec3(.27,.255,.225)*(.75+.5*fbm(w*1.3));
  vec3 lens=mix(vec3(.1,.12,.105),vec3(.3,.32,.285),hh*hh)*(.75+.5*vn(w*31.)); lens=mix(lens,stone*.8,step(.9,hh));
  c=mix(stone,lens,glass); c*=1.-.45*field*mid*ln(b,.005); c=mix(vec3(.095,.1,.105)*(.85+.3*g),c,smoothstep(.09-e,.09+e,in_)); c*=1.-.5*ln(in_-.09,.007)*mid;
  gR=mix(.74,.5,glass*mid);
 } else if(k<7.5){ // channel plate
  c=vec3(.13,.075,.045)*(.75+.5*fbm(w*3.)); c*=1.-.6*ln(q.x-.03,.008)*mid; gR=.7;
 } else { // a pit: sunk soil, mulch and fallen leaves inside a worn edge
  float o=in_+(vn(w*5.)-.5)*.025; vec3 soil=mt(10.,w,.9,1.2)*vec3(.12,.075,.046)*(.7+.6*fbm(w*1.9)); float dry=smoothstep(.45,.75,fbm(w*1.1+sd*9.));
  soil=mix(soil,mt(8.,w,1.6,.8)*vec3(.2,.15,.1),dry*(k<8.5?.7:.15)); soil=mix(soil,vec3(.045,.075,.022)*(.6+.8*vn(w*21.)),smoothstep(.6,.72,fbm(w*2.7+sd*17.))*(k<8.5?.55:.12)*mid);
  float leaf=smoothstep(.6,.7,vn(w*24.))*smoothstep(.42,.62,fbm(w*2.+3.)); soil=mix(soil,vec3(.25,.13,.045),leaf*.6*mid);
  c=soil*mix(.42,1.,smoothstep(.0,.16,o)); c*=mix(.6,1.,smoothstep(.12,.42,length(p))); in_=o; gR=.98; gN=vec2(0.);
 }
 float a=smoothstep(-e,e,in_); if(a<.004) return;
 float gap=k>7.5?0.:(1.-smoothstep(.0,.012+e,in_))*.5*mid; ov(c*light*(1.-gap),a);
}`;
