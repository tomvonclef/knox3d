"""Put the difference between two builds on the shipped heights, so that later corrections by hand stay.

Build the data twice, before and after your change to the pipeline, into two folders. This adds after - before to
ground.dat, surf.dat and nav.dat. A walking cost that someone corrected by hand stays as it is. city.dat and trees.dat
are lists, so patch those entry by entry.
Usage: python patch_data.py <before> <after> <shipped, such as public/data> <out> [mask.npy]
The mask is 2048 x 2048, true for each square meter that may change.
"""
import sys, os, gzip, numpy as np
A, B, S, O = sys.argv[1:5]; M = np.load(sys.argv[5]).astype(bool) if len(sys.argv) > 5 else np.ones((2048, 2048), bool); assert M.shape == (2048, 2048)
os.makedirs(O, exist_ok=True); STEP = 5              # centimeters: smaller differences are noise
def read(d, f): return gzip.open(f'{d}/{f}.dat').read()
def write(f, b): open(f'{O}/{f}.dat', 'wb').write(gzip.compress(b, 9, mtime=0))
def report(f, ch, hand, size):
    k = ch & hand; j, i = np.nonzero(k); at = sorted({(int(x*size - 1024)//40*40, int(z*size - 1024)//40*40) for x, z in zip(i, j)})
    print(f'{f}: {ch.sum()} cells changed, {k.sum()} of them also corrected by hand', *(['near', at[:20]] if at else []))

# ground.dat and surf.dat hold each row as steps from one value to the next, in 16 bits that wrap
def grid(d, f, n): return (np.cumsum(np.frombuffer(read(d, f), '<i2').reshape(n, n).astype('i4'), 1) & 0xffff).astype('i4')
for f, n, size in (('ground', 513, 4), ('surf', 1024, 2)):
    a, b, s = [grid(d, f, n) for d in (A, B, S)]; at = np.minimum(np.arange(n)*size, 2047); ch = (abs(b - a) > STEP) & M[at][:, at]
    out = np.where(ch, s + b - a, s); assert out.min() >= 0 and out.max() < 65536
    write(f, np.diff(out, axis=1, prepend=0).astype('<i2').tobytes()); report(f, ch, abs(s - a) > STEP, size)

# nav.dat holds 512 x 512 walking costs, then as many heights, which are not steps
n = 512*512; Q = [np.frombuffer(read(d, 'nav'), 'u1') for d in (A, B, S)]; ok = M[2::4, 2::4]
a, b, s = [q[:n].reshape(512, 512) for q in Q]; ha, hb, hs = [np.frombuffer(q[n:].tobytes(), '<u2').reshape(512, 512).astype('i4') for q in Q]
hand = s != a; ch = (a != b) & ok; new = np.where(ch & ~hand, b, s)
dh = (abs(hb - ha) > STEP) & ok; h = np.where(dh, hs + hb - ha, hs); assert h.min() >= 0 and h.max() < 65536
write('nav', new.astype('u1').tobytes() + h.astype('<u2').tobytes()); report('walking costs', ch, hand, 4); report('walking heights', dh, abs(hs - ha) > STEP, 4)
print('cells opened or closed to walkers:', int(((new == 0) != (s == 0)).sum()))
