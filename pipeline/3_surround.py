"""Surroundings: 8 km of land classes, buildings and terrain, and an 85 km real-elevation horizon (Smokies, Cumberlands).  python 3_surround.py <workdir> <out>"""
import sys, os, json, io, gzip, math, urllib.request, urllib.parse, numpy as np
from concurrent.futures import ThreadPoolExecutor as TP
from PIL import Image
from pyproj import Transformer
from scipy import ndimage as ndi
from rasterio.features import rasterize
from affine import Affine
from shapely.geometry import Polygon, LineString
from shapely.ops import polygonize, unary_union
W, OUT = sys.argv[1:3]; F = json.load(open(f'{W}/frame.json')); CX, CY = F['cx'], F['cy']; Y0 = 247.72
get = lambda u: urllib.request.urlopen(urllib.request.Request(u, headers={'User-Agent': 'geo-bake/1.0'}), timeout=60).read()
R = 4096
T = Transformer.from_crs(4326, F['crs'], always_xy=True)
# ---- land classes outside the play area: USGS imagery says woods, grass or built; OSM gives roads, water and every building. The imagery itself is not kept.
f = f'{W}/far.jpg'
if not os.path.exists(f): open(f, 'wb').write(get(f'https://basemap.nationalmap.gov/arcgis/rest/services/USGSImageryOnly/MapServer/export?bbox={CX-R},{CY-R},{CX+R},{CY+R}&bboxSR=26917&imageSR=26917&size=2048,2048&format=jpg&f=image'))
if not os.path.exists(f'{W}/far_osm.json'):
    I_ = Transformer.from_crs(F['crs'], 4326, always_xy=True); c = [I_.transform(CX+a, CY+b) for a in (-R, R) for b in (-R, R)]; bb = f"{min(p[1] for p in c):.5f},{min(p[0] for p in c):.5f},{max(p[1] for p in c):.5f},{max(p[0] for p in c):.5f}"
    q = f'[out:json][timeout:80][bbox:{bb}];(way[building];way[highway~"^(motorway|trunk|primary|secondary|tertiary|residential|unclassified)(_link)?$"];way[railway=rail];way[natural=water];relation[natural=water];way[bridge][highway];);out geom;'
    open(f'{W}/far_osm.json', 'wb').write(urllib.request.urlopen(urllib.request.Request('https://overpass.kumi.systems/api/interpreter', data=urllib.parse.urlencode({'data': q}).encode(), headers={'User-Agent': 'geo-bake/1.0'}), timeout=90).read())
a = np.asarray(Image.open(f).convert('RGB')).astype(np.float32); lum = a.mean(-1); gx = (a[..., 1] - (a[..., 0] + a[..., 2])/2)/(lum + 1); g = lambda m, s: ndi.gaussian_filter(m.astype(np.float32), s)
E = json.load(open(f'{W}/far_osm.json'))['elements']; xy = lambda G: np.stack(T.transform([p['lon'] for p in G], [p['lat'] for p in G]), -1)*[1, -1] + [-CX, CY]
def rast(L): L = [(q, 1) for q in L if not q.is_empty]; return rasterize(L, (2048, 2048), transform=Affine(4, 0, -R, 0, 4, -R), dtype='uint8', all_touched=True) > 0
WD = dict(motorway=15, trunk=15, primary=14, secondary=12, tertiary=10); roads, B, water, br = [], [], [], []
for e in E:
    t = e.get('tags', {}); 
    if e['type'] == 'relation':
        water += list(polygonize(unary_union([LineString(xy(m['geometry'])) for m in e['members'] if m.get('geometry') and m.get('role') == 'outer' and len(m['geometry']) > 1]))); continue
    p = xy(e['geometry'])
    if 'building' in t and len(p) > 3:
        q = Polygon(p).buffer(0); c = q.centroid
        if q.area < 45 or q.is_empty or max(abs(c.x), abs(c.y)) > R - 60 or max(abs(c.x), abs(c.y)) < 1024: continue
        m = np.array(q.minimum_rotated_rectangle.exterior.coords); u, v = m[1]-m[0], m[2]-m[1]; k = q.area/max(np.hypot(*u)*np.hypot(*v), 1); u, v = (u, v) if np.hypot(*u) >= np.hypot(*v) else (v, u); lv = t.get('building:levels', ''); hh = t.get('height', '').replace(' m', ''); h = float(hh) if hh.replace('.', '').isdigit() else float(lv)*3.3 + 1 if lv.replace('.', '').isdigit() else 5.5 if q.area < 260 else 7.5 if q.area < 900 else 9
        B.append([c.x, c.y, np.arctan2(u[1], u[0]), np.hypot(*u)*np.sqrt(k), np.hypot(*v)*np.sqrt(k), h])
    elif 'highway' in t and len(p) > 1:
        w = WD.get(t['highway'].split('_')[0], 8); l = LineString(p); roads.append(l.buffer(w/2))
        if t.get('bridge') and l.length > 90 and max(abs(p[0]).max(), abs(p[-1]).max()) > 1100: br.append([[round(float(v)) for c in l.simplify(2).coords for v in c], w])
    elif t.get('natural') == 'water' and len(p) > 3: water.append(Polygon(p).buffer(0))
road = rast(roads); wet = rast(water); wood = (gx > .02) & (lum < 105); wood = g(wood, 2.2); green = g(gx > .035, 1.6); built = np.clip(1 - green - wood*.6, 0, 1); dry = 1 - g(wet, .7); wood *= dry; built *= dry; road &= ~wet; print('water', wet.mean().round(3))
Image.fromarray((np.stack([np.clip(wood*1.5 - .2, 0, 1), g(road, .55), np.clip(built, 0, 1)], -1)*255).astype('u1')).save(f'{OUT}/far.webp', quality=82)
B = np.array(B); o = np.stack([B[:, 0]*4, B[:, 1]*4, B[:, 2]*5000, B[:, 3]*10, B[:, 4]*10, B[:, 5]*10], -1).round().clip(-32768, 32767).astype('<i2'); open(f'{OUT}/farb.dat', 'wb').write(gzip.compress(o.T.tobytes(), 9)); open(f'{OUT}/farbr.dat', 'wb').write(gzip.compress(json.dumps(br, separators=(',', ':')).encode(), 9))
Image.fromarray((np.stack([wood, road, built], -1).clip(0, 1)*255).astype('u1')).resize((900, 900)).save(f'{W}/farprev.png'); print('buildings', len(B), 'bridges', len(br), 'woods', wood.mean().round(2), 'built', built.mean().round(2))
T = Transformer.from_crs(F['crs'], 4326, always_xy=True)
def dem(z, E, N):
    lon, lat = T.transform(E, N); n = 2**z; x = (lon+180)/360*n; y = (1-np.arcsinh(np.tan(np.radians(lat)))/math.pi)/2*n
    x0, x1, y0, y1 = int(x.min()), int(x.max()), int(y.min()), int(y.max()); A = np.zeros(((y1-y0+1)*256, (x1-x0+1)*256), np.float32)
    def one(p):
        i, j = p; t = np.asarray(Image.open(io.BytesIO(get(f'https://elevation-tiles-prod.s3.amazonaws.com/terrarium/{z}/{i}/{j}.png'))).convert('RGB')).astype(np.float32)
        A[(j-y0)*256:(j-y0+1)*256, (i-x0)*256:(i-x0+1)*256] = t[..., 0]*256+t[..., 1]+t[..., 2]/256-32768
    L = [(i, j) for i in range(x0, x1+1) for j in range(y0, y1+1)]; print('tiles', len(L)); list(TP(8).map(one, L))
    return ndi.map_coordinates(ndi.gaussian_filter(A, .8), [(y-y0)*256-.5, (x-x0)*256-.5], order=1, mode='nearest') - Y0
v = np.linspace(-R, R, 129); X, Z = np.meshgrid(v, v); near = dem(13, CX+X, CY-Z)
# Join the 8 m rim at the Tennessee River. The coarse DEM puts a spit
# out into the channel. These levels put the .15 m waterline at about
# x = -316 and -104 at z = 1216, then -333 on the west at z = 1280.
# The October 2025 aerial gives the banks. Bed depths are for rendering.
for x, z, level in [(-320, 1216, .35), (-256, 1216, -2.5), (-128, 1216, -2.28), (-320, 1280, -1.85)]:
    near[(z + R) // 64, (x + R) // 64] = level
az = np.radians(np.arange(0, 360, .75)); rad = np.geomspace(3600, 85000, 34); A_, R_ = np.meshgrid(az, rad)
far = dem(10, CX+np.sin(A_)*R_, CY+np.cos(A_)*R_) - R_**2/(2*6.371e6)*.87
k = np.unravel_index(np.argmax(np.where(R_ > 25000, far/R_, -9)), far.shape); print('highest skyline', math.degrees(A_[k]), R_[k]/1000, far[k]+Y0)
q = lambda a: np.clip((a+400)*20, 0, 65535).astype('<u2')
b = gzip.compress(q(near).tobytes()+rad.astype('<f4').tobytes()+q(far).tobytes(), 9); open(f'{OUT}/far.dat', 'wb').write(b); print(near.shape, far.shape, len(b))
