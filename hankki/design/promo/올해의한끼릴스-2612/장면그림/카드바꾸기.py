# 🍲 훅 = 펭펭이 집은 카드(딸기케이크) ↔ 꼬르곰 손의 찌개 그림을 서로 바꾼다 · 식탁 = 후지산 같은 액자를 둥근 눈 언덕으로 (2026-12-29)
import cv2, numpy as np
im = cv2.imread('훅.png').astype(np.float32); H, W = im.shape[:2]
def 조각(c, r, 밑):                       # 카드 바탕색과 다른 곳만 불투명하게 떼어 낸다
    m = np.zeros((H, W), np.float32); cv2.ellipse(m, (*c, ), r[:2], r[2], 0, 360, 1, -1)
    a = np.clip((np.abs(im - 밑).max(2) - 7) / 26, 0, 1)
    # 그림 속 흰 크림·김도 살리게 윤곽 안을 채운다
    b = ((a * m) > .5).astype(np.uint8); cs, _ = cv2.findContours(cv2.morphologyEx(b, cv2.MORPH_CLOSE, np.ones((3, 3))), cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
    f = np.zeros((H, W), np.uint8); cv2.drawContours(f, [k for k in cs if cv2.contourArea(k) > 60], -1, 1, -1)
    return np.maximum(a, f) * m
케, 찌 = (418, 857), (204, 1006)
밑케, 밑찌 = np.median(im[880:886, 388:396].reshape(-1, 3), 0), np.median(im[978:984, 198:206].reshape(-1, 3), 0)
a케, a찌 = 조각(케, (30, 29, 25), 밑케), 조각(찌, (25, 27, -26), 밑찌)
out = im.copy()
for c, r, 밑 in ((케, (31, 30, 25), 밑케), ((436, 836), (9, 8, 0), 밑케), (찌, (26, 28, -26), 밑찌)):
    m = np.zeros((H, W), np.float32); cv2.ellipse(m, c, r[:2], r[2], 0, 360, 1, -1); m = cv2.GaussianBlur(m, (0, 0), 1)[..., None]; out = out * (1 - m) + 밑 * m
def 얹(a, 밑, 여기, 저기, 각, 배, 새밑):
    M = cv2.getRotationMatrix2D(여기, 각, 배); M[:, 2] += np.array(저기) - np.array(여기)
    al = cv2.warpAffine(a, M, (W, H), flags=cv2.INTER_CUBIC).clip(0, 1)[..., None]; 색 = cv2.warpAffine(im - 밑 + 새밑, M, (W, H), flags=cv2.INTER_CUBIC)
    return out * (1 - al) + 색 * al
out = 얹(a찌, 밑찌, 찌, (421, 858), -51, 1.04, 밑케); out = 얹(a케, 밑케, 케, (204, 1005), 51, .84, 밑찌)
cv2.imwrite('훅-찌개.png', out.clip(0, 255).astype(np.uint8))
b = cv2.imread('식탁.png'); K = 8; 틀 = np.array([(672.5, 493), (728.7, 487), (721.7, 544.5), (664.5, 548.7)], np.float32)
g = np.full((480, 480, 3), (250, 240, 226), np.uint8)
for (x, y, rx, ry, 색) in ((120, 520, 260, 250, (246, 232, 214)), (390, 540, 270, 220, (250, 243, 232)), (230, 600, 420, 230, (255, 252, 248))): cv2.ellipse(g, (x, y), (rx, ry), 0, 0, 360, 색, -1, cv2.LINE_AA)
for x, y, s in ((95, 400, 1.0), (150, 425, .7), (385, 405, .9)):
    for i in range(3): t = np.array([(x, y - (150 - i * 38) * s), (x - (28 + i * 14) * s, y - (85 - i * 38) * s), (x + (28 + i * 14) * s, y - (85 - i * 38) * s)], np.int32); cv2.fillPoly(g, [t], (140, 178, 146), cv2.LINE_AA)
for x, y in ((210, 90), (300, 150), (60, 130), (430, 80), (260, 230), (350, 60)): cv2.circle(g, (x, y), 9, (255, 255, 255), -1, cv2.LINE_AA)
M = cv2.getPerspectiveTransform(np.array([(0, 0), (480, 0), (480, 480), (0, 480)], np.float32), 틀 * K); big = (b.shape[1] * K, b.shape[0] * K)
x0, y0 = 640 * K, 470 * K; M = np.array([[1, 0, -x0], [0, 1, -y0], [0, 0, 1]], np.float64) @ M; 크 = (112 * K, 90 * K)
p = cv2.resize(cv2.warpPerspective(g, M, 크, borderMode=cv2.BORDER_REPLICATE), (112, 90), interpolation=cv2.INTER_AREA); q = cv2.resize(cv2.warpPerspective(np.full((480, 480), 255, np.uint8), M, 크), (112, 90), interpolation=cv2.INTER_AREA)[..., None] / 255.
q = np.clip(cv2.dilate(q.astype(np.float32), np.ones((3, 3))), 0, 1)[..., None]
b[470:560, 640:752] = (b[470:560, 640:752] * (1 - q) + p * q).astype(np.uint8); cv2.imwrite('식탁-고침.png', b)
