// Gay and Union. Both buildings use the same street frame, with +u
// pointing south and +v pointing west. The red lenses face along Gay.
import * as T from 'three';
import { crossingSignal, turningYield } from './fixtures.js';
import { paintSign } from './signs.js';

const Q = Math.PI / 2;
const north = [[-10.585, 2.894, Q]];
const west = [[11.614, 17.388, Q], [1.804, 17.65, -Q], [-10.374, 17.528, -Q]];
// Surveyed signal cabinets on the east sidewalk. The middle cabinet
// is set 25 cm closer to the building to clear the mapped curb.
const east = [[3.555, 2.639, -Q], [11.333, 3.205, Q], [21.45, 2.969, Q]];
export function unionCabinets(g, W, side) {
  const cabinets = side === 'north' ? north : side === 'west' ? west : east;
  const cross = side === 'west' ? Math.PI : 0;
  const posts = [];
  for (const [u, v, face] of cabinets) {
    const x = 215.3 + u * Math.cos(-1.153) + v * Math.sin(-1.153);
    const z = -282.8 - u * Math.sin(-1.153) + v * Math.cos(-1.153);
    const h = W.walkAt(x, z);
    crossingSignal(g, u, h, v, cross, face);
    posts.push([u, h, v, face]);
    for (const angle of [face, cross]) {
      g.push(u, h, v, 0, angle);
      g.set('#160e09', .52).box(0, 2.76, .502, .344, .41, .018);
      if (side === 'east' ? angle === cross : angle === face) {
        g.set('#df3315', .24, 0, 1.13).box(0, 2.725, .517, .127, .117, .009);
        for (let i = 0; i < 4; i++) g.box((i - 1.5) * .033, 2.82, .517, .022, .09 - Math.abs(i - 1) * .012, .01);
        g.box(-.078, 2.754, .517, .025, .088, .01, 0, 0, .54);
      }
      g.pop();
    }
  }
  return posts;
}

export function unionSigns(mesh, posts, side) {
  const plate = (text, suffix, block) => paintSign(462, 188, '#155647', p => {
    p.strokeStyle = p.fillStyle = '#f4f6e7';
    p.lineWidth = 8; p.strokeRect(5, 5, 452, 178);
    p.font = 'bold 88px sans-serif'; p.fillText(text, 169, 96, 290);
    p.font = 'bold 51px sans-serif'; p.fillText(suffix, 383, 54, 112);
    p.fillText(block, 383, 129, 112);
  }, .12);
  function mount([x, y, z], name, ink, h, w, height, a = 0) {
    const m = new T.Mesh(new T.PlaneGeometry(w, height), ink);
    m.name = name;
    m.position.set(x + .42 * Math.sin(a), y + h, z + .42 * Math.cos(a));
    m.rotation.y = a;
    m.receiveShadow = true;
    mesh.add(m);
  }
  const isWest = side === 'west', isNorth = side === 'north';
  const gay = plate('S Gay', 'ST', isWest || isNorth ? '400' : '500');
  if (isNorth) {
    mount(posts[0], 'south_gay_400_east', gay, 3.16, .582, .234);
    mount(posts[0], 'union_ave_200_north', plate('Union', 'AVE', '200'), 3.16, .582, .234, Q);
  } else if (isWest) {
    mount(posts[0], 'south_gay_400', gay, 3.16, .582, .234, Math.PI);
    mount(posts[0], 'union_ave_300', plate('Union', 'AVE', '300'), 3.16, .582, .234, Q);
  } else {
    mount(posts[1], 'south_gay_500_mid', gay, 3.16, .582, .234);
    mount(posts[2], 'south_gay_500_end', gay, 3.16, .582, .234);
    mount(posts[2], 'union_turning_yield', turningYield(), 3.707, .706, .728);
    mount(posts[0], 'union_ave_200', plate('Union', 'AVE', '200'), 3.16, .582, .234, -Q);
  }
  const arrow = paintSign(300, 404, '#eeeede', p => {
    p.fillStyle = p.strokeStyle = '#171a16';
    p.lineWidth = 8; p.strokeRect(8, 8, 284, 388);
    p.font = 'bold 94px sans-serif'; p.fillText('ONE', 150, 83, 240); p.fillText('WAY', 150, 188, 240);
    if (isWest || isNorth) { p.translate(300, 0); p.scale(-1, 1); }
    p.beginPath(); p.moveTo(33, 310); p.lineTo(133, 248); p.lineTo(133, 372); p.closePath(); p.fill();
    p.fillRect(124, 288, 130, 44);
  }, .12);
  const name = isNorth ? 'union_one_way_north' : isWest ? 'union_one_way_west' : 'union_one_way';
  mount(posts[0], name, arrow, 3.706, .533, .718, posts[0][3]);
}
