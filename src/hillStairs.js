// The last two stair wells at the Town View bend differ from the other
// teal roofs. Survey profiles and aerials in references/east-side/summit-hill-and-hall-of-fame.md.
const covers = [
  { x:693, z:-596.15, angle:-30, half:1.62, depth:3.32, height:62.64, pitch:.5 },
  { x:701.4, z:-610.4, angle:60, half:1.57, depth:3.16, height:62.37, pitch:0 }
];

export const stairCover = (x,z) => covers.find(q => Math.hypot(q.x-x,q.z-z)<.1);

export function stairCoverLevels(W) {
  for (const {x,z,angle,half,depth,height,pitch} of covers) {
    const a = angle*Math.PI/180, c = Math.cos(a), s = Math.sin(a);
    for (let X=689; X<=707; X+=2) for (let Z=-615; Z<=-591; Z+=2) {
      const u=(X-x)*c+(Z-z)*s, v=(Z-z)*c-(X-x)*s;
      if (Math.abs(u)>half || Math.abs(v)>depth) continue;
      W.surf[(Z+1023)/2*1024+(X+1023)/2] = height-pitch*Math.abs(v);
    }
  }
}
