// The converted city's ground up close, for games that draw it with Babylon Lite: the counterpart of surfacePlugin.js. The picture of a
// block's ground holds 4 to 16 pixels a meter. Near the player this runs ground() and road() of land.js instead, which tools/surfaces.mjs
// translates into WGSL: the maps say what each patch is made of, and a table (roadTable.js) what lies on the roads there.
//
// groundPlugin({ shaders, roads, sizes, maps, scans, picture }) returns a MaterialPlugin for the PBR material of one block's ground. World
// positions have to be map coordinates.
//   shaders: the text of ground.wgsl
//   roads: the texture of the block's table, from roadTexture(), and sizes: what the manifest says of it
//   maps: { edges, kinds, shade, tone }, each a texture. edges: kerb.webp's red with the green and blue of land.webp (joinLand() in
//     groundMaps.js finishes that one). kinds: numberSidewalks() on kind.webp. shade and tone: those files. No sRGB, and no mips needed
//   scans: { colors, bumps }, the scanned materials mat_c.webp (sRGB) and mat_n.webp as texture arrays with mips, repeating
//   picture: how many pixels the material's picture has across
import { ACROSS, sections } from './roadTable.js';

const REACH = .16; // meters to a screen pixel, as in surfacePlugin.js

export const GROUND_WGSL = /* wgsl */`
struct KnoxGround { share: f32, color: vec3f, roughness: f32, normal: vec3f }

fn knoxRoads(group: u32) -> vec4u { return textureLoad(groundRoads, vec2u(group % ${ACROSS}u, group / ${ACROSS}u), 0); }

fn drawGround(normal: vec3f, p: vec3f, px: vec3f, py: vec3f, ux: vec2f, uy: vec2f, place: vec4f, table: vec4f, pictureWidth: f32) -> KnoxGround {
  var look: KnoxGround;
  let pixel = sqrt(length(cross(px, py))); // meters, the mean of its two sides
  if (pixel > ${REACH}) { return look; }
  let pictured = pixel / (sqrt(abs(ux.x * uy.y - ux.y * uy.x)) * pictureWidth);
  look.share = 1. - smoothstep(.6, 1., pixel / min(${REACH}, pictured * 1.2));
  if (look.share <= 0.) { return look; }
  knox_gPx = px;
  knox_gPy = py;
  knox_gK = 0.;
  knox_gHole = 0.;
  let at = p.xz;
  look.color = knox_ground(at, vec4f(normal, p.y));
  if (knox_gHole > 0.) { look.share = 0.; return look; } // the picture fills these in
  look.roughness = knox_gR;
  var bump = knox_gN;
  let cell = vec2i(floor(at - place.xy));
  let cells = vec2i(place.zw);
  if (all(cell >= vec2i(0)) && all(cell < cells)) {
    let index = u32(cell.y * cells.x + cell.x);
    let found = knoxRoads(index / 4u)[index % 4u];
    for (var i = found >> 8u; i < (found >> 8u) + (found & 255u); i++) {
      let triangle = knoxRoads(u32(table.x) + knoxRoads(u32(table.z) + i / 4u)[i % 4u]).xyz;
      let corners = vec3u(u32(table.y)) + triangle * 4u;
      let a = bitcast<vec2f>(knoxRoads(corners.x).xy) - at;
      let b = bitcast<vec2f>(knoxRoads(corners.y).xy) - at;
      let c = bitcast<vec2f>(knoxRoads(corners.z).xy) - at;
      let parts = vec3f(b.x * c.y - b.y * c.x, c.x * a.y - c.y * a.x, a.x * b.y - a.y * b.x);
      let whole = parts.x + parts.y + parts.z;
      let share = parts / whole;
      if (any(share < vec3f(0.))) { continue; }
      knox_vA = mat3x4f(bitcast<vec4f>(knoxRoads(corners.x + 1u)), bitcast<vec4f>(knoxRoads(corners.y + 1u)), bitcast<vec4f>(knoxRoads(corners.z + 1u))) * share;
      knox_vB = mat3x4f(bitcast<vec4f>(knoxRoads(corners.x + 2u)), bitcast<vec4f>(knoxRoads(corners.y + 2u)), bitcast<vec4f>(knoxRoads(corners.z + 2u))) * share;
      knox_vC = mat3x4f(bitcast<vec4f>(knoxRoads(corners.x + 3u)), bitcast<vec4f>(knoxRoads(corners.y + 3u)), bitcast<vec4f>(knoxRoads(corners.z + 3u))) * share;
      knox_vXZ = at;
      knox_road();
      let over = knox_gO.a;
      if (over < .004) { continue; }
      look.color = mix(look.color, knox_gO.rgb / over, over);
      look.roughness = mix(look.roughness, knox_gR, over);
      bump *= 1. - over;
    }
  }
  look.normal = normalize(normal + vec3f(bump.x, 0., bump.y) * .9); // BUMP in land.js
  return look;
}`;

const applied = /* wgsl */`{
  let look = drawGround(N, input.worldPos, dpdx(input.worldPos), dpdy(input.worldPos), dpdx(input.uv), dpdy(input.uv), material.groundPlace, material.groundTable, material.groundPicture.x);
  if (look.share > 0.) {
    baseColor = mix(baseColor, clamp(look.color, vec3f(0.), vec3f(1.)), look.share);
    N = normalize(mix(N, look.normal, look.share));
    roughness = mix(roughness, clamp(look.roughness, 0., 1.), look.share);
  }
}`;

const FLOAT = 'texture_2d<f32>', ARRAY = 'texture_2d_array<f32>';

export function groundPlugin({ shaders, roads, sizes, maps, scans, picture }) {
  const slots = [
    ['groundRoads', roads, 'texture_2d<u32>'], ['groundEdges', maps.edges, FLOAT], ['groundLines', maps.edges, FLOAT], ['groundKinds', maps.kinds, FLOAT],
    ['groundShade', maps.shade, FLOAT], ['groundTone', maps.tone, FLOAT], ['surfaceColors', scans.colors, ARRAY], ['surfaceBumps', scans.bumps, ARRAY],
  ];
  const textures = slots.map(([, texture]) => texture), code = { CUSTOM_FRAGMENT_DEFINITIONS: shaders + GROUND_WGSL, CUSTOM_FRAGMENT_UPDATE_DIFFUSE: applied };
  const at = sections(sizes), uniforms = { groundPlace: [...sizes.at, ...sizes.cells], groundTable: [at.triangles, at.corners, at.items, 0], groundPicture: [picture, 0, 0, 0] };
  return {
    name: 'KnoxGround',
    getCustomCode: stage => (stage === 'fragment' ? code : null),
    getUniforms: () => ({ ubo: Object.keys(uniforms).map(name => ({ name, type: 'vec4<f32>' })) }),
    writeUbo: (data, offsets) => { for (const [name, values] of Object.entries(uniforms)) data.set(values, offsets.get(name) / 4); }, // Lite counts offsets in bytes
    getSamplers: () => slots.map(([texture, , textureType]) => ({ texture, sampler: texture + 'Sampler', textureType, samplerType: 'sampler' })),
    bindTextures: out => out.push(...textures.map(texture => ({ texture }))),
    getActiveTextures: out => out.push(...textures),
  };
}

// The texture of a block's table, for a GPUDevice to make: { format, size, data, bytesPerRow }. buffer: the file that liveMap() names
export function roadTexture(buffer, sizes) {
  const { groups } = sections(sizes), lines = Math.max(1, Math.ceil(groups / ACROSS)), data = new Uint8Array(lines * ACROSS * 16);
  if (buffer.byteLength !== groups * 16) throw new Error('Unexpected size of a table of road paint');
  data.set(new Uint8Array(buffer));
  return { format: 'rgba32uint', size: [ACROSS, lines], data, bytesPerRow: ACROSS * 16 };
}
