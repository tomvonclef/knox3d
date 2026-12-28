import { deckShapes } from './decks.js';

// Meters along North Gay from Jackson, matching the deck paint in land.js.
// Both rows share the same diagonal. Leave the first west bay accessible.
export function viaductParking(W, lift = .036) {
  const source = W.city.decks.find(([,,, name]) => name === 'North Gay Street');
  if (!source) return [];
  const { P, side } = deckShapes([source]).D[0];
  const spots = [];
  function place(s, offset, parallel = false) {
    for (let i = 1; i < P.length; i++) {
      const a = P[i-1], b = P[i], length = Math.hypot(b[0]-a[0], b[2]-a[2]);
      if (s > length || !length) { s -= length; continue; }
      const t = s / length, mix = (u,v) => u + (v-u)*t;
      const x = mix(a[0],b[0]) + offset*mix(side[i-1][0],side[i][0]);
      const z = mix(a[2],b[2]) + offset*mix(side[i-1][1],side[i][1]);
      const dx = (b[0]-a[0])/length, dz = (b[2]-a[2])/length, grade = (b[1]-a[1])/length;
      // Back-in parking. Local +Z is the front of the car.
      const yaw = parallel ? Math.atan2(dx,dz) :
        Math.atan2(-dz-.72*dx,dx-.72*dz) + (offset > 0 ? Math.PI : 0);
      const sx = Math.sin(yaw), cz = Math.cos(yaw);
      const px = -grade*(dx*sx+dz*cz), rz = grade*(dx*cz-dz*sx);
      spots.push([x,z,yaw,mix(a[1],b[1])+lift,parallel ? [43,46,51] : undefined,
        { viaduct: true, px, rz }]);
      return;
    }
  }
  place(10.2,6.55,true);
  for (let i = 1; i <= 10; i++) place(10.727 + i*3.44,-5.55);
  for (let i = 0; i < 9; i++) place(16.92 + i*3.44,5.55);
  // Farther along, only the bays that hold a car in the October 2025 aerial.
  for (const i of [12,14,15,23,25,28,30,33]) place(10.727 + i*3.44,-5.55);
  for (const i of [10,12,13,16,18,23,28,30,32,33,34]) place(16.92 + i*3.44,5.55);
  return spots;
}
