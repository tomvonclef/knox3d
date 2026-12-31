// Bricks, pavers, siding, ribbed metal and shingles up close, for games that draw the converted city with Babylon Lite. The pictures of its walls hold barely a pixel for
// each row, so all they show of it is its average color. This draws the rows from the map beside each picture (brick.js), as PATTERN in
// common.js and wallAt() in facade.js do here, and hands over to the picture with distance. Each formula starts from the picture's color
// and undoes the average, so stains and shade stay, and nothing jumps where the two meet. Change a pattern there and here together.
//
// brickPlugin(map, kinds) returns a MaterialPlugin, a plain object, so nothing here needs the engine. Put it in a PBR material's plugins and
// call enableMaterialPlugins(scene). The shader is WGSL and reads world positions in map coordinates.

import { MOST_KINDS } from './brick.js';

const SLOTS = MOST_KINDS + 1; // a map's four bits
const FIELDS = [0, 1, 2, 3].map(i => `brickKinds${i}`);
const TURN = 2 * Math.PI;

// kinds: [pattern, turn] of each slot, from 1. Packed as the pattern, a whole number, plus the part of a full turn
export function packKinds(kinds) {
  const packed = new Float32Array(SLOTS);
  kinds.forEach(([pattern, turn], i) => { packed[i] = pattern + (((turn / TURN) % 1 + 1) % 1) * .999; });
  return packed;
}

export const BRICK_WGSL = /* wgsl */`
fn brickHash(cell: vec2f, salt: u32) -> f32 {
  var v = bitcast<vec2u>(vec2i(floor(cell))) + vec2u(salt, salt * 7u);
  v = v * 1664525u + 1013904223u;
  v.x += v.y * 1664525u; v.y += v.x * 1664525u;
  v ^= v >> vec2u(16u);
  v.x += v.y * 1664525u; v.y += v.x * 1664525u;
  return f32((v.x ^ (v.x >> 16u)) & 0xffffffu) / 16777216.;
}
fn brickNoise(p: vec2f) -> f32 {
  let i = floor(p);
  let f = fract(p);
  let k = f * f * (3. - 2. * f);
  return mix(mix(brickHash(i, 3u), brickHash(i + vec2f(1., 0.), 3u), k.x), mix(brickHash(i + vec2f(0., 1.), 3u), brickHash(i + 1., 3u), k.x), k.y);
}
fn brickPatches(p: vec2f) -> f32 { return brickNoise(p) * .55 + brickNoise(p * 2.03 + 7.) * .28 + brickNoise(p * 4.1 + 3.) * .17; }

// b: the color of the picture. q: meters along and up the wall, or square to the rows on the level. wide: q's change from one pixel to the next
fn brickRows(pattern: i32, b: vec3f, q: vec2f, wide: vec2f, ground: vec2f, normal: vec3f) -> vec3f {
  let fw = max(wide.x, wide.y);
  switch pattern {
    case 64: { // the walls of facade.js
      let near = 1. - smoothstep(.012, .05, fw);
      var k = q / vec2f(.215, .074);
      k.x += .5 * abs(floor(k.y) % 2.);
      let f = abs(fract(k) - .5);
      let tint = brickHash(k, 1u);
      let joint = max(smoothstep(.34, .45, f.y), smoothstep(.45, .49, f.x));
      let mortar = vec3f(.42, .38, .33);
      let clay = max(b - .078 * mortar, vec3f(0.)) / .9325 * mix(1., .7 + .55 * tint + .25 * step(.93, tint), near);
      return mix(clay, mix(mortar, clay * 1.25, .35), mix(.2, joint, near) * .6);
    }
    case 16, 23: { // plain and painted
      var k = q / vec2f(.24, .08);
      k.x += .5 * floor(k.y);
      let f = abs(fract(k) - .5);
      let near = clamp(1.3 - fw * 32., 0., 1.);
      let tint = brickHash(k, 1u);
      if (pattern == 23) {
        return b * (1. - .22 * near * max(smoothstep(.36, .47, f.y), smoothstep(.42, .49, f.x))) * mix(1., .965 + .07 * tint, near);
      }
      let joint = max(smoothstep(.4, .46, f.y), smoothstep(.45, .485, f.x));
      let mortar = vec3f(.42, .38, .33);
      let clay = max(b - .14 * mortar, vec3f(0.)) / (.86 * .97);
      return mix(clay * mix(.97, .72 + .5 * tint, near), mortar, mix(.14, joint * .6, near));
    }
    case 65: { // lapped boards: a shadow under the edge of each
      let lap = 1. - smoothstep(.045, .1, wide.y);
      return b / .96 * mix(.96, 1. - .3 * smoothstep(.72, 1., fract(q.y / .115)), lap) * mix(1., .955 + .09 * brickHash(vec2f(floor(q.y / .115), 0.), 1u), lap);
    }
    case 17: { // ribbed metal
      if (abs(normal.y) > .7) { return b; }
      return b * mix(1., .45 + .75 * smoothstep(.1, .75, fract(q.y / .11)), clamp(1.4 - wide.y * 12., 0., 1.));
    }
    case 21: { // asphalt shingles: tabs of mixed shades with a shadow under each butt, in courses down the slope
      let fall = normalize(normal.xz + vec2f(1e-4, 0.));
      let s = select(vec2f(q.x, -q.y), vec2f(dot(ground, vec2f(-fall.y, fall.x)), dot(ground, fall) / max(abs(normal.y), .2)), abs(normal.y) > .15);
      let row = floor(s.y / .143);
      let x = s.x / .31 + row * .5 + brickHash(vec2f(row, 7.), 5u) * .35;
      let near = clamp(1.25 - fw * 9., 0., 1.);
      let tint = .74 + .34 * brickHash(vec2f(floor(x), row), 1u) + .2 * brickHash(vec2f(floor(x * .41 + row * 1.7), row + 3.), 2u);
      let butt = 1. - smoothstep(0., .2 + fw * 3., fract(s.y / .143));
      let slot = smoothstep(.46 - fw, .495, abs(fract(x) - .5));
      return b * mix(1., tint * (1. - .42 * butt) * (1. - .22 * slot) * 1.06, near);
    }
    case 24: { // basket weave: each square is a pair of pavers
      let cell = q / .2032;
      let i = floor(cell);
      let uv = select(fract(cell.yx), fract(cell), abs((i.x + i.y) % 2.) < 1.);
      let f = abs(fract(uv * vec2f(2., 1.)) - .5) * vec2f(.1016, .2032);
      let joint = 1. - smoothstep(.001, .004 + fw * .5, min(.0508 - f.x, .1016 - f.y));
      let tint = brickHash(i * vec2f(2., 1.) + vec2f(floor(uv.x * 2.), 0.), 1u);
      return b * mix(1., (.86 + .33 * tint) * (1. - .55 * joint), 1. - smoothstep(.029, .139, fw));
    }
    case 26, 27, 28: { // Flemish bond, Ayres Hall's and South College's
      let flemish = pattern == 26;
      let aged = pattern == 28;
      let pixel = max(wide, vec2f(.001));
      let rise = select(select(.075, .082, aged), .078, flemish);
      let long = select(.216, .211, aged);
      let row = floor(q.y / rise);
      let pitch = long * select(select(1., .5, abs(row % 6.) < .5), 1.5, flemish);
      let unit = q.x / pitch + .5 * abs(row % 2.);
      let dx = fract(unit) * pitch;
      let header = select(0., step(long, dx), flemish);
      let size = vec2f(mix(min(pitch, long), .5 * long, header), rise);
      let cell = vec2f(2. * floor(unit) + header, row);
      let at = vec2f(dx - header * long, fract(q.y / rise) * rise);
      let edge = min(at, size - at);
      let cloud = brickNoise(q * .87) - .5;
      let grain = (brickNoise(q * 73.) - .5) * (1. - smoothstep(.006, .032, max(pixel.x, pixel.y)));
      let usual = select(.0115, .009, aged);
      let joint = usual * (1. + .31 * cloud + .45 * grain);
      let far = usual / vec2f(long * select(.86, .75, flemish), rise);
      var cover = clamp((.5 * (joint + pixel) - edge) / pixel, vec2f(0.), vec2f(1.));
      cover = mix(min(cover, joint / pixel), far, smoothstep(vec2f(.32), vec2f(.84), pixel / size));
      let average = far.x + far.y - far.x * far.y;
      let near = 1. - smoothstep(.25, 1.19, max(pixel.x / long, pixel.y / rise));
      let lime = select(vec3f(.596, .526, .453), vec3f(.486, .407, .318), aged);
      let clay = max(b - lime * average, vec3f(0.)) / (1. - average)
        * (1. + near * (.75 * (brickHash(cell, 2u) - .5) + vec3f(.42, .34, .2) * (brickHash(cell, 1u) - .5)) + .32 * grain);
      return mix(clay, lime, cover.x + cover.y - cover.x * cover.y);
    }
    case 31: { // the Jackson Avenue ramps: the long edge lies across the street
      var k = vec2f(dot(ground, vec2f(.613117, .789992)), dot(ground, vec2f(.789992, -.613117))) / vec2f(.2032, .1016);
      k.x += .5 * abs(floor(k.y) % 2.);
      let f = abs(fract(k) - .5);
      let tint = brickHash(k, 1u);
      let clay = max(b - .004, vec3f(0.)) / .79;
      var t = clay * (.6 + .78 * tint + .3 * (brickNoise(ground * 31.) - .5)) * select(vec3f(1.), vec3f(.8, .76, .86), brickHash(k, 2u) > .62);
      t = mix(t, vec3f(.027, .023, .02), .8 * max(smoothstep(.45, .49, f.x), smoothstep(.4, .47, f.y)));
      return mix(b, t, clamp(1.2 - fw * 10., 0., 1.));
    }
    case 37, 38, 40, 44: { // old brick of mixed firings, the same with lime left on it, hard maroon, and under a haze of lime
      let limed = pattern == 38;
      let even = pattern == 40;
      let hazed = pattern == 44;
      var k = q / vec2f(.215, .0725);
      let row = floor(k.y);
      k.x += .5 * abs(row % 2.) + (brickHash(vec2f(row, 3.), 5u) - .5) * .1;
      let f = abs(fract(k) - .5);
      let near = clamp(1.35 - fw * 20., 0., 1.);
      let kiln = brickHash(k, 1u);
      let tint = brickHash(k, 2u);
      let patchy = brickPatches(q * .62);
      var clay = b / .78;
      if (limed) { clay = max(b - .2 * vec3f(.3, .265, .22), vec3f(0.)) / .72; }
      if (hazed) { clay = max(b - .12 * vec3f(.33, .295, .275), vec3f(0.)) / .739; }
      var t = clay * (.82 + .5 * tint);
      if (kiln < select(select(.34, .13, limed), .05, even)) { t = mix(clay * .42, vec3f(.052, .043, .045), tint); }
      else if (even) { t = clay * (.86 + .3 * tint); }
      else if (kiln > .93) { t = select(clay * vec3f(1.55, 1.22, 1.02), mix(clay, vec3f(.29, .25, .19), .55), limed); }
      else if (kiln > .8) { t = clay * vec3f(1.24, 1.06, 1.); }
      t *= .72 + .55 * brickNoise(q * vec2f(21., 55.));
      if (limed) { t = mix(t, vec3f(.4, .355, .3), smoothstep(.5, .86, patchy + .3 * (brickNoise(q * vec2f(17., 34.)) - .5)) * (.3 + .4 * tint)); }
      if (hazed) { t = mix(t, vec3f(.33, .295, .275), smoothstep(.44, .84, patchy + .35 * (brickNoise(q * vec2f(13., 41.)) - .5)) * (.16 + .34 * tint)); }
      let joint = max(smoothstep(.405, .465, f.y), smoothstep(.45, .482, f.x));
      t = mix(t, select(select(vec3f(.07, .062, .058), vec3f(.1, .088, .08), hazed), vec3f(.215, .19, .155), limed), joint);
      return mix(b, t, near);
    }
    case 39: { // pavers in a herringbone: bands of cells take turns lying along x and along z
      let k = q / .1;
      let i = floor(k);
      let f = fract(k);
      let d = i.x - i.y - 4. * floor((i.x - i.y) / 4.);
      let along = d < 1.5;
      let first = select(vec2f(0., d - 3.), vec2f(d, 0.), along);
      var joint = 0.;
      if (!along || d < .5) { joint = max(joint, 1. - smoothstep(.045, .095, f.x)); }
      if (!along || d > .5) { joint = max(joint, smoothstep(.905, .955, f.x)); }
      if (along || d > 2.5) { joint = max(joint, 1. - smoothstep(.045, .095, f.y)); }
      if (along || d < 2.5) { joint = max(joint, smoothstep(.905, .955, f.y)); }
      let clay = b / .95;
      let t = clay * (.62 + .6 * brickHash(i - first, 1u)) * (.8 + .4 * brickNoise(q * 43.));
      return mix(b, mix(t, clay * .22, joint * .9), clamp(1.3 - fw * 16., 0., 1.));
    }
    case 43: { // thick paint: a groove is a dark line with a lit lip under it, and fills up here and there
      let bend = (brickNoise(q * vec2f(11., 3.)) - .5) * .14;
      var k = q / vec2f(.203, .068) + vec2f(0., bend);
      k.x += .5 * floor(k.y);
      let y = fract(k.y);
      let open = smoothstep(.2, .55, brickNoise(q * vec2f(8., 15.)));
      let side = .6 * clamp(1.35 - wide.x * 16., 0., 1.) * smoothstep(.465, .49, abs(fract(k.x) - .5));
      let dark = max(1. - smoothstep(.02, .1, min(y, 1. - y)), side);
      let lip = smoothstep(.8, .87, y) * (1. - smoothstep(.9, .95, y));
      return b / .96 * mix(.96, (.95 + .1 * brickNoise(q * 47.)) * (1. - .42 * dark * open) * (1. + .2 * lip * open), clamp(1.35 - wide.y * 42., 0., 1.));
    }
    default: { return b; }
  }
}

// How much of this place is brick, and its slot: the map's four nearest spots, blended
fn brickAt(uv: vec2f) -> vec2f {
  let size = vec2f(textureDimensions(brickMap));
  let at = uv * size - .5;
  let low = floor(at);
  let f = at - low;
  var share = 0.;
  var slot = 0.;
  var most = 0.;
  for (var i = 0; i < 4; i++) {
    let corner = vec2f(f32(i & 1), f32(i >> 1));
    let spot = round(textureLoad(brickMap, vec2i(clamp(low + corner, vec2f(0.), size - 1.)), 0).r * 255.);
    let w = mix(1. - f.x, f.x, corner.x) * mix(1. - f.y, f.y, corner.y);
    let own = floor(spot / 16.);
    share += w * (spot - own * 16.) / 15.;
    if (own > 0. && w > most) { most = w; slot = own; }
  }
  return vec2f(share, slot);
}

fn drawBrick(b: vec3f, normal: vec3f, p: vec3f, px: vec3f, py: vec3f, uv: vec2f, kinds: array<vec4f, 4>) -> vec3f {
  if (max(dot(px, px), dot(py, py)) > .0196) { return b; } // 14 cm to a pixel: nothing is left to see
  let found = brickAt(uv);
  if (found.y < .5 || found.x < .02) { return b; }
  var list = kinds;
  let place = i32(found.y) - 1;
  let kind = list[place >> 2u][place & 3];
  var across = normalize(vec2f(-normal.z, normal.x) + 1e-6);
  var q = vec2f(dot(p.xz, across), p.y);
  var qx = vec2f(dot(px.xz, across), px.y);
  var qy = vec2f(dot(py.xz, across), py.y);
  if (abs(normal.y) > .7) {
    let turn = fract(kind) / .999 * ${TURN.toFixed(7)};
    across = vec2f(cos(turn), -sin(turn));
    let down = vec2f(sin(turn), cos(turn));
    q = vec2f(dot(p.xz, across), dot(p.xz, down));
    qx = vec2f(dot(px.xz, across), dot(px.xz, down));
    qy = vec2f(dot(py.xz, across), dot(py.xz, down));
  }
  return mix(b, clamp(brickRows(i32(kind), b, q, abs(qx) + abs(qy), p.xz, normal), vec3f(0.), vec3f(1.)), found.x);
}`;

// The numbers of the patterns that brickRows() draws. test/brick.test.js compares them with COURSES.
export const DRAWN = [...BRICK_WGSL.matchAll(/^ {4}case ([\d, ]+):/gm)].flatMap(([, numbers]) => numbers.split(',').map(Number));

// map: a texture, one byte to a spot. kinds: its slots, from the manifest
export function brickPlugin(map, kinds) {
  const packed = packKinds(kinds);
  return {
    name: 'Brick',
    getCustomCode: stage => (stage !== 'fragment' ? null : {
      CUSTOM_FRAGMENT_DEFINITIONS: BRICK_WGSL,
      CUSTOM_FRAGMENT_UPDATE_DIFFUSE: `baseColor = drawBrick(baseColor, N, input.worldPos, dpdx(input.worldPos), dpdy(input.worldPos), input.uv, array<vec4f, 4>(${FIELDS.map(name => `material.${name}`).join(', ')}));`,
    }),
    getUniforms: () => ({ ubo: FIELDS.map(name => ({ name, type: 'vec4<f32>' })) }),
    writeUbo: (data, offsets) => FIELDS.forEach((name, i) => data.set(packed.subarray(i * 4, i * 4 + 4), offsets.get(name) / 4)),
    getSamplers: () => [{ texture: 'brickMap', sampler: 'brickSampler' }],
    bindTextures: out => out.push({ texture: map }),
    getActiveTextures: out => out.push(map),
  };
}
