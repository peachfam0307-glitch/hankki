// 🎨 그림뽑기 — 레시피 음식 그림을 «한 번에 맞게» 뽑는 준비 도구 (창업자 2026-12-02 「그림뽑기전에 도구만들자」)
//   📮 창업자 = 「그림뽑을때 완성이미지 확인하고 부합하는 그림뽑을 것」 · 「면, 고기, 밥 무늬나 쌓기 유의점」
//   📮 11/29 = 「힉스 프롬프트 도구 만들거야. 낭비없이 크레딧쓰게」 (수요일-할것-2026-12-02.md)
//
// ⭐ 하는 일 (뽑기는 클로드가 힉스필드로 — 이 도구는 «뽑기 전 준비»와 «뽑은 뒤 장부»)
//   ① 레시피를 연다 → 재료·완성 모양(마지막 걸음)
//   ② 완성 이미지 = 유튜브 썸네일을 받아 둔다 → ⛔ 클로드가 «눈으로 보고» --완성봄 "<본 것>" 을 적기 전엔 프롬프트를 안 찍는다
//      · 인스타·썸네일이 완성 모양 아님 → 창업자에게 캡처를 청한다(--완성봄 "캡처: …")
//   ③ 그릇 = 12월 레시피 → 크리스마스 그릇 4개 중 하나(--그릇) · 아니면 흰 그릇 · 같은 그릇 연달아 경고(장부)
//   ④ 참고 그림 = 그릇 + 각도(fe_01) + 밥 참고(밥 요리) / 면 참고 3장(면 요리) — 크리스마스그릇-뽑는법-2026-11-26.md 그대로
//   ⑤ 프롬프트 = 음식프롬프트.mjs(면·고기·밥 무늬·쌓기 규칙 자동) + 그릇 문장 + 완성 모양 문장
//      ⛔ 음식 설명에 쌓기·격자 낱말(stacked·layered·tower·lattice·grid·crisscross·weave…)이 있으면 막는다
//   ⑥ 뽑은 뒤 = --적기 <job_id> 로 장부(docs/그림뽑기-장부.jsonl) · 같은 레시피 2판 넘으면 경고 · 눈 검사 목록을 찍는다
//
// 쓰는 법
//   node hankki/scripts/그림뽑기.mjs --레시피 <이름> --완성봄 "<썸네일에서 본 완성 모양 한 줄>" --음식 "<영어 음식 설명>" [--그릇 진저|오벌|국|호랑|흰]
//   node hankki/scripts/그림뽑기.mjs --레시피 <이름> --적기 <job_id> --그릇 <그릇> [--판정 "창업자 말"]
import { execFileSync } from 'node:child_process'
import { existsSync, mkdirSync, appendFileSync, readFileSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { 음식프롬프트 } from './음식프롬프트.mjs'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const 장부 = join(ROOT, 'docs/그림뽑기-장부.jsonl')
const 받는곳 = process.env.GRIM_DIR || '/tmp/그림뽑기'
const 각도 = '2aecad3f-bd07-416f-9c1c-d2bcd414b334'   // fe_01 흰 그릇(각도·흰 그릇 참고)
// 🎀 [창업자 2026-12-02 「그릇 긴것도 써 담에는 핑크색」] 진저만 쓰지 말고 긴 그릇(오벌 · 분홍)도 돌려 쓴다 — 파스타·볶음은 오벌 먼저 생각
const 그릇들 = {   // 크리스마스그릇-뽑는법-2026-11-26.md 「음식 담기 프롬프트」 4번 · 5번(국·탕=국그릇 · 볶음·전·구이=오벌 · 밥·면·덮밥=진저/호랑)
  진저: { id: 'ec911d63-15b4-4bcf-9b3e-19a6dacd4313', 말: 'cream ceramic bowl with raised 3D gingerbread men, candy canes and berries on the wide rim' },
  오벌: { id: '701b6f07-778d-4fd0-8271-fd185bc6f4c1', 말: 'pink oval ceramic plate with raised 3D decorations on the rim' },
  국: { id: 'd92b36f5-3383-4ba5-8b48-f148bad1e268', 말: 'deep Christmas soup bowl with thin white icing and raised 3D gingerbread and holly on the side' },
  호랑: { id: 'd4191628-692e-4e9a-9652-859137849427', 말: 'ceramic plate with raised 3D holly leaves and red berries on the rim' },
  // 🐑 [창업자 2026-12-03 「1월 한달 그릇」·「양띠 괜찮은데」·「왼쪽 그릇4개에 오른쪽 크림 그릇추가」·금선 접시 뺌] 1월 = 양 그릇 4개(매끈한 양각 · 클레이 ✗)
  양사발: { id: '521ca3ce-68c7-4e92-8f5d-e099faf3aa09', 말: 'pale sky-blue round porcelain bowl with two cute white baby lambs in smooth relief on the outer wall' },
  양오벌: { id: '5ea0b7fd-d9f2-4435-a372-9e3a85f8d5ce', 말: 'pale blush-pink oval porcelain platter with one cute sleeping white baby lamb in smooth relief at one end of the rim' },
  양붓: { id: 'ef232e51-9187-4b2f-ac01-953f4c5d7fc7', 말: 'white porcelain bowl with three cute baby lambs hand-painted in soft blue lines on the inner wall and a thin blue rim line' },
  // 🍓 [창업자 2026-12-30 「2월도 테마그릇으로 하자」·「딸기로 가는거 어때?」·11:18 「진한 색으로 하자」] 2월 = 딸기 그릇 4개 «진한 색» (넷이 한 장에 있는 시안에서 골라 쓴다 · 3월 = 아기 토끼)
  딸기사발: { id: '0e40c51f-0ac3-4c5a-8737-b46afe549397', 말: 'only the pink round bowl at the top left of that image, with its original clear pink glaze, strawberry-seed dimples, green leaves draping from the rim and bright red raised strawberries on the outer wall' },
  딸기긴접시: { id: '0e40c51f-0ac3-4c5a-8737-b46afe549397', 말: 'only the cream oval platter at the top right of that image, with its wavy ruffled edge and two bright red raised strawberries, green leaves and one white strawberry flower at one end' },
  딸기꽃그릇: { id: '0e40c51f-0ac3-4c5a-8737-b46afe549397', 말: 'only the white flower-shaped bowl at the bottom left of that image, with three bright red raised strawberries and green leaves on the rim' },
  딸기접시: { id: '0e40c51f-0ac3-4c5a-8737-b46afe549397', 말: 'only the mint green round plate at the bottom right of that image, same shape but with a warm ivory cream glaze instead of green, embossed basket-weave rim, very thin pale gold edge and three bright red raised strawberries on the rim; the plate has no green, mint, sage or celadon colour except the leaves' },
  // 🔁 12/03 창업자 「양 크기를 좀 작게」→「조금더 귀엽게」→「이게 더 귀엽다」 = aea8b7c6(옛 fdf1a84a)
  양접시: { id: 'aea8b7c6-8512-479c-8a39-5a9bd42c4780', 말: 'cream round porcelain plate with a thin muted gold rim and three tiny chubby round cute white baby lambs with sleepy smiling faces and rosy cheeks in smooth relief on the flat rim' },
}
const 밥참고 = '7c3791d1-b50c-4ddd-92fe-2f18db817c1d'   // 11/26 유부주먹비빔밥 2판(창업자 「2번 밥알이 제일 덜ai같아」) · ⛔ 실사 밥 사진 ✗
// 🍳 [창업자 2026-12-03 「계란볶음밥 참고로 3판 뽑아」] 볶음밥은 흰 밥 참고로 뽑으면 알알이 구슬(솔방울·오징어)이 됐다 → 11/29 확정 계란볶음밥(「나쁘지않아」)을 밥 참고로
const 볶음밥참고 = '919dcd2d-24ca-4bd8-948e-136e8e800fa8'   // 크리스마스그릇-뽑는법-2026-11-26.md:67
const 면참고 = ['15fc9427-7340-43e5-bb80-1a4e99faeaa6', '8a34d582-169e-4dfc-815b-c669c92643e2', 'b5e4a267-3be6-4cef-ad01-ad1790bad351']   // 창업자 실사 파스타 3장
// ⛔ 창업자 「면, 고기, 밥 무늬나 쌓기 유의점」 — 음식 설명에 들어가면 그림이 쌓이고 격자로 나온다
const 금지 = /\b(stack(ed|ing)?|layer(ed|s)? of|layered|tower|tiered|lattice|grid|crisscross|criss-cross|weave|woven|interlac\w*|mesh|neatly arranged|arranged in rows|rows? of|piled|heaped|nest(s|ed)?|fanned|overlapping)\b/i

const 인자 = process.argv.slice(2)
const 값 = (k) => { const i = 인자.indexOf(k); return i >= 0 ? 인자[i + 1] : null }
const 이름 = 값('--레시피')
if (!이름) { console.error('⛔ --레시피 <이름> 이 먼저다 (완성 모양을 연다)'); process.exit(1) }
const { 레시피들 } = await import('./recipe.mjs')
// ➕ 2026-12-14 id(basic-…)로도 고른다 · 이름이 «똑같은» 편이 있으면 그것 하나 — 「오징어볶음」 「충무김밥」처럼 같은 이름이 다른 편 이름 안에 들어 있으면 못 골랐다
const 후보 = (() => { const 다 = 레시피들(); const id = 다.filter((x) => x.id === 이름); if (id.length) return id; const 같음 = 다.filter((x) => x.title === 이름); return 같음.length === 1 ? 같음 : 다.filter((x) => x.title.includes(이름)) })()
if (후보.length !== 1) { console.error(`⛔ «${이름}» 레시피 ${후보.length}개 — 하나로 좁힌다: ${후보.map((x) => x.title).join(' · ')}`); process.exit(1) }
const r = 후보[0]
const 글 = (s) => (typeof s === 'string' ? s : s?.text || s?.name || '')
const 장부줄 = existsSync(장부) ? readFileSync(장부, 'utf8').split('\n').filter(Boolean).map((l) => JSON.parse(l)) : []
const 십이월 = /^\d{4}-12-/.test(r.from || '')   // 🔧 [감사 8] 해마다 12월(2026 고정 ✗)

// ⑥ 뽑은 뒤 장부
const 잡 = 값('--적기')
if (잡) {
  // 🔧 [12/02] 크리스마스 판과 흰 그릇 짝판을 한데 세서 비빔밥이 «3판» 경고가 떴다 → 그릇 갈래(크리스마스/흰)마다 센다
  const 갈래 = (g) => (g === '흰' ? '흰' : '크리스마스')
  const 판 = 장부줄.filter((x) => x.id === r.id && 갈래(x.그릇) === 갈래(값('--그릇') || '?')).length + 1
  appendFileSync(장부, JSON.stringify({ 날: new Date().toISOString(), id: r.id, 제목: r.title, 그릇: 값('--그릇') || '?', job: 잡, 판, 판정: 값('--판정') || null }) + '\n')
  console.log(`📒 적었다 — ${r.title} ${판}판 (job ${잡.slice(0, 8)})`)
  if (판 > 2) console.log(`⚠️ 같은 레시피 ${판}판째 — 프롬프트·참고를 다시 보고, 또 뽑기 전에 창업자에게 먼저 묻는다`)
  console.log(`👀 보여주기 «전» 내 눈 검사:
   □ 완성 모양(썸네일)과 담음새·재료가 같은가
   □ 면·나물·채 = 격자·그물·거미줄·쌓아올림 없음 · 손으로 집어 담은 한 더미
   □ 고기 = 매끈한 표면(주름·울퉁불퉁·벌집·동그란 무늬 없음)
   □ 밥 = 한 덩어리 · 알갱이 구슬·꽃 모양 없음
   □ 다진 채소 = 납작한 제각각 조각(구슬 없음) · 깨 없음 · 글씨 없음
   □ 그릇 = 참고 그릇 그대로 · 각도 = 흰 그릇과 같음 · 바탕 흰색`)
  process.exit(0)
}

// ①
console.log(`🍳 ${r.title} (${r.id}) · ${r.category || ''} · 열림 ${r.from || '-'}`)
console.log(`   재료: ${(r.ingredients || []).map(글).join(', ')}`)
console.log(`   🎯 완성 모양(마지막 걸음): ${(r.steps || []).slice(-2).map(글).join(' ')}`)
const 앞판 = 장부줄.filter((x) => x.id === r.id)
if (앞판.length) console.log(`   📒 이미 ${앞판.length}판 뽑음: ${앞판.map((x) => `${x.판}판 ${x.그릇} ${x.판정 || ''}`).join(' · ')}`)

// ② 완성 이미지
const 영상 = (r.sourceUrl || '').match(/(?:youtu\.be\/|v=|shorts\/)([\w-]{11})/)?.[1]
if (영상) {
  const 폴더 = join(받는곳, 영상)
  mkdirSync(폴더, { recursive: true })
  // 🎬 [창업자 2026-12-30 「레시피가 완성작으로 정확히 구현이 되어야해. 대충 뽑는게 아니라.」] 표지뿐 아니라 영상 앞·중간·끝 장면 셋도 받는다 — 끝 장면(3)에 완성 모습이 자주 있다. 넷 다 눈으로 보고 재료·크기·색을 맞춘다
  for (const f of ['maxresdefault', 'hqdefault', 'maxres1', 'maxres2', 'maxres3']) {
    const p = join(폴더, `완성-${f}.jpg`)
    if (!existsSync(p)) { try { execFileSync('curl', ['-sf', '-o', p, `https://i.ytimg.com/vi/${영상}/${f}.jpg`]) } catch { /* 없는 크기 */ } }
    if (existsSync(p)) console.log(`   🖼 완성 이미지(썸네일): ${p}`)
  }
} else if (/instagram\.com\/(p|reel|reels|tv)\//.test(r.sourceUrl || '')) {
  // 🚫 2026-12-30 인스타에서 저절로 받지 않는다(인스타가 막았고, 더 받지 않기로 했다) — 완성 모양은 창업자 캡처 또는 창업자가 OK 한 모습 표로만
  console.log(`   📸 인스타 편(${r.sourceUrl}) → 창업자 캡처(--완성봄 "캡처: …") 또는 창업자가 OK 한 모습 표(--완성봄 "표: …")`)
} else console.log(`   📸 유튜브가 아니다(${r.sourceUrl || '출처 없음'}) → 완성 모양 캡처를 창업자에게 청한다`)

const 본것 = 값('--완성봄')
if (!본것) { console.error('\n⛔ 위 완성 이미지를 «눈으로 보고» --완성봄 "<본 완성 모양 한 줄>" 을 붙여 다시 부른다 (창업자 「완성이미지 확인하고 부합하는 그림」)'); process.exit(2) }
if (/아님|안 보|못 봄|얼굴|글씨뿐/.test(본것) && !/^캡처/.test(본것)) { console.error('⛔ 썸네일이 완성 모양이 아니면 창업자 캡처를 받는다 → --완성봄 "캡처: <본 것>"'); process.exit(2) }
// 🔧 [감사 7] 유튜브가 아니면 썸네일이 없다 → 창업자 캡처를 본 것만 받는다 · 한 단어짜리 「x」 같은 건 본 게 아니다
// ➕ 2026-12-14 인스타 표지를 받아 «눈으로 본» 편도 통과(창업자 「1번 ㄱㄱ」 = 썸네일·표지의 실제 완성 모양)
const 인스타표지 = false   // 🚫 2026-12-30 저절로 받은 표지는 쓰지 않는다
if (!영상 && !인스타표지 && !/^(캡처|표):/.test(본것)) { console.error('⛔ 유튜브 편이 아니다 → --완성봄 "캡처: <창업자 캡처에서 본 것>" 또는 "표: <창업자가 OK 한 모습 표>"'); process.exit(2) }
if (본것.replace(/^(캡처|표):\s*/, '').trim().split(/\s+/).length < 6) { console.error('⛔ --완성봄 은 «본 완성 모양»을 영어 6낱말 이상으로(담음새·위에 올린 것·색) — 한두 낱말은 본 게 아니다'); process.exit(2) }

// ⑤ 음식 설명 검사
const 음식 = 값('--음식')
if (!음식) { console.error('⛔ --음식 "<영어 음식 설명>" — 완성 모양·재료 그대로'); process.exit(1) }
if (금지.test(음식)) { console.error(`⛔ 음식 설명에 쌓기·격자 낱말 «${음식.match(금지)[0]}» — 면·고기·밥이 쌓이고 격자로 나온다(창업자 「무늬나 쌓기 유의점」). 「loosely scooped」처럼 바꾼다`); process.exit(2) }

// ③ 그릇
let 그릇 = 값('--그릇')
if (!그릇) 그릇 = 십이월 ? null : '흰'
const 짝 = 값('--짝')   // 🤝 12월 레시피의 «흰 그릇 짝판»(앱 아이콘용) = 창업자 OK 받은 크리스마스 판 job 을 음식 참고로 (홍합술찜·두루치기 12/02 방식)
if (십이월 && (!그릇 || 그릇 === '흰') && !짝) { console.error(`⛔ 12월 레시피 = 크리스마스 그릇에 «처음부터» (창업자 11/29 「크레딧 낭비하지말고 바로 뽑지말고 크리스마스 그릇에」) → --그릇 ${Object.keys(그릇들).join('|')}  (국·탕=국 · 볶음·전·구이=오벌 · 밥·면=진저/호랑 · 음식 색에 맞게)`); process.exit(2) }
if (그릇 !== '흰' && !그릇들[그릇]) { console.error(`⛔ 그릇 = ${Object.keys(그릇들).join('|')}|흰`); process.exit(1) }
// 🔧 [감사 8] 뽑는법 5번 「국·탕 = 국그릇」 — 국물 요리는 국그릇, 국물 없는 요리는 국그릇 ✗ (나머지는 창업자 「색감에 맞게 네가 골라서」)
// 술밥 = 찌개를 밥에 얹는 요리지만 그림은 찌개만(12/03 차돌된장술밥 썸네일) → 국물로 본다
const 국물 = /(국|탕|찌개|전골|국밥|나베|스튜|수프|스프|술밥)$/.test(r.title) && !/밥과 .*국$/.test(r.title)   // 🔧 2026-12-30 「볶음밥과 계란국」 = 볶음밥이 주인공, 국은 작은 그릇에 따로 → 국그릇 규칙 밖
// 1월 = 양사발·양붓(깊은 사발)이 국그릇 몫
// 🚫 [창업자 2026-12-30 11:46 「담에는 청자색처럼 만드는 그릇 빼자 (초록 그릇)」] + 「초록은 괜찮은데 청자색이 싫어」 → 이 접시(회색 도는 연한 옥색 유약 = 청자색)로는 새로 안 뽑는다 · 맑은 초록은 된다 (이미 뽑은 셋 = 부리또·삼각김밥·양배추 피자는 그대로) · 11:49 「2번 크림색」 → 딸기접시 = 크림 유약으로 바꿨다(첫 장은 색을 꼭 본다 · 초록으로 나오면 tools/접시색바꾸기.py)
if (그릇 !== '흰' && 국물 && !['국', '양사발', '양붓', '딸기사발', '딸기꽃그릇'].includes(그릇)) { console.error('⛔ 국물 요리 = --그릇 국 (크리스마스그릇-뽑는법 5번)'); process.exit(2) }
if (그릇 === '국' && !국물) { console.error('⛔ 국그릇은 국물 요리만 (크리스마스그릇-뽑는법 5번)'); process.exit(2) }
const 최근 = 장부줄.filter((x) => x.그릇 !== '흰').slice(-3).map((x) => x.그릇)
if (그릇 !== '흰' && 최근.length === 3 && 최근.every((g) => g === 그릇)) console.log(`   ⚠️ 최근 3장이 다 «${그릇}» 그릇 — 창업자 「너무 똑같은 것만 쓰지말고」`)

// ④ 참고 그림 + 프롬프트
const 낮 = (음식 + ' ' + r.title).toLowerCase()
const 밥임 = /\brice\b(?! paper)|bibimbap|gimbap|donburi|fried rice|deopbap|jumeokbap|rice ball|밥$|김밥|덮밥|주먹밥|솥밥|볶음밥/.test(낮) && !/술밥$|약밥$/.test(r.title) && !/키토/.test(r.title)   // 🔧 2026-12-15 키토김밥 = 밥 없음(지단으로 쌈) — 창업자 「응 고치고」
// 🔧 [감사 9] 면 참고 사진 3장 = 창업자 «실사 파스타» → 파스타·우동·라면류에만(소면·잡채·냉면에 파스타 사진 ✗)
const 면임 = /pasta|spaghetti|fettuccine|udon|ramen|파스타|우동|라면/.test(낮) && !/somen|소면|국수|잡채|냉면/.test(낮)
const 참고 = []
let 꼬리 = ''
if (그릇 === '흰') {
  참고.push(각도)
  꼬리 = `The dish is served in a plain white round ceramic bowl exactly like the white bowl in the first reference image (same plain white bowl, thin rim line) — camera angle and framing exactly like that first reference image.`
} else {
  참고.push(그릇들[그릇].id, 각도)
  꼬리 = `The dish is served in exactly the bowl from the first reference image (${그릇들[그릇].말}) — keep the bowl design identical. Camera angle and framing exactly like the white bowl in the second reference image.`
}
// 🔧 [감사 11] 뽑는법 「앱 그림을 참고 ①로 넣으면 밥알 구슬까지 따라온다 → 밥 요리는 «그릇 + 각도» 참고만」 — 12/02 비빔밥 흰 짝판에서 실제로 구슬이 되돌아왔다 → 밥 요리 짝판엔 짝 그림을 넣지 않는다(밥 참고만)
// ➕ 2026-12-15 창업자 「우리 레시피에 나물있잖아 손으로 담은것같은거. 그런거 견본하나주고」(오늘꺼 말고) → 12월 확정 양파 무나물 그림 = 담음새만 따라 하는 견본
const 담음새 = 값('--담음새견본')
if (담음새) { 참고.push(담음새); 꼬리 += ` Place the food exactly the way the food is placed in reference image ${참고.length}: the same casual, natural hand-served arrangement and the same soft real texture; copy only how it is placed, not that food, its colors or that decorated plate.` }
if (짝 && !밥임) { 참고.push(짝); 꼬리 += ` The food itself looks exactly like the food in reference image ${참고.length}; copy only the food, not that decorated plate.` }
if (짝 && 밥임) console.log('   ⚠️ 밥 요리 짝판 = 짝 그림 ✗(밥 구슬이 따라온다) · 그릇·각도·밥 참고만 넣는다')
// ➕ 2026-12-15 창업자 「밥 견본 빼고 한 장 더 뽑아줘」(미나리볶음밥 = 볶음밥 견본이 송이 뭉침을 끌고 오는 듯) → --밥견본없이
if (밥임 && !process.argv.includes('--밥견본없이') && (!/^딸기/.test(그릇) || process.argv.includes('--옛문장'))) { const 볶음 = /fried rice|bokkeumbap|볶음밥/.test(낮); 참고.push(볶음 ? 볶음밥참고 : 밥참고); 꼬리 += ` The rice has the same soft natural real ${볶음 ? 'fried rice' : 'rice'} look as the rice in reference image ${참고.length}; copy only the rice look, not that bowl or other food.` }
if (면임) { const n = 참고.length; 참고.push(...면참고); 꼬리 += ` The noodles look like the real noodles in reference images ${n + 1} to ${n + 3}; copy only the noodle look, not their plates, toppings or watermarks.` }
꼬리 += ` The finished dish matches the recipe's final look: ${본것.replace(/^(캡처|표):\s*/, '')}.`
// 음식프롬프트.mjs --레시피 와 같은 «제목·걸음» 자동 켜기(데침·김밥·나물·소면·면·국)
const 걸음 = (r.steps || []).map(글).join(' ')
const 재료글 = (r.ingredients || []).map(글).join(' ')
const 켬 = {
  // 🔧 [12/02] 「삶은 꼬막살」처럼 «재료를 삶은 것»에도 켜져 전(미나리전)에 「데친 채소 축 늘어짐」 문장이 들어갔다 → 채소·나물을 데치는 걸음만
  데침임: /(나물|채소|시금치|콩나물|숙주|부추|미나리|배추|브로콜리|순)[^.。]*?(데치|데쳐|삶)/.test(걸음) && !/샐러드|전$/.test(r.title),
  김밥임: /김밥/.test(r.title) && !/키토|충무/.test(r.title),   // 🔧 2026-12-15 충무김밥 = 속 없는 작은 김말이 · 키토 = 밥 없음 → 「속 보이는 썬 단면」 문장 ✗
  // 🔧 [감사 9] 「순」「채」 한 글자는 순두부·순대·채끝에도 걸렸다 → 낱말로
  나물임: /나물|(?<!젓)무침|(고구마|두릅|죽|콩나물)순|(?<!칼)국수|냉면|잡채|파스타|채(볶음|무침)?$|생채|겉절이/.test(r.title),
  소면임: /소면|(?<!칼)국수/.test(재료글 + r.title),   // 🔧 2026-12-15 「칼국수」가 소면으로 잡혀 가는 소면 다발이 나왔다(창업자 「칼국수 다시」)
  국임: 국물,
  밥임,
  // 🔧 [감사 9] 다짐육은 영어 낱말(minced)에만 기대지 않고 «재료»로도 켠다
  다짐임: /다짐육|다진\s?(소|돼지|닭)?고기|간\s?고기/.test(재료글) && !/버거|육포|패티|떡갈비|동그랑땡/.test(r.title),   // 🔧 2026-12-15 패티·육포는 다짐육을 «뭉쳐» 만든다 → 「잘게 흩어진 조각」 ✗
  죽임: /죽$/.test(r.title),
}
켬.면임 = !켬.소면임 && /파스타|우동|라면|짬뽕|볶음면|칼국수/.test(r.title)
console.log(`   🧩 켠 규칙: ${Object.entries(켬).filter(([, v]) => v).map(([k]) => k.replace('임', '')).join('·') || '기본(면·고기·밥 무늬·쌓기 금지는 늘)'}`)
let 프롬프트 = 'Drawn from the recipe finished shape. ' + 음식프롬프트(음식, 켬) + ' ' + 꼬리
// 📷 [창업자 2026-12-30 12:33 「진짜 음식같지않고 왜 다 그린것 같지?」 → 시험 1장(소갈비 b129a041) → 12:42 「이걸로 하자.」] 딸기 그릇부터 = «집에서 폰으로 찍은 사진» 짧은 문장
//    옛 틀(405낱말 · 하지 마라 15번)은 번들거리고 플라스틱 같았다 · 바탕 = 그릇에 없는 연한 하늘색(회색은 그릇 밑면과 섞여 못 자른다) · 옛 틀로 뽑으려면 --옛문장
// 🍚 [창업자 2026-12-30 16:49 「덮밥 계란밥 둘다 꽃모양이야」 · 16:58 「밥에 윤기를 좀 넣어봐」 → 16:59 「아주좋아. 밥뽑을떄 윤기를 넣어줘」] 밥 = 윤기 + 토핑 밑에 거의 숨김
//    ⛔ «서로 붙은 밥알»이라고 적으면 꽃처럼 뭉친다 · 밥알을 길쭉하게 적으면 안남미가 된다 · 김밥은 자른 면을 안 보이게(옆면 김만) · 밥 견본 그림은 햄·계란을 끌고 와서 딸기 그릇엔 안 넣는다
if (/^딸기/.test(그릇) && !process.argv.includes('--옛문장')) {
  const 볶음 = /fried rice|볶음밥|오므라이스/.test(낮)
  프롬프트 = [
    'An unedited photo taken by hand with a phone at a home dinner table, soft window light from the left.',
    음식.replace(/\.$/, '') + '.',
    // ✨ [창업자 2026-12-30 17:01 「고기나 토핑에도 윤기를 넣어줘 그래야 진짜 음식같아」] 「mostly matte」(거의 윤기 없이) 를 뺐다 · 옛 틀처럼 온통 번들거리면 플라스틱 같아서 «빛 닿는 데만 · 고르지 않게»
    'The food looks a little messy, the way someone served it at home, freshly cooked and juicy: the meat and toppings have a natural moist sheen from their own juices, oil and sauce, brighter where the window light hits and duller elsewhere, uneven like real food, with real natural texture up close.',
    밥임 ? (볶음 ? 'The fried rice is moist and glossy, coated with a thin shine of oil so the light glides over it, its top mostly covered by the other ingredients, softly out of focus like one smooth shiny mass.' : 'The rice is moist and glossy, freshly cooked, with a thin natural shine so the light glides over it, mostly hidden under the toppings, and the little that shows looks like one soft smooth shiny mass.') : '',
    켬.나물임 || 켬.소면임 || 켬.면임 || /noodle|pasta|spaghetti|udon|ramen|soba|vermicelli|namul|japchae|bean sprout/i.test(음식) ? `The ${켬.나물임 || /namul|sprout|greens/i.test(음식) ? 'noodles or greens' : 'noodles'} were picked up once with chopsticks and dropped in as one loose heap, strands lying mostly the same way.` : '',   // 🥬 [2026-12-30] 나물 없는 면(새우 완탕면)에 «greens» 가 붙어 레시피에 없는 초록 나물이 올라왔다
    켬.다짐임 ? 'The minced meat is in small loose bits.' : '',
    'The front of the dish is in focus and the back is slightly soft.',
    'Plain pale sky blue tabletop, very soft faint shadow, nothing else in the picture, the whole dish visible with space around it.',
    `The dish is served in exactly the bowl from the first reference image (${그릇들[그릇].말}), same design. Same camera angle as the second reference image.`,
    밥임 && 참고.length > 2 ? `The rice looks like the rice in reference image 3; copy only the rice.` : '',
    'No text, no sesame seeds.',
  ].filter(Boolean).join(' ')
}
// 🧪 2026-12-15 창업자 「응 33번 시험해봐」 — 나물 금지 문장(격자·그물·엇갈림 낱말)이 오히려 지그재그를 부르는지 시험 → --긍정나물 = 금지 낱말 빼고 «해야 할 모양»만
if (process.argv.includes('--긍정나물')) {
  // ✍️ 창업자 21:21 「그냥 손으로 집어서 그릇에 담은 것 처럼 … 오목하게 안담아도 돼 작위적으로 담음새 연출하지말고」
  const 긍정 = 'The food was simply grabbed by hand and dropped into the dish without any plating: it lies flat and loose where it fell, not shaped into a mound or dome, no arranged styling, just like an everyday home side dish served in a hurry.'
  프롬프트 = 프롬프트
    .replace(/The noodles or namul look picked up once[^.]*\.( Julienned vegetables[^.]*\.)?/, 긍정)
    .replace('Noodles, strands and greens are simply scooped in loose natural clumps, no stacking, no lattice or crisscross, no repeating texture. ', '')
    .replace(/Anything long and thin \(namul[^)]*\) lies in soft bunches[^.]*\. /, '')
  if (!프롬프트.includes(긍정)) 프롬프트 = 프롬프트.replace('Show only this one dish', 긍정 + ' Show only this one dish')
}

// 🧪 2026-12-30 창업자 12:33 「진짜 음식같지않고 왜 다 그린것 같지?」 → 12:39 「시험 한 장 뽑아」
//    --시험문장 <문서.md> --승인 "<창업자 말>" = 창업자에게 먼저 보여 준 «시험문장» 문서 속 문장을 그대로 내준다(1장 시험 전용)
//    ⛔ 창업자 승인 말이 없거나 문서에 그 레시피 이름이 없으면 안 내준다 · 좋다고 하면 그때 확정 틀(음식프롬프트.mjs)을 고친다
const 시험 = 값('--시험문장')
if (시험) {
  const 승인 = 값('--승인')
  if (!승인 || 승인.length < 4) { console.error('⛔ 시험 문장은 창업자 승인 말이 있어야 내준다 → --승인 "<창업자가 한 말 그대로>"'); process.exit(2) }
  const 문서 = readFileSync(시험, 'utf8')
  if (!/시험문장/.test(시험) || !문서.includes(r.title)) { console.error(`⛔ «시험문장» 문서가 아니거나 문서에 «${r.title}» 이 없다`); process.exit(2) }
  const 칸 = [...문서.matchAll(/```\n([\s\S]*?)\n```/g)].map((m) => m[1].trim())
  if (칸.length !== 1) { console.error(`⛔ 문장 칸이 ${칸.length}개 — 시험은 한 번에 하나만`); process.exit(2) }
  프롬프트 = 칸[0]
  console.log(`🧪 시험 문장 — 창업자 「${승인}」 · ${시험.split('/').pop()}`)
}

// 🎫 발급표 — 관문(food-prompt-guard.py)은 이 표에 «있는» 프롬프트만 통과시킨다(손으로 쓴 프롬프트·표식만 베낀 것 ✗ · 창업자 12/02 「내 지시가 없어도 완벽하게 돌아가야해」)
// 🔧 [감사 5·6] 공백·유니코드 차이로 정상본이 막히지 않게 «정규화 뒤» 해시 · 참고 그림(medias)까지 묶어 바꿔치기 ✗ · 시각을 적어 관문이 24시간 지난 건 버린다
const { createHash } = await import('node:crypto')
const 꼴 = (s) => s.normalize('NFC').replace(/\s+/g, ' ').trim()
appendFileSync('/tmp/그림뽑기-발급.txt', JSON.stringify({ 때: Date.now(), id: r.id, 해시: createHash('sha1').update(꼴(프롬프트)).digest('hex'), 참고: [...참고].sort() }) + '\n')
console.log(`\n🍽 그릇 = ${그릇} · 참고 ${참고.length}장 · 밥 참고 ${밥임 ? 'O' : '-'} · 면 참고 ${면임 ? 'O' : '-'}`)
console.log('📋 힉스필드 generate_image params (그대로 넣는다 · 1장씩):')
console.log(JSON.stringify({ model: 'gpt_image_2_6', aspect_ratio: '1:1', count: 1, use_unlim: false, medias: 참고.map((v) => ({ value: v, role: 'image_references' })), prompt: 프롬프트 }, null, 1))
if (밥임 || /gimbap|seaweed roll|김밥/.test(낮)) console.log('\n🔍 밥이 있다 → 받은 뒤 창업자에게 보여주기 «전»에 밥알을 2배로 확대해 꽃모양 뭉침을 본다(2026-12-30 볶음밥·제육 김밥을 놓침)')
console.log(`\n👉 뽑은 뒤: node hankki/scripts/그림뽑기.mjs --레시피 "${이름}" --적기 <job_id> --그릇 ${그릇}`)
