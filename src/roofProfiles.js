import { Mesh } from 'three';
import { Geo } from './common.js';
import { BRICK } from './kaoWalls.js';
import profiles from './roofProfiles.json' with { type: 'json' };

const steel = '#788490', edge = '#545e69', brick = '#985d47';

// Each run gives the direction (1 crosses the main ridge), centre, half
// span, ends, eave and ridge heights. The pipeline samples the upper
// envelope of these planes. Overlapping valleys meet by intersection.
function gable(g, base, run, skin, wall, spacing) {
  const [across,center,w,start,end,low,high] = run;
  const length = end-start;
  if (across) g.push(0,0,center,0,Math.PI/2);
  else g.push(center,0,0);
  const front=[0,high,start], back=[0,high,end];
  g.set(...[wall].flat()).box(0,(low+base)/2,(start+end)/2,2*w,low-base,length);
  g.tri([-w,low,start],front,[w,low,start]);
  g.tri([w,low,end],back,[-w,low,end]);
  for (const side of [-1,1]) {
    const a=[side*w,low,start], b=[side*w,low,end];
    g.set(skin);
    if (side>0) g.quad(front,back,b,a);
    else g.quad(a,b,back,front);
    g.set(edge).bar(a,b,.095).bar(a,front,.085).bar(b,back,.085);
    const n=Math.ceil(length/spacing);
    for (let i=1;i<n;i++) {
      const z=start+i*length/n;
      g.set(skin,.5,.25).bar([side*w,low,z],[0,high,z],.032);
    }
  }
  g.set(edge).bar(front,back,.135,6);
  g.pop();
}

function kao(g) {
  // High louvres in the three east gables. src/kaoWalls.js draws the walls
  // and window stacks below the eaves.
  for (const z of [-15.9,3.4,22.6]) {
    g.set('#423c3b').box(15.05,40.15,z,.17,2.6,3.1);
    for (let j=0;j<12;j++)
      g.set('#686163').box(15.16,39.02+j*.206,z,.15,.085,3.02);
  }
  // Northern plant well, kept open between the pitched wings.
  g.set('#90928b').box(-15.35,39.8,-15.1,8.9,2.55,13.6);
  for(const x of [-18.65,-15.4,-12.15]) {
    g.set('#525955').box(x,41.25,-15.1,2.18,.4,12.7);
  }
}

// Keep these ranges out of chunk(), which splits the yard by triangle.
// The block exporter and Explorer both read ranges on the final mesh.
export function kaoEquipment(material) {
  const g=new Geo();
  const [x,z,yaw]=profiles.kao.frame;
  g.push(x,0,z,0,yaw);
  for(const x of [-18.65,-15.4,-12.15]) {
    g.roofUnit(()=>{
      for(let j=0;j<5;j++) {
        const z=-20+j*2.45;
        g.set('#bcc0bb').box(x,42.5,z,2.04,2.13,2.24);
        g.set('#555c5c').cyl(x,43.58,z,.77,.09,12);
        g.set('#92958e').cyl(x,43.65,z,.23,.08,8);
      }
    });
  }
  g.pop();
  const mesh=new Mesh(g.done(),material);
  mesh.castShadow=mesh.receiveShadow=true;
  return mesh;
}

export function surveyedRoofs(g) {
  for(const [name,profile] of Object.entries(profiles)) {
    const [x,z,yaw]=profile.frame;
    g.push(x,0,z,0,yaw);
    const works=name==='works', union=name==='union';
    for(const run of profile.runs) {
      // The aerial distinguishes the pale cross roof from weathered sheds.
      let skin=union?'#995d4e':steel;
      if(works) {
        const [across,,,,,eave]=run;
        skin=eave<12?'#a7a69e':across?'#e5e2d9':'#cbc8ba';
      }
      gable(g,profile.base,run,skin,
        works?'#c6b49a':name==='kao'?BRICK:brick,works ? .86 : union ? 1.6 : 1.05);
    }
    if(name==='kao') kao(g);
    if(union) {
      // Follow the measured pitch axis independently of the base polygon.
      const [,axis,half,start,end,eave]=profile.runs[0];
      for(const z of [start,end])
        g.set('#d3c4ae').box(axis,eave-.15,z,2*half+.18,.3,.3);
      for(const side of [-1,1]) {
        const x=axis+side*half;
        g.set('#d3c4ae').box(x,eave-.16,(start+end)/2,.34,.28,end-start);
        g.set(edge).box(x+side*.18,eave-.04,(start+end)/2,.15,.16,end-start);
      }
    }
    if(works) {
      // End panels and flashing visible from the north bank.
      g.set('#c0ac92').box(-10.7,9.1,-30.07,18.2,7.6,.22);
      g.set('#8d806e').box(-10.7,5.55,-30.24,18.3,.32,.18);
      for(const x of [-13.85,-6.75]) {
        g.set('#887f71').box(x,15.85,-16.65,.21,.24,26.8);
        for(let j=0;j<13;j++)
          g.set('#a49a85').box(x,14.92,-29+j*2,.13,2.08,.1);
      }
    }
    g.pop();
  }
}
