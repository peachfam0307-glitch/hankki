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
await new Promise((r) => srv.listen(4617, r))
const 밖 = process.env.OUT || '/tmp/claude-0/꾸미기서랍'
mkdirSync(밖, { recursive: true })

const b = await chromium.launch({ executablePath: process.env.SMOKE_CHROMIUM })
const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, locale: 'ko-KR' })
await ctx.addInitScript(() => {
  try {
    localStorage.setItem('hankki:nudge:cloudgate', '1')
    const _get = Storage.prototype.getItem
    Storage.prototype.getItem = function (k) { if (typeof k === 'string' && k.startsWith('hankki:coach')) return '1'; return _get.call(this, k) }
  } catch { /* noop */ }
})
const p = await ctx.newPage()
const 안내치우기 = async () => {
  let 맑음 = 0
  for (let i = 0; i < 20; i++) {
    const 것 = p.locator('.sheet-mask button, [aria-label="다음 안내 보기"], button:has-text("건너뛰기"), button:has-text("시작하기")').first()
    if (await 것.count() > 0 && await 것.isVisible().catch(() => false)) {
      try { await 것.click({ timeout: 1500 }); await p.waitForTimeout(250); continue } catch { /* 다시 */ }
    }
    if (await p.locator('.sheet-mask, button:has-text("건너뛰기")').count() === 0) { 맑음++; if (맑음 >= 2) return }
    else 맑음 = 0
    await p.waitForTimeout(500)
  }
}
await p.goto('http://127.0.0.1:4617/hankki/', { waitUntil: 'domcontentloaded' })
await p.waitForTimeout(2200); await 안내치우기()

// 🧪🛒 [2026-12-04 창업자 「시뮬레이션 돌려서 버그 찾고, 불편한 부분 고쳐」] 장보기 → 체크 → 식비 → 냉장고 흐름을 실제로 눌러 본다
const 상태 = () => p.evaluate(() => { const s = JSON.parse(localStorage.getItem('hankki:v1') || '{}'); return { 리스트: (s.shoppingList || []).map((i) => `${i.name}${i.done ? '✓' : ''}${i.won ? '=' + i.won : ''}`), 냉장고: (s.pantry || []).map((x) => x.name), 식비: (s.foodCost || s.foodcost || s.spend || []).length, 키: Object.keys(s).filter((k) => /food|cost|spend|식비/i.test(k)) } })
const 토스트 = async () => (await p.locator('.toast, [role="status"]').allInnerTexts().catch(() => [])).join(' | ')
const 찍 = async (n) => p.screenshot({ path: join(밖, n + '.png'), fullPage: true })
const 결과 = []
console.log('🔢 store 레시피 수(새 유저):', await p.evaluate(() => (JSON.parse(localStorage.getItem('hankki:v1') || '{}').recipes || []).length))
const 기록 = async (말) => { await p.waitForTimeout(500); const s = await 상태(); 결과.push({ 말, ...s, 토스트: await 토스트() }); console.log('▶', 말, JSON.stringify(s), '·', await 토스트()) }
await p.locator('.bottom-nav .nav-item').filter({ hasText: '장보기' }).first().click({ force: true }); await p.waitForTimeout(1200); await 안내치우기()
const 칸 = p.getByLabel('살 재료 적기')
for (const t of ['두부 1910', '대파', '굴 300g 8900', '양파 3개']) { await 칸.fill(t); await 칸.press('Enter'); await p.waitForTimeout(250) }
await 기록('① 넷 담음')
const 체크 = (이름) => p.locator('.check-box').nth(['두부', '대파', '굴 300g', '양파 3개'].indexOf(이름))
await 찍('sim-1-담음')
// ② 대파 체크 → 풀기
const 대파줄 = p.locator('li, .shop-item, div').filter({ hasText: /^대파/ }).locator('.check-box').first()
await 대파줄.click(); await 기록('② 대파 체크')
await 대파줄.click(); await 기록('③ 대파 체크 «풀기»')
await 찍('sim-2-체크풀기')
// ④ 식비에 넣기
await 찍('sim-2b-장보기탭')
const 식비 = p.locator('.sum-btn'); if (await 식비.count()) { await 식비.click(); await 기록('④ 가계부에 넣기') } else 결과.push({ 말: '④ 가계부 단추 없음' })
// ✅ 판정 — 체크를 풀면 냉장고에서 빠져야 한다
const 셋 = 결과.find((x) => x.말.startsWith('③'))
console.log(셋 && !셋.냉장고.includes('대파') ? '✅ 체크 풀면 냉장고에서 빠진다' : '❌ 체크 풀어도 냉장고에 남는다')
await 찍('sim-3-식비넣음')
// ⑤ 같은 재료 또 담기(이미 냉장고에 있는 두부)
await 칸.fill('두부'); await 칸.press('Enter'); await p.waitForTimeout(250)
const 두부줄 = p.locator('div').filter({ hasText: /^두부$/ }).locator('.check-box').first()
if (await 두부줄.count()) { await 두부줄.click(); await 기록('⑤ 냉장고에 이미 있는 두부 또 사서 체크') }
// ⑥ 냉장고 칸
await p.locator('.bottom-nav .nav-item').filter({ hasText: '냉장고' }).first().click({ force: true }); await 안내치우기(); await p.waitForTimeout(900); await 찍('sim-4-냉장고')
const 냉글 = await p.locator('.pad').first().innerText(); console.log('냉장고 화면 글:', 냉글.replace(/\s+/g, ' ').slice(0, 600))
const 식 = p.locator('.segment .seg').filter({ hasText: '가계부' }).first(); await 식.click({ force: true }); await p.waitForTimeout(900); await 찍('sim-5-식비')
const 식글 = await p.locator('.pad').first().innerText(); console.log('식비 화면 글:', 식글.replace(/\s+/g, ' ').slice(0, 500))
await b.close(); srv.close(); process.exit(0)
