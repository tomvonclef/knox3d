"""Tiny OSM XML reader -> shapely geometry in game metres (x east, z south)."""
import xml.etree.ElementTree as ET
from pyproj import Transformer
from shapely.geometry import Polygon, LineString, MultiPolygon
from shapely.ops import polygonize, unary_union

class Osm:
    def __init__(s, path, cx, cy, crs):
        r = ET.parse(path).getroot(); T = Transformer.from_crs(4326, crs, always_xy=True)
        ids, lon, lat = [], [], []; s.ntags = {}
        for n in r.iter('node'):
            i = n.get('id'); ids.append(i); lon.append(float(n.get('lon'))); lat.append(float(n.get('lat')))
            t = {k.get('k'): k.get('v') for k in n.findall('tag')}
            if t: s.ntags[i] = t
        E, N = T.transform(lon, lat); s.nodes = {i: (e - cx, cy - n) for i, e, n in zip(ids, E, N)}
        s.ways = {}
        for w in r.iter('way'):
            nd = [a.get('ref') for a in w.findall('nd')]; nd = [a for a in nd if a in s.nodes]
            s.ways[w.get('id')] = (nd, {k.get('k'): k.get('v') for k in w.findall('tag')})
        s.rels = [([(m.get('type'), m.get('ref'), m.get('role')) for m in q.findall('member')],
                   {k.get('k'): k.get('v') for k in q.findall('tag')}) for q in r.iter('relation')]
    def line(s, nd): return [s.nodes[i] for i in nd]
    def polys(s, pred):
        for wid, (nd, t) in s.ways.items():
            if pred(t) and len(nd) > 3 and nd[0] == nd[-1]:
                p = Polygon(s.line(nd)).buffer(0)
                if not p.is_empty: yield p, t
        for mem, t in s.rels:
            if t.get('type') != 'multipolygon' or not pred(t): continue
            def rings(role):
                L = [LineString(s.line(s.ways[r][0])) for ty, r, ro in mem if ty == 'way' and ro == role and r in s.ways and len(s.ways[r][0]) > 1]
                return unary_union(list(polygonize(unary_union(L)))) if L else Polygon()
            p = rings('outer').difference(rings('inner'))
            if not p.is_empty: yield p.buffer(0), t

# drawn by hand from the photo: the paved landing below the footbridge, which the map leaves out
LANDING = Polygon([(291, 451), (304, 444), (324, 435), (339, 430), (345, 438), (345.5, 446), (343.5, 450.5), (339, 454.5), (315, 465.5), (311.5, 467.5), (307.5, 467), (304.5, 464.5), (301, 462), (296, 462.5), (292, 457)])
# and the brick plaza between the two white towers on Summit Hill, whose planters pass for parked cars
SUMMIT = Polygon([(14, -428), (38, -438), (62, -390), (33, -378)])
