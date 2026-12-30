# 2월 딸기 그릇 그림을 앱에 잇는다 — 오린 png/webp → n번호 아이콘 + public/ev/strawberry + 표 네 곳 (2026-12-30)
# 쓰기: python3 scripts/_넣기-2월그림.py <오린것 폴더> <첫 번호> "<파일이름>=<레시피 id>=<묶음>=<그릇>" …
import sys, re, os, shutil
from PIL import Image
D, 번 = sys.argv[1], int(sys.argv[2]); os.makedirs('public/ev/strawberry', exist_ok=True)
rd = lambda p: open(p, encoding='utf8').read()
B, FI, ST, EV = [rd(p) for p in ('src/data/basics.js', 'src/components/FoodIcon.jsx', 'src/components/Stickers.jsx', 'src/data/eventBowls.js')]
def 한번(s, a, b):
    assert s.count(a) == 1, (a[:80], s.count(a)); return b.join(s.split(a))
앞 = max(int(v) for v in re.findall(r"\bn(3\d\d\d): [\d.]+", ST)); assert 번 == 앞 + 1, 앞
비율, 이름, 줄 = '', '', ''
for k in sys.argv[3:]:
    f, id, 묶음, 그릇 = k.split('='); n = f'n{번}'; 번 += 1
    m = re.search(r"    id: '" + re.escape(id) + r"',\n(    title: '([^']+)', from: '([^']+)',[^\n]*\n)", B); assert m, id
    seg = B[m.end():m.end() + 2500].split("    id: '")[0]; assert "    icon: '" not in seg, id
    shutil.copy(f'{D}/{f}.png', f'src/assets/stickers/photo/{n}.png'); shutil.copy(f'{D}/{f}.webp', f'public/ev/strawberry/{id}.webp')
    im = Image.open(f'{D}/{f}.png'); 비율 += f', {n}: {round(im.width / im.height, 4)}'; 이름 += f", {n}: '{m[2]}'"
    B = B[:m.end()] + f"    icon: '{n}',   // 🍓 2026-12-30 2월 딸기 그릇 컷(그림뽑기.mjs · 창업자 확정 12/30)\n" + B[m.end():]
    FI = 한번(FI, "{ label: '" + 묶음 + "', items: [", "{ label: '" + 묶음 + "', items: ['" + n + "', ")
    줄 += f"      '{id}': 1, // {m[2]}({그릇} · {n} · {int(m[3][5:7])}/{int(m[3][8:])})\n"
u = re.search(r"n%d: [\d.]+" % 앞, ST)[0]; ST = 한번(ST, u, u + 비율)
u = re.search(r"n%d: '[^']+'" % 앞, FI)[0]; FI = 한번(FI, u, u + 이름)
if '  strawberry: {' in EV: EV = 한번(EV, '      // 🍓 끝\n', 줄 + '      // 🍓 끝\n')
else:
    끝 = "    },\n  },\n}\n\n// 이 레시피에 고를 수 있는"
    EV = 한번(EV, 끝, "    },\n  },\n  // 🍓 2월 딸기 그릇 — 창업자 2026-12-30 「2월도 테마그릇으로 하자」·「딸기로 가는거 어때?」·「2번 크림색」(분홍 사발·크림 긴접시·흰 꽃그릇·크림 둥근접시)\n  //    그림 = public/ev/strawberry/<id>.webp · 2월 편은 이 그릇 한 장만(흰 짝판 없음)\n  strawberry: {\n    이름: '딸기 그릇',\n    열쇠: '딸기그릇',\n    from: '2027-02-01',\n    레시피: {\n" + 줄 + "      // 🍓 끝\n" + 끝)
v = re.search(r"BASICS_VERSION = (\d+) // ", B); B = 한번(B, v[0], f"BASICS_VERSION = {int(v[1]) + 1} // v{int(v[1]) + 1}: 🍓 2월 딸기 그릇 그림 {len(sys.argv) - 3}장 · ")
for p, s in (('src/data/basics.js', B), ('src/components/FoodIcon.jsx', FI), ('src/components/Stickers.jsx', ST), ('src/data/eventBowls.js', EV)): open(p, 'w', encoding='utf8').write(s)
print('끝 번호', 번 - 1)
