// 🏪 스토어 그림 v9 — 장보기 목록 · 가계부(식비) · 주부의 장바구니 · 요리모드 타이머(새 김치찌개) (창업자 2026-12-29 「우리장바구니+가계부+장보기, 레시피카드샘플도 다시만들어서 넣어보자」)
//   실행: OUT=폴더 SMOKE_CHROMIUM=… node scripts/_shot-스토어v9살림-1229.mjs
import './_fresh.mjs'
import { chromium } from 'playwright'
import { spawn } from 'node:child_process'
import { mkdirSync } from 'node:fs'
import { join } from 'node:path'
const OUT = process.env.OUT; mkdirSync(OUT, { recursive: true })
const { SEED_COACH_SEEN } = await import('../src/coach.js')
const PORT = 4399, srv = spawn('python3', ['-m', 'http.server', String(PORT), '--bind', '127.0.0.1', '--directory', 'dist'], { stdio: 'ignore' }); await new Promise((r) => setTimeout(r, 900))
const b = await chromium.launch(process.env.SMOKE_CHROMIUM ? { executablePath: process.env.SMOKE_CHROMIUM } : {})
const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, timezoneId: 'Asia/Seoul', locale: 'ko-KR', serviceWorkers: 'block' })
await ctx.clock.install({ time: new Date('2026-11-20T12:00:00+09:00') })
await ctx.addInitScript({ content: SEED_COACH_SEEN }); await ctx.addInitScript(() => { try { localStorage.setItem('hankki:onboarded', '1'); localStorage.setItem('hankki:news:off', '1'); localStorage.setItem('hankki:nudge:cloudgate', '1') } catch {} })
const 새 = async () => { const p = await ctx.newPage(); p.setDefaultTimeout(9000); await p.goto(`http://127.0.0.1:${PORT}/`, { waitUntil: 'networkidle' }); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(1300); return p }
let p = await 새(); await p.evaluate(() => {
  const s = JSON.parse(localStorage.getItem('hankki:v1')); const 줄 = [['2026-11-15', 'shop', 38400, '마트 장보기'], ['2026-11-16', 'out', 18000, '치킨 배달'], ['2026-11-17', 'shop', 12700, '시장 반찬거리'], ['2026-11-18', 'out', 9500, '점심 국밥'], ['2026-11-19', 'shop', 26800, '두부·대파·돼지고기'], ['2026-11-09', 'shop', 41000, ''], ['2026-11-11', 'out', 21000, '']]
  s.foodCost = 줄.map(([d, k, won, memo], i) => ({ id: 'seed' + i, d, k, won, memo })); s.foodBudget = { w: 150000, m: 600000 }; localStorage.setItem('hankki:v1', JSON.stringify(s)) })
await p.close(); p = await 새(); const 쉼 = (n) => p.waitForTimeout(n), 찍 = async (n) => { await p.screenshot({ path: join(OUT, n + '.png') }); console.log('📸', n) }
const 해 = async (이름, f) => { if (process.env.ONLY && !process.env.ONLY.includes(이름)) return; try { await f() } catch (e) { console.log('⛔', 이름, String(e.message).split('\n')[0]); await 찍(이름 + '-실패'); process.exitCode = 1 } }
await 해('장보기', async () => { await p.locator('.bottom-nav .nav-item').filter({ hasText: '장보기' }).first().click(); await 쉼(1000)
  const 칸 = p.locator('input[aria-label="살 재료 적기"]').first(); for (const t of ['해물가루육수', '들기름', '대파 2480', '양파 3200', '신김치', '돼지고기 6900', '두부 1910']) { await 칸.fill(t); await 칸.press('Enter'); await 쉼(300) } await p.evaluate(() => document.activeElement?.blur()); await 쉼(1800); const 괜 = p.getByRole('button', { name: '괜찮아요' }); if (await 괜.count()) { await 괜.first().click(); await 쉼(700) } await 찍('장보기'); console.log('칸', await p.locator('.segment .seg, [role=tab]').allInnerTexts()) })
await 해('식비', async () => { await p.locator('.bottom-nav .nav-item').filter({ hasText: '냉장고' }).first().click(); await 쉼(900); await p.locator('.seg').filter({ hasText: '가계부' }).first().click(); await 쉼(1200); await 찍('식비') })
await 해('장바구니', async () => { await p.locator('.bottom-nav .nav-item').filter({ hasText: '장보기' }).first().click(); await 쉼(900); await p.locator('[data-coach="curation"]').evaluate((e) => { let s = e; while (s && !(s.scrollHeight > s.clientHeight + 20 && /auto|scroll/.test(getComputedStyle(s).overflowY))) s = s.parentElement; (s || document.scrollingElement).scrollTop += e.getBoundingClientRect().top - 12 }); await 쉼(900); await 찍('장바구니') })
await p.close(); p = await 새()
// 🔖 해볼 것(모자) · 최애(하트) — 앱에서 진짜로 꽂는다(한 번 = 모자 · 두 번 = 하트)
await 해('북마크', async () => { await p.locator('button[aria-label="검색"]').first().evaluate((e) => e.click()); await 쉼(800); const 칸 = p.locator('.searchbar input').last()
  for (const [t, n] of [['돼지고기 김치찌개', 2], ['소고기 규동', 1], ['마파두부', 1], ['해물누룽지탕', 2], ['순두부찌개', 1], ['항정살간장조림', 2]]) { await 칸.fill(t); await 쉼(600); const d = p.locator('.fav-dot').last(); for (let i = 0; i < n; i++) { await d.click(); await 쉼(350) } }
  await 쉼(2600); await p.getByRole('button', { name: /^레시피$/ }).last().click(); await 쉼(1000); await 찍('레시피탭'); console.log('칩', (await p.locator('.chip').allInnerTexts()).slice(0, 8)); await p.getByRole('button', { name: /^최애/ }).first().click(); await 쉼(1000); await 찍('최애'); const h = p.getByRole('button', { name: /^해볼/ }).first(); if (await h.count()) { await h.click(); await 쉼(1000); await 찍('해볼것') } })
await p.close(); p = await 새()
await 해('요리모드', async () => { await p.locator('button[aria-label="검색"]').first().evaluate((e) => e.click()); await 쉼(800); await p.locator('.searchbar input').last().fill('돼지고기 김치찌개'); await 쉼(1000); await p.locator('.grid-card').first().click(); await 쉼(1500); await p.locator('[data-coach="cook"]').click(); await 쉼(900)
  for (let i = 0; i < 12 && !/끓어오르면/.test(await p.locator('.cook-steptext').first().innerText().catch(() => '')); i++) { await p.locator('.cook-navbtn').filter({ hasText: /시작 →|다음 →/ }).first().click(); await 쉼(400) }
  await p.getByRole('button', { name: /타이머 맞추기/ }).first().click(); await 쉼(900); await p.getByRole('button', { name: /^15분$/ }).first().click(); await 쉼(1300); const 닫 = p.locator('.sheet-mask .sheet').getByRole('button', { name: '닫기' }).first(); if (await 닫.count()) await 닫.click(); await 쉼(1600); await 찍('요리모드') })
await b.close(); srv.kill()
