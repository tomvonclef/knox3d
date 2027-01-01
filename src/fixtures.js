import { paintSign, signArrow } from './signs.js';

// Blue bonnet and yellow barrel at Main and Walnut and at Jackson
// and Central. Coordinates refer to the ground at the base of the barrel.
export function hydrant(G, x, y, z, yaw = 0) {
  const Q = Math.PI / 2;
  G.push(x, y, z, 0, yaw);
  G.set('#e5b521', .54, .34).lathe([[.186, -.04], [.186, .107], [.123, .136],
    [.123, .483], [.173, .526], [.17, .652]], 10);
  G.cyl(0, .48, 0, .073, .46, 8, 1, 0, 0, Q).cyl(0, .46, .163, .091, .15, 8, 1, Q);
  G.set('#23609e', .53, .4).lathe([[.213, .647], [.213, .712], [.152, .742],
    [.109, .833], [.049, .85]], 10).cyl(0, .884, 0, .049, .08, 6);
  G.pop();
}

// Paired signal heads on the two faces of the cabinet at Gay Street
// intersections. The arguments give each face's local bearing.
export function crossingSignal(G, x, h, z, green, red) {
  G.push(x, h, z);
  G.set('#1b2825', .65, .27).box(0, 1.18, 0, .22, 2.64, .22)
    .box(0, 3.86, 0, .815, 2.84, .815);
  for (const a of [green, red]) {
    G.push(0, 0, 0, 0, a);
    G.set('#161c19', .57, .34).box(0, 4.68, .425, .386, 1.05, .05)
      .box(0, 2.76, .451, .401, .485, .092);
    for (let j = 0; j < 3; j++) {
      G.set('#101312', .55, .31).cyl(0, 5.01 - .33 * j, .533, .142, .177, 10, 1, Math.PI / 2, 0, 0, true);
      const on = j === (a === red ? 0 : 2);
      G.set(on ? (j ? '#29f88b' : '#ff3520') : '#211f1b', .26, 0, on ? 1.6 : 0).lens()
        .cyl(0, 5.01 - .33 * j, .473, .115, .048, 12, 1, Math.PI / 2);
    }
    G.pop();
  }
  G.pop();
}

export function turningYield() {
  const black = '#22242c', white = '#eeeee6', red = '#ae2429';
  return paintSign(302, 311, white, p => {
    p.fillStyle = '#eab138'; p.fillRect(0, 0, 302, 137);
    p.fillStyle = black; p.font = 'bold 34px sans-serif'; p.fillText('TURNING', 191, 39); p.fillText('VEHICLES', 191, 94);
    signArrow(p, 53, 69, 86, 'turn-left');
    p.lineWidth = 12; p.strokeStyle = red; p.beginPath(); p.moveTo(22, 174); p.lineTo(117, 174);
    p.lineTo(69, 257); p.closePath(); p.stroke();
    p.font = 'bold 29px sans-serif'; p.fillText('TO', 158, 216);
    p.beginPath(); p.arc(239, 166, 13, 0, Math.PI * 2); p.fill();
    p.strokeStyle = black; p.beginPath();
    p.moveTo(203, 218); p.lineTo(246, 186); p.lineTo(280, 214);
    p.moveTo(236, 195); p.lineTo(248, 230); p.lineTo(216, 278);
    p.moveTo(248, 230); p.lineTo(277, 279); p.stroke();
  }, 0);
}

// Single globe and iron finial along Market Street.
export function marketGlobe(G, h) {
  const IRON = '#282727';
  G.set(IRON, .54, .43);
  G.lathe([[.24, -.18], [.24, .21], [.19, .29], [.16, .54], [.19, .62],
    [.11, .76], [.077, h - .38], [.145, h - .32], [.14, h - .21]], 10);
  G.set('#edede3', .36, 0, -.51).lathe([[.121, h - .23], [.216, h - .05],
    [.213, h + .07], [.157, h + .19], [.109, h + .22]], 10);
  G.set(IRON, .58, .35).lathe([[.113, h + .21], [.145, h + .24], [.058, h + .29], [.021, h + .42]], 9);
}
