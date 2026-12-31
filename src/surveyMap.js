// Additional survey features in city meters, north at the top. Render once
// into the base map so each client can pan or rotate it along with its pins.
import { outline, site } from './atchleyPlan.js';
import { campusPaint } from './cumberland.js';
import { apron, canopyOutline, canopyPoint, splitterOutline, summitGardenRows, summitIslands, summitPoint, supports } from './eastSummit.js';
import { jacksonLotPaint } from './jacksonLot.js';
import { EAST_STEPS, FLOORS, STEPS, point as bridgePoint } from './eleventhPlan.js';

export function drawSurvey(ctx) {
  const wall = '#968878', kerb = '#897967', brick = '#bb8765';
  function trace(points) {
    ctx.beginPath();
    ctx.moveTo(...points[0]);
    for (let i = 1; i < points.length; i++) ctx.lineTo(...points[i]);
  }
  function line(points, width, color) {
    trace(points);
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.stroke();
  }
  function polygon(points, fill, edge) {
    trace(points);
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();
    if (edge) {
      ctx.strokeStyle = edge;
      ctx.lineWidth = 1;
      ctx.stroke();
    }
  }
  ctx.save();
  ctx.lineJoin = 'round';
  ctx.lineCap = 'butt';
  polygon([[-374,-751],[-336,-748],[-337,-734],[-375,-737]], "#aaa59c");
  polygon([[454.8,92.6],[474.6,83.8],[488.5,114.8],[468.7,123.7]], wall, kerb);
  polygon([[349.6,-196.4],[355.6,-199.1],[368,-171.4],[362,-168.7]], wall, kerb);
  polygon(outline.map(p => site(...p)), wall, kerb);
  campusPaint((x, z, a, b, width, road, type) => {
    if (type === 3) line([[x, z], [a, b]], width, brick);
  });
  // The base map shows the old footbridge west of the surveyed span.
  // Restore the two banks, leaving Cumberland Avenue visible in between.
  const bridge = ring => ring.map(p => bridgePoint(...p)), paving = '#fffaec';
  polygon(bridge([[-33, -7], [-13, -8], [-13, 0], [-33, 0]]), '#a4b57e');
  polygon(bridge([[15, -8], [26, -6], [26, 0], [15, 0]]), '#a4b57e');
  for (const { ring } of FLOORS.slice(1)) polygon(bridge(ring), paving);
  line(bridge(STEPS.line), 2 * STEPS.half, paving);
  for (const ring of EAST_STEPS) polygon(bridge(ring), paving);
  polygon(bridge(FLOORS[0].ring), paving, kerb);
  // The main seams are legible even on a two-meter grid. Short stall
  // dividers would merge into a single dark area at this scale.
  jacksonLotPaint((x, z, a, b, width, road, type) => {
    if (type === 2 && Math.hypot(x - a, z - b) > 20) line([[x, z], [a, b]], 1.25, '#b1a58f');
  });
  ctx.lineCap = 'round';
  for (const row of summitIslands) line(row.map(p => summitPoint(...p)), 2.04, brick);
  line(summitGardenRows.slice(0,2).map(([u,l,r]) => summitPoint(u,(l+r)/2)), 2.04, brick);
  const mound = summitGardenRows.slice(1,12);
  polygon([...mound.map(([u,l]) => summitPoint(u,l)),
    ...mound.reverse().map(([u,,r]) => summitPoint(u,r))], '#a4b57e');
  line(summitGardenRows.slice(11).map(([u,l,r]) => summitPoint(u,(l+r)/2)), 2.04, brick);
  polygon(splitterOutline.map(p => summitPoint(...p)), brick);
  // Cover the old shop footprint with the paved apron. Distinguish the
  // overhead roof from opaque walls and show the three solid islands.
  polygon(apron.map(p => canopyPoint(...p)), '#d6cbb4');
  polygon(canopyOutline.map(p => canopyPoint(...p)), '#eee2cd', '#bba78e');
  for (const u of supports) line([canopyPoint(u, 3.4), canopyPoint(u, 7.32)], 1.85, kerb);
  ctx.restore();
}

export function surveyMap(base) {
  const map = document.createElement('canvas');
  map.width = map.height = 1024;
  const ctx = map.getContext('2d');
  ctx.drawImage(base, 0, 0, 1024, 1024);
  ctx.translate(512, 512);
  ctx.scale(.5, .5);
  drawSurvey(ctx);
  return map;
}
