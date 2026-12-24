// The south end of Market Square in April 2025. Use the same local axes
// as each shop in market.js. Positive Z projects out towards the patios.
import * as T from 'three';
import { paintSign } from './signs.js';

const black = '#1a1b1e', blue = '#101932', stone = '#bab2a4';
const iron = g => g.set(black, .61, .32);
const sides = [-1, 1];

// The wall lights in the 2025 ground view sit on the same axes as
// the four pairs upstairs. The entrance is in the last bay, beyond
// the end of the patio. Preserve the former ten finish samples.
export function cafeEntry(g, s, random, pane) {
  const pitch = (s.L - .74) / 4, top = s.g - .69;
  const joinery = () => g.set('#55372c', .67, .12, 0, 5);
  const pier = (x, width) => g.set('#a36447', .86, 0, 0, 5)
    .box(x, (top - s.sl) / 2, .182, width, top + s.sl, .364)
    .set('#693322').box(x, (.428 - s.sl) / 2, .349, .68, .428 + s.sl, .098)
    .box(x, .448, .376, .696, .066, .116);
  g.set(stone, .91, 0, 0, 15).box(0, top + .345, .179, s.L, .692, .356);
  for (let i = 0; i <= 4; i++) {
    const x = (i - 2) * pitch, seed = random() * 99, tone = random();
    pier(x, i === 0 || i === 4 ? .74 : .644);
    if (i && i < 4) {
      g.push(x, 4.464, .371, 0, 0, Math.PI / 4)
        .set('#914722').box(0, 0, 0, .21, .21, .058).pop();
      // Sconces on the two centre piers and on the entry jamb.
      iron(g).box(x, 2.204, .383, .116, .22, .081)
        .bar([x, 2.17, .41], [x, 2.36, .625], .024, 4);
      g.set('#ffbd73', .45, 0, 1.92).sph(x, 2.302, .628, .058, 6, 4, 1.12);
      if (i < 3) {
        g.set('#54301e').cyl(x, 1.55, .51, .045, .274, 6, 3.44)
          .set(tone > .5 ? '#475333' : '#575427').dome(x, 1.671, .534, .178, 7, 3, .945);
      }
    }
    if (i === 4) break;
    const l = x + .317, r = x + pitch - .317, w = r - l, m = (l + r) * .5;
    pane(l, .035, r, 3.89, .117, l, 0, w, s.g, seed, 1);
    pane(l, 3.89, r, top, .204, l, 0, w, s.g, seed, 2);
    joinery().box(m, 3.9, .236, w, .132, .195)
      .box(m, top - .051, .262, w, .118, .165);
    for (let n = 1; n < 7; n++) g.box(l + n * w / 7, 4.445, .227, .021, .97, .034);
    for (const h of [4.267, 4.61]) g.box(m, h, .226, w, .022, .037);
    for (const d of sides) g.box(m + d * (w * .5 - .04), 1.96, .193, .081, 3.919, .15);
    if (i === 3) {
      g.box(m, .088, .198, w, .158, .162).box(m, 2.449, .219, w, .135, .182);
      for (const d of [-1, 0, 1]) g.box(m + d * .965, 1.195, .193, .082, 2.39, .143);
      for (const d of sides) g.set('#977449', .47, .76)
        .bar([m + d * .123, .91, .265], [m + d * .123, 1.236, .265], .022, 5);
    } else {
      g.box(m, (.468 - s.sl) / 2, .19, w, .468 + s.sl, .261)
        .box(m, .499, .224, w, .087, .314)
        .box(m, 2.153, .182, .089, 3.3, .116);
    }
  }
}

function flat(g, l, r, z, y) {
  const x = (l + r) / 2;
  g.set(blue, .9, 0, 0, 14).box(x, y, (z + .34) / 2, r - l, .16, z - .34);
  iron(g).box(x, y - .089, (z + .34) / 2, r - l - .11, .035, z - .45);
  const n = Math.round((r - l) / 2.63);
  for (let i = 0; i <= n; i++) {
    const a = l + .27 + (r - l - .54) * i / n;
    g.set('#3c3e42', .49, .51).box(a, 5.42, .403, .137, .166, .086)
      .bar([a, 5.42, .441], [a, y + .045, z - .35], .027, 5);
  }
}

export function marketAwnings(g, s, random, strand, light) {
  if (s.sign === 'w1') {
    flat(g, -11.37, -2.68, 3.26, 2.87);
    flat(g, -.81, 11.55, 3.65, 2.77);
    // Keep the original six shade finish samples. Two rows of
    // pendants sit under the lower Tupelo Honey canopy.
    for (const x of [-10.42, -7.15, -3.82, .58, 4.71, 9.4]) {
      const dark = random() >= .8, y = x < -1 ? 2.74 : 2.64;
      for (const z of x < -1 ? [1.04, 2.62] : [2.02]) {
        g.set(dark ? '#312928' : '#594330', .68, .44).lathe([[.029, y], [.064, y - .09], [.14, y - .15]], 7, x, 0, z);
        g.set('#e6a43a', .4, .14, .98).cyl(x, y - .154, z, .136, .014, 7);
        light([x, y - .166, z]);
      }
    }
    for (const z of [1.14, 2.35, 3.6]) strand([-.65, 2.65, z], [11.45, 2.65, z], .058, .397);
    return true;
  }
  if (s.sign === 'e15') {
    // Cafe 4 extends past the first paired window onto the next shop.
    // The last bay stays uncovered at the upstairs entrance.
    const l = -9.82, r = 4.31, z = 3.52, y = 2.8, high = 3.65;
    g.set('#141316', .93, 0, 0, 14)
      .quad([l, y, z], [r, y, z], [r, high, .345], [l, high, .345])
      .box((l + r) / 2, y - .177, z, r - l, .368, .046);
    for (const x of [l, r]) {
      g.quad([x, y - .35, .345], [x, y - .35, z], [x, y, z], [x, high, .345]);
      iron(g).bar([x, y - .356, .35], [x, y - .356, z], .024, 5);
    }
    for (let x = l + .12; x < r; x += 1.83) {
      iron(g).bar([x, high + .03, .35], [x, y + .012, z], .015, 4)
        .bar([x, y - .323, z - .056], [x, y - .323, .35], .022, 4);
    }
    // Small drops between the bars, with the rows staggered as in
    // the April view. The sag varies over each span.
    for (const v of [.69, 1.71, 2.8]) {
      for (let i = 0; i < 4; i++) {
        const a = l + .16 + 3.66 * i, b = Math.min(a + 3.66, r - .04);
        const dz = (i & 1 ? .22 : -.22) * (v < 1 ? .632 : 1);
        strand([a, 2.54, v + dz], [b, 2.54, v - dz], i & 1 ? .233 : .185, .474);
      }
    }
    return true;
  }
  if (s.sign === 'e16') {
    const w = s.L - .39;
    g.set('#252528', .81).box(0, 3.46, 1.91, w, .177, 3.14);
    g.set('#9e1c25').box(0, 3.552, 1.96, w + .042, .09, 3.22);
    for (const x of [-w / 2 + .17, 0, w / 2 - .17]) {
      iron(g).bar([x, 4.88, .37], [x, 3.586, 3.37], .027, 6);
    }
    strand([-w / 2, 3.35, 3.25], [w / 2, 3.35, 3.25], .092);
    return true;
  }
  return false;
}

// Backings for the two blade signs on the east side.
function blade(g, x, y, w, h) {
  iron(g).box(x, y + h / 2 + .052, .37 + w / 2, .064, .073, w + .153)
    .box(x, y, .464 + w / 2, .048, h, w);
}

// Coir baskets hang from the outside edge of the rail. Model the bent
// wire supports and two trailing clusters, with a clear gap at the gate.
function basket(g, x, y) {
  g.push(x, y, 4.196);
  // The rounded liner tapers under a dark steel rim.
  const lip = (d, i) => [d * (.462 - .097 * Math.sin(i)), 1.012 - .177 * Math.sin(i), -.15 * Math.cos(i)];
  g.set('#866547', .98, 0, 0, 3);
  for (let j = 0; j < 6; j++) {
    const a = j * Math.PI / 6, b = (j + 1) * Math.PI / 6;
    g.quad(lip(-1, a), lip(1, a), lip(1, b), lip(-1, b));
    for (const d of sides) g.tri(lip(d, a), lip(d, b), [d * .462, 1.012, 0]);
  }
  g.set('#302825').quad(lip(-1, 0), lip(-1, Math.PI), lip(1, Math.PI), lip(1, 0));
  iron(g).bar([-.467, 1.012, .151], [.467, 1.012, .151], .013, 4, 1, true);
  for (const d of sides) {
    const a = .34 * d;
    iron(g).bar([a, 1.064, -.162], [a, .839, -.061], .012, 4, 1, true)
      .bar([a, .839, -.061], [a, .875, .118], .012, 4, 1, true)
      .bar([a, .875, .118], [a, 1.018, .166], .012, 4, 1, true);
    for (let i = 0; i < 14; i++) {
      const t = i * 2.4 + d, b = .153 * Math.cos(t), c = .176 * Math.sin(t);
      const h = i % 3 ? 1.06 + .09 * Math.sin(t * 2) : .916;
      g.set(['#526350', '#667763', '#abb8a0', '#554555'][i % 4], .92)
        .quad([a, .991, 0], [a + b * .56 + c * .36, h + .086, c * .61 - b * .36],
          [a + b, h, c], [a + b * .56 - c * .36, h + .068, c * .61 + b * .36]);
    }
  }
  g.pop();
}

// The blue glazed planter just outside the cafe rail in the 2025 B view.
// The ground ray lands just inside the model's rail. Keep the pot clear
// of the pickets, on the square side of the same post.
function glazedPot(g, ground) {
  const x = 5.59, z = 4.38;
  g.push(x, ground(x, z), z);
  g.set('#19556a', .26, .15)
    .lathe([[.19, -.015], [.24, .034], [.285, .21], [.271, .32],
      [.224, .439], [.245, .456], [.235, .478], [.197, .478], [.191, .435]], 20)
    .set('#397588', .23, .16).tor(0, .406, 0, .24, .009, 4, 20)
    .set('#392f25', .93).cyl(0, .433, 0, .198, .024, 16);
  for (let i = 0; i < 13; i++) {
    const a = i * 2.4, u = Math.cos(a), v = Math.sin(a), r = .08 + .17 * (i % 5) / 4;
    const y = .93 - r * 1.16 + .059 * Math.sin(i * 3.75);
    g.set('#465134').bar([.064 * u, .438, .064 * v], [r * u, y, r * v], .011, 4)
      .set(i % 3 ? '#4e632c' : '#789040').sph(r * u, y, r * v, .088, 6, 4, 1.25);
    if (i % 3 === 2) g.set('#ac6951').sph(r * u, y + .104, r * v, .033, 5, 3);
  }
  g.pop();
}

export function marketFinish(g, s, ground, random) {
  if (s.sign === 'w1') {
    for (const x of [-9.68, -4.71, -.48, 3.94, 8.19]) {
      iron(g).box(x, 4.48, .402, .32, .73, .114)
        .box(x, 4.89, .443, .421, .12, .21);
    }
    for (const x of [-9.62, -7.18, -3.76]) basket(g, x, ground(x, 4.04));
    // The northern tables are enclosed by steel planters.
    for (let i = 0; i < 10; i++) {
      const x = -.86 + i * 1.12, y = ground(x, 4.04);
      g.set('#2f3336', .82, .14).box(x, y + .477, 4.037, 1.064, .99, .432);
      g.set('#1c1813').box(x, y + .989, 4.041, .991, .047, .35);
      for (let j = -2; j <= 2; j++) {
        g.set(j % 2 ? '#37452f' : '#4a5636', .89)
          .sph(x + j * .183, y + 1.065, 4.014 + .067 * Math.sin(i + j), .161, 5, 3);
      }
    }
  } else if (s.sign === 'e14') {
    blade(g, -3.499, 3.61, 1.04, .626);
  } else if (s.sign === 'e15') {
    glazedPot(g, ground);
    for (const x of [-6.78, -5.39, -2.33, -.68, 1.02, 2.79]) basket(g, x, ground(x, 4.04));
    g.set(stone, .87, 0, 0, 15).box(0, 5.386, .408, 15.653, .721, .108);
    for (const d of sides) {
      g.push(d * 5.693, 5.4, .489, 0, 0, Math.PI / 4)
        .set('#c6b695').box(0, 0, 0, .235, .235, .062).pop();
    }
    // Each story has four pairs, with limestone blocks in the brick
    // reveals. Keep the fifth random finish sample on each story for
    // the quoins, so later patios and the grove retain their seeds.
    for (const [y, h, w] of s.f) {
      g.set(random() < .5 ? '#b3aba1' : '#aea89b', .87, 0, 0, 15);
      for (let j = 0; j < 4; j++) for (const d of sides) {
        const x = (j - 1.5) * 3.73;
        g.box(x + d * (w / 2 + .115), y + h - .162, .365, .22, .315, .035);
      }
    }
    for (let j = -2; j <= 2; j++) {
      const x = j * 3.73;
      iron(g).box(x, 6.451, .473, .172, .281, .069)
        .box(x, 6.49, .532, .073, .072, .132)
        .cyl(x, 6.61, .609, .074, .233, 8);
    }
    blade(g, 7.18, 4.23, .989, 1.19);
  }
}

export function marketLettering(mesh, fronts) {
  function face(id, name, x, y, z, w, h, mat, blade = false) {
    const s = fronts.find(f => f.sign === id);
    for (const d of blade ? sides : [0]) {
      const a = x + d * .028;
      const m = new T.Mesh(new T.PlaneGeometry(w, h), mat);
      m.position.set(s.m[0] + s.dx * a - s.dz * z, s.y + y, s.m[1] + s.dz * a + s.dx * z);
      m.rotation.y = Math.atan2(-s.dz, s.dx) + d * Math.PI / 2;
      m.name = name;
      m.receiveShadow = true;
      mesh.add(m);
    }
  }
  const four = paintSign(1616, 106, stone, p => {
    const letters = 'FOUR MARKET SQUARE';
    p.font = 'bold 58px sans-serif';
    p.shadowColor = '#594c39'; p.shadowBlur = 4; p.shadowOffsetX = 3; p.shadowOffsetY = 4;
    p.fillStyle = '#e0cfb4';
    for (let i = 0; i < letters.length; i++) p.fillText(letters[i], 808 + (i - 8.5) * 87, 49);
  }, .1);
  face('e15', 'four_market_square', 0, 5.394, .468, 9.42, .615, four);
  const cafe = paintSign(374, 224, '#d0bc9b', p => {
    p.fillStyle = '#c88d47'; p.beginPath(); p.arc(187, 112, 109, 0, Math.PI * 2); p.fill();
    p.fillStyle = '#512920'; p.font = 'bold 99px sans-serif'; p.fillText('CAFÉ4', 187, 116, 352);
  }, .9);
  face('e14', 'cafe_4', -3.499, 3.61, .984, 1.04, .626, cafe, true);
  const directory = paintSign(377, 454, black, p => {
    p.fillStyle = '#eeeeec';
    for (const y of [111, 226, 341]) p.fillRect(0, y, 377, 5);
    p.font = '31px sans-serif'; p.fillText('knoxville', 221, 29);
    p.font = '60px sans-serif'; p.fillText('fellows', 180, 72);
    p.font = '42px sans-serif'; p.fillText('C R O S S I N G S', 188, 162, 336);
    p.beginPath();
    for (let i = 21; i < 355; i++) p.lineTo(i, 197 + 5 * Math.sin(i * .166));
    p.lineWidth = 4; p.strokeStyle = '#eeeeec'; p.stroke();
    p.font = 'bold 49px sans-serif'; p.fillText("Petro's", 188, 271);
    p.font = '32px sans-serif'; p.fillText('chili & chips', 188, 311);
    p.font = 'bold 55px sans-serif'; p.fillText('WTS', 188, 403);
  }, .1);
  face('e15', 'four_market_directory', 7.18, 4.23, .958, .989, 1.19, directory, true);
  const honey = paintSign(1600, 139, '#19191a', p => {
    p.fillStyle = '#e5e2d9'; p.font = 'bold 94px sans-serif'; p.fillText('TUPELO HONEY', 403, 71, 752);
    p.font = 'bold 49px sans-serif'; p.fillText('SOUTHERN KITCHEN & BAR', 1201, 73, 758);
  }, .31);
  face('w1', 'tupelo_honey', -7.811, 4.414, .472, 4.397, .381, honey);
  const royale = paintSign(836, 129, '#312e2b', p => {
    p.font = 'italic bold 96px Georgia, serif'; p.fillStyle = '#ffdd97'; p.fillText('Oliver', 212, 62);
    p.fillStyle = '#45bce2'; p.font = '86px sans-serif'; p.fillText('ROYALE', 606, 66);
  }, 1.54);
  face('w1', 'oliver_royale', 6.41, 4.442, .473, 3.44, .529, royale);
}

// Along the south grove, project a broken tree line into the glazing.
// Evaluate in the reflected view so forks continue between panes as
// the eye moves. The nearest crown reaches over the cafe's awning.
export const marketGlass = `
 if(vK.x<0.){
   bool east=N.x<0.;
   if(up>.5 || vR.y>B.y-1.65){
     vec3 hit=vQ+rf*min((east?6.3:11.)/d.z,58.);
     vec2 p=vec2(dot(hit.xz-vec2(100.,-223.),vec2(.411,.912)),hit.y-36.7);
     float fw=clamp(fwidth(p.x)+fwidth(p.y),.018,1.);
     float fork=mod(p.x+.29*sin(p.y*1.35)+4.25,8.5)-4.25;
     float branch=min(abs(fork-.67*(p.y-4.)),abs(fork+.85*(p.y-5.7)));
     float frame=smoothstep(.034,.079+fw,branch);
     float edge=abs(p.y-9.1)*.124+abs(fork)*.042;
     float clusters=vn(p*.91)*.48+vn(p*4.7)*.32+vn(p*13.)*.2;
     float sky=smoothstep(.4-fw*.23,.53+fw*.23,clusters+edge*.45-.216);
     float through=mix(sky*frame,1.,smoothstep(.66,1.,edge));
     vec3 hue=mix(uHor,uCloud,east?.143:.042);
     vec3 leaf=vec3(.047,.061,.049)*(.52+clusters);
     rc=mix(leaf,hue,through)*dy;
     fz=mix(.51,.78,1.-d.z)*(1.-.72*uNight);
     if(!east && up<.5){
       vec2 block=abs(fract(vR.xy/.152)-.5);
       float seam=smoothstep(.433,.495,max(block.x,block.y));
       rc=mix(rc*.25,hue*.21,.44)*(1.-seam*.57);
       fz*=.66;
     }
   } else {
     // A room at grazing angles is mostly its side wall. Pick up the
     // brick, pendant shades and chairs on the near side of the glass.
     vec2 w=vec2(t==tt.z?h.x:h.z,h.y);
     float panel=fract(w.x*.661+.189);
     float arch=step(panel,.87)*step(.1,panel)*step(.89,w.y)*step(w.y,2.156);
     float strip=step(abs(panel-.516),.016);
     float pattern=h21(floor(w*vec2(3.86,9.44)));
     rad*=.44+.39*pattern;
     rad+=vec3(.049,.021,.007)*(.11+smoothstep(.6,1.65,w.y)*(.21+.5*pattern));
     rad=mix(rad,vec3(.003,.004,.006),arch*(.8+strip*.13));
     vec2 q=vR.xy+d.xy*(.543/d.z);
     float dx=abs(fract(q.x/1.487)-.5)*1.487;
     float r=length(vec2(dx,q.y-2.28));
     vec3 amber=vec3(1.,.511,.168);
     float glow=1.-smoothstep(.034,.42,r);
     rad+=amber*(.152*glow*glow+1.05*(1.-smoothstep(.038,.073,r)));
     float seat=step(q.y,1.041)*step(dx,.184);
     float table=step(abs(q.y-.81),.029)*step(.288,dx);
     rad=mix(rad,amber*.217,table)*(1.-.78*seat);
     float candle=length(vec2(dx-.63,(q.y-.9)*.77));
     rad+=amber*(1.-smoothstep(.024,.059,candle))*.511;
     vec2 light=vec2(abs(fract((vR.x-d.x*.73/d.z)/.647)-.5)*.647,vR.y+d.y*.73/d.z-2.34);
     float spot=length(light);
     rad+=amber*(1.26*(1.-smoothstep(.025,.062,spot))+.16*(1.-smoothstep(.02,.195,spot)));
   }
 }
`;
