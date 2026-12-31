// The converted city's ground and bridges up close, for games that draw it with Babylon Lite: the counterpart of surfacePlugin.js. The
// picture of a block's ground holds 4 to 16 pixels a meter. Near the player this runs the shaders of land.js instead, which
// tools/surfaces.mjs translates into WGSL. As in the viewer, what lies on the roads is drawn over the ground, blended with it:
//   ground: the ground itself, land and banks, on the block's own mesh of the ground
//   deck: the surface of a bridge, on roadShapes().decks of roadTable.js, over the picture of it
//   stadium: Neyland Stadium's seats and field, on roadShapes().stands
//   road: wear, tar, drives, covers and paved crossings, on roadShapes().paint, over the ground and bridges
//
// groundPlugin({ kind, shaders, maps, scans, table, perPixel }) returns a MaterialPlugin for a PBR material. World positions have to be map
// coordinates. All but ground need a material with alphaBlend, doubleSided and roughnessFactor 1 on a mesh that casts no shadow, drawn in
// that order (renderOrder), and enablePbrMaterialPluginVertexData(). stadium needs an emissive color too: how
// brightly the city's own lights burn, 0 by day.
//   kind: one of these, and shaders: the text of that .wgsl
//   maps: { edges, kinds, shade, tone }, each a texture. edges: kerb.webp's red with the green and blue of land.webp (joinLand() in
//     groundMaps.js finishes that one). kinds: numberSidewalks() on kind.webp. shade and tone: those files. No sRGB, and no mips needed
//   scans: { colors, bumps }, the scanned materials mat_c.webp (sRGB) and mat_n.webp as texture arrays with mips, repeating
//   table: for all but ground, the texture from roadTexture()
//   perPixel: meters to a pixel of the picture underneath
import { CORNER } from './roadTable.js';

const REACH = .16; // meters to a screen pixel, as in surfacePlugin.js
const ACROSS = 1024; // groups of four numbers in a row of the table's texture
const FORWARD = .0015; // how much nearer than they are the layers count as, as a share of the distance, so that the ground doesn't show through

// How much of the shader to show, for a screen pixel that covers px by py of the city
// How much of the viewer's floodlight reaches games. Their nights are exposed for street lamps and windows, and at full strength the team
// orange pales to cream. The pictures take the same share: tools/bake.js
export const FLOODLIGHT = .45;

const share = /* wgsl */`
fn knoxShare(px: vec3f, py: vec3f, perPixel: f32) -> f32 {
  let pixel = sqrt(length(cross(px, py))); // meters, the mean of its two sides
  return 1. - smoothstep(.6, 1., pixel / min(${REACH}, perPixel * 1.2));
}
`;

export const GROUND_WGSL = {
  ground: /* wgsl */`${share}
struct KnoxGround { share: f32, color: vec3f, roughness: f32, normal: vec3f }
fn drawGround(normal: vec3f, p: vec3f, px: vec3f, py: vec3f, perPixel: f32) -> KnoxGround {
  var look: KnoxGround;
  look.share = knoxShare(px, py, perPixel);
  if (look.share <= 0.) { return look; }
  knox_gPx = px;
  knox_gPy = py;
  knox_gK = 0.;
  knox_gHole = 0.;
  look.color = knox_ground(p.xz, vec4f(normal, p.y));
  if (knox_gHole > 0.) { look.share = 0.; return look; } // the picture fills these in
  look.roughness = knox_gR;
  look.normal = normalize(normal + vec3f(knox_gN.x, 0., knox_gN.y) * .9); // BUMP in land.js
  return look;
}`,
  deck: /* wgsl */`${share}
struct KnoxLayer { color: vec3f, roughness: f32, normal: vec3f, alpha: f32 }
fn drawLayer(normal: vec3f, p: vec3f, px: vec3f, py: vec3f, a: vec4f, ax: vec4f, ay: vec4f, b: vec4f, c: vec4f, mark: f32, perPixel: f32) -> KnoxLayer {
  var look: KnoxLayer;
  look.alpha = knoxShare(px, py, perPixel);
  if (look.alpha <= 0.) { return look; }
  knox_gPx = px;
  knox_gPy = py;
  knox_gK = 0.;
  knox_gU = abs(ax.xy) + abs(ay.xy);
  look.color = knox_deck(p.xz, a);
  look.roughness = knox_gR;
  look.normal = normalize(normal + vec3f(knox_gN.x, 0., knox_gN.y) * .9);
  return look;
}`,
  stadium: /* wgsl */`${share}
struct KnoxLayer { color: vec3f, roughness: f32, normal: vec3f, alpha: f32, glow: vec3f }
fn drawLayer(normal: vec3f, p: vec3f, px: vec3f, py: vec3f, a: vec4f, ax: vec4f, ay: vec4f, b: vec4f, c: vec4f, mark: f32, perPixel: f32) -> KnoxLayer {
  var look: KnoxLayer;
  look.alpha = knoxShare(px, py, perPixel);
  if (look.alpha <= 0.) { return look; }
  knox_gU = abs(ax.xy) + abs(ay.xy);
  look.color = knox_stadium(a, mark);
  look.roughness = mix(.9, .95, mark); // as in stadium.js, and what it gives off at night
  look.glow = look.color * mix(vec3f(.7, .665, .595), vec3f(1.6, 1.536, 1.408), mark) * ${FLOODLIGHT};
  look.normal = normal;
  return look;
}`,
  road: /* wgsl */`${share}
struct KnoxLayer { color: vec3f, roughness: f32, normal: vec3f, alpha: f32 }
fn drawLayer(normal: vec3f, p: vec3f, px: vec3f, py: vec3f, a: vec4f, ax: vec4f, ay: vec4f, b: vec4f, c: vec4f, mark: f32, perPixel: f32) -> KnoxLayer {
  var look: KnoxLayer;
  look.alpha = knoxShare(px, py, perPixel);
  if (look.alpha <= 0.) { return look; }
  knox_gPx = px;
  knox_gPy = py;
  knox_gK = 0.;
  knox_vA = a;
  knox_vB = b;
  knox_vC = c;
  knox_vXZ = p.xz;
  knox_road();
  look.alpha *= knox_gO.a;
  look.color = knox_gO.rgb / max(knox_gO.a, .001);
  look.roughness = knox_gR;
  look.normal = normal;
  return look;
}`,
};

const onGround = {
  CUSTOM_FRAGMENT_UPDATE_DIFFUSE: /* wgsl */`{
  let look = drawGround(N, input.worldPos, dpdx(input.worldPos), dpdy(input.worldPos), material.groundPicture.x);
  if (look.share > 0.) {
    baseColor = mix(baseColor, clamp(look.color, vec3f(0.), vec3f(1.)), look.share);
    N = normalize(mix(N, look.normal, look.share));
    roughness = mix(roughness, clamp(look.roughness, 0., 1.), look.share);
  }
}`,
};
const onLayer = glows => ({
  CUSTOM_FRAGMENT_UPDATE_DIFFUSE: /* wgsl */`{
  let look = drawLayer(N, input.worldPos, dpdx(input.worldPos), dpdy(input.worldPos), input.roadA, dpdx(input.roadA), dpdy(input.roadA), input.roadB, input.roadC, input.roadMark, material.groundPicture.x);
  if (look.alpha < .004) { discard; }
  alpha = min(look.alpha, 1.);
  baseColor = clamp(look.color, vec3f(0.), vec3f(1.));
  N = look.normal;
  roughness = clamp(look.roughness, 0., 1.);
  ${glows ? 'emissive = material.emissiveColor * look.glow;' : ''}
}`,
});
const group = n => `bitcast<vec4f>(textureLoad(groundRoads, vec2u((corner + ${n}u) % ${ACROSS}u, (corner + ${n}u) / ${ACROSS}u), 0))`;
const vertex = {
  CUSTOM_VERTEX_MAIN_END: /* wgsl */`{
  let corner = u32(uv.x + .5) * ${CORNER / 4}u;
  out.roadMark = ${group(0)}.w;
  out.roadA = ${group(1)};
  out.roadB = ${group(2)};
  out.roadC = ${group(3)};
  out.clipPos.z *= ${1 + FORWARD};
}`,
};
const varyings = [['roadMark', 'f32'], ['roadA', 'vec4f'], ['roadB', 'vec4f'], ['roadC', 'vec4f']].map(([name, type]) => ({ name, type }));

const FLOAT = 'texture_2d<f32>', ARRAY = 'texture_2d_array<f32>';

export function groundPlugin({ kind, shaders, maps, scans, table, perPixel }) {
  const layer = kind !== 'ground', slots = [
    ...(layer ? [['groundRoads', table, 'texture_2d<u32>', 'vertex']] : []), ['groundEdges', maps.edges, FLOAT], ['groundLines', maps.edges, FLOAT], ['groundKinds', maps.kinds, FLOAT],
    ['groundShade', maps.shade, FLOAT], ['groundTone', maps.tone, FLOAT], ['surfaceColors', scans.colors, ARRAY], ['surfaceBumps', scans.bumps, ARRAY],
  ];
  const textures = slots.map(([, texture]) => texture), fragment = { CUSTOM_FRAGMENT_DEFINITIONS: shaders + GROUND_WGSL[kind], ...(layer ? onLayer(kind === 'stadium') : onGround) };
  return {
    name: `Knox-${kind}`,
    getCustomCode: stage => (stage === 'fragment' ? fragment : layer ? vertex : null),
    getUniforms: () => ({ ubo: [{ name: 'groundPicture', type: 'vec4<f32>' }] }),
    writeUbo: (data, offsets) => data.set([perPixel, 0, 0, 0], offsets.get('groundPicture') / 4), // Lite counts offsets in bytes
    ...(layer && { getVaryings: () => varyings }),
    getSamplers: () => slots.map(([texture, , textureType, visibility = 'fragment']) => ({ texture, sampler: texture + 'Sampler', textureType, samplerType: 'sampler', visibility })),
    bindTextures: out => out.push(...textures.map(texture => ({ texture }))),
    getActiveTextures: out => out.push(...textures),
  };
}

// The texture of a block's table, for a GPUDevice to make: { format, size, data, bytesPerRow }. buffer: the file that liveMap() names
export function roadTexture(buffer, { corners }) {
  const lines = Math.max(1, Math.ceil(corners * CORNER / 4 / ACROSS)), data = new Uint8Array(lines * ACROSS * 16);
  data.set(new Uint8Array(buffer, 0, corners * CORNER * 4));
  return { format: 'rgba32uint', size: [ACROSS, lines], data, bytesPerRow: ACROSS * 16 };
}
