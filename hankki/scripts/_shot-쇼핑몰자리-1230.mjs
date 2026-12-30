// 🛍 쇼핑몰 바로가기가 장보기·상세 화면에서 «몇 번 내려야» 보이나 — 자리(px)와 통째 캡처 (node … <폴더>)
import './_fresh.mjs'
import { chromium } from 'playwright'
import { readFileSync } from 'node:fs'
import { createServer } from 'node:http'
import { extname, join } from 'node:path'
const OUT = process.argv[2], DIST = join(new URL('..', import.meta.url).pathname, 'dist')
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.json': 'application/json', '.woff2': 'font/woff2' }
const srv = createServer((q, s) => { let p = decodeURIComponent(q.url.split('?')[0]).replace(/^\/hankki/, ''); if (p === '/' || !p) p = '/index.html'
  let body, type = MIME[extname(p)] || 'application/octet-stream'; try { body = readFileSync(join(DIST, p)) } catch { body = readFileSync(join(DIST, 'index.html')); type = 'text/html' }
  s.writeHead(200, { 'content-type': type }); s.end(body) })
await new Promise((r) => srv.listen(0, r))
const { SEED_COACH_SEEN } = await import('../src/coach.js')
const b = await chromium.launch(); const 열기 = async () => { const c = await b.newContext({ viewport: { width: 390, height: 844 } }); await c.addInitScript(SEED_COACH_SEEN)
  await c.addInitScript(() => { try { localStorage.setItem('hankki:onboarded', '1'); localStorage.setItem('hankki:news:off', '1') } catch {} })
  const p = await c.newPage(); await p.goto(`http://127.0.0.1:${srv.address().port}/`, { waitUntil: 'load' }); await p.waitForTimeout(2200)
  for (let i = 0; i < 3; i++) { if (!(await p.locator('.sheet-mask').count())) break; await p.keyboard.press('Escape'); await p.waitForTimeout(300) } return p }
const 자리 = (p, 말들) => p.evaluate((말들) => 말들.map((t) => { const e = [...document.querySelectorAll('body *')].find((x) => x.children.length === 0 && x.textContent.trim().includes(t)); return t + ' ' + (e ? Math.round(e.getBoundingClientRect().top) : '없음') }), 말들)
const 늘려찍기 = async (p, f) => { await p.setViewportSize({ width: 390, height: 3000 }); await p.waitForTimeout(900); await p.screenshot({ path: f }) }
await Promise.all([(async () => { const p = await 열기(); await p.locator('.nav-item', { hasText: '장보기' }).first().click(); await p.waitForTimeout(1200); console.log('장보기', await 자리(p, ['쿠팡', '컬리', '주부의 장바구니', '쇼핑몰'])); await 늘려찍기(p, `${OUT}/몰-장보기.png`) })(),
  (async () => { const p = await 열기(); await p.locator('.nav-item', { hasText: '레시피' }).first().click(); await p.waitForTimeout(900); const c = p.locator('button, a').filter({ hasText: '제육볶음' }).first(); await c.scrollIntoViewIfNeeded(); await c.click(); await p.waitForTimeout(1500); console.log('상세', await 자리(p, ['재료', '담기', '만드는 법', '이 레시피에 쓴'])); await 늘려찍기(p, `${OUT}/몰-상세.png`) })()])
await b.close(); srv.close()
