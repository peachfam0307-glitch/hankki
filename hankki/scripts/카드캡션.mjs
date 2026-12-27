// 💌 목요일 레시피 카드 영상 캡션 — 영상에 나온 레시피 «전부»의 재료·순서를 앱 데이터 그대로 적는다
//   📮 창업자 2026-12-28 「레시피카드영상에는 나오는 모든 레시피를 캡션에 적어줘야하는데 가능할까?」
//   SNS 편은 원작자 이름을 같이 적는다 · 인스타 한도 2,200자(Meta 문서 ig-user/media caption · 2026-12-28 열람) 넘으면 exit 1
//   쓰기: node scripts/카드캡션.mjs --첫줄 "…" --끝줄 "…" --태그 "#…" <레시피이름> <레시피이름> …
import { join } from 'node:path'
const DATA = process.env.DATA || '/home/user/dep/hankki'
const { allBasicRecipes: L } = await import(join(DATA, 'src/data/basics.js'))
const a = process.argv.slice(2), 값 = {}, 이름들 = []
for (let i = 0; i < a.length; i++) a[i].startsWith('--') ? (값[a[i].slice(2)] = a[++i]) : 이름들.push(a[i])
const 편 = 이름들.map((n) => {
  const r = L.find((x) => x.title === n); if (!r) { console.error(`⛔ 「${n}」 레시피를 못 찾았다(제목 그대로 적기)`); process.exit(1) }
  const 재 = []; for (const x of r.ingredients) { const m = /^\[(.+)\]$/.exec(x.trim()); m ? 재.push({ 갈래: m[1], 줄: [] }) : (재.length ? 재 : (재.push({ 줄: [] }), 재)).at(-1).줄.push(x.trim()) }
  return [`🍽 ${r.title}${r.servings ? ` (${r.servings}인분)` : ''}`, ...(r.sourceName ? [`레시피 : ${r.sourceName} 님`] : []), ...재.filter((g) => g.줄.length).map((g) => (g.갈래 ? `${g.갈래} : ` : '') + g.줄.join(', ')), ...r.steps.map((s, i) => `${i + 1}. ${typeof s === 'string' ? s : s.text}`)].join('\n')
})
const 글 = [값.첫줄?.replace(/\\n/g, '\n'), ...편, 값.끝줄?.replace(/\\n/g, '\n'), 'App Store · Google Play 「한끼 레시피북」 검색 👆', 값.태그].filter(Boolean).join('\n\n')
console.log(글); const n = [...글].length, u = 글.length
console.error(`\n📏 ${n}자 (이모지를 두 칸으로 세면 ${u}) / 2,200`)
if (u > 2200) { console.error('⛔ 넘는다 — 레시피를 바꾸거나 줄 것을 정한다'); process.exit(1) }
