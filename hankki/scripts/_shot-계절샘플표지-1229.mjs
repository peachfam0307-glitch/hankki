// 🎨 계절별 꾸밈 샘플 표지 여섯 — 스토어 그림 3번에 한데 모으기 (창업자 2026-12-29 「우리지금까지 만든 계절별 샘플들있자나 그거를 한데 다 모아좋으면」)
//   실행: OUT=폴더 SMOKE_CHROMIUM=… node scripts/_shot-계절샘플표지-1229.mjs
import './_fresh.mjs'
import { chromium } from 'playwright'
import { spawn } from 'node:child_process'
import { mkdirSync } from 'node:fs'
import { join } from 'node:path'
const OUT = process.env.OUT; mkdirSync(OUT, { recursive: true })
const { SEED_COACH_SEEN } = await import('../src/coach.js')
const PORT = 4393, srv = spawn('python3', ['-m', 'http.server', String(PORT), '--bind', '127.0.0.1', '--directory', 'dist'], { stdio: 'ignore' }); await new Promise((r) => setTimeout(r, 900))
const b = await chromium.launch(process.env.SMOKE_CHROMIUM ? { executablePath: process.env.SMOKE_CHROMIUM } : {})
const 여섯 = [['여름', '콩국수', '2026-11-09'], ['가을', '꽃게탕', '2026-11-09'], ['핼러윈', '통단호박 크림스프', '2026-10-28'], ['크리스마스', '스키야키', '2026-12-20'], ['크리스마스2', '어묵탕', '2026-12-20'], ['새해', '굴 매생이 떡국', '2027-01-02']]
await Promise.all(여섯.map(async ([이름, 편, 날]) => {
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, timezoneId: 'Asia/Seoul', locale: 'ko-KR', serviceWorkers: 'block' })
  await ctx.clock.install({ time: new Date(날 + 'T12:00:00+09:00') })
  await ctx.addInitScript({ content: SEED_COACH_SEEN }); await ctx.addInitScript(() => { try { localStorage.setItem('hankki:onboarded', '1'); localStorage.setItem('hankki:news:off', '1') } catch {} })
  const p = await ctx.newPage(); p.setDefaultTimeout(15000); const 쉼 = (n) => p.waitForTimeout(n)
  try {
    await p.goto(`http://127.0.0.1:${PORT}/`, { waitUntil: 'networkidle' }); await p.evaluate(() => document.fonts.ready); await 쉼(1200)
    await p.locator('button[aria-label="검색"]').first().evaluate((e) => e.click()); await 쉼(800)
    await p.locator('.searchbar input').last().fill(편); await 쉼(1200)
    await p.locator('.grid-card').filter({ hasText: 편 }).first().click(); await 쉼(2500)
    const 단 = await p.locator('[data-coach="decor"]').first().boundingBox()
    await p.screenshot({ path: join(OUT, 이름 + '.png'), clip: { x: 0, y: 56, width: 390, height: Math.max(200, 단.y - 64) } }); console.log('📸', 이름, 편, 단.y)
  } catch (e) { console.log('⛔', 이름, String(e.message).split('\n')[0]); await p.screenshot({ path: join(OUT, 이름 + '-실패.png') }); process.exitCode = 1 }
  await ctx.close()
}))
await b.close(); srv.kill()
