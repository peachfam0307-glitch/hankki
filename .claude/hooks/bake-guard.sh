#!/usr/bin/env bash
# 🍎🍎 **아이폰 굽기(`[testflight]`) «전»에 빈칸을 창업자에게 청했나 — 안 했으면 막는다.** (창업자 2026-10-02 「ㅇㅇ 관문 만들어」)
#
# 뿌리 = *"아니 아까 달라고 하지 올리기전에."* — 62판을 굽고 제출까지 한 «뒤»에 10/10 원재료 캡처·재료 링크를 청했다.
#   아이폰은 구운 판이 심사·승인까지 며칠 산다 → 그 사이 열리는 것이 빈 채로 나간다(웹처럼 바로 못 고친다).
#   브리핑에 「원재료 캡처 받아라」가 떠 있었는데도 지나쳤다 → 알리기로는 안 됐다. 막는다.
#
# ⭐ 막는 자리 = `[testflight]` 가 든 git commit·push 명령 «하나»뿐. 나머지 bash 는 안 건드린다.
# ⭐ 판정 = `release-calendar.mjs --bake` (14일 안 빈칸 · ⛔여기서 다시 세지 않는다)
# 🚪 푸는 길 = 빈칸을 채우거나, 창업자가 목록을 보고 「그대로 구워」 → `--bake-ok "<창업자 말>"` (오늘 하루)
# ⛔ 내가 스스로 `--bake-ok` 를 부르지 않는다 — 창업자 말이 있을 때만.
set -u
IN=$(cat)
CMD=$(printf '%s' "$IN" | python3 -c 'import sys,json;print(json.load(sys.stdin).get("tool_input",{}).get("command",""))' 2>/dev/null || true)
# ⚠️ [2026-10-02] 처음엔 「[testflight] 글자가 든 커밋」을 다 막았다 → 이 관문을 «설명하는» 커밋까지 막혔다.
#    그래서 «진짜 굽기» 둘만 본다 = ① 커밋 제목이 [testflight] 로 «시작» ② 아이폰 갈래(annyeong)로 푸시
BAKE=0
case "$CMD" in
  *"git commit"*'-m "[testflight]'*|*"git commit"*"-m '[testflight]"*) BAKE=1 ;;
  *"git push"*"annyeong-yoi12y"*) BAKE=1 ;;
esac
[ "$BAKE" = 1 ] || exit 0
# 🔧 [2026-11-23] 문서 갈래($CLAUDE_PROJECT_DIR)는 배포판보다 낡았다 → 배포 작업 폴더(/home/user/xmas)가 있으면 그걸 읽는다
#    뿌리 = 11/23 굽기 검사가 v14.84 자료를 읽고 이미 넣은 바비브레드 그림·원재료 캡처·링크를 「없다」고 함 (창업자 「다 캡쳐해줬는데 왜 자꾸 없대」)
R="$CLAUDE_PROJECT_DIR"; [ -f /home/user/xmas/hankki/src/version.js ] && R=/home/user/xmas
# 📸 [2026-10-22] 창업자가 인스타에 올렸다고 한 날(insta-posted.json)이 INSTA_NEW_AT 에 없으면 막는다 — 창업자 「구울때 새로 좀 넣어줘」
MISS=$(python3 - "$R" <<'PY'
import json,os,re,sys
r=sys.argv[1]; f=os.path.join(r,"hankki/scripts/insta-posted.json")
if not os.path.exists(f): sys.exit()
v=open(os.path.join(r,"hankki/src/version.js"),encoding="utf8").read()
m=re.search(r"INSTA_NEW_AT\s*=\s*(\[[^\]]*\]|\x27[^\x27]*\x27)",v); have=set(re.findall(r"\d{4}-\d\d-\d\d",m.group(1) if m else ""))
print(" ".join(d for d in json.load(open(f))["날"] if d not in have))
PY
)
if [ -n "$MISS" ]; then
  printf "📸 ⛔ 아이폰 굽기 막음 — 창업자가 인스타에 올렸다고 한 날 %s 이 version.js INSTA_NEW_AT 에 없다.\n   👉 넣거나(올린 날이 다르면 hankki/scripts/insta-posted.json 을 고친다) 다시 굽는다.\n" "$MISS" >&2
  exit 2
fi
# 🔎 [2026-12-02] 오늘 한 일 누락 점검(덮어쓴 그림 판 번호·그릇표·아이콘·주간칸·원본대조) — 창업자 「굽기전에 한 일들 빼먹고 반영안한거 있는지 도구로 잡고」
if [ -f "$R/hankki/scripts/굽기전점검.mjs" ]; then
  CHK=$(cd "$R/hankki" && node scripts/굽기전점검.mjs 2>&1)
  if [ $? -ne 0 ]; then printf "%s\n\n🍎 ⛔ 아이폰 굽기 막음 — 굽기전점검에서 빠진 것이 나왔다. 고치고 굽는다.\n" "$CHK" >&2; exit 2; fi
fi
OUT=$(cd "$R/hankki" && node scripts/release-calendar.mjs --bake 2>&1)
RC=$?
if [ "$RC" -ne 0 ]; then
  printf '%s\n' "$OUT" >&2
  printf '\n🍎 ⛔ 아이폰 굽기 막음 — 위 목록을 창업자에게 «한 번에» 보여주고 받은 뒤 굽는다. (창업자 2026-10-02 「올리기전에」)\n' >&2
  exit 2
fi
exit 0
