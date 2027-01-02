// Narrow paint disappears when the stadium sheet is reduced to phone size.
// Put it in the same unsimplified palette as the road stripes. Local axes
// match fieldPaint in src/neylandField.js, including the reversed UV y.
import { weld } from './glb.js';
import { ShapeUtils, Vector2 } from 'three';

export function fieldMarks() {
  const white = [], orange = [];
  function stripe(x, lo, hi) {
    const a = x - .06, b = x + .06;
    white.push(a,lo, a,hi, b,hi, a,lo, b,hi, b,lo);
  }
  for (let i = -50; i <= 50; i++) {
    const x = i * .9144;
    if (i % 5) {
      for (const z of [-23.9,-6.1,6.1,23.9]) stripe(x,z-.35,z+.35);
    } else if (!i) {
      stripe(x,-24.4,-3.62);
      stripe(x,3.62,24.4);
    } else if (Math.abs(i) === 25) {
      // Keep the line under both sideline logos in the picture.
      stripe(x,-24.4,-14.4);
      stripe(x,-8.4,8.4);
      stripe(x,14.4,24.4);
    } else stripe(x,-24.4,24.4);
  }

  // One continuous outline and a matching hole, so no faces overlap.
  const outline = d => {
    const half = [[3.55+d,-3.45-d],[3.55+d,-1.22+d],[2.69-d,-1.22+d],
      [2.69-d,-2.01+d],[.92+d,-2.01+d],[.92+d,2.47-d],[1.83+d,2.47-d],[1.83+d,3.45+d]];
    return [...half,...half.slice().reverse().map(([x,z])=>[-x,z])].map(p=>new Vector2(...p));
  };
  function fill(dest, ring, holes) {
    const points = [ring,...holes].flat();
    for (const tri of ShapeUtils.triangulateShape(ring,holes)) {
      for (const i of tri.reverse()) dest.push(points[i].x,points[i].y);
    }
  }
  const inside = outline(0);
  fill(orange, inside, []);
  fill(white, outline(.17), [inside]);
  return [{ points:white, color:[.70,.70,.66] }, { points:orange, color:[.87,.19,.012] }];
}

export function addFieldMarks(glb, root, stadium, cx, cz) {
  const c = Math.cos(stadium.a), s = Math.sin(stadium.a);
  const prims = fieldMarks().map(({points,color},i) => {
    const position = new Float32Array(points.length / 2 * 3);
    for (let j=0; j<points.length; j+=2) {
      const x = points[j], z = points[j+1];
      // Turf is 2 cm above the stadium datum. Leave another 2 cm for depth precision.
      position.set([stadium.cx-cx + c*x-s*z, stadium.y+.04, stadium.cz-cz + s*x+c*z], j/2*3);
    }
    const material = glb.material({
      name: i ? 'field_orange' : 'field_white',
      pbrMetallicRoughness: { baseColorFactor:[...color,1], roughnessFactor:.95, metallicFactor:0 },
      extras: { nightEmissiveFactor: [color[0],color[1]*.96,color[2]*.88], nightEmissiveStrength:1.6 }
    });
    const normal = Float32Array.from(position, (_,k) => +(k%3===1));
    return { ...weld({position,normal}), material };
  });
  glb.node({name:'neyland_field_marks',mesh:glb.mesh('neyland_field_marks',prims)}, root);
  return prims.reduce((n,p)=>n+p.index.length/3,0);
}
