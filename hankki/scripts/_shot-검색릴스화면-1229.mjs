// 📱 검색 릴스 화면 — ① 홈(돋보기 자리) ② 「양파」 결과 긴 그림 ③ 테마별 첫 화면 긴 그림(누를 자리) ④ 「초스피드」 결과 긴 그림 (창업자 2026-12-29 「재료로 찾기랑 카테고리 보여주는 것도 같이 넣자」→「이대로 만들어」)
import './_fresh.mjs'
import { chromium } from 'playwright'
import { spawn } from 'node:child_process'
import { mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
const OUT = process.env.OUT || '/home/user/hankki/hankki/design/promo/검색릴스-2701/화면'; mkdirSync(OUT, { recursive: true })
const { SEED_COACH_SEEN } = await import('../src/coach.js')
const PORT = 4386, srv = spawn('python3', ['-m', 'http.server', String(PORT), '--bind', '127.0.0.1', '--directory', 'dist'], { stdio: 'ignore' }); await new Promise((r) => setTimeout(r, 900))
const b = await chromium.launch(process.env.SMOKE_CHROMIUM ? { executablePath: process.env.SMOKE_CHROMIUM } : {})
const W = 390, H = 780
const 열 = async (h) => { const ctx = await b.newContext({ viewport: { width: W, height: h }, deviceScaleFactor: 3, timezoneId: 'Asia/Seoul', locale: 'ko-KR' }); await ctx.clock.install({ time: new Date('2027-01-05T18:00:00+09:00') })
  await ctx.addInitScript({ content: SEED_COACH_SEEN }); await ctx.addInitScript(() => { try { localStorage.setItem('hankki:onboarded', '1'); localStorage.setItem('hankki:news:off', '1') } catch {} })
  const p = await ctx.newPage(); p.setDefaultTimeout(12000); await p.goto(`http://127.0.0.1:${PORT}/`, { waitUntil: 'networkidle' }); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(1200)
  const g = p.getByRole('button', { name: /^(괜찮아요|닫기|확인|나중에)$/ }); if (await g.count()) { await g.first().click().catch(() => {}); await p.waitForTimeout(400) } return p }
const 곳 = {}, 적 = async (n, loc, h) => { const r = await loc.boundingBox(); 곳[n] = [r.x / W, r.y / h, r.width / W, r.height / h] }
const 돋 = (p) => p.locator('button[aria-label="검색"]').first(), 칸 = (p) => p.locator('.searchbar input').last()
{ const p = await 열(H); await 적('홈', 돋(p), H); await p.screenshot({ path: join(OUT, '홈.png') }); await 돋(p).click(); await p.waitForTimeout(900); await 적('칸', 칸(p), H); await p.screenshot({ path: join(OUT, '검색.png') })
  for (const [i, w] of ['ㅇ', '야', '양', '양파'].entries()) { await 칸(p).fill(w); await p.waitForTimeout(900); await p.screenshot({ path: join(OUT, `친-${i + 1}.png`) }) } await p.context().close() }
const L = 2600
{ const p = await 열(L); await 돋(p).click(); await p.waitForTimeout(900); await 적('초스피드', p.locator('button').filter({ hasText: /^초스피드/ }).first(), L); await p.screenshot({ path: join(OUT, '테마-긴.png') })
  await p.locator('button').filter({ hasText: /^초스피드/ }).first().click(); await p.waitForTimeout(1500); await p.screenshot({ path: join(OUT, '초스피드-긴.png') })
  await 칸(p).fill('양파'); await p.waitForTimeout(1800); await p.screenshot({ path: join(OUT, '양파-긴.png') }); console.log(await p.evaluate(() => [...document.querySelectorAll('.t-sub')].map((e) => e.textContent).filter((x) => /검색 결과/.test(x)))) }
writeFileSync(join(OUT, '누를곳.json'), JSON.stringify(곳)); console.log(곳); await b.close(); srv.kill()
