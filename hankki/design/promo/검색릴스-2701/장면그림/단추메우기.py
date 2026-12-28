# 🧥 소파 그림 — 뾰미 코트 옆구리의 뭉개진 단추 자국만 코트 색으로 칠한다 · 검은 선·분홍 리본은 안 건드린다 (2026-12-29)
import cv2, numpy as np
im = cv2.imread('소파.png').astype(np.float32); K = 8; s = 818 / 200
점 = np.array([(408,408),(434,392),(462,418),(482,462),(486,520),(474,572),(440,590),(412,560),(388,535),(374,500),(372,482),(392,452)], np.float32) / s + (250, 860)
m = np.zeros((im.shape[0] * K, im.shape[1] * K), np.uint8); cv2.fillPoly(m, [np.int32(점 * K)], 255)
m = cv2.GaussianBlur(cv2.resize(m, (im.shape[1], im.shape[0]), interpolation=cv2.INTER_AREA), (0, 0), .6).astype(np.float32)[..., None] / 255
색 = np.median(im[1000:1014, 356:364].reshape(-1, 3), 0); print(색)
cv2.imwrite('소파-고침.png', im * (1 - m) + 색 * m)
