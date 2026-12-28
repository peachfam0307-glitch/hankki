// ↩️ 검색 → 재료 단추 → 레시피 열기 → 뒤로 = 목록 그대로 · 한 번 더 뒤로 = 그림판 · 꽂이 눌러도 레시피가 안 열린다 (2026-12-29)
import './_fresh.mjs'
import { chromium } from 'playwright'
import { readFileSync } from 'node:fs'
import { createServer } from 'node:http'
import { extname, join } from 'node:path'
const DIST = join(new URL('..', import.meta.url).pathname, 'dist')
const M = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.json': 'application/json', '.woff2': 'font/woff2' }
const srv = createServer((q, s) => { let p = decodeURIComponent(q.url.split('?')[0]).replace(/^\/hankki/, ''); if (p === '/' || !p) p = '/index.html'; let b, t = M[extname(p)] || 'application/octet-stream'; try { b = readFileSync(join(DIST, p)) } catch { b = readFileSync(join(DIST, 'index.html')); t = 'text/html' } s.writeHead(200, { 'content-type': t }); s.end(b) })
await new Promise((r) => srv.listen(4535, r))
const b = await chromium.launch(process.env.SMOKE_CHROMIUM ? { executablePath: process.env.SMOKE_CHROMIUM } : {})
const c = await b.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: 'block' }); await c.addInitScript(() => localStorage.setItem('hankki:onboarded', '1'))
const p = await c.newPage(); let 오류 = 0; p.on('pageerror', () => 오류++)
let 실패 = 0; const 칸 = (n, ok) => { console.log(ok ? '✅' : '⛔', n); if (!ok) 실패++ }
const 값 = () => p.evaluate(() => { const i = [...document.querySelectorAll('.searchbar input')].find((e) => e.offsetParent); return i ? i.value : null })
const 결과줄 = () => p.evaluate(() => [...document.querySelectorAll('.t-sub')].map((e) => e.textContent).find((x) => x.includes('검색 결과')) || '')
await p.goto('http://localhost:4535/hankki/'); await p.waitForTimeout(2200)
await p.locator('[aria-label="검색"]').first().evaluate((e) => e.click()); await p.waitForTimeout(1000)
await p.locator('button', { hasText: /^닭고기$/ }).last().click(); await p.waitForTimeout(700)
const 전 = await 결과줄(); 칸('재료 단추로 결과가 나온다 ' + 전, /[1-9]\d*개/.test(전))
await p.locator('.fav-dot').last().click(); await p.waitForTimeout(400); 칸('꽂이를 눌러도 목록 그대로', (await 결과줄()) === 전)
await p.locator('.grid-card').last().click(); await p.waitForTimeout(1200)
await p.goBack(); await p.waitForTimeout(900); 칸('레시피에서 뒤로 = 목록 그대로', (await 결과줄()) === 전)
await p.goBack(); await p.waitForTimeout(900); 칸('한 번 더 뒤로 = 검색 첫 화면', (await 값()) === '')
칸('화면 오류 0', 오류 === 0); await b.close(); srv.close(); process.exit(실패 ? 1 : 0)
