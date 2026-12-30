#!/usr/bin/env node
// 🍎🔎 아이폰 굽기 «전» 누락 점검 — 오늘 한 일이 앱에 «다 연결됐나» (창업자 2026-12-02 「굽기전에 한 일들 빼먹고 반영안한거 있는지 도구로 잡고」)
// 뿌리 = 2026-12-02 두루치기 크리스마스 그림을 «같은 이름»으로 덮어써 폰 캐시가 옛 그림을 계속 냈다(105판까지 그대로 나감).
// 쓰는 법: node hankki/scripts/굽기전점검.mjs     (⛔ 나오면 exit 1 · ⚠️ 는 알림만)
import { readFileSync, existsSync } from 'node:fs'
import { execSync } from 'node:child_process'
const 뿌리 = new URL('..', import.meta.url).pathname
const 읽 = (p) => readFileSync(뿌리 + p, 'utf8')
const 막음 = [], 알림 = []
const 오늘 = (await import('../src/today.js')).todayKST()

const B = 읽('src/data/basics.js'), E = 읽('src/data/eventBowls.js'), W = 읽('src/data/weekly.js')
const FI = 읽('src/components/FoodIcon.jsx'), ST = 읽('src/components/Stickers.jsx')
// 레시피 = 「id: '…'」 덩어리
const 편들 = []
for (const m of B.matchAll(/\n *\{\n([\s\S]*?)\n  \},?/g)) {
  const b = m[1]; const g = (k) => (b.match(new RegExp(`\\b${k}:\\s*'([^']*)'`)) || [])[1]
  if (g('id')) 편들.push({ id: g('id'), title: g('title'), from: g('from') || '', icon: g('icon') })
}
const 있는id = new Set(편들.map((r) => r.id))
// 🐑 2026-12-03 1월 양 그릇(newyear) 추가 — 그림 폴더가 이벤트마다 따로다
const 이벤트폴더 = ['strawberry', 'newyear', 'xmas']   // 새 이벤트 먼저(그릇을 옮긴 편은 새 폴더 그림이 맞다 · 12/03 동태찌개)
const 이벤트그림 = (id) => 이벤트폴더.map((k) => `public/ev/${k}/${id}.webp`).find((p) => existsSync(뿌리 + p))
const 그릇표 = Object.fromEntries([...E.matchAll(/'(basic-[^']+)':\s*(\d+)/g)].map((m) => [m[1], +m[2]]))

// ① 같은 이름으로 덮어쓴 이벤트 그릇 그림 → 판 번호가 1 이하면 폰 캐시가 옛 그림을 낸다
const 덮음 = execSync(`git -C "${뿌리}" log --diff-filter=M --name-only --format= -- public/ev`, { encoding: 'utf8' }).split('\n').filter(Boolean)
for (const f of new Set(덮음)) {
  const id = f.split('/').pop().replace(/\.webp$/, '')
  const 쓴횟수 = 덮음.filter((x) => x === f).length
  if ((그릇표[id] || 0) <= 쓴횟수) 막음.push(`그림 덮어씀 «${id}» — ${쓴횟수}번 바꿨는데 eventBowls 판 번호 ${그릇표[id] || '없음'} → ${쓴횟수 + 1} 이상으로 올린다(폰 캐시)`)
}
// ② 그릇표의 레시피 = 레시피가 있고 그림 파일이 있나
for (const id of Object.keys(그릇표)) {
  if (!있는id.has(id)) 막음.push(`크리스마스 그릇표에 «${id}» 가 있는데 레시피가 없다(뺀 편이면 표에서도 뺀다)`)
  if (!이벤트그림(id)) 막음.push(`이벤트 그릇 그림 파일 없음: public/ev/(${이벤트폴더.join('|')})/${id}.webp`)
}
// ③ 앞으로 열릴 편 = 아이콘 파일·비율·이름 · 12월 편은 크리스마스 그릇
for (const r of 편들.filter((r) => r.from >= 오늘)) {
  // 아이콘이 안 박힌 편 = 이름으로 저절로 찾는다(Thumb.jsx `recipe.icon || guessFoodIcon`) → 막지 않는다
  if (!r.icon) { 알림.push(`아이콘 안 박힘(이름 자동매칭): ${r.title} (${r.from})`); continue }
  if (/^n\d+$/.test(r.icon)) {
    if (!existsSync(`${뿌리}src/assets/stickers/photo/${r.icon}.png`)) 막음.push(`아이콘 파일 없음: ${r.icon} (${r.title})`)
    if (!new RegExp(`\\b${r.icon}:\\s*[\\d.]+`).test(ST)) 막음.push(`아이콘 비율 없음(Stickers.jsx): ${r.icon} (${r.title})`)
    if (!new RegExp(`\\b${r.icon}:\\s*'`).test(FI)) 알림.push(`아이콘 이름 없음(FoodIcon.jsx): ${r.icon} (${r.title})`)
    if (!new RegExp(`'${r.icon}'`).test(FI)) 알림.push(`아이콘이 고르기 묶음에 없음(FoodIcon.jsx): ${r.icon} (${r.title})`)
  }
  if (r.from.startsWith('2026-12') && !그릇표[r.id]) 알림.push(`12월 편인데 크리스마스 그릇 없음: ${r.title} (${r.from})`)
}
// ④ 이번 주 재료 칸 = 다 있는 레시피인가
for (const m of W.matchAll(/ids:\s*\[([^\]]*)\]/g)) for (const id of [...m[1].matchAll(/'([^']+)'/g)].map((x) => x[1])) if (!있는id.has(id)) 막음.push(`주간 칸에 없는 레시피: ${id}`)
// ④-2 [창업자 2026-12-02 「한번에 좀 하지」] 앞으로 올 월요일에 «새로 열리는» 편이 그 주 홈 「이번 주 재료」 칸에 안 들어가 있으면 알린다
//   뿌리 = 12/14 칸은 황태(이미 열린 편)인데 그날 새로 여는 굴 4편이 칸 밖 · 12/7 칸 2편인데 그날 파스타 3편 — 굽고 나서 알았다
{
  const 칸 = [...W.matchAll(/from: '(\d{4}-\d\d-\d\d)', title: '([^']*)'[\s\S]*?ids: \[([^\]]*)\]/g)].map((m) => ({ from: m[1], title: m[2], ids: [...m[3].matchAll(/'([^']+)'/g)].map((x) => x[1]) }))
  for (const k of 칸.filter((k) => k.from >= 오늘)) {
    const 밖 = 편들.filter((r) => r.from === k.from && !k.ids.includes(r.id) && !new RegExp(`id: '${r.id}'[\\s\\S]{0,400}?theme:`).test(B))
    // 🔧 [2026-12-03 창업자 「꼬막이 제목인데 무생채 무나물이 들어가는거야?」·「ㅇㅋ 고쳐」] 칸 밖 편은 홈 「한끼 레시피」 칸(weekly.js hankkiPickNow · 4자리)이
    //    먼저 세운다(12/02 창업자 「2」) → 4편까지는 홈에 보이니 알리지 않는다. 넘친 것만 «홈에서 안 보임»으로 알린다.
    const 한끼칸 = 4
    if (밖.length > 한끼칸) 알림.push(`${k.from} 그날 새로 여는 편 중 「이번 주 재료 · ${k.title}」 칸과 「한끼 레시피」 칸(${한끼칸}자리) 둘 다에 못 들어가 홈에서 안 보이는 편: ${밖.slice(한끼칸).map((r) => r.title).join(', ')} — 창업자에게`)
  }
}
// ⑤ 그림뽑기 장부 = 뽑아 확정한 편이 레시피 아이콘으로 들어갔나(장부에 있는데 레시피 아이콘이 없으면)
//   ＋ [2026-12-02 창업자 「돼지고기그림 다 만들어놓고 반영안했자나 그런거 잡으라고」] «뽑은 마지막 판»보다 앱 그림 파일이 «옛날»이면 = 만들어 놓고 안 넣은 것
const 파일때 = (p) => { try { const t = execSync(`git -C "${뿌리}" log -1 --format=%cI -- "${p}"`, { encoding: 'utf8' }).trim(); const 안커밋 = execSync(`git -C "${뿌리}" status --short -- "${p}"`, { encoding: 'utf8' }).trim(); return 안커밋 ? Date.now() : (t ? Date.parse(t) : 0) } catch { return 0 } }
const 마지막판 = {}
if (existsSync(뿌리 + 'docs/그림뽑기-장부.jsonl')) for (const l of 읽('docs/그림뽑기-장부.jsonl').split('\n').filter(Boolean)) {
  try { const x = JSON.parse(l); if (x.판정 === '보류') continue; /* 창업자가 미룬 판(12/03 1월 편) */ const r =편들.find((p) => p.id === x.id); if (!r) 알림.push(`그림 장부에 있는데 레시피가 없다: ${x.제목}(뺀 편이면 무시)`); else if (!r.icon) 막음.push(`그림 뽑았는데 아이콘 연결 안 됨: ${x.제목}`); else { const 갈래 = x.그릇 === '흰' ? '흰' : '크'; const k = x.id + '|' + 갈래; if (!마지막판[k] || 마지막판[k].날 < x.날) 마지막판[k] = { ...x, 갈래, icon: r.icon } } } catch {}
}
for (const x of Object.values(마지막판)) {
  const p = x.갈래 === '흰' ? `src/assets/stickers/photo/${x.icon}.png` : (이벤트그림(x.id) || `public/ev/xmas/${x.id}.webp`)
  if (!existsSync(뿌리 + p)) { 막음.push(`뽑은 그림이 앱에 없다: ${x.제목}(${x.그릇} ${x.판}판) → ${p}`); continue }
  if (파일때(p) < Date.parse(x.날)) 막음.push(`뽑은 그림을 앱에 안 넣었다: ${x.제목} — ${x.그릇} ${x.판}판(${x.날.slice(0, 16)})보다 ${p} 가 옛날 것`)
}
// ⑥ 원본 대조 관문
try { execSync(`node "${뿌리}scripts/check-원본대조.mjs"`, { stdio: 'pipe' }) } catch (e) { 막음.push('원본 대조 관문 실패:\n' + String(e.stdout || '').trim().split('\n').slice(-6).join('\n')) }
// ⑦ 안 올린 커밋 · 안 커밋한 변경
const 안커밋 = execSync(`git -C "${뿌리}" status --short`, { encoding: 'utf8' }).trim()
if (안커밋) 알림.push('안 커밋한 변경 있음:\n' + 안커밋.split('\n').slice(0, 8).join('\n'))

console.log(`🍎🔎 굽기 전 누락 점검 — 앞으로 열릴 편 ${편들.filter((r) => r.from >= 오늘).length} · 크리스마스 그릇 ${Object.keys(그릇표).length}`)
for (const x of 막음) console.log('  ⛔ ' + x)
for (const x of [...new Set(알림)]) console.log('  ⚠️ ' + x)
if (!막음.length) console.log('  ✅ 막을 것 없음')
process.exit(막음.length ? 1 : 0)
