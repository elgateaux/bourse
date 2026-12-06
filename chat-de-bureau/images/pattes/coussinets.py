"""Repère les 4 coussinets par leur couleur (clair, peu saturé) près du sol, quand les pattes se touchent
(le suivi des plages de jambes.py n'en voit alors que 3). Renvoie la même forme que jambes.pattes()."""
import numpy as np
from PIL import Image
from cycle4 import _flood

def coussinets(im, bande=40):
    A = np.array(im.convert('RGBA')).astype(np.float32)
    H, W = A.shape[:2]
    lum = .299 * A[..., 0] + .587 * A[..., 1] + .114 * A[..., 2]
    mx = A[..., :3].max(-1); mn = A[..., :3].min(-1)
    clair = (A[..., 3] > 200) & (lum > 130) & ((mx - mn) / np.maximum(mx, 1) < .38) & (A[..., 0] >= A[..., 2] - 4)
    sol = max(y for y in range(H) if (A[y, :, 3] > 60).any())
    vu = np.zeros((H, W), bool); blobs = []
    for y in range(sol, sol - bande, -1):
        for x in range(W):
            if clair[y, x] and not vu[y, x]:
                b = _flood(clair, [(y, x)], sol - bande, H, 0, W)
                for p in b: vu[p] = True
                ys = [p[0] for p in b]
                if len(b) >= 60 and max(ys) >= sol - 10: blobs.append(b)
    blobs.sort(key=len, reverse=True)
    blobs = sorted(blobs[:4], key=lambda b: min(p[1] for p in b))
    ps = []
    for b in blobs:
        rangs = {}
        for y, x in b:
            d, f = rangs.get(y, (x, x + 1)); rangs[y] = (min(d, x), max(f, x + 1))
        ps.append({'rangs': rangs, 'haut': min(rangs), 'bas': max(rangs)})
    return ps
