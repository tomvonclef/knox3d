// Artwork painted on a wall takes its light from the lamps round it. Exports bake that light, but never let the paint shine by itself.
import assert from 'node:assert/strict';
import test from 'node:test';
import * as T from 'three';
import { read } from '../src/read-node.js';
import { loadWorld } from '../src/world.js';

const pictures = []; // the rectangles filled in each canvas
function canvas() {
  const rects = [], context = new Proxy({ fillRect: (...rect) => rects.push(rect) }, { get: (o, k) => k in o ? o[k] : () => ({ addColorStop() {} }), set: (o, k, v) => { o[k] = v; return true; } });
  pictures.push(rects);
  return { getContext: () => context };
}
globalThis.document ??= { createElement: canvas };
const { centralWest, jointsIn, JACKSON_PAINTINGS } = await import('../src/centralWest.js');
const { cokeBuilding } = await import('../src/cokeBuilding.js');
const { muralWall } = await import('../src/muralWall.js');
const { paintSign, vinylSign, wallArt } = await import('../src/signs.js');

const W = await loadWorld(read), city = new T.Group();
for (const build of [centralWest, cokeBuilding, muralWall]) {
  build(W, (g, x, y, z, turn = 0) => { const m = new T.Mesh(g.done(), new T.MeshStandardMaterial()); m.position.set(x, y, z); m.rotation.y = turn; city.add(m); return m; });
}
const material = name => { const m = city.getObjectByName(name); assert.ok(m, `no mesh named ${name}`); return m.material; };
// The shaders that the viewer compiles
const shaders = m => { const s = { uniforms: {}, vertexShader: T.ShaderLib.standard.vertexShader, fragmentShader: T.ShaderLib.standard.fragmentShader }; m.onBeforeCompile(s); return s; };

test('wall art never has a night strength, however its light is given', () => {
  for (const light of [.8, 'totalEmissiveRadiance += diffuseColor.rgb;']) assert.equal(wallArt(4, 4, '#fff', () => {}, light).userData.night, 0);
  assert.equal(paintSign(4, 4, '#fff', () => {}, .8).userData.night, .8, 'a sign keeps its own');
});

test('only paint that takes a lamp’s light has it baked into exports', () => {
  assert.equal(wallArt(4, 4, '#fff', () => {}, 'totalEmissiveRadiance += diffuseColor.rgb;').userData.bakeNight, true);
  assert.equal(wallArt(4, 4, '#fff', () => {}, .8).userData.bakeNight, false);
  assert.equal(material('jackson_painted_panels').userData.bakeNight, true);
});

test('lettering stuck to glass tells exports how brightly it shines', () => assert.equal(vinylSign(4, 4, () => {}, .12).userData.night, .12));

test('paintings on walls are wall art, and what is lit from inside still shines', () => {
  for (const name of ['jackson_painted_panels', 'coca_cola_wall_sign', 'central_cyclist_mural']) {
    const { wallArt, night } = material(name).userData;
    assert.ok(wallArt, `${name} should use wallArt()`);
    assert.equal(night, 0, `${name} would shine in exports`);
  }
  assert.ok(material('pub_window_paint').userData.night > 0);
});

test('the paintings at Boyd’s take the same lamplight as the bricks round them', () => {
  const light = /float jacksonLight\(vec3 p\) \{[^}]+\}/, wall = shaders(material('central_and_jackson_pub')), { vertexShader, fragmentShader } = shaders(material('jackson_painted_panels'));
  assert.equal(fragmentShader.match(light)[0], wall.fragmentShader.match(light)[0]);
  assert.match(wall.fragmentShader, /\*jacksonLight\(vOb\)/);
  assert.match(fragmentShader, /\*jacksonLight\(vWall\)/);
  assert.match(vertexShader, /vWall=position/);
});

test('the bricks in the paintings at Boyd’s are those of the wall round them', () => {
  const from = -11.988, slope = -.99687; // about where the wall starts, and how it lies
  for (const painting of JACKSON_PAINTINGS) {
    const { x, y, w, h, start, end } = painting, across = (end - start) / w, up = 768 / h, joints = jointsIn(painting, 768, from, slope);
    const beds = joints.filter(([, , width]) => width === end - start), heads = joints.filter(([, , width]) => width !== end - start);
    assert.equal(beds.length, Math.ceil((y + h / 2) / .08) - Math.floor((y - h / 2) / .08));
    assert.ok(heads.length > beds.length);
    // As pattern 23 lays them: 24 by 8 cm, each course half a brick along from the last
    const whole = v => Math.abs(v - Math.round(v)) < 1e-6;
    for (const [, top, , height] of beds) assert.ok(whole((y + h / 2 - (top + height / 2) / up) / .08));
    for (const [left, top, width, height] of heads) {
      const course = Math.round((y + h / 2 - (top + height) / up) / .08), along = from + slope * (x - w / 2 + (left + width / 2 - start) / across);
      assert.ok(whole(along / .24 + course / 2));
    }
  }
});

// Stripes 5 cm apart across the dress passed for a second, smaller course of bricks
test('no other lines pass for bricks in the paintings at Boyd’s', () => {
  const beds = JACKSON_PAINTINGS.map(({ y, h, start, end }) => ({ start, width: end - start, course: middle => (y + h / 2 - middle * h / 768) / .08 }));
  const rects = pictures.find(picture => beds.every(bed => picture.some(([left, , width]) => left === bed.start && width === bed.width)));
  const lines = rects.filter(([, , width, height]) => width > 60 && height < 10);
  assert.ok(lines.length > 60);
  for (const [left, top, , height] of lines) {
    const course = beds.findLast(({ start }) => left >= start).course(top + height / 2);
    assert.ok(Math.abs(course - Math.round(course)) < 1e-6, `a line at ${left}, ${top} lies between two courses`);
  }
});
