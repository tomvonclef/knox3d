// Writes src/walk.js: the walking surfaces nav.dat leaves out, and the fences drawn only as decoration. Explore mode reads it.
// Run it again after changing the crossover, the river landing, L&N Station, the church's steps, the railway station's footbridge, the basketball hall, the amphitheater, the bus station, First Tennessee Plaza, Market Square's patios, the City County Building lawn or entrance, Tickle Engineering, Neyland Stadium, Kennedy, Hope Brothers and Woodruff’s, Mechanics’ Bank and Trust, Walnut Building, Central row, South Central, John J. Duncan Federal Building, YWCA, St. John’s Cathedral, Old Knox County Courthouse, Church Street United Methodist, Baker courthouse, Jackson Avenue, Cradle of Country Music Park, Bank of America, First Baptist Church, the Church Avenue plaza, the History Center, the Bijou fire escape, the Clinch Avenue Viaduct, the Main Street Post Office, the Knoxville Museum of Art, Blount Mansion, the trees or a bridge: node pipeline/2g_walk.mjs
import { readFile, writeFile } from 'node:fs/promises'; import { loadWorld } from '../src/world.js';
import { crossoverWalk } from '../src/crossover.js'; import { landingBridge, landingFence, landingWalk, stationWalk, courtLawnWalk } from '../src/civic.js'; import { patioRails } from '../src/market.js'; import { churchWalk } from '../src/church.js'; import { depotWalk } from '../src/depot.js'; import { busWalk } from '../src/busstation.js'; import { plazaWalk } from '../src/plaza.js'; import { yardWalk } from '../src/hillflats.js'; import { fencedPits, squareTrees } from '../src/street.js';
import { blountWalk } from '../src/blount.js';
import { artMuseumWalk } from '../src/artMuseum.js';
import { postOfficeWalk } from '../src/postOffice.js';
import { bijouWalk } from '../src/bijou.js';
import { clinchWalk } from '../src/clinch.js';
import { historyCenterWalk } from '../src/historyCenter.js';
import { gaySouthWalk } from '../src/gaySouth.js';
import { firstBaptistWalk } from '../src/firstBaptist.js';
import { bankOfAmericaWalk } from '../src/bankOfAmerica.js';
import { sterchiWalk } from '../src/sterchi.js';
import { railWarehouseWalk } from '../src/railwarehouses.js';
import { bakerWalk } from '../src/baker.js';
import { methodistWalk } from '../src/methodist.js';
import { stJohnsWalk } from '../src/stJohns.js';
import { ywcaWalk } from '../src/ywca.js';
import { duncanWalk } from '../src/duncan.js';
import { southCentralWalk } from '../src/southCentral.js';
import { centralRowWalk } from '../src/centralRow.js';
import { walnutWalk } from '../src/walnut.js';
import { mechanicsWalk } from '../src/mechanics.js';
import { gayUnionWalk } from '../src/gayUnion.js';
import { gayBridgeWalk } from '../src/bridge.js';
import { tickleWalk } from '../src/tickle.js';
import { countyBridge, porticoWalk } from '../src/portico.js';
import { courtyardWalk } from '../src/courtyard.js';
import { neylandWalk } from '../src/neylandRamp.js';
import { hallWalk } from '../src/basketball.js';
import { amphitheaterWalk } from '../src/places.js';
const [hallDecks, hallRails] = hallWalk(), [parkDecks, parkWalls] = amphitheaterWalk();
const at = p => new URL('../' + p, import.meta.url), W = await loadWorld(async p => { const b = await readFile(at('public/' + p)); return b.buffer.slice(b.byteOffset, b.byteOffset + b.length); }), n = v => Math.round(v * 100) / 100, row = a => '[' + a.map(n).join(', ') + ']';
const [blountDecks, blountWalls] = blountWalk(W);
const [artMuseumDecks, artMuseumWalls] = artMuseumWalk(W);
const [postOfficeDecks, postOfficeWalls] = postOfficeWalk(W);
const [clinchDecks, clinchWalls] = clinchWalk(W);
const [historyCenterDecks, historyCenterWalls] = historyCenterWalk(W);
const [gaySouthDecks, gaySouthWalls] = gaySouthWalk(W);
const [firstBaptistDecks, firstBaptistWalls] = firstBaptistWalk(W);
const [bankOfAmericaDecks, bankOfAmericaWalls] = bankOfAmericaWalk(W);
const [sterchiDecks, sterchiWalls] = sterchiWalk(W);
const [railwarehousesDecks, railwarehousesWalls] = railWarehouseWalk(W);
const [bakerDecks, bakerWalls] = bakerWalk(W);
const [methodistDecks, methodistWalls] = methodistWalk(W);
const [civicDecks, civicWalls] = courtLawnWalk(W);
const [stJohnsDecks, stJohnsWalls] = stJohnsWalk(W);
const [ywcaDecks, ywcaWalls] = ywcaWalk(W);
const [duncanDecks, duncanWalls] = duncanWalk(W);
const [southCentralDecks, southCentralWalls] = southCentralWalk(W);
const [centralRowDecks, centralRowWalls] = centralRowWalk(W);
const [walnutDecks, walnutWalls] = walnutWalk(W);
const [mechanicsDecks, mechanicsWalls] = mechanicsWalk(W);
const [gayUnionDecks, gayUnionWalls] = gayUnionWalk(W);
const [countyDecks, countyRails] = porticoWalk();
const [tickleDecks, tickleWalls] = tickleWalk();
const [neylandDecks, neylandRails] = neylandWalk(W);
const [gayDecks, gayRails] = gayBridgeWalk(W);
const [cd, cf] = crossoverWalk(W), [sd, sf] = churchWalk(), [td, tf] = depotWalk(), pits = [...squareTrees(W).filter(t => t[2]), ...fencedPits()];
// a footbridge from the map: its points thinned to where it bends, in plan or in height
const thin = P => { const go = (a, b) => { let m = .25, k = 0; for (let i = a + 1; i < b; i++) { const p = P[i], q = P[a], r = P[b], d = r.map((v, j) => v - q[j]), t = ((p[0] - q[0]) * d[0] + (p[2] - q[2]) * d[2]) / (d[0] ** 2 + d[2] ** 2 || 1), e = Math.hypot(...p.map((v, j) => v - q[j] - d[j] * t)); if (e > m) { m = e; k = i; } } return k ? [...go(a, k), ...go(k, b).slice(1)] : [P[a], P[b]]; }; return go(0, P.length - 1); };
const paths = []; for (const d of W.city.decks) { if (d[1] >= 60 || !d[2] || landingBridge(d) || countyBridge(d)) continue; const P = []; for (let i = 0; i < d[0].length; i += 3) P.push([d[0][i] / 10, d[0][i + 2] / 10, d[0][i + 1] / 10]); if (P.every(p => Math.abs(W.walkAt(p[0], p[2]) - p[1]) < .5)) continue; const T = thin(P); for (let i = 0; i + 1 < T.length; i++) paths.push([...T[i], ...T[i + 1], d[1] / 10]); }
const fence = pits.flatMap(([x, z]) => { const c = Math.cos(.4225) * 2.3, s = Math.sin(.4225) * 2.3, q = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => [x + a * c + b * s, z - a * s + b * c]); return q.map((p, i) => [...p, ...q[(i + 1) % 4], W.walkAt(x, z), .9]); }), rails = patioRails().map(([a, b, c, d, h]) => [a, b, c, d, Math.min(W.walkAt(a, b), W.walkAt(c, d)), h + Math.abs(W.walkAt(a, b) - W.walkAt(c, d))]);
const list = (name, groups) => `export const ${name} = [\n${groups.map(([t, a]) => `  // ${t}\n` + Array.from({ length: Math.ceil(a.length / 4) }, (_, i) => '  ' + a.slice(i * 4, i * 4 + 4).map(row).join(', ') + ',').join('\n')).join('\n')}\n];\n`;
const text = `// Written by pipeline/2g_walk.mjs: run it again rather than change these numbers. Plain data, so that nothing here needs three.js.\n// Game coordinates in metres: x east, z south, y up. See AGENTS.md\n// Walking surfaces that nav.dat leaves out, end to end: x, y, z at one end, x, y, z at the other, and the width across\n`
  + list('DECKS', [["Henley Street Crossover: the landing by the lift, the bridge, the stair, the gallery to Locust Street", cd], ['the footbridge to Volunteer Landing, the deck it lands on, and the two stair towers down to the river terrace', landingWalk()], ["First Presbyterian Church: the front steps and the porch floor", sd], ["the Southern Railway station's footbridge from Depot Avenue, and the raised walk along Jackson Terminal", td], ["Women's Basketball Hall of Fame steps and terrace", hallDecks], ["Tennessee Amphitheater paths and water steps beside the stage", parkDecks], ['Gay Street Bridge approaches', gayDecks], ['Neyland Stadium south ramp', neylandDecks], ['Tickle Engineering lawn and ledge', tickleDecks], ['City County Building portico, stairs and upper walk over W Hill Avenue', countyDecks], ['Craighead-Jackson House porch and steps', blountDecks], ['Knoxville Museum of Art forecourt and garden walks', artMuseumDecks], ['Post Office approaches and lawn', postOfficeDecks], ['Clinch Avenue west apron', clinchDecks], ['History Center approach and steps', historyCenterDecks], ['Church Avenue plaza', gaySouthDecks], ['First Baptist Church steps', firstBaptistDecks], ['Bank of America stairs', bankOfAmericaDecks], ['Cradle of Country Music Park walks', sterchiDecks], ['Jackson Avenue loading docks', railwarehousesDecks], ['Baker courthouse passage', bakerDecks], ['Methodist steps, lawn and median', methodistDecks], ['Old courthouse walks', civicDecks], ['St. John’s walks', stJohnsDecks], ['YWCA steps', ywcaDecks], ['Duncan steps', duncanDecks], ['South Central', southCentralDecks], ['Central row walks', centralRowDecks], ['Walnut Building steps', walnutDecks], ['Mechanics’ Bank and Trust steps', mechanicsDecks], ['South Gay shop approaches at Union', gayUnionDecks], ['footbridges and walks beside bridges, from the map', paths]])
  + '// What a person cannot walk through: x, z at one end, x, z at the other, the height of its foot, and how tall it is\n' + list('FENCES', [["Henley Street Crossover: sheets, rails, stair walls and the lift tower", cf], ['Volunteer Landing: the stair towers, the deck between them, the footbridge and the railings along the river', landingFence()], ["First Presbyterian Church: the walls beside the steps", sf], ["the Southern Railway station's footbridge, the freight office's porch walls, Jackson Terminal's rails, and the old coaches", tf], ["the bus station's parapets", busWalk()], ["First Tennessee Plaza: the edge of its deck, and the wall that holds up the car park off State Street", plazaWalk()], ["the wall behind the community building off Hall of Fame Drive", yardWalk(W)], ["Market Square's patio rails, each with a gap 1.4 m wide", rails], ["Women's Basketball Hall of Fame terrace and stair rails", hallRails], ["Tennessee Amphitheater retaining walls and arch piers", parkWalls], ['L&N Station forecourt and railing along Henley Street', stationWalk(W)], ['Gay Street Bridge curbs and wing walls', gayRails], ['Neyland Stadium south ramp', neylandRails], ['City County Building lawn retaining wall', courtyardWalk()], ['Tickle Engineering retaining wall', tickleWalls], ['City County Building portico and walk over W Hill Avenue', countyRails], ['Blount Mansion pickets and Craighead-Jackson House railings', blountWalls], ['Knoxville Museum of Art entrances and garden walls', artMuseumWalls], ['Post Office retaining walls, rails and entrance steps', postOfficeWalls], ['Clinch Avenue parapets', clinchWalls], ['Bijou Theatre fire escape', bijouWalk(W)[1]], ['History Center railings', historyCenterWalls], ['Church Avenue planters', gaySouthWalls], ['First Baptist Church rails', firstBaptistWalls], ['Bank of America retaining walls', bankOfAmericaWalls], ['Cradle of Country Music Park seating and columns', sterchiWalls], ['Jackson Avenue barriers', railwarehousesWalls], ['Baker courthouse fences', bakerWalls], ['Methodist fences', methodistWalls], ['Old courthouse fences', civicWalls], ['St. John’s fences', stJohnsWalls], ['YWCA fences', ywcaWalls], ['Duncan fences', duncanWalls], ['South Central balcony posts', southCentralWalls], ['Central row storefronts', centralRowWalls], ['Walnut Building fences', walnutWalls], ['Mechanics’ Bank and Trust fences', mechanicsWalls], ['Kennedy corner, street clock and Woodruff’s patio rails', gayUnionWalls], ['iron fences round tree beds', fence]]);
await writeFile(at('src/walk.js'), text); console.log('decks', cd.length, landingWalk().length, paths.length, 'fences', cf.length, landingFence().length, rails.length, fence.length, 'bytes', text.length);
