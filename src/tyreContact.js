// Match the four tread centers in carbody.js after Cars.part has chosen
// the body length and moved neighboring cars apart. Local +z points forward.
export function settleTyres(car, kind, walkAt) {
  const half = (.975 * kind.W - .125) * car.s;
  const rear = kind.ax[0] * car.s, front = kind.ax[1] * car.s;
  const sin = Math.sin(car.a), cos = Math.cos(car.a);
  function height(side, along) {
    return walkAt(car.x + cos * side + sin * along, car.z - sin * side + cos * along);
  }
  const rl = height(-half, rear), rr = height(half, rear);
  const fl = height(-half, front), fr = height(half, front);
  const rise = (fl + fr - rl - rr) / (2 * (front - rear));
  const bank = (fr + rr - fl - rl) / (4 * half);
  // Do not follow a step onto another surface.
  if (Math.abs(rise) > .16 || Math.abs(bank) > .1) return;
  car.px = -Math.atan(rise);
  car.rz = Math.atan(bank * Math.cos(car.px));
  // On a twisted patch the two diagonals disagree. Allow up to 3 cm
  // of tire compression on the higher diagonal to seat the lower one.
  const twist = Math.abs(rl + fr - rr - fl) / 4;
  car.y = (rl + rr) / 2 - rear * rise - Math.min(twist, .015);
}
