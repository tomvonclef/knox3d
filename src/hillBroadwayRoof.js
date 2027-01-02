// West Hill at South Broadway. Coordinates run down the Broadway wall
// from its north end, then across the building toward Maplehurst.
// See references/roof-layouts/riverfront.md for the survey and both aerials.
const angle = Math.atan2(16.9,6.4), u = Math.cos(angle), v = Math.sin(angle);
const local = (x,z) => [u*(x+48.7)+v*(z-435.5), u*(z-435.5)-v*(x+48.7)];
const matches = ([[p],,,,seed]) => seed===386 && p[0]===-487 && p[1]===4355;
const flat = '#dddedb', slate = '#828991', trim = '#c5c4bb';
const bottom = 39.3, east = -.16, west = 13.54;
const faces = [];
function strip(col,a,b) {
  for (let i=1; i<a.length; i++) {
    faces.push([col,a[i-1],a[i],b[i]], [col,a[i-1],b[i],b[i-1]]);
  }
}
const edge = (s,ee,hh) => ee.map((e,i) => [s,hh[i],e]);
const foot = p => [p[0],bottom,p[2]];


// Low white roofs have different drainage slopes. The narrow west lip
// continues alongside the slate roof.
const N = s => edge(s,[east,3.65,8.5,12,west],[39.73,39.89,40.08,40.21,40.27]);
const S = s => edge(s,[east,4.32,8.98,12,west],[40.23,40.27,40.3,40.32,40.33].map(y=>y-.096*(s-13.4)));
const a = N(-.14), b = N(4.13), c = S(13.4), d = S(18.65);
const front = N(3.79), rear = S(14.3);
strip(flat,a,front);
strip(flat,rear,d);
for (const [i,j] of [[0,2],[2,5]]) {
  strip(flat,front.slice(i,j),b.slice(i,j));
  strip(flat,c.slice(i,j),rear.slice(i,j));
}

// Hip planes and the two raised central bays. The vertical folds on
// each side of the bays terminate at the next course up the roof.
const rows = [
  [b[0],b[1],[4.13,41.46,3.65],[4.13,41.71,6.1],[4.13,41.45,8.5],b[2],b[3]],
  edge(6.25,[east,2.17,3.65,6.1,8.5,9.82,12],[40.05,41.54,41.68,42.7,41.58,40.75,40.1]),
  edge(8.92,[east,2.35,4.5,6.1,7.36,9.7,12],[40.05,41.61,43.02,43.05,42.96,41.38,39.98]),
  edge(10.18,[east,2.76,4.32,6.6,8.98,10,12],[40.08,41.91,42.62,42.81,41.93,41.2,40.02]),
  [c[0],c[1],[13.4,42.53,4.32],[13.4,42.8,6.6],[13.4,42.44,8.98],c[2],c[3]]
];
for (let i=1; i<rows.length; i++) strip(slate,rows[i-1],rows[i]);
const westLip = [b[4], [6.25,40.16,west], [8.92,40.08,west], [10.18,40.11,west], c[4]];
for (let i=1; i<rows.length; i++) {
  strip(flat,[rows[i-1][6],westLip[i-1]],[rows[i][6],westLip[i]]);
}
function bay(row, s, ends, heights) {
  const head = edge(s,row.slice(2,5).map(p=>p[2]),heights);
  const base = [ends[1],ends[2]], top = row.slice(2,5);
  if (s<5) strip(slate,head,top);
  else strip(slate,top,head);
  const wall = (a,b,c) => faces.push(s<5 ? [trim,a,b,c] : [trim,c,b,a]);
  wall(head[0],base[0],head[1]); wall(head[1],base[0],base[1]); wall(head[1],base[1],head[2]);
  for (const [i,j] of [[0,0],[2,1]]) {
    const [h,t] = i ? [head[i],top[i]] : [top[i],head[i]];
    const [p,q] = i ? [base[j],row[5]] : [row[1],base[0]];
    wall(h,p,t); wall(t,p,q);
  }
}
bay(rows[0],3.79,front,[41.47,41.5,41.45]);
bay(rows[4],14.3,rear,[42.51,42.8,42.44]);

// Close the fascia along each slope change. A single fan closes the soffit.
const rim = [...a.slice().reverse(),front[0],...rows.map(r => r[0]),rear[0],...d,
  rear[4],...westLip.slice().reverse(),front[4],a[4]];
strip(trim,rim,rim.map(foot));
for (let i=1; i<rim.length; i++) faces.push([trim,foot(rim[i-1]),foot(rim[i]),[9,bottom,6.6]]);

export function hillBroadwayRoof(part,g) {
  if (!matches(part)) return false;
  g.push(-48.7,0,435.5,0,-angle);
  for (const [color,a,b,c] of faces) g.set(color,.92).tri(a,b,c);
  g.pop();
  return true;
}

export function hillBroadwayLevels(W) {
  if (!W.city.parts.some(matches)) return;
  for(let x=-61;x<=-41;x+=2) for(let z=435;z<=457;z+=2) {
    const [s,e] = local(x,z);
    let h = -Infinity;
    for(const [,a,b,c] of faces) {
      const ds=b[0]-a[0], de=b[2]-a[2], t=c[0]-a[0], f=c[2]-a[2], d=ds*f-de*t;
      if (Math.abs(d)<1e-8) continue;
      const i=((s-a[0])*f-(e-a[2])*t)/d, j=((e-a[2])*ds-(s-a[0])*de)/d;
      if(i>=0 && j>=0 && i+j<=1) h=Math.max(h,a[1]+i*(b[1]-a[1])+j*(c[1]-a[1]));
    }
    if(Number.isFinite(h)) W.surf[(z+1023)/2*1024+(x+1023)/2]=h;
  }
}
