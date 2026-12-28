// 📸 검색 새 화면 — 폭 두 가지(390·320) · 재료 묶음 제목 · 단추 줄 · 더 보기 (2026-12-29)
import './_fresh.mjs'
import { chromium } from 'playwright'
import { readFileSync } from 'node:fs'
import { createServer } from 'node:http'
import { extname, join } from 'node:path'
const DIST = join(new URL('..', import.meta.url).pathname, 'dist'), OUT = process.env.OUT || '/tmp'
const M = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.json': 'application/json', '.woff2': 'font/woff2' }
const srv = createServer((q, s) => { let p = decodeURIComponent(q.url.split('?')[0]).replace(/^\/hankki/, ''); if (p === '/' || !p) p = '/index.html'; let b, t = M[extname(p)] || 'application/octet-stream'; try { b = readFileSync(join(DIST, p)) } catch { b = readFileSync(join(DIST, 'index.html')); t = 'text/html' } s.writeHead(200, { 'content-type': t }); s.end(b) })
await new Promise((r) => srv.listen(4534, r))
const b = await chromium.launch(process.env.SMOKE_CHROMIUM ? { executablePath: process.env.SMOKE_CHROMIUM } : {})
for (const 폭 of [390, 320]) {
  const c = await b.newContext({ viewport: { width: 폭, height: 844 }, deviceScaleFactor: 2, serviceWorkers: 'block' })
  await c.addInitScript(() => localStorage.setItem('hankki:onboarded', '1'))
  const p = await c.newPage(); const 오류 = []; p.on('pageerror', (e) => 오류.push(e.message))
  await p.goto('http://localhost:4534/hankki/'); await p.waitForTimeout(2200)
  await p.locator('[aria-label="검색"]').first().evaluate((e) => e.click()); await p.waitForTimeout(1200)
  await p.getByText('인기 검색어').first().scrollIntoViewIfNeeded(); await p.getByText('재료로 찾기', { exact: true }).last().evaluate((e) => e.scrollIntoView({ block: 'center' })); await p.waitForTimeout(400)
  await p.screenshot({ path: `${OUT}/새-단추-${폭}.png` })
  await p.locator('button', { hasText: /^닭고기$/ }).last().click(); await p.waitForTimeout(1200)
  await p.screenshot({ path: `${OUT}/새-닭고기-${폭}.png` })
  await p.locator('.searchbar input').last().fill('양파'); await p.waitForTimeout(700)
  const 수 = () => p.locator('.grid-card').count(); const 앞 = await 수()
  await p.getByText('더 보기', { exact: true }).last().click(); await p.waitForTimeout(400)
  const x = await p.evaluate(() => { const bar = [...document.querySelectorAll('.searchbar')].pop().getBoundingClientRect(), k = document.querySelector('[aria-label="지우기"]').getBoundingClientRect(); return { 칸끝: bar.right, 지우기끝: k.right, 가로넘침: document.documentElement.scrollWidth - innerWidth } })
  console.log(폭, '더 보기', 앞, '→', await 수(), JSON.stringify(x), '오류', 오류.length)
  await p.locator('[aria-label="지우기"]').click(); await p.waitForTimeout(300); console.log('지우기 뒤 칸 =', JSON.stringify(await p.locator('.searchbar input').last().inputValue()))
  await c.close()
}
await b.close(); srv.close()
