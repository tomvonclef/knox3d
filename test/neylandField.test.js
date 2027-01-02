import { NodeIO } from '@gltf-transform/core';
import { Glb } from '../tools/glb.js';
import { fieldMarks, addFieldMarks } from '../tools/fieldMarks.js';
import { collectParts } from '../tools/city/convert.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import { Scene, ShaderLib, Vector3 } from 'three';
import { pilotPlaces } from '../src/neyland.js';
import { buildStadium, standsShader } from '../src/stadium.js';
import { BLANKABLE, fieldLabels, fieldPaint, PILOT } from '../src/neylandField.js';
import { BLOCKS } from '../tools/city/blocks.mjs';
import { exportArguments } from '../tools/city/build.mjs';
import { sources } from '../tools/surfaces.mjs';

test('Neyland markings use the meter coordinates of the existing field in the viewer and export', () => {
  const scene = new Scene();
  const stadium = { cx:-431.2, cz:843.3, a:.9633, y:14.23 };
  // The two video boards ask for canvases. No canvas supplies the field.
  const before = globalThis.document;
  const context = new Proxy({}, { get: (o,k) => o[k] ?? (() => ({ width:16, addColorStop(){} })) });
  try {
    globalThis.document = { createElement: () => ({ getContext: () => context }) };
    buildStadium({ city:{ stadium }, groundAt: () => stadium.y }, scene);
  } finally {
    if (before === undefined) delete globalThis.document;
    else globalThis.document = before;
  }
  const field = scene.getObjectByName('neyland_field');
  const { position, uv } = field.geometry.attributes;
  assert.equal(field.geometry.index.count / 3, 76);
  assert.equal(field.material.userData.bakeTop, true);
  for (let i=0; i<position.count; i++) {
    assert.ok(Math.abs(position.getX(i)-uv.getX(i))<.0001);
    assert.ok(Math.abs(position.getZ(i)+uv.getY(i))<.0001);
  }
  const { vertexShader, fragmentShader } = ShaderLib.standard;
  const shader = { vertexShader, fragmentShader, uniforms:{} };
  field.material.onBeforeCompile(shader);
  assert.ok(shader.vertexShader.includes('vQ=vec2(uv.x,-uv.y)'));
  assert.ok(shader.fragmentShader.includes(fieldLabels));
  assert.ok(shader.fragmentShader.includes(fieldPaint));
  assert.ok(shader.fragmentShader.indexOf(fieldLabels)<shader.fragmentShader.indexOf(fieldPaint));
});

const place = { cx:-431.2, cz:843.3, a:.9633, y:14.23 };

// The stadium, every word painted on its boards and the shader of each of its patched materials
function build(options) {
  const scene = new Scene(), words = [], before = globalThis.document;
  const context = new Proxy({}, { get: (o,k) => o[k] ?? (k === 'fillText' ? text => words.push(text) : () => ({ width:16, addColorStop(){} })) });
  try {
    globalThis.document = { createElement: () => ({ getContext: () => context }) };
    buildStadium({ city:{ stadium:place }, groundAt: () => place.y }, scene, options);
  } finally {
    if (before === undefined) delete globalThis.document;
    else globalThis.document = before;
  }
  const shaderOf = name => {
    const { vertexShader, fragmentShader } = ShaderLib.standard, shader = { vertexShader, fragmentShader, uniforms:{} };
    scene.getObjectByName(name).material.onBeforeCompile(shader);
    return shader.fragmentShader;
  };
  scene.updateMatrixWorld(true);
  return { scene, words, field: shaderOf('neyland_field'), seats: shaderOf('neyland_seating') };
}

test('the stadium keeps the real Pilot marks unless a caller asks for blanks, and then loses nothing else', () => {
  const real = build(), blank = build({ blank: [PILOT] });
  assert.deepEqual(real.words.filter(word => /pilot/i.test(word)), ['Pilot']);
  for (const text of [real.field, real.seats, standsShader()]) assert.equal(text.match(/fieldPilot\(/g).length, 2); // the word, and its one use
  // An empty string is painted where the name was
  assert.deepEqual(blank.words, real.words.map(word => (word === 'Pilot' ? '' : word)));
  for (const kind of ['field', 'seats']) {
    assert.doesNotMatch(blank[kind], /pilot/i);
    const kept = new Set(blank[kind].split('\n')), lost = real[kind].split('\n').filter(line => !kept.has(line));
    assert.ok(lost.length > 5 && lost.length < 18, `${lost.length} lines went`);
    assert.doesNotMatch(lost.join(), /SEC|yard|crossbar|stem|side/);
  }
});

test('pilotPlaces says where the marks are', () => {
  const { scene } = build(), { field, board } = pilotPlaces(place);
  const paint = scene.getObjectByName('neyland_field'), river = scene.getObjectByName('home_of_the_vols');
  const [, u, v] = fieldPaint.match(/fieldPilot\(m-vec2\(([\d.]+),([\d.]+)\)/).map(Number);
  field.forEach((spot, i) => {
    const side = i ? -1 : 1, local = paint.worldToLocal(new Vector3(spot.x, spot.y, spot.z));
    // The letters run from 3.64 m left of the shader's point to 3.68 m right of it
    assert.ok(local.distanceTo(new Vector3(side * (u + .02), .02, side * v)) < 1e-6);
    // Upright as read from the nearer sideline
    const foot = paint.worldToLocal(new Vector3(spot.x + spot.nx, spot.y, spot.z + spot.nz)).sub(local);
    assert.ok(foot.distanceTo(new Vector3(0, 0, side)) < 1e-6);
  });
  const { width, height } = river.geometry.parameters, local = river.worldToLocal(new Vector3(board.x, board.y, board.z));
  assert.ok(Math.abs(local.x / width * 1440 - 102) < 1e-6 && Math.abs(local.y / height * 480 + 125) < 1e-6 && Math.abs(local.z) < 1e-6);
  assert.ok(new Vector3(0, 0, 1).transformDirection(river.matrixWorld).distanceTo(new Vector3(board.nx, 0, board.nz)) < 1e-6);
});

test('the converted city leaves the Pilot marks to the game, in its pictures and up close', () => {
  const marked = BLOCKS.filter(({ blank }) => blank);
  assert.deepEqual(marked.map(({ id, blank }) => [id, blank]), [['a6', [PILOT]]]);
  assert.ok(marked.every(({ blank }) => blank.every(mark => BLANKABLE.includes(mark))));
  assert.deepEqual(exportArguments(marked[0]).slice(-2), ['--blank', PILOT]);
  const { stadium } = sources();
  assert.doesNotMatch(stadium.glsl, /pilot/i);
  assert.match(stadium.glsl, /fieldSEC\(v\)/);
});

test('the field palette carries every stripe, hash and the outlined midfield mark', async () => {
  const [{points:white},{points:orange}] = fieldMarks();
  const covers = (points,x,z) => {
    for (let i=0; i<points.length; i+=6) {
      const [a,b,c,d,e,f] = points.slice(i,i+6);
      const side = (u,v,h,k) => (x-u)*(k-v) - (z-v)*(h-u);
      assert.ok((c-a)*(f-b) < (d-b)*(e-a), 'upward face with area');
      if (side(a,b,c,d)>=0 && side(c,d,e,f)>=0 && side(e,f,a,b)>=0) return true;
    }
    return false;
  };
  for (let yard=-50; yard<=50; yard++) {
    const x = yard*.9144;
    for (const z of [-23.9,-6.1,6.1,23.9]) {
      assert.ok(covers(white,x+.059,z));
      assert.ok(!covers(white,x+.061,z));
    }
    assert.equal(covers(white,x,5), yard%5===0);
  }
  assert.ok(covers(orange,0,0) && !covers(white,0,0));
  assert.ok(covers(white,1,0) && !covers(orange,1,0));
  assert.ok(!covers(white,22.86,11.43) && !covers(white,-22.86,11.43));

  const glb = new Glb(), root = glb.node({name:'a6',translation:[-448,0,832]});
  const count = addFieldMarks(glb,root,{cx:-431.2,cz:843.3,a:.9633,y:14.23},-448,832);
  const doc = await new NodeIO().readBinary(new Uint8Array(await glb.done().arrayBuffer()));
  const parts = await collectParts(doc);
  assert.equal(parts.length,1);
  const [part] = parts;
  assert.ok(part.exact && !part.image);
  assert.equal(part.indices.length,3*count);
  assert.ok(count < 750);
  assert.equal(part.night.colors.length,2);
  assert.ok(part.night.colors.every(c=>c>0));
  assert.ok(Math.abs(part.position[1]-14.27)<1e-5);
});
