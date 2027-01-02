// Westbound I-40 beside Cinderella Avenue. See references/stripes/interstates.md.
import { Mesh, PlaneGeometry } from 'three';
import { paintSign } from './signs.js';
import { highMast } from './tulipMast.js';
import { terrainLine } from './parkwayBend.js';

const mast=highMast(-844.96,-683.39,67.03);
export const cinderellaLighting=mast.light;

// The panel faces northeast. u runs to the left in the orthophoto.
const X=-856.37, Z=-648.47, yaw=2.3407, c=Math.cos(yaw), s=Math.sin(yaw);
const point=(u,v)=>[X+c*u+s*v,Z-s*u+c*v];
const posts=[-1.78,1.78];

export function cinderellaFooting(W) {
  const barriers=mast.footing(W);
  for (const u of posts) {
    const [x,z]=point(u,-.17), y=W.groundAt(x,z)-.3;
    barriers.push([...point(u-.12,-.17),...point(u+.12,-.17),y,30.52-y]);
  }
  return barriers;
}

function guide() {
  const face=paintSign(900,500,'#155547',p=>{
    p.fillStyle=p.strokeStyle='#eff1de';
    p.lineWidth=8;
    p.strokeRect(9,9,882,482);
    p.fillRect(9,246,882,8);
    const lines=["Children's Hospital",'EXIT 387','Univ of Tennessee','EXITS 387 & 386B'];
    lines.forEach((line,i)=>{
      p.font='bold '+(i%2?74:92)+'px sans-serif';
      p.fillText(line,450,74+Math.floor(i/2)*249+(i%2)*111,829);
    });
  },.18);
  const sign=new Mesh(new PlaneGeometry(5.64,3.13),face);
  sign.name='i40_west_hospital_university';
  sign.rotation.y=yaw;
  const [x,z]=point(0,.081);
  sign.position.set(x,28.975,z);
  sign.receiveShadow=true;
  return sign;
}

export function cinderella(W,g,scene) {
  mast.draw(W,g);
  g.push(X,0,Z,0,yaw).set('#727a73',.59,.46);
  for (const u of posts) {
    const y=W.groundAt(...point(u,-.17))-.3;
    g.box(u,(y+30.52)/2,-.17,.19,30.52-y,.21);
  }
  g.set('#a2a6a0',.64,.35).box(0,28.975,0,5.66,3.15,.15).pop();
  if (scene) scene.add(guide());

  // The pale lining in the swale, clipped to the ground triangles.
  g.set('#ada487',.94);
  const triangle=[];
  const line=terrainLine((x,y,z)=>{
    triangle.push([x,y-.03,z]);
    if (triangle.length===3) {
      g.tri(...triangle);
      triangle.length=0;
    }
  },W.groundAt);
  line([[-847.1,-656.9],[-841.65,-661.64],[-834,-667.4],[-826.4,-672]],.93);
  line([[-848.3,-682.5],[-848.6,-678.7],[-848.45,-675.6],[-848,-672.4],
    [-847.3,-669.7],[-844.8,-666],[-841.98,-661.96]],1.27);
}
