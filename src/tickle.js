// The two river-facing walls of the John D. Tickle Engineering Building.
// Local x runs along the short end towards the river. The field survey
// puts the east wall about a metre beyond the mapped roof edge.
import { Geo } from './common.js';
import { lit, shade } from './crossover.js';

export function tickle(add) {
  const G = new Geo(), brick = '#73372d', frame = '#332f31', sill = '#bcafa2';
  const masonry = () => G.set(brick, .89, 0, 0, 16);
  const rect = (x, y, z, w, h) => G.quad([x, y, z], [x + w, y, z], [x + w, y + h, z], [x, y + h, z]);
  // Three upper storeys are visible above the trees. Repeat the bay
  // spacing below the stone course on the partly hidden lower floors.
  function lights(x, y, z, w, h, n, tint, transom) {
    G.set(frame, .5, .36);
    rect(x, y, z, w, h);
    const gap = .115, pitch = (w - gap) / n;
    for (let i = 0; i < n; i++) {
      G.set(shade(tint, 1 - ((i + 2) % 3) * .07), .13, .52);
      const u = x + gap + i * pitch;
      rect(u, y + gap, z + .024, pitch - gap, h - gap * 2);
      if (transom) {
        G.set(frame, .55, .33);
        rect(u, y + h - .76, z + .05, pitch - gap, .09);
      }
    }
  }

  // End wall with three pairs of punched windows and a recessed glass bay.
  masonry().box(-7, 15.77, -.02, 16, 26.4, 1.32);
  G.set('#594941').box(-7, 29, -.02, 16.15, .12, 1.43);
  G.set('#303039', .23, .48).box(-21.9, 15.75, -1.35, 13.8, 26.4, 2.13);
  G.set('#554741').box(-21.9, 29, -1.35, 13.8, .12, 2.2);
  masonry().box(-28.22, 15.75, -.92, 1.24, 26.4, 1.42);
  for (let row = 0; row < 5; row++) {
    const y = 24.55 - 4.21 * row;
    for (let bay = 0; bay < 3; bay++) {
      const x = -13.89 + bay * 4.93;
      lights(x, y, .67, 3.15, 2.27, 2, '#1b2730', false);
      G.set(sill, .75).box(x + 1.575, y - .075, .75, 3.25, .15, .25);
    }
    lights(-27.52, y - 1.48, -.25, 12.39, 4.11, 8, '#16242f', true);
  }

  // The longer side has two narrow windows and four wide glazed bays.
  // Work facing out, with z = 0 on the outside of the piers.
  G.push(1, 0, 0, 0, Math.PI / 2);
  masonry().box(24.15, 15.75, -.62, 48.3, 26.4, 1.19);
  G.set('#554741').box(24.15, 29.01, -.65, 48.3, .12, 1.46);
  for (let i = 0; i < 4; i++) {
    const x = 10.25 + i * 9.5;
    G.set('#24343c', .5, .3);
    rect(x, 6.15, .02, 7.79, 20.68);
    for (let row = 0; row < 5; row++) {
      lights(x + .05, 23.75 - row * 4.21, .047, 7.69, 3.02, 4, '#30505b', true);
    }
    for (const u of [x - .43, x + 8.22]) masonry().box(u, 20.53, .04, .83, 13.27, .27);
  }
  for (let row = 0; row < 5; row++) {
    for (const x of [2.07, 6.77]) lights(x, 24.55 - row * 4.21, .02, 1.36, 2.26, 1, '#29444e', true);
  }
  G.set(sill, .77).box(24.15, 14.05, .087, 48.3, .24, .28);
  G.pop();
  const m = add(G, -214, 0, 804.8, -Math.atan2(18.8, 44.5));
  m.material = lit();
  m.name = 'tickle_engineering';
}
