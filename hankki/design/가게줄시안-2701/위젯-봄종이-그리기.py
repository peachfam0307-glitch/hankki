"""위젯 봄 종이 — 개나리색 언덕에 엎드린 아기 토끼 (창업자 2027-01-02 「아기토끼+핑크할까」 · 「새로운 디자인+새로운 그림해도 돼」 · 「꽃병은 빼고」 · 「크림톤 많고 흰색에 핑크 두방울 … 뉴트럴이나 뮤트톤」 → 「3번으로 하자」 → 22:04 「그럼 토끼는 노랑으로 가자」 · 「흰끼도는 노랑」 · 「개나리색」 → 「토끼2」 · 「노랑 한방울만」 「토끼 1번 종이에」)
python3 위젯-봄종이-그리기.py <낼 폴더>  → widget-spring.webp(장보기) · widget-spring1.webp(가계부) · widget-spring2.webp(레시피) — 글자가 오른쪽까지 차는 두 칸은 더 연하게. 바탕은 투명 — 종이색 BASE 는 위젯이 칠한다"""
import math, os, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from scipy import ndimage as N
D = os.path.dirname(os.path.abspath(__file__)) + '/../../docs/stickers/위젯봄종이-아기토끼-270102/낱개/'
W, H, BASE = 1032, 690, '#FFFDEC'

def 벗(n):   # 흰 테두리와 회색 칼선을 바깥에서부터 걷어 낸다
    a = np.array(Image.open(D + n + '.png').convert('RGBA')); a = np.pad(a, ((4, 4), (4, 4), (0, 0)))
    c = a[..., :3].astype(int); 회 = c.max(-1) - c.min(-1)
    빈 = (a[..., 3] < 128) | ((회 < 9) & (c.min(-1) > 150))
    l, _ = N.label(빈); 밖 = l == l[0, 0]
    안 = N.binary_opening(~밖, iterations=1); q, k = N.label(안); 크 = N.sum(안, q, range(1, k + 1))
    안 = np.isin(q, [i + 1 for i, s in enumerate(크) if s > 60]); 안 = N.binary_erosion(N.binary_fill_holes(안) if n != 'btk04' else 안, iterations=1)
    m = Image.fromarray((안 * 255).astype('uint8')).filter(ImageFilter.GaussianBlur(.9)); o = Image.fromarray(a); o.putalpha(m)
    return o.crop(o.getbbox())

def 놓(o, 컷, w, x, 바닥, a=1.0, 뒤=False):
    i = 컷.transpose(Image.FLIP_LEFT_RIGHT) if 뒤 else 컷
    i = i.resize((w, i.height * w // i.width), Image.LANCZOS); z = i.getchannel('A'); i = Image.blend(Image.new('RGB', i.size, BASE), i.convert('RGB'), a); i.putalpha(z)   # 투명하게 하면 노란 언덕이 얼굴에 비친다 → 종이색을 섞어 연하게
    o.alpha_composite(i, (x, 바닥 - i.height))

def 판(k):
    b = Image.new('RGBA', (W * 2, H * 2), (255, 253, 236, 0)); d = ImageDraw.Draw(b)
    d.ellipse((-600, H * 2 - 400, 1250, H * 2 + 760), fill='#FFFEF6'); d.ellipse((760, H * 2 - 330, W * 2 + 700, H * 2 + 820), fill='#FFED93')
    o = b.resize((W, H), Image.LANCZOS)
    # 장보기 = 턱 괸 토끼 · 가계부 = 자는 토끼 · 레시피 = 꽃 든 토끼 (창업자 「토끼 각각 다르게」)
    놓(o, 벗(('btk01', 'btk02', 'btk03')[k]), (198, 168, 104)[k], W - (228, 222, 142)[k], H - (132, 125, 142)[k], (.9, .5, .6)[k])
    놓(o, 벗('btk04'), 64, W - (300, 294, 208)[k], H - (115, 115, 146)[k], (.85, .5, .55)[k])
    return o

if __name__ == '__main__':
    os.makedirs(sys.argv[1], exist_ok=True)
    for k in (0, 1, 2): 판(k).save(f"{sys.argv[1]}/widget-spring{k or ''}.webp", quality=90, method=6)
