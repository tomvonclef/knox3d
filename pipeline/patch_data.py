"""Put the difference between two builds on the shipped heights, so that later corrections by hand stay.

Build the data twice, before and after your change to the pipeline, into two folders. This adds after - before to
ground.dat, surf.dat and nav.dat. city.dat and trees.dat are lists, so patch those entry by entry.
Usage: python patch_data.py <before> <after> <shipped, such as public/data> <out> [mask.npy] [--review places.json]
The mask is 2048 x 2048, true for each square meter that may change.

It writes nothing unless the shipped map equals <before> wherever your change acts. If it doesn't, the patch may already
be in, <before> may be the wrong build, or someone corrected the place by hand. The first run with --review writes those places to a new
file. Look at each one, then give it a reason ("why") and say what to do with its heights: "add" puts your
change on top of the hand correction, and "keep" leaves the place alone. A walking cost corrected by hand always stays.
The file only works for this one change to this one map: it holds a checksum of every square, so it can't be used again
once the change is in, or for another change. Too many differences (over 3% of the map) mean a wrong <before>, and no
review gets past that.
"""
import sys, os, gzip, json, hashlib, argparse, numpy as np
P = argparse.ArgumentParser(); [P.add_argument(k) for k in ('before', 'after', 'shipped', 'out')]; P.add_argument('mask', nargs='?'); P.add_argument('--review'); V = P.parse_args()
M = np.load(V.mask).astype(bool) if V.mask else np.ones((2048, 2048), bool)
if M.shape != (2048, 2048): sys.exit(f'The mask is {M.shape}, not (2048, 2048)')
STEP, CELL = 5, 40                                   # centimeters: smaller differences are noise. Meters: places are listed by squares of this size
MOST = .03                                           # all corrections by hand so far cover less than 1% of the map
NAMES = 'ground', 'surf', 'nav'

# ---- read and check all nine files before anything else
SIZE = dict(ground=513*513*2, surf=1024*1024*2, nav=512*512*3)
def read(d, f):
    try: b = gzip.open(f'{d}/{f}.dat').read()
    except (OSError, EOFError) as e: sys.exit(f'{d}/{f}.dat: {e}')
    if len(b) != SIZE[f]: sys.exit(f'{d}/{f}.dat holds {len(b)} bytes, not {SIZE[f]}')
    return b
# ground.dat and surf.dat hold each row as steps from one value to the next, in 16 bits that wrap
def grid(b, n): return (np.cumsum(np.frombuffer(b, '<i2').reshape(n, n).astype('i4'), 1) & 0xffff).astype('i4')
raw = {f: [read(d, f) for d in (V.before, V.after, V.shipped)] for f in NAMES}
ground, surf = [grid(b, 513) for b in raw['ground']], [grid(b, 1024) for b in raw['surf']]
n = 512*512                                          # nav.dat holds 512 x 512 walking costs, then as many heights, which are not steps
cost = [np.frombuffer(b, 'u1')[:n].reshape(512, 512).astype('i4') for b in raw['nav']]; walk = [np.frombuffer(b[n:], '<u2').reshape(512, 512).astype('i4') for b in raw['nav']]

# ---- where does the change meet something that <before> doesn't have?
at = np.minimum(np.arange(513)*4, 2047); LAYERS = {'ground heights': (ground, M[at][:, at], 4, STEP), 'surface heights': (surf, M[::2, ::2], 2, STEP), 'walking costs': (cost, M[2::4, 2::4], 4, 0), 'walking heights': (walk, M[2::4, 2::4], 4, STEP)}
place = lambda j, i, size: ((i*size - 1024)//CELL*CELL, (j*size - 1024)//CELL*CELL)
found, L, far = {}, {}, []
for name, ((a, b, s), ok, size, step) in LAYERS.items():
    share = float((abs(s - a) > step).mean()); far += [f'{share:.1%} of the {name}'] if share > MOST else []
    ch = (abs(b - a) > step) & ok; odd = ch & (abs(s - a) > step); there = odd & (abs(s - b) <= step); L[name] = (a, b, s, ch, odd, there, size)
    print(f'{name}: {ch.sum()} cells to change. In {odd.sum()} of them the shipped map differs from before, and in {there.sum()} it already equals after')
    for j, i in zip(*np.nonzero(odd)):
        q = found.setdefault(place(int(j), int(i), size), {}); c = q.setdefault(name, [0, 0]); c[0] += 1; c[1] += int(there[j, i])

if far: sys.exit(f'Stopped, and wrote nothing. <before> is the wrong build: the shipped map differs from it in {", ".join(far)}')

def seal(q):                                         # what the three builds hold in this square, so that a review stands for these values only
    h = hashlib.sha256()
    for name, (a, b, s, _, _, _, size) in L.items():
        j, i = [slice(max((v + 1024)//size, 0), (v + 1024 + CELL)//size) for v in (q[1], q[0])]; [h.update(g[j, i].astype('<i4').tobytes()) for g in (a, b, s)]
    return h.hexdigest()

def size_of(q, name):                                # by how much the map and the change differ from <before> there, in centimeters or as a walking cost
    (a, b, s, _, odd, _, size) = L[name]; j, i = [slice(max((v + 1024)//size, 0), (v + 1024 + CELL)//size) for v in (q[1], q[0])]; m = odd[j, i]
    return dict(cells=int(m.sum()), map=int(np.median((s - a)[j, i][m])), change=int(np.median((b - a)[j, i][m])))

known = {}
if V.review and os.path.exists(V.review):
    with open(V.review) as f: R = json.load(f)
    old = [(r.get('x'), r.get('z')) for r in R if (r.get('x'), r.get('z')) not in found or r.get('checksum') != seal((r['x'], r['z']))]
    if old: sys.exit(f'Stopped, and wrote nothing. {V.review} was made for another change, or this change is already in. The builds or the shipped map have changed in {len(old)} of its {len(R)} squares, such as {old[0]}')
    for r in R:
        if not str(r.get('why', '')).strip() or r.get('heights') not in ('add', 'keep'): sys.exit(f'{V.review}: ({r["x"]}, {r["z"]}) needs a reason in "why", and "add" or "keep" in "heights"')
        known[r['x'], r['z']] = r['heights']
new = sorted(set(found) - set(known)); twice = sorted(q for q in found if known.get(q) == 'add' and any(c[1] for k, c in found[q].items() if 'heights' in k))
if new:
    print(f'Stopped, and wrote nothing. {len(new)} squares of {CELL} m where the shipped map differs from <before>, from the corner given:')
    for q in new[:20]: print(f'  ({q[0]}, {q[1]})', ', '.join(f'{k}: {c[0]} cells, {c[1]} already changed' for k, c in found[q].items()))
    if len(new) > 20: print(f'  and {len(new) - 20} more')
    if V.review and not os.path.exists(V.review):
        with open(V.review, 'w') as f: json.dump([dict(x=q[0], z=q[1], differs={k: size_of(q, k) for k in found[q]}, checksum=seal(q), why='', heights='') for q in new], f, indent=1)
        print('All of them are in', V.review)
    sys.exit(1)
if twice: sys.exit(f'Stopped, and wrote nothing. Heights in these squares already equal <after>, so "add" would apply the change twice: {twice}')

# ---- put it together, and write only when every file is right
def patched(name):
    a, b, s, ch, odd, _, size = L[name]
    if name == 'walking costs': return np.where(ch & ~odd, b, s)
    if odd.any(): ch = ch & ~(odd & np.array([[known.get(place(j, i, size)) == 'keep' for i in range(s.shape[1])] for j in range(s.shape[0])]))
    o = np.where(ch, s + b - a, s)
    if o.min() < 0 or o.max() > 65535: sys.exit(f'{name}: out of range')
    return o
new = {k: patched(k) for k in LAYERS}; steps = lambda g: np.diff(g, axis=1, prepend=0).astype('<i2').tobytes()
out = dict(ground=steps(new['ground heights']), surf=steps(new['surface heights']), nav=new['walking costs'].astype('u1').tobytes() + new['walking heights'].astype('<u2').tobytes())
os.makedirs(V.out, exist_ok=True)
for f in NAMES:
    with open(f'{V.out}/{f}.dat.part', 'wb') as t:
        if out[f] == raw[f][2]:                      # nothing changed: the same file, byte for byte
            with open(f'{V.shipped}/{f}.dat', 'rb') as s: t.write(s.read())
        else: t.write(gzip.compress(out[f], 9, mtime=0))
for f in NAMES: os.replace(f'{V.out}/{f}.dat.part', f'{V.out}/{f}.dat')
print('cells opened or closed to walkers:', int(((new['walking costs'] == 0) != (cost[2] == 0)).sum())); print('wrote', ', '.join(f'{f}.dat' for f in NAMES))
