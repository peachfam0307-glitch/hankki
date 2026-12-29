// 📱 올해의 한끼 릴스 — ① 김치찌개 레시피 화면(책갈피 자리) ② 하트 꽂은 뒤 ③ 레시피 탭 「최애」 목록 (창업자 2026-12-29 09:19 「이대로 만들어」)
import './_fresh.mjs'
import { chromium } from 'playwright'
import { spawn } from 'node:child_process'
import { mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
const OUT = process.env.OUT || '/home/user/hankki/hankki/design/promo/올해의한끼릴스-2612/화면'; mkdirSync(OUT, { recursive: true })
const { SEED_COACH_SEEN } = await import('../src/coach.js')
const PORT = 4387, srv = spawn('python3', ['-m', 'http.server', String(PORT), '--bind', '127.0.0.1', '--directory', 'dist'], { stdio: 'ignore' }); await new Promise((r) => setTimeout(r, 900))
const b = await chromium.launch(process.env.SMOKE_CHROMIUM ? { executablePath: process.env.SMOKE_CHROMIUM } : {})
const W = 390, H = 780, ctx = await b.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 3, timezoneId: 'Asia/Seoul', locale: 'ko-KR' })
await ctx.clock.install({ time: new Date('2026-12-30T18:00:00+09:00') })
await ctx.addInitScript({ content: SEED_COACH_SEEN }); await ctx.addInitScript(() => { try { localStorage.setItem('hankki:onboarded', '1'); localStorage.setItem('hankki:news:off', '1') } catch {} })
const p = await ctx.newPage(); p.setDefaultTimeout(9000); const 쉼 = (n) => p.waitForTimeout(n), 곳 = {}
const 적 = async (n, l) => { const r = await l.boundingBox(); 곳[n] = [r.x / W, r.y / H, r.width / W, r.height / H] }, 찍 = (n) => p.screenshot({ path: join(OUT, n + '.png') })
await p.goto(`http://127.0.0.1:${PORT}/`, { waitUntil: 'networkidle' }); await p.evaluate(() => document.fonts.ready); await 쉼(1200)
const g = p.getByRole('button', { name: /^(괜찮아요|닫기|확인|나중에)$/ }); if (await g.count()) { await g.first().click().catch(() => {}); await 쉼(400) }
await p.locator('button[aria-label="검색"]').first().click(); await 쉼(700)
const 칸 = p.locator('.searchbar input').last(), 카드 = (t) => p.locator('div').filter({ has: p.locator('.grid-card .name', { hasText: new RegExp('^' + t) }) }).locator('.fav-dot').last()
// 앱에서 진짜로 하트를 꽂는다(모자 → 하트 = 두 번)
const 목록 = ['돼지고기 김치찌개', '소고기 규동', '스키야키', '국물 떡볶이', '간장버터 달걀밥', '매운 소갈비찜']
for (const t of 목록) { await 칸.fill(t); await 쉼(500); const d = 카드(t); if (t === 목록[0]) { await 적('꽂이', d); await 찍('찾은것') } await d.click(); await 쉼(250); if (t === 목록[0]) { await 쉼(2600); await 찍('모자') }; await d.click(); await 쉼(400); if (t === 목록[0]) { await 쉼(2600); await 찍('하트') } }
await 쉼(2600); await p.getByRole('button', { name: /^레시피$/ }).last().click(); await 쉼(1000); await 찍('레시피탭')
const 칩 = p.getByRole('button', { name: /^최애/ }).first(); await 적('최애칩', 칩); await 칩.click(); await 쉼(1200); await 찍('최애목록')
writeFileSync(join(OUT, '누를곳.json'), JSON.stringify(곳)); console.log(곳); await b.close(); srv.kill()
