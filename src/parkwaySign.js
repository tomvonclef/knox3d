// Roadside panel between the parkway and its south ramp. The laser
// returns locate the two long edges and both ends, not the lettering.
export function parkwaySign(W, g) {
  const x = 671.2, z = -83.08, angle = .96;
  g.push(x, 0, z, 0, angle);
  g.set('#acb0ab', .62, .4).box(0, 17.66, 0, 5.6, 2.22, .095);
  // Front faces oncoming traffic from the northwest.
  g.set('#20584b', .73).box(0, 17.66, -.053, 5.5, 2.12, .02);
  g.set('#939996', .59, .45);
  for (const y of [16.71, 17.62, 18.58]) g.box(0, y, .092, 5.55, .085, .1);
  for (const u of [-1.8, 1.8]) {
    const foot = W.groundAt(x + Math.cos(angle)*u, z - Math.sin(angle)*u) - .3;
    g.box(u, (18.64 + foot)/2, .17, .13, 18.64 - foot, .14);
  }
  g.pop();
}
