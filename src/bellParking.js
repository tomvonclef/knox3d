// Service court on the west side of the South Bell apartments.
// Follow the bend and leave both planted islands open. See
// references/parking.md for the painted lines visible in 2025.
export function bellParking() {
  const lines = [];
  function row(n, x, z, dx, dz, w, d) {
    for (let j = 0; j < n; j++) {
      const a = x + j*dx, b = z + j*dz;
      lines.push([a, b, a+w, b+d]);
    }
  }
  row(9, 953.47,-982.93, 1.70,-2.13, 4.16,3.28);
  row(4, 971.72,-1006.39, 1.5,-2.31, 4.18,2.76);
  row(3, 978.57,-993.5, 1.58,-2.26, 4.23,2.96);
  row(2, 983.23,-1000.04, 2.01,-3.26, 4.35,2.81);
  row(1, 986.56,-1005.73, 0,0, 4.24,2.77);
  row(2, 963.04,-967.03, -.09,2.76, 4.72,.08);
  row(1, 949.72,-962.51, 0,0, 4.9,.12);
  return lines;
}
