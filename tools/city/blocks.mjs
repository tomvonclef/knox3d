// The blocks of the converted city: the sixteen in tools/blocks.json, which scenes/ holds too, and the ones north of them.
import { readFileSync } from 'node:fs';

const downtown = JSON.parse(readFileSync(new URL('../blocks.json', import.meta.url)));
// box: west, north, east and south edges, in map metres
const north = [
  { id: 'b0', name: 'b0-gay-street-viaduct', box: [-256, -896, 0, -640], density: 8, ground: 2048 },
  { id: 'c0', name: 'c0-old-city', box: [0, -896, 256, -640], density: 8, ground: 2048 },
  { id: 'd0', name: 'd0-hall-of-fame-drive', box: [256, -896, 512, -640], density: 8, ground: 2048 },
];
export const BLOCKS = [...downtown, ...north];
