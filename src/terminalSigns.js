// Small painted letters in local XY, viewed from +Z. Built from strokes
// so the signs also survive a mesh-only export.
const strokes = {
  D:'04003041433404', H:'0004 4044 0242', U:'000314344340', G:'4010010314444222',
  A:'042044 1333', C:'401001031444', E:'40000444 0232',
  I:'2024', J:'004043341403', K:'0004 400244', L:'000444',
  M:'0400224044', N:'04004440', O:'103041433414030110',
  P:'040030413202', R:'040030413202 2244', S:'4010011232433404', T:'0040 2024'
};
export function label(g,word,y,z,width,height) {
  const pitch=width/word.length;
  for (let i=0;i<word.length;i++) {
    const x=(i-(word.length-1)/2)*pitch;
    if (word[i]===' ') continue;
    if (word[i]==='•') { g.sph(x,y,z,height*.13,8,6); continue; }
    for (const path of strokes[word[i]].split(' ')) {
      const p=j=>[x+(Number(path[j])-2)*pitch*.17,y+(2-Number(path[j+1]))*height/4,z];
      for(let j=2;j<path.length;j+=2) g.bar(p(j-2),p(j),height*.055,6);
    }
  }
}
