// 🔍 검색 화면 단추·흔한 말을 «실제로» 눌러 결과 수를 센다 — 재기만(앱 안 고침) · 2026-12-29
import './_fresh.mjs'
import { chromium } from 'playwright'
import { readFileSync } from 'node:fs'
import { createServer } from 'node:http'
import { extname, join } from 'node:path'
const DIST = join(new URL('..', import.meta.url).pathname, 'dist'), OUT = process.env.OUT || '/tmp'
const M = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.json': 'application/json', '.woff2': 'font/woff2' }
const srv = createServer((q, s) => { let p = decodeURIComponent(q.url.split('?')[0]).replace(/^\/hankki/, ''); if (p === '/' || !p) p = '/index.html'; let b, t = M[extname(p)] || 'application/octet-stream'; try { b = readFileSync(join(DIST, p)) } catch { b = readFileSync(join(DIST, 'index.html')); t = 'text/html' } s.writeHead(200, { 'content-type': t }); s.end(b) })
await new Promise((r) => srv.listen(4533, r))
const { SEED_COACH_SEEN } = await import('./_coach.mjs').catch(() => ({}))
const b = await chromium.launch(process.env.SMOKE_CHROMIUM ? { executablePath: process.env.SMOKE_CHROMIUM } : {})
const c = await b.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: 'block' })
await c.addInitScript(() => { localStorage.setItem('hankki:onboarded', '1') })
if (typeof SEED_COACH_SEEN === 'string') await c.addInitScript(SEED_COACH_SEEN); else if (typeof SEED_COACH_SEEN === 'function') await c.addInitScript(SEED_COACH_SEEN)
const p = await c.newPage()
await p.goto('http://localhost:4533/hankki/'); await p.waitForTimeout(2500)
await p.screenshot({ path: OUT + '/홈.png' })
await p.locator('[aria-label="검색"]').first().evaluate((e) => e.click()); await p.waitForTimeout(1200)
if (!(await p.locator('.searchbar').count())) { console.log('검색칸 못 찾음', await p.evaluate(() => document.body.innerText.slice(0, 300))); process.exit(1) }
const 입력 = p.locator('.searchbar input').last()
await p.screenshot({ path: OUT + '/검색.png', fullPage: true })
const 이름 = await p.evaluate(() => ({ 인기: [...document.querySelectorAll('button.pill')].map((e) => e.textContent.trim()), 태그: [...document.querySelectorAll('button.tag')].map((e) => e.textContent.replace('#', '').trim()), 재료: [...document.querySelectorAll('.emoji-tile')].map((e) => e.parentElement.textContent.trim()) }))
이름.직접 = ['시금치', '카레', '김치 볶음밥', '순두부 찌개', '제육 볶음', '간장 계란밥', '밑반찬', '참치', '양파', '굴', '우동', '고추장', '김치 짜글이', '훠궈', '배', '감자 양파', '김치찌게', '달걀찜']
for (const [k, ws] of Object.entries(이름)) for (const w of ws) {
  await 입력.fill(w); await p.waitForTimeout(150)
  const t = await p.evaluate(() => [...document.querySelectorAll('.t-sub')].map((e) => e.textContent).find((x) => x.includes('검색 결과')))
  console.log(k, '|', t); if (['굴', '김치 짜글이', '훠궈', '양파', '배', '감자 양파'].includes(w)) await p.screenshot({ path: OUT + '/' + w.replace(' ', '') + '.png', fullPage: false }); if (w === '닭고기') await p.screenshot({ path: OUT + '/닭고기.png' })
}
await b.close(); srv.close()
