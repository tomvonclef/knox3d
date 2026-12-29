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

// Original illustration on the round sign. Each instrument has a neck,
// strings and a sound box. The lower lettering follows the outer circle.
export function roundel(p, x, y, r) {
  p.save();
  p.translate(x, y);
  p.scale(r / 300, r / 300);
  const ring = (rad, color, weight) => {
    p.strokeStyle = color;
    p.lineWidth = weight;
    p.beginPath();
    p.arc(0, 0, rad, 0, Math.PI * 2);
    p.stroke();
  };
  const gold = '#ffd078',
    white = '#f8f4e6';
  ring(293, gold, 12);
  ring(180, white, 6);
  p.save();
  p.beginPath();
  p.arc(0, 0, 175, 0, 2 * Math.PI);
  p.clip();
  for (let i = -5; i < 5; i++) {
    p.fillStyle = ['#15543d','#ba9b45','#277449','#34654d','#263341','#582c40','#9d2539','#bc2837','#243047','#ede0ba'][i+5];
    p.fillRect(i * 36, -170, 36, 350);
  }
  for (let i = -5; i <= 5; i++) {
    p.fillStyle = '#e5bb8b66';
    p.fillRect(36 * i, -180, 4, 360);
    p.fillRect(-180, 36 * i, 360, 4);
  }
  p.fillStyle = '#b12139';
  p.fillRect(-180, -180, 360, 160);
  p.restore();
  const line = (color, w, ...pts) => {
    p.strokeStyle = color;
    p.lineWidth = w;
    p.beginPath();
    for (const [a, b] of pts) p.lineTo(a, b);
    p.stroke();
  };
  for (const k of [-1, 1]) {
    line(white, 6, [k * 249, -64], [k * 228, -72], [k * 215, -118], [k * 188, -135], [k * 153, -135], [k * 129, -162]);
    p.save();
    p.translate(k * 51, -68);
    p.rotate(k * .83);
    p.fillStyle = k < 0 ? '#d99a4d' : '#ad523c';
    for (const [u, rad] of [
      [-29, 42],
      [15, 60]
    ]) {
      p.beginPath();
      p.ellipse(0, u, rad, rad * .93, 0, 0, 7);
      p.fill();
    }
    p.fillStyle = '#302a27';
    p.beginPath();
    p.arc(0, 2, 19, 0, 7);
    p.fill();
    const len = k < 0 ? 279 : 171;
    line('#593527', 30, [0, -len], [0, -24]);
    line('#ba8050', 17, [0, -len], [0, -24]);
    for (let n = -1; n <= 1; n++) line('#f5cf8a', 2, [n * 4, -len], [n * 7, 31]);
    p.restore();
  }
  for (let i=0;i<3;i++) {
    const u=-33+i*16, v=5+i*57, y=-195+i*19;
    line(white,9,[u,-80],[v,y]);
    line('#3b3741',5,[u,-80],[v,y]);
  }
  p.fillStyle = '#242427';
  p.fillRect(-194, -55, 388, 110);
  for (const k of [-1, 1]) line(white, 6, [-188, k * 55], [188, k * 55]);
  // The broad title and the lower legend have a much wider hand
  // than the wall lettering. Reuse the open counters and hooked stems.
  p.strokeStyle = gold;
  fascia(p, 'JIG & REEL', 0,0,516,64,1.79);
  function arc(text, radius, step, side) {
    for (const [i, c] of Array.from(text).entries()) {
      p.save();
      p.rotate(side * (i - (text.length - 1) / 2) * step);
      if (c !== ' ') fascia(p, c, 0, -side * radius, letters[c][0]*.65,41,1.72);
      p.restore();
    }
  }
  p.fillStyle = white;
  p.strokeStyle = white;
  arc('BOYD’S', 225, .199, 1);
  arc('A MUSICAL PUB',236,.19,-1);
  p.restore();
}
