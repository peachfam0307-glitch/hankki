// ✂️ 꾸미기 화면 서랍 높이 확인판(2026-12-02 창업자 「폴드8 접은 화면에서 꾸미기칸이 짧아」) · node … <폴더> <이름> <폭> <높이>
// 실행: node scripts/_shot-홈겨울-1202.mjs <출력폴더> [이름]
import './_fresh.mjs'
import { chromium } from 'playwright'
import { readFileSync, mkdirSync } from 'node:fs'
import { createServer } from 'node:http'
import { extname, join } from 'node:path'
const OUT = process.argv[2]; const 이름 = process.argv[3] || 'home'
mkdirSync(OUT, { recursive: true })
const DIST = join(new URL('..', import.meta.url).pathname, 'dist')
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.json': 'application/json', '.woff2': 'font/woff2' }
const srv = createServer((q, s) => {
  let p = decodeURIComponent(q.url.split('?')[0]).replace(/^\/hankki/, ''); if (p === '/' || p === '') p = '/index.html'
  let body, type = MIME[extname(p)] || 'application/octet-stream'
  try { body = readFileSync(join(DIST, p)) } catch { body = readFileSync(join(DIST, 'index.html')); type = 'text/html' }
  s.writeHead(200, { 'content-type': type }); s.end(body)
})
await new Promise((r) => srv.listen(0, r))
const { SEED_COACH_SEEN } = await import('../src/coach.js')
const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' })
const ctx = await b.newContext({ viewport: { width: Number(process.argv[4] || 412), height: Number(process.argv[5] || 900) }, deviceScaleFactor: 2 })
await ctx.addInitScript(SEED_COACH_SEEN)
await ctx.addInitScript(() => { try { localStorage.setItem('hankki:onboarded', '1'); localStorage.setItem('hankki:news:off', '1') } catch {} })
const p = await ctx.newPage()
await p.goto(`http://127.0.0.1:${srv.address().port}/`, { waitUntil: 'networkidle' })
await p.waitForTimeout(2500)
for (let i = 0; i < 3; i++) { if (!(await p.locator('.sheet-mask').count())) break; await p.keyboard.press('Escape'); await p.waitForTimeout(350) }
// 꾸미기: 레시피 탭 → 첫 카드 → 「레시피 꾸미기」
await p.locator('.nav-item', { hasText: '레시피' }).first().click(); await p.waitForTimeout(900)
await p.evaluate(() => { const c = [...document.querySelectorAll('button, a')].find((x) => x.querySelector('img') && (x.innerText || '').trim().length > 1); c?.click() })
// 🎄 그릇 바꾸기 단추 뺌 확인판(2026-12-03) — 크리스마스 그릇 레시피 상세: 그림 = 크리스마스 그릇 · 「흰 그릇/크리스마스」 단추 없음
const 찾 = process.argv[6] || '두루치기'
await p.screenshot({ path: `${OUT}/${이름}-처음.png` }); console.log('nav', await p.locator('.nav-item').allInnerTexts())
await p.locator('.nav-item', { hasText: '레시피' }).first().click({ timeout: 60000 }); await p.waitForTimeout(1200)
const 눌렀나 = await p.evaluate((t) => { const c = [...document.querySelectorAll('button, a')].find((x) => (x.innerText || '').includes(t) && x.querySelector('img')); c?.click(); return !!c }, 찾)
await p.waitForTimeout(2500)
const 단추 = await p.locator('[aria-label="그릇 바꾸기"]').count()
const 그림 = await p.evaluate(() => [...document.images].map((i) => i.currentSrc).filter((s) => /ev\/xmas|stickers|n31/.test(s)).slice(0, 3))
console.log(JSON.stringify({ 찾, 눌렀나, 그릇바꾸기단추: 단추, 그림 }))
await p.screenshot({ path: `${OUT}/${이름}.png` })
await b.close(); srv.close()
