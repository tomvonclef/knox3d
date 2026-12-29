// Hand-drawn capitals for the two long fascia boards at 101 Central.
// Width followed by pen paths in a 100-unit em. A pair starts a line,
// six coordinates continue it with a cubic. Keep the hooked terminals
// and the long ascenders visible even when the board is foreshortened.
const letters = {
  A: [62, [7, -5, 30, -6, 29, 55, 55, 100], [27, 33, -6, 78, 5, 119, 39, 72]],
  B: [61, [8, 5, 7, 41, 8, 80, 16, 97], [7, 16, 53, -25, 67, 33, 26, 45, 72, 34, 60, 99, 15, 94]],
  C: [56, [46, 25, 50, -14, 5, 2, 7, 48, 8, 89, 31, 109, 51, 81]],
  D: [65, [2, -15, 73, 35, 66, 81, 32, 96, 1, 88, -5, 21, 27, 13]],
  E: [54, [48, 18, 27, -12, 4, 13, 7, 48, 9, 93, 33, 108, 50, 80], [6, 50, 43, 45]],
  G: [62, [50, 26, 51, -16, 6, -1, 7, 46, 8, 92, 30, 108, 54, 84], [30, 56, 54, 51, 54, 86]],
  I: [22, [6, 5, 14, 31, 6, 77, 15, 97]],
  J: [38, [23, 6, 38, 73, 27, 106, -2, 114]],
  L: [48, [9, -5, 14, 48, 5, 82, 15, 93, 41, 91]],
  M: [96, [18, 97, -7, 65, 4, 5, 22, 5, 42, 5, 47, 66, 44, 95], [45, 61, 37, -12, 84, -13, 87, 44, 89, 64, 86, 94, 79, 105]],
  N: [68, [13, 96, 9, 64, 14, 27, 6, 1, 23, 8, 39, 81, 58, 93, 51, 54, 62, 14, 51, 3]],
  O: [62, [32, 96, 1, 81, -2, 5, 26, 4, 57, 1, 69, 83, 32, 96]],
  P: [57, [7, 4, 15, 40, 6, 76, 13, 103], [11, 26, 42, -25, 73, 26, 38, 54, 32, 60, 22, 63, 13, 61]],
  R: [64, [6, 3, 14, 47, 6, 75, 13, 96], [12, 29, 34, -26, 81, 21, 27, 47, 47, 56, 42, 89, 64, 101]],
  S: [52, [44, 23, 41, -19, -19, 14, 23, 45, 71, 75, 24, 117, 7, 83]],
  T: [56, [2, 12, 10, -1, 32, 14, 52, 5], [25, 9, 31, 48, 20, 101, 41, 96]],
  U: [67, [6, 5, 19, 38, -4, 96, 30, 94, 64, 90, 58, 32, 53, 4], [54, 34, 59, 56, 47, 74, 65, 96]],
  Y: [59, [5, 5, 11, 19, 14, 44, 28, 55], [52, 4, 54, 28, 26, 44, 26, 103]],
  '’': [19, [8, -9, 17, -2, 14, 11, 3, 18]],
  '&': [58, [44, 16, 21, -14, -2, 24, 25, 56, 38, 72, 45, 88, 57, 93], [21, 49, -13, 74, 22, 135, 49, 43]],
  ' ': [33]
};

export function fascia(p, text, center, middle, width, height) {
  const glyphs = Array.from(text, c => letters[c]);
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
      p.lineWidth = 8.7;
      p.stroke();
      p.save();
      p.translate(4.6, -1.8);
      p.lineWidth = 5.5;
      p.stroke();
      p.restore();
    }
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
    p.fillStyle = ['#21452d', '#364b62', '#82293a', '#963849', '#243a38'][(i + 5) % 5];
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
  p.fillStyle = '#242427';
  p.fillRect(-194, -55, 388, 110);
  for (const k of [-1, 1]) line(white, 6, [-188, k * 55], [188, k * 55]);
  p.fillStyle = gold;
  p.font = 'bold 89px Georgia, serif';
  p.fillText('JIG & REEL', 0, 4, 536);
  function arc(text, radius, step, side) {
    for (const [i, c] of Array.from(text).entries()) {
      p.save();
      p.rotate(side * (i - (text.length - 1) / 2) * step);
      p.fillText(c, 0, -side * radius);
      p.restore();
    }
  }
  p.fillStyle = white;
  p.font = 'bold 55px Georgia, serif';
  arc('BOYD’S', 225, .199, 1);
  arc('A MUSICAL PUB', 236, .173, -1);
  p.restore();
}
