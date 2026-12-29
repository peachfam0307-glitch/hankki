// 🏪 스토어 그림 v9 앞 세 장에 쓸 앱 화면 — 홈(이번 주 재료) · 레시피 목록 · 양파 검색 (창업자 2026-12-29 「스토어그림에서 매주 레시피가 올라온다는 이미지가 없어」)
//   실행: OUT=폴더 ON=2027-01-04 SMOKE_CHROMIUM=… node scripts/_shot-스토어v9-1229.mjs
import './_fresh.mjs'
import { chromium } from 'playwright'
import { spawn } from 'node:child_process'
import { mkdirSync } from 'node:fs'
import { join } from 'node:path'
const OUT = process.env.OUT; mkdirSync(OUT, { recursive: true })
const { SEED_COACH_SEEN } = await import('../src/coach.js')
const PORT = 4391, srv = spawn('python3', ['-m', 'http.server', String(PORT), '--bind', '127.0.0.1', '--directory', 'dist'], { stdio: 'ignore' }); await new Promise((r) => setTimeout(r, 900))
const b = await chromium.launch(process.env.SMOKE_CHROMIUM ? { executablePath: process.env.SMOKE_CHROMIUM } : {})
for (const 날 of (process.env.ON || '2027-01-04').split(',')) {
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, timezoneId: 'Asia/Seoul', locale: 'ko-KR', serviceWorkers: 'block' })
  await ctx.clock.install({ time: new Date(날 + 'T12:00:00+09:00') })
  await ctx.addInitScript({ content: SEED_COACH_SEEN }); await ctx.addInitScript(() => { try { localStorage.setItem('hankki:onboarded', '1'); localStorage.setItem('hankki:news:off', '1') } catch {} })
  const p = await ctx.newPage(); p.setDefaultTimeout(9000); const 쉼 = (n) => p.waitForTimeout(n), 찍 = (n) => p.screenshot({ path: join(OUT, `${날}-${n}.png`) })
  await p.goto(`http://127.0.0.1:${PORT}/`, { waitUntil: 'networkidle' }); await p.evaluate(() => document.fonts.ready); await 쉼(1500)
  await 찍('홈')
  await p.getByText('이번 주 재료').first().evaluate((e) => { let s = e; while (s && !(s.scrollHeight > s.clientHeight + 20 && /auto|scroll/.test(getComputedStyle(s).overflowY))) s = s.parentElement; const y = e.getBoundingClientRect().top; (s || document.scrollingElement).scrollTop += y - 96 }); await 쉼(700); await 찍('이번주')
  await p.locator('button[aria-label="검색"]').first().evaluate((e) => e.click()); await 쉼(900)
  await p.locator('.searchbar input').last().fill('두부'); await 쉼(1300); await 찍('두부')   // 창업자 19:33 「두부를 치는 걸로 하자.」
  await ctx.close()
}
await b.close(); srv.kill()
