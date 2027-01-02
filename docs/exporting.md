# Exporting and streaming

How to export glTF 2.0 blocks from Knox3D, convert them to `.blend` or OpenUSD, and build or download streaming blocks for Babylon Lite.

## More guides

This page covers exporting blocks and how baking works. Two more cover streaming:

| File | Covers |
|---|---|
| [The moving block window](exporting/block-window.md) | The preview in `experiments/block-streaming/`: running it, comparing the Infinity scheduler, and measuring travel, frames and loading |
| [The converted city](exporting/babylon-lite.md) | The blocks converted for Babylon Lite: building, downloading, checking and using them in a game |

## Export a block

The exporter runs the city in a headless browser, so it needs Playwright once:

```bash
npm install
npx playwright install chromium
```

Then export blocks by their ID in `tools/blocks.json`, or any square by its west, north, east and south edges in map meters:

```bash
node tools/export.mjs c2 b3
node tools/export.mjs my-block 0,-384,256,-128 --density 16
```

For **World's Fair Park**, export the four blocks around the lake, the Sunsphere, the Tennessee Amphitheater and the Henley Street Crossover together at their original coordinates. The `--cars` option adds the parked cars that the files in `scenes/` leave out:

```bash
node tools/export.mjs a3 b3 a4 b4 --cars --out out/park
```

The Hill lies south of the sixteen downtown blocks. To export all four campus buildings in one 256 m square (at this density the brickwork looks smoother up close than in the browser):

```bash
node tools/export.mjs the-hill -664,500,-408,756 --density 12 --ground 2048
```

For **Neyland Stadium**, include both ends of the bowl and its south ramp in the same block. The field and seats each get a continuous texture so the white lines and crowd pattern carry over to glTF:

```bash
node tools/export.mjs stadium -576,704,-256,1024 --out out
```

Allow several minutes per block without a graphics card. Exporting several blocks in one command lets the browser finish each block before starting the next.

| Option | Default | What it sets |
|---|---|---|
| `--density` | 16, or the block's own in `tools/blocks.json` | texture pixels per meter on street fronts. Most sides, back walls and roofs get fewer. The fine arches on the old courthouse use up to three times the setting, with the boost capped at 24 pixels per meter. |
| `--sheet` | 4096 | size of each texture sheet |
| `--ground` | 4096, or the block's own | size of the ground's texture |
| `--live` | off | record how each surface is painted, for games that run this repository’s shaders themselves (`src/surfaceRows.js`, `src/roadTable.js`). No other program reads it. |
| `--blank` | none | marks to leave out, separated by commas, for a caller to put its own there. `BLANKABLE` in `src/neylandField.js` lists them: only `neyland_pilot` for now. |
| `--cars` | off | include parked cars. Each body style shares geometry, with a separate node per vehicle. Allow roughly 4,900 drawn triangles per car. |

### How baking works

Most of what you see in the browser is painted by shader code as each frame is drawn: bricks, windows, paving, road wear. No other program can read that. The exporter lays every surface out flat on a texture sheet, runs the same code over it once, and saves the result as pictures.

- Landmarks place their lamps, wear and brick courses in their own coordinates (`vOb` and `vOn`). A moved or turned landmark is laid out by its place on the map, so `tools/ownFrame.js` hands the shaders its own coordinates and matrix again. Without that, its lamps light the wrong spot or nothing.
- Street furniture and rooftop units pack each normal into four numbers. The bake keeps three (`sizeInSoup` in `tools/ownFrame.js`). If the two are mixed up, pieces get each other's normals, so traffic signals show two lights or none and lamps glow unevenly.
- Small pieces of one color share a patch of a sheet. Only those that give light of the same strength and color at night share one, and a large piece that a lamp lights unevenly gets a picture of its own.
- The pictures of night light hold a quarter of the real light, so a lamplit wall is dark in them, and small errors become patches of pink, green and violet. So they are PNGs, a patch is shared only by pieces whose light is within 2 of 255 (`tools/nightLight.js`), and the converted city keeps all 8 bits of each channel.
- In the night pictures, red and amber traffic signals shine an eighth as brightly as those can hold, and green ones a sixteenth (`SIGNAL_LIGHT` in `tools/nightLight.js`). At full strength, green ones turned white at night in a game, and so did red ones beside a street lamp. The same goes for signals modeled by hand if `Geo.lens()` marks their lenses, so call it for any lens that glows more strongly than about 1. By day a lit green lens gets no more light than the color picture can hold. At full strength its green was cut off and its blue wasn't, so it looked cyan in a game. The viewer keeps its full strength.
- A picture only a few texels wide picks up its neighbors' colors from afar. So the slivers of a nearly flat surface, such as a sidewalk that follows the ground, share one picture.
- After changing the bake or a landmark's lights, run [`node tools/bake-check.mjs`](checks.md#light-and-color-in-exports) for its block.
- The exporter bakes lane markings onto the matching bridge deck. Normal maps include explicit tangent frames. The exporter recovers missing normals on thin trim from the winding of each triangle before merging vertices.
- With `--cars`, each vehicle belongs to the block containing its center after parking adjustments. Paint is rounded to five bits per color channel and windows use dark reflective glass.
- New exports include separate `lake`, `pond_*` and `river` meshes wherever the block contains these water surfaces. The ripples line up across blocks. The ground stops at the walls round the creeks and the World's Fair Park ponds, so without these meshes you look through it there. The water is still and reflects the lighting you supply. For a section of the Tennessee River, use `node tools/export.mjs riverfront -256,768,0,1024 --density 8 --ground 2048`.
- The Henley Street Crossover's glass canopy and perforated screens and the Regas Square balcony and courtyard guards use double-sided materials with alpha blending. The GLB carries the Regas panes with the building at 19% opacity. The converted city omits these clear panes and retains the opaque posts, handrails and masonry. Signs with cutout letters, such as the JFG rooftop sign, keep their transparent backgrounds.

## Convert to `.blend` or OpenUSD

```bash
pip install bpy
python tools/convert.py scenes/c2-market-square.glb
```

## Stream the city in Babylon Lite

See [The converted city](exporting/babylon-lite.md#stream-the-city-in-babylon-lite).
