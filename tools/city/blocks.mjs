// The blocks of the converted city: the sixteen in tools/blocks.json, which scenes/ holds too, and the ones around them.
import { readFileSync } from 'node:fs';

const downtown = JSON.parse(readFileSync(new URL('../blocks.json', import.meta.url)));
// box: west, north, east and south edges, in map metres
const north = [
  { id: 'b0', name: 'b0-gay-street-viaduct', box: [-256, -896, 0, -640], density: 8, ground: 2048 },
  { id: 'c0', name: 'c0-old-city', box: [0, -896, 256, -640], density: 8, ground: 2048 },
  { id: 'd0', name: 'd0-hall-of-fame-drive', box: [256, -896, 512, -640], density: 8, ground: 2048 },
];
const around = [
  { id: 'e3', name: 'e3-james-whites-fort', box: [512, -128, 768, 128], density: 8, ground: 2048 },
  { id: 'f3', name: 'f3-womens-basketball', box: [768, -128, 1024, 128], density: 8, ground: 2048 },
  { id: 'c5', name: 'c5-henley-bridge', box: [0, 384, 256, 640], density: 8, ground: 2048 },
  { id: 'd5', name: 'd5-volunteer-landing', box: [256, 384, 512, 640], density: 8, ground: 2048 },
  { id: 'a6', name: 'a6-neyland-stadium', box: [-640, 640, -256, 1024], density: 8, ground: 2048 }, // larger, to hold the stadium whole
];
export const BLOCKS = [...downtown, ...north, ...around];
