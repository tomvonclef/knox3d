import test from 'node:test';
import assert from 'node:assert/strict';
import { Scene, ShaderLib } from 'three';
import { buildStadium } from '../src/stadium.js';
import { fieldLabels, fieldPaint } from '../src/neylandField.js';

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
