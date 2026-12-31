// Finishes the pictures that say what the ground is made of. The viewer (loadLand in land.js) and games (groundPlugin.js) share it, so
// nothing here needs three.js. image and sheet can be anything that a canvas draws.
import { JOINTS, fillKrutchPits, paveKrutch } from './krutchGround.js';
import { angleByte, paintSidewalks, pavingId } from './sidewalks.js';

const brushOf = (width, height, options) => new OffscreenCanvas(width, height).getContext('2d', options);

// Incremental 2f_ground runs supply tiles with a one-pixel header giving the column and row in the original land mask. A full run
// already includes them in land.webp and leaves a 1px empty image. Returns land.webp with the tiles of land-overlay.webp in place
export function joinLand(image, sheet) {
  const tile = 32, source = brushOf(sheet.width, sheet.height), land = brushOf(image.width, image.height);
  source.drawImage(sheet, 0, 0);
  const index = source.getImageData(0, 0, sheet.width, sheet.height).data;
  land.drawImage(image, 0, 0);
  for (let y = 0; y < sheet.height; y += tile + 1) for (let x = 0; x < sheet.width; x += tile) {
    const i = (y * sheet.width + x) * 4;
    if (index[i + 3]) land.drawImage(sheet, x, y + 1, tile, tile, tile * index[i], tile * index[i + 1], tile, tile);
  }
  return land.canvas;
}

// Numbers the sidewalks in the spare channel of kind.webp. Returns its RGBA bytes: alpha is data here, so keep them off a canvas
export function numberSidewalks(image, roads) {
  const brush = brushOf(image.width, image.height, { willReadFrequently: true });
  brush.drawImage(image, 0, 0);
  const cells = brush.getImageData(0, 0, image.width, image.height).data;
  fillKrutchPits(cells, image.width);
  paintSidewalks(cells, roads, image.width);
  paveKrutch(cells, image.width, pavingId('krutch'), angleByte(JOINTS));
  return cells;
}
