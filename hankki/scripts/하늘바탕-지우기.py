# ✂️ 연한 하늘색 바탕 지우기 — 새 문장(폰으로 찍은 사진 · 2026-12-30)으로 뽑은 그릇 그림용
#   그릇(흰·크림·분홍)과 음식은 파랑보다 빨강이 많거나 같고, 바탕과 «그림자»는 둘 다 파랗다 → 색으로 갈라서 그림자까지 한 번에 빠진다
# 쓰기: python3 scripts/하늘바탕-지우기.py <그림.png> <나올.png> [나올.webp]   → 폭 620
import sys, cv2, numpy as np
from PIL import Image
from scipy import ndimage as N
def cut(src, png, webp=None):
    im = np.array(Image.open(src).convert('RGB')); h, w = im.shape[:2]
    g = cv2.GaussianBlur(im.astype(np.float32), (0, 0), 1.2); 파 = (g[..., 2] - g[..., 0]) / (g.max(2) + 1) * 255
    e = int(w * .04); 바탕 = np.median(np.r_[파[:e].ravel(), 파[-e:].ravel(), 파[:, :e].ravel(), 파[:, -e:].ravel()])
    m = 파 < min(바탕 * .5, 6)   # 🔧 2026-12-30 잰 값: 그릇 < 4 · 그림자 13~17 · 바탕 29~40 (바탕의 절반에서 가르니 짙은 그림자가 남았다)
    m = N.binary_fill_holes(N.binary_closing(np.pad(m, 20), iterations=6)[20:-20, 20:-20]); m = N.binary_opening(m, iterations=6)
    l, n = N.label(m); m = l == 1 + np.argmax(N.sum(m, l, range(1, n + 1)))
    c = max(cv2.findContours(m.astype(np.uint8), 0, cv2.CHAIN_APPROX_NONE)[0], key=len)[:, 0].astype(float)
    F = lambda v, s: N.gaussian_filter1d(v, s, axis=0, mode='wrap')
    약, 셈 = F(c, 2.5), F(c, 11); 차 = N.maximum_filter1d(np.hypot(*(약 - 셈).T), 25, mode='wrap')
    무 = F(np.clip((2.6 - 차) / 1.4, 0, 1), 6)[:, None]; c = 셈 * 무 + 약 * (1 - 무)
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
if __name__ == '__main__': print(sys.argv[1], cut(*sys.argv[1:4]))
