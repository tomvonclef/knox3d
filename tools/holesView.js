// Looks for holes in the ground from eye height, in the page of the viewer.
// tools/holes.mjs opens it there. Every point of a small picture is put back
// on the map by its depth. One that lies under the ground was seen through a
// hole. The picture has all that the ground's shader leaves out, which the
// shapes alone don't show.
import { DepthTexture, MathUtils, PerspectiveCamera, ShaderMaterial, UnsignedIntType, Vector3, WebGLRenderTarget } from 'three';
import { pointInDecimeterRing } from '../src/geom2d.js';
import { openAt } from '../src/shore.js';
import { tunnelFloor } from '../src/henleyTunnels.js';
import { theatrePool } from '../src/theatreFountain.js';
import { HALF } from '../src/world.js';

const WIDE = 192, HIGH = 96, EYE = 1.7, TURNS = 3;
// A hole counts within NEAR meters, where DEEP meters or more lie open under
// the ground in LEAST of the points looked at. Less than that is a seam that
// a distant slope shows by a pixel.
const NEAR = 40, DEEP = .6, LEAST = 4;

// What is drawn lowest at a place. The theatre's bowl stands clear of its pool,
// so whoever looks under the rim sees no hole. Nor does anyone who looks into
// the tunnels at Henley Street.
const lowest = (W, x, z) => theatrePool(x, z) ?? tunnelFloor(W, x, z) ?? openAt(W, x, z);

// The walking grid has 4 m cells, so some that are open reach into a building.
function indoors(W, x, z) {
  return W.city.parts.some(([rings]) => rings.reduce((c, r) => c !== pointInDecimeterRing(r, x, z), false));
}

// The eyes stand step meters apart, in the same places whatever the box. Returns how many places
// were looked from, and { at, from, points, deep } for each view of a hole.
export function look({ V, W, city }, [x0, z0, x1, z1], step) {
  const seen = new WebGLRenderTarget(WIDE, HIGH, { depthTexture: new DepthTexture(WIDE, HIGH, UnsignedIntType) }), read = new WebGLRenderTarget(WIDE, HIGH, { depthBuffer: false });
  const pack = new ShaderMaterial({
    uniforms: { depth: { value: seen.depthTexture } }, vertexShader: 'void main(){ gl_Position=vec4(position.xy,0.,1.); }',
    fragmentShader: 'uniform highp sampler2D depth; void main(){ uint u=floatBitsToUint(texelFetch(depth,ivec2(gl_FragCoord.xy),0).x); gl_FragColor=vec4((uvec4(u)>>uvec4(0,8,16,24))&255u)/255.; }'
  });
  const cam = new PerspectiveCamera(82, WIDE / HIGH, .12, 3000), bytes = new Uint8Array(WIDE * HIGH * 4), depth = new Float32Array(bytes.buffer), p = new Vector3(), found = [], quad = V.quad.material, shadows = V.r.shadowMap.enabled; let eyes = 0;
  // Leaves only stand in the way.
  const trees = city.trees.flatMap(t => [t.hi, t.lo, t.bare?.hi, t.bare?.lo].flat()).filter(m => m?.visible); for (const m of trees) m.visible = false;
  V.r.shadowMap.enabled = false;
  const first = w => (Math.ceil(w / step - .5) + .5) * step;
  for (let z = first(z0); z < z1; z += step) for (let x = first(x0); x < x1; x += step) {
    const cell = W.cell(x, z), foot = W.walkAt(x, z); if (cell < 0 || !W.cost0[cell] || foot < .3 || W.surfAt(x, z) > foot + 2.5 || indoors(W, x, z)) continue;
    // Nobody gets closer than that to a wall, where an eye could be behind its face.
    if ([[.1, 0], [-.1, 0], [0, .1], [0, -.1]].some(([u, v]) => W.groundAt(x + u, z + v) > foot + EYE)) continue;
    eyes++; const y = foot + EYE;
    for (let q = 0; q < TURNS; q++) {
      const a = (q / TURNS) * Math.PI * 2 + .3; cam.position.set(x, y, z); cam.lookAt(x + Math.sin(a), y - Math.tan(MathUtils.degToRad(25)), z + Math.cos(a)); cam.updateMatrixWorld();
      V.r.setRenderTarget(seen); V.r.clear(); V.r.render(V.scene, cam); V.pass(pack, read); V.r.readRenderTargetPixels(read, 0, 0, WIDE, HIGH, bytes);
      let points = 0, deep = 0; const at = [0, 0, 0];
      for (let j = 0; j < HIGH; j += 2) for (let i = 0; i < WIDE; i += 2) {
        p.set((i + .5) / WIDE * 2 - 1, (j + .5) / HIGH * 2 - 1, depth[j * WIDE + i] * 2 - 1).unproject(cam); const under = lowest(W, p.x, p.z) - p.y; if (under < DEEP) continue;
        // Where the sight line went into the ground.
        const d = [p.x - x, p.y - y, p.z - z], long = Math.hypot(...d), end = Math.min(long, NEAR); let s = 0; while (s < end && y + d[1] * s / long >= lowest(W, x + d[0] * s / long, z + d[2] * s / long) - .02) s += .25;
        // Past the edge of the map the ground is drawn in 8 m steps, which
        // cut across what outAt says. gaps() checks that seam.
        if (s >= end || Math.max(Math.abs(x + d[0] * s / long), Math.abs(z + d[2] * s / long)) > HALF) continue; points++; deep = Math.max(deep, under); [x, y, z].forEach((v, k) => { at[k] += v + d[k] * s / long; });
      }
      if (points >= LEAST) found.push({ at: at.map(v => +(v / points).toFixed(1)), from: [x, +y.toFixed(1), z], points, deep: +deep.toFixed(1) });
    }
  }
  for (const m of trees) m.visible = true;
  V.r.shadowMap.enabled = shadows; V.r.setRenderTarget(null); V.quad.material = quad; seen.depthTexture.dispose(); seen.dispose(); read.dispose(); pack.dispose();
  return { eyes, found };
}
