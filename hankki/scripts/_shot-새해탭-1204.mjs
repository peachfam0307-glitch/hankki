// 새해 탭 상단바 확인 — 2027-01-02 로 각 탭 맨 위를 찍는다
import { chromium } from 'playwright'
import { createServer } from 'http'; import { readFileSync, existsSync } from 'fs'; import { join, extname } from 'path'
const root = '/home/user/dep/hankki/dist', 밖 = process.argv[2]
const srv = createServer((q, s) => { let p = decodeURIComponent(q.url.split('?')[0]).replace(/^\/hankki/, ''); if (p === '/' || !extname(p)) p = '/index.html'; const f = join(root, p); if (!existsSync(f)) { s.statusCode = 404; return s.end() } s.setHeader('content-type', { '.js': 'text/javascript', '.css': 'text/css', '.html': 'text/html', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml' }[extname(f)] || 'application/octet-stream'); s.end(readFileSync(f)) }).listen(5185)
const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome' })
const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, locale: 'ko-KR', serviceWorkers: 'block' })
await ctx.clock.setFixedTime(new Date('2027-01-02T02:00:00Z'))
await ctx.addInitScript(() => { for (const k of ['hankki:nudge:giftpack', 'hankki:nudge:cloudgate', 'hankki:onboarded', 'hankki:news:off']) localStorage.setItem(k, '1'); localStorage.setItem('hankki-theme', 'apricot'); const g = Storage.prototype.getItem; Storage.prototype.getItem = function (k) { if (typeof k === 'string' && k.startsWith('hankki:coach')) return '1'; return g.call(this, k) } })
const p = await ctx.newPage(); await p.goto('http://127.0.0.1:5185/hankki/'); await p.waitForTimeout(3500)
let n = 0
for (const t of ['레시피', '일기', '장보기', '레꾸자랑']) { await p.locator('nav.bottom-nav').getByText(t, { exact: true }).click(); await p.waitForTimeout(1500); await p.screenshot({ path: 밖 + `/새해탭-${n++}.png`, clip: { x: 0, y: 0, width: 390, height: 200 } }) }
await b.close(); srv.close()
