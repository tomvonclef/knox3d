// Local frames match pipeline/survey_roofs.py. The surveys resolve the
// terrace, parapets and plant groups. Fine trim and planting are estimates.
import { courtFrame, westCourt } from './volunteerCourt.js';

const cap = '#e3d9c5', stone = '#b9ab94', flashing = '#858782';
function rim(g, ring, y, h, colour) {
  for (let i=0;i<ring.length;i+=2) {
    const j=(i+2)%ring.length, dx=(ring[j]-ring[i])/10, dz=(ring[j+1]-ring[i+1])/10;
    const w=Math.hypot(dx,dz);
    if (w<.05) continue;
    g.push((ring[i]+ring[j])/20,y,(ring[i+1]+ring[j+1])/20,0,-Math.atan2(dz,dx));
    g.set(colour).box(0,h/2,0,w+.05,h,.23);
    g.set(cap).box(0,h,0,w+.18,.105,.34);
    g.pop();
  }
}

function fan(g,x,y,z,r) {
  g.set('#696d70').box(x,y+.12,z,2*r+.24,.24,2*r+.24);
  g.set('#bcbdb7').cyl(x,y+.42,z,r,.62,12);
  g.set('#363c40').cyl(x,y+.75,z,.81*r,.06,12);
  g.set('#929590').cyl(x,y+.8,z,.23*r,.07,8);
  for (let k=0;k<3;k++) g.box(x,y+.83,z,1.67*r,.04,.035,0,k*Math.PI/3);
}

function planter(g,x,z,i) {
  const y=46.38;
  g.set(stone).cyl(x,y+.18,z,1.32,.36,12);
  g.set('#664f3a').cyl(x,y+.38,z,1.14,.08,12);
  g.set(cap).tor(x,y+.38,z,1.23,.115,5,12);
  g.set('#67523c').cyl(x,y+.96,z,.085,1.4,6,.65);
  for (let n=0;n<5;n++) {
    const a=i+n*2.4;
    g.set(['#768149','#627541','#919457'][(i+n)%3])
      .sph(x+.52*Math.sin(a),y+1.55+n*.14,z+.52*Math.cos(a),.85,7,5,.92);
  }
}

function volunteer(g) {
  const [x,z,angle] = courtFrame;
  g.push(x,0,z,0,angle);
  westCourt(g);
  // Cream borders around paired runs of brick panels on the two decks.
  function pavers(x0,x1,z0,z1,n,m) {
    const w=(x1-x0)/n,d=(z1-z0)/m;
    g.set('#dbc1a1').box((x0+x1)/2,46.324,(z0+z1)/2,x1-x0,.048,z1-z0);
    for (let i=0;i<n;i++) for (let j=0;j<m;j++) {
      const x=x0+(i+.5)*w,z=z0+(j+.5)*d;
      g.set(['#dda38c','#dcae95','#d7a185'][(i+2*j)%3]).box(x,46.36,z,w-.29,.03,d-.28);
      // Square corner inlays and the inner joints of each paving field.
      for (const side of [-1,1]) {
        g.set('#bf8c77').box(x+side*w/4,46.381,z,.037,.013,d-.34);
        g.box(x,46.381,z+side*d/4,w-.35,.013,.036);
        for (const end of [-1,1])
          g.set('#f2d5ad').box(x+side*(w/2-.35),46.395,z+end*(d/2-.35),.48,.027,.48);
      }
      for (const s of [-1,1]) g.set('#ead6b9').box(x+s*w*.46,46.382,z,.13,.016,d-.36);
    }
  }
  pavers(-21,19.4,-21,9,5,4);
  pavers(-21,-1,9,15,3,1);
  pavers(19.4,25.6,-21,-5.8,1,2);
  pavers(-54,-40.8,-21,30.8,2,7);
  pavers(-53.7,-47.3,-24.6,-21,1,1);
  let count=0;
  for (const x of [-16.2,-8.1,.1,8.3,16.5]) {
    planter(g,x,-7.55,count++);
    if (x!==8.3) planter(g,x,-16.2,count++);
  }
  for (const z of [-16,-7,-.6,6,12.4,20.2,27.2]) planter(g,-47.5,z,count++);
  // Concentric bands are visible even in shade. No assumption about water.
  for (const [r,h,c] of [[2.32,.05,cap],[2.1,.1,'#826453'],[1.76,.17,stone],[1.35,.27,'#504d48'],[.73,.4,cap]])
    g.set(c).cyl(-4,46.38+h/2,-2,r,h,12);
  for (const x of [-19,-11,3,12]) {
    g.set('#8e6751').box(x,46.88,-5,2.25,.13,.51);
    for (const s of [-.8,.8]) g.set('#4e5351').box(x+s,46.62,-5,.15,.49,.42);
  }
  // Projecting street bays, vertical stone reveals and floor bands.
  for (const [side,z,first,n] of [[-1,-40.7,-76.3,7],[1,35.3,-30,4]]) {
    for (let j=0;j<n;j++) {
      const x=first+16.5*j;
      if (side<0 && !j) continue; // lower west end
      // The upper floors seen above the law building have discrete
      // punched openings and cream oriels between the brick piers.
      const brick='#a65f49', cream='#e1c9a4', face=z+side*.13;
      const light=side>0 && j===3;
      // Inset links between the projecting bays.
      if(j<n-1) {
        const back=z-3.7*side;
        g.set(cream).box(x+8.25,50,back,5.18,36,.28);
        for(let i=side<0?2:0;i<10;i++) {
          const y=35.2+i*3.28;
          g.set('#f2e2cd').box(x+8.25,y,back+side*.17,1.28,1.87,.12);
          g.set('#4b5962').box(x+8.25,y,back+side*.25,1.09,1.65,.06);
          g.set(cap).box(x+8.25,y+.19,back+side*.3,1.13,.075,.07);
        }
      }
      g.set(light?cream:brick).box(x,50.4,face,11.42,37,.36);
      g.set(cream).box(x,51,z+side*.53,3.17,31.8,.82);
      for (const k of [-1,1])
        g.set(stone).box(x+k*1.54,51,z+side*.68,.55,31.8,.45,0,side*k*.75);
      for (let row=0;row<10;row++) {
        const y=35.2+row*3.28;
        if(side<0 && y<40) continue;
        for(const dx of [-3.57,0,3.57]) {
          const f=z+side*(dx===0?.96:.34);
          g.set('#eadfc9').box(x+dx,y,f,1.23,1.87,.1);
          g.set('#526271').box(x+dx,y,f+side*.054,1.03,1.66,.05);
          g.set(cap).box(x+dx,y+.19,f+side*.09,1.07,.065,.07)
            .box(x+dx,y-.91,f+side*.1,1.35,.12,.21);
        }
      }
      g.set(cap).box(x,66.83,z+side*.61,3.68,.32,1.16);
      if (!light) {
        g.set(brick).box(x,69.12,face,8.1,.67,.38);
        for(const t of [-1,1]) {
          const a=[x-4.05,69.44,face+t*.19], b=[x+4.05,69.44,face+t*.19];
          g.tri(t>0?a:b,t>0?b:a,[x,71.58,face+t*.19]);
          g.set('#836255').bar([x+t*4.05,69.44,face],[x,71.58,face],.39);
        }
        for(let i=0;i<8;i++) g.set(stone).box(x,68+i*.23,face+side*.22,.78,.14,.11);
      } else g.set(cap).box(x,68.96,face,11.55,.31,.55);
      // Narrow raised roof ribs over the bay, stopping at the coping.
      for (let k=-2;k<=2;k++) g.set('#bab6ac').box(x+2*k,68.01,z-side*1.68,.12,.22,2.98);
    }
  }
  for (const [x,z] of [[-75,-22],[30,-27],[2.6,19.5],[-32,18],[-9,-32],[8,-32]]) {
    for (let i=0;i<3;i++) for (let j=0;j<2;j++) fan(g,x+1.48*i,67.9,z+j*1.62,.51);
    g.set(flashing).box(x+1.5,68.07,z+3,5.1,.34,.31);
  }
  // Paired glazing strips below the lower end terraces.
  for (const [x,z,w] of [[-76.3,-40.2,11.4],[39.05,-38.4,11.1]]) {
    g.set('#475765').box(x,62.84,z-.1,w,3.15,.26);
    for (let j=-4;j<=4;j++) g.set('#abacaa').box(x+j*1.21,62.84,z-.25,.095,3.21,.12);
    g.set(cap).box(x,64.54,z-.15,w+.24,.22,.54);
  }
  // Low pitched caps over the center bays.
  for (const [x,z,s] of [[-13.5,34.7,-1],[3,34.7,-1],[9.5,-21.7,-1],[-42.9,-40.4,1],[-26.3,-40.4,1],[-9.8,-40.4,1],[6.2,-40.4,1],[22.65,-40.4,1]]) {
    const a=[x-4.5,67.92,z], b=[x+4.5,67.92,z], c=[x,67.92,z+s*4.3], p=[x,70.1,z];
    g.set('#464b53');
    const edge=s<0?[a,b,c]:[b,a,c];
    for(let i=0;i<3;i++) g.tri(edge[i],edge[(i+1)%3],p);
  }
  g.pop();
}

function exhibition(g) {
  g.push(-231,0,-12,0,.418);
  // Sloping strip along the west elevation. The local edge varies
  // slightly with station. Turn the roof down at both exposed ends.
  function skirt(t,upper) {
    return upper ? [-42.72-.17*t,24.03,2.1-115.9*t] :
                   [-47.69+.09*t,20.7,2.2-116*t];
  }
  const a=skirt(0,false),b=skirt(0,true),c=skirt(1,true),d=skirt(1,false);
  g.set('#727e85').quad(a,b,c,d);
  g.set('#aa9a83').tri(a,[b[0],20.7,b[2]],b).tri(d,c,[c[0],20.7,c[2]]);
  g.set('#ccd0ca');
  for(let j=0;j<=180;j++) g.bar(skirt(j/180,false),skirt(j/180,true),.059);
  // Park frontage. Approximate repeat spacing, with taller dark piers
  // and a pale clerestory at the southern entrance. No mural or signage.
  g.set('#b16c4c').box(-42.95,25.63,-55.8,.45,3.43,115.9);
  g.set('#ede4cf').box(-43.29,27.03,-12.5,.47,6.18,29.1);
  g.set('#475054').box(-47.82,20.63,-55.8,.43,.28,116);
  for(let j=0;j<16;j++) {
    const z=2.14-7.24*(j+.5), entrance=j<4;
    const metal=entrance?'#303337':'#989e9e';
    g.set('#34484c').box(-47.8,18.43,z,.31,4.25,7.26);
    for(const y of [16.57,19.21,20.43])
      g.set(metal).box(-48,y,z,.18,.15,7.25);
    for(let i=-3;i<=3;i++)
      g.set(metal).box(-48.01,18.5,z+i*1.09,.16,3.92,.078);
    for(const s of [-1,1]) {
      g.set('#d5d3c9').box(-48.14,17.65,z+.14*s,.095,.55,.046);
      if(entrance) {
        const v=z+s*1.82;
        g.set('#2b383f').box(-43.57,25.13,v,.16,1.74,2.86);
        for(const dz of [-.48,.48]) g.set('#697277').box(-43.67,25.13,v+dz,.12,1.63,.08);
      }
    }
    g.set(metal).cyl(-48.19,20.04,z+3.62,.26,7.85,16);
    if(!entrance && j%3===1) {
      for(let k=0;k<8;k++) g.set('#603a2d').box(-43.2,25.1+.125*k,z,.12,.09,1.25);
    }
  }
  // Four longitudinal equipment runs, separated by roof expansion joints.
  for (const [i,z] of [-129.6,-100.7,-63.9,-35.7].entries()) {
    const x=-14.7;
    g.set('#636b6d').box(x,27.57,z,3.48,.34,12);
    g.set('#d9d7c9').box(x,28.78,z,2.9,2.52,10.8);
    for (let j=-4;j<5;j+=2) g.set('#ede9d8').box(x,30.1,z+j,2.95,.13,1.88);
    for (const side of [-1,1]) {
      g.set('#9a9f9a').box(x+side*1.42,29.6,z,.1,.32,10.9);
      fan(g,x,29.98,z+side*4.32,.83);
    }
    if (i===1 || i===2) g.set('#c2c4ba').box(x-4.6,28.63,z,2.26,2.46,2.26);
  }
  for (const z of [-115,-92,-56,-19.4]) {
    g.set('#575e63').box(-18.5,27.46,z,57.7,.14,.35);
    g.set('#a4a9a7').box(-18.5,27.55,z,57.7,.08,.13);
  }
  for(let x=-45;x<10;x+=4) g.set('#858a8c').box(x,27.42,-85,.038,.045,130);
  // Narrow west screen and short white step below the raised bay.
  g.set('#a79e8d').box(-42.2,28.81,-12.5,1.05,2.82,29);
  g.set('#d6d0be').box(-42.2,30.27,-12.5,1.2,.15,29.2);
  g.set('#dfdfd7').box(-34.45,27.55,-2,14.8,.35,33);
  for (let x=-25;x<=9;x+=3.8) g.set('#c4c5be').box(x,31.73,-5,.06,.065,27.4);
  for (let x=-7;x<10;x+=3.9) g.set('#cbcec9').box(x,36.83,0,.06,.07,19);
  // White membrane terminates in a metal drip edge at each level.
  for (const [x,z,w,y] of [[-8,-18.94,38,31.7],[1.4,-9.6,20,36.8],[-17.8,10.1,18,31.7]]) {
    g.set('#ede9de').box(x,y-.14,z,w,.35,.32);
    g.set('#646e70').box(x,y-.48,z,w,.29,.18);
  }
  // Grouped vents on the adjoining east and south roof edges.
  for (let z=-39;z<24;z+=7.7) for (const x of [25,27.1])
    if (z<0 || z>15) fan(g,x,58.1,z,.71);
  for (let i=0;i<8;i++) fan(g,-24+2.45*i,52.4,40.2,.6);
  g.set('#888379').box(5.2,52.63,33,6.2,.5,8.5);
  fan(g,5.2,52.88,33,2.4);
  g.pop();
}

export function hallDetail(g,parts) {
  volunteer(g);
  exhibition(g);
  for (const i of [240,241,242,437,439,440,441,208,209]) {
    const [rings,,top]=parts[i];
    rim(g,rings[0],top/10,i===240?1.25:.54,i===240?stone:flashing);
  }
  for (const [rings,,top,,seed] of parts)
    if ((seed===566 && top===647) || (seed===182 && (top===494 || top===497)) || (seed===619 && top===368))
      rim(g,rings[0],top/10,.42,stone);
}
