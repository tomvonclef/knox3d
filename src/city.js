import { promenadeParking } from './promenade.js';
import { mainGarageParking } from './mainGarage.js';
import { sherrodHillRoof } from './sherrodHill.js';
import { lowerDriveRoof } from './lowerDrive.js';
import { grandDormer } from './grandGable.js';
import { marinaCanopy, slipRoof } from './marinaRoof.js';
import { jonesQuay, quayPart } from './jonesQuay.js';
import { riverboatLanding, riverboatPart } from './riverboatLanding.js';
import { broadwayRoof } from './broadwayRoof.js';
import { flagshipRoof } from './flagship.js';
import { summitDeck, summitSpan } from './summitBridge.js';
import { textilesRoof } from './textiles.js';
import { stadiumHillRoof } from './stadiumHill.js';
import { commerceRoof } from './commerceRoof.js';
import { jonesHallRoof } from './jonesHall.js';
import { southCentralRoof } from './southCentralRoof.js';
import { middleRoof } from './middleRoof.js';
import { arthurGables } from './arthurGables.js';
import { arthurRoof } from './arthurRoof.js';
import { clarkRoof } from './clarkRoof.js';
import { clarkHouse } from './clarkHouse.js';
import { eleventhGables } from './eleventhGables.js';
import { landingResidence } from './landingResidence.js';
import { hallCourt } from './hallCourt.js';
import { hillBroadwayRoof } from './hillBroadwayRoof.js';
import { ageeGables } from './ageeGables.js';
import { clinchHouse } from './clinchHouse.js';
import { laurelHip } from './laurelHip.js';
import { ageeRoof } from './ageeRoof.js';
import { twelfthRoof } from './twelfthRoof.js';
import { ramseyRoof } from './ramseyRoof.js';
import { oakShed } from './oakShed.js';
import { mimosaRoof } from './mimosaRoof.js';
import { vanRoof } from './vanStreet.js';
import { sherrodRoof } from './sherrodRoofs.js';
import { dawsonRoof } from './dawsonRoofs.js';
import { tulipWorks } from './tulipWorks.js';
import { blackstockRoof } from './blackstockRoof.js';
import { marketCornerRoof } from './marketCornerRoof.js';
import { walnutClinchRoof } from './walnutClinchRoof.js';
import { broadwayWingRoof } from './broadwayWing.js';
import { fairBendRoof } from './fairBend.js';
import { cooperWarehouseRoof } from './cooperWarehouse.js';
import { cooperRoof } from './cooperRoof.js';
import { jonesTank } from './jonesTanks.js';
import { fairRailRoof } from './fairRailRoof.js';
import { samHoustonPorch } from './samHouston.js';
import { highlandRoof } from './highland.js';
import { rockRoof } from './rockStreet.js';
import { jacksonRoof } from './jacksonRoof.js';
import { depotParking } from './depotParking.js';
import { nelsonParking } from './nelsonParking.js';
import { bellParking } from './bellParking.js';
import { visionCars, visionIslands, visionParking } from './visionParking.js';
import { dawsonParking } from './dawsonParking.js';
import { fairParking } from './fairParking.js';
import { landingLot, landingPaint, landingCars } from './landingLot.js';
import { grandParking } from './grandParking.js';
import { vineParking } from './vineParking.js';
import { hillParking } from './hillParking.js';
import { hedgeRow, drawHedgeRow } from './hedgeRow.js';
import { krutchFallFoot, krutchStreams } from './krutch.js';
import { driveWall, driveParking, driveStripes } from './hiltonDrive.js';
import { garageWalls } from './hiltonGarage.js';
import { garage } from './hiltonPlan.js';
import { hilton, hiltonParking, hiltonGarage } from './hilton.js';
import { parkwayRamp, rampJoint } from './parkwayRamp.js';
import { cinderella, cinderellaLighting } from './cinderella.js';
import { tulipLighting, tulipMast } from './tulipMast.js';
import { interstateSign } from './interstateSign.js';
import { parkwaySign } from './parkwaySign.js';
import { parkwayBarrier } from './parkwayBend.js';
import { cutParkway, parkwayWall } from './parkwayWall.js';
import { cutTheatre } from './theatreFountain.js';
import { cutCourt } from './sterchiCourt.js';
import { cutShores } from './shore.js';
import { calhounPart } from './calhouns.js';
import { campusPart, upperPlan } from './campusPlan.js';
import { taylorPart } from './taylorPlan.js';
import { taylorRoofs } from './taylorRoofs.js';
import { cumberlandPart, labBase } from './cumberlandPlan.js';
import { mossmanBuilding } from './mossman.js';
import { cumberlandRoofs } from './cumberlandRoofs.js';
import { campusRoofs } from './campusRoofs.js';
import { schoolPart } from './schoolRoofs.js';
import { kaoDrum, kaoCorner } from './kaoDrum.js';
import { kaoWalls, kaoWing } from './kaoWalls.js';
import { kaoGrounds, kaoSign } from './kaoGrounds.js';
import { kaoEquipment, surveyedRoofs } from './roofProfiles.js';
import { roofTierAnchor } from './roofSites.js';
import { hallDetail } from './hallDetail.js';
import { civicRoof } from './civicRoof.js';
import { stagePart, stage, podium } from './stateStreet.js';
import { dabneyPart, membrane } from './northBay.js';
import { dabneyPlant, dabneyRoofs, wellRing } from './dabney.js';
import { dabneyBay, vision, northRamp } from './surveyProfiles.js';
import { gayStair, gayParapet } from './gayStair.js';
import { viaductParking } from './viaductParking.js';
import { abutmentClearance } from './jacksonRamps.js';
import { heslerBridge } from './heslerPlan.js';
import { campusFootbridge, drawCampusFootbridge } from './campusFootbridge.js';
import { eleventhBridge } from './eleventhPlan.js';
import { coliseumBridge, towerPart } from './coliseumRamps.js';
import { uncoveredCar } from './aerialSeeds.js';
import { fifthIsland, fifthDeck, fifthProfile, fifthBulbs } from './fifth.js';
// Downtown Knoxville from the baked data: terrain, facades, bridges, markings, trees, river, ridgelines.
import * as T from 'three';
import { U, patch, Geo, propMat, rng, PATTERN, FADE, SKY, DECL, clamp, chunk, chunkInst } from './common.js';
import { clinchDeck, CLINCH_REFLECTION } from './clinch.js';
import { HALF } from './world.js';
import { LAND, BUMP, loadLand, groundMat, deckMat, roadPaint } from './land.js';
import { outskirts } from './outskirts.js';
import { buildScenery } from './scenery.js';
import { WALL, BUMP as WALLBUMP, facadeKit, cornice } from './facade.js';
import { roadIndex, lampPlan, buildStreet } from './street.js';
import { buildTrees, inStadium } from './trees.js';
import { grasses, planted, trunkNear } from './plants.js'; import { busBeds, busFront, busPaving, onStation } from './busstation.js';
import { buildStadium } from './stadium.js';
import { rampBlocksParking } from './neylandRamp.js';
import { regasLights, regasParking } from './regasSite.js';
import { regasPart } from './regasBlock.js';
import { millPart } from './millMine.js';
import { lilyPart } from './lilyCorner.js';
import { yardPart } from './millYard.js';
import { depotParked } from './depotDetails.js';
import { depotCornerPart } from './depotCorner.js';
import { backdropPart } from './depotBackdrop.js';
import { tracksPart } from './tracksPlan.js';
import { tracksParked } from './tracksStreet.js';
import { southRoad } from './depotPlan.js';
import { STREET_LIGHT } from './depotPlan.js';
import { blountTerrace } from './blountCourt.js';
import { blountFlats, roofLayout, drawLayout } from './roofLayouts.js';
import { Roofs } from './roofs.js';
import { shrubs } from './park.js'; import { churchBeds } from './church.js'; import { conventionBeds } from './convention.js';
import { crossoverFronts } from './crossover.js'; import { blockFronts } from './courtblock.js'; import { parkFront, parkFronts } from './gaystreet.js';
import { buildMarket, hedges, marketFront, marketLook, spill } from './market.js';
import { MIRROR, isHenley } from './bridge.js';
import { countyBridge } from './portico.js';
import { landingBridge, terraceBeds } from './civic.js';
import { riverfrontDoors } from './riverfrontGarages.js';
import { mimosaShed } from './mimosaSheds.js';
import { deckShapes } from './decks.js';
import { hallMedian } from './hallMedian.js';
import { westernSpans, westernViaduct, westernPiers } from './westernBridge.js';
import { grandSpans, grandSection, grandJoint } from './grandRamps.js';
import { callawaySpans, callawayGantry, callawayJoint, callawayRails } from './callawayRamp.js';
import { middleSpan, blackstockPier, westTerminal } from './blackstockSpans.js';
import { approachGantry, forkGantry } from './blackstockFork.js';
import { gantryRails, forkShoulders, forkBarrier, forkBarriers, westboundShoulders, westboundBarriers, solidBarrier, oakShoulders, oakBarrier, oakBarriers, oakPier } from './i40.js';
import { planHome, dress, brickCoat } from './houses.js'; import { garageLook, deckOf } from './garages.js';
const cvs = (w, h = w) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };

// tick(what, share) is awaited between stages; signs is a kit of shop signs, or nothing
export async function buildCity(W, tex, q, tick = async () => { }, { signs = null } = {}) {
  const scene = new T.Group(), far = new T.Scene(), R = rng(42), core = W.city.core, aniso = q.aniso, out = { scene, far, trees: [], lamps: [], decks: [], pip, roofs: new Roofs(h => { const c = new T.Color(h); return [c.r, c.g, c.b]; }) };
  const img = await loadLand(tex, aniso, W.city.roads), IMG = LAND; await tick('Reading the ground', .45);

  // ---- street lamps: posts, plus a baked map of their pools of light that the ground and walls both read
  // light adds up linearly and falls off as it does under a real lamp: h^3/(h^2+d^2)^1.5
  const LN = 1024, lm = new Float32Array(LN * LN * 3), up = new Float32Array(LN * LN), pool = (x, z, h, k, c, deck) => { const u = (x + HALF) / 2 - .5, v = (z + HALF) / 2 - .5, r = h * 2; for (let j = Math.max(0, Math.ceil(v - r)); j <= Math.min(LN - 1, v + r); j++) for (let i = Math.max(0, Math.ceil(u - r)); i <= Math.min(LN - 1, u + r); i++) { const d = Math.hypot(i - u, j - v) * 2, e = k * Math.max(0, h * h * h / Math.pow(h * h + d * d, 1.5) - .02), o = (j * LN + i) * 3; for (let q2 = 0; q2 < 3; q2++) lm[o + q2] += e * c[q2]; if (deck) up[j * LN + i] += e; } };
  const rix = roadIndex(W);
  out.lamps = lampPlan(W, rix);
  for (const [x, y, z, a, k] of out.lamps) {
    const offset = k === 9 ? 0 : k === 2 ? 2.8 : k === 4 ? .8 : .3;
    const tall = k === 2 || k === 6 || k === 9 && y - W.walkAt(x, z) > 8;
    const raised = (k === 9 ? W.walkAt(x, z) : y) - W.groundAt(x, z) > 4;
    pool(x + Math.sin(a) * offset, z + Math.cos(a) * offset, tall ? 8 : k ? 3.2 : 3.7,
      tall ? .42 : .72, k === 2 ? [1, .8, .57] : [1, .72, .45], raised);
  }
  for (const [x, z, r] of [[80, -322, 9], [70, -350, 8], [92, -285, 8], [-254, 101, 12], [-310, 175, 10], [262, -150, 8]]) pool(x, z, r, .16, [1, .76, .5]);
  tulipLighting(W,pool);
  cinderellaLighting(W,pool);
  for (const [x, z, k] of spill) pool(x, z, 2.7, k, [1, .66, .36]);
  for (const [x, z, h, k, c] of STREET_LIGHT) pool(x, z, h, k, c);
  for (const [x, z] of regasLights) pool(x, z, 3.65, .69, [1, .55, .19]);
  const ld = new Uint8Array(LN * LN * 4); for (let i = 0; i < LN * LN; i++) { for (let q2 = 0; q2 < 3; q2++) ld[i * 4 + q2] = 255 * Math.pow(Math.min(1, lm[i * 3 + q2]), 1 / 2.2); ld[i * 4 + 3] = 255 * (1 - Math.min(1, up[i] / Math.max(lm[i * 3], .02))); } // alpha: how much of it comes from the ground's own lamps, not a bridge's
  const tl = new T.DataTexture(ld, LN, LN); tl.colorSpace = T.SRGBColorSpace; tl.minFilter = tl.magFilter = T.LinearFilter; tl.needsUpdate = true; U.uLamp.value = tl;

  // ---- terrain in 256 m tiles
  const gm = groundMat(img);
  const N = 64; const idx = []; for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const a = j * 65 + i; idx.push(a, a + 65, a + 1, a + 1, a + 65, a + 66); }
  const g0 = W.ground, hAt = (i, j) => i < 0 || j < 0 || i > 512 || j > 512 ? W.outAt(i * 4 - HALF, j * 4 - HALF) : g0[j * 513 + i];
  for (let cj = 0; cj < 8; cj++) for (let ci = 0; ci < 8; ci++) { const p = new Float32Array(65 * 65 * 3), n = new Float32Array(65 * 65 * 3); let k = 0; for (let j = 0; j <= N; j++) for (let i = 0; i <= N; i++) { const I = ci * N + i, J = cj * N + j; p[k] = I * 4 - HALF; p[k + 1] = hAt(I, J); p[k + 2] = J * 4 - HALF; const nx = hAt(I - 1, J) - hAt(I + 1, J), nz = hAt(I, J - 1) - hAt(I, J + 1), l = Math.hypot(nx, 8, nz); n[k] = nx / l; n[k + 1] = 8 / l; n[k + 2] = nz / l; k += 3; }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(p, 3)); g.setAttribute('normal', new T.BufferAttribute(n, 3)); g.setIndex(idx); g.userData.ground = true;   // for tools/holes.js
    if (ci === 0 && cj === 7) cutTheatre(g);
    if (ci === 4 && cj === 1) cutCourt(g);
    if (ci === 7 && cj === 3) cutParkway(g,W);
    cutShores(g, W);
    const m = new T.Mesh(g, gm); m.receiveShadow = true; m.renderOrder = 1; scene.add(m); }   // after everything that stands on it: a street hides most of the ground
  await tick('Raising the hills', .52);

  // ---- surroundings to 4 km, finer beside the square, whose edge they share; then ridgelines to 85 km in their own pass
  { const p = [], nr = [], id = [], M = 129, v = (x, z, e, H) => { const nx = H(x - e, z) - H(x + e, z), nz = H(x, z - e) - H(x, z + e), l = Math.hypot(nx, 2 * e, nz); return nr.push(nx / l, 2 * e / l, nz / l), p.push(x, H(x, z), z) / 3 - 1; };
    for (let j = 0; j < M; j++) for (let i = 0; i < M; i++) { const x = i * 64 - 4096, z = j * 64 - 4096; v(x, z, 64, W.farAt); if (i < M - 1 && j < M - 1 && Math.max(Math.abs(x + 32), Math.abs(z + 32)) > 1216) { const a = j * M + i; id.push(a, a + M, a + 1, a + 1, a + M, a + M + 1); } }
    { const n = 305, at = new Map(), q = (x, z) => { const k = x * 4096 + z; if (!at.has(k)) at.set(k, v(x, z, 4 + 28 * clamp((Math.max(Math.abs(x), Math.abs(z)) - 1100) / 100, 0, 1), W.outAt)); return at.get(k); };
      for (let j = 0; j < n - 1; j++) for (let i = 0; i < n - 1; i++) { const x = i * 8 - 1216, z = j * 8 - 1216, X = Math.abs(x + 4), Z = Math.abs(z + 4); if (X < 1024 && Z < 1024) continue; const R = [[x, z], [x, z + 8], [x + 8, z + 8], [x + 8, z]];
        // against the square, whose posts are 4 m apart, a cell gets one more corner
        let P = R; if (X < 1032 && Z < 1032 && (X < 1024 || Z < 1024)) P = R.flatMap((a, k) => { const b = R[(k + 1) % 4], mx = (a[0] + b[0]) / 2, mz = (a[1] + b[1]) / 2; return X < 1024 && Math.abs(mz) === 1024 || Z < 1024 && Math.abs(mx) === 1024 ? [a, [mx, mz]] : [a]; });
        if (P.length === 4) { const [a, b, c, d] = P.map(t => q(...t)); id.push(a, b, d, d, b, c); } else { const k = P.findIndex(t => t[0] % 8 || t[1] % 8), F = P.slice(k).concat(P.slice(0, k)).map(t => q(...t)); for (let t = 1; t < 4; t++) id.push(F[0], F[t], F[t + 1]); } } }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(nr, 3)); g.setIndex(id); g.userData.ground = true; scene.add(await outskirts(W, g, img, tex, q)); }
  { const nr = 34, na = 480, p = [], id = []; for (let r = 0; r < nr; r++) for (let a = 0; a <= na; a++) { const t = (a % na) * .75 * Math.PI / 180, d = W.farR[r]; p.push(Math.sin(t) * d, W.farH[r * na + a % na] - d * d / 1.5e7 - (r === 0 ? 40 : 0), -Math.cos(t) * d); if (r < nr - 1 && a < na) { const k = r * (na + 1) + a; id.push(k, k + na + 1, k + 1, k + 1, k + na + 1, k + na + 2); } }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setIndex(id); g.computeVertexNormals();
    far.add(new T.Mesh(g, new T.ShaderMaterial({ side: T.DoubleSide, uniforms: U, vertexShader: 'varying vec3 vP,vN; void main(){ vP=position; vN=normal; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: DECL + SKY + `varying vec3 vP,vN; void main(){ float d=length(vP.xz); vec3 dir=normalize(vec3(vP.x,max(vP.y,60.),vP.z)); vec3 s=skyBase(normalize(vec3(dir.x,.012,dir.z))); vec3 n=normalize(vN); if(n.y<0.) n=-n; float l=max(dot(n,uSunDir),0.); vec3 c=(vec3(.09,.1,.05)+vec3(.12,.05,.0)*fbm(vP.xz*.004))*(uSunCol*l*.7+uZen*1.6+uHor*.2)*(.6+.8*fbm(vP.xz*.01)); float k=1.-exp(-d*.000075*uFog); vec3 ridge=mix(s*vec3(.5,.6,.78),s*vec3(.84,.88,.95),smoothstep(6000.,60000.,d)); gl_FragColor=vec4(mix(c,ridge,clamp(k*1.25,0.,1.)),1.); }` }))); }

  // ---- buildings
  const FACADE = PATTERN + IMG + `varying vec4 vW; varying vec4 vS; varying vec3 vP,vN; float gRo,gMe,gF; vec3 gEm;
${WALL}vec3 facade(vec3 c){ gN=vec2(0.); float st=vS.x, sd=floor(vS.y+.5), u=vW.x, v=vW.y, L=vW.z, H=vW.w; gRo=.92; gMe=0.; gF=1.; gEm=vec3(0.);
 if(st>22.5) return trimAt(c);
 if(st>19.5){ if(st<20.5){ vec3 o=roofTop(c,vP.xz,vW.x,floor(vW.y+.5),sd); gRo=gR; gEm=o*lampAt(vP.xz)*uNight*.25; return o; } if(st<21.5){ vec2 h=normalize(vN.xz+vec2(1e-4,0.)); vec2 q=vec2(dot(vP.xz,vec2(-h.y,h.x)),dot(vP.xz,h)/max(vN.y,.2)); setW(q); gRo=.93; float k=fract(sd*7.31); vec3 b=k<.38?vec3(.115,.112,.11):k<.62?vec3(.2,.19,.175):k<.84?vec3(.185,.14,.108):vec3(.13,.15,.135); float md=floor(vW.x+.5); if(md>.5) b=c; float wash=(.72+.56*fbm(q*.2+sd))*(1.-.25*smoothstep(.55,.75,fbm(q*vec2(.7,.12)+sd*3.)));
  if(md>1.5&&md<2.5){ float sm=fract(q.x/.46), rb=1.-smoothstep(.02,.05+gW*1.5,abs(sm-.5)); gRo=.5+.2*fbm(q*.3+sd); return b*(.8+.4*fbm(q*.13+sd))*(1.-.3*rb*clamp(.12/gW,0.,1.))*(1.-.22*smoothstep(.5,.8,fbm(q*vec2(1.6,.14)+sd))); }   // standing-seam metal
  if(md>2.5){ float cl=abs(fract(q.x/.24)-.5)*2., rw=fract(q.y/.36); float ft=clamp(.09/gW,0.,1.); gRo=.85; return b*(.7+.6*h21(floor(q/vec2(.24,.36))))*mix(1.,(.55+.6*(1.-cl*cl))*(.65+.45*smoothstep(0.,.35,rw)),ft)*wash*1.08; }   // clay tile
  return b*asphalt(q,gW)*wash*(.94+.12*vn(q*2.3)); } float h=vW.w-vW.y, u=vW.x; vec3 o=c*(.62+.55*fbm(vec2(u*.35,h*.8)+sd)); o*=1.-.4*smoothstep(.45,.8,fbm(vec2(u*2.3,h*.35)+sd))*smoothstep(1.2,.1,h); o*=1.-.3*(1.-smoothstep(.012,.04+fwidth(u),abs(fract(u/3.05)-.5)*3.05)); gRo=.85; gEm=o*lampAt(vP.xz)*uNight*.4; return o; }
 return wallAt(c); }`;
  const bm = patch(new T.MeshStandardMaterial({ vertexColors: true, roughness: 1, metalness: 1, envMapIntensity: 1.05 }), {
    uniforms: img, vpars: 'attribute vec4 aW; attribute vec4 aS; varying vec4 vW,vS; varying vec3 vP,vN;', v: { begin_vertex: 'vW=aW; vS=aS; vP=position; vN=normal;' }, fpars: FACADE,
    f: { color_fragment: 'diffuseColor.rgb=facade(vColor.rgb);', roughnessmap_fragment: 'float roughnessFactor=gRo;', metalnessmap_fragment: 'float metalnessFactor=gMe;', emissivemap_fragment: 'totalEmissiveRadiance+=gEm;', lights_physical_fragment: 'material.specularF90*=gF;', normal_fragment_maps: `if(vS.x>19.5&&vS.x<20.5){ ${BUMP} }\n${WALLBUMP}`, clipping_planes_fragment: FADE }
  }); out.bm = bm;
  const tiles = new Map(), TS = 512, tile = (x, z) => { const k = Math.floor(x / TS) + ',' + Math.floor(z / TS); if (!tiles.has(k)) tiles.set(k, { p: [], n: [], c: [], w: [], s: [], x: { p: [], n: [], c: [], w: [], s: [] } }); return tiles.get(k); }; // x: brackets, copings and parapet backs, too fine for the shadow map
  // roofs on posts: filling-station canopies, park shelters, boathouses. Posts stand on whatever is below, or in the river
  // A post at a corner where people step off a crossing gives way to a pair, one along each edge; one that would stand in the road moves in under the canopy
  const roadAt = roadIndex(W, r => !r[4]), stand = (x, z, a, b, p, cx, cz) => { const P = p && W.city.cross.some(c => Math.hypot(c[0] / 10 - x, c[1] / 10 - z) < 5) ? [b, p].map(q => { const l = Math.hypot(q[0] - x, q[1] - z) || 1, t = Math.min(2.3, l / 2) / l; return [x + (q[0] - x) * t, z + (q[1] - z) * t]; }) : [[x, z]]; return P.map(([x, z]) => { for (let i = 0; i < 8 && roadAt.edge(x, z) < .5; i++) { const l = Math.hypot(cx - x, cz - z) || 1; x += (cx - x) / l * .25; z += (cz - z) / l * .25; } return [x, z]; }); };
  const yard = new Geo(); function canopy(ring, y, flat, seed) { const n = ring.length, w = seed % 3 === 0; yard.set(w ? '#6b5a47' : '#9a9d9a', w ? .9 : .5, w ? 0 : .5, 0, 5); let cx = 0, cz = 0; for (const p of ring) { cx += p.x / n; cz += p.y / n; } const sh = ring.map(p => { const l = Math.hypot(p.x - cx, p.y - cz) || 1, k = Math.max(0, l - .5) / l; return [cx + (p.x - cx) * k, cz + (p.y - cz) * k]; });
    for (let i = 0; i < n; i++) { const a = sh[i], b = sh[(i + 1) % n], L = Math.hypot(b[0] - a[0], b[1] - a[1]), m = Math.max(1, Math.round(L / 6.5)); if (L < .6) continue; for (let k = 0; k < m; k++) { const x = a[0] + (b[0] - a[0]) * k / m, z = a[1] + (b[1] - a[1]) * k / m, g = Math.max(W.groundAt(x, z), -2.5); if (y - g > 1) for (const [px, pz] of stand(x, z, a, b, k ? null : sh[(i + n - 1) % n], cx, cz)) yard.box(px, (y + g) / 2, pz, .24, y - g, .24); } yard.bar([a[0], y - .22, a[1]], [b[0], y - .22, b[1]], .22); }
    if (flat) { const tri = T.ShapeUtils.triangulateShape(ring, []); yard.set('#8d8f8c', .8); for (const [a, b, c] of tri) { const A = ring[a], B = ring[b], C = ring[c], up = (B.x - A.x) * (C.y - A.y) - (C.x - A.x) * (B.y - A.y) < 0; yard.tri(...(up ? [A, C, B] : [A, B, C]).map(p => [p.x, y - .45, p.y])); } yard.set(w ? '#7c6a55' : '#d9dbd8', .6, .1, 0, 5); for (let i = 0; i < n; i++) { const a = ring[i], b = ring[(i + 1) % n], q2 = [[a.x, y - .45, a.y], [b.x, y - .45, b.y], [b.x, y + .06, b.y], [a.x, y + .06, a.y]]; yard.quad(...q2).quad(...q2.reverse()); } } }
  const _c = new T.Color(); const inStad = inStadium(W);
  const kit = facadeKit(W, pip); const beds = []; kit.fronts.push(...crossoverFronts(W), ...blockFronts(W), ...parkFronts(W)); out.fronts = kit.fronts; out.blanks = kit.blanks;
  northRamp(yard, W.groundAt);
  hallDetail(yard,W.city.parts);
  surveyedRoofs(yard);
  kaoDrum(yard);
  kaoWalls(yard);
  kaoGrounds(yard, W);
  scene.add(kaoSign());
  parkwayWall(W,yard);
  parkwayBarrier(W,yard);
  parkwaySign(W,yard);
  interstateSign(W,yard);
  tulipMast(W,yard);
  cinderella(W,yard,scene);
  function tank(ring, x, z, y1, seed) { let r = 0; for (const p of ring) r += Math.hypot(p.x - x, p.y - z) / ring.length; const g = Math.min(...[0, 1, 2, 3].map(i => W.groundAt(x + Math.cos(i * 1.57) * r, z + Math.sin(i * 1.57) * r))), h = y1 - g, N = 40, G = yard; G.set('#d3d4cf', .55, .15, 0, 5).push(x, 0, z, 0, seed % 6).cyl(0, g + h / 2 - .3, 0, r, h + .6, N).set('#dcddd8', .6, .1, 0, 5).lathe([[r + .12, y1], [r * .5, y1 + r * .075], [.05, y1 + r * .11]], N);
    for (let y = g + 2.4; y < y1 - 1; y += 2.4) G.set('#a9aaa4', .7, .1).cyl(0, y, 0, r + .02, .05, N); G.set('#b9bab4', .5, .4).cyl(0, y1 - .1, 0, r + .14, .3, N).set('#c9b23c', .5, .3); for (let i = 0; i < N; i++) { const a = i / N * 6.2832, b = (i + 1) / N * 6.2832, P3 = (t, y, q2 = r) => [Math.cos(t) * q2, y, Math.sin(t) * q2]; G.bar(P3(a, y1 + .1), P3(a, y1 + 1.1), .03).bar(P3(a, y1 + 1.1), P3(b, y1 + 1.1), .03); }
    const st2 = Math.ceil(h / .28); for (let i = 0; i < st2; i++) { const a = i * .85 / r; G.set('#8e908b', .6, .5).push(0, g + .3 + i * .28, 0, 0, -a).box(r + .45, 0, 0, .85, .05, .3).pop(); if (i % 4 === 0) G.set('#c9b23c', .5, .3).bar([Math.cos(a) * (r + .85), g + .3 + i * .28, Math.sin(a) * (r + .85)], [Math.cos(a) * (r + .85), g + 1.35 + i * .28, Math.sin(a) * (r + .85)], .03); } G.pop(); }
  const drive = new Geo(), driveSpans = [];
  let hasHiltonGarage = false;
  for (const part of W.city.parts) { const [rings, y0d, y1d, [sid0, hex], seed, roof0, gab0, form] = part;
    // A building that has been pulled down keeps its number, not its outline.
    if (!rings[0].length) continue;
    if (seed === 902) grandDormer(part, yard);
    if (seed === 460) samHoustonPorch(part, yard);
    if (seed === 887) riverfrontDoors(part, yard, beds);
    if (mimosaShed(part, yard)) continue;
    // Keep the collision and GIS parts, but draw the surveyed parking
    // decks, connected roof bays and upper exhibition rooms in places.js.
    const layout = roofLayout(part);
    if (layout?.skip) continue;
    if (layout?.draw === hiltonGarage) {
      // A flat lid would cut off the two descending ramps.
      hasHiltonGarage = true;
      garageWalls(drive, driveSpans, y0d / 10 - 1.5);
      drawLayout(yard, layout, garage.low);
      continue;
    }
    const regas = regasPart(part);
    if (regas === 'historic' || millPart(part) || lilyPart(part) || yardPart(part) || depotCornerPart(part) || backdropPart(part) || tracksPart(part)) continue;
    if (calhounPart(part)) continue;
    if (roofTierAnchor(part) || towerPart(part)) continue;
    const dabney = dabneyPart(part);
    if (dabney === 'upper') continue;
    const taylor = taylorPart(part);
    if (taylor === 'upper') continue;
    const campus = campusPart(part) || cumberlandPart(part);
    if (campus === 'skip' || campus === labBase) continue;
    const school = schoolPart(part);
    if (school === 'plant') continue;
    // The monitor's pitched cap and walls are one mesh in surveyedRoofs.
    if (seed === 538 && y1d === 160) continue;
    if (kaoCorner(part) || kaoWing(part)) continue;
    if (slipRoof(yard,part)) continue;
    if (stagePart(part)) { stage(yard); continue; }
    if (quayPart(part)) { jonesQuay(yard); continue; }
    if (riverboatPart(part)) { riverboatLanding(yard); continue; }
    if (seed === 17 && y1d === 317 && rings[0][0] === 4548) { podium(yard); continue; }
    if (seed === 453 && [9233, 9348, 10150].includes(rings[0][0])) {
      if (y1d === 500) vision(yard);
      continue;
    }
    let y1 = y1d / 10; const y0 = y0d / 10 - 1.5, P = rings.map(r => { const o = []; for (let i = 0; i < r.length; i += 2) o.push(new T.Vector2(r[i] / 10, r[i + 1] / 10)); return o; }); let cx = 0, cz = 0; for (const v of P[0]) { cx += v.x; cz += v.y; } cx /= P[0].length; cz /= P[0].length; if (sid0 === 10) continue; if (sid0 === 9) { if (!jonesTank(yard, W, part)) tank(P[0], cx, cz, y1, seed); continue; } const open = sid0 === 8, t = tile(cx, cz); _c.set(hex); let lk = kit.recipe(cx, cz, open ? 5 : sid0, seed, (y1d - y0d) / 10, [_c.r, _c.g, _c.b]); if (lk.skip) continue; lk = marketLook(lk, P[0]); const home = gab0 && !open && !lk.kn && sid0 < 5 && sid0 !== 3 ? planHome(W, kit, P, y0 + 1.5, y1, seed, pip) : null; if (home) { if (lk.st === 4) lk.col = home.col; else if (lk.st) { _c.set(brickCoat(seed)); lk = kit.recipe(cx, cz, 0, seed, (y1d - y0d) / 10, [_c.r, _c.g, _c.b]); } } const sid = lk.st, col = lk.col; if (lk.poly) { P.length = 1; P[0] = lk.poly.map(p => new T.Vector2(...p)); } if (lk.omit) {
      // Inclusive ranges, last vertices first so earlier indices stay put.
      for (let k = 0; k < lk.omit.length; k += 2) P[0].splice(lk.omit[k], lk.omit[k + 1] - lk.omit[k] + 1);
    }
    if (campus === 52.2) P[0] = upperPlan.map(p => new T.Vector2(...p));
    if (dabney === 'base') {
      dabneyBay(yard, P[0]);
      dabneyRoofs(yard, P[0]);
      lk = { ...lk, lid: 1, bare: 1, y1: membrane };
    }
    // Volunteer Hall has a paved courtyard above the garage. Keep the
    // garage walls but omit both the stall shader and parked vehicles.
    const courtyard = seed === 182 && rings[0][0] === -9124;
    // The surveyed west roof rises over the rear bank. Keep its wall
    // datum fixed when checking other flat roofs against the terrain.
    const westJackson = jacksonRoof(part, yard);
    if (westJackson) lk = { ...lk, lid: 1, bare: 1 };
    // Splitting G10 changes the footprint used to scatter plant. The
    // arena continuation had no rooftop units past the garage.
    if (seed === 826 && sid0 === 0 && y1d === 204 && cz > 1024) lk = { ...lk, bare: 1 };
    // The survey levels on these flat roofs refer to the membrane.
    if (regas === 'roof') lk = { ...lk, bare: 1 };
    // The aerial shows these three bays by the tracks without plant.
    if (seed === 501 && rings[0][0] < -3600 && rings[0][1] < -5000) lk = { ...lk, bare: 1 };
    // Low return between the Hilton shaft and the service wing.
    if (seed === 435 && y1d === 379) lk = { ...lk, lid: 1, bare: 1 };
    if (taylor === 'base') lk = { ...lk, lid: 1, bare: 1, y1: 39.8 };
    if (campus) lk = { ...lk, lid: 1, bare: 1, y1: campus };
    if (school) lk = { ...lk, lid: 1, bare: 1, y1: school === 'upper' ? 71.63 : y1 };
    if (seed === 619 || seed === 566 ||
        seed === 625 || seed === 538 || (seed === 366 && y1d === 403) ||
        (seed === 182 && [494,497].includes(y1d)) ||
        (seed === 937 && [581,636].includes(y1d)) || (seed === 562 && [524,574].includes(y1d)))
      lk = { ...lk, lid: 1, bare: 1 };
    if (seed === 111 && [8937,8119,7972].includes(rings[0][0])) {
      lk = { ...lk, lid: 1, bare: 1 };
      if (rings[0][0] === 8937) civicRoof(yard);
    }
    const profile = landingResidence(part, yard, out.roofs.measured) ??
      broadwayWingRoof(part, yard) ?? fairBendRoof(part, yard) ??
      cooperWarehouseRoof(part, yard) ?? cooperRoof(part, yard) ?? fairRailRoof(part, yard, P[0]) ??
      walnutClinchRoof(part, yard, P[0]) ?? marketCornerRoof(part, yard, P[0]) ??
      southCentralRoof(part, yard) ?? middleRoof(part, yard, P[0]) ?? broadwayRoof(part, yard) ?? flagshipRoof(part, yard);
    if (profile === 'skip') continue;
    const commerce = commerceRoof(part, yard, t);
    const hallRoof = jonesHallRoof(part, yard);
    const survey = profile ?? commerce ?? hallRoof ?? textilesRoof(part, yard) ?? stadiumHillRoof(part, yard, P[0]) ?? rockRoof(part, yard) ?? highlandRoof(part, yard);
    if (survey) lk = { ...lk, ...survey };
    const gar = sid === 6 ? garageLook(part) : null; if (gar?.skip) continue; const gab = lk.lid ? 0 : lk.gab || gab0, roof = lk.roof || roof0; if (lk.y1) y1 = lk.y1;  if (!gab && !westJackson) { let g = -99; const b = new T.Box2().setFromPoints(P[0]); for (let x = b.min.x + 2; x < b.max.x; x += 6) for (let z = b.min.y + 2; z < b.max.y; z += 6) if (pip(x, z, P)) g = Math.max(g, W.groundAt(x, z)); const lid = y1 - (sid !== 4 && y1 - y0 > 6 ? sid === 3 ? .5 : 1.1 : 0); if (g > lid - .1 && g < lid + 2.5) y1 += g + .12 - lid; } const flat = !(gab > 0), par = flat && !open && !lk.man && !lk.lid && sid !== 4 && y1 - y0 > 6 ? (lk.parapet ?? layout?.parapet ?? (sid === 3 ? .5 : 1.1)) : 0, H = y1 - (y0 + 1.5);
    let o = t; const v = (x, y, z, nx, ny, nz, c, w0, w1, w2, w3, s) => { o.p.push(x, y, z); o.n.push(nx, ny, nz); o.c.push(c[0], c[1], c[2]); o.w.push(w0, w1, w2, w3); o.s.push(s, seed, kd, lk.code); }; let kd = 0, lift = 0;
    const quad = (a, b, ya, yb, nx, nz, c, u0, u1, L, s, vb = 0) => { const V = (p, y, u) => v(p.x, y, p.y, nx, 0, nz, c, u, y - y0 - 1.5 + vb, L, H + vb, s); V(a, ya, u0); V(a, yb, u0); V(b, ya, u1); V(b, ya, u1); V(a, yb, u0); V(b, yb, u1); };
    const measuredBuilding = seed === 313 ? lowerDriveRoof : seed === 264 ? tulipWorks : seed === 492 ? arthurRoof : seed === 632 ? arthurGables : seed === 890 ? clarkRoof :
      seed === 916 ? sherrodHillRoof :
      seed === 204 ? clarkHouse :
      seed === 754 ? hallCourt.bind(null, W) :
      seed === 616 ? ageeGables :
      seed === 295 ? clinchHouse :
      seed === 636 ? laurelHip :
      seed === 789 ? ageeRoof :
      seed === 334 ? twelfthRoof :
      seed === 612 ? ramseyRoof :
      seed === 748 ? oakShed :
      seed === 691 ? mimosaRoof :
      seed === 928 ? vanRoof :
      seed === 757 ? blackstockRoof :
      seed === 461 || seed === 175 ? sherrodRoof :
      seed === 631 || seed === 5 ? dawsonRoof : null;
    if (measuredBuilding && measuredBuilding(part, yard, t.walls ??= [], ([x,z], [u,w], bottom, top) => {
      const L = Math.hypot(u-x,w-z);
      kd = 3;
      quad({x,y:z}, {x:u,y:w}, bottom, top, (w-z)/L, (x-u)/L, col, 0, L, L, sid);
    })) continue;
    if (layout?.draw === blountFlats) blountTerrace(yard);
    const [ro, rt] = layout?.draw === blountFlats ? [albedo([252,252,250]),0] :
      seed === 566 ? [albedo(roof),0] :
      seed === 619 && y1d === 274 ? [albedo([105,122,136]),0] :
      courtyard ? [albedo([200,153,133]), 0] : gar ? [gar.deck, 5] : roofKind(roof, sid, seed), capc = capOf(sid, seed, col, ro);
    if (layout?.draw === hilton) capc[0] = new T.Color('#c8c8bf').toArray();
    const capAt = (a, b, ia, ib, nx, nz, o) => { const lo = y1 - .12, hi = y1 + .05, A = [a.x + nx * o, a.y + nz * o], B = [b.x + nx * o, b.y + nz * o], C = [ia.x - nx * .05, ia.y - nz * .05], D = [ib.x - nx * .05, ib.y - nz * .05], f = (P4, n) => { for (const i of [0, 1, 2, 0, 2, 3]) v(...P4[i], ...n, capc[0], 0, 0, 1, 1, 23); };
      f([[A[0], hi, A[1]], [B[0], hi, B[1]], [D[0], hi, D[1]], [C[0], hi, C[1]]], [0, 1, 0]); f([[D[0], hi, D[1]], [D[0], lo, D[1]], [C[0], lo, C[1]], [C[0], hi, C[1]]], [-nx, 0, -nz]); if (o) f([[A[0], hi, A[1]], [A[0], lo, A[1]], [B[0], lo, B[1]], [B[0], hi, B[1]]], [nx, 0, nz]); };
    const stepped = hedgeRow(part);
    if (open) canopy(P[0], y1, flat, seed); else if (!gar && !stepped) P.forEach((ring, ri) => {   // garages.js builds the walls of garages
      let A = 0; for (let i = 0; i < ring.length; i++) { const a = ring[i], b = ring[(i + 1) % ring.length]; A += a.x * b.y - b.x * a.y; } if ((A > 0) !== (ri === 0)) ring.reverse(); // outer rings wind so that the normal below faces out
      const n = ring.length, seg = []; for (let i = 0; i < n; i++) { const a = ring[i], b = ring[(i + 1) % n], L = a.distanceTo(b); if (L > .05) seg.push({ a, b, L, an: Math.atan2(b.y - a.y, b.x - a.x) }); }
      const inn = new Map(), ins = lk.man ? lk.man[1] : .27; if (par || lk.man) seg.forEach((e, i) => { const f = seg[(i + seg.length - 1) % seg.length], n1 = [(e.b.y - e.a.y) / e.L, -(e.b.x - e.a.x) / e.L], n0 = [(f.b.y - f.a.y) / f.L, -(f.b.x - f.a.x) / f.L], k = ins / Math.max(.35, 1 + n0[0] * n1[0] + n0[1] * n1[1]), p = new T.Vector2(e.a.x - (n0[0] + n1[0]) * k, e.a.y - (n0[1] + n1[1]) * k); inn.set(e.a, p); inn.set(f.b, p); });
      // near-straight neighbors share one run of windows
      const m = seg.length; if (!m) return; let s0 = 0; const turn = (p, q2) => Math.abs(((q2.an - p.an + Math.PI * 3) % (Math.PI * 2)) - Math.PI); for (let i = 0; i < m; i++) if (turn(seg[(i + m - 1) % m], seg[i]) > .5) { s0 = i; break; }
      const ord = seg.slice(s0).concat(seg.slice(0, s0)), base = y0 + 1.5, up = base - W.groundAt(cx, cz) > 3.2, runs = []; let i = 0; while (i < m) { let j = i + 1, L = ord[i].L; while (j < m && turn(ord[j - 1], ord[j]) < .5) L += ord[j++].L; runs.push({ s: ord.slice(i, j), L }); i = j; }
      // a run faces a street, a yard, or hides against its neighbor
      for (const r of runs) { const at = f => { let d = f * r.L; for (const e of r.s) { if (d <= e.L) return [e.a.x + (e.b.x - e.a.x) * d / e.L, e.a.y + (e.b.y - e.a.y) * d / e.L, (e.b.y - e.a.y) / e.L, -(e.b.x - e.a.x) / e.L]; d -= e.L; } const e = r.s.at(-1); return [e.b.x, e.b.y, (e.b.y - e.a.y) / e.L, -(e.b.x - e.a.x) / e.L]; }; let hit = 0; for (const f of [.12, .5, .88]) { const [x, z, nx, nz] = at(f), e = kit.partAt(x + nx * 1.2, z + nz * 1.2, part); if (e && e.y1 > base + Math.max(2, H * .3, H - 14) && e.y0 < base + 6) hit++; } const [x, z, nx, nz] = at(.5), st = kit.street(x, z, nx, nz), town = cx > -330 && cz < 350; r.st = st; r.at = at;
        r.k = sid > 2 && sid !== 5 || ri || lk.hall ? 3 : hit > 1 && (sid !== 2 || H < 25) && H < 60 ? 2 : !town ? 3 : st && st[1] !== 5 ? (up ? 3 : 0) : sid === 2 || H > 34 && !lk.ks ? 3 : 1; if (lk.mk && marketFront(x, z) || parkFront(x, z)) r.k = 2, r.mk = 1; r.c = (r.k === 1 || r.k === 2) && (sid === 0 && lk.pt || sid === 1) ? lk.side : col; const gs = [.1, .3, .5, .7, .9].map(f => { const [x, z, nx, nz] = at(f); return W.walkAt(x + nx * 2.2, z + nz * 2.2); }).sort((a, b) => a - b); r.g = gs[3]; }
      // floors count up from the main street: on a slope the downhill side shows a basement
      if (ri === 0) { let m = null; for (const r of runs) if (r.k === 0 && (!m || r.L * (r.st[1] < 3 ? 3 : 1) > m.L * (m.st[1] < 3 ? 3 : 1))) m = r; lift = home ? home.floor - base : lk.fl ? lk.fl - base : up || lk.hall || sid > 2 && sid !== 5 ? 0 : clamp((m || runs.reduce((a, b) => b.L > a.L ? b : a)).g - base, 0, Math.max(0, H - 5)); }
      const h2 = (seed * .7548) % 1, sb = base + lift, Hs = H - lift, g0 = sid < 2 && Hs > 7.4 && Hs < 11 ? Math.max(3.4, Hs * .47) : Math.min(4.8 + .5 * h2, Hs * .8), ck = sid < 2 ? clamp(Hs / 15, .5, 1) : 1;
      runs.forEach((r, ii) => { kd = r.k; let u = 0; const nb = runs.length > 1 ? [runs[(ii + runs.length - 1) % runs.length], runs[(ii + 1) % runs.length]] : [], fine = kd === 0 || kd === 3; r.s.forEach((e, k) => { const nx = (e.b.y - e.a.y) / e.L, nz = -(e.b.x - e.a.x) / e.L;
          const custom = layout && driveWall(drive, layout.draw, e, y0, y1, driveSpans);
          if (custom) r.custom = true;
          else quad(e.a, e.b, y0, y1, nx, nz, r.c, u, u + e.L, r.L, sid, -lift);
          u += e.L;
          if (lk.man) { const [rise, d, hx] = lk.man, l = Math.hypot(rise, d), N = [nx * rise / l, d / l, nz * rise / l], A = inn.get(e.a), B = inn.get(e.b), t1 = y1 + rise, c = new T.Color(hx), rc = [c.r, c.g, c.b], O = [nx * .35, nz * .35], S = (q, y, k, n, c, s) => v(q.x + O[0] * k, y, q.y + O[1] * k, ...n, c, 0, 0, 1, H, s); for (const [q, y, k] of [[e.a, y1 - .1, 1], [A, t1, 0], [B, t1, 0], [e.a, y1 - .1, 1], [B, t1, 0], [e.b, y1 - .1, 1]]) S(q, y, k, N, rc, 21); for (const [q, y] of [[A, t1], [A, y1], [B, y1], [A, t1], [B, y1], [B, t1]]) S(q, y, 0, [-nx, 0, -nz], capc[1], 22); cornice(t, seed, e.a, e.b, nx, nz, y1, kit.PROF[1], lk.trim, 0, .2, .2, .8); }
          // Only full exterior quads emitted above. An open canopy or a
          // garage has no such face. Stay inside the edges of the mesh.
          if (!custom && ri === 0 && e.L >= 6 && y1 - y0 >= 4) {
            (t.walls ??= []).push([e.a.x - nz * .15, e.a.y + nx * .15,
              e.b.x + nz * .15, e.b.y - nx * .15, y0 + .15, y1 - .15]);
          }
          if (par) { o = t.x; const ia = inn.get(e.a), ib = inn.get(e.b); quad(ib, ia, y1 - par, y1, -nx, -nz, capc[1], u, u - e.L, 1, 22); capAt(e.a, e.b, ia, ib, nx, nz, ri === 0 && !(fine && sid < 2) ? .05 : 0); o = t; if (!custom && ri === 0 && e.L > .8) { const big = fine && sid < 2, pr = kit.PROF[big ? lk.c : 3], d = Math.max(...pr.map(p => p[0])) * ck, ex = n => n && n.k !== 2 && (n.k !== 1) === fine ? d : 0; cornice(t, seed, e.a, e.b, nx, nz, y1, pr, big ? lk.cor || lk.trim : sid < 2 ? [.36, .34, .3] : col.map(q2 => q2 * 1.06), big && lk.c === 0 && r.L < 90 ? (1.15 + h2 * .5) * ck : 0, k ? 0 : ex(nb[0]), k < r.s.length - 1 ? 0 : ex(nb[1]), ck);
            if (kd === 0 && sid < 2 && Hs > 7) cornice(t, seed, e.a, e.b, nx, nz, sb + g0, [[0, -.3], [.1, -.28], [.14, -.06], [.24, .0], [.24, .07], [0, .12]], lk.trim); } } });
        if (r.custom) return;
        if (kd === 2 && sid < 2 && ri === 0 && !r.mk) { const [x, z, nx, nz] = r.at(.5), e = kit.partAt(x + nx * 1.2, z + nz * 1.2, part); kit.blanks.push({ x, z, nx, nz, L: r.L, h0: e ? e.y1 : base, h1: y1, seed }); }
        if (kd === 0 && r.L > 5 && !up && !(seed === 619 && y1d === 207)) { const [x, z, nx, nz] = r.at(.5); kit.fronts.push({ x, z, nx, nz, L: r.L, y: sb, H: Hs, g0, sid, seed, st: r.st, at: r.at, lk }); } });
    });
    if (westJackson || hallRoof || taylor === 'base') continue;
    if (dabney === 'base') P.push(wellRing());
    const yr = gar ? y1 : y1 - par; const tr = T.ShapeUtils.triangulateShape(P[0], P.slice(1)), all = P.flat(); const rc = albedo(roof);
    const ra0 = seg0(P[0]); const deck = gar && !gar.cap && !courtyard ? deckOf(part) : null; if (deck) out.decks.push([P, deck.seedAt || deck.at, ra0, gar.fill, gar.late]);
    if (deck && deck.split) for (const [rs, h, a, b, c] of deck.split) { const F = rs.map(r => r.map(p => new T.Vector2(...p))), f = F.flat(), l = Math.hypot(b, 1, c); for (const q2 of T.ShapeUtils.triangulateShape(F[0], F.slice(1))) { const [A, B, D] = q2.map(i => f[i]); for (const p of (B.x - A.x) * (D.y - A.y) - (D.x - A.x) * (B.y - A.y) > 0 ? [A, D, B] : [A, B, D]) v(p.x, h(p.x, p.y), p.y, -b / l, 1 / l, -c / l, ro, -ra0, rt, 1, H, 20); } }
    else if (flat) for (const [a, b, c] of tr) { const A = all[a], B = all[b], D = all[c], w = (B.x - A.x) * (D.y - A.y) - (D.x - A.x) * (B.y - A.y); for (const p of w > 0 ? [A, D, B] : [A, B, D]) open ? v(p.x, yr, p.y, 0, 1, 0, rc.map(q2 => q2 * .9), 2, 0, 1, H, 21) : v(p.x, yr, p.y, 0, 1, 0, ro, -ra0, rt, 1, H, 20); }
    else { // pitched: gable, gable across, hip, or a sloped skirt round a flat middle, with eaves, fascia and soffit
      const ring = P[0], ty = form ? form[0] : 3, rh = gab / 10; let bl = 0, bd = [1, 0]; if (form && ty < 4) bd = [Math.cos(form[1] / 57.2958), Math.sin(form[1] / 57.2958)]; else for (let i = 0; i < ring.length; i++) { const a = ring[i], b = ring[(i + 1) % ring.length], L = a.distanceTo(b); if (L > bl) { bl = L; bd = [(b.x - a.x) / L, (b.y - a.y) / L]; } }
      let u0 = 1e9, u1 = -1e9, w0 = 1e9, w1 = -1e9; for (const p of ring) { const u = p.x * bd[0] + p.y * bd[1], w = -p.x * bd[1] + p.y * bd[0]; u0 = Math.min(u0, u); u1 = Math.max(u1, u); w0 = Math.min(w0, w); w1 = Math.max(w1, w); }
      const um = (u0 + u1) / 2, wm = (w0 + w1) / 2, hu = (u1 - u0) / 2, hw = (w1 - w0) / 2, gable = ty < 3, hr = gable ? hu : Math.max(0, hu - hw * .95), sl = form ? albedo(form.slice(3)) : rc, [sr, sg, sb] = form ? form.slice(3) : [1, 1, 1], cover = !form ? 0 : sg > sr * 1.045 && sg > 105 ? 2 : sr > sb * 1.24 && sr > 150 ? 3 : 1, rw = [cover, 0, 1, H], rcol = sl.map(q2 => q2 * (cover === 2 ? .85 : cover === 3 ? .85 : .8) + .01), O = .42, F = .2, n = ring.length, trim = lk.trim || [.5, .48, .44];
      if (seed === 386 && hillBroadwayRoof(part, yard) ||
          (seed === 932 || seed === 875) && eleventhGables(part, yard)) {
        if (home) dress(home, W, t, sid, col, { ring, y1, rh:0, bd, col:rcol, w:rw, flatWing:true }, q.leaves > 30, beds);
        continue;
      }
      const T3 = (a, b, c, col3, st3, w = [0, 0, 1, H], flip) => { const e1 = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], e2 = [c[0] - a[0], c[1] - a[1], c[2] - a[2]]; let nn = [e1[1] * e2[2] - e1[2] * e2[1], e1[2] * e2[0] - e1[0] * e2[2], e1[0] * e2[1] - e1[1] * e2[0]]; const l = Math.hypot(...nn); if (l < 1e-5) return; nn = nn.map(q2 => q2 / l); const pts = [a, b, c]; if (flip(nn)) { pts.reverse(); nn = nn.map(q2 => -q2); } for (const q2 of pts) v(...q2, ...nn, col3, ...(typeof w === 'function' ? w(q2) : w), st3); };
      const upw = nn => nn[1] < 0, dn = nn => nn[1] > 0, Q4 = (a, b, c, d, ...r3) => { T3(a, b, c, ...r3); T3(a, c, d, ...r3); };
      if (stepped) {
        kd = 3;
        drawHedgeRow(Q4, t.walls ??= [], y0, sid, col, rcol, trim);
        continue;
      }
      if (ty > 3) { // skirt
        const w = Math.min(form[2] / 10, hw * .8), ins = ring.map((p, i) => { const a = ring[(i + n - 1) % n], b = ring[(i + 1) % n], la = a.distanceTo(p) || 1, lb = p.distanceTo(b) || 1, n0 = [(p.y - a.y) / la, -(p.x - a.x) / la], n1 = [(b.y - p.y) / lb, -(b.x - p.x) / lb], k = 1 / Math.max(.35, 1 + n0[0] * n1[0] + n0[1] * n1[1]); return [(n0[0] + n1[0]) * k, (n0[1] + n1[1]) * k]; }), ey = y1 - O * rh / w;
        for (let i = 0; i < n; i++) { const a = ring[i], b = ring[(i + 1) % n], ia = ins[i], ib = ins[(i + 1) % n], at3 = (p, q2, o, y) => [p.x + q2[0] * o, y, p.y + q2[1] * o], A = at3(a, ia, O, ey), B = at3(b, ib, O, ey), out3 = nn => nn[0] * (ia[0] + ib[0]) + nn[2] * (ia[1] + ib[1]) < 0;
          Q4(A, B, at3(b, ib, 0, y1), at3(a, ia, 0, y1), rcol, 21, rw, upw); Q4(A, B, [B[0], ey - F, B[2]], [A[0], ey - F, A[2]], trim, 23, undefined, out3); Q4([A[0], ey - F, A[2]], [B[0], ey - F, B[2]], at3(b, ib, -.1, ey - F), at3(a, ia, -.1, ey - F), trim.map(q2 => q2 * .7), 23, undefined, dn); }
        const { bands, tops } = shrink(ring, w), yh = q2 => y1 + rh * q2 / w; for (const [R1, R2, d1, d2] of bands) R1.forEach((a, i) => { const j = (i + 1) % R1.length, b = R1[j]; Q4([a.x, yh(d1), a.y], [b.x, yh(d1), b.y], [R2[j].x, yh(d2), R2[j].y], [R2[i].x, yh(d2), R2[i].y], rcol, 21, rw, upw); });
        for (const [inr, d] of tops) for (const [a, b, c] of T.ShapeUtils.triangulateShape(inr, [])) { const yl = yh(d); T3([inr[a].x, yl, inr[a].y], [inr[b].x, yl, inr[b].y], [inr[c].x, yl, inr[c].y], ro, 20, [-ra0, rt, 1, H], upw); }
      } else {
        const pt = (u, w, y) => [u * bd[0] - w * bd[1], y, u * bd[1] + w * bd[0]], UW = p => [p.x * bd[0] + p.y * bd[1], -p.x * bd[1] + p.y * bd[0]], ey = y1 - O * rh / hw, U = hu + O, V2 = hw + O, y2 = y1 + rh, R0 = hr + (gable ? O : 0);
        for (const s2 of [-1, 1]) { const a = pt(um - U, wm + s2 * V2, ey), b = pt(um + U, wm + s2 * V2, ey), c = pt(um + R0, wm, y2), d = pt(um - R0, wm, y2), lo = q2 => [q2[0], q2[1] - F, q2[2]], sd = nn => (nn[0] * -bd[1] + nn[2] * bd[0]) * s2 < 0; Q4(a, b, c, d, rcol, 21, rw, upw); Q4(a, b, lo(b), lo(a), trim, 23, undefined, sd); Q4(lo(a), lo(b), pt(um + U, wm + s2 * (hw - .1), ey - F), pt(um - U, wm + s2 * (hw - .1), ey - F), trim.map(q2 => q2 * .7), 23, undefined, dn);
          // The open slips expose both pitches from below.
          if (marinaCanopy(part)) Q4(lo(a),lo(b),lo(c),lo(d),trim,23,undefined,dn);
          for (const e of [-1, 1]) { const A = pt(um + e * U, wm + s2 * V2, ey), T2 = pt(um + e * R0, wm, y2), ends = nn => (nn[0] * bd[0] + nn[2] * bd[1]) * e < 0; if (gable) { Q4(A, T2, lo(T2), lo(A), trim, 23, undefined, ends); Q4(lo(A), lo(T2), pt(um + e * (hu - .1), wm, y2 - F), pt(um + e * (hu - .1), wm + s2 * V2, ey - F), trim.map(q2 => q2 * .7), 23, undefined, dn); } else if (s2 > 0) { const A2 = pt(um + e * U, wm - V2, ey); T3(A, A2, T2, rcol, 21, rw, upw); Q4(A, A2, lo(A2), lo(A), trim, 23, undefined, ends); Q4(lo(A), lo(A2), pt(um + e * (hu - .1), wm - V2, ey - F), pt(um + e * (hu - .1), wm + V2, ey - F), trim.map(q2 => q2 * .7), 23, undefined, dn); } } }
        // walls run up to the underside of the slope, which closes the gable ends
        const yr2 = (u, w) => y1 + rh * clamp(gable ? 1 - Math.abs(w - wm) / hw : Math.min(1 - Math.abs(w - wm) / hw, (hu - Math.abs(u - um)) / Math.max(hu - hr, .1)), 0, 1) - .03;
        for (let i = 0; i < n; i++) { const a = ring[i], b = ring[(i + 1) % n], [ua, wa] = UW(a), [ub, wb] = UW(b), L = a.distanceTo(b); if (L < .05) continue; const nx = (b.y - a.y) / L, nz = -(b.x - a.x) / L, cut = [0, 1]; if ((wa - wm) * (wb - wm) < 0) cut.splice(1, 0, (wm - wa) / (wb - wa)); for (let k = 0; k + 1 < cut.length; k++) { const f0 = cut[k], f1 = cut[k + 1], q2 = f => [a.x + (b.x - a.x) * f, a.y + (b.y - a.y) * f], [x0, z0] = q2(f0), [x1, z1] = q2(f1), h0 = yr2(ua + (ub - ua) * f0, wa + (wb - wa) * f0), h1 = yr2(ua + (ub - ua) * f1, wa + (wb - wa) * f1); if (Math.max(h0, h1) < y1 + .06) continue; const own = sid < 2 || sid === 4, wv = q2 => [Math.hypot(q2[0] - a.x, q2[2] - a.y), own ? q2[1] - (home ? home.floor : y0 + 1.5) : 1.2, L, own ? 2.9 : 3]; Q4([x0, y1, z0], [x1, y1, z1], [x1, Math.max(h1, y1), z1], [x0, Math.max(h0, y1), z0], col.map(q2 => q2 * .97), own ? sid : 23, wv, nn => nn[0] * nx + nn[2] * nz < 0); } }
        if (home) dress(home, W, t, sid, col, { ring, y1, rh, um, wm, hu, hw, hr, bd, gable, col: rcol, w: rw }, q.leaves > 30, beds);
      }
      if (home && ty > 3) dress(home, W, t, sid, col, { ring, y1, rh: 0, bd, col: rcol, w: rw }, q.leaves > 30, beds); }
    if (commerce) commerce.finish();
    if (flat && par && sid !== 6 && sid !== 7 && !lk.bare) {
      if (layout) out.roofs.measured.push(...drawLayout(yard, layout, yr));
      else out.roofs.add(P, yr, H, sid, seed, ra0);
    }
  }
  // move an outline inward by w, as the slopes of a skirted roof climb. Every edge that shrinks to nothing on the way is dropped, and a ring that pinches itself carries on as two, so the slopes always meet
  function shrink(ring, w) {
    const bands = [], tops = [], todo = [[ring.slice(), 0]];
    for (let it = 0; it < 90 && todo.length; it++) { const [R, d] = todo.pop(); if (d > w - 1e-3) { tops.push([R, d]); continue; }
      let ch = true; while (ch && R.length > 2) { ch = false; for (let i = 0; i < R.length; i++) { const p = R[i], a = R[(i + R.length - 1) % R.length], b = R[(i + 1) % R.length], la = p.distanceTo(a), lb = p.distanceTo(b), k = ((p.x - a.x) * (b.y - p.y) - (p.y - a.y) * (b.x - p.x)) / (la * lb || 1), f = ((p.x - a.x) * (b.x - p.x) + (p.y - a.y) * (b.y - p.y)); if (la < .03 || Math.abs(k) < 1e-3 || Math.abs(k) < .004 && f < 0) { R.splice(i, 1); ch = true; break; } } } if (R.length < 3) continue;
      const n = R.length, N = R.map((a, i) => { const b = R[(i + 1) % n], l = a.distanceTo(b); return [(b.y - a.y) / l, -(b.x - a.x) / l]; }), V = R.map((_, i) => { const p = N[(i + n - 1) % n], q2 = N[i], k = 1 / Math.max(.02, 1 + p[0] * q2[0] + p[1] * q2[1]); return [-(p[0] + q2[0]) * k, -(p[1] + q2[1]) * k]; });
      let t = w - d; for (let i = 0; i < n; i++) { const j = (i + 1) % n, e = [-N[i][1], N[i][0]], c = -((V[j][0] - V[i][0]) * e[0] + (V[j][1] - V[i][1]) * e[1]); if (c > 1e-6) t = Math.min(t, R[i].distanceTo(R[j]) / c); }
      let cut = null; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { if (j === i || (j + 1) % n === i) continue; const a = R[j], b = R[(j + 1) % n], m = N[j], gap = (R[i].x - a.x) * m[0] + (R[i].y - a.y) * m[1], sp = V[i][0] * m[0] + V[i][1] * m[1] + 1; if (gap > -1e-4 || sp < 1e-4) continue; const h = -gap / sp; if (h >= t) continue; const x = R[i].x + V[i][0] * h, y = R[i].y + V[i][1] * h, l = a.distanceTo(b), f = ((x - a.x - V[j][0] * h) * -m[1] + (y - a.y - V[j][1] * h) * m[0]), g = ((b.x + V[(j + 1) % n][0] * h - a.x - V[j][0] * h) * -m[1] + (b.y + V[(j + 1) % n][1] * h - a.y - V[j][1] * h) * m[0]); if (l > .05 && f > .02 && f < g - .02) { t = h; cut = [i, j]; } }
      const Q = R.map((p, i) => new T.Vector2(p.x + V[i][0] * t, p.y + V[i][1] * t)); bands.push([R, Q, d, d + t]); if (cut) { const [i, j] = cut, arc = (a, b) => { const o = []; for (let k = a; ; k = (k + 1) % n) { o.push(Q[k]); if (k === b) return o; } }; todo.push([arc(i, j), d + t], [[Q[i], ...arc((j + 1) % n, (i + n - 1) % n)], d + t]); } else todo.push([Q.slice(), d + t]);
    }
    return { bands, tops };
  }
  // what covers a flat roof: 0 white membrane, 1 stone ballast, 2 bitumen rolls, 3 rusty gravel, 4 metal, 5 parking
  // [cap, inner face] of a parapet: glazed tile, stone or folded metal on top; roofing turned up behind, or bare wall
  function capOf(sid, seed, col, ro) { const f = seed * .7548 % 1, g = seed * .3247 % 1, L = h => { const c = new T.Color(h); return [c.r, c.g, c.b]; }; const cap = sid === 0 ? L(['#8a4b34', '#9d9484', '#6d706e', '#b9b4a6', '#54402f'][f * 5 | 0]) : sid === 1 ? L(['#b8ad98', '#9a9284', '#7b7d79'][f * 3 | 0]) : L(['#8f928f', '#b6b4ab', '#5f6361', '#a59f92'][f * 4 | 0]); return [cap, g < .62 ? ro.map(q2 => q2 * .82) : g < .84 ? L('#2f2d2b') : col.map(q2 => q2 * .8)]; }
  // the photo is stretched bright, and the air in it adds blue: take both out before calling the color paint
  function albedo(q) { const P = [0, 1, 2].map(i => Math.max(.012, Math.pow(q[i] / 255, 2.2) - [.022, .036, .05][i])), Y = P[0] * .3 + P[1] * .59 + P[2] * .11, K = Math.pow(Y, .36) * .91; return P.map(v => (v * .75 + Y * .25) * K); }
  // bluish dark roofs are black membrane under a blue sky, not blue metal
  function roofKind([a, b, c], sid, seed) { const l = (a + b + c) / 3, w = (a - c) / (l + 1), f = seed * .618 % 1; 
    const D = albedo([a, b, c]); if (l > 158) { const k = f < .16 ? .72 : .92 + .14 * f; return [D.map(q2 => q2 * k), 0]; } if (w > .2) return [D.map(q2 => q2 * 1.5), 3]; return [D.map(q2 => q2 * 1.75 + .012), b > a * 1.04 || l < 112 ? 2 : 1]; }
  function pip(x, z, P) { let c = false; for (const r of P) for (let i = 0, j = r.length - 1; i < r.length; j = i++) { const a = r[i], b = r[j]; if ((a.y > z) !== (b.y > z) && x < (b.x - a.x) * (z - a.y) / (b.y - a.y) + a.x) c = !c; } return c; }
  function seg0(r) { let b = 0, a = 0; for (let i = 0; i < r.length; i++) { const p = r[i], q2 = r[(i + 1) % r.length], L = p.distanceTo(q2); if (L > b) { b = L; a = -Math.atan2(q2.y - p.y, q2.x - p.x); } } return a; }
  for (const t of tiles.values()) { const g = new T.BufferGeometry(), F = (k, n) => new T.Float32BufferAttribute(t[k].concat(t.x[k]), n), core = t.p.length / 3; g.setAttribute('position', F('p', 3)); g.setAttribute('normal', F('n', 3)); g.setAttribute('color', F('c', 3)); g.setAttribute('aW', F('w', 4)); g.setAttribute('aS', F('s', 4)); const m = new T.Mesh(g, bm); m.userData.facadeWalls = t.walls; m.castShadow = m.receiveShadow = true; m.onBeforeShadow = () => g.setDrawRange(0, core); m.onAfterShadow = () => g.setDrawRange(0, Infinity); scene.add(m); }
  const pm = propMat(); out.pm = pm;
  const atVision = W.city.roads.some(r => r[0][0] === 8939 && r[0][1] === -1153);
  if (atVision) visionIslands(W, yard);
  scene.add(mossmanBuilding(pm, W));
  scene.add(taylorRoofs(yard, pm, W.city.parts), ...cumberlandRoofs(yard, pm));
  scene.add(...campusRoofs(yard, pm), dabneyPlant(pm));
  { const m = new T.Mesh(yard.done(), pm); m.castShadow = m.receiveShadow = true; scene.add(...chunk(m, 700), kaoEquipment(pm)); }
  if (drive.p.length) {
    const mesh = new T.Mesh(drive.done(), pm);
    mesh.name = 'hilton_drive';
    mesh.castShadow = mesh.receiveShadow = true;
    mesh.userData.facadeWalls = driveSpans;
    scene.add(mesh);
  }
  await tick('Laying brick on Gay Street', .62);

  // ---- bridges and viaducts
  const bridgeParking = [];
  { const p = [], nn = [], dd = [], g = new Geo(), wide = W.city.decks.filter(d => d[1] > 90), near = d => { let hit = 0, n = 0; for (let i = 0; i < d.length; i += 9) { n++; for (const w of wide) { let ok = false; for (let j = 0; j < w[0].length; j += 3) if (Math.hypot(d[i] - w[0][j], d[i + 1] - w[0][j + 1]) < w[1] / 2 + 35) { ok = true; break; } if (ok) { hit++; break; } } } return hit > n * .6; };
    fifthIsland(g, W);
    gayStair(g);
    hallMedian(g);
    const shapes = deckShapes(W.city.decks.filter(([d, w10]) => !(w10 < 60 && near(d) || landingBridge([d, w10])))); let nth = 0; const below = roadIndex(W, r => !r[4]);      // r[4]: a road on a bridge
    const oak = oakShoulders(shapes.D), fork = forkShoulders(shapes.D);
    if (fork) forkGantry(W, g);
    const callaway = callawaySpans(shapes.D);
    grandSpans(shapes.D, g);
    if (callaway.length) callawayGantry(W,g);
    const westbound = westboundShoulders(shapes.D), western = westernSpans(shapes.D);
    for (const dk of shapes.D) {
      if (summitSpan(dk.src)) {
        // The joint deck carries its own raised curbs. Keep the shader's
        // curb outside its roadway, as for the bus station.
        if (dk.src[0][0] === 3511) summitDeck(W, g, (...verts) => {
          for (const [q, v, s] of verts) { p.push(...q); nn.push(0, 1, 0); dd.push(v, s, 40, 0); }
        });
        nth++;
        continue;
      }
      if (campusFootbridge(dk.src)) { drawCampusFootbridge(g); nth++; continue; }
      if (countyBridge(dk.src) || heslerBridge(dk.src) || eleventhBridge(dk.src) || coliseumBridge(dk.src)) { nth++; continue; }
      const viaduct = clinchDeck(dk);
      const approach = callaway.includes(dk);
      let bareShoulder = false;
      const { P, w } = dk, [d, w10, cl, name] = dk.src, side = dk.side.map(v => [v[0] * w, v[1] * w]), onWestern = western.includes(dk), offset = .02 + nth++ % 6 * .008, lift = onWestern || rampJoint(dk.src) ? .028 : offset;      // a hair apart, so that two decks sharing a patch don't flicker
      if (name === 'North Gay Street') bridgeParking.push(...viaductParking(W, lift));
      const ac = (i, s) => s < 0 ? dk.lo[i] : dk.hi[i], at = (i, s, dy) => { const v = ac(i, s) / w; return [P[i][0] + side[i][0] * v, P[i][1] + dy + (dk.roll?.[i] ?? 0) * ac(i, s), P[i][2] + side[i][1] * v]; }; let run = 0; const steel = /South Gay/.test(name || ''), tint = dk === westbound || dk === oak ? -4 : name === 'North Gay Street' ? -3 : name === 'West 5th Avenue' ? -2 : steel ? -1 : /Clinch/.test(name || '') ? 1 : /Church/.test(name || '') ? 2.35 : 0, top = (...v) => { for (const [q2, a, b] of v) { p.push(...q2); nn.push(0, 1, 0); dd.push(a, b, dk === westbound || dk === oak || dk === fork || dk.grand || approach || onWestern ? Math.abs(a) : w, bareShoulder ? -4 : tint); } }; let acc = 20, arch = null; const hen = isHenley([d, w10, cl, name]), over = middleSpan(dk) || !steel && !hen && !westernViaduct(dk) && !/Clinch/.test(name || '') && P.some(q2 => q2[1] - W.groundAt(q2[0], q2[2]) > 9);
      if (westernViaduct(dk)) westernPiers(g, dk, W.groundAt);
      if (dk === westbound) westboundBarriers(g, dk, lift);
      if (dk === oak) oakBarriers(g, dk, lift);
      if (dk === fork) {
        forkBarriers(g, dk, lift);
        gantryRails(g, dk, lift);
        approachGantry(W,g);
      }
      // Use one render offset on the shared slab. Return to the
      // per-span offset on the first unchanged cross section.
      const rise = i => (approach || dk.grand) && dk.roll[i] !== undefined ? .028 : lift;
      if (approach) callawayRails(g,dk,rise(0));
      const fifth = name === 'West 5th Avenue';
      if (fifth) {
        fifthDeck(dk.src, g, top);
        fifthBulbs(W, g);
        fifthProfile(dk.src).forEach(({ point }, i) => { P[i] = point(0); });
      }
      for (let i = 0; i + 1 < P.length; i++) { const a = at(i, -1, rise(i)), b = at(i, 1, rise(i)), c = at(i + 1, 1, rise(i+1)), e = at(i + 1, -1, rise(i+1)); const r2 = run + Math.hypot(P[i + 1][0] - P[i][0], P[i + 1][2] - P[i][2]), A = [a, ac(i, -1), run], B = [b, ac(i, 1), run], C = [c, ac(i + 1, 1), r2], E = [e, ac(i + 1, -1), r2]; run = r2;
        bareShoulder = grandSection(dk,i) || (dk === fork || approach) && dk.roll[i] !== undefined;
        if (!fifth) top(A, B, C, A, C, E);
        if (viaduct?.(i)) continue; // clinch.js draws the sidewalks, parapets and vaulted underside here
        for (const s of hen || fifth ? [] : [-1, 1]) { const mix = (a, b, t) => a.map((v, k) => v + (b[k] - v) * t), e0 = at(i, s, 0), e1 = at(i + 1, s, 0), T5 = [0, .25, .5, .75, 1], off = T5.map(t => shapes.on(...mix(e0, e1, t), dk)), lev = T5.map(t => { const q = mix(e0, e1, t), k = 1 + 1.6 / w * Math.sign(s) * s, c = P[i]; return W.groundAt(c[0] + (q[0] - c[0]) * k, c[2] + (q[2] - c[2]) * k) > q[1] - .55; }), up = (q, h) => [q[0], q[1] + h, q[2]];
          if (grandJoint(dk,i,s) || approach && callawayJoint(dk,i,s)) continue;
          if (off.every(v => v) || busFront(...mix(e0, e1, .5).filter((_, k) => k !== 1))) continue; const cuts = off.some(v => v) ? [0, 1, 2, 3].filter(k => !(off[k] && off[k + 1])).map(k => [k / 4, k / 4 + .25]) : [[0, 1]];       // no kerb or railing where another deck carries on
          for (const [f0, f1] of cuts) { const m0 = mix(e0, e1, f0), m1 = mix(e0, e1, f1), t0 = up(m0, .05), t1 = up(m1, .05), b0 = up(m0, -1.5), b1 = up(m1, -1.5); g.set(steel ? '#5d7f74' : '#b9b1a2', .8, 0, 0, 5); if (s > 0) g.quad(t0, t1, b1, b0); else g.quad(t1, t0, b0, b1); if (lev[f0 * 4] && lev[f1 * 4]) continue;      // no railing where the ground outside is as high as the deck
            if (grandSection(dk,i) || approach && bareShoulder || dk === westbound && solidBarrier(i, s) || dk === oak && oakBarrier(i) || dk === fork && forkBarrier(dk, i)) continue;
            if (name === 'North Gay Street') {
              gayParapet(g,m0,m1,s,i===1 && s>0,i===0);
              continue;
            }
            g.set(steel ? '#4f7369' : '#c7bfb0', .7, 0).bar(up(m0, 1), up(m1, 1), .16, 4, 1, true).bar(up(m0, .5), up(m1, .5), .08, 4, 1, true); g.bar(m0, up(m0, 1.05), .12, 4, 1, true);
            if (f1===1 && westTerminal(dk,i)) g.bar(m1, up(m1,1.05), .12, 4, 1, true);
          }
        }
        if (!fifth) g.set('#6d685f', .95).quad(at(i, -1, -1.5), at(i + 1, -1, -1.5), at(i + 1, 1, -1.5), at(i, 1, -1.5));
        // Keep the downstream pier sequence when the ramp head moves.
        const axis = dk.axis ?? P;
        const L = Math.hypot(axis[i + 1][0] - axis[i][0], axis[i + 1][2] - axis[i][2]); acc += L;
        // The ramp's pier feet reach through the sloping bank. Seat
        // their caps inside the soffit without arches across Oak.
        const crossing = blackstockPier(dk,i);
        const overOak = grandSection(dk,i) || approach && bareShoulder || dk === oak && oakBarrier(i) || dk === fork && forkBarrier(dk, i), seat = overOak || crossing !== undefined;
        const pier = seat ? oakPier(dk,crossing ?? i) : P[i];
        if (grandSection(dk,i)) {
          // Seat the uphill end of the level cap in the rolled soffit.
          const m = dk.roll[i] ?? 0;
          pier[1] += Math.max(0,m*(dk.lo[i]+dk.hi[i])/2 + Math.abs(m)*w - .04);
        }
        const clear = v => below.edge(pier[0] + side[i][0] * v, pier[2] + side[i][1] * v) > .9;                        // a pier waits for a spot off the road below, and past sixty metres stands on whatever legs it can
        if (over && !abutmentClearance(P[i][0],P[i][2]) && acc > (steel ? 46 : 38) && ([-.6, 0, .6].every(clear) || acc > 62 && (clear(-.6) || clear(.6)) || acc > 80)) { acc = 0; const legs = [-.6, .6].filter(clear), [x, y, z] = pier, gy = Math.max(W.groundAt(x, z), -4) - (seat ? .55 : 0), h = y - gy - (seat ? 1.43 : 1.5); if (h > 3) { const a2 = Math.atan2(side[i][0], side[i][1]); g.set('#a39c8f', .9, 0, 0, 5); g.push(x, gy + h / 2, z, 0, a2 + Math.PI / 2, 0); if (h > 14) { g.box(0, 0, 0, w * 1.7, h, 3); g.box(0, h / 2 - .6, 0, w * 2, 1.2, 3.6); g.box(0, -h / 2 + 3, 0, w * 2, 5, 4.6); } else { for (const v of legs.length ? legs : [-.6, .6]) g.box(w * v, 0, 0, 1.4, h, 1.4); g.box(0, h / 2 - .5, 0, w * 1.9, 1, 1.7); } g.pop(); if (arch && crossing === undefined) archSpan(g, arch, i, P, side, h, steel); arch = h > 10 && !overOak ? i : null; } else arch = null; } } }
    parkwayRamp(W, g, (...verts) => {
      for (const [q, v, s] of verts) { p.push(...q); nn.push(0, 1, 0); dd.push(v, s, Math.abs(v), -4); }
    });
    busPaving((P, uv, tint) => P.forEach((q2, i) => { p.push(...q2); nn.push(0, 1, 0); dd.push(...uv[i], 40, tint); }));
    const G = new T.BufferGeometry(); G.setAttribute('position', new T.Float32BufferAttribute(p, 3)); G.setAttribute('normal', new T.Float32BufferAttribute(nn, 3)); G.setAttribute('aD', new T.Float32BufferAttribute(dd, 4)); const m = new T.Mesh(G, deckMat(img)); m.receiveShadow = m.castShadow = true; scene.add(m); const M = new T.Mesh(g.done(), propMat({ side: T.DoubleSide })); M.castShadow = M.receiveShadow = true; scene.add(...chunk(M, 1024)); }
  function archSpan(g, i0, i1, P, side, h, steel) { const n = 12, a = P[i0], b = P[i1], L = Math.hypot(b[0] - a[0], b[2] - a[2]), rise = Math.min(h * .8, L * .32); for (const s of [-.72, .72]) { let prev = null; for (let k = 0; k <= n; k++) { const t = k / n, x = a[0] + (b[0] - a[0]) * t + side[i0][0] * s, z = a[2] + (b[2] - a[2]) * t + side[i0][1] * s, yd = a[1] + (b[1] - a[1]) * t - 1.6, y = yd - 1 - rise * Math.pow(Math.abs(t * 2 - 1), 2.1); g.set(steel ? '#5d7f74' : '#c2baaa', .85, steel ? .3 : 0, 0, 5); if (prev) g.bar(prev, [x, y, z], steel ? .5 : .95); if (k % (steel ? 1 : 2) === 0 && k && k < n) g.bar([x, y, z], [x, yd, z], steel ? .28 : .5); if (steel && prev && k > 1) g.bar(prev, [x, yd, z], .2); prev = [x, y, z]; } } }

  // ---- lane paint
  // stalls stand where the photo shows rows of cars; a mapped lot with no rows gets an even pattern, left empty
  const shade = (x, z) => { const u = (x - 78) * .41 + (z + 326) * .912, v = (x - 78) * .912 - (z + 326) * .41; return u > -60 && u < -30 && v > -18 && v < 21; }; // behind the stage the photo's dark shapes are purple-leaved trees and their shadows, not cars
  const stalls = [], spots = [], uncovered = [], { cars, rows } = W.cars, mids = [];
  const stripes = [];
  let landingLines;
  for (let i = 0; i < rows.length; i += 4) {
    const [X, Z, a, n] = rows.slice(i, i + 4);
    const x = X / 10, z = Z / 10, c = Math.cos(a / 57.2958), s = Math.sin(a / 57.2958);
    if ((X === -843 && Z === -5229) || (X === -861 && Z === -5338) ||
        (X === -974 && Z === -5293) || (X === -1071 && Z === -5237)) {
      if (X === -843) stripes.push(...vineParking());
      // The west end overlaps the adjacent mapped lot. Keep the original
      // centers so the automatic lot filler does not add an extra row.
      for (let k = 0; k <= n; k++) {
        const v = (k - n / 2) * 2.7;
        mids.push([x - v * s, z + v * c]);
      }
      continue;
    }
    if ((X === -1442 && Z === 4364) || (X === -1356 && Z === 4325)) {
      // One survey covers both detected rows on West Hill.
      if (X === -1442) stripes.push(...hillParking());
      mids.push([x, z]);
      continue;
    }
    // Only the short row at the east end was detected. Keep it and
    // its midpoints so the lot filler and parked cars stay seeded.
    if (X === -1732 && Z === -7233) stripes.push(...depotParking());
    if ((X === 8721 && Z === -8432) || (X === 8657 && Z === -8553)) {
      if (X === 8721) stripes.push(...nelsonParking());
      continue;
    }
    if (X === -5459 && Z === -769) {
      // This detected row crosses the aisle. Keep its lot occupied
      // for the fallback below and use the two surveyed rows instead.
      stripes.push(...fairParking());
      mids.push([x, z]);
      continue;
    }
    // Replace seven crossing rows with the five curved banks at Grand.
    // Keep all old midpoints for the fallback lot check below.
    // One straight detected row at Volunteer Landing crosses the
    // aisle and the grass. The markings bend with the parking lot.
    const landing = X === 6545 && Z === 1828;
    if (landing) landingLines = landingLot();
    const measured = landing ? landingPaint(landingLines) : grandParking(X,Z);
    if (measured) stripes.push(...measured);
    for (let k = 0; k <= n; k++) {
      const v = (k - n / 2) * 2.7, x1 = x - v * s, z1 = z + v * c;
      // False stalls at Atchley and the Heins yard. Keep the midpoints
      // to suppress the fallback lot stripes, but omit the false paint.
      if (!measured && !abutmentClearance(x1,z1) && !(X === 9920 && Z === 8719 || X === -8852 && Z === -3741 || X === -8352 && Z === -3225)) stripes.push([x1 - 2.45 * c, z1 - 2.45 * s, x1 + 2.45 * c, z1 + 2.45 * s]);
      mids.push([x1, z1]);
    }
  }
  if (hasHiltonGarage) stripes.push(...driveStripes());
  stalls.push(stripes);
  for (let i = 0; i < cars.length; i += 6) {
    const x = cars[i] / 10, z = cars[i + 1] / 10, a = cars[i + 2] / 57.2958;
    // Clearing the old eave pixels exposes two detections against the
    // north G10 rail and Broadway wall. Neither ever occupied a slot.
    // Discard before drawing orientations or shuffling the game-day tents.
    // The old outline of Yardley Flats covered a third, on Florida Street.
    if ((x === -288.2 && z === 912.2) || (x === -279.2 && z === -991.2) || (x === 741.2 && z === -1017.8)) continue;
    // Two false detections under the old Jones tank rims had no RNG slot.
    if ((x === 989.8 && z === 360.2) || (x === 1004.2 && z === 334.8)) continue;
    // Along Daniels the old Cooper gable covered three pieces of roof
    // shadow. Keep these detections out of the seeded draws as well.
    if ((x === -448.2 && z === -995.8) || (x === -443.2 && z === -998.8) || (x === -439.2 && z === -1001.2)) continue;
    if (uncoveredCar(x, z)) { uncovered.push([x, z, Math.atan2(Math.cos(a), Math.sin(a)) + (i % 12 ? Math.PI : 0), undefined, cars.slice(i + 3, i + 6)]); continue; }
    // The new wall at Tickle changes the ground clearance beneath a false
    // detection. Give it its original slot until the seeded draws are done.
    if (W.parkingSeed(x, z) || (W.surfAt(x, z) - W.walkAt(x, z) < 1.8 && !trunkNear(x, z, 2.7) && !shade(x, z))) {
      spots.push([x, z, Math.atan2(Math.cos(a), Math.sin(a)) + (R() < .5 ? Math.PI : 0), undefined, cars.slice(i + 3, i + 6)]);
    }
  }
  const underRamp = rampBlocksParking(W);
  for (let i = spots.length - 1; i >= 0; i--) if (onStation(...spots[i]) || underRamp(...spots[i])) spots.splice(i, 1);
  for (const l of W.city.lots) { const P = [[]]; for (let i = 0; i < l.length; i += 2) P[0].push(new T.Vector2(l[i] / 10, l[i + 1] / 10)); if (mids.some(([x, z]) => pip(x, z, P))) continue; const bb = new T.Box2().setFromPoints(P[0]), a = -seg0(P[0]), ux = Math.cos(a), uz = Math.sin(a), c = bb.getCenter(new T.Vector2()), D = bb.min.distanceTo(bb.max) / 2, L = []; const ok = (x, z) => pip(x, z, P) && W.surfAt(x, z) - W.groundAt(x, z) < 1.6;
    for (let v = -D, row = 0; v < D; v += row++ % 2 ? 6.2 : 11.5) for (let u = -D; u < D; u += 2.75) { const x = c.x + ux * u - uz * v, z = c.y + uz * u + ux * v; if (!(ok(x, z) && ok(x + uz * 2.4, z - ux * 2.4) && ok(x - uz * 2.4, z + ux * 2.4))) continue; for (const s of [-1.375, 1.375]) if (s < 0 || R() < .5) L.push([x + ux * s + uz * 2.5, z + uz * s - ux * 2.5, x + ux * s - uz * 2.5, z + uz * s + ux * 2.5]); } stalls.push(L); }
  // This paved lot is missing from both the detected rows and lot polygons.
  if (W.city.roads.some(r => r[3] === 'Dawson Street')) stalls.push(dawsonParking());
  if (W.city.parts.some(p => p[4] === 151 && p[0][0][0] === 10223)) stalls.push(bellParking());
  if (atVision) stalls.push(visionParking());
  scene.add(...chunk(roadPaint(W, img, stalls, pip), 700));
  await tick('Painting the lanes', .66);

  // The same shorelines constrain both the bank plants and the water.
  // ShapeGeometry uses north-positive Y before it rotates onto the ground.
  const ponds = W.city.ponds.flatMap(([polys, lvl]) => polys.map(rings => ({
    lvl, P: rings.map(r => {
      const points = [];
      for (let i = 0; i < r.length; i += 2) points.push(new T.Vector2(r[i] / 10, -r[i + 1] / 10));
      return points;
    })
  })));
  const low = shrubs(W, rix.edge, q.shadow > 1600).concat(q.shadow > 1600 ? beds.concat(terraceBeds, churchBeds, hedges, grasses, busBeds, conventionBeds(W)) : []);
  buildTrees(planted(W), out, scene, q, inStad, low, (x, z) => ponds.some(({ P }) => pip(x, -z, P)));
  await tick('Turning the leaves', .72);

  // ---- water: the river and the ponds
  // Reflections in World's Fair Park lake. Both canopy profiles use the
  // amphitheater's local axes from places.js.
  { const lake = CLINCH_REFLECTION + `
vec3 fairLake(vec3 p, vec3 r, vec3 sky, inout vec3 deep, inout float glint){
 vec3 light=uSunCol*max(uSunDir.y,0.)*.12+uZen*.45+uHor*.4;
 deep=vec3(.018,.095,.087)*light;
 // Broken, low tree line around the pond.
 float bank=1.-smoothstep(.06,.23,r.y+.08*(vn(r.xz*29.)-.5));
 vec3 col=mix(sky,vec3(.072,.103,.062)*light,bank);
 glint*=1.-bank;
 vec2 axis=vec2(.91086,-.41270), side=vec2(-axis.y,axis.x), d=p.xz-vec2(-308.375,160.15);
 vec2 q=vec2(dot(d,axis),dot(d,side)), v=vec2(dot(r.xz,axis),dot(r.xz,side));
 if(v.x<-.05 && q.x>0.){
   float t=-q.x/v.x, z=abs(q.y+t*v.y), y=p.y+r.y*t;
   float roof=30.+5.4*exp(-abs(z-11.75)*.26)-.58*max(z-12.,0.);
   float k=(1.-smoothstep(24.,27.,z))*(1.-smoothstep(roof-.6,roof+.6,y));
   col=mix(col,light*mix(vec3(.026,.027,.022),vec3(.58,.55,.49),smoothstep(roof-6.,roof-4.,y)),k);
   glint*=1.-k;
   if(q.x>19.){
     t=(19.-q.x)/v.x; z=abs(q.y+t*v.y); y=p.y+r.y*t;
     float bow=sqrt(max(0.,1.-z*z/160.)), lip=17.55+5.15*bow;
     float cover=(1.-smoothstep(12.3,13.,z))*(1.-smoothstep(lip+.3,lip+1.,y));
     vec3 stage=mix(vec3(.22,.19,.15),vec3(.018,.02,.022),smoothstep(15.,16.,y));
     col=mix(col,light*mix(stage,vec3(.63,.61,.57),smoothstep(lip-1.3,lip-.8,y)),cover);
     glint*=1.-cover;
     deep*=1.-cover*.5;
   }
 }
 // Lake poles and the concrete footings at the ends of the stays.
 for(int i=0;i<6;i++){
   vec2 a=i<2 ? vec2(26.8,12.3) : vec2(35.,i<4 ? 7.6 : 16.4);
   a.y*=i%2==0 ? 1. : -1.;
   vec2 delta=a-q;
   float t=max(0.,dot(delta,v)/max(dot(v,v),.001)), y=p.y+r.y*t;
   float w=i<2 && y>14.7 ? .145 : .6;
   float hit=1.-smoothstep(w*.7,w+.06+t*.015,length(delta-v*t));
   hit*=1.-smoothstep(0.,.2,y-(i<2 ? 24. : 14.8));
   col=mix(col,light*(y>14.7 ? .55 : .16),hit);
   glint*=1.-hit;
   deep*=.68+.32*smoothstep(.4,2.,length(delta));
 }
 clinchPool(p,r,light,col,deep,glint);
 return col;
}`;
    const fallFoot = krutchFallFoot();
    const wm = (o, define) => new T.ShaderMaterial({ transparent: true, defines: define ? { [define]: 1, FALL_AT: fallFoot.map(v => v.toFixed(3)).join() } : {}, uniforms: { ...U, uR: { value: o } }, vertexShader: 'varying vec3 vP; void main(){ vec4 w=modelMatrix*vec4(position,1.); vP=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }', fragmentShader: DECL + SKY + (define === 'FAIR_LAKE' ? lake : MIRROR) + `uniform float uR; varying vec3 vP;
 vec2 wv(vec2 p,float t){ return vec2(vn(p+vec2(t,t*.6))-vn(p+vec2(.35+t,t*.6)),vn(p+vec2(t,t*.6))-vn(p+vec2(t,.35+t*.6))); }
 void main(){ vec3 v=vP-cameraPosition; float L=length(v); v/=L; vec2 p=vP.xz; float k=1./(1.+L*.004); float cat=smoothstep(.38,.62,fbm(p*vec2(.011,.017)+uTime*.006)); vec2 g=(wv(p*.23,uTime*.16)*.34+wv(p*.8+7.,-uTime*.42)*.4*k+wv(p*mat2(2.6,1.,-1.,2.6),uTime*.8)*.42*k*k)*uR*(.12+.42*cat);
 #ifdef FAIR_LAKE
 g+=wv(p*mat2(6.,-3.,3.,6.),uTime*1.35)*.29*(1.-smoothstep(.06,.32,length(fwidth(p))));
 #endif
 vec3 n=normalize(vec3(g.x,1.,g.y)); vec3 r=reflect(v,n); r.y=abs(r.y)+.01; float f=.03+.97*pow(1.-max(dot(-v,n),0.),5.); r=normalize(r); vec3 sk=skyBase(r); float bk=1.-smoothstep(.015,.16,r.y+(vn(vec2(atan(r.x,r.z)*26.,1.))-.5)*.07); sk=mix(sk,(uHor*.2+uZen*.4)*vec3(.6,.72,.42),bk*.62); vec3 deep=vec3(.05,.052,.026)*(uSunCol*max(uSunDir.y,.05)*.5+uZen*1.6+uHor*.25); float s=max(dot(r,uSunDir),0.); sk=mix(sk,vec3(dot(sk,vec3(.3,.5,.2))),.3)*.92;
 float glint=(pow(s,1400.)*9.+pow(s,160.)*.35)*(.3+f);
 #ifdef FAIR_LAKE
 sk=fairLake(vP,r,sk,deep,glint);
 #else
 sk=spans(vP,r,sk);
 #endif
 #ifdef SHADED
 // Trees close over Krutch Park's ponds. Their undersides fill most of
 // the reflection, and the brown stony bottom shows close by. The fall
 // sends rings across the upper pond and leaves foam below its lip.
 { vec3 dim=uSunCol*max(uSunDir.y,0.)*.1+uZen*.5+uHor*.28; vec2 q=r.xz/(r.y+.35);
 float gap=smoothstep(.55,.74,fbm(q*3.1+vP.xz*.05)), leaf=vn(q*17.+vP.xz*.3), light=smoothstep(.5,.8,fbm(vP.xz*.55+4.));
 sk=mix(dim*mix(vec3(.035,.05,.022),vec3(.13,.17,.06),leaf),sk,gap*.42); glint*=gap*.25;
 deep=dim*mix(vec3(.13,.125,.075),vec3(.62,.47,.24),light*(.35+.65*vn(vP.xz*3.7)));
 float fd=distance(vP,vec3(FALL_AT)), rings=sin(fd*11.-uTime*6.+2.*vn(vP.xz*2.))*exp(-fd*.55);
 sk*=1.+.5*rings; deep*=1.+.35*rings;
 float foam=smoothstep(1.15,.15,fd+.55*(vn(vP.xz*7.+uTime*vec2(1.3,-.9))-.5)); foam*=.35+.65*vn(vP.xz*23.-uTime*2.1);
 vec3 white=mix(dim,vec3(dot(dim,vec3(.3,.5,.2))),.75)*1.7; sk=mix(sk,white,foam); deep=mix(deep,white,foam); }
 #endif
 vec3 c=mix(deep,sk,f)+uSunCol*glint;
 float cl=fbm(p*.012+uTime*.01); c*=.93+.14*cl; vec3 hw=uHero-vec3(0.); float hd=length(p-hw.xz); float ring=(1.-smoothstep(4.,26.,hd))*step(uHero.y,1.)*(.5+.5*sin(hd*1.7-uTime*9.)); c+=ring*.25*(uHor+uSunCol*.1); gl_FragColor=vec4(haze(c,vP,cameraPosition),1.); }` });
    // Keep the triangulated shores and the water levels available to the
    // block exporter. The river's outline comes from the terrain above it.
    const river = new T.Mesh(new T.PlaneGeometry(8192, 8192).rotateX(-Math.PI / 2), wm(1));
    river.userData.water = 'river';
    river.position.y = .15;
    scene.add(river);
    const stream = [];
    for (const { P, lvl } of ponds) {
      const shape = new T.Shape(P[0]), park = pip(-275, -160, P), shaded = Math.hypot(P[0][0].x - 140, P[0][0].y - 180) < 60;
      shape.holes = P.slice(1).map(h => new T.Path(h));
      const outline = new T.ShapeGeometry(shape).rotateX(-Math.PI / 2);
      if (shaded) { stream.push(...outline.translate(0, lvl + .12, 0).toNonIndexed().attributes.position.array); continue; }
      const pond = new T.Mesh(outline, wm(.45, park && 'FAIR_LAKE'));
      pond.userData.water = park ? 'lake' : 'pond';
      pond.position.y = lvl + .12;
      scene.add(pond);
    }
    // Krutch Park's three ponds, with the channels between them.
    const falls = new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(stream.concat(krutchStreams()), 3));
    const pools = new T.Mesh(falls, wm(.45, 'SHADED'));
    pools.material.side = T.DoubleSide;
    pools.name = 'krutch_ponds';
    pools.userData.water = 'pond';
    scene.add(pools);
  }

  buildStadium(W, scene);

  out.market = buildMarket(W, scene, q, signs);
  buildStreet(W, out, scene, q, rix, signs);

  // ---- parked cars you can step on
  out.cars = { list: [], mesh: [] };
  { const sp = spots, curbParking = [], deckCars = (decks, R, sp) => { for (const [P, yAt, a0, fill] of decks) { const bb = new T.Box2().setFromPoints(P[0]), a = -a0, ux = Math.cos(a), uz = Math.sin(a); for (let v0 = Math.floor((-uz * bb.min.x + ux * bb.min.y - 200) / 17) * 17; v0 < 2200; v0 += 17) { if (v0 < -2200) continue; for (const row of [9.2, 14.4]) for (let k = -800; k < 800; k++) { if (R() > fill) continue; const u = k * 2.72, v = v0 + row, x = ux * u - uz * v, z = uz * u + ux * v; if (x < bb.min.x || x > bb.max.x || z < bb.min.y || z > bb.max.y || !pip(x + uz * 2.6, z - ux * 2.6, P) || !pip(x - uz * 2.6, z + ux * 2.6, P) || Math.abs((W.deckSeedAt || W.surfAt)(x, z) - yAt(x, z)) > 2.5) continue; const y = yAt(x, z); if (Math.abs(yAt(x + uz * 2.6, z - ux * 2.6) - y) > .5 || Math.abs(yAt(x - uz * 2.6, z + ux * 2.6) - y) > .5) continue; sp.push([x, z, Math.atan2(-uz, ux) + (R() < .5 ? Math.PI : 0), y]); } } } };
    deckCars(out.decks.filter(d => !d[4]), R, sp);
    { const sg = buildScenery(W, sp, curbParking); for (const m of [...sg.children]) if (m.isInstancedMesh && m.count > 60) { sg.remove(m); sg.add(...chunkInst(m)); } scene.add(sg); }
    for (let i = sp.length - 1; i > 0; i--) { const j = (R() * (i + 1)) | 0;[sp[i], sp[j]] = [sp[j], sp[i]]; } out.cars.spots = q.cars < 400 ? sp.filter((c, i) => i % 5 < 3 || Math.hypot(c[0] - 80, c[1] + 322) < 350) : sp;
    // The last group is independent of the city shuffle. Leave the six
    // North Gay bays that intersect posts or the parapet empty. These keys
    // apply only on the bridge, never to cars on the apron underneath.
    const obstructed = new Set(['-95,-6947', '-302,-7005', '-324,-7032', '-146,-6992', '-190,-7045', '-234,-7097']);
    out.cars.spots.push(...curbParking, ...bridgeParking.filter(([x, z]) =>
      !obstructed.has(Math.round(x * 10) + ',' + Math.round(z * 10))));
    // Append after the shuffle so existing cars retain their type and tint.
    // Keep an occupied bay when a detection already survives the traffic mask.
    const near = out.cars.spots.filter(([x, z, , y]) => y === undefined &&
      x > -180 && x < 50 && z > -1000 && z < -780 && !W.parkingArtifact(x, z) && !W.inTraffic(x, z));
    for (const spot of regasParking()) {
      if (!near.some(([x,z]) => Math.hypot(x - spot[0], z - spot[1]) < 5.1)) out.cars.spots.push(spot);
    }
    if (hasHiltonGarage) {
      out.cars.spots.push(...hiltonParking());
      driveParking(W, out.cars.spots);
    }
    // Decks and lots uncovered by the October 2025 aerial come last.
    out.cars.spots.push(...uncovered);
    deckCars(out.decks.filter(d => d[4]), rng(20251011), out.cars.spots);
    // Cars at the curb in the December 2026 photographs of West Depot take
    // the place of any detection there.
    const parked = [...depotParked(), ...tracksParked()]; for (let i = out.cars.spots.length - 1; i >= 0; i--) { const [x, z] = out.cars.spots[i]; if (southRoad(x, z) || parked.some(p => Math.hypot(p[0] - x, p[1] - z) < 5.4)) out.cars.spots[i] = [...out.cars.spots[i].slice(0, 3), -60, ...out.cars.spots[i].slice(4)]; }
    out.cars.spots.push(...parked);
    promenadeParking(out.cars.spots);
    if (atVision) visionCars(out.cars.spots);
    if (landingLines) landingCars(out.cars.spots, landingLines);
    mainGarageParking(W.city.parts,out.cars.spots);
  }
  return out;
}
