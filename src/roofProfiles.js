import { Mesh } from 'three';
import { Geo } from './common.js';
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
  g.set(wall).box(0,(low+base)/2,(start+end)/2,2*w,low-base,length);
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
  // Three east-facing brick gables with high louvres above projecting
  // window stacks. The photograph resolves the order but not the depths.
  for (const z of [-15.9,3.4,22.6]) {
    // Brick piers continue beside the glazing. Cover the generated
    // window strips on these faces only.
    for (const side of [-1,1]) {
      g.set(brick).box(15.055,29.06,z+side*3.95,.16,19.26,3.91);
      g.box(12.33,29.13,z+side*5.94,5.45,19,.18);
    }
    g.set('#423c3b').box(15.05,40.15,z,.17,2.6,3.1);
    for (let j=0;j<12;j++)
      g.set('#686163').box(15.16,39.02+j*.206,z,.15,.085,3.02);
    g.set('#a9b1b6').box(15.26,29.15,z,.85,18.25,4.1);
    for (let j=0;j<5;j++) {
      const y=22.08+3.56*j;
      for(const side of [-1,1]) {
        g.set('#526776').box(15.7,y,z+side*.96,.11,2.55,1.8);
        g.set('#344556').box(15.34,y,z+side*2.05,.63,2.55,.08);
      }
      g.set('#d5d8d4').box(15.42,y-1.39,z,.76,.14,4.19);
      for (const side of [-1,1])
        g.set('#dbc8ae').box(15.12,y-1.39,z+side*3.94,.19,.13,3.7);
    }
    g.set('#d5d8d4').box(15.41,38.3,z,.94,.24,4.28);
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
    for(const run of profile.runs)
      gable(g,profile.base,run,works?'#cbc8ba':union?'#a75c42':steel,
        works?'#c6b49a':brick,works ? .86 : union ? 1.6 : 1.05);
    if(name==='kao') kao(g);
    if(union) {
      // The low flat roof continues past both gable ends.
      for(const z of [-30.3,27.9])
        g.set('#d3c4ae').box(-.9,42.85,z,12.34,.26,.3);
      for(let j=0;j<7;j++) {
        const z=-25+j*8;
        g.set('#b7a184').box(5.28,41.58,z,.28,2.56,.44);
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
