import { Geo } from './common.js';
import { skywalk } from './blountSkywalkPlan.js';

// East Blount Avenue. Local +z follows the ridge south to the garage.
// USGS elevations are absolute, independent of grade under the span.
export function blountSkywalk(add) {
  const g = new Geo();
  const { x, z, yaw, north, south, ridge, eave, edge } = skywalk;
  const length = south - north, mid = (north + south) / 2;
  const trim = '#d3d1c9', metal = '#b8b5ae';
  // The two ends enter solid facades. Keep the public route at street
  // level. There is no open landing from the elevated passage to the road.
  g.set('#948e85').quad([-1.71, 36.62, north], [1.71, 36.62, north],
    [1.71, 36.62, south], [-1.71, 36.62, south]);
  for (const side of [-1, 1]) {
    const a = side > 0 ? north : south, b = side > 0 ? south : north;
    function strip(color, x, y, endX, endY, rough = .8, metallic = 0) {
      g.set(color, rough, metallic).quad([side*x, y, a], [side*x, y, b],
        [side*endX, endY, b], [side*endX, endY, a]);
    }
    strip('#dfdfd8', 0, ridge, edge, eave, .53, .19);
    strip(metal, edge, eave, edge, eave - .18);
    strip('#b4b1a9', edge, eave - .18, 1.59, eave - .18);
    strip(trim, 1.59, eave - .18, 1.59, 40.19);
    strip('#455960', 1.59, 40.19, 1.59, 38.31, .23, .43);
    strip(trim, 1.59, 38.31, 1.59, 37.49);
    strip(metal, 1.59, 37.49, 1.71, 37.49);
    strip('#b4afa7', 1.71, 37.49, 1.71, 36.62);
    // The framing module and glazing finish are estimates.
    g.set(metal, .57, .25);
    for (const y of [38.31, 40.19]) g.box(side*1.633, y, mid, .10, .09, length);
    for (let i = 1; i < 30; i++)
      g.box(side*1.621, 39.25, north + length*i/30, .084, 1.8, i % 3 ? .065 : .15);
  }
  add(g, x, 0, z, yaw).name = 'east_blount_skywalk';
}
