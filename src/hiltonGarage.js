import { frame, garage } from './hiltonPlan.js';

const concrete = '#858783', trim = '#d1cfc7', recess = '#23272a';

// Each wall faces +z. The perimeter rises one half-level along Clinch.
// Only the opaque back of an opening can hide another mesh.
export function garageWalls(G, spans, base) {
  const { west, east, north, south, mouth, landing, low } = garage;
  G.push(frame[0], 0, frame[1], 0, frame[2]);
  const face = (x, u, a, b, z = 0) =>
    G.quad([x,a,z], [u,a,z], [u,b,z], [x,b,z]);
  const ledge = (x, u, h, z, v) =>
    G.quad([x,h,z], [u,h,z], [u,h,v], [x,h,v]);
  const jamb = (x, a, b, z, v) =>
    G.quad([x,a,z], [x,a,v], [x,b,v], [x,b,z]);
  function opening(x, u, a, b, depth) {
    G.set(recess, .95);
    face(x, u, a, b, -depth);
    G.set('#636662', .88);
    ledge(x, u, b, -depth, 0);
    jamb(x, a, b, 0, -depth);
    jamb(u, a, b, -depth, 0);
  }
  function run(x, u, deck, bays, { floors = 3, entry = false, startCap = true, endCap = true } = {}) {
    const top = deck + 1.08;
    let bottom = base, backBase = base;
    for (let k = floors - 1; k >= 0; k--) {
      const head = deck - .28 - k * 3.05;
      const portal = entry && k === 2;
      const sill = portal ? base : head - 1.51;
      if (!portal) {
        G.set(concrete, .91, 0, 0, 15);
        face(x, u, bottom, sill);
        ledge(x, u, sill, 0, -1.36);
      }
      opening(x, u, sill, head, portal ? 5 : 1.36);
      if (portal) {
        G.recordWall(spans, u, -5, x, -5, base, head);
        backBase = head;
      }
      if (!portal) {
        G.set('#d6d2bf', .68, .04, .28);
        for (let i = 0; i < bays; i++) {
          const light = x + (u-x) * (i+.5)/bays;
          face(light-.52, light+.52, head-.14, head-.075, -1.25);
        }
      }
      G.set(trim, .86, 0, 0, 15);
      // The slab and sill already close the columns. Keep just their
      // exposed faces, with a shallower return beside the entry.
      for (let i = 0; i <= bays; i++) {
        const at = x + (u - x) * i / bays;
        const a = Math.max(x, at - .23), b = Math.min(u, at + .23);
        face(a, b, sill, head, .065);
        jamb(a, sill, head, i ? -1.36 : 0, .065);
        jamb(b, sill, head, .065, i === bays ? 0 : -1.36);
        if (portal && i && i < bays) face(b, a, sill, head, -1.36);
      }
      face(x, u, head, head + .23, .1);
      ledge(x, u, head + .23, .1, 0);
      ledge(x, u, head, 0, .1);
      if (startCap) jamb(x, head, head + .23, 0, .1);
      if (endCap) jamb(u, head, head + .23, .1, 0);
      bottom = head + .23;
      if (portal) {
        // Two clear lanes, raised island and suspended clearance bars.
        const middle = (x + u) / 2;
        G.set('#a9a59a', .94).box(middle, 31.41, -2.1, .89, .36, 4.45);
        for (const q of [(x+middle)/2, (middle+u)/2]) {
          G.set('#dbae4d', .75).box(q, head - .27, -.18, 3.9, .12, .1);
          for (const dx of [-1.65, 1.65]) G.set('#484947', .71).box(q+dx, head-.105, -.18, .03, .21, .03);
          G.set('#f4e8bb', .41, .05, .56).box(q, head-.05, -2.6, 1.14, .1, .18);
        }
      }
    }
    G.set(concrete, .9, 0, 0, 15);
    face(x, u, bottom, top);
    G.recordWall(spans, u, -1.36, x, -1.36, backBase, top);
  }
  function blank(x, u, top) {
    G.set(concrete, .92, 0, 0, 15);
    face(x, u, base, top);
    G.recordWall(spans, u, 0, x, 0, base, top);
  }
  function parapet(x, u, foot, top) {
    G.set('#94958f', .91);
    face(u, x, foot, top, -.19);
    G.set(trim, .76, .12);
    ledge(x, u, top, 0, -.19);
  }
  const width = east - west, high = 40.6, doorStart = 6.2, doorEnd = 18;
  G.push(east, 0, north, 0, Math.PI);
  run(0, doorStart, high, 1, { endCap: false });
  run(doorStart, doorEnd, high, 2, { entry: true, startCap: false, endCap: false });
  run(doorEnd, width, high, 12, { startCap: false });
  parapet(0, width, high, high+1.08);
  G.pop();

  G.push(west, 0, south);
  run(0, -24.7-west, low, 3);
  blank(-24.7-west, 34.6-west, low+1.08);
  run(34.6-west, width, low, 3, { floors: 2 });
  parapet(0, width, low, low+1.08);
  G.pop();

  // Solid walls screen the ramp flights. Turn the higher Clinch parapet
  // back at the tunnel mouth and expose the lower bays by the hotel.
  for (const left of [true, false]) {
    G.push(left ? west : east, 0, left ? north : south, 0, left ? -Math.PI/2 : Math.PI/2);
    const section = (a, b, deck, bays, foot = deck) => {
      const x = left ? a - north : south - b, u = left ? b - north : south - a;
      const top = deck + 1.08;
      if (bays) run(x, u, deck, bays, { floors: !left && deck === low ? 2 : 3 });
      else blank(x, u, top);
      parapet(x, u, foot, top);
    };
    // Close both corners beyond the jamb depth. The outer ramp passes
    // behind the end wall for the final five metres.
    section(north, north+1.4, high, 0);
    section(north+1.4, mouth-5, high, 1);
    section(mouth-5, mouth, high, 0, 37.5);
    section(mouth, landing, low, 0, 37.5);
    section(landing, south-1.4, low, 2);
    section(south-1.4, south, low, 0);
    const step = left ? mouth - north : south - mouth;
    G.set(concrete, .9);
    jamb(step, low+1.08, high+1.08, left ? -.19 : 0, left ? 0 : -.19);
    G.pop();
  }
  G.pop();
}
