import { bank, siteRoofs } from './campusRoofs.js';
import { hoskins, mossman, terraces, libraryBase, labBase, roofHeight,
  eaves, crest, well, entrance, entranceBack, valley, sideEdges,
  fanRows, fanColumns, plenum, platform, cabinets, frontDecks, ventRuns } from './cumberlandPlan.js';

const stone = '#bcab91', cap = '#ded6c8', membrane = '#b0aaa2', tile = '#996e64';
const corners = ([l,r,a,b,y]) => [[l,y,a],[l,y,b],[r,y,b],[r,y,a]];
function ring(G, outer, inner) {
  for (let i=0; i<4; i++) {
    const j = (i+1)%4;
    G.quad(outer[i],outer[j],inner[j],inner[i]);
  }
}

function coping(G, l,r,a,b,y, h=.34,w=.22) {
  G.set(cap);
  for (const z of [a+w/2,b-w/2]) G.box((l+r)/2,y+h/2,z,r-l,h,w);
  for (const x of [l+w/2,r-w/2]) G.box(x,y+h/2,(a+b)/2,w,h,b-a-2*w);
}

// Split each edge at the ends of adjacent terraces. Only expose masonry
// down to the next roof, continuing coping past changes of level below.
function terrace(G, rect) {
  const top = corners(rect), y = rect[4];
  G.set(membrane,.9,0,0,5).quad(...top);
  for (let i=0; i<4; i++) {
    const [x,,z] = top[i], [X,,Z] = top[(i+1)%4];
    const alongX = x !== X;
    const cuts = new Set([0,1]);
    for (const [l,r,a,b] of terraces) {
      if (alongX ? z !== a && z !== b : x !== l && x !== r) continue;
      for (const t of alongX ? [(l-x)/(X-x),(r-x)/(X-x)] : [(a-z)/(Z-z),(b-z)/(Z-z)])
        if (t>0 && t<1) cuts.add(t);
    }
    const stops = [...cuts].sort((a,b) => a-b);
    const at = (t,h) => [x+t*(X-x),h,z+t*(Z-z)];
    for (let j=1; j<stops.length; j++) {
      const start = stops[j-1], end = stops[j];
      const [u,,v] = at((start+end)/2,y);
      const low = roofHeight(hoskins,u-.001*(Z-z),v+.001*(X-x));
      if (low >= y) continue;
      G.set(stone,.94,0,0,15).quad(at(start,low),at(end,low),at(end,y),at(start,y));
      if (y === 54) continue; // a deeper parapet around the tower
      const d = end-start;
      G.set(cap).box(u+.09*Math.sign(Z-z),y+.18,v-.09*Math.sign(X-x),
        alongX ? Math.abs(X-x)*d : .18,.36,alongX ? .18 : Math.abs(Z-z)*d);
    }
  }
}

function library(G, plant) {
  for (const rect of terraces) terrace(G,rect);
  // Close the small projecting corners back to the irregular wall line.
  for (const [l,r,a,b] of [[-37.45,-37.3,11.16,11.2],[26,26.18,-16.95,-14.08],
    [9.6,19.35,22.16,22.25],[19,19.35,20.7,22.16],[9.6,9.65,21.3,22.16]])
    G.set(stone).quad(...corners([l,r,a,b,libraryBase]).reverse());
  // The tower has a sunken flat centre and a higher southwest turret.
  coping(G,9.6,19.35,11.3,22.25,54,1.37,.44);
  for (const s of [-1,1]) {
    const x = 14.475+s*4.655, z = 16.775+s*5.255;
    G.set(stone);
    for (let i=-3; i<=3; i++) {
      if (s < 0 || i > -2) G.box(14.475+i*1.49,55.68,z,.88,.62,.5);
      if (s > 0 || i < 3) G.box(x,55.68,16.775+i*1.42,.5,.62,.88);
    }
    // Narrow buttresses rising to a projecting cornice.
    for (const u of [10.05,18.9]) {
      const low = s > 0 ? libraryBase : u < 13.4 ? 47.82 : 44.85;
      G.set(stone).box(u,(low+53.91)/2,z+s*.24,.62,53.91-low,.5);
      G.set(cap).box(u,53.88,z+s*.24,.8,.28,.64);
    }
  }
  G.set(stone).cyl(10.84,54.99,21.44,1.36,4.1,10);
  G.set(cap).cyl(10.84,52.73,21.44,1.08,.5,10,1.27);
  G.set(cap).cyl(10.84,57.14,21.44,1.45,.26,10);
  G.set('#83796b').cyl(10.84,57.47,21.44,1.28,.42,10,.79);
  // Narrow stone caps outline the low north and south roofs.
  G.set(cap).box(-16,43.11,-24.91,38,.42,.2);
  G.box(-12.15,43.08,17.77,43.2,.36,.21);
  G.box(-27.23,43.08,20.76,6.5,.36,.21);
  for (const u of [-30.56,-23.98]) G.box(u,43.08,19.24,.2,.36,2.91);
  // Low returns across the east connector and the north service edge.
  for (const v of [2.25,6.5,10.8,15.1]) G.set(cap).box(23.2,44.96,v,5.6,.32,.21);
  for (let i=0; i<6; i++) G.set(cap).box(-31+i*5.5,libraryBase+.21,-24.5,4.1,.42,.62);
  for (const x of [-9,-5.8]) bank(plant,x,-13.76,47,50.95,2.84,3.1,1);
  bank(plant,.54,-7.3,51.28,52.91,2.04,4.28,1);
  for (const x of [-14.4,-12.25]) bank(plant,x,-3.55,51.28,52.85,1.55,1.83,1);
  bank(plant,-10,2.61,51.28,52.64,2.14,1.86,1);
}

const zinc = '#c2c7c6', dark = '#444947', steel = '#868d8c';

function pitches(G) {
  const [l,r,a,b,h] = eaves, [L,R,A,B,H] = crest;
  const edge = corners(eaves);
  ring(G.set('#9f5d48',.87,0,0,16),edge.map(([x,,z]) => [x,labBase,z]),edge);
  // Two straight ridges. Both continue across the end of each side pitch.
  G.set(tile,.82,0,0,19)
    .quad([l,h,a],[l,H,A],[r,H,A],[r,h,a])
    .quad([l,H,B],[l,h,b],[r,h,b],[r,H,B]);
  for (const v of [A,B]) G.set('#895849').box((l+r)/2,H+.045,v,r-l,.15,.28);

  for (const [x,u,w,west] of [[l,sideEdges[0],L,true],[r,sideEdges[1],R,false]]) {
    const order = pts => west ? pts : pts.reverse();
    const p = [u,h,A+valley], q = [u,h,B-valley];
    const n = [w,H,A], s = [w,H,B];
    G.set(tile,.82,0,0,19)
      .quad(...order([p,q,s,n]))
      .tri(...order([[u,H,A],p,n])).tri(...order([q,[u,H,B],s]))
      .quad(...order([[x,H,A],[x,h,p[2]],p,[u,H,A]]))
      .quad(...order([[x,h,q[2]],[x,H,B],[u,H,B],q]));
    // Narrow gutter beyond the two diagonal valleys.
    G.set(steel).quad(...order([[x,h,p[2]],[x,h,q[2]],q,p]));
    G.set('#795649').bar(p,n,.083,5).bar(q,s,.083,5);
    for (const [v,m,t] of [[a,A,p[2]],[q[2],B,b]]) {
      G.set(stone).tri(...order([[x,h,v],[x,h,t],[x,H,m]]));
      G.set(cap).bar([x,h,v],[x,H,m],.13).bar([x,H,m],[x,h,t],.13);
    }
    for (let i=0; i<6; i++) {
      const z = p[2]+1.5+i*3.7;
      G.set(cap).box((x+u)/2,h+.16,z,Math.abs(u-x)*.68,.32,.78);
    }
  }
  coping(G,l-.08,r+.08,a-.08,b+.08,h-.23,.25,.18);
}

function membraneDetails(G) {
  const [l,r,a,b,h] = crest, [L,R,A,B,floor] = well;
  G.set('#b5b3ae',.9,0,0,5)
    .quad(...corners([l,r,a,A,h])).quad(...corners([l,L,A,b,h])).quad(...corners([R,r,A,b,h]));
  // A long low hood between the north drains and the open yard.
  G.set(steel).box(.56,h+.11,-21.39,11.32,.22,1.41);
  G.set(zinc,.58,.25).box(.56,h+.256,-21.39,10.98,.1,1.14);
  for (let x=-4; x<6; x+=1.51) G.set('#969892').box(x,h+.32,-21.39,.07,.065,1.16);
  for (const [x,z] of [[-17.55,-13.37],[-16.39,-13.35],[-11,-13.4],[.1,-14.56],
    [10.34,-14.48],[10.34,-13.1],[17.42,-5.48]]) {
    G.set(steel).box(x,h+.1,z,.76,.2,.76);
    G.set('#dadad5').cyl(x,h+.33,z,.26,.39,8).cyl(x,h+.56,z,.36,.105,8);
  }
  for (let x=-19.4; x<=19.5; x+=6.2) G.set(cap).box(x,h+.08,a+.62,.91,.16,.91);
  G.set('#595950').quad(...corners(well));
  ring(G.set('#686863',.86,0,0,17),corners([L,R,A,B,h]),corners(well));
  coping(G,L-.13,R+.13,A-.13,B+.13,h,.22,.26);
  for (const z of [A+.07,B-.07]) {
    for (let x=L+1.4; x<R; x+=3.35) G.set(steel).box(x,(floor+h)/2,z,.16,h-floor,.16);
  }
}

// The dark centres are below the lips. A shallow impeller and a rolled
// sheet-metal throat give the outlets depth at low viewing angles.
function fan(G,x,z,h) {
  G.set(zinc,.46,.34).lathe([[.71,h],[.6,h+.51],[.61,h+.62],[.508,h+.62],[.48,h+.14]],12,x,0,z);
  G.set('#343a3d').cyl(x,h+.08,z,.52,.16,12);
  G.set('#687173',.61,.22);
  for (let i=0; i<6; i++) {
    G.push(x,h+.17,z,0,i*Math.PI/3);
    G.quad([.09,.01,-.045],[.09,.034,.06],[.454,.073,.145],[.46,0,-.039]);
    G.pop();
  }
  G.set('#a6aba8').cyl(x,h+.226,z,.121,.145,8);
}

function coolingPlant(G) {
  const [l,r,a,b,h] = plenum, floor = well[4];
  const mid = (l+r)/2, z = (a+b)/2;
  G.set('#767e7e',.7,.12,0,17).box(mid,(floor+h)/2,z,r-l,h-floor,b-a);
  G.set(zinc).box(mid,h,z,r-l+.1,.12,b-a+.1);
  for (const v of fanRows) for (const u of fanColumns) {
    G.roofUnit(() => {
      G.set('#798382',.67,.19,0,17).box(u,52.1,v,3.39,1.6,4.12);
      G.set('#b8c1c2').box(u,52.92,v,3.47,.16,4.22);
      for (const i of [-1,1]) for (const j of [-1,1]) fan(G,u+.835*i,v+.94*j,53);
    });
  }
  // Common service platform between rows and two return pipes at its west edge.
  G.set('#949b97',.58,.21,0,17).box(...platform);
  for (const x of [-9.67,-1.94]) {
    for (const v of [-6.42,-1.91,2.56]) G.set(steel).box(x,51.87,v,.12,1.63,.12);
    G.set(zinc).box(x,52.69,-1.93,.098,.098,9.2);
  }
  for (const z of [-5.9,-3.08]) {
    G.set(steel,.5,.3).hose([[-12.72,50.8,z],[-11.6,50.8,z],[-11.36,51.97,z],[-10.8,52.1,z],[-9.1,52.1,z]],.23,10,6);
  }
}

function sidePlant(G) {
  const floor = well[4];
  for (const [l,r,a,b,h] of cabinets) {
    const u = (l+r)/2, v = (a+b)/2;
    G.roofUnit(() => {
      G.set('#a8b1b3',.52,.24,0,17).box(u,(floor+h)/2,v,r-l-.05,h-floor,b-a-.05);
      G.set('#ccd3d6',.54,.3).box(u,h,v,r-l,.15,b-a);
      for (let z=a+1.6; z<b-.24; z+=1.6) G.set(steel).box(u,h+.095,z,r-l,.055,.06);
    });
  }
  // The short west run sits outside the cabinet. The longer east run
  // faces inwards, leaving the southwest corner of the yard open.
  for (const [x,r,stations] of ventRuns) {
    G.set(steel).box(x,49.4,(stations[0]+stations.at(-1))/2,r*2.15,4.6,stations.at(-1)-stations[0]+2*r);
    for (const v of stations) G.roofUnit(() => {
      G.set('#d8d8ce',.49,.24).lathe([[r,51.7],[r,53.44],[r*1.08,53.48],[r*1.08,53.65],
        [r*.78,53.65],[r*.78,52.94]],12,x,0,v);
      G.set(dark).cyl(x,52.61,v,r*.81,.67,12);
    });
  }
}

function entranceWing(G) {
  const [x,X,z,Z,y] = entrance, mid = (x+X)/2, peak = roofHeight(mossman,mid,z);
  const back = entranceBack;
  ring(G.set(stone),corners([x,X,back,Z,labBase]),corners([x,X,back,Z,y]));
  G.set(tile,.8,0,0,19)
    .quad([x,y,z],[x,y,Z],[mid,peak,Z],[mid,peak,z])
    .quad([mid,peak,z],[mid,peak,Z],[X,y,Z],[X,y,z]);
  G.set(cap).tri([X,y,Z],[mid,peak,Z],[x,y,Z]);
  G.set('#814b42').box(mid,peak,(z+Z)/2,.29,.18,Z-z);
  for (const u of [x,X]) {
    G.set(cap).box(u,y,(z+Z)/2,.24,.28,Z-z).bar([u,y,Z],[mid,peak,Z],.15);
  }

  // Short return behind the entrance. Its back slope falls toward the
  // higher wall and is in shadow in the October photograph.
  G.set('#636769',.64,.21,0,19)
    .tri([x,y,back],[x,y,z],[mid,peak,z])
    .tri([x,y,back],[mid,peak,z],[X,y,back])
    .tri([X,y,back],[mid,peak,z],[X,y,z]);
  for (const u of [x,X]) G.set(steel).bar([u,y,back],[mid,peak,z],.095);
  G.set(cap).bar([x,y,z],[mid,peak,z],.14).bar([X,y,z],[mid,peak,z],.14);

  // Leave the channels open between the stepped deck and the outer curb.
  for (const rect of frontDecks) {
    const [l,r,a,b,h] = rect;
    ring(G.set('#766f64'),corners([l,r,a,b,labBase]),corners(rect));
    G.set('#b6b4ae',.93,0,0,5).quad(...corners(rect));
    coping(G,l,r,a,b,h,.19,.19);
    for (let u=l+2.3; u<r; u+=4.05) G.set(cap).box(u,h+.12,b-.46,.54,.24,.6);
  }
  for (const [l,r] of [[-21.1,-10.9],[2.25,26.55]]) {
    G.set(dark).box((l+r)/2,labBase+.025,34.49,r-l,.05,1.48);
    G.set(cap).box((l+r)/2,labBase+.27,35.37,r-l,.54,.28);
  }
  G.set(dark).box(16.35,labBase+.025,15.8,20.3,.05,1.5);
  for (let i=0; i<5; i++) G.set(cap).box(6.65+i*4.82,labBase+.49,15.82,.37,.98,1.56);
  for (const [l,r] of [[-21.35,x],[X,26.85]]) {
    G.set(cap).box((l+r)/2,labBase+.26,37.41,r-l,.52,.28);
  }
  for (const u of [-21.21,26.71]) G.set(cap).box(u,labBase+.26,24.09,.28,.52,26.36);
}

function laboratory(G, plant) {
  pitches(G);
  membraneDetails(G);
  coolingPlant(plant);
  sidePlant(plant);
  entranceWing(G);
}

export function cumberlandRoofs(yard, material) {
  return siteRoofs(yard,material,[[library,...hoskins],[laboratory,...mossman]]);
}
