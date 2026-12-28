// 📸📔 소소 기능 캐러셀 3편 「기록은 내 것」 앱 화면 재료 (2026-09-07)
//
// 📮 창업자 20:13 확정 묶음 ② = 제철 · 우리집 · SNS 영상칩 · 다른 추천 · 자주 해먹는 · 검색/폴더/북마크
// 📮 창업자 23:50 = *"패드 되는 것도 한 줄 넣어줘"* → 패드(820×1180) 홈도 한 장 찍는다
//
// ⭐ 재료는 «UI 로» 넣는다 — 「만들었어요」를 눌러 cooked 를 쌓아야 「자주 해먹는 요리」 줄이 뜬다.
// ⭐ 규칙 21 — 찍고 «열어 보고» 판정한다.
//
// 실행: cd /home/user/hankki/hankki && SMOKE_CHROMIUM=/opt/pw-browsers/chromium-1194/chrome-linux/chrome node scripts/_shot-소소기록-0907.mjs
import './_fresh.mjs'
import { chromium } from 'playwright'
import { readFileSync, mkdirSync } from 'node:fs'
import { createServer } from 'node:http'
import { extname, join } from 'node:path'

const ROOT = new URL('..', import.meta.url).pathname
const DIST = join(ROOT, 'dist')
const OUT = process.env.OUT || '/home/user/hankki/hankki/design/promo/손꽁꽁릴스-2701/앱화면'
mkdirSync(OUT, { recursive: true })
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.json': 'application/json', '.woff2': 'font/woff2' }
const srv = createServer((q, s) => {
  let p = decodeURIComponent(q.url.split('?')[0]).replace(/^\/hankki/, ''); if (p === '/' || p === '') p = '/index.html'
  let body, type = MIME[extname(p)] || 'application/octet-stream'
  try { body = readFileSync(join(DIST, p)) } catch { body = readFileSync(join(DIST, 'index.html')); type = 'text/html' }
  s.writeHead(200, { 'content-type': type }); s.end(body)
})
await new Promise((r) => srv.listen(4432, r))
const URL0 = 'http://127.0.0.1:4432/hankki/'

const { SEED_COACH_SEEN } = await import('../src/coach.js')
const b = await chromium.launch(process.env.SMOKE_CHROMIUM ? { executablePath: process.env.SMOKE_CHROMIUM } : {})
const 문닫기 = (ctx) => ctx.addInitScript(() => { try { localStorage.setItem('hankki:onboarded', '1'); localStorage.setItem('hankki:news:off', '1') } catch {} })
const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 3 })
await ctx.clock.install({ time: new Date('2027-01-29T18:00:00+09:00') })
await ctx.addInitScript(SEED_COACH_SEEN); await 문닫기(ctx)
const p = await ctx.newPage()
const 쉼 = (ms) => p.waitForTimeout(ms)
const 찍 = async (이름, pg = p) => { await pg.screenshot({ path: join(OUT, 이름 + '.png') }); console.log('  📸', 이름) }
const 탭 = async (글자) => { await p.locator('.bottom-nav .nav-item').filter({ hasText: 글자 }).first().click(); await 쉼(1100) }
const 맨위 = () => p.evaluate(() => { document.querySelectorAll('*').forEach((e) => { if (e.scrollHeight > e.clientHeight + 4) e.scrollTop = 0 }); window.scrollTo(0, 0) })
const 보이게 = async (loc, block = 'center') => { await loc.evaluate((el, block) => el.scrollIntoView({ block }), block); await 쉼(500) }

await p.goto(URL0, { waitUntil: 'networkidle' }); await p.evaluate(() => document.fonts.ready); await 쉼(900)

// 🎬 1/29 손이 꽁꽁 — 들깨수제비 레시피 → 「재료 장보기 담기」 → 장보기 탭
const 괜찮 = async () => { const 괜 = p.getByRole('button', { name: '괜찮아요' }); if (await 괜.count()) { await 괜.first().click(); await 쉼(500) } }
await 탭('홈'); await 쉼(600); await 괜찮()
await p.locator('button[aria-label="검색"]').first().click(); await 쉼(900)
await p.locator('input[placeholder*="요리 이름"], input[placeholder*="검색어"]').first().fill('들깨수제비'); await 쉼(1200)
await p.getByText('들깨수제비').nth(1).click().catch(async () => p.getByText('들깨수제비').first().click()); await 쉼(1500)
await 찍('m-들깨수제비-레시피')
const 칸들 = p.locator('button[aria-pressed]').filter({ hasText: /(수제비|감자|양파|버섯|들깻가루|육수|마늘)/ })
const 수 = Math.min(await 칸들.count(), 7)
for (let i = 0; i < 수; i++) { await 칸들.nth(i).scrollIntoViewIfNeeded(); await 칸들.nth(i).click(); await 쉼(150) }
console.log('  체크한 재료', 수)
const 담 = p.locator('[data-coach="shop"]').first()
await 보이게(담); await 찍('n-장보기담기-단추'); await 담.click(); await 쉼(1200); await 괜찮(); await 찍('o-담은뒤')
await p.goto(URL0, { waitUntil: 'networkidle' }); await 쉼(1000); await 괜찮()
await 탭('장보기'); await 맨위(); await 쉼(1000); await 괜찮(); await 찍('p-장보기-목록')
await b.close(); srv.close(); console.log('✅', OUT)
