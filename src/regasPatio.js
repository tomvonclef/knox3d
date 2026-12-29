// Private second-floor courtyard at Regas Square. The plan uses feet like
// the elevations. Each piece of furniture is built in metres about its foot.
import { DoubleSide } from 'three';
import { propMat, rng } from './common.js';

const FT = .3048, SILVER = '#dbdfe2', WOOD = '#935739', POT = '#8c9fac';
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
  function shrub(tall) {
    // Separate sprays leave glimpses of the forked stems and soil.
    const radius = tall ? .48 : .23, height = tall ? .81 : .38;
    for (let j = 0; j < (tall ? 13 : 7); j++) {
      const a = j * 2.4, reach = radius * Math.sqrt((j + 1) / (tall ? 13 : 7));
      const x = reach * Math.sin(a), z = reach * Math.cos(a);
      const y = .49 + height * (1.08 - .37 * reach / radius + .25 * r());
      const fork = [x * .46, .49 + (y - .49) * .65, z * .46];
      g.set('#61452e').bar([0, .45, 0], fork, .012, 3, .64, true);
      g.bar(fork, [x, y, z], .008, 3, .45, true);
      for (let k = 0; k < (tall ? 19 : 11); k++) {
        const t = k * 2.4 + a, dx = Math.cos(t), dz = Math.sin(t);
        const h = y - r() * radius * .62, d = radius * (.26 + .4 * r()), w = radius * .17;
        g.set((tall ? ['#72913c', '#47662d', '#8fa848', '#385527'] : ['#455e29', '#677f31', '#304922'])[k % (tall ? 4 : 3)], .96);
        g.quad([x,y,z], [x+dx*d*.54-dz*w,h+w,z+dz*d*.54+dx*w],
          [x+dx*d,h-w*.5,z+dz*d], [x+dx*d*.54+dz*w,h,z+dz*d*.54-dx*w]);
      }
    }
  }
  // Fold the rim down inside the pot to the recessed soil. Keep a
  // separate seed for the bark so changing it doesn't move the leaves.
  const bark = rng(142);
  function trough() {
    const loop = (x, y, z) => [[-x,y,-z],[-x,y,z],[x,y,z],[x,y,-z]];
    const foot = loop(.602, 0, .2965), edge = loop(.602, .51, .2965);
    const lip = loop(.56, .51, .2565), bed = loop(.56, .455, .2565);
    g.set(POT, .74);
    for (let i = 0; i < 4; i++) {
      const j = (i + 1) % 4;
      g.quad(foot[i], foot[j], edge[j], edge[i]);
      g.quad(edge[i], edge[j], lip[j], lip[i]);
      g.quad(lip[i], lip[j], bed[j], bed[i]);
    }
    g.set('#523a29', .98).quad(...bed);
    for (let i = 0; i < 58; i++) {
      const x = (bark() - .5) * 1.02, z = (bark() - .5) * .45, a = bark() * Math.PI;
      const dx = Math.cos(a) * .031, dz = Math.sin(a) * .031;
      g.set(['#7b5637', '#382a20', '#a67d58'][i%3], .96);
      g.tri([x-dx,.455,z-dz],[x-dz*.52,.467,z+dx*.52],[x+dx,.455,z+dz]);
    }
  }
  // Centre of the first trough, count, direction, planting in each cell.
  function row(u, d, plants, along = true) {
    for (const [i, plant] of [...plants].entries()) {
      at(g, u + (along ? 4 * i : 0), d + (along ? 0 : 4 * i), along ? 0 : Math.PI / 2);
      trough();
      if (plant !== '-') shrub(plant === 'T');
      g.pop();
    }
  }
  row(161, 6, '--T', false);
  row(163, 17, '-s-');
  row(180, 13.5, '--T');
  row(189, 3.5, '-ss', false);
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
  chair(173, 9, 1.65); chair(185.5, 11, -.75); chair(177, 16.5, -.1);
  couch(224, 36, 0, 3); chair(216, 34, 1.4); table(230, 36, false);
}

// Thin slats alternate direction across two-foot squares. Fade the individual
// joints at distance and retain the larger checker pattern in the baked atlas.
export function regasMaterial() {
  return propMat({ side: DoubleSide, fade: true, color: `
    // Attenuate daylight deep under the Williams soffit. The side
    // slot above the parapet admits a narrow wash from the alley.
    vec2 garage = vOb.xz - vec2(-10.3,-901.4);
    float gd = -dot(garage,vec2(.78622,-.61795)) - .18024;
    float gx = dot(garage,vec2(-.61795,-.78622)) - 33.861;
    if(abs(gx)<3.28 && gd>6.41 && vOb.y<31.47 && gd<15.6) {
      gRo=.71;
      diffuseColor.rgb*=mix(.38,1.,uNight);
    }
    if (abs(gx)<3.28 && vOb.y<33.73 && gd>-.95 && gd<15.6) {
      float shade=smoothstep(-.94,4.8,gd)*(1.-uNight);
      float slot=smoothstep(1.2,3.1,gx)*(1.-smoothstep(4.6,6.4,gd));
      diffuseColor.rgb*=1.-shade*(.94-.29*slot);
    }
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
    // The dark glass reflects the pale sky and the uneven tree line.
    // Keep this off the metal, the clear guards and the unlit cabinet.
    if (vM.x < .16 && abs(vOn.y) < .1) {
      vec3 ray = reflect(normalize(vOb-cameraPosition),normalize(vOn));
      vec2 horizon = ray.xz * 7.;
      float sky = smoothstep(-.055,.075,ray.y + .27*(vn(horizon)-.5) + .07*(vn(horizon*6.)-.5));
      vec3 reflection = mix(vec3(.013,.031,.018), vec3(.16,.22,.24), sky);
      totalEmissiveRadiance += reflection*(1.-uNight)*(.7+vColor.g);
    }
    // Window spill and the pools below the canopy and courtyard sconces.
    // Reuse the local facade coordinates in both the viewer and the bake.
    if(vM.z<0.) totalEmissiveRadiance-=diffuseColor.rgb*vM.z;
    if(uNight>0.) {
      vec2 rel = vOb.xz - vec2(-10.3,-901.4);
      vec2 ud = vec2(dot(rel,vec2(.78622,-.61795))+108.75, dot(rel,vec2(-.61795,-.78622))-.75)/.3048;
      float u = ud.x, d = ud.y, y = vOb.y;
      // The entrance downlights illuminate the concrete, with a second,
      // cooler reflection from the strips beyond the grille.
      if (d>97.8 && d<119.4 && u>305.5 && u<359.4 && y<33.7) {
        float x=(d-108.625)*.3048, depth=(356.2-u)*.3048;
        float bulb=exp(-.33*pow(abs(abs(x)-1.74),2.)-.29*pow(min(abs(depth-.3),abs(depth-4.37)),2.));
        float floorGlow=.69+.14*bulb-.22*smoothstep(2.,6.,depth);
        float under=1.-smoothstep(30.26,30.47,y);
        float strip=exp(-1.5*abs(x+.12))*1.12+.33;
        float depthMix=smoothstep(6.35,6.67,depth);
        float wallWash=exp(-abs(x+3.24)*3.-.34*abs(depth-9.8));
        float concrete=vn(vOb.xz*4.)*.14+vn(vOb.xz*16.)*.085;
        float reveal=smoothstep(3.5,5.8,depth)*(1.-depthMix)*smoothstep(30.65,31.25,y);
        totalEmissiveRadiance+=uNight*diffuseColor.rgb*(
          vec3(.65,.7,.76)*wallWash*depthMix + vec3(.18,.15,.11)*reveal
          +vec3(.193,.20,.19)*smoothstep(33.52,33.57,y)
          +vec3(.94,.83,.74)*under*(concrete-.075));
        float side=exp(-abs(x+3.24)*3.-abs(depth-3.9)*.58-abs(y-30.28)*.8);
        totalEmissiveRadiance+=uNight*diffuseColor.rgb*(under*mix(vec3(1.,.87,.72)*floorGlow,vec3(.83,.94,1.)*strip,smoothstep(6.35,6.57,depth))+vec3(.83,.62,.39)*side+vec3(.22,.175,.14)*bulb*smoothstep(33.45,33.54,y));
      }
      float light = 0.;
      if (vM.z<0.) {
        float level = fract((y-35.54)/3.6576);
        float cut = .36 + .64*smoothstep(.12,.52,level);
        light = -vM.z * cut * (1.38+vColor.g*2.2);
        // The strongest light in the top room is at the ceiling.
        if (y>55. && u<26. && d<15.) {
          float along = d< -11. ? u : d;
          vec2 offset = vec2((fract((along+.9)/6.)-.5)*1.83, y-57.08);
          light += 3.4*exp(-dot(offset,offset)*24.);
        }
      }
      if (d > -4.2 && d < 5. && y<34.1) {
        float h = 34.08-y;
        float dx = (abs(mod(u-5.2,28.)-14.)-7.)*.3048;
        float fall = dx*dx/(.07+h*h*.28);
        light += 1.35*exp(-fall-h*.59-abs(d+1.7)*.24);
      }
      if (d>35. && d<42. && y>35.5 && y<39.2) {
        float dx = min(min(abs(u-130.),abs(u-143.8)),abs(u-158.));
        dx = min(dx,min(min(abs(u-185.7),abs(u-200.3)),abs(u-227.8)))*.3048;
        float h = abs(y-37.81);
        light += 2.25*exp(-1.75*h-dx*dx/(.017+.22*h*h)-.9*abs(d-40.));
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
  g.set('#c5b19a', .84, 0, 0, 33);
  const a = 116 * FT, b = 239 * FT, front = 3.8 * FT, back = -43.5 * FT;
  g.quad([a, 0, front], [b, 0, front], [b, 0, back], [a, 0, back]);
  grill(g);
  planters(g);
  seating(g);
}
