// The thin cutouts and striped canvas at 517 North Gay. Local x runs
// towards the entrance, z out to the pavement. See references/roof-tiers.md.
import { BufferGeometry, Float32BufferAttribute, ShapeUtils, Vector2 } from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import words from './claytons.json' with { type: 'json' };

// These are paint colours, including the dark drop shadow. The only
// physical extrusion is the thin cut edge of the whole silhouette.
const finishes = {
  shadow: '#211f23', ivory: '#efe6d5', red: '#843630', grain: '#652824',
  faded: '#ae584e', wood: '#927b68', primer: '#cdbca5'
};

export function claytons(g) {
  // Mount the 18 mm cutouts on the crests of the flutes (z = .443).
  // Leave 16 mm proud of the crests. All paint shares one plane.
  const back = .441, front = .459;
  for (const word of words) {
    for (const [ink, polygons] of Object.entries(word)) {
      const board = ink === 'board';
      // Batch each finish so the many small flecks share one geometry build.
      const points = [];
      const add = (p, z) => points.push(p.x / 1000, 37 + p.y / 1000, z);
      const grain = ['red', 'grain', 'faded', 'shadow'].includes(ink);
      g.set(board ? '#59483d' : finishes[ink], .84, .025, board ? 0 : .16, grain ? 32 : 5);
      for (const rings of polygons) {
        // pipeline/claytons.py supplies the cut lines in mm, including holes.
        const paths = rings.map(ring => {
          const path = [];
          for (let i = 0; i < ring.length; i += 2) {
            path.push(new Vector2(ring[i], ring[i + 1]));
          }
          return path;
        });
        if (board) for (const path of paths) {
          let a = path.at(-1);
          for (const b of path) {
            add(a, back); add(b, back); add(b, front);
            add(a, back); add(b, front); add(a, front);
            a = b;
          }
        }
        const vertices = paths.flat();
        for (const [a, b, c] of ShapeUtils.triangulateShape(paths[0], paths.slice(1))) {
          const z = board ? back : front;
          add(vertices[board ? c : a], z);
          add(vertices[b], z);
          add(vertices[board ? a : c], z);
        }
      }
      const geometry = new BufferGeometry();
      geometry.setAttribute('position', new Float32BufferAttribute(points, 3));
      geometry.computeVertexNormals();
      g.add(geometry);
    }
  }
}

// The gold pinstripes separate the broad green, red and navy bands.
// Continue the same piece of fabric around the lip and down the valance.
export function showroomAwning(g, width) {
  const green = '#235950', gold = '#ddb264';
  const bands = [[5, green], [1, gold], [6, '#a64341'], [5, green], [1, gold], [6, '#27314c']];
  function stripes(repeats, draw) {
    let t = 0;
    for (let i = 0; i < repeats; i++) {
      for (const [units, dye] of bands) {
        g.set(dye, .94);
        draw(t / (24 * repeats), (t + units) / (24 * repeats));
        t += units;
      }
    }
  }
  const hem = phase => 36.464 - .035 * Math.cos(2 * Math.PI * phase);
  const back = x => [x, 37.24, .39];
  const edge = x => [x, 36.68, 1.63];
  stripes(72, (a, b) => {
    const x = width * (a - .5), u = width * (b - .5);
    g.quad(back(x), edge(x), edge(u), back(u));
    g.quad(edge(x), [x, hem(48 * a), 1.63], [u, hem(48 * b), 1.63], edge(u));
  });
  // The end panels have vertical stripes, right up to the sloping seam.
  const half = width / 2;
  for (const x of [-half, half]) {
    const side = t => {
      const q = x < 0 ? t : 1 - t;
      const z = .39 + 1.24 * q;
      return [[x, 37.24 - .56 * q, z], [x, hem(4 * q), z]];
    };
    stripes(5, (a, b) => {
      const [top, foot] = side(a), [end, low] = side(b);
      g.quad(top, foot, low, end);
    });
  }
  g.set('#484546', .74, .2).bar([-half, 36.62, 1.58], [half, 36.62, 1.58], .031, 10);
}

// The two windows look into one room. The seats, lamps and framed
// colour fields suggest depth without trying to reproduce the stock.
function seat(g, x, z, angle, seats, cloth, pillow) {
  const width = seats * .69 + .4;
  g.push(x, 0, z, 0, angle);
  const pad = (x, y, z, w, h, d, tilt = 0, roll = 0) =>
    g.add(new RoundedBoxGeometry(w, h, d, 1, .074), g.tf(x, y, z, 1, 1, 1, tilt, 0, roll));
  g.set('#32271f', .82, 0, .09);
  for (const side of [-1, 1]) g.box(side * (width / 2 - .14), .077, 0, .111, .154, .78);
  g.set(cloth, .98, 0, .38, 5);
  g.box(0, .241, 0, width - .03, .214, .91);
  for (const side of [-1, 1]) pad(side * (width / 2 - .1), .49, .008, .213, .47, .968);
  for (let i = 0; i < seats; i++) {
    const u = .69 * (i - (seats - 1) / 2);
    pad(u, .435, .102, .683, .204, .778);
    pad(u, .728, -.321, .688, .71, .281, -.16);
  }
  if (pillow) {
    g.set(pillow, .95, 0, .3, 5);
    for (const side of [-1, 1]) pad(side * .754, .73, -.051, .415, .432, .186, -.34, side * .24);
  }
  g.pop();
}

function table(g, x, z, width, height, lamp = false) {
  g.push(x, 0, z);
  g.set('#4b3327', .85, 0, .24);
  for (const side of [-1, 1]) for (const end of [-1, 1]) {
    g.box(side * (width / 2 - .073), height / 2, end * .188, .069, height, .067);
  }
  g.set('#78533a', .79, 0, .25, 5).box(0, height - .039, 0, width, .091, .518);
  if (lamp) {
    g.set('#5f4939', .47, .29, .16);
    g.cyl(0, height + .034, 0, .124, .055, 10).cyl(0, height + .198, 0, .091, .285, 10, .49);
    g.cyl(0, height + .39, 0, .022, .216, 8);
    g.set('#ffdea0', .92, 0, 1.7).cyl(0, height + .627, 0, .228, .34, 12, .73);
  }
  g.pop();
}

// Small red tube sign just inside the second sill. Keep its open counters.
function openSign(g) {
  g.push(1.845, .35, .145, 0, 0, 0, .82);
  g.set('#272325', .76).box(.329, -.018, 0, .734, .052, .081);
  g.set('#e42415', .53, .06, 1.6);
  const stroke = (...pairs) => {
    const at = i => [pairs[i] + pairs[i + 1] * .18, pairs[i + 1], 0];
    for (let i = 2; i < pairs.length; i += 2) g.bar(at(i - 2), at(i), .011, 6, 1, true);
  };
  stroke(.062, 0, .018, .015, 0, .058, 0, .16, .02, .204, .062, .219,
    .107, .204, .128, .16, .128, .058, .109, .015, .062, 0);
  stroke(.18, 0, .18, .216, .255, .216, .292, .197, .304, .159, .289, .118, .255, .103, .18, .103);
  stroke(.475, .216, .36, .216, .36, .003, .475, .003);
  stroke(.36, .11, .457, .11);
  stroke(.528, 0, .528, .216, .656, 0, .656, .216);
  g.pop();
}

// Clear sight lines through the frames avoid transparent layers in the
// streamed city. Keep the cooler entrance distinct from the wood floor.
export function showroomInterior(g, base) {
  g.push(0, base, 0);
  const metal = '#a29f91';
  g.set('#50382b', .76, 0, .18, 5).box(-2.56, -.061, -2.14, 11.02, .122, 4.69);
  g.set('#85714f', .92, 0, .29, 5).box(-2.56, 1.44, -4.54, 11.02, 2.96, .15);
  g.box(-8.048, 1.44, -2.15, .14, 2.94, 4.68);
  g.set('#70342a', .9, 0, .22).box(2.82, 1.44, -2.15, .16, 2.94, 4.68);
  g.set('#84969a', .88, 0, .47).box(2.93, 1.44, -2.15, .074, 2.94, 4.68);
  g.set('#71695c', .91, 0, .31).box(-2.57, 2.835, -2.17, 11, .14, 4.74);
  for (const x of [-6.2, -.28]) {
    g.set('#e4c78c', .8, 0, 1.17).box(x, 2.745, -2.06, .152, .052, 3.76);
  }
  for (const [x, y, w, h, ink] of [
    [-7.18, 1.6, 1.02, 1.31, '#897961'], [-5.81, 1.75, 1.35, .95, '#657070'],
    [-4.41, 2.04, .89, .74, '#a08059'], [-3.37, 1.66, .85, 1.15, '#646062'],
    [-1.88, 1.81, 1.41, .8, '#736151'], [-.57, 1.7, .86, 1.08, '#6f7570']
  ]) {
    g.set('#382b24', .84, 0, .17).box(x, y, -4.416, w, h, .095);
    g.set('#c6b291', .97, 0, .31).box(x, y, -4.347, w - .06, h - .06, .049);
    g.set(ink, .99, 0, .34, 5).box(x, y, -4.299, w - .19, h - .19, .05);
  }

  // The brighter opening at the back of the second window.
  g.set('#b5a78f', .86, 0, .4).box(1.22, 1.162, -4.361, 2.12, 2.36, .27);
  g.set('#87989c', .63, 0, .68).box(1.22, 1.109, -4.227, 1.926, 2.23, .086);
  g.set('#464b48', .72, 0, .32).box(1.044, 1.244, -4.155, .957, 1.297, .091);
  g.set('#b5a78f', .8, 0, .31).box(1.24, .568, -4.066, 1.69, 1.093, .164);

  seat(g, -7.18, -.86, .47, 1, '#b1aba0');
  table(g, -6.16, -1.16, .52, .67, true);
  seat(g, -4.628, -.783, -.088, 3, '#a69c88', '#515564');
  g.set('#60524b', .92, 0, .3).box(-5.56, .502, -3.44, 2.42, 1.004, .923);
  for (const x of [-7.35, -3.894]) table(g, x, -3.13, .64, .786, true);

  seat(g, -2.005, -1.065, .33, 1, '#77645a');
  seat(g, -.014, -1.287, -.04, 3, '#76685e', '#bcb19b');
  seat(g, 1.967, -1.343, -.49, 1, '#a48b75');
  table(g, -.026, -.329, 1.53, .461);
  g.set('#573b2e', .92, 0, .3).box(-.046, .487, -3.58, 2.37, .974, .872);
  table(g, -1.731, -2.86, .602, .741, true);
  table(g, 1.621, -2.86, .602, .822, true);
  for (const x of [-5.59, 0]) {
    g.set(metal, .39, .43).box(x, 1.478, .229, .044, 2.398, .078);
    for (const side of [-1, 1]) g.box(x + side * 2.468, 1.48, .225, .097, 2.436, .137);
    for (const h of [.286, 2.646]) g.box(x, h, .227, 5.07, .075, .119);
  }
  openSign(g);

  entrance(g, metal);
  g.pop();
}

// Recessed entrance, centre doors with push bars, blue framed opening
// beyond, and a chest in the sidelight. Small details are illustrative.
function entrance(g, metal) {
  g.push(5.59, 0, 0);
  g.set('#5a666b', .61, .08, .28).box(0, -.061, -2.14, 5.52, .122, 4.689);
  g.set('#879a9e', .9, 0, .64).box(0, 1.44, -4.534, 5.52, 2.96, .154);
  g.box(2.517, 1.44, -2.14, .164, 2.94, 4.68).box(0, 2.835, -2.17, 5.52, .14, 4.74);
  g.set('#cee7f1', .7, 0, 1.32).box(0, 2.741, -2.07, .186, .059, 3.84);
  g.set('#6e838b', .63, .17, .53).box(-.237, 1.148, -4.325, 2.49, 2.295, .22);
  g.set('#2e566b', .55, .12, .49);
  for (let i = -2; i <= 2; i++) g.box(-.237 + i * .609, 1.15, -4.156, .078, 2.32, .12);
  for (const y of [.09, .86, 1.55, 2.27]) g.box(-.237, y, -4.141, 2.5, .08, .147);
  for (const [x, z] of [[-1.846, -2.69], [1.715, -1.28]]) {
    g.set('#43352d', .72, 0, .34).box(x, .486, z, 1.073, .82, .614);
    g.box(x, .054, z, .98, .108, .561);
    g.set('#947253', .64, 0, .28).box(x, .899, z, 1.17, .069, .681);
    for (const y of [.229, .487, .745]) {
      g.set('#78533a', .64, 0, .28).box(x, y, z + .321, .971, .222, .056);
      g.set('#382b24', .36, .38).box(x, y, z + .371, .18, .029, .056);
    }
  }
  g.set('#375449', .61, .16, .23).cyl(1.71, 1.093, -1.26, .117, .326, 10, .72);
  for (const [u, y, dz] of [[-.21, 1.5, 0], [-.09, 1.66, -.05], [.053, 1.524, .12], [.211, 1.624, -.1]]) {
    g.set('#40533d', .87, 0, .34).bar([1.71, 1.18, -1.26], [1.71 + u, y, -1.26 + dz], .016);
    g.set('#aa623b', .91, 0, .45).sph(1.71 + u, y, -1.26 + dz, .069, 6, 4, .94);
  }
  g.set(metal, .41, .46);
  for (let i = -2; i <= 2; i++) g.box(i * 1.226, 1.334, .188, .064, 2.668, .13);
  for (const h of [.054, .865, 2.594]) g.box(0, h, .198, 4.989, .089, .136);
  for (const side of [-1, 1]) {
    g.box(side * .611, .131, .215, 1.18, .224, .062);
    g.box(side * .124, 1, .298, .041, .563, .095);
  }
  g.pop();
}
