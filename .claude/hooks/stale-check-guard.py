#!/usr/bin/env python3
# 낡은 갈래에서 «열리는 날 점검»을 돌리지 못하게 막는다 (창업자 2026-12-04 「그림뽑을때 다 줬어, 일 이따위로 할거야」)
# 사고 = 문서 갈래(v14.93)에서 release-calendar 를 돌려 이미 넣은 원재료·그림·링크를 「빈칸 6」으로 잘못 보고했다.
# 규칙 = 점검 도구(release-calendar · release-prep · 굽기전점검)는 배포 갈래 판과 버전이 같은 곳에서만 돈다.
import json, os, re, subprocess, sys

DEPLOY = 'origin/claude/chatgpt-conversation-link-kvn5ph'
TOOLS = re.compile(r'node\s+\S*(release-calendar|release-prep|굽기전점검)')  # 「돌릴 때」만 — grep·편집은 안 막는다

def ver_of_file(p):
    try:
        m = re.search(r"v\d+\.\d+", open(p, encoding='utf-8').read())
        return m.group(0) if m else None
    except Exception:
        return None

def main():
    try:
        d = json.load(sys.stdin)
    except Exception:
        return 0
    cmd = (d.get('tool_input') or {}).get('command', '')
    if not TOOLS.search(cmd):
        return 0
    cwd = d.get('cwd') or os.getcwd()
    m = re.search(r'cd\s+(\S+)', cmd)
    base = m.group(1) if m else cwd
    m2 = re.search(r'(\S*?)/?scripts/(?:release-calendar|release-prep|굽기전점검)', cmd)
    cands = []
    if m2 and m2.group(1).startswith('/'):
        cands.append(m2.group(1))
    if m2 and not m2.group(1).startswith('/'):
        cands.append(os.path.join(base, m2.group(1)))
    cands.append(base)
    app = None
    for c in cands:
        for sub in ('', 'hankki'):
            p = os.path.join(c, sub, 'src', 'version.js')
            if os.path.exists(p):
                app = p
                break
        if app:
            break
    if not app:
        return 0
    here = ver_of_file(app)
    repo = os.path.dirname(os.path.dirname(app))
    try:
        top = subprocess.run(['git', '-C', repo, 'rev-parse', '--show-toplevel'], capture_output=True, text=True, timeout=10).stdout.strip()
        rel = os.path.relpath(app, top)
        live = subprocess.run(['git', '-C', top, 'show', f'{DEPLOY}:{rel}'], capture_output=True, text=True, timeout=10).stdout
        mm = re.search(r"v\d+\.\d+", live)
        live = mm.group(0) if mm else None
    except Exception:
        live = None
    if not live or here == live:
        return 0
    sys.stderr.write(
        f"⛔⛔ 낡은 갈래에서 점검을 돌리려 한다 — 여기 = {here} · 배포 = {live}\n"
        f"   이 판에는 창업자가 준 원재료·그림·링크가 «없을» 수 있다 → 거짓 빈칸이 나온다(2026-12-04 사고).\n"
        f"   👉 배포 갈래에서 돌린다: cd /home/user/dep/hankki && node scripts/release-calendar.mjs …\n")
    return 2

if __name__ == '__main__':
    sys.exit(main())
