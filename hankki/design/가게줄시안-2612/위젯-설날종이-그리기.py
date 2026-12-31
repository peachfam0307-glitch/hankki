"""위젯 설날 종이 (창업자 2026-12-31 「1번 양과 매화」) — 바탕은 «투명»(종이색은 위젯이 칠한다 → 크기가 달라도 이음매가 없다)
python3 위젯-설날종이-그리기.py   → 웹 · 갤럭시 · 아이폰 세 곳에 같은 그림을 놓는다"""
import glob, os
from PIL import Image, ImageDraw
D, I = '/home/user/dep/', '/home/user/ios/ios-app/ios/App/HankkiWidget/Assets.xcassets/'
컷 = D + 'hankki/src/assets/stickers/season/'
W, H = 1032, 690   # 폭 344dp 에 3배 · 아래 50dp 는 단추 자리

def 놓(o, n, w, r, b, 뒤=False, a=1.0):
    i = Image.open(컷 + n + '.webp').convert('RGBA')
    if 뒤: i = i.transpose(Image.FLIP_LEFT_RIGHT)
    i = i.resize((w, i.height * w // i.width), Image.LANCZOS)
    i.putalpha(i.getchannel('A').point(lambda v: int(v * a)))
    x, y = W - r - w, H - b - i.height
    o.alpha_composite(i.crop((0, 0, min(w, W - x), i.height)), (x, y))

def 판(k):   # 0 장보기(양·매화) · 1 가계부·레시피(양만 연하게)
    b = Image.new('RGBA', (W * 2, H * 2), (251, 244, 234, 0)); d = ImageDraw.Draw(b)
    d.ellipse((-600, H * 2 - 400, 1250, H * 2 + 760), fill='#F8EBDD'); d.ellipse((760, H * 2 - 320, W * 2 + 700, H * 2 + 820), fill='#FFFBF5')
    o = b.resize((W, H), Image.LANCZOS)
    놓(o, 'nyp05', 215, 34, 150, a=(.72, .36)[k])
    if k == 0: 놓(o, 'nyp02', 230, -26, 390, 뒤=True, a=.61)
    return o

if __name__ == '__main__':
    갤 = os.path.dirname(glob.glob(D + 'android/widget/res/**/w_theme.webp', recursive=True)[0])
    for k in (0, 1):
        p, n = 판(k), str(k or '')
        p.save(D + f'hankki/src/assets/season/widget-newyear{n}.webp', quality=90, method=6)
        p.save(갤 + f'/w_theme{n}.webp', quality=90, method=6)
        p.save(I + f'theme{n}.imageset/theme{n}.png', optimize=True)
