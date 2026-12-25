import { Shape, ShapeGeometry, Path, Vector3 } from 'three';

// Condensed block capitals. Coordinates in a nominal 100 by 100 em,
// measured down from the top. Secondary contours are counters.
const letters = {
  S:'94,6 94,25 76,20 48,18 34,21 31,26 36,32 76,46 91,54 98,65 98,78 92,88 80,95 61,99 39,100 16,97 4,93 4,74 25,81 51,82 65,79 68,73 61,67 24,54 10,46 3,36 2,24 8,13 22,5 42,1 67,1',
  T:'0,0 100,0 100,19 66,19 66,100 34,100 34,19 0,19',
  A:'0,100 31,0 69,0 100,100 69,100 64,80 36,80 31,100|40,63 60,63 50,22',
  I:'34,0 66,0 66,100 34,100',
  R:'6,100 6,0 59,0 79,4 91,12 96,24 96,37 90,48 75,56 100,100 66,100 46,61 37,61 37,100|37,17 37,44 51,44 62,41 66,34 66,25 62,20 52,17',
  O:'50,0 73,3 89,11 97,23 99,50 97,77 89,89 73,97 50,100 27,97 11,89 3,77 1,50 3,23 11,11 27,3|50,17 36,21 31,31 31,69 36,79 50,83 64,79 69,69 69,31 64,21',
  P:'6,100 6,0 59,0 79,4 91,12 96,24 96,40 90,52 77,60 59,63 37,63 37,100|37,17 37,46 51,46 62,43 66,36 66,25 62,20 52,17',
  E:'6,0 96,0 96,18 37,18 37,40 88,40 88,58 37,58 37,82 96,82 96,100 6,100',
  N:'4,100 4,0 34,0 69,55 69,0 96,0 96,100 67,100 31,44 31,100'
};
function print(g,ch,x,top,w,h) {
  const shape=new Shape();
  letters[ch].split('|').forEach((ring,i)=>{
    const path=i ? new Path() : shape;
    ring.split(' ').forEach((pair,k)=>{
      const [u,v]=pair.split(',').map(Number);
      path[k?'lineTo':'moveTo'](x+(u/100-.5)*w,top-v*h/100);
    });
    path.closePath();
    if(i) shape.holes.push(path);
  });
  const geo=new ShapeGeometry(shape).toNonIndexed();
  g.add(geo.translate(0,0,.059));
}

export function stairSign(g) {
  // The short return runs from x=-3.02 to -2.30, z=.8.
  // Keep the panel in its plane, with its front facing Jackson (+Z).
  g.push(-2.66,0,.8);
  g.set('#28282e',.54,.36).box(0,1.052,0,.67,.038,.052);
  // Separate plaque on the street end of the pickets. The small
  // lettering is unresolved, so retain the layout without inventing copy.
  g.push(-.103,.904,.035);
  g.set('#10172a').box(0,0,0,.366,.222,.014);
  g.set('#27445b').box(0,.033,.008,.346,.137,.004);
  g.set('#eee7bf').box(-.139,.03,.012,.038,.102,.004);
  for (const [i,col] of ['#dfdce5','#cf8392','#ece5c9'].entries()) {
    g.set(col);
    for (const x of [-.089,-.025,.048,.114])
      g.box(x,.069-i*.035,.012,.059,.014,.004);
  }
  g.set('#439c99').box(.008,-.039,.012,.329,.013,.004)
    .box(.123,-.072,.012,.054,.043,.004);
  g.set('#b9cbda').box(-.032,-.072,.012,.167,.012,.004);
  for (const x of [-.16,.16]) for(const y of [-.093,.093])
    g.set('#91989a',.4,.6).sph(x,y,.009,.006,8,6);
  g.pop();
  // Scale the print and folded edge together, leaving the mount full size.
  g.M.scale(new Vector3(.61/.314,1,.024/.11));
  g.set('#e47a39').box(0,2.035,0,.314,1.93,.11);
  // White end panel with diagonal orange bands, wrapping to the face.
  g.set('#fff2dd').box(-.158,2.035,0,.008,1.93,.112);
  for(let i=0;i<26;i++) {
    const y=1.075+i*.073;
    g.set('#ef9a5f').quad([-.163,y+.045,-.055],[-.163,y,.055],
      [-.163,y+.027,.055],[-.163,y+.072,-.055]);
    g.set('#ffecd6').quad([-.16,y+.02,.057],[-.128,y,.057],
      [-.128,y+.036,.057],[-.16,y+.056,.057]);
  }
  g.set('#393535');
  for(const [i,ch] of [...'STAIRS'].entries()) print(g,ch,.011,2.91-i*.184,.078,.151);
  for(const [i,ch] of [...'OPEN'].entries()) print(g,ch,.01+(i-1.5)*.059,1.748,.052,.157);
  // Worn adhesive and faded panel under OPEN. No conjectural wording.
  g.set('#cf703b').box(.01,1.441,.056,.206,.064,.004);
  g.set('#f6e8d2').box(-.058,1.511,.059,.034,.035,.004)
    .box(-.034,1.495,.059,.017,.016,.004);
  g.set('#34363a').tri([-.036,1.15,.06],[.058,1.212,.06],[-.036,1.274,.06]);
  g.set('#f8e9cf').box(.071,1.196,.061,.014,.073,.005)
    .box(.052,1.205,.062,.017,.024,.005);
  g.pop();
}
