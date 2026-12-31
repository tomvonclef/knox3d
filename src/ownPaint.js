// Landmarks whose material changes the colors that paint() in common.js gives, by the GLSL they pass to propMat() as color. The export
// records which one a surface has by its number here, from 1, and tools/surfaces.mjs translates them for games: landmarks.wgsl.
// One that isn't listed keeps its picture up close and only gains paint()'s pattern. A new one goes at the end.
import { ALLEY_CORNER_PAINT } from './centralCorner.js';
import { PUB_PAINT } from './centralWest.js';
import { COURT_PAINT } from './jacksonCourt.js';
import { SOUTH_JACKSON_PAINT } from './jacksonSouth.js';
import { METHODIST_PAINT } from './methodist.js';
import { REGAS_PAINT } from './regasPatio.js';
import { ST_JOHNS_PAINT } from './stJohns.js';

export const OWN_PAINT = [REGAS_PAINT, COURT_PAINT, SOUTH_JACKSON_PAINT, PUB_PAINT, ALLEY_CORNER_PAINT, METHODIST_PAINT, ST_JOHNS_PAINT];
