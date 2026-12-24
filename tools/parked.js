// Parked cars keep the viewer's full bodies, without the shadow stand-ins
// or the distance-dependent swaps. Only the first primitive takes paint.
import { Color, MathUtils, Quaternion, Vector3 } from 'three';
import { Cars } from '../src/cars.js';
import { carGeo, KINDS } from '../src/carbody.js';
import { weld } from './glb.js';

function body(kind, materials) {
  const { position, normal, color, aM } = carGeo(kind, 3).attributes;
  const parts = materials.map((_, i) => ({ position: [], normal: [], color: i ? [] : null }));
  const a = new Vector3(), b = new Vector3(), c = new Vector3();
  for (let i = 0; i < position.count; i += 3) {
    // The ends of the bonnet and mirror caps include collapsed quads.
    a.fromBufferAttribute(position, i);
    b.fromBufferAttribute(position, i + 1).sub(a);
    c.fromBufferAttribute(position, i + 2).sub(a);
    if (b.cross(c).lengthSq() < 1e-18) continue;
    // Group trim by finish while retaining the exact lens, tyre, grille,
    // rim and window colours. Glass stays dark behind the reflections.
    const part = parts[aM.getW(i) === 0 ? 0 : aM.getY(i) >= .4 ? 3 : aM.getX(i) < .2 ? 2 : 1];
    const j = i * 3;
    part.position.push(...position.array.subarray(j, j + 9));
    part.normal.push(...normal.array.subarray(j, j + 9));
    if (part.color) part.color.push(...color.array.subarray(j, j + 9));
  }
  return parts.map((p, i) => ({ ...weld(p), material: materials[i] }));
}

// Bin in sRGB so dark paints stay distinct. Use the viewer's lacquer
// and its transition from metallic dark paint to solid white.
function paint(glb, palette, color) {
  const rgb = color.clone().convertLinearToSRGB().toArray().map(v => Math.round(v * 31) / 31);
  const key = rgb.join();
  if (!palette.has(key)) {
    const linear = new Color(...rgb).convertSRGBToLinear().toArray();
    const metallicFactor = .5 * (1 - MathUtils.smoothstep(Math.max(...linear), .45, .7));
    const baseColorFactor = linear.map(v => v * (1 + .5 * metallicFactor)).concat(1);
    palette.set(key, glb.material({
      name: 'car_paint_' + palette.size,
      pbrMetallicRoughness: { baseColorFactor, metallicFactor, roughnessFactor: .42 },
      extensions: { KHR_materials_clearcoat: { clearcoatFactor: 1, clearcoatRoughnessFactor: .06 } }
    }));
  }
  return palette.get(key);
}

export function addParked(glb, root, W, spots, [west, north, east, south]) {
  // Assign colours and resolve overlaps city-wide before deciding which
  // side of a block edge owns a car. No camera or GPU instances are needed.
  const fleet = new Cars(W, spots, 0), palette = new Map(), shapes = new Map();
  const finish = (name, roughnessFactor, metallicFactor) => glb.material({
    name, pbrMetallicRoughness: { roughnessFactor, metallicFactor }
  });
  let group, trim, cars = 0, carTriangles = 0;
  const pos = new Vector3(), rot = new Quaternion(), scale = new Vector3();
  for (const [id, car] of fleet.all.entries()) {
    if (car.x < west || car.x >= east || car.z < north || car.z >= south) continue;
    group ??= glb.node({ name: 'parked_cars' }, root);
    trim ??= [finish('car_trim', .82, 0), finish('car_glass_and_lenses', .08, 0), finish('car_metal', .3, .8)];
    const kind = KINDS[car.k], material = paint(glb, palette, car.col), name = kind.n + '_' + material;
    if (!shapes.has(kind)) {
      const parts = body(kind, [material, ...trim]), mesh = glb.mesh(name, parts);
      const triangles = parts.reduce((n, p) => n + p.index.length / 3, 0);
      shapes.set(kind, { triangles, primitives: glb.j.meshes[mesh].primitives, variants: new Map([[material, mesh]]) });
    }
    const { variants, primitives, triangles } = shapes.get(kind);
    if (!variants.has(material)) {
      // Change only the paint reference. All variants use the same buffers.
      const [shell, ...rest] = primitives;
      const mesh = glb.j.meshes.push({ name, primitives: [{ ...shell, material }, ...rest] }) - 1;
      variants.set(material, mesh);
    }
    fleet.mat(car).decompose(pos, rot, scale);
    pos.x -= (west + east) / 2;
    pos.z -= (north + south) / 2;
    glb.node({
      name: 'car_' + kind.n + '_' + id, mesh: variants.get(material),
      translation: pos.toArray().map(v => +v.toFixed(4)),
      rotation: rot.toArray().map(v => +v.toFixed(7)),
      scale: scale.toArray().map(v => +v.toFixed(5))
    }, group);
    cars++;
    carTriangles += triangles;
  }
  return { cars, carTriangles };
}
