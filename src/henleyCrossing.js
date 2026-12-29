// Henley at Cumberland. Map key, first and last painted centers, half
// stripe vector, count and width. The two medians interrupt the walks.
// The source measurements and curb limits are in references/stripes.md.
const walks = [
  [[-73.4,193.6],[-76.38,196.30],[-68.51,192.96],[.57,1.34],8,.58,[-79.02,193.85,-69.72,189.60]],
  [[-52.6,184.8],[-56.50,187.50],[-49.79,184.61],[.59,1.32],7,.58],
  [[-62.8,214.6],[-65.68,216.78],[-57.85,213.42],[.56,1.34],8,.58],
  [[-45.7,204.8],[-50.85,209.15],[-41.16,201.80],[.88,1.15],11,.58,[-47.54,211.74,-39.14,207.66]],
  [[-40.6,190.8],[-42.38,187.80],[-39.71,193.99],[1.29,-.56],12,.31,[-40.15,187.88,-37.75,193.08]],
  [[-79,207.3],[-78.86,207],[-77.14,210.93],[1.09,-.49],8,.31]
];

// The two turning guides converge on one mark in the middle. Each
// dash follows the line between the neighboring measured centers.
const turns = [
  [[-64.34,202.38],[-62.18,202.26],[-60.38,202.26],[-58.10,202.62],
    [-56.30,202.74],[-54.74,203.22],[-52.58,204.06],[-50.78,204.66]],
  [[-61.58,210.9],[-61.58,209.1],[-61.22,207.18],[-60.38,205.62],[-59.18,204.06],
    [-56.18,201.54],[-54.62,200.58],[-52.7,199.74],[-50.9,198.9],[-49.1,198.06],
    [-46.94,196.86],[-45.26,196.14],[-43.46,195.18]]
];

function guides(bar) {
  for (let i = 0; i < 19; i++) {
    const x = -75.26 + 31.92*i/18, z = 206.22 - 13.92*i/18;
    bar(x-.31,z+.135,x+.31,z-.135,.42,null);
  }
  for (const line of turns) line.forEach(([x,z],i) => {
    const [a,b] = line[Math.max(0,i-1)], [p,q] = line[Math.min(i+1,line.length-1)];
    const scale = .32/Math.hypot(p-a,q-b), u = scale*(p-a), v = scale*(q-b);
    bar(x-u,z-v,x+u,z+v,.41,null);
  });
}

export function henleyCrossing(c,bar) {
  const walk = walks.find(([[x,z]]) => c.x === x && c.z === z);
  if (!walk) return false;
  const [, [a,b], [p,q], [u,v], n, width, stop] = walk;
  for (let i = 0; i < n; i++) {
    // Pull the last diagonal stripe back from the southeast curb.
    const trim = walk === walks[3] && i === n-1;
    const t = trim ? .984 : i/(n-1), x = a+t*(p-a), z = b+t*(q-b);
    const end = trim ? .70 : 1;
    bar(x-u,z-v,x+end*u,z+end*v,width,null);
  }
  if (stop) bar(...stop,.59,null);
  if (walk === walks[0]) guides(bar);
  return true;
}
