// Artwork painted on a wall takes its light from the lamps round it. Exports bake that light, but never let the paint shine by itself.
import assert from 'node:assert/strict';
import test from 'node:test';
import * as T from 'three';
import { read } from '../src/read-node.js';
import { loadWorld } from '../src/world.js';

const context = new Proxy({}, { get: (o, k) => k in o ? o[k] : () => ({ addColorStop() {} }), set: (o, k, v) => { o[k] = v; return true; } });
globalThis.document ??= { createElement: () => ({ getContext: () => context }) };
const { centralWest } = await import('../src/centralWest.js');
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
