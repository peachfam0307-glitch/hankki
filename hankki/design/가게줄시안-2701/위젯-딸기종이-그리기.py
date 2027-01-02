"""위젯 2월 딸기 종이 — 연한 깅엄 식탁보 + 물결 레이스 + 딸기 두 알 (창업자 2027-01-02 「좀 색다르게 … 종이에 무늬를 넣어도 되고」 · 「배경색은 연하게」 · 「딸기1」 · 「딸기는 괜찮았어 그대로」)
python3 위젯-딸기종이-그리기.py <낼 폴더> → widget-strawberry.webp(장보기) · 1(가계부) · 2(레시피). 바탕은 투명 — 종이색 #FBF8F2 는 위젯이 칠한다"""
import math, os, sys
from PIL import Image, ImageDraw, ImageEnhance, ImageFilter
W, H, Z, BASE = 1032, 690, 2, (251, 248, 242, 0)
딸기 = Image.open(os.path.dirname(os.path.abspath(__file__)) + '/../../docs/stickers/보너스-음식도구-2507/낱개/fruit_strawberry.png').convert('RGBA')
_a = 딸기.getchannel('A'); 딸기 = Image.blend(ImageEnhance.Color(딸기.convert('RGB')).enhance(.72), Image.new('RGB', _a.size, '#FBF1EA'), .18); 딸기.putalpha(_a)

def 놓(o, w, x, y, 각, a):
    i = 딸기.resize((w, 딸기.height * w // 딸기.width), Image.LANCZOS).rotate(각, Image.BICUBIC, expand=True)
    i.putalpha(i.getchannel('A').point(lambda v: int(v * a))); o.alpha_composite(i, (x, y))

def 꽃(o, x, y, r, a):
    t = Image.new('RGBA', (r * 8, r * 8), (0, 0, 0, 0)); d = ImageDraw.Draw(t); c = r * 4
    for k in range(5):
        q = math.radians(k * 72); px, py = c + math.cos(q) * r * 1.25, c + math.sin(q) * r * 1.25
        d.ellipse((px - r, py - r, px + r, py + r), fill=(255, 255, 255, 255), outline=(226, 196, 186, 255), width=max(2, r // 6))
    d.ellipse((c - r * .7, c - r * .7, c + r * .7, c + r * .7), fill=(240, 214, 150, 255)); t = t.resize((r * 4, r * 4), Image.LANCZOS)
    t.putalpha(t.getchannel('A').point(lambda v: int(v * a))); o.alpha_composite(t, (x - r * 2, y - r * 2))

def 판(k):
    크 = (W * Z, H * Z); g = Image.new('RGBA', 크, (254, 250, 246, 255)); s = 36 * Z
    for 세로 in (True, False):
        t = Image.new('RGBA', 크, (0, 0, 0, 0)); d = ImageDraw.Draw(t)
        for p in range(0, W * Z if 세로 else H * Z, s * 2): d.rectangle((p, 0, p + s - 1, H * Z) if 세로 else (0, p, W * Z, p + s - 1), fill=(240, 206, 198, 95))
        g.alpha_composite(t)
    m = Image.new('L', 크, 0); d = ImageDraw.Draw(m); 위, r = (H - 176) * Z, 43 * Z
    d.rectangle((0, 위, W * Z, H * Z), fill=255)
    for x in range(0, W * Z + r, r * 2): d.ellipse((x - r, 위 - r * .62, x + r, 위 + r * .9), fill=255)
    레이스 = m.filter(ImageFilter.MaxFilter(13)); n = Image.new('RGBA', 크, BASE)
    n.paste((238, 222, 213, 255), (0, 0), 레이스.filter(ImageFilter.MaxFilter(5))); n.paste((255, 255, 255, 255), (0, 0), 레이스); n.paste(g, (0, 0), m)
    o = n.resize((W, H), Image.LANCZOS); a = (.95, .5, .5)[k]
    놓(o, 54, W - 176, H - 210, 14, a); 놓(o, 66, W - 126, H - 220, -10, a); 꽃(o, W - 192, H - 148, 9, a)
    return o

if __name__ == '__main__':
    os.makedirs(sys.argv[1], exist_ok=True)
    for k in (0, 1, 2): 판(k).save(f"{sys.argv[1]}/widget-strawberry{k or ''}.webp", quality=90, method=6)
