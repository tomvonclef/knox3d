"""Set up a work folder from the exact files the map data was made from, so that a rebuild changes only what you changed.

Out: osm.xml (December 22, 2026), naip_raw.npy and naip4096.npy (October 2025), laz/ and frame.json. See INPUTS.md.
Usage: python 0_inputs.py <workdir> [folder that already holds dl/ and meta/]
"""
import sys, os, json, hashlib, subprocess, numpy as np, xml.etree.ElementTree as ET
from rasterio.transform import from_origin
from rasterio.warp import reproject, Resampling
A = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../tools/audit'); W = os.path.abspath(sys.argv[1]); D = os.path.abspath(sys.argv[2]) if len(sys.argv) > 2 else f'{W}/inputs'
os.makedirs(f'{W}/laz', exist_ok=True)
if len(sys.argv) < 3: subprocess.run([sys.executable, f'{A}/scripts/00_fetch.py', D, 'pipeline'], check=True)

# ---- the same files as last time?
def sha(p):
    h = hashlib.sha256()
    with open(p, 'rb') as f:
        for b in f if p.endswith('.xml') else iter(lambda: f.read(1 << 24), b''):
            if not (p.endswith('.xml') and b.startswith(b'<meta osm_base=')): h.update(b)       # that line says when it was downloaded
    return h.hexdigest()
use = [(h, p) for h, p in (l.split() for l in open(f'{A}/inputs.sha256')) if 'naip/20' not in p or '2025' in p]
bad = [p for h, p in use if sha(f'{D}/{p}') != h]
if bad: sys.exit('These differ from the files the map was made from: ' + ', '.join(bad))
print(len(use), 'inputs match')

# ---- the survey tiles and the map's frame
for _, p in use:
    if p.endswith('.laz') and not os.path.exists(q := f'{W}/laz/{os.path.basename(p)}'): os.symlink(f'{D}/{p}', q)
json.dump({'cx': 236623, 'cy': 3983755, 'H': 1024, 'crs': 'EPSG:26917'}, open(f'{W}/frame.json', 'w'))

# ---- the aerial, averaged from 0.3 m to half a meter. 1c_lean.py writes naip4096.npy again, straightened
o = np.zeros((4, 4096, 4096), 'u1'); reproject(np.load(f'{D}/dl/naip/2025.npy'), o, src_transform=from_origin(-1152, 1152, .3, .3), dst_transform=from_origin(-1024, 1024, .5, .5), src_crs='EPSG:26917', dst_crs='EPSG:26917', resampling=Resampling.average)
np.save(f'{W}/naip_raw.npy', o); np.save(f'{W}/naip4096.npy', o)

# ---- OpenStreetMap: Overpass sends more than the OpenStreetMap API that the map was first made from. Keep the ways and relations with a node in the box, and all their nodes
r = ET.parse(f'{D}/meta/osm_20261222.xml').getroot(); S, L, N, E = 35.9524, -83.9330, 35.9730, -83.9080
near = {n.get('id') for n in r.iter('node') if S <= float(n.get('lat')) <= N and L <= float(n.get('lon')) <= E}
ways = {w.get('id'): w for w in r.iter('way') if any(a.get('ref') in near for a in w.findall('nd'))}
rels = [q for q in r.iter('relation') if any(m.get('ref') in (ways if m.get('type') == 'way' else near if m.get('type') == 'node' else ()) for m in q.findall('member'))]
nodes = near | {a.get('ref') for w in ways.values() for a in w.findall('nd')}
x = ET.Element('osm', version='0.6'); x.extend([n for n in r.iter('node') if n.get('id') in nodes]); x.extend(ways.values()); x.extend(rels); ET.ElementTree(x).write(f'{W}/osm.xml')
print('OpenStreetMap', len(nodes), 'nodes', len(ways), 'ways', len(rels), 'relations')
