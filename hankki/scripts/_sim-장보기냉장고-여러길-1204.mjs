// 📸🎨 꾸미기 서랍 탭마다 «조각을 이름표와 함께» 찍는다 (2026-09-19)
//
// 📮 창업자 2026-09-18 = *"내꺼랑 똑같은 자리에 정확하게 얹어야해"* ＋ *"다 재고 시뮬레이션 돌려놓고 한번에 가~"*
// ⭐ 왜 필요한가 = 창업자 카드에 쓰인 조각의 «이름(key)»을 알아야 똑같이 얹는다.
//    ⛔ 문서에서 이름을 «짐작»하지 않는다 — 서랍을 열어 찍고 눈으로 맞춘다(규칙 18).
//    ⭐ 조각 단추의 aria-label 이 곧 key 다(DecorEditor.jsx:946).
//
// 쓰는 법: SMOKE_CHROMIUM=… node scripts/_shot-꾸미기서랍-0919.mjs
import { chromium } from 'playwright'
import { readFileSync, mkdirSync } from 'node:fs'
import { createServer } from 'node:http'
import { extname, join } from 'node:path'
const DIST = join(new URL('..', import.meta.url).pathname, 'dist')
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.json': 'application/json', '.woff2': 'font/woff2', '.jpg': 'image/jpeg' }
const srv = createServer((q, s) => {
  let p = decodeURIComponent(q.url.split('?')[0]).replace(/^\/hankki/, ''); if (p === '/' || p === '') p = '/index.html'
  let b, t = MIME[extname(p)] || 'application/octet-stream'
  try { b = readFileSync(join(DIST, p)) } catch { b = readFileSync(join(DIST, 'index.html')); t = 'text/html' }
  s.writeHead(200, { 'content-type': t }); s.end(b)
})
await new Promise((r) => srv.listen(4623, r))
// 🧪🧊 [2026-12-04 창업자 「다각도로 일일이 다양하게 써보면서 버그나 오류, 불편함 찾아」] 장보기·냉장고 두 탭을 여러 길로 눌러 본다
//   쓰는 법: OUT=/tmp/폴더 node scripts/_sim-장보기냉장고-여러길-1204.mjs
const 밖 = process.env.OUT || '/tmp/claude-0/sim-여러길'; mkdirSync(밖, { recursive: true })
const b = await chromium.launch({ executablePath: process.env.SMOKE_CHROMIUM })
const 판정 = []; const 잘 = (말, 됨, 값 = '') => { 판정.push([됨 ? '✅' : '❌', 말, 값]); console.log(됨 ? '✅' : '❌', 말, 값) }
async function 새판({ 폭 = 390, 높이 = 844, 심기 = null, 세션 = null } = {}) {
  const ctx = await b.newContext({ viewport: { width: 폭, height: 높이 }, locale: 'ko-KR' })
  await ctx.addInitScript(([심기, 세션]) => {
    try {
      localStorage.setItem('hankki:nudge:cloudgate', '1')
      const _get = Storage.prototype.getItem
      Storage.prototype.getItem = function (k) { if (typeof k === 'string' && k.startsWith('hankki:coach')) return '1'; return _get.call(this, k) }
      if (세션) for (const [k, v] of Object.entries(세션)) sessionStorage.setItem(k, v)
      window.__열림 = []; window.open = (u) => { window.__열림.push(String(u)); return null }
      if (심기 && !sessionStorage.getItem('__심음')) { sessionStorage.setItem('__심음', '1'); window.__심기 = 심기 }
    } catch { /* noop */ }
  }, [심기, 세션])
  const p = await ctx.newPage(); const 오류 = []
  p.on('pageerror', (e) => 오류.push(String(e).slice(0, 160)))
  await p.goto('http://127.0.0.1:4623/hankki/', { waitUntil: 'domcontentloaded' }); await p.waitForTimeout(2400)
  if (심기) { await p.evaluate((심기) => { const s = JSON.parse(localStorage.getItem('hankki:v1') || '{}'); Object.assign(s, 심기); localStorage.setItem('hankki:v1', JSON.stringify(s)) }, 심기); await p.reload({ waitUntil: 'domcontentloaded' }); await p.waitForTimeout(2400) }
  for (let i = 0; i < 15; i++) { const 것 = p.locator('.sheet-mask button, [aria-label="다음 안내 보기"], button:has-text("건너뛰기"), button:has-text("시작하기")').first(); if (await 것.count() && await 것.isVisible().catch(() => false)) { await 것.click({ timeout: 1500 }).catch(() => {}); await p.waitForTimeout(250) } else break }
  return { ctx, p, 오류 }
}
const 탭 = async (p, 이름) => { await p.locator('.bottom-nav .nav-item').filter({ hasText: 이름 }).first().click({ force: true }); await p.waitForTimeout(1000) }
const 찍 = (p, n) => p.screenshot({ path: join(밖, n + '.png'), fullPage: false })
import { todayKST } from '../src/today.js'
// 📅 오늘(KST)에서 n일 뒤 — 날짜 객체를 새로 만들지 않고 달력 셈만 한다(check-kst 규칙)
const 하루 = (n) => { let [y, m, d] = todayKST().split('-').map(Number); d += n; const 달길이 = (y, m) => [31, (y % 4 === 0 && y % 100) || y % 400 === 0 ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][m - 1]; while (d > 달길이(y, m)) { d -= 달길이(y, m); m++; if (m > 12) { m = 1; y++ } } return `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}` }

// ── A. 처음 쓰는 사람(빈 냉장고·빈 가계부)
{ const { ctx, p, 오류 } = await 새판()
  const 탭이름 = await p.locator('.bottom-nav .nav-item').allInnerTexts()
  잘('A1 아래 탭에 «냉장고»가 있고 «레꾸자랑»이 없다', 탭이름.some((t) => t.includes('냉장고')) && !탭이름.some((t) => t.includes('레꾸자랑')), 탭이름.map((t) => t.trim()).join('·'))
  await 탭(p, '장보기'); await 찍(p, 'A2-장보기-빈'); 잘('A2 장보기 탭에 «식비·냉장고» 고르는 칸이 없다', (await p.locator('.segment .seg').count()) === 0)
  await 탭(p, '냉장고'); await 찍(p, 'A3-냉장고-빈'); 잘('A3 냉장고 탭 제목 = 냉장고', (await p.locator('.h-title').first().innerText()).includes('냉장고'))
  await p.locator('.segment .seg').filter({ hasText: '가계부' }).first().click(); await p.waitForTimeout(800); await 찍(p, 'A4-가계부-빈')
  잘('A4 빈 가계부에 안내 글이 보인다', /적은|없어요|적으면/.test(await p.locator('.pad').first().innerText()))
  잘('A9 화면 오류 0', 오류.length === 0, 오류.join(' / ')); await ctx.close() }

// ── B. 유통기한 임박 재료 → 냉장고 탭 빨간 점·숫자
{ const { ctx, p, 오류 } = await 새판({ 심기: { pantry: [{ id: 'p1', name: '두부', icon: null, expiry: 하루(1), addedAt: Date.now() }, { id: 'p2', name: '계란', icon: null, expiry: 하루(20), addedAt: Date.now() }] } })
  잘('B1 냉장고 탭에 빨간 점', (await p.locator('.bottom-nav [data-testid="pantry-exp-dot"]').count()) === 1)
  const 점자리 = await p.locator('.bottom-nav [data-testid="pantry-exp-dot"]').evaluate((e) => e.closest('.nav-item').innerText).catch(() => '')
  잘('B2 점이 «냉장고» 아이콘에 붙었다(장보기 아님)', 점자리.includes('냉장고'), 점자리.trim())
  await 탭(p, '냉장고'); 잘('B3 「냉장고 1」 숫자', (await p.locator('[data-testid="pantry-exp-count"]').innerText().catch(() => '')) === '1')
  await 찍(p, 'B-냉장고-임박'); 잘('B9 화면 오류 0', 오류.length === 0, 오류.join(' / ')); await ctx.close() }

// ── C. 가계부를 보다가 다른 탭 갔다 오면 → 가계부 그대로 / 옛 세션값 'shop' 이 남아도 냉장고로
{ const { ctx, p } = await 새판({ 세션: { 'hankki:shopView': 'shop' } })
  await 탭(p, '냉장고'); 잘('C1 옛 값 shop 이 남아도 냉장고 칸이 켜진다', (await p.locator('.segment .seg.on').innerText().catch(() => '')).includes('냉장고'))
  await p.locator('.segment .seg').filter({ hasText: '가계부' }).first().click(); await p.waitForTimeout(500)
  await 탭(p, '홈'); await 탭(p, '냉장고'); 잘('C2 다른 탭 갔다 오면 가계부 그대로', (await p.locator('.segment .seg.on').innerText().catch(() => '')).includes('가계부'))
  await 탭(p, '장보기'); 잘('C3 장보기 탭은 가계부 값과 상관없이 리스트가 보인다', (await p.getByLabel('살 재료 적기').count()) === 1)
  await ctx.close() }

// ── D. 레시피 → 「재료 담기」 → 장보기 탭에 들어왔나 / 레시피 공유 → 랜덤 카드
{ const { ctx, p, 오류 } = await 새판()
  await 탭(p, '레시피')
  const 꽂기 = p.getByRole('button', { name: /해볼 것에 꽂기$/ }).first(); const 이름 = ((await 꽂기.getAttribute('aria-label')) || '').replace(/ 해볼 것에 꽂기$/, '')
  await p.getByText(이름, { exact: true }).first().click(); await p.waitForTimeout(1500)
  const 담기 = p.locator('button[data-coach="shop"]').first()
  await 담기.scrollIntoViewIfNeeded(); const 칸들 = 담기.locator('xpath=preceding::button[contains(@class,"check") or @role="checkbox" or @aria-pressed][position()<=2]')
  for (let i = 0; i < Math.min(2, await 칸들.count()); i++) { await 칸들.nth(i).click({ force: true }); await p.waitForTimeout(200) }
  if (await 담기.count()) { await 담기.click({ force: true }); await p.waitForTimeout(800); const 시트 = p.locator('.sheet button').filter({ hasText: /담기/ }).last(); if (await 시트.count()) { await 시트.click({ force: true }); await p.waitForTimeout(800) } }
  const 수 = await p.evaluate(() => (JSON.parse(localStorage.getItem('hankki:v1') || '{}').shoppingList || []).length)
  잘('D1 레시피에서 재료 담기 → 장보기 리스트에 들어갔다', 수 > 0, `${이름} · ${수}줄`)
  await p.getByRole('button', { name: '친구와 레시피 공유하기' }).first().click({ force: true }).catch(() => {}); await p.waitForTimeout(800)
  잘('D2 레시피 공유 → 「랜덤 카드 뽑기」 가 보인다', (await p.getByText('랜덤 카드 뽑기').count()) > 0)
  await 찍(p, 'D-공유시트'); await p.keyboard.press('Escape').catch(() => {})
  await p.goBack().catch(() => {}); await p.waitForTimeout(500)
  await 탭(p, '장보기'); await 찍(p, 'D-장보기-담긴뒤'); 잘('D9 화면 오류 0', 오류.length === 0, 오류.join(' / ')); await ctx.close() }

// ── E. 쇼핑몰 바로가기 → 열리고 · 세는가(buy_mall)
{ const { ctx, p } = await 새판()
  await 탭(p, '장보기'); await p.evaluate(() => { window.__보낸 = []; const 옛 = window.gtag; window.gtag = (...a) => { window.__보낸.push(JSON.stringify(a)); try { 옛 && 옛(...a) } catch {} } })
  const 몰 = p.locator('.mall-row .shop-chip').first(); await 몰.scrollIntoViewIfNeeded(); const 새창 = ctx.waitForEvent('page', { timeout: 4000 }).then((np) => np.url()).catch(() => '')
  await 몰.click(); const 새주소 = await 새창; await p.waitForTimeout(500)
  const 열림 = 새주소 ? [새주소] : await p.evaluate(() => window.__열림); const 보낸 = await p.evaluate(() => (window.__보낸 || []).join(' '))
  잘('E1 쇼핑몰 단추 → 몰 주소가 열린다', 열림.length > 0, 열림[0] || '')
  잘('E2 buy_mall 이 나간다', /buy_mall/.test(보낸), 보낸.slice(0, 120)); await ctx.close() }

// ── F. 패드(1024) 가로에서 두 탭
{ const { ctx, p, 오류 } = await 새판({ 폭: 1024, 높이: 768 })
  await 탭(p, '장보기'); await 찍(p, 'F1-패드-장보기'); await 탭(p, '냉장고'); await 찍(p, 'F2-패드-냉장고')
  const 넘침 = await p.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1); 잘('F3 패드 가로 넘침 없음', !넘침)
  잘('F9 화면 오류 0', 오류.length === 0, 오류.join(' / ')); await ctx.close() }

// ── G. 작은 폰(320) — 아래 탭 6칸 글자가 안 잘리나
{ const { ctx, p } = await 새판({ 폭: 320, 높이: 640 })
  await 찍(p, 'G-작은폰-탭')
  const 잘림 = await p.locator('.bottom-nav .nav-item span:last-child').evaluateAll((es) => es.filter((e) => e.scrollWidth > e.clientWidth + 1).map((e) => e.innerText))
  잘('G1 320px 에서 탭 이름 안 잘림', 잘림.length === 0, 잘림.join(',')); await ctx.close() }

// ── H. 옆으로 밀기(탭 스와이프) — 장보기 → 냉장고
{ const { ctx, p } = await 새판()
  await 탭(p, '장보기')
  const 밀기 = async (x0, x1) => { await p.evaluate(([x0, x1]) => { const t = document.querySelector('.pad') || document.body; const mk = (type, x) => new TouchEvent(type, { bubbles: true, cancelable: true, touches: type === 'touchend' ? [] : [new Touch({ identifier: 1, target: t, clientX: x, clientY: 400 })], changedTouches: [new Touch({ identifier: 1, target: t, clientX: x, clientY: 400 })] }); t.dispatchEvent(mk('touchstart', x0)); t.dispatchEvent(mk('touchmove', (x0 + x1) / 2)); t.dispatchEvent(mk('touchmove', x1)); t.dispatchEvent(mk('touchend', x1)) }, [x0, x1]); await p.waitForTimeout(900) }
  await 밀기(330, 60); const 지금 = await p.locator('.h-title').first().innerText().catch(() => '')
  잘('H1 장보기에서 왼쪽으로 밀면 냉장고', 지금.includes('냉장고'), 지금); await ctx.close() }

console.log(`\n🔢 ${판정.filter((x) => x[0] === '✅').length}/${판정.length}`)
await b.close(); srv.close(); process.exit(판정.some((x) => x[0] === '❌') ? 1 : 0)
