"""Read the 0.3 m NAIP window over the downtown core (1024 m at 0.25 m/px)."""
import rasterio, numpy as np, json, sys
from rasterio.windows import from_bounds
W = sys.argv[1]; F = json.load(open(f'{W}/frame.json'))
with rasterio.open('/vsicurl/' + open(f'{W}/naip.url').read().strip()) as s:
    x0, zt = F['cx'] - 400, F['cy'] + 650
    a = s.read((1, 2, 3), window=from_bounds(x0, zt - 1024, x0 + 1024, zt, s.transform), out_shape=(3, 4096, 4096), resampling=rasterio.enums.Resampling.cubic)
    np.save(f'{W}/core4096.npy', a); print(a.shape)
