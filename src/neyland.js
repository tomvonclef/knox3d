// Neyland Stadium's end boards. All the heights here are from the field.
// The 2016 flight sees the river board and its header, but predates the
// shorter board tucked under the north roof and the terrace below it.
import * as T from 'three';
import { Geo, rng } from './common.js';
import { paintSign } from './signs.js';

const FRAME = '#24262c', STEEL = '#d5d4cb', ORANGE = '#f87918', WHITE = '#f0eee5';

function face(board, name, material, x, y, w, h, direction) {
  const mesh = new T.Mesh(new T.PlaneGeometry(w, h), material);
  mesh.name = name;
  mesh.position.set(x, y, 0);
  mesh.rotation.y = direction * Math.PI / 2;
  mesh.receiveShadow = true;
  board.add(mesh);
}

// A shared game display inside the bowl. The score is the same game
// already shown in the model, with the Tennessee ribbon below the video.
function screen() {
  return paintSign(1152, 360, '#18191f', p => {
    p.fillStyle = WHITE; p.font = 'bold 47px sans-serif';
    p.fillText('HOME', 238, 51); p.fillText('GUEST', 914, 51); p.fillText('4TH', 576, 51);
    p.fillStyle = '#ffbd69'; p.font = 'bold 191px sans-serif';
    p.fillText('52', 238, 184); p.fillText('49', 914, 184);
    p.font = 'bold 86px sans-serif'; p.fillText('0:02', 576, 176);
    p.fillStyle = ORANGE; p.fillRect(0, 262, 1152, 98);
    p.fillStyle = WHITE; p.font = '900 88px sans-serif'; p.fillText('TENNESSEE', 576, 318, 605);
  }, 2.3);
}

export function neylandBoards(put, gnd) {
  const video = screen(), south = new Geo();
  // Two legs support a transverse tube, with the eight uprights above.
  south.set(STEEL, .52, .34, 0, 5).cyl(126.53, 34.67, 0, 1.1, 37.8, 14, 1, Math.PI / 2);
  for (const s of [-1, 1]) {
    const z = 11.72 * s, foot = gnd(126.53, z) - 1.2;
    south.cyl(126.53, (foot + 34.65) / 2, z, .97, 34.65 - foot, 14)
      .bar([126.53, 21.2, z], [126.53, 34.6, s * 3.1], .2, 8)
      .bar([126.53, 21.2, z], [126.53, 34.6, s * 17.6], .2, 8);
    for (const t of [1.24, 3.91, 6.5, 15.89]) {
      const r = t < 6 ? .575 : .71;
      south.cyl(126.42, 39.1, s * t, r, 9.06, 10)
        .box(126.53, 35.73, s * t, 2.2, .15, 1.91)
        .bar([126.53, 35.54, s * t], [123.91, 44.2, s * t], .118, 6);
    }
  }
  // Measurements along the field put the screen at 123.4 m, the
  // river-facing frame at 126.8 and the top of the name at 59.5.
  south.set(FRAME, .57, .27, 0, 5).box(125.1, 50.39, 0, 3.4, 13.52, 39.96)
    .box(125.12, 58.31, 0, 2.41, 2.34, 27.62);
  for (const s of [-1, 1]) {
    for (const z of [20.01, 22.45]) {
      for (const x of [123.49, 126.68]) south.box(x, 50.39, s * z, .137, 13.49, .15);
      for (const h of [43.7, 47.61, 57.12]) south.box(125.1, h, s * z, 3.28, .154, .17);
    }
    for (const x of [123.52, 126.79]) {
      for (const h of [43.72, 47.61, 57.12]) south.box(x, h, s * 21.23, .16, .135, 2.59);
      for (const z of [19.97, 22.49]) {
        south.bar([x, 43.76, s * z], [x, 47.6, s * (42.46 - z)], .074)
          .bar([x, 47.6, s * z], [x, 57.1, s * (42.46 - z)], .069);
      }
    }
    for (let i = 0; i < 11; i++) south.box(125.81, 48.15 + i * .81, s * 21.02, 1.23, .755, 1.62);
  }
  for (const z of [-16.7, -7.47, -3.84, 3.84, 7.47, 16.7]) {
    south.set(STEEL, .58, .31).box(126.24, 57.2, z, 3.31, .114, .153)
      .box(127.81, 57.1, z, .38, .267, .49);
  }
  const board = put(south);
  board.name = 'neyland_south_board';
  face(board, 'south_video', video, 123.35, 50.39, 38.92, 12.48, -1);
  face(board, 'home_of_the_vols', riverSide(), 126.85, 50.39, 39.83, 13.47, 1);
  const header = paintSign(1248, 110, FRAME, p => {
    p.strokeStyle = WHITE; p.fillStyle = ORANGE; p.lineWidth = 4; p.letterSpacing = '9px';
    p.font = '900 85px Georgia, serif';
    for (const [text, x] of [['NEYLAND', 298], ['STADIUM', 954]]) {
      p.strokeText(text, x, 61, 493); p.fillText(text, x, 61, 493);
    }
    p.font = '900 132px Georgia, serif';
    p.strokeText('T', 628, 65); p.fillText('T', 628, 65);
  }, .59);
  for (const s of [-1, 1]) face(board, 'neyland_stadium', header, 125.12 + s * 1.25, 58.36, 27.56, 2.15, s);

  const north = new Geo();
  north.set('#8d8882', .87, 0, 0, 15).box(-106.51, 24.98, 0, 14.17, .62, 44.67);
  north.set(FRAME).box(-107.94, 36.84, 0, 1.67, 10.37, 36.66)
    .box(-111.61, 28.23, 0, 1.54, 6.23, 43.56)
    .box(-108.49, 30.78, 0, 5.96, 1.56, 28.26);
  for (const z of [-17.7, -11.6, 0, 11.6, 17.7]) north.box(-107.96, 28.57, z, .48, 6.75, .51);
  for (const s of [-1, 1]) {
    north.box(-107.9, 36.9, s * 19.9, .62, 8.67, 2.47);
    for (let i = 0; i < 6; i++) {
      const z = s * (1.79 + i * 3.59);
      north.set(STEEL, .34, .53).cyl(-101.75, 25.78, z, .053, 1, 6)
        .cyl(-101.75, 26.24, z, .58, .081, 10);
    }
  }
  const terrace = put(north);
  terrace.name = 'neyland_north_terrace';
  face(terrace, 'north_video', video, -107.05, 36.84, 36.4, 10.12, 1);
  const bar = paintSign(1200, 62, FRAME, p => {
    p.fillStyle = WHITE; p.font = 'bold 49px sans-serif';
    p.fillText('YEE-HAW BREWING CO.    OLE SMOKY MOONSHINE', 600, 31, 1130);
  }, .94);
  face(terrace, 'north_terrace', bar, -105.46, 30.78, 27.97, 1.37, 1);
}

// Original silhouettes stand in for the three photographic panels facing
// the river. The jersey numbers and sponsor lettering are visible in 2026.
function riverSide() {
  return paintSign(1440, 480, '#1c1d21', p => {
    const r = rng(1021);
    const oval = (x, y, w, h, c) => {
      p.fillStyle = c; p.beginPath(); p.ellipse(x, y, w, h, 0, 0, 2 * Math.PI); p.fill();
    };
    for (let i = -1; i <= 1; i++) {
      const x = 720 + 429 * i;
      p.save(); p.beginPath(); p.rect(x - 181, 29, 362, 365); p.clip();
      p.fillStyle = i ? '#969fa4' : '#e88a35'; p.fillRect(x - 181, 29, 362, 365);
      for (let j = 0; j < 185; j++) oval(x - 182 + 364 * r(), 29 + r() * 365, 7 + r() * 24, 7 + r() * 17, 'rgba(244,241,233,.16)');
      if (i) {
        const n = x + 18 * i;
        oval(n, 377, 98, 92, '#c6c7c3');
        for (const s of [-1, 1]) {
          oval(n + 87 * s, 243, 32, 87, '#60483c');
          oval(n + 72 * s, 190, 45, 50, '#d26627');
        }
        oval(n, 228, 91, 110, '#e57528');
        oval(x, 109, 54, 60, WHITE);
        oval(x + 7, 132, 44, 37, '#4c4139');
        p.fillStyle = ORANGE; p.fillRect(x - 6, 50, 12, 46);
        p.fillStyle = WHITE; p.fillRect(x - 40, 137, 94, 6);
        p.font = '900 89px sans-serif'; p.fillText(i < 0 ? '27' : '8', n, 239);
      } else {
        oval(x, 328, 107, 182, '#d4d0bf'); oval(x, 99, 54, 52, '#44372c');
        oval(x + 6, 122, 48, 53, '#977461'); oval(x - 13, 289, 120, 27, '#a78a73');
        p.fillStyle = '#47433d'; p.fillRect(x - 36, 182, 8, 96);
      }
      p.fillStyle = WHITE; p.font = 'bold 24px sans-serif';
      p.fillText(['FIRST HORIZON', 'Pilot', 'FOOD CITY'][i + 1], x + (i < 0 ? -99 : 102), 365, 144);
      p.restore();
    }
    p.fillStyle = WHITE; p.font = '900 71px Georgia, serif'; p.letterSpacing = '11px';
    p.fillText('HOME OF THE VOLS', 720, 445, 901);
  }, .15);
}
