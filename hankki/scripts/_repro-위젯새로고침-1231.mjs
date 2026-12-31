// 🧪 앱이 새 판으로 바뀌며 새로고침한 뒤 위젯과 다시 맞춰지나 — 문이 안 돌아오는 폰 흉내 (창업자 2026-12-31 「갤은 위젯이랑 연동 안되는 것 같아」)
import './_fresh.mjs'
import { chromium } from 'playwright'
import { readFileSync } from 'node:fs'
import { createServer } from 'node:http'
import { extname, join } from 'node:path'
import { SEED_COACH_SEEN } from '../src/coach.js'
import { 부름잡기 } from './_위젯부름.mjs'
const DIST = join(new URL('..', import.meta.url).pathname, 'dist'), MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.json': 'application/json' }
const srv = createServer((q, s) => { let p = decodeURIComponent(q.url.split('?')[0]); if (p.startsWith('/hankki')) p = p.slice(7); if (p === '/' || !p) p = '/index.html'; let b, t = MIME[extname(p)] || 'application/octet-stream'; try { b = readFileSync(join(DIST, p)) } catch { b = readFileSync(join(DIST, 'index.html')); t = 'text/html' } s.writeHead(200, { 'content-type': t }); s.end(b) })
await new Promise((r) => srv.listen(0, r)); const b = await chromium.launch({ executablePath: process.env.SMOKE_CHROMIUM || undefined })
let 실패 = 0; const 본다 = (이름, 참, 덧 = '') => { if (!참) 실패++; console.log(참 ? '  ✓' : '  ✗', 이름, 덧) }
const 갤 = 'Mozilla/5.0 (Linux; Android 16; SM-S931N) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/150.0.0.0 Mobile Safari/537.36'
const 켠다 = async (꼬리) => {
  const c = await b.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: 'block', userAgent: 갤 }); await c.addInitScript(SEED_COACH_SEEN)
  await c.addInitScript(() => { for (const [k, v] of [['hankki:onboarded', '1'], ['hankki:news:off', '1'], ['hankki:nudge:cloudgate', '1'], ['hankki:push:consent', 'no']]) localStorage.setItem(k, v); const m = window.matchMedia.bind(window); window.matchMedia = (q) => /standalone/.test(q) ? { matches: true, media: q, addEventListener() {}, removeEventListener() {} } : m(q) })
  const 주소 = []; await 부름잡기(c, (u) => 주소.push(decodeURIComponent(u))); const p = await c.newPage()
  await p.goto(`http://127.0.0.1:${srv.address().port}/hankki/${꼬리}`); await p.waitForTimeout(1200)
  const 적기 = async (n) => { await p.locator('.nav-item').filter({ hasText: '장보기' }).first().click(); await p.getByLabel('살 재료 적기').fill(n); await p.keyboard.press('Enter'); await p.evaluate(() => document.activeElement?.blur()); await p.waitForTimeout(500) }
  const 톡 = async () => { await p.locator('.h-section').first().click(); await p.waitForTimeout(700) }
  const 돌아옴 = () => p.evaluate(() => document.dispatchEvent(new Event('visibilitychange')))
  return { c, p, 주소, 적기, 톡, 돌아옴 }
}
const [ㄱ, ㄴ, ㄷ] = await Promise.all([켠다('#wshell=1&n=a&w=1&go=shop'), 켠다(''), 켠다('#wshell=1&n=b&w=0&go=shop')])
await ㄱ.p.reload(); await Promise.all([ㄱ, ㄴ, ㄷ].map((x) => x.p.waitForTimeout(8800)))
await Promise.all([ㄱ, ㄴ, ㄷ].map((x) => x.적기('두부'))); await Promise.all([ㄱ, ㄴ, ㄷ].map((x) => x.톡()))
본다('새로고침 뒤 앱에서 적으면 다음 누름에 위젯으로 간다', ㄱ.주소.some((u) => /s=1/.test(u) && /두부/.test(u)), `${ㄱ.주소.length}번`)
const 앞 = ㄱ.주소.length; await ㄱ.돌아옴(); await ㄱ.톡(); await ㄱ.톡()
본다('맞춘 직후 누를 때마다 자꾸 나가지 않는다', ㄱ.주소.length === 앞, `${앞} → ${ㄱ.주소.length}`)
await ㄱ.p.waitForTimeout(3200); await ㄱ.돌아옴(); await ㄱ.톡()
본다('바탕화면에 다녀오면 위젯에서 한 일을 받으러 간다', ㄱ.주소.length === 앞 + 1)
await ㄱ.p.evaluate(() => { location.hash = '#wshell=1&n=z&w=1&wops=' + encodeURIComponent(JSON.stringify([{ t: 'start', ms: 12, ws: 3, k: 's1' }])) }); await ㄱ.p.waitForTimeout(900)
본다('그때 위젯이 넘긴 시작일(12일·수요일)이 들어온다', await ㄱ.p.evaluate(() => { const f = JSON.parse(localStorage.getItem('hankki:v1')).foodBudget || {}; return f.start === 12 && f.wstart === 3 }))
// 저장하고 «더 안 누르고» 바로 바탕화면으로 나가는 사람
await ㄱ.p.waitForTimeout(3200); const 뒤 = ㄱ.주소.length
await ㄱ.p.locator('.nav-item').filter({ hasText: '냉장고' }).first().click(); await ㄱ.p.getByText('가계부', { exact: true }).first().click(); await ㄱ.p.waitForTimeout(500)
const 적힘 = await ㄱ.p.evaluate(() => { const s = JSON.parse(localStorage.getItem('hankki:v1')); return (s.foodCost || []).length })
if (!적힘) { await ㄱ.p.getByText('외식·배달 적기').first().click(); await ㄱ.p.locator('.fc-key', { hasText: /^9$/ }).first().click(); await ㄱ.p.locator('.fc-key', { hasText: /^000$/ }).first().click(); await ㄱ.p.locator('.fc-save').first().click(); await ㄱ.p.waitForTimeout(4200) }
const 저장전 = ㄱ.주소.length; await ㄱ.p.locator('.fc-set').click(); await ㄱ.p.getByText('1일부터', { exact: true }).click(); await ㄱ.p.getByText('일요일부터').click(); await ㄱ.p.waitForTimeout(3200); const 누르기전 = ㄱ.주소.length
await ㄱ.p.locator('.fc-save').click(); await ㄱ.p.waitForTimeout(3800)
본다('저장만 하고 더 안 눌러도 새 날짜가 위젯으로 간다', ㄱ.주소.slice(누르기전).some((u) => /"ms":1,"ws":0/.test(u)), `${뒤} → ${저장전} → ${누르기전} → ${ㄱ.주소.length}`)
본다('브라우저에서는 절대 안 부른다', ㄴ.주소.length === 0); 본다('위젯을 안 붙인 앱에서도 안 부른다', ㄷ.주소.length === 0)
await b.close(); srv.close(); console.log(실패 ? `⛔ ${실패}칸 실패` : '✅ 전부 통과'); process.exit(실패 ? 1 : 0)
