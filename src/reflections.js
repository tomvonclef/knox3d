// Street reflections in window glass. A mesh whose material comes from
// mirrorGlass() names a point on the map, out in front of its windows. The
// viewer renders a cube of the real surroundings there, and the glass samples
// it directly: no roughness blur, stronger at shallow angles as on real
// panes. A sphere stands in for the far side of the street, so that the
// picture slides correctly as the camera moves.
import * as T from 'three';
import { patch } from './common.js';

let blank; const empty = () => { if (!blank) { blank = new T.CubeTexture(Array.from({ length: 6 }, () => new T.DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1))); blank.needsUpdate = true; } return blank; };
// Shared by materials that thin out by coverage: a cube face has no
// multisampling, so they fall back to a dither while one is drawn.
export const CAPTURE = { value: 0 };

const PARS = 'uniform samplerCube uMirror; uniform vec4 uMirrorAt; uniform vec2 uMirrorK;\n';
// Mirror color for a fragment, and in .a how much of it the glass returns.
const SAMPLE = `vec4 mirrorAt(vec3 nrm, vec3 w){ vec3 V=normalize(w), N=normalize(inverseTransformDirection(nrm,viewMatrix)); if(dot(N,V)>0.) N=-N; vec3 R=reflect(V,N), P=w+cameraPosition-uMirrorAt.xyz; float b=dot(P,R), c=dot(P,P)-uMirrorAt.w*uMirrorAt.w, d=b*b-c; vec3 q=d>0.?P+R*max(0.,sqrt(d)-b):R; float f=uMirrorK.x+(1.-uMirrorK.x)*pow(1.-min(1.,abs(dot(N,V))),4.); return vec4(min(textureCube(uMirror,q).rgb,vec3(4.))*uMirrorK.y,f); }\n`;
// Uniforms and shader parts for lamplit walls with glass in them. at: a point
// on the map, reach: meters from it to what the glass shows.
export function mirrorGlass(at, reach = 22, strength = .34) {
  const uMirror = { value: empty() }, uniforms = { uMirror, uMirrorAt: { value: new T.Vector4(...at, reach) }, uMirrorK: { value: new T.Vector2(strength, 0) } };
  return { at, uniforms, pars: PARS + SAMPLE, lit: 'if(gRo<.185&&vM.y>.25&&vM.z>-.5){ vec4 m=mirrorAt(normal,(vec4(vHz,0.)*viewMatrix).xyz); reflectedLight.directSpecular*=.4; reflectedLight.indirectSpecular*=mix(1.,.12,uMirrorK.y); totalEmissiveRadiance+=m.rgb*m.a; }' };
}
// A thin pane of its own, for windows with a room behind them.
export function mirrorPane(at, reach = 22, strength = .3, tint = .16) {
  const g = mirrorGlass(at, reach, strength), m = patch(new T.MeshStandardMaterial({ color: '#0c0f10', roughness: 1, metalness: 0, transparent: true, side: T.DoubleSide }), { uniforms: g.uniforms, fpars: g.pars, f: { aomap_fragment: `{ vec4 m=mirrorAt(normal,(vec4(vHz,0.)*viewMatrix).xyz); reflectedLight.indirectDiffuse*=0.; reflectedLight.directDiffuse*=0.; diffuseColor.a=clamp(${tint.toFixed(2)}+m.a*uMirrorK.y,0.,1.); totalEmissiveRadiance=m.rgb*m.a/max(diffuseColor.a,.05); }` } });
  m.depthWrite = false; m.userData.mirror = g; return m;
}

export function mirrors(view, size = 512, reach = 90, each = 99) {
  const spots = new Map();
  view.scene.traverse(o => { const g = o.isMesh && o.material?.userData?.mirror; if (!g) return; const k = g.at.map(v => v.toFixed(1)).join(); if (!spots.has(k)) spots.set(k, { at: new T.Vector3(...g.at), glass: new Set(), panes: new Set(), key: null }); const s = spots.get(k); s.glass.add(g); if (o.material.transparent) s.panes.add(o); });
  // Take new cubes only near the camera, and only when the light or the
  // season has changed. Call it after a render, once the shadow map exists.
  // True means that the glass changed and the view needs another render.
  return key => {
    let left = each, changed = false;
    const due = [];
    for (const s of spots.values()) {
      if (s.key === key) continue;
      // Clear stale glass before any other cube can capture it, even out of range.
      if (s.key !== null) {
        for (const g of s.glass) { g.uniforms.uMirror.value = empty(); g.uniforms.uMirrorK.value.y = 0; }
        s.key = null; changed = true;
      }
      if (s.at.distanceTo(view.cam.position) < reach) due.push(s);
    }
    if (!due.length) return changed;
    for (const s of due.sort((a, b) => a.at.distanceTo(view.cam.position) - b.at.distanceTo(view.cam.position))) {
      if (!left--) break; s.key = key;
      s.rt ||= new T.WebGLCubeRenderTarget(size, { type: T.HalfFloatType, generateMipmaps: true, minFilter: T.LinearMipmapLinearFilter, anisotropy: 4 }); s.cube ||= new T.CubeCamera(.15, 900, s.rt);
      const { scene, dome, r } = view, home = dome.parent, hidden = [...s.panes].filter(m => m.visible), old = { rt: r.getRenderTarget(), cut: CAPTURE.value };
      s.cube.position.copy(s.at); if (s.cube.coordinateSystem !== r.coordinateSystem) { s.cube.coordinateSystem = r.coordinateSystem; s.cube.updateCoordinateSystem(); } s.cube.updateMatrixWorld(true);
      for (const m of hidden) m.visible = false; scene.add(dome); CAPTURE.value = 1;
      s.cube.children.forEach((c, i) => { s.rt.texture.generateMipmaps = i === 5; r.setRenderTarget(s.rt, i); r.clear(); r.render(scene, c); });
      s.rt.texture.needsPMREMUpdate = false; CAPTURE.value = old.cut; for (const m of hidden) m.visible = true; if (home) home.add(dome); else scene.remove(dome); r.setRenderTarget(old.rt);
      for (const g of s.glass) { g.uniforms.uMirror.value = s.rt.texture; g.uniforms.uMirrorK.value.y = 1; }
    }
    return true;
  };
}
