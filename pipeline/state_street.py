"""Survey corrections in city metres. Keep the road below the fly tower open."""
import math
import numpy as np
from shapely import Polygon

def rectangle(x, z, left, right, north, south):
    c, s = math.cos(.42), math.sin(.42)
    return [round(10*q) for u,v in [(left,north),(right,north),(right,south),(left,south)]
            for q in (x+c*u+s*v, z-s*u+c*v)]

def corrections(parts, rast, bmask, roof):
    # Reuse the obsolete Cooper slot so later facade references stay stable.
    old = [-3372,-7473,-3380,-7355,-3730,-7378,-3722,-7496]
    podium = rectangle(444,115,19,40.7,-16,18)
    projection = rectangle(356,-182,0,6.6,-15.8,14.6)
    slot = next(i for i,p in enumerate(parts) if p[0][0] == old)
    parts[slot] = [[podium],195,317,[2,'#bcb7ad'],17,[184,180,171],0]
    parts.append([[projection],369,613,[1,'#ad9781'],82,[154,154,150],0])

    def mask(ring):
        return rast([Polygon(np.array(ring).reshape(-1,2)/10)]) > 0

    vacant = mask(old)
    bmask[vacant] = 0
    roof[vacant] = -99
    base = mask(podium)
    bmask[base] = 1
    roof[base] = np.maximum(roof[base],31.7)
    # The elevated part belongs in the upper surface only.
    return mask(projection)
