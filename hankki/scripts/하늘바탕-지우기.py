# ✂️ 연한 하늘색 바탕 지우기 — 새 문장(폰으로 찍은 사진 · 2026-12-30)으로 뽑은 그릇 그림용
#   그릇(흰·크림·분홍)과 음식은 파랑보다 빨강이 많거나 같고, 바탕과 «그림자»는 둘 다 파랗다 → 색으로 갈라서 그림자까지 한 번에 빠진다
# 쓰기: python3 scripts/하늘바탕-지우기.py <그림.png> <나올.png> [나올.webp] [--접시]   → 폭 620 · --접시 = 금테 있는 둥근 접시 · --가름=2 = 그릇 밑에 그림자 부스러기가 남을 때(보통 6) · --그늘=140 = 그릇 바로 밑 짙은 회색 그림자가 남을 때
import sys, cv2, numpy as np
from PIL import Image
from scipy import ndimage as N
def cut(src, png, webp=None, 접시=False, 가름=6, 그늘=0):
    im = np.array(Image.open(src).convert('RGB')); h, w = im.shape[:2]
    g = cv2.GaussianBlur(im.astype(np.float32), (0, 0), 1.2); 파 = (g[..., 2] - g[..., 0]) / (g.max(2) + 1) * 255
    e = int(w * .04); 바탕 = np.median(np.r_[파[:e].ravel(), 파[-e:].ravel(), 파[:, :e].ravel(), 파[:, -e:].ravel()])
    m = 파 < min(바탕 * .5, 가름)   # 🔧 2026-12-30 잰 값: 그릇 < 4 · 그림자 13~17 · 바탕 29~40 (바탕의 절반에서 가르니 짙은 그림자가 남았다)
    if 그늘: m &= ~((파 > -20) & (g.max(2) < 그늘))   # 🌑 2026-12-30 그릇 바로 밑 짙은 그림자는 파랑이 거의 없다(-5~4) → 어둡고(밝기 < 그늘) 색 없는 곳을 뺀다 · 안쪽 김·소스는 아래 구멍 메우기가 되살린다
    m = N.binary_fill_holes(N.binary_closing(np.pad(m, 20), iterations=6)[20:-20, 20:-20]); m = N.binary_opening(m, iterations=6)
    l, n = N.label(m); m = l == 1 + np.argmax(N.sum(m, l, range(1, n + 1)))
    c = max(cv2.findContours(m.astype(np.uint8), 0, cv2.CHAIN_APPROX_NONE)[0], key=len)[:, 0].astype(float)
    F = lambda v, s: N.gaussian_filter1d(v, s, axis=0, mode='wrap')
    약, 셈 = F(c, 2.5), F(c, 11); 차 = N.maximum_filter1d(np.hypot(*(약 - 셈).T), 25, mode='wrap')
    무 = F(np.clip((2.6 - 차) / 1.4, 0, 1), 6)[:, None]; c = 셈 * 무 + 약 * (1 - 무)
    if 접시:   # 🍽 둥근 접시 = 금테 바깥에 얇게 남는 접시 밑면을 뺀다 → 가장자리에서 안쪽 20칸 안의 금빛(빨강-파랑) 꼭대기를 찾고, 그 바깥에서 금빛이 절반으로 떨어지는 자리까지만
        중 = (c.max(0) + c.min(0)) / 2; r = np.hypot(*(c - 중).T); u = (c - 중) / r[:, None]; 깊 = np.arange(0, 20, .5)
        금 = (g[..., 0] - g[..., 2]); P = c[:, None] - u[:, None] * 깊[None, :, None]
        V = cv2.remap(금, P[..., 0].astype(np.float32), P[..., 1].astype(np.float32), cv2.INTER_LINEAR); 꼭 = V.argmax(1)
        빼 = np.array([깊[next((j for j in range(k, -1, -1) if v[j] < v[k] * .5), 0)] for v, k in zip(V, 꼭)])
        빼 = N.gaussian_filter1d(N.median_filter(빼, 61, mode='wrap'), 15, mode='wrap'); c = c - u * 빼[:, None]

    M = np.zeros((h * 4, w * 4), np.uint8); cv2.fillPoly(M, [np.round((c + .5) * 4).astype(np.int32)], 1)
    d = cv2.distanceTransform(M, cv2.DIST_L2, 5) / 4
    a = (cv2.resize(np.clip(d - 1.2, 0, 1).astype(np.float32), (w, h), interpolation=cv2.INTER_AREA) * 255).astype(np.uint8)
    # 테두리에 비친 하늘색 빼기(바깥 6칸만)
    f = im.astype(np.float32); 테 = np.clip(1 - (d.reshape(h, 4, w, 4).mean((1, 3)) - 1) / 6, 0, 1)[..., None]
    고침 = f.copy(); 고침[..., 2] = np.minimum(f[..., 2], f[..., 0] * 1.01 + 1); im = (f * (1 - 테) + 고침 * 테).clip(0, 255).astype(np.uint8)
    ys, xs = np.where(a > 0); y0, y1, x0, x1 = max(ys.min() - 6, 0), min(ys.max() + 7, h), max(xs.min() - 6, 0), min(xs.max() + 7, w)
    o = Image.fromarray(np.dstack([im, a])[y0:y1, x0:x1]); o = o.resize((620, round(o.height * 620 / o.width)), Image.LANCZOS)
    o.save(png, optimize=True)
    if webp: o.save(webp, 'WEBP', quality=88, method=6)
    return o.size
if __name__ == '__main__': A = [x for x in sys.argv[1:] if not x.startswith('--')]; print(A[0], cut(*A[:3], 접시='--접시' in sys.argv, 가름=next((float(x.split('=')[1]) for x in sys.argv if x.startswith('--가름=')), 6), 그늘=next((float(x.split('=')[1]) for x in sys.argv if x.startswith('--그늘=')), 0)))
