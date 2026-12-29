// The lettering on the Rotary Centennial Sculpture's pedestal and on the
// park's round dedication stone, read in the 2019 photographs. One picture
// holds all of it. Coordinates are the park's u and v.
import * as T from 'three';
import { grade } from './krutchGround.js';
import { MONUMENT, PEDESTAL, STONE } from './krutchFixtures.js';
import { paintSign } from './signs.js';

const LIMESTONE = '#cdc6b7', INK = '#2b2723';
// Rotary's wheel: 24 teeth, six spokes and a hub with its keyway
function wheel(p, x, y, r) {
  p.save(); p.translate(x, y); p.strokeStyle = INK; p.lineWidth = r * .045; p.lineJoin = 'round';
  p.beginPath();
  for (let i = 0; i < 24; i++) for (const [t, k] of [[-.32, .86], [-.17, 1], [.17, 1], [.32, .86]]) {
    const a = (i + t) * Math.PI / 12;
    p.lineTo(Math.cos(a) * k * r, Math.sin(a) * k * r);
  }
  p.closePath(); p.stroke();
  for (const k of [.77, .53, .2, .11]) { p.beginPath(); p.arc(0, 0, r * k, 0, Math.PI * 2); p.stroke(); }
  for (let i = 0; i < 6; i++) {
    const a = i * Math.PI / 3 + Math.PI / 6, at = (k, t) => [Math.cos(a + t) * k * r, Math.sin(a + t) * k * r];
    p.beginPath(); p.moveTo(...at(.46, -.36)); p.lineTo(...at(.46, .36)); p.lineTo(...at(.25, .16)); p.lineTo(...at(.25, -.16)); p.closePath(); p.stroke();
  }
  p.fillStyle = INK; p.font = `bold ${r * .15}px sans-serif`;
  const round = (text, a, step, flip) => Array.from(text).forEach((c, i) => {
    const t = a + (i - (text.length - 1) / 2) * step;
    p.save(); p.rotate(t); p.translate(0, flip * -.65 * r); p.fillText(c, 0, 0); p.restore();
  });
  round('ROTARY', 0, .19, 1); round('INTERNATIONAL', 0, -.16, -1);
  p.restore();
}

// Rows of [text, size, extra space above, style], centered on x
function rows(p, x, y, lines) {
  p.fillStyle = INK;
  for (const [text, size, gap = 0, style = 'bold'] of lines) {
    y += gap + size * .6; p.font = `${style} ${size}px "Times New Roman", Tinos, "Liberation Serif", serif`;
    p.fillText(text, x, y); y += size * .6;
  }
}

export const SHEET = [2048, 1536];
// [left, top, right, bottom] in the picture
const FRONT = [0, 0, 1024, 720], BACK = [1024, 0, 2048, 720], CAP = [0, 760, 1024, 930], DISC = [1100, 760, 1860, 1520];

function paint(p) {
  p.fillStyle = LIMESTONE; p.fillRect(0, 0, 2048, 940);
  rows(p, 512, 24, [['Rotary Centennial Sculpture', 38, 0, 'italic bold'],
    ...["honors Rotary International's", 'commitment to the children of the world', 'as exemplified by three outstanding', 'Rotary District 6780 leaders,',
      'William T. Sergeant, who headed', "Rotary's Global Polio Eradication Campaign,", 'and past Rotary International Presidents James Bomar and',
      'James Lacy who championed serving all children.', 'These three Tennesseans are global volunteer leaders', "who personify Rotary International's motto,"].map((t, i) => [t, 25, i ? 0 : 4]),
    ['Service Above Self', 38, 6, 'italic bold'],
    ['Presented to the City of Knoxville on April 22, 2005', 15, 6], ['to inspire future generations to make their lives make a difference', 15],
    ...['Rotary Club of Knoxville - 1915', 'Rotary Club of Oak Ridge - 1946', 'South Knoxville Rotary - 1951', 'West Knoxville Rotary - 1960', 'North Knoxville Rotary - 1977',
      'Knoxville Volunteer Rotary Club - 1986', 'Knoxville Breakfast Rotary - 1987'].map((t, i) => [t, 19.5, i ? 0 : 4])]);
  wheel(p, 1536, 190, 78);
  rows(p, 1536, 300, [['The Ideal of Rotary', 38, 0, 'small-caps bold'], ['Rotary is an organization of business and professional persons united', 27, 2],
    ['worldwide who provide humanitarian service, encourage high ethical', 27], ['standards in all vocations, and help build goodwill and peace in the world.', 27]]);
  wheel(p, 512, 845, 66);
  p.font = 'bold 58px "Times New Roman", Tinos, "Liberation Serif", serif'; p.fillStyle = INK;
  p.fillText('1905', 352, 845); p.fillText('2005', 672, 845);
  // The dedication stone. The long text in its panel is its author's, so
  // only the panel is drawn.
  const x = 1480, y = 1140, r = 380;
  p.fillStyle = '#857270'; p.beginPath(); p.arc(x, y, r + 6, 0, Math.PI * 2); p.fill();
  p.fillStyle = '#8d7a78'; p.beginPath(); p.arc(x, y, r * .85, 0, Math.PI * 2); p.fill();
  p.strokeStyle = '#3d3533'; p.lineWidth = 4;
  for (const k of [.87, .84]) { p.beginPath(); p.arc(x, y, r * k, 0, Math.PI * 2); p.stroke(); }
  p.strokeRect(x - 205, y - 175, 410, 330);
  for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { p.beginPath(); p.moveTo(x + a * 205, y + (b < 0 ? -175 : 155)); p.lineTo(x + a * 236, y + b * 222); p.stroke(); }
  p.fillStyle = '#2e2726';
  p.font = 'bold 62px "Times New Roman", Tinos, "Liberation Serif", serif'; p.fillText('Krutch Park', x, y - 222);
  p.font = '52px "Times New Roman", Tinos, "Liberation Serif", serif'; p.fillText('Charles E. Krutch', x, y + 203); p.fillText('1887-1981', x, y + 256);
}

export function letteringGeometry(W) {
  const P = [], N = [], U = [], [u, v, turn] = MONUMENT, foot = grade(W, u, v);
  const push = (p, n, [x, y]) => { P.push(...p); N.push(...n); U.push(x / SHEET[0], 1 - y / SHEET[1]); };
  // A panel d out from the middle, on the side that is k quarter turns round
  const face = (k, y, w, h, d, [l, t, r, b]) => {
    const a = k * Math.PI / 2 - turn, c = Math.cos(a), s = Math.sin(a);
    for (const [i, j] of [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]])
      push([u + c * i * w / 2 + s * d, y + j * h / 2, v - s * i * w / 2 + c * d], [s, 0, c], [i < 0 ? l : r, j < 0 ? b : t]);
  };
  const { side, top } = PEDESTAL, high = top - .71 - foot, middle = (foot + .25 + top - .26) / 2;
  for (const [k, area] of [[0, FRONT], [2, BACK]]) face(k, middle, 1.02, high, (side - .11) / 2 + .006, area);
  face(0, top - .11, 1.2, .199, (side + .02) / 2 + .006, CAP);
  // Read from Gay Street: the top of the text points west.
  const [a, b, r] = STONE, [l, t, right, bottom] = DISC, at = (k, i) => {
    const q = i / 40 * Math.PI * 2, x = Math.cos(q) * k, z = Math.sin(q) * k, U0 = a + x * r, V0 = b + z * r;
    push([U0, grade(W, U0, V0) + .024, V0], [0, 1, 0], [(l + right) / 2 - z * 380, (t + bottom) / 2 + x * 380]);
  };
  for (let i = 0; i < 40; i++) {
    at(0, i); at(.5, i + 1); at(.5, i);
    at(.5, i); at(1, i + 1); at(1, i); at(.5, i); at(.5, i + 1); at(1, i + 1);
  }
  const g = new T.BufferGeometry();
  for (const [name, data, n] of [['position', P, 3], ['normal', N, 3], ['uv', U, 2]]) g.setAttribute(name, new T.Float32BufferAttribute(data, n));
  return g;
}

export function krutchLettering(W) {
  const material = paintSign(...SHEET, LIMESTONE, paint, 0);
  material.roughness = .8;
  const mesh = new T.Mesh(letteringGeometry(W), material);
  mesh.name = 'krutch_park_lettering';
  mesh.receiveShadow = true;
  return mesh;
}
