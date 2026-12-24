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
