// The blocks of the converted city: the sixteen in tools/blocks.json, which scenes/ holds too, and the ones around them.
import { readFileSync } from 'node:fs';

const downtown = JSON.parse(readFileSync(new URL('../blocks.json', import.meta.url)));
// box: west, north, east and south edges, in map meters
const north = [
  // The Broadway and North Gay facades share a roof at the north edge.
  { id: 'b0', name: 'b0-gay-street-viaduct', box: [-384, -1024, 0, -640], density: 8, ground: 2048,
    // At 517 preserve the painted cutouts, striped fabric and the small
    // red OPEN tubes in the window. Let the rest of the room stream.
    exactColors: [
      // Marble City Market: the two doors from the terrace to the transom.
      { node: 'regas_square', min: [-35.25, 28.86, -883.70], max: [-33.47, 31.31, -882.22] },
      { node: 'north_gay_517_and_adjoining_roofs', min: [-212.7, 36.4, -1018], max: [-211.3, 40.1, -1001] },
      { node: 'north_gay_517_and_adjoining_roofs', min: [-212.96, 34.11, -1011.93], max: [-212.82, 34.4, -1011.12] }
    ] },
  { id: 'c0', name: 'c0-old-city', box: [0, -896, 256, -640], density: 8, ground: 2048 },
  { id: 'd0', name: 'd0-hall-of-fame-drive', box: [256, -896, 512, -640], density: 8, ground: 2048 },
  // The strip along the map's north edge is only 128 m deep.
  { id: 'c0a', name: 'c0a-mill-and-mine', box: [0, -1024, 128, -896], density: 8, ground: 1024 },
  { id: 'c0b', name: 'c0b-flour-mill', box: [128, -1024, 256, -896], density: 8, ground: 1024 },
  { id: 'd0a', name: 'd0a-east-jackson-avenue', box: [256, -1024, 384, -896], density: 8, ground: 1024 },
  // Covenant Health Park. Its field and stands cross the map's north edge, and stream whole with e0d.
  { id: 'd0b', name: 'd0b-delaney', box: [384, -1024, 512, -896], density: 8, ground: 1024 },
  { id: 'e0d', name: 'e0d-covenant-health-park', box: [512, -1024, 640, -896], density: 8, ground: 1024 },
  { id: 'f0a', name: 'f0a-yardley-flats', box: [640, -1024, 768, -896], density: 8, ground: 1024 },
  // First Creek runs on from f0a and leaves the map through the north edge of f0c.
  { id: 'f0b', name: 'f0b-first-creek', box: [768, -1024, 896, -896], density: 8, ground: 1024 },
  { id: 'f0c', name: 'f0c-first-creek-east', box: [896, -1024, 1024, -896], density: 8, ground: 1024 },
  { id: 'e0a', name: 'e0a-east-summit-hill', box: [512, -896, 640, -768], density: 8, ground: 1024 },
  { id: 'e0b', name: 'e0b-hall-of-fame-junction', box: [512, -768, 640, -640], density: 8, ground: 1024 },
  { id: 'e0c', name: 'e0c-hall-of-fame-flats', box: [512, -640, 640, -512], density: 8, ground: 1024 },
];
const around = [
  { id: 'f1', name: 'f1-green-magnet', box: [640, -896, 1024, -512], density: 8, ground: 2048 },
  // The strip north of Knoxville Station and the Coliseum is only 128 m deep.
  { id: 'e1a', name: 'e1a-ball-courts', box: [512, -512, 640, -384], density: 8, ground: 1024 },
  { id: 'e1b', name: 'e1b-hall-of-fame-drive', box: [640, -512, 768, -384], density: 8, ground: 1024 },
  { id: 'f1a', name: 'f1a-civic-garages', box: [768, -512, 896, -384], density: 8, ground: 1024 },
  { id: 'f1b', name: 'f1b-howard-baker-east', box: [896, -512, 1024, -384], density: 8, ground: 1024 },
  { id: 'e2', name: 'e2-knoxville-station', box: [512, -384, 768, -128], density: 8, ground: 2048 },
  { id: 'f2', name: 'f2-civic-coliseum', box: [768, -384, 1024, -128], density: 8, ground: 2048 },
  { id: 'e3', name: 'e3-james-whites-fort', box: [512, -128, 768, 128], density: 8, ground: 2048 },
  { id: 'f3', name: 'f3-womens-basketball', box: [768, -128, 1024, 128], density: 8, ground: 2048 },
  { id: 'e4', name: 'e4-hill-avenue', box: [512, 128, 768, 384], density: 8, ground: 2048 },
  { id: 'c5', name: 'c5-henley-bridge', box: [0, 384, 256, 640], density: 8, ground: 2048 },
  { id: 'd5', name: 'd5-volunteer-landing', box: [256, 384, 512, 640], density: 8, ground: 2048 },
  { id: 'e5', name: 'e5-gay-street-bridge', box: [512, 384, 768, 640], density: 8, ground: 2048 },
  { id: 'b6', name: 'b6-second-creek-mouth', box: [-256, 640, 0, 896], density: 8, ground: 2048 },
  { id: 'c6', name: 'c6-henley-bridge-south', box: [0, 640, 256, 896], density: 8, ground: 2048 },
  { id: 'd6', name: 'd6-riverwalk', box: [256, 640, 512, 896], density: 8, ground: 2048 },
  { id: 'e6', name: 'e6-south-riverfront', box: [512, 640, 768, 896], density: 8, ground: 2048 },
  // The last strip before the map's south edge is 128 m deep. Between b7a and c7a there is only river.
  { id: 'b7a', name: 'b7a-neyland-drive', box: [-256, 896, -128, 1024], density: 8, ground: 1024 },
  { id: 'c7a', name: 'c7a-railway-landing', box: [0, 896, 128, 1024], density: 8, ground: 1024 },
  { id: 'c7b', name: 'c7b-west-blount-avenue', box: [128, 896, 256, 1024], density: 8, ground: 1024 },
  { id: 'd7a', name: 'd7a-303-flats', box: [256, 896, 384, 1024], density: 8, ground: 1024 },
  { id: 'd7b', name: 'd7b-tapp-optical', box: [384, 896, 512, 1024], density: 8, ground: 1024 },
  { id: 'e7a', name: 'e7a-kerns-food-hall', box: [512, 896, 640, 1024], density: 8, ground: 1024 },
  { id: 'e7b', name: 'e7b-flagship-way', box: [640, 896, 768, 1024], density: 8, ground: 1024 },
  { id: 'a6', name: 'a6-neyland-stadium', box: [-640, 640, -256, 1024], density: 8, ground: 2048, // larger, to hold the stadium whole
    blank: ['neyland_pilot'] }, // for games to put their own there: BLANKABLE in src/neylandField.js
];
// Fort Sanders and the University of Tennessee, west of the columns above: x and y come before a
const campus = [
  { id: 'x3', name: 'x3-highland-west', box: [-1024, -128, -768, 128], density: 8, ground: 2048 },
  { id: 'y3', name: 'y3-highland-east', box: [-768, -128, -512, 128], density: 8, ground: 2048 },
  { id: 'x4', name: 'x4-volunteer-hall', box: [-1024, 128, -768, 384], density: 8, ground: 2048 },
  { id: 'y4', name: 'y4-cumberland-avenue', box: [-768, 128, -512, 384], density: 8, ground: 2048 },
  { id: 'x5', name: 'x5-west-campus', box: [-1024, 384, -768, 640], density: 8, ground: 2048 },
  { id: 'y5', name: 'y5-the-hill', box: [-768, 384, -512, 640], density: 8, ground: 2048 },
  { id: 'a5', name: 'a5-east-of-the-hill', box: [-512, 384, -256, 640], density: 8, ground: 2048 },
  { id: 'b5', name: 'b5-second-creek', box: [-256, 384, 0, 640], density: 8, ground: 2048 },
  { id: 'x6', name: 'x6-south-campus', box: [-1024, 640, -640, 1024], density: 8, ground: 2048 },
];
export const BLOCKS = [...downtown, ...north, ...around, ...campus];
