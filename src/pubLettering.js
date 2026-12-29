// Hand-drawn capitals for the two long inscriptions at 101 Central.
// Width followed by pen paths in a 100-unit em. A pair starts a line,
// six coordinates continue it with a cubic. Keep the hooked terminals
// and the long ascenders visible even when the text is foreshortened.
const letters = {
  A: [62, [5,-4,26,-6,25,42,47,90,52,98,56,96,61,98], [26,22,23,47,13,56,5,76,16,89,22,91,37,65]],
  B: [62, [5,4,14,6,7,65,13,89,46,107,69,53,32,39,64,2,31,-6,11,22]],
  C: [56, [46, 25, 50, -14, 5, 2, 7, 48, 8, 89, 31, 109, 51, 81]],
  D: [64, [6,-13,69,25,61,85,28,96,-2,88,2,40,17,17]],
  E: [54, [48, 18, 27, -12, 4, 13, 7, 48, 9, 93, 33, 108, 50, 80], [6, 50, 43, 45]],
  G: [62, [50, 26, 51, -16, 6, -1, 7, 46, 8, 92, 30, 108, 54, 84], [30, 56, 54, 51, 54, 86]],
  I: [22, [3,4,14,5,9,24,11,83,11,91,16,94,20,94]],
  J: [38, [23, 6, 38, 73, 27, 106, -2, 114]],
  L: [47, [4,-16,13,-17,9,32,11,94,24,91,31,96,44,92]],
  M: [95, [27,94,4,93,-3,7,24,5,49,2,43,47,44,95], [44,57,44,-22,86,-1,84,46,83,71,81,93,62,96]],
  N: [68, [8,97,8,80,13,14,6,5,22,24,28,63,57,88,56,29,56,3,49,4]],
  O: [62, [32, 96, 1, 81, -2, 5, 26, 4, 57, 1, 69, 83, 32, 96]],
  P: [57, [4,4,12,22,8,73,11,118], [10,26,42,-29,70,42,34,74,27,81,22,80,16,78]],
  R: [64, [3,4,14,5,8,67,9,94], [10,27,35,-26,65,20,30,47,43,61,42,87,62,96]],
  S: [52, [41,24,60,0,3,-6,8,30,11,53,46,31,44,67,42,100,17,97,6,83]],
  T: [56, [1,9,6,2,31,15,52,5], [25,9,30,48,19,101,41,96]],
  U: [67, [5,7,16,9,2,31,9,68,14,94,32,107,50,76], [48,6,61,5,51,75,58,99]],
  Y: [59, [3,5,13,10,12,48,25,69], [49,3,52,27,18,53,27,114]],
  '’': [19, [8, -9, 17, -2, 14, 11, 3, 18]],
  '&': [58, [44, 16, 21, -14, -2, 24, 25, 56, 38, 72, 45, 88, 57, 93], [21, 49, -13, 74, 22, 135, 49, 43]],
  ' ': [33]
};

export function fascia(p, text, center, middle, width, height, weight = 1) {
  // Jackson's short first space and generous final two gaps put the
  // open M and the stem of the P at the observed positions.
  const spaces = text === 'A TRADITIONAL MUSIC PUB' ? [8, 40, 51] : [];
  const glyphs = Array.from(text, c => c === ' ' && spaces.length ? [spaces.shift()] : letters[c]);
  const advance = glyphs.reduce((s, [w]) => s + w + 7, -7);
  p.save();
  p.translate(center - width / 2, middle - height / 2);
  p.scale(width / advance, height / 100);
  p.lineJoin = 'round';
  for (const [w, ...paths] of glyphs) {
    for (const [x, y, ...path] of paths) {
      p.beginPath();
      p.moveTo(x, y);
      for (let i = 0; i < path.length;) {
        if (path.length - i >= 6) {
          p.bezierCurveTo(...path.slice(i, i + 6));
          i += 6;
        } else {
          p.lineTo(path[i], path[i + 1]);
          i += 2;
        }
      }
      // The broad pen leaves a fine edge on the right of a downstroke.
      p.lineWidth = 10.3 * weight;
      p.stroke();
      p.save();
      p.translate(5.2*weight, -2.4*weight);
      p.lineWidth = 5.8 * weight;
      p.stroke();
      p.restore();
    }
    // Broad flat pen exits at a slant on the open A and D.
    if (paths.length && w > 20) {
      const [[u, v]] = paths;
      p.beginPath();
      p.moveTo(u - 6, v - 5);
      p.lineTo(u + 6, v - 2);
      p.lineTo(u + 7, v + 8);
      p.lineTo(u - 5, v + 4);
      p.fillStyle = p.strokeStyle;
      p.fill();
    }
    p.translate(w + 7, 0);
  }
  p.restore();
}

// IMG_8378. The round sign uses wider, squarer letters than either
// fascia. Draw in a 600-unit disk centered on the middle of the title.
export function roundel(p, x, y, r) {
  p.save();
  p.translate(x, y);
  p.scale(r / 300, r / 300);
  const gold='#ffcf71', white='#fffff5', dark='#242630';
  const path=(color,width,...points)=>{
    p.beginPath();
    p.moveTo(...points[0]);
    for (const a of points.slice(1)) {
      if (a.length===6) p.bezierCurveTo(...a);
      else p.lineTo(...a);
    }
    if (width) {p.strokeStyle=color;p.lineWidth=width;p.stroke();}
    else {p.fillStyle=color;p.fill();}
  };
  const oval=(x,y,w,h,color)=>{
    p.fillStyle=color;p.beginPath();p.ellipse(x,y,w,h,0,0,2*Math.PI);p.fill();
  };
  oval(0,0,299,299,gold);
  oval(0,0,286,286,dark);
  oval(0,0,179,186,white);
  p.save();
  p.beginPath();p.ellipse(0,0,171,177,0,0,2*Math.PI);p.clip();
  p.fillStyle='#a22838';p.fillRect(-180,-180,360,180);
  // The tartan has broad stripes, two contrasting pinstripes and a light selvage.
  for (const [l,w,c] of [[-175,56,'#125239'],[-119,17,'#ebb745'],[-102,57,'#237441'],
    [-45,54,'#292e40'],[9,75,'#b5193c'],[84,10,'#27335d'],[94,21,'#bb3c50'],
    [115,16,white],[131,49,'#4f3440']]) {
    p.fillStyle=c;p.fillRect(l,0,w,180);
  }
  for(const [v,h,c] of [[53,47,'#14263476'],[105,29,'#e4bd7b37'],[139,12,'#190d2666'],[158,22,'#fed99327']]){
    p.fillStyle=c;p.fillRect(-180,v,360,h);
  }
  p.restore();
  for(const k of [-1,1]) {
    path(white,7,[k*234,-66],[k*206,-78,k*229,-132,k*175,-132],
      [k*152,-130,k*180,-163,k*146,-150],[k*116,-205,k*115,-202,k*91,-201]);
  }
  // Three pipes, then the violin with narrow waist, bow and dark fingerboard.
  for(let i=0;i<3;i++){
    const a=[-35+i*25,-79], b=[18+i*52,-218+i*33];
    path(white,11,a,b);path('#47414a',6,a,b);
    oval(...b,7,9,white);oval(...b,4,6,'#42323a');
  }
  p.save();p.translate(68,-69);p.rotate(.82);
  path('#7f3227',0,[-26,49],[-81,14,-29,-6,-40,-25],[-64,-91,47,-88,37,-28],
    [25,-5,69,12,36,48],[19,64,-5,65,-26,49]);
  path('#d4714c',0,[-32,39],[-61,14,-22,3,-34,-30],[-46,-73,40,-80,31,-32],
    [20,4,69,11,29,40],[11,54,-22,56,-32,39]);
  path('#4c2522',14,[0,12],[0,-157]);path('#d59872',6,[0,8],[0,-153]);
  for(const k of [-1,1])path('#6d302a',4,[k*21,-13],[k*7,-19,k*32,14,k*15,12]);
  path('#58362d',4,[-29,-170],[20,28]);
  p.restore();
  // Guitar. The tuning head projects through the outer gold band.
  p.save();p.translate(-52,-80);p.rotate(-.708);
  path('#d38344',0,[-63,31],[-77,-17,-38,-11,-44,-42],[-58,-98,55,-94,44,-43],
    [37,-8,84,-16,64,33],[45,94,-47,99,-63,31]);
  path('#f2b76e',0,[-60,32],[-68,-12,-30,-17,-38,-43],[-47,-83,48,-86,38,-44],
    [31,-8,75,-11,57,31],[40,84,-42,92,-60,32]);
  oval(0,0,27,27,'#be713d');oval(0,0,21,21,dark);
  path('#643b29',27,[0,-28],[0,-204]);path('#b1794d',17,[0,-31],[0,-205]);
  path('#996037',0,[-10,-199],[-18,-257],[13,-257],[10,-199]);
  for(let i=-1;i<=1;i++)path('#edbf84',1.5,[i*5,-218],[i*8,-24]);
  for(const k of [-1,1])for(let j=0;j<3;j++)oval(k*10,-215-11*j,3.5,3.5,'#553528');
  p.restore();
  p.fillStyle=dark;p.fillRect(-205,-52,410,104);
  for(const k of [-1,1])path(white,8,[-173,k*52],[173,k*52]);
  // Low flat pen with hooked J and squared E terminals.
  p.lineJoin='round';
  path(gold,17,[-243,-35],[-220,-35],[-220,21],[-220,41,-230,42,-247,44]);
  path(gold,15,[-208,-23],[-194,-23],[-194,22],[-194,26,-188,26,-181,26]);
  path(gold,15,[-115,-16],[-118,-36,-169,-30,-169,1],[-169,32,-139,27,-121,17]);
  path(gold,14,[-142,6],[-113,6],[-124,40]);
  path(gold,14,[-36,-18],[-37,-38,-82,-24,-58,-5],[-29,25],[-22,30,-15,27,-9,24]);
  path(gold,14,[-63,-4],[-98,13,-55,60,-19,-6]);
  path(gold,16,[17,31],[17,-24],[51,-33,72,-3,34,0],[60,27]);
  path(gold,10,[6,-26],[27,-26]);
  for(const x of [81,145]){
    path(gold,15,[x+43,-13],[x+49,-36,x-8,-32,x,1],[x+2,28,x+28,31,x+49,20]);
    path(gold,11,[x,0],[x+43,0]);
  }
  path(gold,17,[209,-46],[227,-46],[227,26],[269,24]);
  // The upper word sits almost straight. The lower line follows the rim.
  p.strokeStyle=white;
  fascia(p,'BOYD’S',0,-229,216,34,1.54);
  const text='A MUSICAL PUB';
  let angle=-Array.from(text).reduce((sum,c)=>sum+letters[c][0]*.695+5.9,0)/478;
  for (const c of text) {
    const w=letters[c][0]*.695;
    const step=(w+5.9)/239;
    p.save();p.rotate(-(angle+step/2));
    if(c!==' ') fascia(p,c,0,239,w,39,1.52);
    p.restore();angle+=step;
  }
  p.restore();
}
