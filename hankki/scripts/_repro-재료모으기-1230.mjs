// 🧪 재료 모으기 시험 — 계산은 `src/gather.js` (창업자 2026-12-30 「오류나 버그거 생길수도 있으니까」)
import { allBasicRecipes as B } from '../src/data/basics.js'
import { 줄풀기, 모으기, 머리글 } from '../src/gather.js'
import { ingredientName } from '../src/utils.js'

// ── 1) 전 레시피
const 이름들 = new Map(); let 잃음 = 0, 줄 = 0
for (const r of B) for (const l of r.ingredients || []) {
  if (머리글(String(l).trim())) continue
  줄++
  const x = 줄풀기(l)
  if (!x.length || x.some((y) => !y.이름)) 잃음++
  x.forEach((y) => { const k = y.칸 + '|' + y.이름; 이름들.set(k, (이름들.get(k) || 0) + 1) })
}
const 칸 = (c) => [...이름들].filter(([k]) => k.startsWith(c + '|')).map(([k, n]) => [k.split('|')[1], n]).sort((a, b) => b[1] - a[1])
console.log('레시피', B.length, '편 · 재료', 줄, '줄 · 말없이 잃은 줄', 잃음)
for (const c of ['살것', '양념', '안삼']) console.log(`${c} ${칸(c).length}가지 ·`, 칸(c).slice(0, 25).map((x) => x.join(' ')).join(' · '))
console.log('살 것에 남은 양념·물 같은 이름:', 칸('살것').filter((x) => /물$|소금|간장|설탕|기름|육수|밥$/.test(x[0])).map((x) => x.join(' ')).join(' · '))

let 씨 = 7; const 난 = (n) => (씨 = (씨 * 48271) % 2147483647) % n
for (const k of [1, 2, 3, 5, 7]) {
  const 수 = []
  for (let i = 0; i < 5000; i++) 수.push(모으기(Array.from({ length: k }, () => B[난(B.length)])).filter((x) => x.칸 === '살것').length)
  수.sort((a, b) => a - b)
  console.log(`아무 ${k}편 — 살 것 가운데 ${수[2500]}개 · 열에 아홉은 ${수[4500]}개 이하 · 최대 ${수.at(-1)}`)
}

for (const t of [['제육볶음', '된장찌개', '어묵볶음'], ['마파두부', '된장찌개', '돼지고기 고추장찌개'], ['매운 소갈비찜', '초간단 순살 갈비찜', '간장 돼지불고기']]) {
  const r = t.map((n) => B.find((b) => b.title === n)).filter(Boolean)
  const 따로 = r.reduce((a, x) => a + 모으기([x]).filter((y) => y.칸 === '살것').length, 0)
  const 같이 = 모으기(r).filter((y) => y.칸 === '살것')
  console.log(`\n${t.join(' + ')} (${r.length}편) 따로 ${따로} → 같이 ${같이.length}`)
  for (const x of 같이) console.log('  ', x.이름, '|', [...x.요리].map(([a, b]) => a + ' ' + b.join('＋')).join(' / '))
}

// ── 2) 함정
let 틀림 = 0
const 확인 = (이름, 참) => { console.log(참 ? '  맞음' : '  ⛔ 틀림', 이름); if (!참) 틀림++ }
console.log('\n함정 시험')
for (const [냉, 재료, 답] of [['두유', '노두유 1큰술', 0], ['두부', '순두부 1팩', 0], ['고추', '청양고추 2개', 0], ['호박', '애호박 1/2개', 0], ['치즈', '크림치즈 50g', 0], ['간장', '국간장 1큰술', 0], ['파', '양파 1개', 0], ['고기', '소고기 200g', 0], ['다진 마늘', '간 마늘 1큰술', 1], ['달걀', '계란 2개', 1], ['파', '대파 1대', 1], ['두부 1모', '두부 1/2모', 1], ['돼지 앞다리살', '돼지고기 앞다리살 400g', 1]]) {
  const x = 모으기([{ title: '가', ingredients: [재료] }], [냉])[0]
  확인(`냉장고 ${냉} · 레시피 ${재료} → ${x.칸}${x.비슷 ? ' (비슷한 게 있다고 알려 줌)' : ''}`, (x.칸 === '있음') === !!답)
}
const 하나 = (...재료) => 모으기([{ title: '가', ingredients: 재료 }])
확인('「+」로 붙은 재료도 둘 다 나온다', 하나('맥된장 2/3큰술 + 백합된장 1큰술').length === 2)
확인('「무, 대파, 양파」가 셋으로 갈린다', 하나('무, 대파, 양파').length === 3)
확인('「또는」은 안 가르고 그대로 보여 준다', 하나('돼지고기 앞다리살 또는 삼겹살 200g')[0].이름 === '돼지고기 앞다리살 또는 삼겹살')
확인('「오징어- 2마리」의 줄표가 이름에 안 남는다', 하나('오징어- 2마리', '맛술- 1스푼', '쪽파: 30g', '깻잎-').map((x) => x.이름).join() === '오징어,맛술,쪽파,깻잎')
확인('레시피 상세에서 담아도 줄표가 안 남는다', ['오징어- 2마리', '깻잎-', '쪽파- 30g', '돼지고기 600g', '양파 1망', '물 300g~500g'].map(ingredientName).join() === '오징어,깻잎,쪽파 30g,돼지고기 600g,양파 1망,물 300g~500g')
확인('「소후」는 소금과 후추로 나온다(양념 칸)', 하나('소후', '소후- 약간', '소금 1꼬집').map((x) => x.이름 + x.칸).join() === '소금양념,후추양념')
확인('「불려놓은 당면」은 당면으로 산다', 하나('불려놓은 당면', '당면 50g').length === 1)
확인('물·밥은 살 것에 안 나온다', 하나('물 500ml', '밥 2공기', '면수 1컵', '김치 국물 1/2컵', '김치국물 한국자').length === 0)
확인('이상한 글자에도 안 죽는다', (() => { try { 모으기([{ title: '가' }, null, { title: '나', ingredients: [null, '', '   ', '1', '[소스]', '()', 'a'.repeat(5000)] }], [null, '']); return true } catch (e) { console.log(e.message); return false } })())
확인('같은 레시피를 두 번 골라도 한 번만 센다', 모으기([B[0], B[0]]).length === 모으기([B[0]]).length)
const 처음 = performance.now(); 모으기(B); console.log(`  레시피 ${B.length}편을 한 번에 모으는 데 ${(performance.now() - 처음).toFixed(0)}ms`)
확인('말없이 잃은 줄 0', 잃음 === 0)
console.log(틀림 ? `⛔ ${틀림}칸 틀림` : '✅ 전부 맞음')
process.exit(틀림 ? 1 : 0)
