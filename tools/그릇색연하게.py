# 그릇 바탕색만 연하게 — 창업자 2026-12-30 11:18 「딸기는 그대로 하고 그릇색을 살짝 연하게 해도 돼?」
# 쓰기: python3 tools/그릇색연하게.py <들어갈.png> <나올.png> <분홍|민트|둘다> <남길 채도 0~1> [금테 남길 채도]   (딸기·잎·음식은 안 건드린다)
import sys
import numpy as np
from PIL import Image, ImageFilter
a, b, 색, 남김 = sys.argv[1], sys.argv[2], sys.argv[3], float(sys.argv[4])
im = Image.open(a).convert('RGB'); x = np.asarray(im, float) / 255
mx, mn = x.max(2), x.min(2); d = mx - mn + 1e-6; s = d / (mx + 1e-6)
r, g, bl = x[..., 0], x[..., 1], x[..., 2]
h = np.where(mx == r, ((g - bl) / d) % 6, np.where(mx == g, (bl - r) / d + 2, (r - g) / d + 4)) * 60
def 사다리(v, a0, a1, b1, b0): return np.clip(np.minimum((v - a0) / (a1 - a0), (b0 - v) / (b0 - b1)), 0, 1)
m = np.zeros(h.shape)
if 색 in ('분홍', '둘다'):
    hh = (h + 180) % 360 - 180
    m = np.maximum(m, 사다리(hh, -30, -20, 12, 19) * 사다리(s, .02, .05, .50, .60) * 사다리(mx, .45, .6, 1.1, 1.2))
if 색 in ('민트', '둘다'):
    m = np.maximum(m, 사다리(h, 62, 70, 165, 180) * 사다리(s, .02, .04, .30, .38) * 사다리(mx, .42, .55, 1.1, 1.2))
M = Image.fromarray((m * 255).astype('uint8')).filter(ImageFilter.MedianFilter(7)).filter(ImageFilter.GaussianBlur(1.6))
m = np.asarray(M, float)[..., None] / 255
L = (x * [.299, .587, .114]).sum(2, keepdims=True)
y = L + (x - L) * 남김; y = y + (1 - y) * (1 - 남김) * .28
z = np.clip(x * (1 - m) + y * m, 0, 1)
# 금테두리도 연하게 — 창업자 2026-12-30 11:22 「초록색 그릇에 금테두리 색도 연하게 뺄수있어?」 · 다섯째 값 = 금 남길 채도(없으면 안 건드린다)
#   그릇 바깥선에서 가까운 노란빛만 — 가운데 음식(계란·치즈)은 멀어서 안 걸린다
if len(sys.argv) > 5:
    금 = float(sys.argv[5]); W = im.width
    몸 = Image.fromarray(((s > .10) | (mx < .86)).astype('uint8') * 255).filter(ImageFilter.MedianFilter(5))
    from PIL import ImageDraw
    F = Image.new('L', (W + 2, im.height + 2), 0); F.paste(몸, (1, 1)); ImageDraw.floodfill(F, (0, 0), 128)
    밖 = Image.fromarray((np.asarray(F)[1:-1, 1:-1] == 128).astype('uint8') * 255)
    k = max(3, round(W * .015)) | 1
    가 = 밖
    for _ in range(2): 가 = 가.filter(ImageFilter.MaxFilter(k))
    q = 사다리(h, 18, 25, 47, 53) * 사다리(s, .10, .17, 1.1, 1.2) * (np.asarray(가) > 0)
    q = np.asarray(Image.fromarray((q * 255).astype('uint8')).filter(ImageFilter.MaxFilter(3)).filter(ImageFilter.GaussianBlur(1)), float)[..., None] / 255
    L2 = (z * [.299, .587, .114]).sum(2, keepdims=True); y2 = L2 + (z - L2) * 금; y2 = y2 + (1 - y2) * (1 - 금) * .45
    z = z * (1 - q) + y2 * q
Image.fromarray((np.clip(z, 0, 1) * 255).round().astype('uint8')).save(b)
