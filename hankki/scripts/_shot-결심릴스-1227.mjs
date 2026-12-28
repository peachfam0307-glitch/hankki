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
const OUT = process.env.OUT || '/home/user/hankki/hankki/design/promo/결심릴스-2701/앱화면'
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
await ctx.clock.install({ time: new Date('2027-01-04T18:00:00+09:00') })
await ctx.addInitScript(SEED_COACH_SEEN); await 문닫기(ctx)
const p = await ctx.newPage()
const 쉼 = (ms) => p.waitForTimeout(ms)
const 찍 = async (이름, pg = p) => { await pg.screenshot({ path: join(OUT, 이름 + '.png') }); console.log('  📸', 이름) }
const 탭 = async (글자) => { await p.locator('.bottom-nav .nav-item').filter({ hasText: 글자 }).first().click(); await 쉼(1100) }
const 맨위 = () => p.evaluate(() => { document.querySelectorAll('*').forEach((e) => { if (e.scrollHeight > e.clientHeight + 4) e.scrollTop = 0 }); window.scrollTo(0, 0) })
const 보이게 = async (loc, block = 'center') => { await loc.evaluate((el, block) => el.scrollIntoView({ block }), block); await 쉼(500) }

await p.goto(URL0, { waitUntil: 'networkidle' }); await p.evaluate(() => document.fonts.ready); await 쉼(900)

// 🎬 결심 릴스(1/8) — ① 1/4 홈 「이번 주 재료」 ② 1월 여러 날 「만들었어요」 → 일기 달력 1월이 채워짐
await 탭('홈'); await 맨위(); await 쉼(1000)
const 주칸 = p.locator('.week-pair').first()
if (await 주칸.count()) { await 보이게(주칸, 'start'); await p.evaluate(() => window.scrollBy(0, -140)); await 쉼(600); await 찍('g-홈-이번주재료-0104') }
const 날들 = [4, 5, 6, 8, 9, 11, 12, 13, 15, 16, 18, 19, 20, 22]
for (const 날 of 날들) {
  await p.clock.setSystemTime(new Date(`2027-01-${String(날).padStart(2, '0')}T19:00:00+09:00`))
  await p.goto(URL0, { waitUntil: 'networkidle' }); await 쉼(900)
  await 탭('홈'); await 맨위(); await 쉼(500)
  const 카드 = p.locator('.week-pair img, .week-pair [role="button"], .week-pair button').nth(날 % 4)
  if (!(await 카드.count())) { console.log('  카드 없음', 날); continue }
  await 보이게(카드); await 카드.click(); await 쉼(1200)
  const 만듦 = p.getByRole('button', { name: /만들었어요/ }).first()
  if (await 만듦.count()) { await 만듦.click(); await 쉼(900); const 나중 = p.getByRole('button', { name: '나중에' }); if (await 나중.count()) await 나중.first().click() }
  else console.log('  만들었어요 없음', 날)
}
await p.clock.setSystemTime(new Date('2027-01-22T21:00:00+09:00'))
await p.goto(URL0, { waitUntil: 'networkidle' }); await 쉼(1200)
await 탭('일기'); await 맨위(); await 쉼(1000)
const 달력 = p.locator('[data-coach="cal"]').first()
await 보이게(달력, 'start'); await 찍('h-달력-1월-채움')
await b.close(); srv.close(); console.log('✅', OUT)
