// Private second-floor courtyard at Regas Square. The plan uses feet like
// the elevations. Each piece of furniture is built in metres about its foot.
import { DoubleSide } from 'three';
import { propMat, rng } from './common.js';

const FT = .3048, SILVER = '#b8babc', WOOD = '#805137', POT = '#758694';
const at = (g, u, d, angle = 0) => g.push(u * FT, 0, -d * FT, 0, angle);
const steel = (g, color = SILVER) => g.set(color, .34, .62);

function grill(g) {
  at(g, 147, 23);
  g.set('#382a23').box(0, .47, 0, 3.54, .92, .87);
  for (let i = 0; i < 6; i++) {
    g.set([WOOD, '#714530', '#885438'][i % 3], .8, 0, 0, 3);
    g.box(0, .165 + i * .14, 0, 3.6, .136, .92);
  }
  g.set('#393534', .35).box(0, .964, 0, 3.82, .065, 1.04);
  for (const side of [-1, 1]) {
    steel(g).box(side * .223, .5, .478, .44, .54, .036);
    steel(g, '#666663').box(side * .065, .53, .515, .018, .144, .034);
    const rows = side < 0 ? 2 : 1;
    for (let i = 0; i < rows; i++) {
      const y = .23 + .54 * (i + .5) / rows;
      steel(g).box(side * 1.35, y, .478, .39, .54 / rows - .01, .036);
      steel(g, '#656360').box(side * 1.35, y + .04, .515, .17, .018, .034);
    }
  }
  // Rolled stainless hood, end plates, thermometer, handle and control panel.
  steel(g).box(0, .913, .512, 1.16, .185, .12, -.18);
  for (let i = -3; i <= 3; i++) steel(g, '#858588').cyl(i * .157, .91, .593, .035, .05, 10, 1, Math.PI / 2);
  const hood = [[-.36, 1], [-.36, 1.22], [-.28, 1.31], [.04, 1.31]];
  for (let i = 1; i <= 8; i++) hood.push([.04 + .38 * Math.sin(i * Math.PI / 16), 1.01 + .3 * Math.cos(i * Math.PI / 16)]);
  for (let i = 1; i < hood.length; i++) {
    const [z, y] = hood[i - 1], [v, h] = hood[i];
    steel(g).quad([-.56, y, z], [.56, y, z], [.56, h, v], [-.56, h, v]);
    for (const x of [-.56, .56]) steel(g, '#757373').tri([x, 1, 0], [x, y, z], [x, h, v]);
  }
  steel(g, '#414242').cyl(0, 1.267, .245, .039, .025, 12, 1, 1.03);
  for (const x of [-.44, .44]) steel(g).box(x, 1.09, .45, .03, .03, .15);
  steel(g).bar([-.45, 1.09, .52], [.45, 1.09, .52], .019, 8);
  g.pop();
}

function planters(g) {
  const r = rng(445);
  // Centre of the first trough, count, direction, planting in each cell.
  function row(u, d, plants, along = true) {
    for (const [i, plant] of [...plants].entries()) {
      at(g, u + (along ? 4 * i : 0), d + (along ? 0 : 4 * i), along ? 0 : Math.PI / 2);
      g.set(POT, .74).box(0, .25, 0, 1.204, .5, .593);
      g.set('#473730').box(0, .503, 0, 1.12, .012, .513);
      if (plant !== '-') {
        const tall = plant === 'T', h = tall ? .53 : .26;
        if (tall) for (const s of [-1, 0, 1]) g.set('#57402b').bar([0, .5, 0], [s * .25, .99, 0], .023);
        for (let j = 0; j < (tall ? 9 : 4); j++) {
          const a = j * 2.4, k = tall ? .32 : .17;
          g.set((tall ? ['#617439', '#415526', '#799544'] : ['#435329', '#52652d', '#35452a'])[j % 3], .96);
          g.sph(Math.sin(a) * k, .46 + h + r() * h * .56, Math.cos(a) * k * .7, k * (.74 + .28 * r()), 6, 4, 1.12);
        }
      }
      g.pop();
    }
  }
  row(161, 6, '--T', false);
  row(163, 17, '-s-');
  row(181, 13, '--T', false);
  row(184, 22, '---s');
  row(220, 33, 's---');
  row(234, 9, 's----s', false);
  row(124, 7, '-s-', false);
  for (const u of [129, 160, 193, 210, 231]) row(u, .2, 's');
}

function seating(g) {
  function chair(u, d, a) {
    at(g, u, d, a);
    g.set('#aea89b', .83).box(0, .435, 0, .54, .05, .53);
    for (const x of [-.246, .246]) {
      g.box(x, .33, .226, .032, .66, .032).box(x, .421, -.239, .032, .85, .033, -.09);
      g.box(x, .65, 0, .039, .036, .5);
    }
    for (let i = 0; i < 6; i++) g.box(0, .54 + .058 * i, -.25 - i * .005, .49, .042, .027);
    g.pop();
  }
  function couch(u, d, a, n) {
    at(g, u, d, a);
    const w = .68 * n;
    g.set('#383938').box(0, .295, 0, w, .1, .74).box(0, .54, -.35, w, .46, .05);
    for (const x of [-w / 2, w / 2]) {
      for (const z of [-.32, .32]) g.box(x, .29, z, .033, .58, .033);
      g.box(x, .59, 0, .05, .04, .73);
    }
    for (let i = 0; i < n; i++) {
      const x = .68 * (i + .5) - w / 2;
      g.set('#77736c').box(x, .4, .02, .667, .125, .69).box(x, .61, -.23, .667, .38, .15, -.14);
    }
    g.pop();
  }
  function table(u, d, fire) {
    at(g, u, d);
    if (fire) {
      g.set('#706e6a').box(0, .19, 0, 1.31, .38, 1.04);
      g.set('#b5afa1').box(0, .395, 0, 1.43, .08, 1.16);
      g.set('#423833').box(0, .443, 0, .94, .026, .62);
      for (let i = 0; i < 7; i++) g.set('#5b4435', .8, 0, 0, 34).sph((i - 3) * .102, .472, .064 * Math.sin(i * 2), .07, 6, 4, 1 + .62 * Math.sin(i));
    } else {
      g.set('#aaa294').box(0, .573, 0, .69, .065, .65);
      for (const x of [-.23, .23]) g.box(x, .27, 0, .078, .54, .4);
    }
    g.pop();
  }
  couch(159, 26, Math.PI, 3); couch(177, 31, 0, 3);
  table(167, 26, true); table(161, 20.2, false); table(178, 25, false);
  chair(163, 32, .25); chair(169, 32, -.3); chair(174, 22, -1.9);
  chair(181, 29, -.5); chair(185, 25, -1.3); chair(166, 20, 2.7);
  table(180, 9.3, true); table(187, 9, false);
  chair(173, 9, 1.65); chair(186, 13, -.75); chair(177, 15, -.1);
  couch(224, 36, 0, 3); chair(216, 34, 1.4); table(230, 36, false);
}

// Thin slats alternate direction across two-foot squares. Fade the individual
// joints at distance and retain the larger checker pattern in the baked atlas.
export function regasMaterial() {
  return propMat({ side: DoubleSide, fade: true, color: `
    if (vM.w > 32.5 && vM.w < 33.5) {
      vec2 p = vOb.xz - vec2(-10.3, -901.4);
      vec2 tile = vec2(dot(p,vec2(.78622,-.61795))+108.75, dot(p,vec2(-.61795,-.78622))-.75)/.6096;
      float fw = max(fwidth(tile.x), fwidth(tile.y));
      vec2 cell = floor(tile), uv = fract(tile);
      float turn = mod(cell.x + cell.y, 2.);
      if (turn > .5) uv = uv.yx;
      float plank = floor(uv.y * 8.);
      float grain = vn(uv * vec2(4., 125.) + cell * 7.);
      float line = 1. - smoothstep(.012, .035 + fw*3., abs(fract(uv.y*8.+.5)-.5));
      float fine = 1. - smoothstep(.024,.17,fw);
      float value = .72 + .42 * turn + .16 * h21(cell) + fine*(.21*(h21(cell+plank)-.5)+.25*(grain-.5)-.56*line);
      diffuseColor.rgb *= mix(value,1.,smoothstep(.4,1.2,fw));
    }`, emis: `
    // Window spill and the pools below the canopy and courtyard sconces.
    // Reuse the local facade coordinates in both the viewer and the bake.
    if(vM.z<0.) totalEmissiveRadiance-=diffuseColor.rgb*vM.z;
    if(uNight>0.) {
      vec2 rel = vOb.xz - vec2(-10.3,-901.4);
      vec2 ud = vec2(dot(rel,vec2(.78622,-.61795))+108.75, dot(rel,vec2(-.61795,-.78622))-.75)/.3048;
      float u = ud.x, d = ud.y, y = vOb.y;
      float light = 0.;
      if (vM.z<0.) {
        float cut = .45 + .55*smoothstep(.2,1.,fract((y-35.54)/3.6576)*2.);
        light = -vM.z * cut * (1.1+vColor.g*3.);
      }
      if (d > -4.2 && d < 5. && y<34.1) {
        float h = 34.08-y;
        float dx = (abs(mod(u-5.2,28.)-14.)-7.)*.3048;
        float fall = dx*dx/(.07+h*h*.28);
        light += .95*exp(-fall-h*.65-abs(d+1.7)*.24);
      }
      if (d>35. && d<42. && y>35.5 && y<39.2) {
        float dx = min(min(abs(u-130.),abs(u-143.8)),abs(u-158.));
        dx = min(dx,min(min(abs(u-185.7),abs(u-200.3)),abs(u-227.8)))*.3048;
        float h = abs(y-37.81);
        light += 1.35*exp(-1.75*h-dx*dx/(.017+.22*h*h)-.9*abs(d-40.));
      }
      if (y>35.53 && y<37. && u>154. && u<192.) {
        float dist = min(length(ud-vec2(167.,26.)),length(ud-vec2(180.,9.3)));
        light += .83*exp(-dist*.58);
      }
      totalEmissiveRadiance+=uNight*uNight*(light*vec3(1.,.47,.115)+(vM.w>33.5 ? vec3(6.,1.5,.1) : vec3(0.)));
    }
    ` });
}

// In the building's frame, with y = 0 at the walking surface.
export function patio(g) {
  g.set('#ac957e', .84, 0, 0, 33);
  const a = 116 * FT, b = 239 * FT, front = 3.8 * FT, back = -43.5 * FT;
  g.quad([a, 0, front], [b, 0, front], [b, 0, back], [a, 0, back]);
  grill(g);
  planters(g);
  seating(g);
}
