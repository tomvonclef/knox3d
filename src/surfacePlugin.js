// The converted city's walls and patterns up close, for games that draw it with Babylon Lite. Its pictures hold 3 to 13 pixels a meter, too
// few for glazing bars, bricks or boards. Near the player this draws the surface itself instead, with the shaders that paint it in this
// repository: tools/surfaces.mjs translates them into WGSL, and surfaceRows.js says what the export records for them. It hands over to the
// picture where a screen pixel covers as much as one of the picture's, so the two agree where they meet.
//
// surfacePlugin({ shaders, map, rows, scans, light }) returns a MaterialPlugin, a plain object, so nothing here needs the engine. Put it in a
// PBR material's plugins and call enableMaterialPlugins(scene). World positions have to be map coordinates.
//   shaders: the text of walls.wgsl
//   map, rows: the two textures of a sheet, from liveTextures()
//   scans: { colors, bumps }, the ground's scanned materials as texture arrays, for flat roofs
//   light: four numbers, shared by every surface: the direction to the sun, and 1 at night or 0 by day. Mark the materials when it changes

import { FACADE, GROUPS, NUMBERS, ROWS_ACROSS, TINTED } from './surfaceRows.js';

const REACH = .16; // meters to a screen pixel, beyond which there is nothing left to gain
export const GLOW = 4; // the pictures of what shines at night hold a quarter of the brightness: tools/bake.js

// own: for landmarks.wgsl, which also has the colors of single landmarks
export const surfaceWgsl = own => /* wgsl */`
struct KnoxLook { share: f32, tinted: f32, color: vec3f, roughness: f32, metallic: f32, normal: vec3f, glows: f32, glow: vec3f }

fn knoxNumbers(row: u32, group: u32) -> vec4f {
  return bitcast<vec4f>(textureLoad(surfaceRows, vec2u((row % ${ROWS_ACROSS}u) * ${GROUPS}u + group, row / ${ROWS_ACROSS}u), 0));
}

fn drawSurface(picture: vec3f, normal: vec3f, p: vec3f, px: vec3f, py: vec3f, uv: vec2f, light: vec4f, eye: vec3f) -> KnoxLook {
  var look: KnoxLook;
  let pixel = sqrt(length(cross(px, py))); // meters, the mean of its two sides
  if (pixel > ${REACH}) { return look; }
  let size = textureDimensions(surfaceMap);
  let spot = textureLoad(surfaceMap, min(vec2u(max(uv, vec2f(0.)) * vec2f(size)), size - 1u), 0).r;
  if (spot == 0u) { return look; }
  let row = spot - 1u;
  let what = knoxNumbers(row, 0u);
  look.share = 1. - smoothstep(.6, 1., pixel / min(${REACH}, what.y * 1.2));
  if (look.share <= 0.) { return look; }
  let paint = knoxNumbers(row, 1u);
  knox_uNight = light.w;
  knox_uSunDir = light.xyz;
  knox_cameraPosition = eye;
  look.normal = normal;
  if (what.x == ${FACADE}.) {
    let along = knoxNumbers(row, 6u).xyz;
    let up = knoxNumbers(row, 7u).xyz;
    let wall = knoxNumbers(row, 4u);
    let away = p - knoxNumbers(row, 5u).xyz;
    knox_vP = p;
    knox_vN = normal;
    knox_gPx = px;
    knox_gPy = py;
    knox_vS = knoxNumbers(row, 3u);
    knox_vW = vec4f(wall.z + dot(away, along), wall.w + dot(away, up), wall.x, wall.y);
    knox_gU = abs(vec2f(dot(px, along), dot(px, up))) + abs(vec2f(dot(py, along), dot(py, up)));
    let color = knox_facade(paint.rgb);
    look.color = color + knox_gEm * (1. - light.w);
    look.roughness = knox_gRo;
    look.metallic = knox_gMe;
    look.glow = knox_gEm / ${GLOW}.;
    look.glows = 1.;
    if (knox_vS.x < 19.5) { // BUMP in facade.js
      look.normal = normalize(normal + normalize(vec3f(-normal.z, 0., normal.x) + 1e-6) * knox_gTl.x + vec3f(0., knox_gTl.y, 0.));
    } else if (knox_vS.x < 20.5) { // BUMP in land.js
      look.normal = normalize(normal + vec3f(knox_gN.x, 0., knox_gN.y) * .9);
    }
    return look;
  }
  let x = knoxNumbers(row, 5u);
  let y = knoxNumbers(row, 6u);
  let z = knoxNumbers(row, 7u);
  let own = transpose(mat3x3f(x.xyz, y.xyz, z.xyz));
  let place = own * p + vec3f(x.w, y.w, z.w);
  // A landmark may draw its pattern finer, so the rows can be longer than 1
  let facing = normalize(vec3f(dot(x.xyz, normal) / length(x.xyz), dot(y.xyz, normal) / length(y.xyz), dot(z.xyz, normal) / length(z.xyz)));
  // TINTED needs the pattern twice: over the picture's pixels, then over the screen's. GPU compilers copy a function into every place that
  // calls it, and this one is the largest, so it is called from one place.
  let wider = max(1., what.y / max(pixel, 1e-5));
  var average = vec3f(0.);
  var color = vec3f(0.);
  var roughness = paint.w;
  for (var more = select(0, 1, what.x == ${TINTED}.); more >= 0; more--) {
    let across = select(1., wider, more == 1);
    knox_gPx = own * px * across;
    knox_gPy = own * py * across;
    average = color;
    roughness = paint.w;
    color = knox_paint(paint.rgb, what.z, place, facing, &roughness);
  }
  let metal = knoxNumbers(row, 2u);
${own ? `  if (metal.y > 0.) {
    knox_uNight = 0.; // as in the picture
    knox_vOb = place;
    knox_vOn = facing;
    knox_vColor = paint.rgb;
    knox_vM = vec4f(paint.w, metal.x, what.w, what.z);
    knox_gRo = roughness;
    color = max(knox_own(metal.y, color), vec3f(0.));
    roughness = knox_gRo;
  }
` : ''}  if (what.x == ${TINTED}.) {
    // As much as paint() changes from the picture's pixels to the screen's
    look.color = picture * clamp(color / max(average, vec3f(.004)), vec3f(0.), vec3f(4.));
    look.tinted = 1.;
    return look;
  }
  look.color = color * (1. + max(what.w, 0.) * (1. - light.w));
  look.roughness = roughness;
  look.metallic = metal.x;
  return look;
}`;

const applied = glows => /* wgsl */`{
  let look = drawSurface(baseColor, N, input.worldPos, dpdx(input.worldPos), dpdy(input.worldPos), input.uv, material.surfaceLight, scene.vEyePosition.xyz);
  if (look.share > 0.) {
    baseColor = mix(baseColor, clamp(look.color, vec3f(0.), vec3f(1.)), look.share);
    N = normalize(mix(N, look.normal, look.share));
    if (look.tinted == 0.) {
      roughness = mix(roughness, clamp(look.roughness, 0., 1.), look.share);
      metallic = mix(metallic, clamp(look.metallic, 0., 1.), look.share);
    }
    ${glows ? 'if (look.glows > 0.) { emissive = mix(emissive, material.emissiveColor * look.glow, look.share); }' : ''}
  }
}`;

// shaders: the text of walls.wgsl, or of landmarks.wgsl with own true, where the manifest says live.own
// glows: whether the material has an emissive color, which it needs for windows to be lit up close
export function surfacePlugin({ shaders, map, rows, scans, light, own = false, glows = false }) {
  const textures = [map, rows, scans.colors, scans.bumps], code = { CUSTOM_FRAGMENT_DEFINITIONS: shaders + surfaceWgsl(own), CUSTOM_FRAGMENT_UPDATE_DIFFUSE: applied(glows) };
  return {
    name: 'KnoxSurface',
    getCustomCode: stage => (stage === 'fragment' ? code : null),
    getUniforms: () => ({ ubo: [{ name: 'surfaceLight', type: 'vec4<f32>' }] }),
    writeUbo: (data, offsets) => data.set(light, offsets.get('surfaceLight') / 4), // Lite counts offsets in bytes
    getSamplers: () => [
      { texture: 'surfaceMap', sampler: 'surfaceMapSampler', textureType: 'texture_2d<u32>', samplerType: 'sampler' },
      { texture: 'surfaceRows', sampler: 'surfaceRowsSampler', textureType: 'texture_2d<u32>', samplerType: 'sampler' },
      { texture: 'surfaceColors', sampler: 'surfaceColorsSampler', textureType: 'texture_2d_array<f32>' },
      { texture: 'surfaceBumps', sampler: 'surfaceBumpsSampler', textureType: 'texture_2d_array<f32>' },
    ],
    bindTextures: out => out.push(...textures.map(texture => ({ texture }))),
    getActiveTextures: out => out.push(...textures),
  };
}

// The two textures in a file that liveMap() in blockTextures.js names, for a GPUDevice to make: { format, size, data, bytesPerRow }
export function liveTextures(buffer, { size: [width, height], rows }) {
  const spots = width * height * 2, bytes = NUMBERS * 4, lines = Math.max(1, Math.ceil(rows / ROWS_ACROSS)), numbers = new Uint8Array(lines * ROWS_ACROSS * bytes);
  if (buffer.byteLength !== spots + rows * bytes) throw new Error('Unexpected size of a map of surfaces');
  numbers.set(new Uint8Array(buffer, spots));
  return {
    map: { format: 'r16uint', size: [width, height], data: new Uint8Array(buffer, 0, spots), bytesPerRow: width * 2 },
    rows: { format: 'rgba32uint', size: [ROWS_ACROSS * GROUPS, lines], data: numbers, bytesPerRow: ROWS_ACROSS * bytes },
  };
}
