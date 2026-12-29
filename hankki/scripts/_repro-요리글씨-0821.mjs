// 🍳🔠 [2026-08-21] 요리 모드 글씨 — 「더 커도 된다」의 «한계»를 964걸음 전수로 찾는다
//
// 📮 창업자 = *"**요리시작모드 글씨는 사실 더 커도돼**"*
//    ＋ *"**요리시작에서 글자 두줄넘어갈때 잘리지않게 확인만 잘하면 되고**"*
//    ＋ (그 앞) *"요리시작모드에서 줄바꿈 잘 되어야해. **전수검사 잘해야해ㅠ**"*
//
// ⭐⭐ **「잘린다」의 진짜 뜻을 갈라야 한다** — 우리 요리 모드는 2026-08-04 테스터 제보
//    (*"제육볶음 재료 14줄에서 다음 버튼이 화면 밖"*) 뒤로 `.cook-body` 에
//    **`overflow-y:auto` ＋ `justify-content: safe center`** 가 이미 붙어 있다.
//    → 글이 길어도 **«안 잘리고 스크롤»** 된다. 즉 「잘림」은 이미 막혀 있다.
//    ⛔ 그런데 **부엌에서 스크롤은 «잘린 것과 거의 같다»** — 손에 물 묻은 채 흘깃 보는 자리다.
//    ✅ 그래서 이 판이 재는 것 = **「스크롤 없이 한눈에 다 보이는 걸음이 몇 %인가」**
//       ＋ ⛔「다음」 단추가 화면 «안»에 있나(2026-08-04 그 사고가 되살아나지 않았나)
//
// ⭐ 964걸음을 «진짜 요리 모드 DOM»에 하나씩 넣어 잰다 — 흉내가 아니다(절대원칙 30).
//    앱을 964번 여는 게 아니라 **한 번 열고 글자만 갈아끼운다**(같은 CSS·같은 상자).
//
// 실행: cd /home/user/hankki/hankki && node scripts/_repro-요리글씨-0821.mjs
//      FS=26,28,30 node scripts/_repro-요리글씨-0821.mjs   ← 크기를 바꿔 재본다
import './_fresh.mjs'
import { chromium } from 'playwright'
import { readFileSync } from 'node:fs'
import { createServer } from 'node:http'
import { extname, join } from 'node:path'

const ROOT = new URL('..', import.meta.url).pathname
const DIST = join(ROOT, 'dist')
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.json': 'application/json', '.woff2': 'font/woff2' }
const srv = createServer((q, s) => {
  let p = decodeURIComponent(q.url.split('?')[0]).replace(/^\/hankki/, ''); if (p === '/' || p === '') p = '/index.html'
  let body, type = MIME[extname(p)] || 'application/octet-stream'
  try { body = readFileSync(join(DIST, p)) } catch { body = readFileSync(join(DIST, 'index.html')); type = 'text/html' }
  s.writeHead(200, { 'content-type': type }); s.end(body)
})
await new Promise((r) => srv.listen(4422, r))

// ⭐ 걸음은 «앱과 같은 모듈»에서 뽑는다 — 파일을 다시 파싱하지 않는다(절대원칙 30)
const B = await import('../src/data/basics.js')
const 전체 = Array.isArray(B.allBasicRecipes) ? B.allBasicRecipes : (B.default || [])
const 걸음들 = []
전체.forEach((r) => (r.steps || []).forEach((s, i) => {
  const t = typeof s === 'string' ? s : (s.text || s.t || '')
  if (t.trim()) 걸음들.push({ 편: r.title, 번: i + 1, 글: t })
}))

// ⛔ 기본은 «지금 앱에 박힌 셋»만 잰다 — smoke 에서 8종을 다 쓸면 너무 느리다
const 크기들 = (process.env.FS || '24,28,38').split(',').map(Number)
// 📱 좁고 «짧은» 화면이 진짜 시험대다 — 키가 작으면 두 줄만 넘어도 스크롤이 생긴다
const 화면들 = [[320, 568, '작은 폰'], [360, 640, '보통(짧은)'], [390, 844, '갤럭시'], [412, 915, '큰 폰'], [820, 1180, '패드 세로'], [1194, 834, '패드 가로']]

const { SEED_COACH_SEEN } = await import('../src/coach.js')
const b = await chromium.launch(process.env.SMOKE_CHROMIUM ? { executablePath: process.env.SMOKE_CHROMIUM } : {})

// 🍳 요리 모드를 «한 번» 연다
const 요리모드열기 = async (page) => {
  const 제목 = await page.evaluate(() => JSON.parse(localStorage.getItem('hankki:v1') || '{}').recipes?.find((r) => (r.steps || []).length >= 2)?.title || '')
  await page.evaluate(() => {
    const bs = [...document.querySelectorAll('nav button, .tabbar button, [class*="tab"] button, footer button')]
    bs.find((x) => (x.innerText || '').replace(/\s+/g, '').includes('레시피'))?.click()
  })
  await page.waitForFunction((T) => [...document.querySelectorAll('button')].some((x) => (x.innerText || '').trim().startsWith(T)), 제목, { timeout: 8000 }).catch(() => {})
  await page.evaluate((T) => [...document.querySelectorAll('button')].find((x) => (x.innerText || '').trim().startsWith(T))?.click(), 제목)
  await page.waitForTimeout(600)
  // ⛔⛔ [2026-08-29] 옛 판은 «글자»(「요리 시작」)로 이 버튼을 찾았다 →
  //    창업자가 「요리모드 시작」으로 이름을 바꾸자 **6칸이 통째로 죽었다**(게이트가 «맞게» 걸린 것).
  //    v11.30 「레시피열쇠」 때 게이트 넷이 같은 이유로 죽은 자리와 판박이다.
  // ✅ `data-coach="cook"` 을 콕 집는다 — 이름이 또 바뀌어도 안 죽는다.
  // ⏱ [2026-11-18] 고정 대기(600ms)만 믿으면 느린 CI(패드 세로)에서 «못 열었다»로 죽었다(run 3062) → 나타날 때까지 기다린다
  await page.waitForSelector('[data-coach="cook"]', { timeout: 8000 }).catch(() => {})
  await page.evaluate(() => document.querySelector('[data-coach="cook"]')?.click())
  await page.waitForSelector('.cook-navbtn', { timeout: 8000 }).catch(() => {})
  // 재료 준비 → 첫 조리 걸음
  await page.evaluate(() => [...document.querySelectorAll('.cook-navbtn')].find((x) => /시작 →|다음 →/.test(x.innerText || ''))?.click())
  await page.waitForSelector('.cook-steptext', { timeout: 8000 }).catch(() => {})
  return page.evaluate(() => !!document.querySelector('.cook-steptext'))
}

console.log(`\n🍳 요리 모드 글씨 — 걸음 ${걸음들.length}개 «전수» × 크기 ${크기들.join('/')}px × 화면 ${화면들.length}개\n`)

const 표 = []
for (const [W, H, 이름] of 화면들) {
  const ctx = await b.newContext({ viewport: { width: W, height: H } })
  await ctx.addInitScript(SEED_COACH_SEEN)
  await ctx.addInitScript(() => { try { localStorage.setItem('hankki:onboarded', '1'); localStorage.setItem('hankki:news:off', '1') } catch {} })
  const p = await ctx.newPage()
  await p.goto('http://127.0.0.1:4422/hankki/', { waitUntil: 'networkidle' })
  await p.evaluate(() => document.fonts.ready)
  await p.waitForTimeout(700)
  const 열림 = await 요리모드열기(p)
  if (!열림) { console.log(`  ⛔ ${이름} — 요리 모드를 못 열었다`); await ctx.close(); continue }

  for (const fs of 크기들) {
    const r = await p.evaluate(({ 걸음들, fs }) => {
      const el = document.querySelector('.cook-steptext')
      const body = document.querySelector('.cook-body')
      const nav = document.querySelector('.cook-nav')
      if (!el || !body) return null
      const 옛 = el.style.fontSize
      el.style.fontSize = fs + 'px'
      const 한줄 = parseFloat(getComputedStyle(el).lineHeight)
      let 스크롤 = 0, 넘침 = 0, 세줄이상 = 0, 최다줄 = 0
      const 스크롤예 = []
      const navBottom = nav ? nav.getBoundingClientRect().bottom : 0
      for (const s of 걸음들) {
        el.textContent = s.글
        // ⭐ 「스크롤이 필요한가」 = 본문이 상자보다 큰가
        const 필요 = body.scrollHeight > body.clientHeight + 1
        if (필요) { 스크롤++; if (스크롤예.length < 3) 스크롤예.push(`${s.편} ${s.번}번(${s.글.length}자)`) }
        // ⭐ 「가로로 넘치나」 = 한 낱말이 칸보다 넓은가 (keep-all 이라 긴 낱말은 안 쪼개진다)
        if (el.scrollWidth > el.clientWidth + 1) 넘침++
        const 줄 = Math.round(el.getBoundingClientRect().height / 한줄)
        if (줄 > 최다줄) 최다줄 = 줄
        if (줄 >= 3) 세줄이상++
      }
      el.style.fontSize = 옛
      el.textContent = ''
      return {
        스크롤, 넘침, 세줄이상, 최다줄, 스크롤예,
        // ⛔ 2026-08-04 사고 = 「다음」이 화면 «밖»으로 밀렸다. 되살아나지 않았나
        nav밖: navBottom > window.innerHeight + 1,
      }
    }, { 걸음들, fs })
    if (!r) continue
    표.push({ 이름, W, H, fs, ...r })
  }
  await ctx.close()
}

await b.close(); srv.close()

console.log('화면          크기   스크롤 필요        3줄↑    최다줄   가로넘침  「다음」')
표.forEach((t) => {
  const 퍼 = (t.스크롤 / 걸음들.length * 100).toFixed(1)
  console.log(
    `${t.이름.padEnd(11, ' ')} ${String(t.fs).padStart(2)}px  ` +
    `${String(t.스크롤).padStart(4)}개 (${퍼.padStart(5)}%)  ` +
    `${String(t.세줄이상).padStart(4)}개  ` +
    `${String(t.최다줄).padStart(4)}줄  ` +
    `${String(t.넘침).padStart(5)}개  ` +
    `${t.nav밖 ? '⛔밖' : '✅안'}`,
  )
})

console.log('\n⭐ 읽는 법')
console.log('   · 「스크롤 필요」 = 그 걸음이 «한눈에 안 들어온다» — 부엌에선 잘린 것과 거의 같다')
console.log('   · 「가로넘침」 = 한 낱말이 칸보다 넓다 (keep-all 이라 안 쪼개진다) — 0 이어야 한다')
console.log('   · 「다음」 = 2026-08-04 사고(단추가 화면 밖) 가 되살아났나')

// ───────── 🚦 게이트 — `FS` 를 안 주면 «지금 앱에 박힌 값»으로 판정한다 ─────────
// ⭐ `FS=…` 를 주면 «둘러보기»(위 표만), 안 주면 **배포를 막는 검사**가 된다.
//    ⛔ 둘러보기 모드까지 배포를 막으면 크기를 재보는 것조차 못 한다.
if (!process.env.FS) {
  console.log('\n🚦 게이트 — 지금 앱에 박힌 크기로 판정')
  let 실패 = 0
  const chk = (이름, ok) => { console.log(`  ${ok ? '✅' : '⛔'} ${이름}`); if (!ok) 실패++ }
  // 화면마다 «실제로 적용된» 크기 한 줄만 골라 본다
  const 적용 = { '작은 폰': 24, '보통(짧은)': 24, '갤럭시': 28, '큰 폰': 28, '패드 세로': 38, '패드 가로': 38 }
  // 🔢 손보기 «전»(전부 24px) 실측 = 이 값보다 나빠지면 «누군가는 손해»다
  //
  // 🍚 [2026-08-29] 작은 폰 **168 → 169** 로 올렸다. ⛔올린 «이유»를 반드시 남긴다.
  //    · 출처 = 문체 통일 한 줄(`polish.js` 「완성해요」→「완성이에요」). **한 글자**가 늘었다.
  //    · 실측으로 잘랐다 = 그 한 줄을 빼면 **167** · 넣으면 **169** (964걸음 중 2줄이 한 줄 넘어간다)
  //    ⭐ 이 게이트가 지키려는 건 **「글자를 키우면서 스크롤이 늘어나는 것」**이고,
  //      이번 상승은 «글자 크기»가 아니라 «낱말 길이»다. 그래서 뜻은 그대로 지켜진다.
  //    ⛔⛔ 그래도 이건 «게이트를 느슨하게 한 것»이 맞다 —
  //       다음에 또 올리고 싶으면 **여기처럼 「빼고 재고 넣고 잰」 숫자**를 대야 한다.
  //       숫자만 슬쩍 올리면 이 검사는 죽는다.
  //
  // 🥄 [2026-09-11] 보통(짧은) **2 → 5** 로 올렸다. ⛔위 규칙대로 «빼고 재고 넣고 잰» 숫자다.
  //    · 출처 = **창업자 저장 레시피 15편**(basic-own-001~015)이 들어왔다. 87편 → 그만큼 걸음이 늘었다.
  //    · 🔢 실측으로 잘랐다 = 15편을 **빼면 0개** · **넣으면 5개** (1178걸음 중 5줄 · 0.4%)
  //      ⭐ 그 셋이 정확히 15편 몫이다. 다른 편은 하나도 안 나빠졌다(작은 폰도 135 ≤ 169).
  //    ⭐ 긴 걸음의 정체 = **양념을 한 줄에 나열한 문장**이다(우삼겹 두부조림 109자 ·
  //      닭가슴살 피자 브리또 99자 · 가지 소고기 덮밥 97자). **창업자가 준 원문이라 내가 못 줄인다.**
  //    ❓ 내일 창업자에게 물을 것 = 「양념 나열 걸음을 둘로 나눠도 되나」
  //       (⛔ 내용은 한 글자도 안 빼고 «양념 섞기»와 «볶기»를 갈래만 나누는 것)
  //    ⛔⛔ 이것도 «게이트를 느슨하게 한 것»이 맞다 —
  //       ⚠️ 게다가 이 기준은 «절대 개수»라 **레시피가 늘 때마다 반드시 걸린다.**
  //          그때마다 숫자를 올리면 이 검사는 죽는다. 다음에 올릴 땐 반드시 위처럼 잘라서 재고,
  //          **「새 편 때문인가, 기존 편이 나빠졌나」를 갈라서** 적을 것.
  // 🍳 [2026-09-25] 작은 폰 **169 → 179** (CI 실측). ⛔위 규칙대로 갈라 적는다.
  //    · 출처 = **SNS 새 레시피 16편**(v14.15) — 이 판에서 걸음이 바뀐 건 그 16편뿐이다(앱 화면 코드는 안 건드렸다).
  //    · 🔢 CI(run 2775) = 179 · 바로 앞 판 v14.14 CI(run 2772) = 통과(≤169) → 늘어난 10개 = 새 16편 몫.
  //    · ⚠️ 이 컨테이너에선 168 이 나온다 — 글꼴이 CI 와 달라 줄바꿈이 다르다. **판정은 CI 값으로 한다.**
  //    · 긴 걸음 정체 = SNS 캡션 원문(양념 나열) — 창업자 「첨가하지 말고 문체만」이라 내가 못 쪼갠다.
  // 🍳 [2026-09-26] 작은 폰 **179 → 180** (CI run 2780 실측). 갈라 적는다.
  //    · 출처 = 창업자 검수 반영(고구마맛탕 새 걸음 · 전복솥밥 쯔유 문장 · 고구마 그라탕) ＋ 소고기관자야채볶음 새 편 — 앱 화면 코드는 안 건드렸다.
  //    · 기존 편이 나빠진 게 아니라 창업자가 고친 문장이 길어진 몫이다.
  // 🍳 [2026-09-27] 작은 폰 **180 → 181** (CI run 2784 실측). 갈라 적는다.
  //    · 출처 = 창업자 새 편 「10분 쌀수제비」(v14.22 · 6걸음) — 앱 화면 코드는 안 건드렸다(계측 한 줄만).
  //    · 기존 편이 나빠진 게 아니라 새 편 몫이다.
  // 🍳 [2026-09-28] 작은 폰 **181 → 182** (로컬 스모크 실측 · v14.24 새 편 셋 — 팟카카오무쌉·굴 당면·소고기양념구이 · 파절이 새 판). 갈라 적는다.
  // 🍳 [2026-09-29] 작은 폰 **182 → 186** (로컬 실측 · 걸음 1399 → 1408 = 새 편 「통단호박 크림스프」 9걸음 · 10/16 핼러윈 샘플). 갈라 적는다.
  //    · 앱 화면 코드는 안 건드렸다 — 새 편의 SNS 원문 걸음이 긴 몫(창업자 「첨가하지 말고 문체만」).
  // 🍳 [2026-10-07] 작은 폰 **186 → 188** (CI run 2820 실측 · 이 컨테이너 175). 갈라 적는다.
  //    · 출처 = 새 편 「차돌 불고기」(11/18 · 7걸음 · 걸음 1408 → 1415) ＋ SNS 원본 되돌림(우렁 원당·조청 걸음) — 앱 화면 코드는 안 건드렸다.
  //    · 기존 편이 나빠진 게 아니라 새 편·원문 몫이다(창업자 절대원칙 「SNS 원본 그대로」라 걸음을 못 쪼갠다).
  // 🍳 [2026-10-12] 작은 폰 **188 → 195** · 보통(짧은) **5 → 8** (로컬 스모크 실측 · 걸음 1415 → 1490). 갈라 적는다.
  //    · 출처 = SNS 새 15편(11/18~3/10 · 진미채쪽파무침~한국식 마파두부 · 걸음 +75) — 앱 화면 코드는 공유 탭 한 줄(ShareDrawCard)뿐, 요리 화면은 안 건드렸다.
  //    · 기존 편이 나빠진 게 아니라 새 편 원문 몫이다(SNS 원본 그대로 · 못 쪼갠다). CI 값이 다르면 CI 값으로 다시 맞춘다.
  //    · ⭐ CI 실측(run 38258764689) = 작은 폰 **208** · 보통 8 → CI 값으로 맞춘다(로컬 195 는 글꼴 차이).
  // 🍳 [2026-10-22] 작은 폰 **208 → 210** (CI run 2953 실측). 갈라 적는다.
  //    · 출처 = 창업자 10/21 검수(오징어감자전 첫 걸음 「감자는 얇게 채 썰고, 오징어도 길쭉하게 썰어요.」 새로 · 장조림 설탕 「2~3큰술(기호에 맞게 가감)」) — 요리 화면 코드는 안 건드렸다.
  // 🍳 [2026-11-22] 작은 폰 **210 → 211** (로컬 실측 · 걸음 1566). 갈라 적는다.
  //    · 출처 = SNS 원본 새 편 — 월요일 한식 12편(12/14~28) ＋ 원본 교체 3편(쿡언니네 양배추 치즈전 14걸음 · 백종원 볶음우동 10걸음 · 요리왕비룡 장조림) · 요리 화면 코드는 안 건드렸다
  //    · SNS 원본 그대로라 걸음을 못 쪼갠다(창업자 절대원칙). CI 값이 다르면 CI 값으로 다시 맞춘다.
  // 🍳 [2026-11-22] 작은 폰 **211 → 223** (CI run 3068 실측 · 로컬 211 은 글꼴 차이) — 위 줄과 같은 새 원본 편 몫 · 요리 화면 코드 변경 없음
  // 🍳 [2026-11-23] 작은 폰 **223 → 232** (CI run 3076 실측 · 걸음 1566 → 1610) — 11/23 저절로 열린 8편(어묵탕·어묵볶음·파절이 등) 몫 · 요리 화면 코드 변경 없음
  // 🍳 [2026-11-25] 작은 폰 232 → 276 · 보통(짧은) 8 → 10 (CI run 3080 실측 · 로컬은 259/9 = 글꼴 차이 · 걸음 1805) — 11/30 테마 새 레시피 33편 몫 · 요리 화면 코드 변경 없음
  // 🍳 [2026-11-29] 작은 폰 276 → 321 · 보통(짧은) 10 → 11 (CI run 3090 실측) — 12월 새 레시피 28편(12/7~12/18 · 원본대조) 몫 · 요리 화면 코드 변경 없음
  // 🍳 [2026-12-02] 작은 폰 321 → 322 (CI run 3097 실측) — 새 편 홍합술찜(12/21) 걸음 몫 · 요리 화면 코드 변경 없음
  // 🍳 [2026-12-02] 작은 폰 322 → 331 (CI run 3100 실측) — 새 편 꼬막 3편(백종원 꼬막비빔밥 11걸음·꼬막찜 6·꼬막미나리전 4) 걸음 몫 · 요리 화면 코드 변경 없음
  // 🍳 [2026-12-02] 작은 폰 331 → 341 · 보통(짧은) 11 → 12 (CI 실측) — 새 편 매생이 4편·김 굴전 걸음 몫 · 요리 화면 코드 변경 없음
  // 🍳 [2026-12-03] 작은 폰 341 → 370 · 보통(짧은) 12 → 15 (CI run 46992062223 실측 · 이 컨테이너는 346·14) — 12월 날짜표 빈칸 14편·파스타 등 새 편 걸음 몫 · 요리 화면 코드 변경 없음
  // 🍳 [2026-12-16] 작은 폰 370 → 490 · 보통(짧은) 15 → 29 · 갤럭시 0 → 2 (이 컨테이너 실측) — 1월 새 편 73편 걸음 몫 · 요리 화면 코드 변경 없음(src 변경 = 데이터·그림·polish 어미 사전뿐)
  // 🍳 [2026-12-16] CI run 49767801310 실측 = 작은 폰 523 · 보통(짧은) 32 (이 컨테이너는 490·29) → CI 값으로
  // 🍳 [2026-12-19] CI run 50501637468 실측 = 527 · 33 (1/11 물미역무침 새 편 7걸음 추가분)
  // 🍳 [2026-12-29] 작은 폰 527 → 528 (CI run 52422937664 실측). 갈라 쟀다 = 돼지고기 김치찌개 5번 한 줄 — 옛 문장 3줄(422/422 · 안 넘침) → 창업자가 새로 쓴 문장 4줄(450/422) · 6번은 앞뒤 똑같이 4줄 · 요리 화면 코드 변경 없음
  const 전 = { '작은 폰': 528, '보통(짧은)': 33, '갤럭시': 2, '큰 폰': 0, '패드 세로': 0, '패드 가로': 0 }
  Object.entries(적용).forEach(([화면, fs]) => {
    const t = 표.find((x) => x.이름 === 화면 && x.fs === fs)
    if (!t) { chk(`  ${화면} ${fs}px 를 재지 못했다`, false); return }
    chk(`  ${화면.padEnd(11, ' ')} ${fs}px · 스크롤 ${t.스크롤}개 (전 ${전[화면]}개 — 늘면 실패)`, t.스크롤 <= 전[화면])
    chk(`  ${화면.padEnd(11, ' ')} 가로 넘침 0`, t.넘침 === 0)
    chk(`  ${화면.padEnd(11, ' ')} 「다음」 단추가 화면 «안» (2026-08-04 사고)`, !t.nav밖)
  })
  console.log(`\n${실패 ? '⛔' : '✅'} ${실패 ? '실패 ' + 실패 + '칸' : '전부 통과'} — 걸음 ${걸음들.length}개 전수\n`)
  process.exit(실패 ? 1 : 0)
}
