// 💌 「말 대신 카드」 — 카드 보내는 길 세 화면 (창업자 2026-12-28 07:32 「레시피카드보내기 넣는 것도 들어가면 어때?」)
//   ① 레시피 화면 「레시피 공유」 ② 「랜덤 카드 뽑기」 ③ 카드 뜬 화면 「보내기」 · 누를 자리는 재서 누를곳.json 에 적는다(눈대중 X)
import './_fresh.mjs'
import { chromium } from 'playwright'
import { spawn } from 'node:child_process'
import { mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
const OUT = process.env.OUT || '/home/user/hankki/hankki/design/promo/말대신카드-2702/보내기'; mkdirSync(OUT, { recursive: true })
const { SEED_COACH_SEEN } = await import('../src/coach.js')
const PORT = 4381, srv = spawn('python3', ['-m', 'http.server', String(PORT), '--bind', '127.0.0.1', '--directory', 'dist'], { stdio: 'ignore' }); await new Promise((r) => setTimeout(r, 900))
const b = await chromium.launch(process.env.SMOKE_CHROMIUM ? { executablePath: process.env.SMOKE_CHROMIUM } : {})
const W = 390, H = 780
const ctx = await b.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 3, timezoneId: 'Asia/Seoul', locale: 'ko-KR' })
await ctx.clock.install({ time: new Date('2027-01-04T18:00:00+09:00') })
await ctx.addInitScript({ content: SEED_COACH_SEEN }); await ctx.addInitScript(() => { try { localStorage.setItem('hankki:onboarded', '1'); localStorage.setItem('hankki:news:off', '1') } catch {} })
const p = await ctx.newPage(), 쉼 = (ms) => p.waitForTimeout(ms); p.setDefaultTimeout(12000)
const 곳 = {}, 찍 = async (n, loc) => { const r = await loc.boundingBox(); 곳[n] = [r.x / W, r.y / H, r.width / W, r.height / H]; await p.screenshot({ path: join(OUT, n + '.png') }); console.log('📸', n, 곳[n].map((x) => x.toFixed(3)).join(' ')) }
await p.goto(`http://127.0.0.1:${PORT}/?card=panel`, { waitUntil: 'networkidle' }); await p.evaluate(() => document.fonts.ready); await 쉼(1000)
const g = p.getByRole('button', { name: /^(괜찮아요|닫기|확인|나중에)$/ }); if (await g.count()) { await g.first().click().catch(() => {}); await 쉼(400) }
await p.locator('button[aria-label="검색"]').first().click(); await 쉼(600)
await p.locator('input[placeholder*="요리 이름"], input[placeholder*="검색어"]').first().fill('10분 쌀수제비'); await 쉼(1000)
await p.getByText('10분 쌀수제비', { exact: true }).last().click(); await 쉼(1500)
const 공유 = p.getByRole('button', { name: '친구와 레시피 공유하기' }).first(); await 찍('1', 공유); await 공유.click(); await 쉼(700)
const 뽑 = p.locator('button').filter({ hasText: '랜덤 카드 뽑기' }).first(); await 찍('2', 뽑); await 뽑.click(); await 쉼(1800)
const 다시 = p.getByRole('button', { name: /다시 뽑기/ }).first(), 칸 = p.getByRole('button', { name: '① 카드' }).locator('xpath=../preceding-sibling::div[1]')
for (let i = 0; i < 250 && !(await 칸.evaluate((el, c) => [...el.querySelectorAll('img')].some((x) => x.src.includes(c)), process.env.CUT || 'win_kkobi')); i++) { await 다시.click(); await 쉼(60) }
await 쉼(900); await 찍('3', p.getByRole('button', { name: /공유|보내기/ }).filter({ hasNotText: '레시피도' }).last())
writeFileSync(join(OUT, '누를곳.json'), JSON.stringify(곳)); await b.close(); srv.kill()
