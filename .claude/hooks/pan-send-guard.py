#!/usr/bin/env python3
# 📋🔒 검수판 보내기 관문 (창업자 2026-12-04 「보내기전에 매번 확인필수 도구만들어서 박아둬」)
#  ① SendUserFile 로 .html 을 보내면 막는다 — 폰 파일 카드는 소스 글자만 보인다(아티팩트로 게시할 것)
#  ② 아티팩트로 .html 을 게시할 때 check-판보내기.mjs 통과표(.claude/판통과/<sha256>.ok)가 없으면 막는다
#     판을 고치면 sha 가 바뀌니 다시 돌려야 한다.
import sys, json, os, hashlib

d = json.load(sys.stdin)
tool = d.get('tool_name', '')
inp = d.get('tool_input', {}) or {}
root = os.environ.get('CLAUDE_PROJECT_DIR', os.getcwd())
cwd = d.get('cwd') or root

def ab(p):
    return p if os.path.isabs(p) else os.path.join(cwd, p)

def deny(msg):
    print(msg, file=sys.stderr)
    sys.exit(2)

if tool == 'SendUserFile':
    html = [f for f in inp.get('files', []) if f.lower().endswith('.html')]
    if html:
        deny('⛔ .html 을 파일로 보내지 않는다 — 폰에선 소스 글자만 보인다(CLAUDE.md 「검수판 = 아티팩트로 게시」).\n'
             '   👉 node hankki/scripts/check-판보내기.mjs <판.html> → 캡처를 눈으로 보고 → Artifact 로 게시해 링크를 준다.')
    sys.exit(0)

paths = []
if inp.get('file_path'):
    paths.append(inp['file_path'])
for f in inp.get('files') or []:
    if isinstance(f, dict) and f.get('path'):
        paths.append(f['path'])
if inp.get('asset') or inp.get('action') not in (None, 'publish'):
    sys.exit(0)
for p in paths:
    if not p.lower().endswith('.html'):
        continue
    fp = ab(p)
    if not os.path.exists(fp):
        continue
    sha = hashlib.sha256(open(fp, 'rb').read()).hexdigest()
    if not os.path.exists(os.path.join(root, '.claude/판통과', sha + '.ok')):
        deny(f'⛔ 이 판은 보내기 전 확인을 안 거쳤다(또는 고친 뒤 다시 안 돌렸다): {p}\n'
             f'   👉 node hankki/scripts/check-판보내기.mjs {p}  → 통과 ＋ 캡처 2장을 Read 로 «눈으로» 본 뒤 게시')
sys.exit(0)
