# 🍓 그릇 배경 지우기 — «흰 바탕에 흰 그릇»도 매끈하게 (크레딧 0 · 한 장 3초 · 2026-12-30)
#   ① 공개 모델(isnet)에 밝은 쪽 대비를 키워(4·6·8제곱) 넣는다 → 흰 그릇도 통째로 잡히고 바닥 그림자는 빠진다
#   ② 위쪽 절반은 그림자가 없다 → 새하얀 바탕이 끝나는 선을 그대로 쓴다(모델이 뜯어먹은 자리를 메운다)
#   ③ 테두리를 곡선으로 다듬는다 · 둥근 접시(--접시)는 바깥 금테에 맞춘 «정확한 타원»으로 자른다(접시 밑면은 뺀다)
# 준비(한 번): python3 -m venv --system-site-packages <자리> && <자리>/bin/pip install onnxruntime
#   모델 = https://github.com/danielgatis/rembg/releases/download/v0.0.0/isnet-general-use.onnx → ~/.cache/hankki/isnet.onnx
# 쓰기: <자리>/bin/python scripts/딸기그릇-배경지우기.py [--접시] [--금연하게] <그림.png> <나올.png> <나올.webp> [다음 셋 …]  → 폭 620
import sys, os, re, cv2, numpy as np, onnxruntime as ort
from PIL import Image
from scipy import ndimage as N
s = ort.InferenceSession(os.path.expanduser('~/.cache/hankki/isnet.onnx'), providers=['CPUExecutionProvider']); 이름 = s.get_inputs()[0].name
def 모델(a, k):
    x = cv2.resize((255 * (a / 255) ** k).astype(np.float32), (1024, 1024), interpolation=cv2.INTER_AREA) / 255 - .5
    y = s.run(None, {이름: x.transpose(2, 0, 1)[None].astype(np.float32)})[0].squeeze()
    return cv2.resize((y - y.min()) / (y.max() - y.min()), a.shape[1::-1], interpolation=cv2.INTER_CUBIC)
def 큰것(m):
    m = N.binary_fill_holes(m); lb, n = N.label(m); return lb == 1 + np.argmax(N.sum(m, lb, range(1, n + 1)))
def 흐림(v, σ):   # 닫힌 곡선을 따라 부드럽게
    return N.gaussian_filter1d(v, σ, axis=0, mode='wrap')
def cut(src, png, webp=None, 접시=False):
    im = np.array(Image.open(src).convert('RGB'))
    원 = re.sub('-(크림|고른색)[.]png$', '-진한.png', src)   # 색을 바꾼 판이면 모양은 진한 원본에서 딴다
    a = np.array(Image.open(원 if os.path.exists(원) else src).convert('RGB')).astype(np.float32); h, w = a.shape[:2]
    g = cv2.GaussianBlur(a, (0, 0), 1); 바탕 = np.median(np.r_[g[:20].reshape(-1, 3), g[:, :20].reshape(-1, 3)], 0)
    흰밖 = 큰것(N.binary_opening(np.abs(g - 바탕).max(2) > 6, iterations=2))
    m = np.median([모델(a, k) for k in (4, 6, 8)], 0) > .5
    ys, xs = np.where(흰밖); 위 = np.arange(h)[:, None] < (ys.min() + (np.where(m)[0].max() - ys.min()) * .42)
    m = 큰것(m | (위 & N.binary_erosion(흰밖, iterations=1)))   # 흰 광택은 바탕과 같아 보인다 → «메우기»에만 쓴다
    m = N.binary_closing(np.pad(N.binary_opening(m, iterations=3), 30), iterations=8)[30:-30, 30:-30]
    c = max(cv2.findContours(m.astype(np.uint8), cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)[0], key=len)[:, 0].astype(np.float64)
    if 접시:   # 윗부분 테두리(밑면·그림자 없음)와 바깥 금테로 타원을 맞춘다 → 금테 바깥 = 접시 끝
        H = cv2.cvtColor((a / 255).astype(np.float32), cv2.COLOR_RGB2HSV); 금 = (H[..., 0] > 18) & (H[..., 0] < 52) & (H[..., 1] > .28)
        cy, cx = (ys.min() + ys.max()) / 2, (xs.min() + xs.max()) / 2; T = np.arange(720) * np.pi / 360; 점 = []
        (ex, ey), (ea, eb), ang = cv2.fitEllipse(cv2.convexHull(np.argwhere(흰밖 & ~N.binary_erosion(흰밖))[:, ::-1].astype(np.float32)))
        for _ in range(4):
            t = np.deg2rad(ang); 점 = []
            for q in T:
                ux, uy = np.cos(q) * ea / 2, np.sin(q) * eb / 2
                for z in np.arange(1.03, .93, -.0012):
                    x, y = ex + z * (ux * np.cos(t) - uy * np.sin(t)), ey + z * (ux * np.sin(t) + uy * np.cos(t)); i, j = int(round(y)), int(round(x))
                    if 0 <= i < h and 0 <= j < w and 금[i, j]: 점.append((x, y)); break
            p = np.array(점, np.float32); e = cv2.fitEllipse(p.reshape(-1, 1, 2))
            # 튀는 점을 버리고 한 번 더
            (ex, ey), (ea, eb), ang = e; t = np.deg2rad(ang); dx, dy = p[:, 0] - ex, p[:, 1] - ey
            z = np.hypot((dx * np.cos(t) + dy * np.sin(t)) / (ea / 2), (-dx * np.sin(t) + dy * np.cos(t)) / (eb / 2)); 좋 = np.abs(z - np.median(z)) < .008
            (ex, ey), (ea, eb), ang = cv2.fitEllipse(p[좋].reshape(-1, 1, 2))
        # 접시가 완전한 타원은 아니다 → 각도마다 «맨 바깥 금테» 자리를 찾아 부드럽게 이은 선으로 자른다(접시 밑면이 얇게 남던 것 고침)
        t = np.deg2rad(ang); 비 = np.full(720, np.nan)
        for i, q in enumerate(T):
            ux, uy = np.cos(q) * ea / 2, np.sin(q) * eb / 2
            for z in np.arange(1.03, .95, -.0008):
                y, x = ey + z * (ux * np.sin(t) + uy * np.cos(t)), ex + z * (ux * np.cos(t) - uy * np.sin(t)); k, j = int(round(y)), int(round(x))
                if 0 <= k < h and 0 <= j < w and 금[k, j]: 비[i] = z; break
        있 = np.where(~np.isnan(비))[0]; 비 = np.interp(np.arange(720), 있, 비[있], period=720)
        비 = N.gaussian_filter1d(N.median_filter(비, 41, mode='wrap'), 10, mode='wrap')
        q = np.arange(3600) * np.pi / 1800; 비 = np.interp(np.arange(3600) / 5, np.arange(721), np.r_[비, 비[0]])
        ux, uy = np.cos(q) * (ea / 2 * 비 + .6), np.sin(q) * (eb / 2 * 비 + .6)
        if '--금연하게' in sys.argv:   # 창업자 2026-12-30 「연한금색으로 하자.」 — 테두리 바로 안쪽의 금색만
            겉 = np.zeros((h, w), np.uint8); cv2.fillPoly(겉, [np.round(np.stack([ex + ux * np.cos(t) - uy * np.sin(t), ey + ux * np.sin(t) + uy * np.cos(t)], 1)).astype(np.int32)], 1)
            고리 = (겉 > 0) & (cv2.distanceTransform(겉, cv2.DIST_L2, 5) < w * .016) | (cv2.dilate(겉, np.ones((5, 5), np.uint8)) > 겉)
            m2 = cv2.GaussianBlur((고리 & N.binary_dilation(금 | ((H[..., 0] > 18) & (H[..., 0] < 52) & (H[..., 1] > .16)), iterations=1)).astype(np.float32), (0, 0), 1)[..., None]
            b = im / 255.; g1 = (b * [.299, .587, .114]).sum(2, keepdims=True); y2 = g1 + (b - g1) * .6; y2 = y2 + (1 - y2) * .4 * .45
            im = (np.clip(b * (1 - m2) + y2 * m2, 0, 1) * 255).round().astype(np.uint8)
        c = np.stack([ex + ux * np.cos(t) - uy * np.sin(t), ey + ux * np.sin(t) + uy * np.cos(t)], 1); 남 = 0
        print(f'   타원 맞춤 {좋.sum()}/{len(T)}점')
    else:   # 큰 모양(잎 끝·물결 골)은 두고 자잘한 떨림만 편다
        약, 셈 = 흐림(c, 2.5), 흐림(c, 11); 차 = N.maximum_filter1d(np.hypot(*(약 - 셈).T), 25, mode='wrap')
        무 = 흐림(np.clip((2.6 - 차) / 1.4, 0, 1), 6)[:, None]; c = 셈 * 무 + 약 * (1 - 무); 남 = 1.3
    Z = 4; M = np.zeros((h * Z, w * Z), np.uint8); cv2.fillPoly(M, [np.round((c + .5) * Z).astype(np.int32)], 1)
    안 = cv2.distanceTransform(np.pad(M, 1), cv2.DIST_L2, 5)[1:-1, 1:-1] / Z
    al = (cv2.resize(np.clip(안 - 남, 0, 1).astype(np.float32), (w, h), interpolation=cv2.INTER_AREA) * 255).astype(np.uint8)
    ys, xs = np.where(al > 0); p = 6
    y0, y1, x0, x1 = max(ys.min() - p, 0), min(ys.max() + p, h), max(xs.min() - p, 0), min(xs.max() + p, w)
    o = Image.fromarray(np.dstack([im, al])[y0:y1, x0:x1], 'RGBA'); o = o.resize((620, round(o.height * 620 / o.width)), Image.LANCZOS)
    o.save(png, optimize=True)
    if webp: o.save(webp, 'WEBP', quality=88, method=6)
    return o.size
if __name__ == '__main__':
    A = [v for v in sys.argv[1:] if not v.startswith('--')]
    for i in range(0, len(A), 3): print(A[i], cut(*A[i:i + 3], 접시='--접시' in sys.argv), flush=True)
