// A section follows a ridge in local u or v. Its cross section lists
// lateral coordinates and heights in order from one eave to the other.
// The surface bake interpolates these same lines at the grid centres.
export function section(g, [axis, start, end, profile], bottom, wall, roof, trim, membrane = roof) {
  const across = axis === 'u';
  if (across) g.push(0, 0, 0, 0, Math.PI / 2);
  const line = across ? profile.map(([x, y]) => [-x, y]).reverse() : profile;
  const [left, low] = line[0],
    [right, high] = line.at(-1);
  g.set(wall, 0.92, 0, 0, 16);
  g.quad([left, bottom, start], [left, bottom, end], [left, low, end], [left, low, start]);
  g.quad([right, bottom, end], [right, bottom, start], [right, high, start], [right, high, end]);
  for (let i = 1; i < line.length; i++) {
    const [a, h] = line[i - 1],
      [b, k] = line[i];
    const A = [a, h, start],
      B = [b, k, start],
      C = [b, k, end],
      D = [a, h, end];
    g.set(wall, 0.92, 0, 0, 16)
      .quad([a, bottom, start], A, B, [b, bottom, start])
      .quad([b, bottom, end], C, D, [a, bottom, end]);
    g.set(h === k ? membrane : roof, 0.84, 0, 0, h === k ? 0 : 8).quad(A, D, C, B);
    if (trim) {
      g.set(trim).bar(A, B, 0.085).bar(C, D, 0.085);
      if (i === 1) g.bar(A, D, 0.11);
      g.bar(B, C, 0.11);
    }
  }
  if (across) g.pop();
}
