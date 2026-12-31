// Signs and flags on Central at the tracks, drawn in code from the owner's
// December 28, 2026 photographs. They share one canvas and one mesh, so that
// they cost a single draw call. The logos belong to their owners (LICENSE.md).
import * as T from 'three';
import { paintSign } from './signs.js';
import { powerT } from './depotLogos.js';

const TAU = Math.PI * 2, SANS = '"Avenir Next", "Century Gothic", Futura, "Trebuchet MS", sans-serif', PLAIN = '"Helvetica Neue", Arial, sans-serif';
const disc = (p, x, y, r, c) => { p.fillStyle = c; p.beginPath(); p.arc(x, y, r, 0, TAU); p.fill(); };
const bar = (p, c, x, y, w, h) => { p.fillStyle = c; p.fillRect(x, y, w, h); };
const say = (p, t, x, y, font, c, w) => { p.fillStyle = c; p.font = font; w ? p.fillText(t, x, y, w) : p.fillText(t, x, y); };
const line = (p, c, w, ...q) => { p.strokeStyle = c; p.lineWidth = w; p.lineCap = p.lineJoin = 'round'; p.beginPath(); p.moveTo(q[0], q[1]); for (let i = 2; i < q.length; i += 6) p.bezierCurveTo(...q.slice(i, i + 6)); p.stroke(); };

// Melting Pot: lower-case script with a pot and two curls of steam, 512 square.
function pot(p, ink, plate, lit) {
  bar(p, plate, 0, 0, 512, 512); if (lit) { for (const y of [58, 142]) for (let i = 0; i < 9; i++) { p.globalAlpha = .5; disc(p, 32 + i * 56, y, 15, '#ffffff'); disc(p, 32 + i * 56, y, 8, '#ffffff'); } p.globalAlpha = 1; bar(p, '#2a2224', 0, 0, 512, 6); bar(p, '#2a2224', 0, 506, 512, 6); bar(p, '#2a2224', 0, 0, 6, 512); bar(p, '#2a2224', 506, 0, 6, 512); }
  p.save(); p.translate(0, lit ? 0 : 0);
  // M with its long first stroke, then the round letters.
  line(p, ink, 17, 26, 262, 34, 226, 40, 200, 48, 188, 58, 214, 64, 232, 72, 246, 84, 230, 96, 206, 106, 188, 112, 214, 118, 240, 122, 258, 126, 268, 134, 272, 144, 262);
  p.lineCap = 'round'; line(p, ink, 15, 142, 234, 160, 232, 184, 232, 184, 216, 184, 196, 142, 198, 142, 234, 142, 270, 170, 274, 190, 260); line(p, ink, 15, 206, 184, 206, 210, 206, 240, 206, 262); line(p, ink, 15, 236, 186, 236, 216, 232, 262, 256, 260); line(p, ink, 13, 222, 208, 230, 208, 244, 208, 254, 208); line(p, ink, 15, 276, 212, 276, 230, 276, 246, 276, 262); disc(p, 276, 190, 9, ink);
  line(p, ink, 15, 298, 262, 298, 240, 298, 226, 298, 212, 306, 200, 334, 200, 336, 226, 336, 240, 336, 250, 336, 262); line(p, ink, 15, 396, 216, 388, 196, 352, 200, 354, 234, 354, 268, 390, 268, 396, 246, 396, 230, 396, 214, 396, 210, 398, 250, 400, 296, 362, 298);
  line(p, ink, 16, 176, 356, 176, 330, 176, 310, 176, 290, 216, 280, 226, 324, 178, 326); line(p, ink, 15, 268, 334, 268, 308, 230, 308, 230, 334, 230, 362, 268, 362, 268, 334); line(p, ink, 15, 296, 292, 296, 316, 294, 360, 314, 356); line(p, ink, 13, 284, 312, 292, 312, 304, 312, 314, 312); disc(p, 330, 356, 4, ink);
  p.fillStyle = ink; p.beginPath(); p.ellipse(414, 322, 52, 16, 0, 0, TAU); p.fill(); p.beginPath(); p.moveTo(364, 326); p.bezierCurveTo(368, 356, 460, 356, 464, 326); p.fill(); line(p, ink, 9, 460, 316, 470, 308, 474, 304, 480, 306);
  p.strokeStyle = plate; p.lineWidth = 3; for (const [a, b] of [[38, 10], [22, 5], [8, 2]]) { p.beginPath(); p.ellipse(414, 321, a, b, 0, 0, TAU); p.stroke(); }
  line(p, '#8d5b45', 7, 408, 312, 390, 288, 432, 276, 414, 246, 408, 236, 412, 226, 418, 218); line(p, '#b98a72', 4, 420, 300, 410, 284, 438, 270, 428, 250); p.restore();
}
// Fitness Studio One: a black shield with a barber's barbell, 448 by 700.
function fitness(p) {
  p.fillStyle = '#17171a'; p.beginPath(); p.moveTo(40, 66); p.bezierCurveTo(90, 60, 80, 22, 150, 26); p.lineTo(196, 26); p.bezierCurveTo(200, 0, 248, 0, 252, 26); p.lineTo(298, 26); p.bezierCurveTo(368, 22, 358, 60, 408, 66); p.bezierCurveTo(446, 76, 446, 110, 432, 170); p.bezierCurveTo(404, 300, 404, 420, 436, 560); p.bezierCurveTo(446, 610, 430, 626, 400, 632); p.bezierCurveTo(350, 640, 360, 672, 290, 674); p.lineTo(252, 674); p.bezierCurveTo(248, 700, 200, 700, 196, 674); p.lineTo(158, 674); p.bezierCurveTo(88, 672, 98, 640, 48, 632); p.bezierCurveTo(18, 626, 2, 610, 12, 560); p.bezierCurveTo(44, 420, 44, 300, 16, 170); p.bezierCurveTo(2, 110, 2, 76, 40, 66); p.fill();
  say(p, 'FITNESS', 224, 104, `300 38px ${SANS}`, '#8c8c90', 300); say(p, 'STUDIO.', 224, 164, `300 38px ${SANS}`, '#8c8c90', 290);
  const steel = '#b9babd'; disc(p, 224, 206, 12, steel); for (const [y, w] of [[218, 170], [246, 232], [508, 236], [536, 176]]) { p.fillStyle = steel; p.beginPath(); p.roundRect?.(224 - w / 2, y, w, 18, 8); p.fill(); } disc(p, 224, 574, 11, steel);
  p.fillStyle = steel; p.beginPath(); p.moveTo(100, 282); p.lineTo(348, 282); p.lineTo(348, 372); p.lineTo(332, 394); p.lineTo(348, 416); p.lineTo(348, 496); p.lineTo(100, 496); p.closePath(); p.fill(); say(p, 'ONE', 190, 322, `400 60px ${SANS}`, '#1c1c1f', 150);
  for (const y of [360, 436]) { bar(p, '#b3202c', 122, y, 168, 34); p.fillStyle = '#b3202c'; p.beginPath(); p.moveTo(282, y - 18); p.lineTo(306, y - 18); p.lineTo(306, y + 34); p.lineTo(282, y + 34); p.fill(); }
  say(p, 'FEEL. LOOK. PERFORM.', 224, 606, `300 20px ${SANS}`, '#87878c', 290); say(p, 'BETTER.', 224, 640, `400 20px ${SANS}`, '#a82630', 120);
}
function noParking(p, words) {
  bar(p, '#dcdcd6', 0, 0, 160, 256); p.strokeStyle = '#8c2a2e'; p.lineWidth = 5; p.strokeRect(6, 6, 148, 244); say(p, 'P', 80, 74, `800 96px ${PLAIN}`, '#1b1b1c'); p.strokeStyle = '#a8262c'; p.lineWidth = 13; p.beginPath(); p.arc(80, 72, 54, 0, TAU); p.stroke(); p.beginPath(); p.moveTo(42, 34); p.lineTo(118, 110); p.stroke();
  words.forEach((w, i) => say(p, w, 80, 162 + i * 34, `800 27px ${PLAIN}`, '#9b2a2f', 134));
}
function railroad(p) { bar(p, '#cfd0cb', 0, 0, 160, 256); say(p, 'NS', 80, 26, `italic 800 26px ${PLAIN}`, '#2a2b2d'); say(p, 'No', 80, 72, `800 46px ${PLAIN}`, '#1b1c1e'); say(p, 'Parking', 80, 124, `800 38px ${PLAIN}`, '#1b1c1e', 146); p.fillStyle = '#1b1c1e'; p.beginPath(); p.moveTo(38, 172); p.lineTo(68, 152); p.lineTo(68, 164); p.lineTo(122, 164); p.lineTo(122, 180); p.lineTo(68, 180); p.lineTo(68, 192); p.fill(); p.globalAlpha = .4; for (let i = 0; i < 4; i++) bar(p, '#6a6b69', 30, 208 + i * 10, 100, 4); p.globalAlpha = 1; }
function cocktails(p) {
  p.fillStyle = '#6fa3aa'; p.beginPath(); p.moveTo(8, 96); for (let i = 0; i < 4; i++) p.lineTo(150, 92 + i * 13); p.lineTo(120, 150); p.lineTo(26, 128); p.closePath(); p.fill(); p.beginPath(); p.moveTo(440, 96); p.lineTo(300, 92); p.lineTo(328, 150); p.lineTo(422, 128); p.closePath(); p.fill(); disc(p, 224, 160, 128, '#6fa3aa'); disc(p, 224, 160, 116, '#d6dcd4'); disc(p, 224, 160, 110, '#5e98a1'); disc(p, 224, 160, 72, '#d6dcd4'); disc(p, 224, 160, 67, '#27485c');
  const ring = (t, r, a0, a1, flip) => [...t].forEach((c, i) => { const a = a0 + (a1 - a0) * i / (t.length - 1); p.save(); p.translate(224 + r * Math.cos(a), 160 + r * Math.sin(a)); p.rotate(a + (flip ? -Math.PI / 2 : Math.PI / 2)); say(p, c, 0, 0, `800 32px ${PLAIN}`, '#e8ece4'); p.restore(); }); ring('FROZEN', 91, -2.5, -.64); ring('COCKTAILS', 91, 2.72, .42, true);
  p.fillStyle = '#cfd8d2'; p.beginPath(); p.moveTo(190, 122); p.lineTo(258, 122); p.bezierCurveTo(254, 168, 240, 186, 228, 192); p.lineTo(228, 206); p.lineTo(244, 212); p.lineTo(204, 212); p.lineTo(220, 206); p.lineTo(220, 192); p.bezierCurveTo(208, 186, 194, 168, 190, 122); p.fill(); line(p, '#cfd8d2', 5, 232, 122, 236, 110, 240, 104, 244, 98);
}
// Tennessee: three stars in a ringed blue disc on red, with a blue fly edge.
function tennessee(p) { bar(p, '#8b1f35', 0, 0, 512, 320); bar(p, '#c9ccd2', 462, 0, 14, 320); bar(p, '#1f2c55', 476, 0, 36, 320); disc(p, 238, 160, 104, '#c9ccd2'); disc(p, 238, 160, 94, '#1f2c55'); for (const a of [-1.9, .2, 2.3]) { p.save(); p.translate(238 + 48 * Math.cos(a), 160 + 48 * Math.sin(a)); p.rotate(a); p.fillStyle = '#d8dade'; p.beginPath(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 15 : 38, t = i * Math.PI / 5; p.lineTo(r * Math.sin(t), -r * Math.cos(t)); } p.fill(); p.restore(); } }
function crest(p) { bar(p, '#d9dadd', 0, 0, 512, 320); bar(p, '#9c2335', 0, 0, 512, 12); bar(p, '#222c4e', 0, 300, 512, 20); p.strokeStyle = '#22284a'; p.lineWidth = 9; p.beginPath(); p.moveTo(160, 40); p.lineTo(352, 40); p.lineTo(352, 210); p.bezierCurveTo(340, 262, 280, 276, 256, 290); p.bezierCurveTo(232, 276, 172, 262, 160, 210); p.closePath(); p.stroke(); p.save(); p.clip(); say(p, 'USA', 256, 86, `900 74px ${PLAIN}`, '#22284a', 160); for (let i = 0; i < 6; i++) bar(p, '#a62a3c', 176 + i * 30, 132, 15, 160); p.restore(); }
function titans(p) { bar(p, '#1d2f58', 0, 0, 512, 320); disc(p, 256, 160, 92, '#d3d7dd'); disc(p, 256, 160, 82, '#5b8fc4'); p.fillStyle = '#d3d7dd'; p.beginPath(); p.moveTo(196, 118); p.lineTo(318, 104); p.lineTo(300, 138); p.lineTo(270, 140); p.lineTo(262, 232); p.lineTo(238, 200); p.lineTo(236, 144); p.lineTo(206, 148); p.fill(); }
function tag(p) { // Loose capitals down the cabinet, lying on their right side.
  const c = '#c9cdcc'; p.save(); p.translate(112, 192); p.rotate(Math.PI / 2); p.transform(1, 0, -.35, 1, 0, 0);
  disc(p, -176, 0, 9, c); line(p, c, 13, -100, -52, -128, -70, -160, -48, -146, -18, -132, 8, -108, 10, -112, 34, -116, 58, -146, 60, -160, 44); p.strokeStyle = c; p.lineWidth = 12; p.beginPath(); for (const [i, [x, y]] of [[-82, 56], [-66, -48], [-44, 22], [-22, -48], [-10, 56]].entries()) i ? p.lineTo(x, y) : p.moveTo(x, y); p.stroke();
  p.beginPath(); p.ellipse(46, 4, 34, 52, .2, 0, TAU); p.stroke(); p.lineWidth = 9; p.beginPath(); p.moveTo(14, 44); p.lineTo(78, -40); p.stroke(); p.lineWidth = 12; for (const [a, b, d, e] of [[96, -50, 148, 56], [150, -52, 92, 58], [100, 2, 142, 0]]) { p.beginPath(); p.moveTo(a, b); p.lineTo(d, e); p.stroke(); } disc(p, 178, 6, 9, c); p.restore(); }
function eleven(p) { bar(p, '#1a1b1d', 0, 0, 128, 128); say(p, 'FITNESS', 64, 20, `400 20px ${SANS}`, '#a9a9ab', 100); for (const x of [62, 86]) bar(p, '#a3262c', x, 40, 15, 72); p.save(); p.translate(40, 78); p.rotate(-Math.PI / 2); say(p, 'ONE', 0, 0, `500 30px ${SANS}`, '#b9b9bb'); p.restore(); }

// The lit shop on the ground floor of the Coca-Cola building, as it shows
// through its doors and windows at night: drapes, beads, a lamp, notices on
// the door and a counter.
function shop(p) {
  const wash = p.createLinearGradient(0, 0, 0, 384); wash.addColorStop(0, '#6e5b57'); wash.addColorStop(.45, '#a5958a'); wash.addColorStop(1, '#83756a'); bar(p, wash, 0, 0, 576, 384);
  // Shelves and what is on them, dim at the right end.
  for (const [x, y, w, h, c] of [[0, 200, 150, 150, '#8f8276'], [18, 214, 40, 60, '#b9aa9a'], [64, 226, 34, 48, '#77645f'], [104, 210, 40, 66, '#c3b6a5'], [10, 292, 130, 12, '#6c5a50'], [24, 304, 46, 50, '#a08d7e'], [84, 306, 52, 50, '#cfc4b4'], [196, 296, 180, 88, '#94877a'], [196, 290, 180, 8, '#c9bdac'], [398, 0, 178, 384, '#4c4a48'], [420, 196, 40, 130, '#5d5a56'], [500, 210, 52, 120, '#656159']]) bar(p, c, x, y, w, h);
  for (let y = 14; y < 160; y += 11) bar(p, '#7c8078', 412, y, 150, 5);
  // Swagged pink drapes along the transoms.
  for (let i = 0; i < 5; i++) { p.fillStyle = i % 2 ? '#b77f8d' : '#c792a0'; p.beginPath(); p.moveTo(130 + i * 54, 96); p.quadraticCurveTo(158 + i * 54, 168, 186 + i * 54, 96); p.quadraticCurveTo(158 + i * 54, 122, 130 + i * 54, 96); p.fill(); } line(p, '#8d5a6a', 6, 126, 96, 220, 88, 320, 88, 404, 96); bar(p, '#d5ccba', 236, 92, 100, 30); for (let i = 0; i < 4; i++) bar(p, '#8a7f72', 246, 98 + i * 6, 80 - i * 9, 2);
  // Beads, leaves and a pendant lamp in the first window.
  for (const [x, c, s] of [[58, '#c24a8e', 0], [76, '#a63a7c', 1], [92, '#5a8a5e', 2], [36, '#d06aa4', 3], [70, '#c24a8e', 9]]) for (let i = 0; i < 17; i++) disc(p, x + Math.sin(i * .9 + s) * 7, (s === 9 ? 196 : 18) + i * 8, 4, c); disc(p, 92, 128, 30, 'rgba(255,238,205,.5)'); disc(p, 92, 126, 17, '#fff6e2');
  // Notices taped inside the door, and a bottle on the sill.
  for (const [x, y, w, h, a] of [[206, 196, 44, 58, -.1], [252, 212, 34, 44, .12], [212, 254, 36, 30, .06], [318, 204, 50, 66, .03]]) { p.save(); p.translate(x + w / 2, y + h / 2); p.rotate(a); bar(p, '#f1ece0', -w / 2, -h / 2, w, h); for (let i = 0; i < 5; i++) bar(p, '#9b948a', -w / 2 + 5, -h / 2 + 7 + i * h / 6, w * (.75 - (i % 3) * .15), 2); p.restore(); } bar(p, '#5d9a8c', 262, 272, 12, 30); bar(p, '#7fc0b0', 265, 262, 6, 12);
  for (let i = 0; i < 26; i++) line(p, ['#c9a3b0', '#e2d8c8', '#8fae93'][i % 3], 2, 8 + (i * 47) % 130, 190 + (i * 31) % 60, 14 + (i * 47) % 130, 214 + (i * 31) % 60, 2 + (i * 47) % 130, 236 + (i * 31) % 60, 10 + (i * 47) % 130, 262 + (i * 31) % 60);
}

// Every drawing with its place on the shared canvas: x, y, w, h.
export const ART = { pot: [0, 0, 512, 512, p => pot(p, '#18161a', '#dfe2ea', true)], fitness: [512, 0, 448, 700, fitness], cocktails: [960, 0, 448, 320, cocktails], tennessee: [960, 320, 512, 320, tennessee], crest: [1472, 320, 512, 320, crest], titans: [0, 704, 512, 320, titans], power: [1472, 0, 512, 320, p => { bar(p, '#e2701f', 0, 0, 512, 320); p.save(); p.translate(96, 320); p.rotate(-Math.PI / 2); p.scale(2.66, 1.6); powerT(p); p.restore(); }], towing: [512, 704, 160, 256, p => noParking(p, ['TOWING', 'ENFORCED'])], anytime: [672, 704, 160, 256, p => noParking(p, ['ANYTIME', 'TOW ZONE'])], railroad: [832, 704, 160, 256, railroad], tag: [992, 640, 224, 384, tag], shop: [1472, 640, 576, 384, shop], eleven: [1408, 0, 64, 64, p => { p.scale(.5, .5); eleven(p); }], back: [1408, 64, 64, 64, p => bar(p, '#8f9290', 0, 0, 64, 64)], ahead: [1216, 640, 256, 256, p => { bar(p, '#d79a1c', 0, 0, 256, 256); p.strokeStyle = '#1b1a17'; p.lineWidth = 7; p.strokeRect(12, 12, 232, 232); p.translate(128, 128); p.rotate(Math.PI / 4); p.fillStyle = '#1b1a17'; p.beginPath(); p.moveTo(0, -112); p.lineTo(44, -62); p.lineTo(17, -62); p.lineTo(17, -26); p.lineTo(-17, -26); p.lineTo(-17, -62); p.lineTo(-44, -62); p.fill(); p.fillStyle = '#e4e0d6'; p.beginPath(); for (const k of [0]) for (let i = 0; i < 8; i++) { const a = Math.PI / 8 + i * Math.PI / 4; p.lineTo(60 * Math.cos(a), 34 + 60 * Math.sin(a)); } p.fill(); p.fillStyle = '#9f2229'; p.beginPath(); for (let i = 0; i < 8; i++) { const a = Math.PI / 8 + i * Math.PI / 4; p.lineTo(54 * Math.cos(a), 34 + 54 * Math.sin(a)); } p.fill(); }] };
const SHEET = [2048, 1024];

// Collects panels in map coordinates and returns one mesh.
export class Boards {
  p = []; uv = []; n = [];
  // A panel seen from its front: corners top left, top right, bottom right,
  // bottom left. Two sides print the art the right way round on both.
  panel(id, tl, tr, br, bl, both) { this.cloth(id, (u, v) => [0, 1, 2].map(i => (tl[i] * (1 - u) + tr[i] * u) * (1 - v) + (bl[i] * (1 - u) + br[i] * u) * v), 1, 1); if (both) this.panel(id, tr, tl, bl, br); return this; }
  // Every face shows from its front only, here and in the converted city, so
  // that no lettering reads backwards. A flag has a back: the same dye seen through.
  flag(id, at, nu, nv) { return this.cloth(id, at, nu, nv).cloth(id, at, nu, nv, true); }
  cloth(id, at, nu, nv, back) {
    const [x, y, w, h] = ART[id], U = u => (x + 1 + (w - 2) * u) / SHEET[0], V = v => 1 - (y + 1 + (h - 2) * v) / SHEET[1];
    for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const q = [[i, j], [i, j + 1], [i + 1, j + 1], [i + 1, j]].map(([a, b]) => [a / nu, b / nv]); for (const k of back ? [0, 2, 1, 0, 3, 2] : [0, 1, 2, 0, 2, 3]) { this.p.push(...at(...q[k])); this.uv.push(U(q[k][0]), V(q[k][1])); } }
    return this;
  }
  mesh() {
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(this.p, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(this.uv, 2)); g.computeVertexNormals();
    const mat = paintSign(...SHEET, 'rgba(0,0,0,0)', p => { p.clearRect(0, 0, ...SHEET); for (const [x, y, w, h, draw] of Object.values(ART)) { p.save(); p.beginPath(); p.rect(x, y, w, h); p.clip(); p.translate(x, y); p.textAlign = 'center'; p.textBaseline = 'middle'; draw(p); p.restore(); } },
      // Lit after dark: the box sign over the Melting Pot’s door and the shop.
      'totalEmissiveRadiance += diffuseColor.rgb * (uNight * (vMapUv.x < .25 && vMapUv.y > .5 ? 1.5 : vMapUv.x > .719 && vMapUv.y < .375 ? .8 : .06));', .2);
    mat.alphaTest = .5; mat.userData.bakeNight = true; const m = new T.Mesh(g, mat); m.name = 'central_track_signs'; m.receiveShadow = true; return m;
  }
}
