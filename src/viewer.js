// Shows Knox3D in a browser. Plain: fly around it. With ?view=x,y,z,tx,ty,tz it holds one camera still, for photographs and for the exporter.
// Also: season=spring, summer, autumn or winter, tod=0 to 4 (midday to sunrise), overcast=0 to 1 (clear to closed gray sky), q=low, medium or high, cars to park the cars in a still, blank=neyland_pilot to leave marks out (see BLANKABLE in neylandField.js).
import * as T from 'three'; import { MapControls } from 'three/examples/jsm/controls/MapControls.js';
import { packScene } from './meshBuffers.js';
import { hideBehindWalls } from './visibility.js';
import { flatSignViews } from './signs.js';
import { loadWorld, HALF } from './world.js'; import { View } from './view.js'; import { buildCity } from './city.js'; import { buildLandmarks } from './landmarks.js'; import { Cars } from './cars.js'; import { U, look } from './common.js'; import { mirrors } from './reflections.js'; import { SEASONS, season, setSeason, showTrees } from './seasons.js';
const P = new URLSearchParams(location.search), bar = document.getElementById('bar'), TIMES = [['Midday', .12], ['Late afternoon', 1.15], ['Dusk', 2.1], ['Night', 3], ['Sunrise', 4]], still = P.has('view');
const progress = document.getElementById('progress'), credit = document.getElementById('credit');
// The map credit is part of index.html, so it shows from the first paint. Keep it up for at least five seconds, even if the city loads sooner.
// After that a link to the credits page is enough: https://osmfoundation.org/wiki/Licence/Attribution_Guidelines
// A tab opened in the background draws no frame, so its five seconds start when someone looks at it.
const credited = new Promise(r => requestAnimationFrame(now => { const since = performance.getEntriesByName('first-contentful-paint')[0]?.startTime ?? now; setTimeout(r, since + 5000 - now); }));
const bytes = async p => { const r = await fetch(p); if (!r.ok) throw Error(`${p}: ${r.status}`); return r.arrayBuffer(); };
const tex = async p => { const t = new T.Texture(await createImageBitmap(new Blob([await bytes(p)]), { colorSpaceConversion: 'none' })); t.needsUpdate = true; return t; };
const v = new View(document.getElementById('gl'), P.get('q') || (still ? 'high' : 'medium')), W = await loadWorld(bytes);
const city = await buildCity(W, tex, v.q, async what => { progress.textContent = what + '…'; await new Promise(r => setTimeout(r)); }, { blank: P.get('blank')?.split(',') }), land = buildLandmarks(W); v.scene.add(city.scene, land.g); U.uCut.value = 0;
let cars = null; if (!still || P.has('cars')) { cars = new Cars(W, city.cars.spots, v.q.cars * .6 | 0); cars.load(v.scene); }
packScene(v.scene);
hideBehindWalls(v.scene, v.sun, city.scene, land.g);
const showSigns = flatSignViews(v.scene), reflect = still || v.qn === 'high' ? still ? mirrors(v, 1024) : mirrors(v, 512, 90, 1) : () => false;
const near = new T.Vector3(), detail = (sx, sz) => { showSigns(v.cam.position); const { x, z } = v.cam.position; if (cars) cars.update(x, z, sx, sz); for (const t of city.trees) { showTrees(t, Math.hypot(t.x - x, t.z - z) < v.q.treeR * (season() === 'winter' ? .6 : 1)); } };
setSeason(P.get('season') || 'summer');
Object.assign(window, { V: v, W, U, city, land, cars, setSeason });
look.overcast = T.MathUtils.clamp(Number(P.get('overcast')) || 0, 0, 1);
if (still) {
  bar.remove(); window.go = (view, tod = 0, roll = 0, overcast = 0, exposure = 1, name = season()) => { if (name !== season()) setSeason(name); look.overcast = overcast; v.time(tod, true); look.exp *= exposure; const a = view.split(',').map(Number); if (cars) cars.at.set(1e6, 0); v.cam.position.set(a[0], a[1], a[2]); v.cam.lookAt(a[3], a[4], a[5]); if (roll) v.cam.rotateZ(T.MathUtils.degToRad(roll)); detail(a[3], a[5]); U.uTime.value = 12; land.update(12); v.render(.016, near.set(a[3], 30, a[5]), city.far); const count = [v.calls, v.tris]; if (reflect([tod, overcast, season()].join())) v.render(.016, near, city.far); return count; };
  go(P.get('view'), +(P.get('tod') || 0), 0, look.overcast);
} else {
  const c = new MapControls(v.cam, v.r.domElement); c.enableDamping = true; c.maxPolarAngle = 1.52; c.minDistance = 12; c.maxDistance = 1500; c.listenToKeyEvents(window); v.cam.position.set(-20, 190, 420); c.target.set(30, 30, -40);
  // A link from the inspection map starts above the selected feature
  // with the normal map controls. The fixed photo camera uses ?view.
  const focus = P.get('focus')?.split(',').map(Number);
  if (focus?.length === 2 && focus.every(a => Number.isFinite(a) && Math.abs(a) <= HALF)) {
    const [x, z] = focus;
    c.target.set(x, W.groundAt(x, z), z);
    v.cam.position.copy(c.target).add(new T.Vector3(14, 68, 47));
  }
  progress.textContent = 'Drag to move, right-drag to turn, scroll to zoom.'; const B = TIMES.map(([n], i) => { const b = document.createElement('button'); b.textContent = n; b.onclick = () => set(i); bar.append(b); return b; });
  const Y = Object.keys(SEASONS).map(n => { const b = document.createElement('button'); b.textContent = n[0].toUpperCase() + n.slice(1); b.onclick = () => turn(n); bar.append(b); return b; }), turn = n => { setSeason(n); Y.forEach((b, k) => b.setAttribute('aria-pressed', Object.keys(SEASONS)[k] === n)); }; Y[0].style.marginLeft = '18px'; turn(season());
  const more = document.createElement('a'); more.href = 'credits.html'; more.textContent = 'Credits'; bar.append(credit); credited.then(() => credit.replaceWith(more));
  let tod = TIMES[0][1]; const set = i => { tod = TIMES[i][1]; B.forEach((b, k) => b.setAttribute('aria-pressed', k === i)); }; set(0); v.time(tod, true); let last = performance.now();
  const frame = now => { const dt = Math.min(.1, (now - last) / 1000); last = now; c.target.x = Math.max(-HALF, Math.min(HALF, c.target.x)); c.target.z = Math.max(-HALF, Math.min(HALF, c.target.z)); c.target.y = Math.max(c.target.y, W.groundAt(c.target.x, c.target.z)); c.update(); const p = v.cam.position; p.y = Math.max(p.y, W.groundAt(p.x, p.z) + 1.7); U.uTime.value += dt; land.update(U.uTime.value); detail(c.target.x, c.target.z); v.time(tod); v.render(dt, near.set(c.target.x, 30, c.target.z), city.far); reflect([Math.round(tod * 10), season()].join()); requestAnimationFrame(frame); }; requestAnimationFrame(frame);
}
if (still) document.title = 'ready';
