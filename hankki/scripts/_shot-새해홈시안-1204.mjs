import { chromium } from 'playwright'
import { createServer } from 'http'; import { readFileSync, existsSync } from 'fs'; import { join, extname } from 'path'
const root = '/home/user/dep/hankki/dist', 밖 = process.argv[2]
const 마을 = 'data:image/webp;base64,' + readFileSync(밖 + '/새해마을.webp').toString('base64')
const srv = createServer((q, s) => { let p = decodeURIComponent(q.url.split('?')[0]).replace(/^\/hankki/, ''); if (p === '/' || !extname(p)) p = '/index.html'; const f = join(root, p); if (!existsSync(f)) { s.statusCode = 404; return s.end() } s.setHeader('content-type', { '.js': 'text/javascript', '.css': 'text/css', '.html': 'text/html', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml', '.json': 'application/json', '.woff2': 'font/woff2' }[extname(f)] || 'application/octet-stream'); s.end(readFileSync(f)) }).listen(5181)
const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome' })
const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, locale: 'ko-KR', serviceWorkers: 'block' })
await ctx.clock.setFixedTime(new Date('2026-12-01T11:00:00Z'))
await ctx.addInitScript(() => { try { for (const k of ['hankki:nudge:giftpack', 'hankki:nudge:cloudgate', 'hankki:onboarded', 'hankki:news:off']) localStorage.setItem(k, '1'); localStorage.setItem('hankki-theme', 'apricot'); const g = Storage.prototype.getItem; Storage.prototype.getItem = function (k) { if (typeof k === 'string' && k.startsWith('hankki:coach')) return '1'; return g.call(this, k) } } catch {} })
const p = await ctx.newPage()
await p.goto('http://127.0.0.1:5181/hankki/', { waitUntil: 'domcontentloaded' }); await p.waitForTimeout(3000)
await p.addStyleTag({ content: `:root[data-season='xmas']:not([data-theme='dark']){--bg:#eff1e5 !important;--nav-bg:rgba(239,241,229,.95) !important}
:root[data-season='xmas']:not([data-theme='dark']) .screen[data-tab='home']{background:linear-gradient(#e6ebdd 0,#ebeee0 500px,#eff1e5 1000px) !important}
.xmas-snow,.xmas-village>img.xmas-friend{display:none !important}` })
await p.evaluate((m) => { const v = document.querySelector('.xmas-village > img:not(.xmas-friend)'); if (v) v.src = m }, 마을)
await p.waitForTimeout(800)
await p.screenshot({ path: 밖 + '/새해시안-위.png' })
await p.locator('.xmas-village').scrollIntoViewIfNeeded(); await p.evaluate(() => window.scrollBy(0, 300)); await p.waitForTimeout(800)
await p.screenshot({ path: 밖 + '/새해시안-끝.png' })
await b.close(); srv.close()
