"""Fetch the public evidence, skipping what is there. usage: 00_fetch.py <workdir> [pipeline]. With pipeline, get only what the map data was made from: OpenStreetMap on December 22, 2026, the 2025 aerial and the survey"""
import sys, os, json, csv, gzip, io, time, urllib.request, urllib.parse, xml.etree.ElementTree as ET
import numpy as np, rasterio
from rasterio.windows import from_bounds
W = sys.argv[1]; ONLY = 'pipeline' in sys.argv[2:]; CX, CY, R = 236623, 3983755, 1152; S_, W_, N_, E_ = 35.9524, -83.9330, 35.9730, -83.9080
UA = {'User-Agent': 'city-model-audit/1.0 (read-only research script)'}
def get(u, data=None, t=300):
    for k in range(5):
        try: return urllib.request.urlopen(urllib.request.Request(u, data=data, headers=UA), timeout=t).read()
        except Exception as e: err = e; print('retry', u[:90], e, flush=True); time.sleep(10*(k+1))
    raise err
need = lambda p: (os.makedirs(os.path.dirname(f'{W}/{p}'), exist_ok=True), not os.path.exists(f'{W}/{p}'))[1]
def put(p, b): open(f'{W}/{p}.part', 'wb').write(b); os.rename(f'{W}/{p}.part', f'{W}/{p}'); print(p, len(b), flush=True)
sas = lambda c: json.loads(get(f'https://planetarycomputer.microsoft.com/api/sas/v1/token/{c}'))['token']
# OpenStreetMap on two dates: the day the model's map data was taken (for the pipeline) and now (for the comparison)
q = '[out:xml][timeout:170]{}[bbox:%s,%s,%s,%s];(node;way;rel;);(._;>;);out meta;' % (S_, W_, N_, E_)
for p, d in (('meta/osm_20261222.xml', '[date:"2026-12-22T00:00:00Z"]'), ('meta/osm_now.xml', '')):
    if (not ONLY or '2026' in p) and need(p): put(p, get('https://overpass-api.de/api/interpreter', urllib.parse.urlencode({'data': q.format(d)}).encode()))
# federal structure outlines and bridge inventory
def arc(u, **k):
    k = {'f': 'geojson', 'outFields': '*', 'outSR': 4326, 'geometry': f'{W_},{S_},{E_},{N_}', 'geometryType': 'esriGeometryEnvelope', 'inSR': 4326, 'spatialRel': 'esriSpatialRelIntersects', 'where': '1=1', **k}
    return json.loads(get(u + '/query?' + urllib.parse.urlencode(k)))
if not ONLY and need('dl/nbi/nbi.json'): put('dl/nbi/nbi.json', json.dumps(arc('https://services.arcgis.com/xOi1kZaI0eWDREZv/arcgis/rest/services/NTAD_National_Bridge_Inventory/FeatureServer/0')).encode())
if not ONLY and need('dl/usa_structures/usa.json'):
    r = []; o = 0
    while True:
        d = arc('https://services2.arcgis.com/FiaPA4ga0iQKduv3/arcgis/rest/services/USA_Structures_View/FeatureServer/0', resultOffset=o, resultRecordCount=1000); r += d['features']; o += 1000
        if len(d['features']) < 1000: break
    put('dl/usa_structures/usa.json', json.dumps({'type': 'FeatureCollection', 'features': r}).encode())
# Microsoft building outlines (ODbL): used only to check
if not ONLY and need('dl/ms/ms_local.json'):
    rows = csv.DictReader(io.StringIO(get('https://minedbuildings.z5.web.core.windows.net/global-buildings/dataset-links.csv').decode())); o = []
    for r in rows:
        if r['Location'] == 'UnitedStates' and r['QuadKey'] == '032003002':
            for l in gzip.decompress(get(r['Url'])).decode().splitlines():
                f = json.loads(l); c = f['geometry']['coordinates'][0]; x = [a[0] for a in c]; y = [a[1] for a in c]
                if max(x) > W_ and min(x) < E_ and max(y) > S_ and min(y) < N_: o.append(f)
    put('dl/ms/ms_local.json', json.dumps({'type': 'FeatureCollection', 'features': o}).encode())
# aerials, public domain
P = 'https://naipeuwest.blob.core.windows.net/naip/v002/tn/'
N = {'2025': '2025/tn_030cm_2025/35083/m_3508301_ne_17_030_20251011.tif', '2023': '2023/tn_060cm_2023/35083/m_3508301_ne_17_060_20230411_20240104.tif', '2021': '2021/tn_060cm_2021/35083/m_3508301_ne_17_060_20210403.tif', '2018': '2018/tn_060cm_2018/35083/m_3508301_ne_17_060_20181019.tif', '2016': '2016/tn_060cm_2016/35083/m_3508301_ne_17_1_20160418.tif'}
for y, u in N.items():
    if ONLY and y != '2025' or not need(f'dl/naip/{y}.npy'): continue
    with rasterio.open('/vsicurl/' + P + u + '?' + sas('naip')) as s:
        n = round(2*R/(.3 if y == '2025' else .6))
        a = s.read(window=from_bounds(CX-R, CY-R, CX+R, CY+R, s.transform), out_shape=(4, n, n), boundless=True, fill_value=0, resampling=rasterio.enums.Resampling.bilinear); np.save(f'{W}/dl/naip/{y}.npy', a); print('naip', y, a.shape, flush=True)
# the 2016 survey, public domain
B = 'https://usgslidareuwest.blob.core.windows.net/usgs-3dep-copc/usgs-copc/USGS_LPC_TN_Eastern_2_16_B16_Del2_2016_LAS_2017/copc/USGS_LPC_TN_Eastern_2_16_B16_Del2_2016_{}_LAS_2017.copc.laz'
for t in '2570589NE 2570597NE 2570597SE 2584589NW 2584597NW 2584597SW'.split():
    if need(f'dl/lidar_copc/{t}.copc.laz'): put(f'dl/lidar_copc/{t}.copc.laz', get(B.format(t) + '?' + sas('3dep-lidar-copc'), t=1200))
