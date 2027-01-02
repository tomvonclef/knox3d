// Neyland Drive by G10. See references/riverfront/north-bank.md for the survey and
// panorama. Each mast faces traffic arriving along its local negative z.
const zinc = '#999e9e';

export function neylandStops(bar) {
  bar(-266.1, 949.05, -259.47, 950.8, .58, null);
  // The south approach in the curb map lies west of the aerial.
  // Keep the bar between the double yellow and the paved shoulder.
  bar(-267.67, 978.45, -261.34, 980.15, .58, null);
}

function lights(g, x, y, z) {
  g.set(zinc, .46, .45).box(x, y, z, 1.06, .065, .065);
  for (const side of [-1, 1]) {
    const u = x + side * .39;
    g.set('#303233').cyl(u, y, z - .12, .28, .035, 16, 1, Math.PI / 2);
    g.set('#717477', .48, .42).cyl(u, y, z, .201, .24, 12, .55, Math.PI / 2);
    g.set('#661814', .28).cyl(u, y, z - .15, .147, .04, 12, 1, Math.PI / 2);
    g.set('#343536').box(u, y + .174, z - .276, .38, .03, .305, -.08);
  }
}

// The laser resolves two bands per gantry. Use the lower band as the
// walkway datum and the upper band for the handrail, in absolute metres.
export function neylandSignals(g, ground) {
  for (const [x, z, yaw, deck, top] of [
    [-267.81, 947.97, -.3, 11.24, 12.08],
    [-256.51, 980.09, Math.PI - .254, 10.97, 11.81]
  ]) {
    const base = ground(x, z);
    g.push(x, 0, z, 0, yaw);
    g.set('#b0aba3').box(0, base, 0, .71, .36, .71);
    g.set(zinc, .46, .45).cyl(0, (base + top) / 2, 0, .174, top - base + .21, 12);
    g.cyl(0, top + .211, 0, .111, .24, 10);
    g.box(-.19, base + 1.44, -.16, .245, .44, .25);
    for (const h of [base + .47, deck - 1.48, top - .26]) g.box(-.186, h, 0, .31, .047, .29);
    for (const h of [deck - 1.48, deck - 2.72]) g.box(0, h, -.183, .071, .1, .222);
    for (const u of [-.145, .145]) g.box(-.32, (base + top) / 2, u, .047, top - base, .041);
    for (let h = base + .48; h < top; h += .306) g.box(-.32, h, 0, .04, .034, .29);
    for (const s of [-1, 1]) g.set('#d6d4c9').box(0, deck - 1.48, -.246 + s * .035, 1.44, .202, .045, 0, 0, s * .59);
    lights(g, 0, deck - 2.72, -.23);
    g.set('#707577', .54, .41).box(4.53, deck - .04, 0, 9, .075, .82);
    for (const v of [-.4, .4]) {
      g.set(zinc, .46, .45);
      for (const h of [deck, deck + .48, top]) g.box(4.53, h, v, 9, .05, .055);
      for (let i = 0; i <= 8; i++) {
        const u = .05 + 1.12 * i;
        g.box(u, (deck + top) / 2, v, .05, top - deck, .05);
        if (i) g.bar([u - 1.12, deck + .48, v], [u, deck, v], .03, 4, 1, true);
      }
    }
    for (const u of [4.66, 8.2]) {
      g.set(zinc, .46, .45).box(u, deck + .38, -.424, .073, .28, .11);
      lights(g, u, deck + .38, -.46);
    }
    g.pop();
  }
}
