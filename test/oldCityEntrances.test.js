import assert from 'node:assert/strict';
import test from 'node:test';
import * as T from 'three';
import { courtPoint, jacksonCourt, jacksonCourtWalk } from '../src/jacksonCourt.js';
import { centralWest, pubWalk } from '../src/centralWest.js';
import { packTriangles } from '../src/meshBuffers.js';
import { read } from '../src/read-node.js';
import { loadWorld } from '../src/world.js';
import { DECKS, FENCES } from '../src/walk.js';

const [paths, rails] = jacksonCourtWalk();
const distance = ([x, z], [a, b, c, d]) => {
  const dx = c - a, dz = d - b;
  const t = Math.max(0, Math.min(1, ((x - a) * dx + (z - b) * dz) / (dx * dx + dz * dz)));
  return Math.hypot(a + t * dx - x, b + t * dz - z);
};

test('the Jackson roof and curved masonry retain their profile at viewer precision', async () => {
  let geometry;
  jacksonCourt(g => { geometry = g.done(); return {}; });
  const count = geometry.attributes.position.count;
  packTriangles(geometry);
  assert.equal(geometry.index.count, count);
  const mesh = new T.Mesh(geometry, new T.MeshBasicMaterial({ side: T.DoubleSide }));
  const down = (z, y) => new T.Raycaster(new T.Vector3(0, y, z), new T.Vector3(0, -1, 0))
    .intersectObject(mesh)[0].point.y;
  for (const r of [1.4, 2.8, 4.8]) assert.ok(Math.abs(down(r, 33) - (29.16 - .503 * r)) < .06);
  for (const [r, y] of [[4.7, 23.55], [4.4, 23.693], [4.1, 23.837], [3.7, 23.98]]) {
    assert.ok(Math.abs(down(r, 25) - y) < .002);
  }
  const W = await loadWorld(read);
  let previous = 0;
  for (const z of [10.6, 9.5, 8.1]) {
    const y = down(z, 23.54);
    assert.ok(y > W.groundAt(...courtPoint(0, z)) && y > previous && y < 23.55);
    previous = y;
  }
});

test('Jackson rear rails, folded canopy, Central doors and recessed stair follow the photographed profiles', () => {
  let mesh;
  jacksonCourt(g => (mesh = new T.Mesh(g.done(),new T.MeshBasicMaterial({side:T.DoubleSide}))));
  const hit = (origin,dir) => new T.Raycaster(new T.Vector3(...origin),new T.Vector3(...dir))
    .intersectObject(mesh,false)[0]?.point;
  // IMG_8405. Check the unobstructed stretch of each sightline, ending
  // just before the socket so the bulb itself can occupy the last 9 cm.
  const eye = new T.Vector3(-1.737208,24.965073,11.15);
  for (const x of [-5.369,2.118]) {
    const bulb = new T.Vector3(x,x<0 ? 28.232 : 28.159,5.62);
    const direction = bulb.sub(eye);
    const ray = new T.Raycaster(eye,direction.clone().normalize(),0,direction.length()-.09);
    assert.equal(ray.intersectObject(mesh,false).length,0);
  }
  const down = (x,z) => hit([x,24.03,z],[0,-1,0]).y;
  const gap = (x,z) => Math.min(...rails.map(r => distance(courtPoint(x,z),r)));
  for (const [x,z] of [[-5.33,9.45],[-5.21,8.59],[-5.06,7.12]]) {
    assert.ok(gap(x,z)<.002);
    assert.ok(hit([x,24.93,z],[0,-1,0]).y>24.69);
  }
  // Open passage behind the rail, closed glass at both Central leaves.
  for(const z of [8,8.7,9.4,10.1]) assert.ok(gap(-6.04,z)>.5);
  for(const z of [-2.805,-3.725]){
    assert.ok(gap(3.27,z)<.01);
    const glass=hit([4,25.28,z],[-1,0,0]);
    assert.ok(Math.abs(glass.x-3.27)<.01);
    assert.ok(hit([4,24.06,z],[-1,0,0]).x>glass.x+.1);
  }
  const level=(z,d)=>down(6.85-.49*z+d,z+.49*d);
  for(const z of [-3.55,-.8]) assert.ok(Math.abs(level(z,.79)-23.98)<.003);
  for(const d of [.08,.31,.56,.81]) {
    assert.ok(Math.abs(level(-2.14,d)-(23.98-.123*Math.floor((d+.07)/.25)))<.005);
    assert.ok(gap(6.85+.49*2.14+d,-2.14+.49*d)>.4);
  }
  const pos=mesh.geometry.attributes.position,points=new Set();
  for(let i=0;i<pos.count;i++) if(Math.abs(pos.getY(i)-27.305)<.0001 &&
      Math.abs(Math.hypot(pos.getX(i),pos.getZ(i))-3.679)<.002)
    points.add(Math.round(Math.atan2(pos.getX(i),pos.getZ(i))*1000));
  assert.equal(points.size,48);
});

function stubCanvas(t) {
  const context = new Proxy({}, { get: () => () => {} });
  const original = globalThis.document;
  t.after(() => {
    if (original === undefined) delete globalThis.document;
    else globalThis.document = original;
  });
  globalThis.document = { createElement: () => ({ getContext: () => context }) };
}

test('the pub keeps its sign and painted wall batches separate from solid fittings', async t => {
  const W = await loadWorld(read);
  stubCanvas(t);
  let pub;
  centralWest(W, g => (pub = new T.Mesh(g.done())));
  assert.deepEqual(pub.children.map(m => m.name).sort(), ['jackson_painted_panels', 'music_pub', 'pub_window_paint']);
  // The painted rectangle is part of the street face. A ray across
  // the edge must find one surface at the same depth on either side.
  const lettering = pub.getObjectByName('music_pub');
  const { position, normal } = lettering.geometry.attributes;
  for (const [index, width] of [[0, 5.503], [4, 6.04]]) {
    const n = new T.Vector3().fromBufferAttribute(normal, index);
    const left = new T.Vector3().fromBufferAttribute(position, index);
    // Both painted borders follow level brick courses in world space.
    assert.equal(left.y, position.getY(index + 1));
    assert.equal(position.getY(index + 2), position.getY(index + 3));
    const across = new T.Vector3().fromBufferAttribute(position, index + 1).sub(left).normalize();
    for (const u of [-.08, .08, 2.1, width - .08, width + .08]) {
      const eye = left.clone().addScaledVector(across, u).addScaledVector(n, .3);
      eye.y -= .17;
      const hits = new T.Raycaster(eye, n.clone().negate(), 0, .4).intersectObjects([pub, lettering], false);
      assert.equal(hits.length, 1);
      assert.equal(hits[0].object === lettering, u > 0 && u < width);
      assert.ok(Math.abs(hits[0].distance - .3) < .00001);
    }
  }
  // The twelve vertical bars of each round planter end on the sloped
  // walk. Find the actual foot vertices so moving the pot breaks this test.
  const pos=pub.geometry.attributes.position;
  for(const [u,v] of [[-9.978,9.245],[-11.222,7.056],[-14.493,7.255]]) {
    const feet=new Set();
    const c=Math.cos(.67),s=Math.sin(.67);
    for(let i=0;i<pos.count;i++){
      const a=pos.getX(i),b=pos.getZ(i),r=Math.hypot(a-u,b-v);
      if(r<.254 || r>.36 || pos.getY(i)>23) continue;
      const y=W.walkAt(207.4+c*a+s*b,-855.6-s*a+c*b);
      if(Math.abs(pos.getY(i)-y)<.005) feet.add(Math.round(a*1000)+','+Math.round(b*1000));
    }
    assert.ok(feet.size>=48,[u,v,feet.size].join());
  }
  const count = pub.geometry.attributes.position.count;
  packTriangles(pub.geometry);
  assert.equal(pub.geometry.index.count, count);
  // The timber fascia can hide daylight between the pitched sheets
  // from the street. Sample the ridge from above, clear of the end trim.
  for (const offset of [-1.7, -.43, .88]) {
    const x = -20.3 + offset * Math.sin(-4.31), z = 12.28 + offset * Math.cos(-4.31);
    const ray = new T.Raycaster(new T.Vector3(x, 31, z), new T.Vector3(0, -1, 0));
    assert.ok(ray.intersectObject(pub, false)[0].point.y > 29.16);
  }
});

test('both stairs admit a walker while guardrails and closed doors block crossings', () => {
  const gap = (x, z) => Math.min(...rails.map(row => distance(courtPoint(x, z), row)));
  for (const [x, z] of [[-5.95, 10.8], [-5.95, 9], [8.4, -1.89], [5, -2.14], [0, 4]]) assert.ok(gap(x, z) > .4);
  for (const [x, z] of [[0, 11.03], [0, 3.27], [6.85 + .49 * 1.18 + .5, -.935]]) assert.ok(gap(x, z) < .01);
  assert.ok(paths.some(([, y, , , h]) => y === 23.55 && h === 23.98));
});

test('the published walking data includes the court and both pub steps', async () => {
  const pub = pubWalk(await loadWorld(read));
  const includes = (all, row) => all.some(a => row.every((v, i) => Math.abs(a[i] - v) < .0051));
  for (const row of [...paths, ...pub]) assert.ok(includes(DECKS, row));
  for (const row of rails) assert.ok(includes(FENCES, row));
});

test('the two fascia inscriptions use complete pen paths without any installed font', async () => {
  const { fascia } = await import('../src/pubLettering.js');
  for (const label of ['A TRADITIONAL MUSIC PUB', 'BOYD’S JIG & REEL']) {
    let strokes = 0, curves = 0;
    const finite = (...args) => assert.ok(args.every(Number.isFinite));
    const pen = {
      beginPath() {}, save() {}, restore() {}, fill() {}, translate: finite, scale: finite,
      moveTo: finite, lineTo: finite, stroke() { strokes++; },
      bezierCurveTo(...args) { assert.equal(args.length, 6); finite(...args); curves++; }
    };
    fascia(pen, label, 512, 50, 889, 43);
    assert.ok(strokes >= 2 * label.replaceAll(' ', '').length);
    assert.ok(curves > label.length);
  }
});

test('crossing plate keeps the bent arm, separate head and open stride', async () => {
  const { crossingPlate } = await import('../src/centralWest.js');
  const { Geo } = await import('../src/common.js');
  const plate = new Geo();
  crossingPlate(plate);
  const mesh = new T.Mesh(plate.done(), new T.MeshBasicMaterial({ side: T.DoubleSide }));
  const ink = (x, y) => {
    const ray = new T.Raycaster(new T.Vector3(x, y, 1), new T.Vector3(0, 0, -1));
    const [hit] = ray.intersectObject(mesh);
    return hit.point.z > .018;
  };
  assert.ok(ink(-.094, .307));
  assert.ok(!ink(-.094, .248));
  assert.ok(ink(.129, .042) && !ink(.085, .043));
  assert.ok(ink(-.217, .025));
  assert.ok(ink(-.132, -.27) && !ink(0, -.27) && ink(.122, -.27));
});

test('the Jackson lot tree clears the sidewalk and reaches the crown in both December views', async () => {
  const { jacksonTree, jacksonTrunk } = await import('../src/jacksonTree.js');
  const { Geo } = await import('../src/common.js');
  const W = await loadWorld(read);
  const ground = W.walkAt(...jacksonTrunk);
  const tree = new Geo();
  jacksonTree(tree, W);
  const g = tree.done();
  g.computeBoundingBox();
  assert.ok(g.boundingBox.min.y <= ground && g.boundingBox.min.y > ground - .25);
  const p = g.attributes.position;
  const top = new T.Vector3();
  for (let i = 0; i < p.count; i++) {
    top.fromBufferAttribute(p, i);
    if (top.y > ground + .6 && top.y < ground + 2.3)
      assert.ok(Math.hypot(top.x - jacksonTrunk[0], top.z - jacksonTrunk[1]) < .3);
  }
  // Check the projected crown rather than a fixed twig. A single
  // height in the map frame projects differently as depth changes.
  for (const [eye, aim, fov, roll, target] of [
    [[207.8188,24.5095,-874.0463], [201.2625,29.4615,-839.0072], 31.6672, -1.574, 35],
    [[204.7985,24.959,-885.3813], [191.2101,29.5428,-865.7886], 57.4887, .025, 380]
  ]) {
    const camera = new T.PerspectiveCamera(fov, 4/3, .8, 6500);
    camera.position.set(...eye);
    camera.lookAt(...aim);
    camera.rotateZ(T.MathUtils.degToRad(roll));
    camera.updateMatrixWorld();
    let y = Infinity;
    for (let i = 0; i < p.count; i++) {
      top.fromBufferAttribute(p, i).project(camera);
      if (Math.abs(top.x) < 1) y = Math.min(y, (1 - top.y) * 450);
    }
    assert.ok(Math.abs(y - target) < 20);
  }
});

test('the northeast lamp stands on the sidewalk beside the ramp and clears the view down Central', async t => {
  const { jacksonCrossing } = await import('../src/jacksonCrossing.js');
  const W = await loadWorld(read);
  stubCanvas(t);
  let mesh;
  jacksonCrossing(W, g => (mesh = new T.Mesh(g.done(), new T.MeshBasicMaterial({ side: T.DoubleSide }))));
  const c = Math.cos(.67), s = Math.sin(.67);
  const world = (u, v) => [207.4 + u*c + v*s, -855.6 - u*s + v*c];
  const foot = new T.Vector3(9.57, W.walkAt(...world(9.57, -5.21)) + .06, -5.21);
  for (let i = 0; i < 8; i++) {
    const dir = new T.Vector3(Math.cos(i*Math.PI/4), 0, Math.sin(i*Math.PI/4));
    const p = foot.clone().addScaledVector(dir, .201);
    const [x,z] = world(p.x,p.z);
    assert.ok(W.walkAt(x,z) > W.groundAt(x,z) + .035);
    const rim = new T.Raycaster(foot, dir, 0, .21).intersectObject(mesh)[0];
    assert.ok(rim?.distance > .19);
  }
  // IMG_8377, D1. The near lamp shade is visible, but the shaft
  // must stay out of the first ten metres of the rays to the far walk.
  const x = 207.837545 - 207.4, z = -874.093012 + 855.6;
  const eye = new T.Vector3(c*x - s*z, 24.552853, s*x + c*z);
  for (const [u,v] of [[-9.29,19.96],[-12.83,29.32],[-17.89,41.8]]) {
    const target = new T.Vector3(u, W.walkAt(...world(u,v)), v);
    const ray = new T.Raycaster(eye, target.sub(eye).normalize(), 0, 10);
    assert.equal(ray.intersectObject(mesh).length, 0);
  }
});

test('Jackson has two treads below the brick landing and a continuous walk down to the leaf line', () => {
  let mesh;
  jacksonCourt(g => (mesh = new T.Mesh(g.done(), new T.MeshBasicMaterial({ side: T.DoubleSide }))));
  const down = (x,z) => new T.Raycaster(new T.Vector3(x,23.63,z),new T.Vector3(0,-1,0))
    .intersectObject(mesh)[0]?.point.y;
  const deckAt = (x,z,y) => {
    const [X,Z] = courtPoint(x,z);
    return paths.some(([u,h,v,a,k,b,w]) => {
      const dx = a-u, dz = b-v;
      const t = ((X-u)*dx + (Z-v)*dz)/(dx*dx + dz*dz);
      return t>=0 && t<=1 && Math.hypot(X-u-dx*t,Z-v-dz*t)<=w/2 && Math.abs(h+(k-h)*t-y)<.025;
    });
  };
  // Sample both sides of each visible nose. A uniform run would miss
  // the left ends and a fourth row would put an extra level in between.
  for (const [x,upper,middle,bottom] of [[-5.12,10.69,11.084,11.467],[-2.32,10.582,10.933,11.299]]) {
    for (const [start,end,y] of [[upper-.17,upper,23.56],[upper,middle,23.4],[middle,bottom,23.25]]) {
      for (let z=start+.04;z<end-.015;z+=.05) {
        assert.ok(Math.abs(down(x,z)-y)<.022, 'brick at '+[x,z]);
        assert.ok(deckAt(x,z,y), 'walk at '+[x,z]);
      }
    }
    assert.ok((down(x,bottom+.06) ?? 0)<23.14);
  }
});

test('the shop panels share one atlas and the guitar head keeps its scale beyond the rim', async t => {
  const W = await loadWorld(read);
  stubCanvas(t);
  let pub, court;
  centralWest(W,g => (pub=new T.Mesh(g.done())));
  jacksonCourt(g => (court=new T.Mesh(g.done())));
  const boards = court.getObjectByName('central_shop_panels');
  assert.equal(boards.geometry.attributes.position.count,16);
  assert.equal(boards.material.map.image.width,1024);
  const sign = pub.getObjectByName('music_pub');
  const {position,uv} = sign.geometry.attributes;
  const center = new T.Vector3().fromBufferAttribute(position,8);
  const radii = [];
  for (let i=9;i<position.count-4;i++) {
    const r = new T.Vector3().fromBufferAttribute(position,i).distanceTo(center);
    const texels = Math.hypot(uv.getX(i)*1024-316,(1-uv.getY(i))*1024-700);
    assert.ok(Math.abs(r-texels*1.153/600)<.00001);
    radii.push(r);
  }
  assert.ok(Math.max(...radii)>.67);
});

test('the hanging heart turns away from the wall and its lettering sits on the blade', t => {
  stubCanvas(t);
  let court;
  jacksonCourt(g => (court=new T.Mesh(g.done())));
  const panels=court.getObjectByName('central_shop_panels');
  const {position,normal}=panels.geometry.attributes;
  const n=new T.Vector3().fromBufferAttribute(normal,12);
  // The shop's windows face straight out of the wall, unlike the placards.
  const wall=new T.Vector3(0,0,1);
  assert.ok(Math.abs(n.dot(wall))<.2);
  assert.equal(panels.material.alphaTest,0, 'small letters retain filtered coverage');
  court.updateMatrixWorld();
  for (const i of [12,13,14,15]) {
    const p=new T.Vector3().fromBufferAttribute(position,i);
    const ray=new T.Raycaster(p.applyMatrix4(panels.matrixWorld),
      n.clone().transformDirection(panels.matrixWorld).negate(),0,.01);
    const hit=ray.intersectObject(court,false)[0];
    assert.ok(hit && Math.abs(hit.distance-.002)<.00001);
  }
});

test('all four window paintings have glossy glass behind them', t => {
  stubCanvas(t);
  let court;
  jacksonCourt(g => (court=new T.Mesh(g.done())));
  court.updateMatrixWorld();
  const panes=court.getObjectsByProperty('name','central_holiday_window');
  assert.equal(panes.length,4);
  for (const pane of panes) {
    assert.ok(pane.material.alphaTest>0);
    const origin=new T.Vector3(.13,.25,0).applyMatrix4(pane.matrixWorld);
    const ray=new T.Raycaster(origin,new T.Vector3(0,0,-1).transformDirection(pane.matrixWorld),0,.06);
    const hit=ray.intersectObject(court,false)[0];
    const material=court.geometry.attributes.aM;
    assert.ok(Math.abs(hit.distance-.035)<.001);
    assert.ok(material.getX(hit.face.a)<.1);
    assert.ok(material.getY(hit.face.a)>.2);
  }
});
