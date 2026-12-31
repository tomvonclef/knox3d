"""Check the downloads: the files with a known checksum must match it, and the rest get theirs recorded. usage: inputs.py <folder with dl/ and meta/> [out.json]"""
import hashlib, json, os, sys
LIST = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../inputs.sha256')
UNPINNED = 'meta/osm_now.xml', 'dl/ms/ms_local.json', 'dl/usa_structures/usa.json'       # these change whenever their owners update them
def sha(p):
    h = hashlib.sha256()
    with open(p, 'rb') as f:
        for b in f if p.endswith('.xml') else iter(lambda: f.read(1 << 24), b''):
            if not (p.endswith('.xml') and b.startswith(b'<meta osm_base=')): h.update(b)       # that line says when it was downloaded
    return h.hexdigest()
def known():
    with open(LIST) as f: return {p: h for h, p in map(str.split, f)}
def differ(folder, files): return [p for p, h in files.items() if not os.path.exists(f'{folder}/{p}') or sha(f'{folder}/{p}') != h]
if __name__ == '__main__':
    d = sys.argv[1]; k = known(); bad = differ(d, k)
    if bad: sys.exit('These are missing or differ from the evidence that the stored scores were measured with: ' + ', '.join(bad))
    o = {**k, **{p: sha(f'{d}/{p}') for p in UNPINNED}}; print(len(k), 'files match'); [print(p, o[p]) for p in UNPINNED]
    if len(sys.argv) > 2:
        with open(sys.argv[2], 'w') as f: json.dump(o, f, indent=1)
