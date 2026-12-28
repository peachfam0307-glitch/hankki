// 🔍 홈 검색 «잣대 한 곳» (2026-12-29)
//   📮 창업자 2026-12-19 「굴을 치면 제목에 굴이 들어간 레시피가 나와야 하는데 굴소스 레시피도 다 나와」 → 제목만 보게 좁혔다
//   ⛔ 그 뒤로 「재료로 찾기」 단추까지 제목만 봐서 닭고기 0편 · 양파 1편(재료엔 100편 넘게)이 됐다
//   ✅ 그래서 «갈라서» 준다 — ① 제목에 있는 편 ② 재료에 «진짜로» 든 편(굴 ≠ 굴소스 · 참치 ≠ 참치액)
//   ⛔ pantryMatch 의 hasIngredient 를 그대로 못 쓴다 — 「굴 소스」·「소고기 다시다」처럼 띄어 쓴 양념이 걸린다
import { matchKo } from './utils.js'
import { 본체재료 } from './pantryMatch.js'

const 붙여 = (s) => String(s || '').replace(/\s+/g, '').toLowerCase()

// 같은 것을 다르게 부르는 말 — 재료를 볼 때만 쓴다
const 같은말 = {
  계란: ['달걀'], 달걀: ['계란'],
  굴: ['생굴'], 파: ['대파', '쪽파', '실파'], 김: ['조미김', '김밥김', '곱창김', '전장김'],
  소고기: ['쇠고기', '차돌박이', '우삼겹', '불고깃감'], 쇠고기: ['소고기', '차돌박이', '우삼겹', '불고깃감'],
  돼지고기: ['삼겹살', '대패삼겹살', '항정살', '돼지'],
  떡: ['가래떡', '떡국떡', '떡볶이떡', '밀떡', '쌀떡', '밀가루떡'], 밥: ['찬밥', '흰밥', '쌀밥', '현미밥', '공깃밥', '햇반'],
  소시지: ['소세지'], 소세지: ['소시지'], 조개: ['바지락', '꼬막', '가리비'],
}
// 끝 글자는 같지만 «다른 재료» — 80여 개를 넣어 보고 잡은 것(scripts/_재기-재료검색-1229.mjs)
const 남남 = { 배추: /양배추/, 버터: /땅콩버터/, 우유: /두유/, 고추: /후추/, 두유: /노두유/ }
// 바로 뒤에 이 말이 오면 그 재료가 아니라 «양념·가공품»이다 (굴 소스 · 소고기 다시다 · 닭한마리 육수)
const 딴물건 = /^(소스|다시다|육수|스톡|액젓|액$|맛|과자|분말|전분|오일|기름|국물|식초|주스|잼)/
// 붙여 쓴 꼬리는 이것만 같은 재료로 친다 (계란노른자 · 카레가루) — 참치«액»·감자«전분»·굴«소스» 는 남이다
const 괜찮은꼬리 = /^(노른자|흰자|후라이|프라이|물|가루|다짐육|살|채|줄기|잎|면|사리|나물|젓|홀|콘|즙|캔)$/

// 재료 한 줄 → 낱말 묶음들. 괄호 속(대신 쓸 것·설명)과 [머리글]은 뺀다
const 줄낱말 = (줄) => String(줄 || '')
  .replace(/\[[^\]]*\]/g, ' ').replace(/\([^)]*\)/g, ' ').replace(/\(.*$/, ' ')
  .split(/[,·/+:]| or | 또는 /)
  .map((s) => s.toLowerCase().trim().split(/\s+/).filter(Boolean))

const 이재료인가 = (낱, 말) => {
  if (말 === '닭' || 말 === '닭고기') return /^(생|순살|토종)?닭/.test(낱) && !/육수|스톡|소스/.test(낱)
  if (낱 === 말) return true
  if (말.length < 2) return false                       // 무·파·김 한 글자는 똑같을 때만(단무지·양파가 안 걸리게)
  if (남남[말]?.test(낱)) return false
  if (낱.endsWith(말)) return true                      // 다진«대파» · 신«김치»
  const 자리 = 낱.lastIndexOf(말)
  return 자리 >= 0 && 괜찮은꼬리.test(낱.slice(자리 + 말.length))   // 우동«면» · 새꼬막«살» · 훈연멸치«가루»
}

export function 재료에있나(r, 검색어) {
  const 말 = 붙여(검색어)
  if (!말 || /^[ㄱ-ㅎ]+$/.test(말)) return false        // 초성은 제목에서만
  const 말들 = [말, ...(같은말[말] || [])]
  const 재료들 = Array.isArray(r?.ingredients) ? r.ingredients : [r?.ingredients].filter(Boolean)   // 옛 백업엔 글 한 덩어리인 것도 있다
  return 본체재료(재료들.map((i) => (i && typeof i === 'object' ? i.name : i)).filter(Boolean)).some((줄) => 줄낱말(줄).some((묶음) =>
    말들.some((m) => 붙여(묶음.join('')) === m
      || 묶음.some((낱, i) => 이재료인가(낱, m) && !딴물건.test(묶음[i + 1] || '')))))
}

const 목록 = (v) => Array.isArray(v) ? v.filter((x) => x != null) : []
const 꼬리표에있나 = (r, 말) => 목록(r?.tags).some((t) => 붙여(t) === 말) || 붙여(r?.category) === 말

// ✍️ 흔한 오타 · 같은 말 두 가지 — 친 말을 «여러 벌»로 만들어 본다(김치찌게 → 김치찌개 · 계란찜 ↔ 달걀찜)
const 오타 = [['찌게', '찌개'], ['떡볶기', '떡볶이'], ['떡뽁이', '떡볶이'], ['떡복이', '떡볶이'], ['육계장', '육개장'], ['돈까스', '돈가스'], ['스프', '수프'], ['쭈꾸미', '주꾸미'], ['쏘세지', '소시지'], ['또르띠아', '또띠아']]
const 여러벌 = (검색어) => {
  const 벌 = new Set([String(검색어).trim()])
  for (const [가, 나] of [...오타, ['계란', '달걀'], ['소세지', '소시지']]) for (const s of [...벌]) { 벌.add(s.replaceAll(가, 나)); 벌.add(s.replaceAll(나, 가)) }
  return [...벌]
}
const 제목에있나 = (r, 벌) => 벌.some((w) => matchKo(r?.title, w) || 꼬리표에있나(r, 붙여(w)))
const 재료로있나 = (r, 벌) => 벌.some((w) => 재료에있나(r, w))

// → { 제목: [...], 재료: [...] } — 겹치면 «제목» 쪽에만 둔다
export function 레시피찾기(recipes = [], 검색어 = '') {
  const 말 = 붙여(검색어)
  if (!말) return { 제목: [], 재료: [], 글자만: [] }
  const 통째 = 여러벌(검색어)
  const 낱말들 = String(검색어).trim().split(/\s+/)
  const 낱말벌 = 낱말들.length > 1 && 낱말들.length <= 5 ? 낱말들.map(여러벌) : null
  const 제목 = [], 재료 = []
  for (const r of recipes) {
    if (!r) continue
    if (제목에있나(r, 통째)) 제목.push(r)
    else if (재료로있나(r, 통째)) 재료.push(r)
    // 🧩 「참치 김치찌개」·「감자 양파」 = 낱말이 «모두» 든 편
    else if (낱말벌?.every((벌) => 제목에있나(r, 벌))) 제목.push(r)
    else if (낱말벌?.every((벌) => 제목에있나(r, 벌) || 재료로있나(r, 벌))) 재료.push(r)
  }
  // 무·파·배·김 — 한 글자는 제목 속 딴말(오징어«무»침 · «파»스타)이 많다 → 그 재료가 «진짜» 든 편이 먼저, 글자만 겹친 편은 맨 아래 칸(글자만)
  if (말.length === 1) { const 진짜 = new Set(제목.filter((r) => 재료에있나(r, 말))); if (진짜.size + 재료.length) return { 제목: 제목.filter((r) => 진짜.has(r)), 재료, 글자만: 제목.filter((r) => !진짜.has(r)) } }
  return { 제목, 재료, 글자만: [] }
}

// 하나도 없을 때 — 친 말의 앞·뒤를 줄여 가며 제목이 닮은 편을 대신 보여 준다. 없으면 빈 목록(지어내지 않는다)
export function 비슷한편(recipes = [], 검색어 = '', 몇 = 6) {
  const 낱말들 = String(검색어).trim().split(/\s+/).filter((w) => w.length >= 2 && w.length <= 20)
  const 말들 = [...(낱말들.length > 1 ? 낱말들 : [])]
  for (const w of 낱말들) for (let n = w.length - 1; n >= Math.max(2, Math.ceil(w.length / 2)); n--) 말들.push(w.slice(0, n), w.slice(-n))
  const 본 = new Set(), 담 = []
  for (const w of 말들) for (const r of recipes) {
    if (!r || 본.has(r) || !붙여(r.title).includes(w.toLowerCase())) continue
    본.add(r); 담.push(r)
    if (담.length >= 몇) return 담
  }
  return 담
}
