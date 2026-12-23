#!/usr/bin/env python3
"""Hazır savaşçı modellerinde kol ile gövde arasında kalan yapışık üçgenleri ayıklar.
Kol kaldırılınca bu üçgenler perde gibi geriliyordu. Açılan delikler tek renkli kapakla
örtülür. Kullanım: perde.py girdi.bin çıktı.bin [.webp]"""
import sys, json, struct
import numpy as np
src, dst = sys.argv[1:3]
raw = open(src, 'rb').read(); n = struct.unpack('<I', raw[:4])[0]; h = json.loads(raw[4:4 + n]); body = bytearray(raw[4 + n:])
K = dict(h=np.int16, H=np.uint16, b=np.int8, B=np.uint8, f=np.float32)
arr = lambda k: np.frombuffer(bytes(body), K[h[k][2]], h[k][1], h[k][0]).copy()
P = arr('p').reshape(-1, 3) / 1e4; B = arr('b').reshape(-1, 4); W = arr('w').reshape(-1, 4) / 255.; I = arr('i'); J = h['J']; bn = h['bones']; W /= W.sum(1, keepdims=True)

def euler(a, b, c):  # YXZ
    x, y, z = np.cos([a, b, c]); sx, sy, sz = np.sin([a, b, c]); return np.array([[y, 0, sy], [0, 1, 0], [-sy, 0, y]]) @ np.array([[1, 0, 0], [0, x, -sx], [0, sx, x]]) @ np.array([[z, -sz, 0], [sz, z, 0], [0, 0, 1]])
def pose(R):
    Q = np.zeros_like(P)
    for j in range(4):
        X = P.copy()
        for s in 'RL':
            m = np.isin(B[:, j], [bn.index('arm' + s), bn.index('fore' + s)]); o = np.array(J['arm' + s]); X[m] = (P[m] - o) @ euler(*R[s]).T + o
        Q += X * W[:, j:j + 1]
    return Q
arm = sum(np.where(np.isin(B[:, j], [bn.index(x) for x in ('armR', 'armL', 'foreR', 'foreL')]), W[:, j], 0) for j in range(4))
poses = [pose(dict(R=(a, -b, -c), L=(a, b, c))) for a, b, c in [(-1.5, .9, 0), (-2.9, .1, 0), (-1.5, -1.2, 0), (0, 0, 1.2), (.7, 0, .4), (-1.4, .1, .2)]]
low = np.minimum(np.linalg.norm(P - J['armR'], axis=1), np.linalg.norm(P - J['armL'], axis=1))
from PIL import Image
from cap import tri_dp
im = np.asarray(Image.open(src[:-4] + sys.argv[3] if len(sys.argv) > 3 else src[:-4] + '.webp').convert('RGB')).astype(int); U = arr('u').reshape(-1, 2) / 65535.; N0 = arr('nr').reshape(-1, 3)
ty = lambda v: np.clip((v * im.shape[0]).astype(int), 0, im.shape[0] - 1)
col = im[ty(U[:, 1]), np.clip((U[:, 0] * im.shape[1]).astype(int), 0, im.shape[1] - 1)]
BOX = dict(genc=[(-.30, .085, -.2, -.128, .262, .2), (-.30, .012, -.075, -.218, .262, .045)]).get(src.split('/')[-1][:-4], [])  # gövdeye yapışık kalmış dirsek parçası
key = np.unique(np.round(P * 5000).astype(int), axis=0, return_inverse=True)[1].ravel()
def border(T):
    F = key[T]; E = {}
    for t in range(len(F)):
        for q in range(3): E[(F[t, q], F[t, (q + 1) % 3])] = T[t, q]
    return {(a, b): v for (a, b), v in E.items() if (b, a) not in E}
addv, out, lod = [], [], []; a = 0
for q, cnt in enumerate(h['lod']):
    T = I[a:a + cnt].reshape(-1, 3); a += cnt; bad = np.zeros(len(T), bool); e = [(0, 1), (1, 2), (2, 0)]; r = np.stack([np.linalg.norm(P[T[:, i]] - P[T[:, j]], axis=1) for i, j in e], 1)
    for Q in poses:
        l = np.stack([np.linalg.norm(Q[T[:, i]] - Q[T[:, j]], axis=1) for i, j in e], 1); bad |= ((l > .055) & (l > r * 2.6)).any(1)
    bad &= (arm[T].max(1) - arm[T].min(1) > .35) & (low[T].min(1) > .07); c3 = P[T].mean(1); nb = int(bad.sum())
    for x0, y0, z0, x1, y1, z1 in BOX: bad |= (c3 > [x0, y0, z0]).all(1) & (c3 < [x1, y1, z1]).all(1) & (arm[T].max(1) < .5)
    old = border(T); T = T[~bad]; ed = {k: v for k, v in border(T).items() if k not in old}; nx = {}
    for (x, y), v in ed.items(): nx.setdefault(y, []).append((x, v))
    caps = 0
    while nx:
        s = next(iter(nx)); path, at, c = [], {}, s; last = None
        while c in nx:
            d, v = nx[c].pop()
            if not nx[c]: del nx[c]
            at[c] = len(path); path.append((c, last)); c, last = d, v
            if d in at:
                loop = path[at[d]:]; loop[0] = (d, v); path = path[:at[d]]; [at.pop(x, None) for x, _ in loop]; last = v
                ids = np.array([x[1] if x[1] is not None else np.flatnonzero(key == x[0])[0] for x in loop]); side = arm[ids] > .5; runs = []
                if side.all() or not side.any(): runs = [ids]
                else:
                    k = int(np.flatnonzero(side != np.roll(side, 1))[0]); ids, side = np.roll(ids, -k), np.roll(side, -k); cut = [0, *(np.flatnonzero(side[1:] != side[:-1]) + 1), len(ids)]; runs = [ids[x:y] for x, y in zip(cut[:-1], cut[1:])]
                for g in runs:
                    if not 3 <= len(g) <= 400: continue
                    K2 = tri_dp(P[g].astype(np.float64)); md = np.percentile(col[g], 78, axis=0); ref = U[g[np.abs(col[g] - md).sum(1).argmin()]]; st = [(0, len(g) - 1)]; tr = []
                    while st:
                        i, j = st.pop()
                        if j - i < 2: continue
                        k = K2[i, j]; tr.append((i, k, j)); st += [(i, k), (k, j)]
                    tr = np.array(tr); X = P[g]; fn = np.cross(X[tr[:, 1]] - X[tr[:, 0]], X[tr[:, 2]] - X[tr[:, 0]]).sum(0); fn /= np.linalg.norm(fn) + 1e-9; base = len(P) + len(addv)
                    addv += [(x, ref, fn) for x in g]; T = np.vstack([T, tr + base]); caps += len(tr)
                if c not in nx: break
    out.append(T.ravel()); lod.append(T.size); print(src.split('/')[-1], 'düzey', q, 'üçgen', cnt // 3, 'kesilen', nb, int(bad.sum()) - nb, 'kapak', caps)
g = np.array([x[0] for x in addv], int); app = lambda A, B: np.concatenate([A, B]).ravel(); n0 = h['n']
new = dict(p=app(arr('p').reshape(-1, 3), arr('p').reshape(-1, 3)[g]), nr=app(N0, np.array([np.round(x[2] * 127) for x in addv]).astype(np.int8)), u=app(arr('u').reshape(-1, 2), np.round(np.array([x[1] for x in addv]) * 65535).astype(np.uint16)), b=app(B, B[g]), w=app(arr('w').reshape(-1, 4), arr('w').reshape(-1, 4)[g]), i=np.concatenate(out).astype(np.uint16))
h['n'] = n0 + len(g); h['lod'] = [int(x) for x in lod]; blob = bytearray(); order = sorted([k for k, v in h.items() if isinstance(v, list) and len(v) == 3 and isinstance(v[2], str)], key=lambda k: h[k][0])
def put(v, t):
    o = len(blob); blob.extend(v.astype(K[t]).tobytes()); blob.extend(b'\0' * (-len(blob) % 4)); return [o, int(v.size), t]
for k in order: h[k] = put(new.get(k, arr(k)) if k in new else arr(k), h[k][2])
src_body = body
for f in h.get('F', {}).values(): o, c, t = f['r']; f['r'] = put(np.frombuffer(bytes(src_body), K[t], c, o), t)
js = json.dumps(h, separators=(',', ':')).encode(); js += b' ' * ((-(4 + len(js))) % 4); assert h['n'] < 65536
open(dst, 'wb').write(struct.pack('<I', len(js)) + js + bytes(blob)); print('köşe', n0, '->', h['n'])
