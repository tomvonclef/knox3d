// Henley at Main, Cumberland and West Hill. Map key, first and last
// painted centers, half stripe vector, count and width.
// The source measurements and curb limits are in references/stripes/downtown.md.
const mainWalks = [
  // Main Street. The modeled curbs pinch both approaches, especially
  // at the southeast corner. Leave the two raised medians clear.
  [[-31.9,274.3],[-36.28,276.83],[-24.68,273.10],[.67,1.28],21,.31,[-36.67,272.56,-27.94,267.83]],
  [[-14.5,271.1],[-18.06,270.78],[-7.67,272.44],[.67,1.28],15,.31],
  [[-16.9,301.7],[-21.33,303.39],[-12.17,300.78],[.61,1.28],16,.31],
  [[-2.8,295.1],[-6.94,297.94],[1.92,292.65],[.61,1.28],18,.31,[-4.78,301.22,3.67,297.5]],
  [[1.4,282.6],[-.94,280.22],[2.5,285.67],[1.28,-.78],12,.31],
  [[-33.6,292.1],[-34.28,288.89],[-31.5,295.37],[1.28,-.67],13,.31,[-38.3,289,-36.61,296.28]]
];
const cumberland = [
  [[-73.4,193.6],[-76.38,196.30],[-68.51,192.96],[.57,1.34],8,.58,[-79.02,193.85,-69.72,189.60]],
  [[-52.6,184.8],[-56.50,187.50],[-49.79,184.61],[.59,1.32],7,.58],
  [[-62.8,214.6],[-65.68,216.78],[-57.85,213.42],[.56,1.34],8,.58],
  [[-45.7,204.8],[-50.85,209.15],[-41.16,201.80],[.88,1.15],11,.58,[-47.54,211.74,-39.14,207.66]],
  [[-40.6,190.8],[-42.38,187.80],[-39.71,193.99],[1.29,-.56],12,.31,[-40.15,187.88,-37.75,193.08]],
  [[-79,207.3],[-78.86,207],[-77.14,210.93],[1.09,-.49],8,.31]
];

// The south landing on West Hill meets the modeled curb just before
// the last measured center. Keep the eastern walk under the trees as mapped.
const westHill = [[20.5,389.2],[19.82,384.78],[22.9,393.77],[1.43,-.43],9,.58,[18.07,390.83,19.71,395.03]];

// At Cumberland two turns share one mark. At both junctions each
// dash follows the line between the neighboring measured centers.
const mainTurns = [
  [[-32.17,288],[-30.56,287.44],[-28.78,286.83],[-27.22,286.06],[-25.61,285.5],[-24,284.83],
    [-22.67,284.06],[-21.39,283.28],[-20,282.44],[-18.67,281.67],[-17.44,280.56],[-16.22,279.5],
    [-15.11,278.5],[-14.17,277.33],[-13.61,276],[-13,274.61]],
  [[-29.39,295.28],[-27.78,295.5],[-26.17,295.61],[-24.67,296],[-23.28,296.83],
    [-22,297.94],[-20.89,299.33],[-19.94,300.5]]
];
const turns = [
  [[-64.34,202.38],[-62.18,202.26],[-60.38,202.26],[-58.10,202.62],
    [-56.30,202.74],[-54.74,203.22],[-52.58,204.06],[-50.78,204.66]],
  [[-61.58,210.9],[-61.58,209.1],[-61.22,207.18],[-60.38,205.62],[-59.18,204.06],
    [-56.18,201.54],[-54.62,200.58],[-52.7,199.74],[-50.9,198.9],[-49.1,198.06],
    [-46.94,196.86],[-45.26,196.14],[-43.46,195.18]]
];

function guides(bar, main) {
  if (main) {
    for (let i = 0; i < 18; i++) {
      const x = -30.74 + 27.41*i/17, z = 291.98 - 6.92*i/17;
      bar(x-.32,z+.08,x+.32,z-.08,.41,null);
    }
  } else for (let i = 0; i < 19; i++) {
    const x = -75.26 + 31.92*i/18, z = 206.22 - 13.92*i/18;
    bar(x-.31,z+.135,x+.31,z-.135,.42,null);
  }
  for (const line of main ? mainTurns : turns) line.forEach(([x,z],i) => {
    const [a,b] = line[Math.max(0,i-1)], [p,q] = line[Math.min(i+1,line.length-1)];
    const scale = .32/Math.hypot(p-a,q-b), u = scale*(p-a), v = scale*(q-b);
    bar(x-u,z-v,x+u,z+v,.41,null);
  });
}

export function henleyCrossing(c,bar) {
  const main = c.z > 240, rows = main ? mainWalks : cumberland;
  const matches = ([[x,z]]) => c.x === x && c.z === z;
  const walk = matches(westHill) ? westHill : rows.find(matches);
  if (!walk) return false;
  const [, [a,b], [p,q], [u,v], n, width, stop] = walk;
  for (let i = 0; i < n; i++) {
    // Pull the last diagonal stripe back from the southeast curb.
    const trim = walk === cumberland[3] && i === n-1;
    const t = trim ? .984 : i/(n-1), x = a+t*(p-a), z = b+t*(q-b);
    const end = trim ? .70 : 1;
    bar(x-u,z-v,x+end*u,z+end*v,width,null);
  }
  if (stop) bar(...stop,.59,null);
  if (walk === rows[0]) guides(bar,main);
  return true;
}
