# The files the map was made from

Rebuilding from today's downloads changes parts of the map that you didn't mean to touch, because OpenStreetMap is edited every day. With the data of December 30, 2026, `2_city.py` stops with an error. `0_inputs.py` sets up a work folder from the original files instead:

```sh
python3 pipeline/0_inputs.py <workdir>
```

It downloads about 0.6 GB, or uses a folder that you give as the second argument, such as the one from [the audit](../tools/audit/README.md). It stops if a file differs from its checksum in [`tools/audit/inputs.sha256`](../tools/audit/inputs.sha256).

| Source | Date | Files | License |
|---|---|---|---|
| OpenStreetMap, from Overpass | December 22, 2026, 00:00 UTC | `osm.xml` | ODbL 1.0, © OpenStreetMap contributors |
| USDA NAIP aerial, 0.3 m | October 11, 2025 | `naip_raw.npy`, `naip4096.npy` | Public domain |
| USGS 3DEP LiDAR, project TN Eastern 2 | 2016 | six tiles in `laz/`: 2570589NE, 2570597NE, 2570597SE, 2584589NW, 2584597NW, 2584597SW | Public domain |

- Overpass writes the download time into its file, so the checksum skips that line. It also sends more than the OpenStreetMap API that the map was first made from, and `0_inputs.py` cuts the file to the same extent.
- `naip4096.npy` is the aerial averaged to half a meter. `1c_lean.py` straightens it and writes it again. `naip_raw.npy` keeps the first version.
- A rebuild still isn't byte for byte the shipped map. `2b_land.py` learns grass from paving with a random sample, and it had no fixed seed when `land.webp` and the other ground images were made. It has one now, so two builds of yours agree with each other.
- The land outside the square (`3_surround.py`) and the ground materials (`2c_mats.py`) have other sources, which aren't pinned here.

Next, run `1_lidar.py` to grid the survey, then follow the order in [the pipeline README](README.md).

## Change the shipped map without losing corrections

Many corrections were made by hand after the last full build, so don't replace the files in `public/data` with a new one. Build twice, before and after your change, and apply the difference:

```sh
python3 pipeline/patch_data.py <before> <after> public/data <out> [mask.npy] [--review places.json]
```

This handles `ground.dat`, `surf.dat` and `nav.dat`. It writes nothing unless the shipped map equals `<before>` everywhere that your change acts. A difference means one of three things:

- The change is already in. Applying it again would double it.
- `<before>` is the wrong build.
- Someone corrected the place by hand. Run it with `--review places.json`, which writes the list of those places. For each it says by how much the map and your change differ from `<before>`, in centimeters. If those are about equal, your change is already in. Look at each one and fill in `why` and `heights`: `add` puts your change on top of the correction, and `keep` leaves its heights alone. Then run the same command again. Walking costs corrected by hand always stay. Keep the finished list with your pull request. It works only once: it holds a checksum of each square, so it's refused after the change is in, or for another change.

If the shipped map differs from `<before>` in more than 3% of its cells, `<before>` is the wrong build, and no review gets past that. All corrections so far cover less than 1%.

`city.dat` and `trees.dat` are lists, so patch them entry by entry. For trees, `python3 pipeline/2m_tree_fill.py <workdir> <audit folder>` does this: it fixes heights and fills bare woods, and it leaves every hand-corrected place alone. Then run `2k_covers.mjs` and `2g_walk.mjs` with Node, and `node tools/gis.mjs`.

## Find what has changed since the survey

The survey is from 2016. `find_changes.py` lists the mapped buildings that may have been built, torn down or altered since:

```sh
python3 pipeline/find_changes.py <workdir> <folder with dl/ and meta/> changes.csv
```

It needs `grids.npz` from `1_lidar.py` and the audit's full downloads. On December 31, 2026 it listed 111 of 1,131 buildings, including all six changes known by then. Check each one against a recent photo. Most have already been dealt with, or have another explanation.
