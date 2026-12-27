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
const OUT = process.env.OUT || process.env.OUT || '/home/user/hankki/hankki/design/promo/눈전릴스-2701/앱화면'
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
await ctx.clock.install({ time: new Date('2027-01-15T17:00:00+09:00') })
await ctx.addInitScript(SEED_COACH_SEEN); await 문닫기(ctx)
const p = await ctx.newPage()
const 쉼 = (ms) => p.waitForTimeout(ms)
const 찍 = async (이름, pg = p) => { await pg.screenshot({ path: join(OUT, 이름 + '.png') }); console.log('  📸', 이름) }
const 탭 = async (글자) => { await p.locator('.bottom-nav .nav-item').filter({ hasText: 글자 }).first().click(); await 쉼(1100) }
const 맨위 = () => p.evaluate(() => { document.querySelectorAll('*').forEach((e) => { if (e.scrollHeight > e.clientHeight + 4) e.scrollTop = 0 }); window.scrollTo(0, 0) })
const 보이게 = async (loc, block = 'center') => { await loc.evaluate((el, block) => el.scrollIntoView({ block }), block); await 쉼(500) }

await p.goto(URL0, { waitUntil: 'networkidle' }); await p.evaluate(() => document.fonts.ready); await 쉼(900)

// 🎬 1/15 눈 오는 날 전 — 냉장고에 김치·대패삼겹살을 넣으면 「한끼 추천」에 김치전이 뜨나
await 탭('냉장고'); await 맨위(); await 쉼(900); await 찍('_냉장고-처음')
console.log('  시트 글:', (await p.locator('.sheet').first().innerText().catch(() => '없음')).replace(/\s+/g, ' ').slice(0, 200))
for (const 이름 of ['김치', '대패삼겹살', '부침가루']) {
  await p.getByRole('button', { name: /재료 담기/ }).first().click(); await 쉼(700)
  await p.locator('input[placeholder^="재료 이름"]').first().fill(이름); await 쉼(300)
  await p.getByRole('button', { name: '넣기', exact: true }).last().click(); await 쉼(900)
  if (await p.locator('.sheet-mask').count()) { await 찍('_담기후-' + 이름); console.log('  담기 뒤 남은 창:', (await p.locator('.sheet-mask').first().innerText()).replace(/\s+/g, ' ').slice(0, 160)); const 괜 = p.getByRole('button', { name: '괜찮아요' }); if (await 괜.count()) await 괜.first().click(); else await p.keyboard.press('Escape'); await 쉼(700) }
}
await 맨위(); await 쉼(800); await 찍('i-냉장고-추천')
const 글 = await p.locator('.pantry-reco').first().innerText().catch(() => '')
console.log('  추천칸 글:', 글.replace(/\s+/g, ' ').slice(0, 300))
const 전 = p.locator('.pantry-reco').getByText(/김치전/).first()
if (await 전.count()) { await 전.click(); await 쉼(1500); await 찍('j-김치전-레시피') } else console.log('  ⛔ 추천에 김치전 없음')
// 1/22 포차 — 국물 떡볶이 레시피 → 요리모드
await p.goto(URL0, { waitUntil: 'networkidle' }); await 쉼(1000)
await 탭('홈'); await 쉼(600); { const 괜 = p.getByRole('button', { name: '괜찮아요' }); if (await 괜.count()) { await 괜.first().click(); await 쉼(500) } }
await p.locator('button[aria-label="검색"]').first().click(); await 쉼(900)
const 칸 = p.locator('input[placeholder*="요리 이름"], input[placeholder*="검색어"]').first()
if (await 칸.count()) { await 칸.fill('국물 떡볶이'); await 쉼(1200); await p.getByText('국물 떡볶이').nth(1).click().catch(async () => p.getByText('국물 떡볶이').first().click()); await 쉼(1500); await 찍('k-국물떡볶이-레시피')
  const 모드 = p.getByRole('button', { name: /요리모드/ }).first(); if (await 모드.count()) { await 모드.click(); await 쉼(1500); await 찍('l-요리모드') } }
else console.log('  ⛔ 검색칸 없음')
await b.close(); srv.close(); console.log('✅', OUT)
