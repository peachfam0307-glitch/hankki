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
글들 = []
if isinstance(inp.get('prompt'), str):
    글들.append(inp['prompt'])
# 🔧 [12/02] generate_image 는 {params:{prompt}} 로 온다 — 여기를 안 읽어서 한 장 뽑기는 관문을 «그냥 지나갔다»
if isinstance(inp.get('params'), dict) and isinstance(inp['params'].get('prompt'), str):
    글들.append(inp['params']['prompt'])
reqs = inp.get('requests')
if isinstance(reqs, list):
    for r in reqs:
        p = (r or {}).get('params') or {}
        if isinstance(p.get('prompt'), str):
            글들.append(p['prompt'])
빠짐 = []
for g in 글들:
    if 'real food' not in g.lower() and 'food photograph' not in g.lower():
        continue
    없는 = [뜻 for 말, 뜻 in 필수.items() if 말 not in g and not (말 == 'never like uniform beads' and not any(w in g.lower() for w in ('rice', 'gimbap', 'porridge')))]
    if 'porridge' in g.lower() and 'individual grains are barely visible' not in g:
        없는.append('죽 = 매끈하게(individual grains are barely visible)')
    # ⛔⛔ 창업자 2026-11-29 11:31 「그물격자모양금지 손으로담은것처럼. 시오콘부너무두꺼워. 밥알 꽃모양 뭉친모양금지 … 안지키면 뽑지마」
    #    → 음식 글자를 보고 «그 음식 문장»이 있어야 통과(음식프롬프트.mjs 가 저절로 넣는다 · 손으로 쓰면 여기서 막힌다)
    import re
    # 음식 설명 = 「isolated:」 뒤 ~ 「Looks exactly」 앞만 본다(틀 문장의 Noodles·Rice 낱말에 걸리면 모든 그림이 막힌다)
    m = re.search(r'isolated:(.*?)(?:Looks exactly|$)', g, re.S)
    l = (m.group(1) if m else g).lower()
    if re.search(r'\brice\b(?! paper)|gimbap|fried rice', l) and 'one soft glossy mass' not in g:
        없는.append('밥 = 한 덩어리로(one soft glossy mass · 알갱이·꽃·뭉친 모양 ✗)')
    if re.search(r'glass noodle|japchae|namul|muchim|bean sprout|soybean sprout|vermicelli|shredded|julienne|strips|homemade shio kombu', l) and 'picked up once with chopsticks' not in g:
        없는.append('나물·잡채 = 손으로 집어 담은 한 더미(picked up once with chopsticks · 격자 ✗)')
    if re.search(r'noodle|pasta|fettuccine|spaghetti|chow mein|udon|ramen', l) and not any(k in g for k in ('picked up once with chopsticks', 'soft twisted ropes', 'somen')):
        없는.append('면 = 굵게 몇 가닥 묶음 또는 한 더미(격자·거미줄 ✗)')
    if re.search(r'shio kombu|kelp', l) and 'about 3 mm wide, like real packaged shio kombu' not in g:
        없는.append('시오콘부 = 3mm 정도로(about 3 mm wide · 창업자 11/29 11:40)')
    # ⛔ 창업자 2026-11-29 12:15 「내가 말한 모든 규칙은 다 자동으로」 — 손 플래그였던 것도 글자로 강제
    if re.search(r'porridge|\bjuk\b', l) and 'individual grains are barely visible' not in g: pass  # 위에서 이미 검사
    if re.search(r'minced|ground (beef|pork|meat|chicken)', l) and 'tiny loose flecks' not in g:
        없는.append('다진 고기 = 잘게 흩어진 조각(tiny loose flecks)')
    if re.search(r'soup|stew|\btang\b|jjigae|jeongol|hot pot|hotpot|broth', l) and 'long diagonal bias' not in g:
        없는.append('국·탕 = 파 어슷썰기(long diagonal bias)')
    if re.search(r'blanch|boiled|parboil|wilted|steamed greens', l) and 'soft, limp and wilted' not in g:
        없는.append('데친 나물 = 부드럽게(soft, limp and wilted)')
    if re.search(r'shio kombu|kelp', l) and 'never visible sugar crystals or grains' not in g:
        없는.append('시오콘부 = 마른 결 + 작은 가루 흩뿌림(나사 무늬·설탕 알갱이 ✗ · 창업자 11/29 12:13·12:17)')
    if 'Drawn from the recipe finished shape.' not in g and 'Not a recipe dish.' not in g:
        없는.append('레시피 완성 모양을 열고 뽑기(음식프롬프트.mjs --레시피 <이름> · 창업자 11/29 12:18 「네 맘대로 뽑으면 못뽑도록」)')
    # ⛔ 창업자 2026-12-02 「그림뽑을때 완성이미지 확인하고 부합하는 그림뽑을 것」 → 레시피 그림은 그림뽑기.mjs(썸네일 보고 --완성봄)로만
    import hashlib, os
    발급 = set(open('/tmp/그림뽑기-발급.txt').read().split()) if os.path.exists('/tmp/그림뽑기-발급.txt') else set()
    if 'Drawn from the recipe finished shape.' in g and hashlib.sha1(g.encode()).hexdigest() not in 발급:
        없는.append('그림뽑기.mjs 가 «발급한» 프롬프트 그대로가 아니다(손으로 고치거나 쓴 것 ✗ · 고칠 게 있으면 도구 인자를 고쳐 다시 발급 · 창업자 12/02 「내 지시가 없어도 완벽하게」)')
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
