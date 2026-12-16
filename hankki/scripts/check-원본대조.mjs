// 🔍 SNS 편 «원본 대조» 관문 — 창업자 검수 대신 «기계 대조»로 낸다
//   📮 창업자 2026-11-21 = "네가 검수한 건 다시 원본이랑 비교해서, 맞으면 그대로 내. 내 레시피가 아니라 내가 검수하는 게 의미가 없어"
//                        + "레시피는 네가 진짜 꼼꼼하게 검수해야 해. 도구를 만들어서 제대로 검사해"
//   ⭐ 대상 = basics.js 에서 `review: '원본대조'` 인 편만 (창업자 검수 편은 대상 밖)
//   ⭐ 원문 = docs/원본설명/<영상id>.txt (받은 날 스냅샷 — 영상이 고쳐지거나 지워져도 근거가 남는다)
//   ✅ 보는 것 넷
//      ① 원문 스냅샷이 있나 · sourceUrl 이 그 영상인가
//      ② 재료 줄마다 — 재료 이름이 원문에 있나 · 숫자(양)가 원문에 있나
//      ③ 만드는 법 줄마다 — 숫자(시간·양·온도)가 원문에 있나
//      ④ 거꾸로 — 원문 «재료 칸»의 재료가 레시피에서 빠지지 않았나
//   ⛔ 표기만 다른 것(고추가루↔고춧가루 · 2-3↔2~3 · 스푼↔큰술)은 `같은말` 로 맞춘다 — 새 표기는 여기에 «이유와 함께» 더한다
//   ⛔ 하나라도 틀리면 exit 1 (배포가 막힌다) — 틀린 채 나가는 것보다 막히는 게 낫다(절대원칙 34)
//   🧪 규칙 12 = 일부러 수량·재료·순서 숫자를 틀리게 바꿔 exit 1 확인(아래 --시험)
import { readFileSync, existsSync } from 'node:fs'
import { join } from 'node:path'
import { todayKST } from '../src/today.js'

const ROOT = join(new URL('..', import.meta.url).pathname)
const src = readFileSync(process.env.대조_SRC || join(ROOT, 'src/data/basics.js'), 'utf8')
// 🧪 --시험 = 이 도구가 «아직도» 틀린 걸 잡는지 스스로 확인한다(규칙 12 · 도구가 낡아 초록불만 찍는 걸 막는다)
//   원본대조 편 «모두»에 하나씩: 양 바꾸기 · 재료 빼기 · 없는 재료 넣기 · 시간 바꾸기 · 걸음 순서 뒤집기 · 걸음 빼기
//   ⭐ 바꾼 판마다 exit 1 이 나와야 통과. 하나라도 못 잡으면 이 도구가 exit 1 (= 도구가 고장)
import { writeFileSync as 써, mkdtempSync } from 'node:fs'
import { execFileSync as 돌려 } from 'node:child_process'
import { tmpdir } from 'node:os'
if (process.argv.includes('--시험')) {
  const 원본 = readFileSync(join(ROOT, 'src/data/basics.js'), 'utf8')
  const 덩이들 = [...원본.matchAll(/\{\s*(?:\/\/[^\n]*\n\s*)*\.\.\.base,([\s\S]*?)\n  \},/g)].filter((m) => /review:\s*'원본대조'/.test(m[1]))
  const 칸뽑 = (b, k) => { const r = b.match(new RegExp(`(${k}:\\s*\\[)([\\s\\S]*?)(\\n    \\])`)); return r }
  const 바꿈들 = {
    '양 바꾸기': (b) => { const r = 칸뽑(b, 'ingredients'); const 줄 = r[2].split('\n'); const i = 줄.findIndex((l) => /'[^\[][^']*\d/.test(l)); if (i < 0) return null; 줄[i] = 줄[i].replace(/\d+/, (n) => String(Number(n) + 7)); return b.replace(r[0], r[1] + 줄.join('\n') + r[3]) },
    '재료 빼기': (b) => { const r = 칸뽑(b, 'ingredients'); const 줄 = r[2].split('\n'); const i = 줄.findIndex((l) => /'[^\[][^']*\d/.test(l)); if (i < 0) return null; 줄.splice(i, 1); return b.replace(r[0], r[1] + 줄.join('\n') + r[3]) },
    '없는 재료': (b) => { const r = 칸뽑(b, 'ingredients'); return b.replace(r[0], r[1] + r[2] + "\n      '샤프란 3g'," + r[3]) },
    '시간 바꾸기': (b) => { const r = 칸뽑(b, 'steps'); if (!/\d+분/.test(r[2])) return null; return b.replace(r[0], r[1] + r[2].replace(/(\d+)분/, (_, n) => `${Number(n) + 3}분`) + r[3]) },
    '걸음 순서 뒤집기': (b) => { const r = 칸뽑(b, 'steps'); const 줄 = r[2].split('\n').filter((l) => l.trim()); if (줄.length < 3) return null; return b.replace(r[0], r[1] + '\n' + [...줄].reverse().join('\n') + r[3]) },
    '걸음 빼기': (b) => { const r = 칸뽑(b, 'steps'); const 줄 = r[2].split('\n').filter((l) => l.trim()); if (줄.length < 3) return null; 줄.splice(1, 1); return b.replace(r[0], r[1] + '\n' + 줄.join('\n') + r[3]) },
  }
  const 곳 = mkdtempSync(join(tmpdir(), '원본대조시험-'))
  let 놓침 = 0, 잰 = 0
  for (const m of 덩이들) {
    const 이름 = (m[1].match(/title:\s*'([^']*)'/) || [])[1]
    for (const [무엇, f] of Object.entries(바꿈들)) {
      const 새덩이 = f(m[1]); if (!새덩이 || 새덩이 === m[1]) continue
      const p = join(곳, 'basics.js'); 써(p, 원본.replace(m[1], 새덩이))
      잰++
      try { 돌려('node', [new URL(import.meta.url).pathname], { env: { ...process.env, 대조_SRC: p }, stdio: 'pipe' }); 놓침++; console.log(`   🕳 못 잡았다 — ${이름} · ${무엇}`) } catch { /* exit 1 = 잡았다 */ }
    }
  }
  console.log(`🧪 원본대조 시험 — 일부러 틀린 판 ${잰}개 · 잡음 ${잰 - 놓침} · 놓침 ${놓침}`)
  process.exit(놓침 ? 1 : 0)
}

// 표기만 다른 말 — 양쪽을 같은 꼴로 바꾼 뒤 비교한다
const 퍼감금지 = /무단\s*(도용|복제|배포|사용|전재|이용)|재배포|2차\s*(편집|가공|수정|배포|창작)|상업적\s*(이용|사용)[^\n]{0,30}금지|퍼가기\s*금지|(도용|복제|전재)[^\n]{0,10}금지|All rights reserved/i
const 같은말 = [
  [/고추가루/g, '고춧가루'],   // 맞춤법(창업자 2026-11-21 대조 때 확인)
  [/오뎅/g, '어묵'], [/후춧가루/g, '후추'], // 같은 재료 다른 이름(어묵 당면볶음 · 양배추 돼지고기 볶음)
  [/(\d)\s*-\s*(\d)/g, '$1~$2'], // 2-3분 ↔ 2~3분
  [/스푼|숟갈|숟가락|T(?![a-z])/g, '큰술'],
  [/작은스푼|t(?![a-z])/g, '작은술'],
  [/쳉궈|헹궈/g, '헹궈'],
  [/½/g, '1/2'], [/¼/g, '1/4'], // 백종원 원문 「물 ½컵」
  [/(\d)\s*cc/g, '$1ml'], [/(\d)\s*리터/g, '$1L'], // 1리터 = 1L [/mL/g, 'ml'], // 300cc = 300ml
  [/작은술\s*1\s*큰술/g, '1작은술'], // 10분 홍합 미역국 원문 「국간장 작은술 1큰술(5ml)」 = 1작은술(5ml) — 원문이 그렇게 썼다
  [/한\s?(톨|줌|바퀴|꼬집|개|장|마리|대|모|쪽)/g, '1$1'],   // 생강 한톨 = 1톨
  [/진간자/g, '진간장'], [/취향것/g, '취향껏'],   // 원문 오타(2026-12-14 뚜비두밥 순두부찌개 「진간자 1스푼」 · 첫째아들 황태국 「두부 취향것」) — 같은 줄 만드는 법엔 바른 글자로 쓰였다
]
const 꼴 = (s) => {
  let x = String(s)
  for (const [a, b] of 같은말) x = x.replace(a, b)
  return x.replace(/[\s·,()（）\[\]{}【】~]/g, '')
}
// ⛔ 숫자는 띄어쓰기를 살린 채 뽑는다 — 꼴()은 빈칸을 지워서 「1.5리터 2…」가 「1.5리터2」로 붙어 «12»가 생긴다(규칙 12 시험에서 실제로 놓쳤다)
const 숫자들 = (s) => { let x = String(s); for (const [a, b] of 같은말) x = x.replace(a, b); return x.match(/\d+(?:[./]\d+)*/g) || [] }

// 편 뽑기 — check-review.mjs 와 같은 잣대(`{ ...base, … }` 한 덩어리)
const 편들 = []
// 🚪 앞으로 들어오는 유튜브 편은 «빠짐없이» 이 대조를 거친다 — 아직 안 열린 유튜브 편이 review:'원본대조' 가 아니면 막는다
//   📮 창업자 2026-11-21 「네가 유튜브 검색해서 올릴 모든 레시피들 전수검사해서 원본이랑 대조」
//   예외 = 그 전에 창업자가 직접 검수한 편만(이유와 함께 · 새로 늘리지 않는다)
const 대조예외 = {
  '초간단 육개장': '창업자 검수 2026-11-10 (원본대조 정책 전)',
}
// ✍️ 창업자가 분량을 «직접» 정해 준 편 — 원문 설명란이 말로만 적혀(「한 덩이 · 약간」) 글자 대조가 안 된다 → 이 편은 대조를 건너뛴다(이유와 함께 · 창업자 말 없이 늘리지 않는다)
const 창업자분량 = {
  '파개장': '창업자 2026-11-29 10:15 「파개장에 치마양지를 그냥 양지로 바꾸자」(나머지는 원문 그대로 · 11/29 대조 0건 확인 뒤 고침)',
  '홍합술찜': '창업자 2026-12-02 15:18 「1번 파스타 빼고 술찜만」(원문 = 홍합술찜파스타 · 4번 걸음 「파스타면 7분」과 재료 파스타면만 뺌 · 나머지는 원문 그대로)',
  '양배추 치즈 시오콘부': '창업자 2026-11-29 10:13 「양배추 1/4조각, 하바티치즈 1장, 시오콘부 약간으로 하면 돼」(원문 = 양배추 한 덩이 · 영상과 같다)',
}
const 오늘 = todayKST()   // ⏰ 규칙 27 — 날짜는 today.js 한 곳에서
const 빠진편 = []
for (const m of src.matchAll(/\{\s*(?:\/\/[^\n]*\n\s*)*\.\.\.base,([\s\S]*?)\n  \},/g)) {
  const b = m[1]
  if (/sourceUrl:\s*'[^']*youtu/.test(b)) {
    const f = (b.match(/from:\s*'([^']*)'/) || [])[1] || ''
    const t = (b.match(/title:\s*'([^']*)'/) || [])[1]
    if (f > 오늘 && !/review:\s*'원본대조'/.test(b) && !대조예외[t]) 빠진편.push(`${t} (${f})`)
  }
  // 🔎 --전부 = 유튜브 원본이 있는 SNS 편 «모두» (창업자 2026-11-21 「다른 레시피들도 다시 검수해서 틀린 거 있나 찾아봐」) — 관문(배포 막기)은 여전히 '원본대조' 편만
  if (!process.argv.includes('--전부') && !/review:\s*'원본대조'/.test(b)) continue
  if (process.argv.includes('--전부') && !/sourceUrl:\s*'[^']*youtu/.test(b)) continue
  const 글 = (k) => { const r = b.match(new RegExp(`${k}:\\s*'([^']*)'`)); return r ? r[1] : '' }
  // 🔧 [2026-12-03] 한 줄 배열(`ingredients: ['a', 'b'],`)도 읽는다 — 전엔 「\n    ]」만 닫는 자리로 봐서 한 줄 재료 뒤의 steps 까지 «재료»로 삼켰다(15편 넣을 때 헛경보 4건)
  const 목록 = (k) => {
    const i = b.search(new RegExp(`(?<![\\w가-힣])${k}:\\s*\\[`)); if (i < 0) return []   // ⛔ \b 는 한글 앞에서 안 맞는다(창업자양)
    const 시작 = b.indexOf('[', i) + 1; let 따옴 = false, 깊 = 1, 끝 = -1
    for (let j = 시작; j < b.length; j++) { const c = b[j]; if (따옴) { if (c === '\\') j++; else if (c === "'") 따옴 = false } else if (c === "'") 따옴 = true; else if (c === '[') 깊++; else if (c === ']' && --깊 === 0) { 끝 = j; break } }
    return [...b.slice(시작, 끝 < 0 ? undefined : 끝).matchAll(/'((?:[^'\\]|\\.)*)'/g)].map((x) => x[1])
  }
  편들.push({ title: 글('title'), url: 글('sourceUrl'), 재료: 목록('ingredients'), 순서: 목록('steps'), 창업자양: 목록('창업자양') })   // 🔧 [2026-12-02] 창업자가 «직접» 바꾼 양(매생이죽 다진마늘 1→1/2 「1스푼은 너무 많은것 같아」) — 그 재료 줄만 양 비교를 건너뛴다(레시피에 이유와 함께 적는다)
}

let 문제 = 0
const 말 = (t, s) => { 문제++; console.log(`   ⛔ ${t} — ${s}`) }
for (const x of 빠진편) 말(x, "유튜브 편인데 review:'원본대조' 가 아니다 — 원문 스냅샷(docs/원본설명) 받고 대조를 거쳐야 연다")
for (const r of 편들) {
  if (창업자분량[r.title]) continue
  // 🔧 [12/02] 인스타 릴스도 캡션 스냅샷으로 대조(한국식 마파두부 · 창업자 「영상이랑 캡션보고 대조해서 맞추면 돼」)
  const id = (r.url.match(/(?:youtu\.be\/|v=|shorts\/)([\w-]{11})/) || r.url.match(/instagram\.com\/(?:reel|p)\/([\w-]+)/) || [])[1]
  const p = id && join(ROOT, 'docs/원본설명', `${id}.txt`)
  if (!p || !existsSync(p)) { 말(r.title, `원문 스냅샷 없음 (docs/원본설명/${id || '?'}.txt)`); continue }
  let 원문 = readFileSync(p, 'utf8')
  // 🔧 [2026-12-02] 한 설명란에 요리가 «여럿»(「■매생이무침」「■매생이 국」 · 윤이련) → 이 편 제목과 맞는 ■ 칸만 + 창업자 제공 순서(「# ──」 아래)만 본다(국 칸 「된장」을 무침 재료로 잡았다)
  { const 칸들 = 원문.split(/\n(?=■)/); const 꼴제 = (s) => s.replace(/\s/g, ''); const 맞칸 = 칸들.find((c) => c.startsWith('■') && 꼴제(c.split('\n')[0]).includes(꼴제(r.title)))
    if (칸들.length > 2 && 맞칸) { const 덧 = 원문.indexOf('\n# ──'); 원문 = 칸들[0] + '\n' + 맞칸.split('\n# ──')[0].split(/\n(?=■)/)[0] + (덧 >= 0 ? 원문.slice(덧) : '') } }
  // 🚫 퍼감 금지 = 원문이 «가져가지 마라»면 우리 앱에 못 싣는다 (창업자 2026-11-22 쿡경희 · 같은 잣대 = scripts/yt.mjs 퍼감금지)
  const 금지말 = (원문.match(퍼감금지) || [])[0]
  if (금지말) 말(r.title, `🚫 원문이 퍼가기를 금지한다: 「${금지말}」 — 이 영상 레시피는 못 싣는다`)
  // 📭 설명란에 «분량 줄»이 둘도 없으면 = 레시피가 영상 안에만 있다 → 글자 대조가 안 된다(헛경보 수십 건 대신 한 줄로 알린다 · 영상 보고 대조할 몫)
  // ⛔ 줄이 아니라 «분량 개수»로 센다 — 재료를 한 줄에 쉼표로 늘어놓은 원문도 있다(부추 홍합전 · 줄로 셌다가 헛경보)
  // ➕ 2026-11-29 단위 ea(= 개) 더함 — 「2ea 오이」(잇모어 시오콘부 모음집)
  const 분량줄 = (원문.match(/\d\s*(g|kg|ml|리터|L|큰술|작은술|스푼|숟갈|T|t|개|장|컵|cm|포|마리|줌|모|봉|알|쪽|대|송이|ea)(?![a-zA-Z])/g) || []).length
  if (분량줄 < 2) { 말(r.title, `📭 설명란에 레시피가 없다(분량 줄 ${분량줄}) — 영상 보고 대조해야 한다`); continue }
  const 원 = 꼴(원문)
  const 원숫자 = new Set(숫자들(원문))
  for (const x of r.재료) {
    if (/^\[.*\]$/.test(x)) continue
    const 이름 = x.split(/[\s(]/)[0]
    if (이름 && !원.includes(꼴(이름))) 말(r.title, `재료 이름이 원문에 없다: 「${x}」`)
    for (const n of 숫자들(x)) if (!원숫자.has(n)) 말(r.title, `재료 양이 원문과 다르다: 「${x}」 (${n})`)
    // ⑵-2 «짝» 대조 — 그 재료 이름 «바로 뒤»(같은 줄·쉼표 전)에 그 양이 있나
    //   ⛔ 숫자만 원문 «어딘가»에 있으면 통과하던 구멍 — 견과류 멸치볶음 진간장 1큰술→1작은술 · 청주 4→2 를 놓쳤다(2026-11-21)
    const 양 = (꼴(x.replace(/\([^)]*\)/g, '')).match(/(\d+(?:[./]\d+)?)([가-힣a-zA-Z]+)/) || [])
    if (이름 && 양[1] && 원.includes(꼴(이름))) {
      const 창들 = []
      for (let i = 원.indexOf(꼴(이름)); i >= 0; i = 원.indexOf(꼴(이름), i + 1)) 창들.push(원.slice(i, i + 꼴(이름).length + 24), 원.slice(Math.max(0, i - 8), i))   // ➕ 2026-11-29 양이 이름 «앞»에 오는 원문(「2ea 오이」)도 본다
      // ➕ 2026-12-02 원문이 «숫자만»(「참기름1, 간장2」)이면 큰술로 읽는다 — 고구마순볶음 때 창업자 「큰술」 방식(한국식 마파두부)
      const 맨숫자 = 양[2] === '큰술' && 창들.some((w) => new RegExp('^' + 꼴(이름).replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + 양[1].replace('.', '\\.') + '(?![0-9./]|g|kg|ml|l|스푼|작은술|티스푼|컵|개|큰술|t)').test(w))
      const 맞음 = 맨숫자 || 창들.some((w) => w.includes(양[1] + 양[2]) || w.includes(양[1] + 양[2].slice(0, 1)))
      if (!맞음 && !r.창업자양.includes(x)) 말(r.title, `재료 양이 원문 그 재료 옆 양과 다르다: 「${x}」 ↔ 원문 「${(창들[0] || '').slice(0, 24)}」`)
    }
  }
  for (const s of r.순서) for (const n of 숫자들(s)) if (!원숫자.has(n)) 말(r.title, `만드는 법 숫자가 원문에 없다: 「${s.slice(0, 40)}…」 (${n})`)
  // ④ 거꾸로 — 원문의 «재료 칸»(재료 머리 ~ 만드는 법 머리 사이) 줄마다 첫 낱말이 레시피 재료에 있나
  const 칸 = 원문.split('\n')
  // 「재료」 머리가 없는 원문도 있다(굴 배춧국 = 제목 줄 다음 바로 재료) → 없으면 맨 위부터
  // ⛔ 머리 줄 = «짧은 줄»만 — 「벌써 11년째 정착중인 굴국 레시피!!!」 같은 소개 문장을 머리로 잡으면 재료 칸이 비어 «빠진 재료»를 못 본다(규칙 12 시험에서 대파를 놓쳤다)
  const 머리 = (l) => l.replace(/[^가-힣a-zA-Z]/g, '').length <= 8
  const 머리자리 = 칸.findIndex((l) => /재료/.test(l) && 머리(l))
  const 시작 = Math.max(0, 머리자리)
  const 끝 = 칸.findIndex((l, i) => i > 시작 && 머리(l) && /(만드는|만들기|레시피|조리|순서|만드\s?는)/.test(l) && !/재료/.test(l))
  if (끝 > 시작) {
    const 레 = 꼴(r.재료.join(' '))
    for (const l of 칸.slice(시작 + 1, 끝)) {
      // 「…밥 숟가락보다 약간 큽니다」 같은 «설명 문장»은 재료 줄이 아니다(매생이죽 2026-12-02 · 「가정에서」를 재료로 잡았다)
      if (/(니다|어요|해요|세요|돼요)[.!]?\s*$/.test(l.trim())) continue
      if (/^\s*\d+\s*[.)]\s*\S/.test(l)) continue   // ➕ 2026-12-14 「4. 팬에 식용유 1큰술…」 같은 «번호 걸음 줄»은 재료가 아니다(재료 머리가 없는 원문에서 「팬에」를 재료로 잡았다 · 두부 멸치 볶음)
      for (const 조각 of l.split(/[,，]/)) {
        // 「재료」 머리가 «있는» 칸이면 양 없는 낱말도 재료다(양배추 돼지고기 볶음 원문 「양배추, 채썬 돼지고기, 홍피망, 파…」 → 홍피망 빠진 걸 놓쳤다)
        if (머리자리 >= 0 && /^[\s\-•·]*[가-힣]+(\s[가-힣]+)?\s*(\([^)]*\))?\s*$/.test(조각)) { const 끝말 = 조각.replace(/\([^)]*\)/g, '').trim().split(/\s+/).pop(); if (끝말 && 끝말.length >= 1 && !/양념|재료|소스|선택|기준/.test(끝말) && !꼴(r.재료.join(' ')).includes(꼴(끝말))) 말(r.title, `원문 재료가 레시피에서 빠졌다: 「${끝말}」`); continue }
        // 재료 줄처럼 생긴 조각만(양이 붙어 있다) — 설명 문장(「굴을 체에…」)은 재료가 아니다
        if (!/\d\s*(g|kg|ml|리터|L|큰술|작은술|숟갈|스푼|T|t|개|장|컵|cm|포|마리|줌|모|봉|알|쪽|대|송이|단|근|팩|인분|공기)|약간|적당|한\s?줌|조금|취향|한\s?꼬집/.test(조각)) continue // ⛔ 「11년째」「15분」 같은 소개 문장 숫자는 재료가 아니다 — 재료 단위가 붙은 것만
        const w = 조각.replace(/^[\s\-•·※✔️▶①-⑳\d.)]+/, '').split(/[\s(:0-9]/)[0]
        if (w && w.length >= 2 && /^[가-힣]+$/.test(w) && !/양념|재료|기준|분량|계량|소스|주재료|선택|약간|적당/.test(w) && !레.includes(꼴(w))) 말(r.title, `원문 재료가 레시피에서 빠졌다: 「${w}」`)
      }
    }
  }  // ⑤ 만드는 법 «거꾸로» — 원문 순서 줄(1. ② 3️⃣ …)을 하나씩
  //   ⓐ 원문 걸음의 시간·온도·불(10분 · 30초 · 180도 · 80%)이 우리 만드는 법에 있나 → 빠지면 «만드는 법이 다르다»
  //   ⓑ 원문 걸음에 나오는 재료가 우리 만드는 법에도 «같은 차례»로 나오나 → 빠지거나 뒤바뀌면 잡는다
  //   📮 창업자 2026-11-21 「재료, 분량, 만드는 법 등등 완벽하게 일치하는지 확인 · 아주 중요해」
  // 🔧 [2026-12-02] 「✅순서」·「[조리법]」 머리 «아래»의 「-」 줄도 걸음으로 본다(정남이쿡 꼬막찜·백종원 꼬막비빔밥 — 번호 없이 「-」로 적은 설명란)
  //   ⛔ 머리 = «짧은 제목 줄»만(「순서대로 올려주면 완성이에요」 같은 문장은 머리가 아니다 — 유부 사각주먹밥 헛경보)
  const 순서머리 = 칸.findIndex((l) => /^\s*[✅▶■●#[]*\s*(조리\s?)?(순서|만드는\s?법|조리법)\s*[\]】:]?\s*$/.test(l))
  // 🔧 [2026-12-02] 「〈통조림 꼬막 비빔밥 만들기〉」 같은 «다르게 만들기» 덧칸부터는 본 걸음이 아니다(백종원 꼬막비빔밥 — 같은 담기 걸음이 세 번 되풀이)
  const 덧칸 = 칸.findIndex((l) => /^\s*〈[^〉]*〉\s*$/.test(l))
  //   ＋ 순서 머리가 있으면 그 «위» 번호 줄(「1. 새꼬막 1kg」 같은 번호 매긴 재료)은 걸음이 아니다
  const 원걸음 = 칸.filter((l, i) => (덧칸 < 0 || i < 덧칸) && (순서머리 < 0 || i > 순서머리) && (/^\s*(\d{1,2}\s*[.)]\s?(?=[가-힣(]|\s)|\d{1,2}️⃣|[①-⑳]|STEP\s?\d)/i.test(l) && !/^\s*\d{1,2}\s*[.)]\s*\d/.test(l)) || (순서머리 >= 0 && i > 순서머리 && /^\s*-\s*[가-힣]/.test(l)))
  // 📭 설명란에 재료는 있는데 «순서 줄»이 없다 = 만드는 법은 영상 안에만 → 글자로는 만드는 법을 대조 못 한다(삼치 간장조림)
  // 🔧 [2026-12-02] 번호·「-」 없이 «문장 줄»로만 적은 설명란(영칼로리 매생이전 「📌 레시피」 아래) — 번호 걸음이 «하나도» 없을 때만, 머리 아래 문장 줄을 「#」 해시태그 줄 전까지 걸음으로 본다
  if (!원걸음.length) {
    const 글머리 = 칸.findIndex((l) => /^\s*[✅▶■●#[📌*]*\s*(조리\s?)?(순서|만드는\s?법|조리법|레시피)\s*[\]】:*]?\s*$/u.test(l) && !/재료/.test(l))
    if (글머리 >= 0) for (let i = 글머리 + 1; i < 칸.length && !/^\s*#/.test(칸[i]); i++) if (/^\s*[가-힣]/.test(칸[i])) 원걸음.push(칸[i])
  }
  if (!원걸음.length && r.순서.length) 말(r.title, '📭 설명란에 만드는 법이 없다 — 만드는 법은 영상 보고 대조해야 한다')
  if (원걸음.length) {
    const 우리 = r.순서.map((s) => 꼴(s))
    const 우리글 = 우리.join('|')
    const 우리숫 = new Set(r.순서.flatMap((s) => 숫자들(s)))
    // 이름 = 숫자 앞 낱말 중 «마지막»(「닭볶음탕용 닭 10호」→닭 · 「카레용 돼지고기 600g」→돼지고기)
    const 이름들 = [...new Set(r.재료.filter((x) => !/^\[/.test(x)).map((x) => { const 앞 = x.split(/\d|\(|약간|적당|한\s|반\s|듬뿍|넉넉/)[0].trim().split(/\s+/); return 꼴(앞[앞.length - 1] || '') }).filter((w) => w.length >= 1))]
    let 자리 = 0
    for (const l of 원걸음) {
      for (const m of String(l).matchAll(/(\d+(?:[./]\d+)?)\s*(분|초|도|℃|%|시간)/g)) {
        if (!우리숫.has(m[1]) || !우리글.includes(꼴(m[1] + m[2]))) 말(r.title, `만드는 법에서 원문 «${m[1]}${m[2]}»이 빠졌다: 원문 「${l.trim().slice(0, 40)}」`)
      }
      // 담기·완성 걸음(「밥 위에 애호박 찌개를 올려…끝」)의 낱말은 «요리 이름»이라 재료 차례로 안 본다
      if (/완성|끝|담아|담으면|담는다|먹으면|드시면|마무리/.test(l)) continue
      const 원꼴 = 꼴(l)
      const 나온 = 이름들.filter((w) => 원꼴.includes(w)).sort((a, b) => 원꼴.indexOf(a) - 원꼴.indexOf(b))
      // 한 원문 걸음의 재료들 = 각자 «자리 이후» 첫 걸음을 찾고, 자리는 그중 «가장 앞» 걸음으로만 옮긴다
      //   ⛔ 가장 뒤로 옮기면 원문이 «닭을 10분 더»처럼 다시 부른 재료 하나에 끌려 자리가 너무 앞서 간다(갈비치킨 헛경보)
      const ks = []
      for (const w of 나온) {
        let k = -1
        for (let i = 자리; i < 우리.length; i++) if (우리[i].includes(w)) { k = i; break }
        if (k < 0) {
          if (우리글.includes(w)) 말(r.title, `만드는 법 차례가 원문과 다르다: 「${w}」(원문 「${l.trim().slice(0, 30)}」 보다 앞 걸음에만 나온다)`)
          else 말(r.title, `만드는 법에 원문 재료가 안 나온다: 「${w}」 (원문 「${l.trim().slice(0, 30)}」)`)
        } else ks.push(k)
      }
      if (ks.length) 자리 = Math.min(...ks)
    }
  }
}
console.log(`🔍 원본 대조 관문 — review:'원본대조' ${편들.length}편 · 문제 ${문제}건`)
process.exit(문제 ? 1 : 0)
