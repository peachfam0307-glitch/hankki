#!/usr/bin/env python3
# 🍳 음식 그림 프롬프트 필수 문장 관문 (창업자 2026-11-23 「프롬프트에 필수로 넣어. 크레딧 낭비하지말고!」)
# 뿌리 = 11/23 새 레시피 32장을 밥알·면 금지 문장 없이 뽑아 김밥·죽 10장을 다시 뽑게 됐다.
# 힉스필드 그림 뽑기 호출에서 «음식 사진» 프롬프트인데 필수 문장이 빠지면 막는다(exit 2) — 크레딧이 나가기 «전»에.
# 전문 틀 = hankki/CLAUDE.md 「그릴 때 원칙」 ⑥
import json, sys

필수 = {
    'never like uniform beads': '밥알 구슬 무늬 금지',
    'no lattice or crisscross': '면·채 격자 금지',
    'No disturbing surface patterns on meat': '고기 표면 무늬 금지',
    'never crinkled, wrinkled, ridged, lumpy': '고기 = 매끈한 표면(주름·울퉁불퉁 ✗ · 창업자 12/02 「프롬프트(고기)수정해줘」)',
    'nothing stylized or patterned': '꾸민 무늬 금지',
    'No sesame seeds': '깨 금지',
    'never crossing in a grid, net, mesh or crisscross of sticks': '길쭉한 것(나물·면·채·다시마) 쌓기·격자 금지 (창업자 11/29 12:14 「나물 면, 길쭉한거 다 격자 하지말라고 제발좀」)',
    'never like a plastic food model': '모형·그림 같지 않게(휴대폰 사진처럼)',
}
틀 = ("Real food photograph, 3/4 angle, soft natural daylight, plain pure white background (#FFFFFF), isolated: <음식>. "
      "Looks exactly like real food in a real photo, natural textures, nothing stylized or patterned. "
      "Rice grains look soft, irregular and naturally clumped, never like uniform beads, dots or a repeating pattern. "
      "Noodles, strands and greens are simply scooped in loose natural clumps, no stacking, no lattice or crisscross, no repeating texture. "
      "No disturbing surface patterns on meat. No sesame seeds, no text. "
      "The whole dish is fully visible and centered, small in the frame with wide empty white margin on every side.")

try:
    d = json.load(sys.stdin)
except Exception:
    sys.exit(0)
inp = d.get('tool_input') or {}
글들 = []   # (프롬프트, 그 프롬프트와 함께 온 medias)
# 🔧 [12/02 감사 4] 입력 모양(prompt · params.prompt · requests[].params.prompt · params.requests …)을 다 외울 수 없다 → tool_input 전체를 «재귀로» 훑는다
#    prompt 가 문자열이 아니면({ref: …} 처럼 파일·견적에서 끌어오면) 글자를 못 본다 → 막는다
import re, hashlib, os, time, unicodedata
막힘 = []
def 훑기(o):
    if isinstance(o, dict):
        if 'prompt' in o:
            if isinstance(o['prompt'], str):
                md = sorted(m.get('value', '') for m in (o.get('medias') or []) if isinstance(m, dict))
                글들.append((o['prompt'], md))
            else:
                막힘.append('prompt 가 글자가 아니다(ref 등) — 관문이 내용을 못 본다 · 글자로 넣는다')
        for v in o.values():
            if isinstance(v, (dict, list)): 훑기(v)
    elif isinstance(o, list):
        for v in o: 훑기(v)
훑기(inp)
if 막힘:
    print('⛔ ' + 막힘[0], file=sys.stderr); sys.exit(2)
# 🎫 발급표(그림뽑기.mjs · 음식프롬프트.mjs 가 적는다) — 정규화 해시 + 참고 그림 + 24시간
꼴 = lambda s: re.sub(r'\s+', ' ', unicodedata.normalize('NFC', s)).strip()
발급 = {}
if os.path.exists('/tmp/그림뽑기-발급.txt'):
    for 줄 in open('/tmp/그림뽑기-발급.txt', encoding='utf8'):
        try:
            x = json.loads(줄)
            if time.time() * 1000 - x.get('때', 0) < 24 * 3600 * 1000: 발급[x['해시']] = x.get('참고')
        except Exception:
            pass
# 🔧 [12/02 감사 2] 「real food」 낱말이 없으면 검사를 통째로 건너뛰던 구멍 → «음식 사진»이면 모두 발급본이어야 한다(그림책·스티커 같은 그림 풍은 따로)
음식말 = re.compile(r'real food|food photo|photograph of (a |the )?(dish|food|meal)|drawn from the recipe|not a recipe dish|\b(dish|rice|noodles?|soup|stew|bibimbap|gimbap|kimchi|porridge|pancakes?|stir-fry|braised|grilled|fried|banchan|namul)\b', re.I)
그림풍 = re.compile(r'illustration|sticker|cartoon|picture[- ]book|storybook|character|mascot|icon style|flat vector|watercolor|clay', re.I)
빠짐 = []
for g, md in 글들:
    if not 음식말.search(g) or (그림풍.search(g) and 'real food' not in g.lower()):
        continue
    h = hashlib.sha1(꼴(g).encode()).hexdigest()
    if h not in 발급:
        빠짐.append((g[:80], ['도구가 «발급한» 프롬프트가 아니다 — 레시피 그림 = node hankki/scripts/그림뽑기.mjs · 레시피 아닌 음식 = 음식프롬프트.mjs --레시피아님 "<이유>" (손으로 쓰거나 고친 것 ✗ · 창업자 12/02 「내 지시가 없어도 완벽하게」)']))
        continue
    if 발급[h] is not None and sorted(발급[h]) != md:
        빠짐.append((g[:80], ['참고 그림(medias)이 발급 때와 다르다 — 도구가 찍은 medias 그대로']))
        continue
    # 📷 [2026-12-30] 새 사진 틀(창업자 12:42 「이걸로 하자.」)은 여기서 따로 본다 · 창업자 17:05 「고치고 뽑아」
    #    뿌리 = 새 틀엔 「real food」 낱말이 없어서 아래 검사를 «통째로 건너뛰었다» → 밥알 꽃모양(16:49·16:56 지적)을 못 걸렀다
    if g.startswith('An unedited photo taken by hand with a phone at a home dinner table'):
        설명 = g.split('window light from the left.', 1)[-1].split('The food looks a little messy', 1)[0].lower()
        없는 = []
        if 'no sesame seeds' not in g.lower(): 없는.append('깨 금지(No sesame seeds)')
        if 'natural moist sheen' not in g: 없는.append('고기·토핑 윤기(natural moist sheen · 창업자 12/30 17:01)')
        if re.search(r'\brice\b(?! (?:paper|noodle|cake|flour))|gimbap|bibimbap|seaweed roll', 설명) and 'rice underneath is completely hidden' not in g and 'rice is moist and glossy' not in g:
            없는.append('밥 = 윤기 있게, 토핑 밑에 거의 숨김(rice is moist and glossy · 창업자 12/30 16:59)')
        if re.search(r'grains sticking together|loose and slightly uneven', g): 없는.append('«서로 붙은 밥알» 문장 ✗(꽃모양으로 뭉친다 · 창업자 12/30 16:49)')
        if re.search(r'noodle|pasta|spaghetti|udon|ramen|soba|vermicelli|namul|japchae|bean sprout', 설명) and 'picked up once with chopsticks' not in g:
            없는.append('면·나물 = 젓가락으로 한 번 집어 담은 한 더미(picked up once with chopsticks · 격자 ✗)')
        if 없는: 빠짐.append((g[:80], 없는))
        continue
    if 'real food' not in g.lower() and 'food photograph' not in g.lower():
        빠짐.append((g[:80], ['어느 틀인지 모르는 음식 문장 — 새 사진 틀도 옛 틀도 아니면 규칙 검사를 못 한다(2026-12-30 구멍 막음)']))
        continue
    # 🧪 [2026-12-15] 창업자 「응 33번 시험해봐」 — 그림뽑기 --긍정나물 판은 격자 금지 낱말 대신 «한 번 집은 한 더미» 긍정 문장(도구 발급본만 통과)
    긍정나물 = ('one small pinch picked up once with chopsticks and set down into the dish' in g) or ('simply grabbed by hand and dropped into the dish without any plating' in g)
    없는 = [뜻 for 말, 뜻 in 필수.items() if 말 not in g and not (말 == 'never like uniform beads' and not any(w in g.lower() for w in ('rice', 'gimbap', 'porridge'))) and not (긍정나물 and 말 in ('no lattice or crisscross', 'never crossing in a grid, net, mesh or crisscross of sticks'))]
    if 'porridge' in g.lower() and 'individual grains are barely visible' not in g:
        없는.append('죽 = 매끈하게(individual grains are barely visible)')
    # ⛔⛔ 창업자 2026-11-29 11:31 「그물격자모양금지 손으로담은것처럼. 시오콘부너무두꺼워. 밥알 꽃모양 뭉친모양금지 … 안지키면 뽑지마」
    #    → 음식 글자를 보고 «그 음식 문장»이 있어야 통과(음식프롬프트.mjs 가 저절로 넣는다 · 손으로 쓰면 여기서 막힌다)
    import re
    # 음식 설명 = 「isolated:」 뒤 ~ 「Looks exactly」 앞만 본다(틀 문장의 Noodles·Rice 낱말에 걸리면 모든 그림이 막힌다)
    m = re.search(r'isolated:(.*?)(?:Looks exactly|$)', g, re.S)
    l = (m.group(1) if m else g).lower()
    # 🔧 [2026-12-02] 죽(rice porridge)은 «죽 문장»이 따로 있다(창업자 확정 11/23) → 밥 한 덩어리 문장을 요구하지 않는다(매생이죽 헛막힘)
    # 🔧 [2026-12-15] 솥밥·볶음밥은 전용 문장(창업자 「좋아」 12-15) → 그 문장이 있으면 한 덩어리 문장 안 요구
    전용밥 = ('pot rice (sotbap) looks like real freshly cooked' in g) or ('just tossed in a hot pan' in g)
    if re.search(r'\brice\b(?! paper)|gimbap|fried rice', l) and not re.search(r'porridge|\bjuk\b', l) and 'one soft glossy mass' not in g and not 전용밥:
        없는.append('밥 = 한 덩어리로(one soft glossy mass · 알갱이·꽃·뭉친 모양 ✗)')
    if re.search(r'glass noodle|japchae|namul|muchim|bean sprout|soybean sprout|vermicelli|shredded|julienne|strips|homemade shio kombu', l) and 'picked up once with chopsticks' not in g and not 긍정나물:
        없는.append('나물·잡채 = 손으로 집어 담은 한 더미(picked up once with chopsticks · 격자 ✗)')
    if re.search(r'noodle|pasta|fettuccine|spaghetti|chow mein|udon|ramen', l) and not any(k in g for k in ('picked up once with chopsticks', 'soft twisted ropes', 'somen')):
        없는.append('면 = 굵게 몇 가닥 묶음 또는 한 더미(격자·거미줄 ✗)')
    if re.search(r'shio kombu|kelp', l) and 'about 3 mm wide, like real packaged shio kombu' not in g:
        없는.append('시오콘부 = 3mm 정도로(about 3 mm wide · 창업자 11/29 11:40)')
    # ⛔ 창업자 2026-11-29 12:15 「내가 말한 모든 규칙은 다 자동으로」 — 손 플래그였던 것도 글자로 강제
    if re.search(r'porridge|\bjuk\b', l) and 'individual grains are barely visible' not in g: pass  # 위에서 이미 검사
    # 2026-12-14 「minced garlic」은 고기가 아니다(오이탕탕이에 고기 알갱이가 나온 사고) → 고기일 때만
    if re.search(r'(minced|ground) (beef|pork|meat|chicken)', l) and 'tiny loose flecks' not in g:
        없는.append('다진 고기 = 잘게 흩어진 조각(tiny loose flecks)')
    if re.search(r'soup|stew|\btang\b|jjigae|jeongol|hot pot|hotpot|broth', l) and 'long diagonal bias' not in g:
        없는.append('국·탕 = 파 어슷썰기(long diagonal bias)')
    if re.search(r'blanch|boiled|parboil|wilted|steamed greens', l) and 'soft, limp and wilted' not in g:
        없는.append('데친 나물 = 부드럽게(soft, limp and wilted)')
    if re.search(r'shio kombu|kelp', l) and 'never visible sugar crystals or grains' not in g:
        없는.append('시오콘부 = 마른 결 + 작은 가루 흩뿌림(나사 무늬·설탕 알갱이 ✗ · 창업자 11/29 12:13·12:17)')
    if 'Drawn from the recipe finished shape.' not in g and 'Not a recipe dish.' not in g:
        없는.append('레시피 완성 모양을 열고 뽑기(그림뽑기.mjs --레시피 <이름> · 창업자 11/29 12:18 「네 맘대로 뽑으면 못뽑도록」)')
    # ⛔ 창업자 2026-12-02 「그림뽑을때 완성이미지 확인하고 부합하는 그림뽑을 것」 → 레시피 그림은 그림뽑기.mjs(썸네일 보고 --완성봄)로만
    if 'Drawn from the recipe finished shape.' in g and "The finished dish matches the recipe's final look:" not in g:
        없는.append('완성 이미지 확인(node hankki/scripts/그림뽑기.mjs --레시피 <이름> --완성봄 "<썸네일에서 본 것>" · 창업자 12/02)')
    if 'casual smartphone photo of real homemade food' not in g:
        없는.append('실제 음식을 휴대폰으로 찍은 사진처럼(casual smartphone photo)')
    if 없는:
        빠짐.append((g[:80], 없는))
if 빠짐:
    msg = ['⛔ 음식 그림 프롬프트에 필수 문장이 빠졌다 — 크레딧 나가기 전에 막음 (창업자 2026-11-23)']
    for 앞, 없는 in 빠짐[:5]:
        msg.append(f'  · 「{앞}…」 → 빠짐: ' + ', '.join(없는))
    msg.append('👉 이 틀을 그대로 쓴다:')
    msg.append(틀)
    msg.append('🍚 죽이면 추가: The porridge is silky and smooth, rice fully softened and melted into the porridge so individual grains are barely visible, not lumpy, not clumped.')
    msg.append('🥩 다진 고기면 추가: minced beef in tiny loose flecks, no meatballs, no round lumps.')
    msg.append('📖 재료는 node hankki/scripts/recipe.mjs <이름> 으로 열어 보고 그 모양대로 (다짐육을 썬 고기로 그리지 않는다)')
    print('\n'.join(msg), file=sys.stderr)
    sys.exit(2)
sys.exit(0)
