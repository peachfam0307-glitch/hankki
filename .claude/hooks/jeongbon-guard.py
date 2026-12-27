#!/usr/bin/env python3
# 🔒 캐릭터 정본 관문 (창업자 2026-12-04 「너 카롱 정본아니야」 → 「정본은 이걸로 싸 절대원칙 도구로 박아둬」)
# 뿌리 = 옛 5인 그림(곰 같은 카롱)을 정본인 줄 알고 참고로 올렸다. 장부 = hankki/scripts/정본.json
# ① 폐기 참고 그림이 들어 있으면 막는다 ② 캐릭터 이름이 든 프롬프트인데 허용 참고 그림이 하나도 없으면 막는다
import json, sys, os, re
try:
    d = json.load(sys.stdin)
except Exception:
    sys.exit(0)
root = os.environ.get('CLAUDE_PROJECT_DIR') or os.getcwd()
try:
    j = json.load(open(os.path.join(root, 'hankki/scripts/정본.json'), encoding='utf-8'))
except Exception:
    print('⛔ 정본 장부(hankki/scripts/정본.json)를 못 읽었다 — 캐릭터 그림을 뽑지 않는다', file=sys.stderr); sys.exit(2)
허용, 폐기 = set(j['허용']), set(j['폐기'])
이름 = re.compile(r'꼬르곰|펭펭|카롱|뾰미|꼬비|곰펭|한끼 ?친구|Korgom|Pengpeng|Karong|Ppyomi|Kkobi', re.I)
프롬, 미디어 = [], []
def 훑기(o):
    if isinstance(o, dict):
        for k, v in o.items():
            if k == 'prompt' and isinstance(v, str): 프롬.append(v)
            elif k in ('value', 'media_id', 'from_url') and isinstance(v, str): 미디어.append(v)
            else: 훑기(v)
    elif isinstance(o, list):
        for x in o: 훑기(x)
훑기(d.get('tool_input') or {})
나쁜 = [m for m in 미디어 if m in 폐기]
if 나쁜:
    print('⛔⛔ 폐기된 정본을 참고로 넣었다: ' + ', '.join(f'{m} ({j["폐기"][m]})' for m in 나쁜) + '\n👉 node hankki/scripts/정본.mjs 로 허용 id 를 보고 바꾼다', file=sys.stderr); sys.exit(2)
# ③ 캐릭터별 규격(정본.json 「캐릭터」) — 그 이름이 프롬프트에 있으면 필수 참고 그림 하나 이상 + 필수 문장 «그대로»
for 누구, c in (j.get('캐릭터') or {}).items():
    if any(누구 in p for p in 프롬):
        if not any(m in c['필수참고'] for m in 미디어):
            print(f'⛔ {누구} 그림인데 {누구} 원본 참고 그림이 없다 → node hankki/scripts/캐릭터프롬프트.mjs {누구} "<옷>" "<장면>"', file=sys.stderr); sys.exit(2)
        if not any(c['필수문장'] in p for p in 프롬):
            print(f'⛔ {누구} 확정 문장이 빠졌거나 바뀌었다(창업자 2026-12-04 「프롬프트에 박아둬 정확하게」) → node hankki/scripts/캐릭터프롬프트.mjs 로 찍은 것 그대로', file=sys.stderr); sys.exit(2)
# ④ 영상(움직임) — 펭펭이 나오는 장면은 얼굴 고정 문장 필수 (창업자 2026-12-27 「펭펭 얼굴 까맣게 되는거 다음에 영상만들때도 확인하도록 넣어줘」)
#    영상 프롬프트엔 이름 대신 penguin 이라 쓰므로 그 낱말로 잡는다 · 받은 뒤엔 node hankki/scripts/영상얼굴확인.mjs 로 눈 확인
if 'generate_video' in (d.get('tool_name') or ''):
    펭 = (j.get('캐릭터') or {}).get('펭펭') or {}
    문장 = 펭.get('영상필수문장')
    if 문장 and any(re.search(r'penguin|펭펭', p, re.I) for p in 프롬) and not all(문장 in p for p in 프롬 if re.search(r'penguin|펭펭', p, re.I)):
        print(f"⛔ 펭펭이 나오는 움직임인데 얼굴 고정 문장(「{문장}」)이 없다 — 움직이면 얼굴이 까매지고 눈이 동그래진다(12/27 실측)\n👉 \"her face exactly as in the start image the whole time - white face, sleepy half-closed eyes, never opening her eyes wide, never turning dark, never turning her head\" 를 넣고, 받은 뒤 node hankki/scripts/영상얼굴확인.mjs <mp4>", file=sys.stderr); sys.exit(2)
if any(이름.search(p) for p in 프롬) and not any(m in 허용 for m in 미디어):
    print('⛔ 캐릭터 그림인데 정본 참고 그림이 없다 (절대원칙 · 창업자 2026-12-04)\n👉 node hankki/scripts/정본.mjs 의 허용 id 를 image_references 에 넣는다', file=sys.stderr); sys.exit(2)
sys.exit(0)
