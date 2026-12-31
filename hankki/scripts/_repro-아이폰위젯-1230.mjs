// 🧪🍎 아이폰 홈 화면 위젯 ↔ 앱 주고받기 — 앱 안 부품(HankkiWidget)을 흉내 낸다 (2026-12-30)
import './_fresh.mjs'
import { chromium } from 'playwright'
import { readFileSync } from 'node:fs'
import { createServer } from 'node:http'
import { extname, join } from 'node:path'
import { SEED_COACH_SEEN } from '../src/coach.js'
const DIST = join(new URL('..', import.meta.url).pathname, 'dist'), OUT = process.argv[2]
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.json': 'application/json', '.woff2': 'font/woff2' }
const srv = createServer((q, s) => { let p = decodeURIComponent(q.url.split('?')[0]).replace(/^\/hankki/, ''); if (p === '/' || !p) p = '/index.html'
  let b, t = MIME[extname(p)] || 'application/octet-stream'; try { b = readFileSync(join(DIST, p)) } catch { b = readFileSync(join(DIST, 'index.html')); t = 'text/html' }
  s.writeHead(200, { 'content-type': t }); s.end(b) })
await new Promise((r) => srv.listen(0, r))
let 실패 = 0; const 본다 = (이름, 참, 덧 = '') => { if (!참) 실패++; console.log(참 ? '  ✓' : '  ✗', 이름, 덧) }
const b = await chromium.launch({ executablePath: process.env.SMOKE_CHROMIUM || undefined })
const c = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, locale: 'ko-KR', userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 26_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148' })
await c.addInitScript(SEED_COACH_SEEN)
await c.addInitScript(() => {
  try { for (const [k, v] of [['hankki:onboarded', '1'], ['hankki:news:off', '1'], ['hankki:nudge:cloudgate', '1'], ['hankki:push:consent', 'no'], ['hankki:cloud:on', '1']]) localStorage.setItem(k, v) } catch {}
  const 상자 = window.__상자 = { json: null, ops: [], 듣기: {} }
  const 나머지 = new Proxy({}, { get: () => () => Promise.resolve({}) })
  const HankkiWidget = { sync: async ({ json }) => { 상자.json = JSON.parse(json); const a = new Set(상자.json.ack); 상자.ops = 상자.ops.filter((o) => !a.has(o.k)); return { ok: true, ops: JSON.stringify(상자.ops) } }, take: async () => ({ ops: JSON.stringify(상자.ops) }), addListener: (n, f) => { 상자.듣기[n] = f; return { remove() {} } } }
  if (!window.__부품없음) window.Capacitor = { isNativePlatform: () => true, getPlatform: () => 'ios', Plugins: new Proxy({ HankkiWidget }, { get: (t, k) => t[k] || 나머지 }) }
})
const 오류 = [], p = await c.newPage(); p.on('pageerror', (e) => 오류.push(String(e)))
await p.goto(`http://127.0.0.1:${srv.address().port}/hankki/`, { waitUntil: 'load' }); await p.waitForTimeout(2600)
본다('로그인 문 없이 홈이 떴다', (await p.locator('.nav-item').count()) > 0)
const 상자 = () => p.evaluate(() => window.__상자), 연다 = async (go) => { await p.evaluate((g) => window.__상자.듣기.widgetOpen({ go: g }), go); await p.waitForTimeout(1300) }
const 문치움 = () => p.evaluate(() => { const g = [...document.querySelectorAll('div')].find((e) => e.style.zIndex === '210'); if (g) g.style.display = 'none' })   // 가짜 로그인이라 로그인 문이 덮인다 — 그림 찍을 때만 치운다
본다('켜면 지금 목록이 위젯에 간다', !!(await 상자()).json)
await 연다('add'); 본다('위젯 「적기」 = 장보기 적는 칸에 커서', await p.evaluate(() => document.activeElement?.getAttribute('aria-label') === '살 재료 적기'))
await p.keyboard.type('대파'); await p.keyboard.press('Enter'); await p.waitForTimeout(900)
let x = await 상자(); 본다('앱에서 적으면 위젯에 저절로 간다', x.json.items.some((i) => i.n === '대파'))
본다('아이폰엔 「바탕화면 메모에 보내기」 단추가 없다', (await p.getByText('바탕화면 메모에 보내기').count()) === 0 && (await p.getByText('요리 골라서 재료 담기').count()) === 1)
const id = x.json.items.find((i) => i.n === '대파').i
await p.evaluate((i) => { window.__상자.ops.push({ k: 'k1', t: 'check', i, d: true }); document.dispatchEvent(new Event('visibilitychange')) }, id); await p.waitForTimeout(1500)
x = await 상자(); 본다('위젯에서 체크하면 앱에서 「샀어요」가 되고, 받았다고 알려 준다', x.json.items.find((i) => i.i === id)?.d === true && x.ops.length === 0)
await 연다('cost'); 본다('가계부 「적기」 = 적는 판이 펴진다', await p.evaluate(() => [...document.querySelectorAll('button')].some((e) => e.textContent.trim() === '00')), '')
if (OUT) { await 문치움(); await p.screenshot({ path: OUT + '/아이폰-가계부적기.png' }) }
await 연다('span'); 본다('합계의 연필 = 달 시작일 고르기가 열린다', (await p.locator('.sheet').count()) === 1); if (OUT) { await 문치움(); await p.screenshot({ path: OUT + '/아이폰-시작일.png' }) }
await 연다('mall'); 본다('「사러가기」 = 쇼핑몰 바로가기가 화면에 보인다', await p.evaluate(() => { const r = document.querySelector('.mall-row')?.getBoundingClientRect(); return !!r && r.top > 60 && r.bottom < innerHeight - 64 }) && (await p.locator('.sheet').count()) === 0); if (OUT) { await 문치움(); await p.screenshot({ path: OUT + '/아이폰-사러가기.png' }) }
await 연다('gather'); 본다('「요리 담기」 = 고르기가 열린다', (await p.locator('.gather').count()) === 1)
await 연다('recipe:basic-kkomak-muchim'); 본다('레시피를 누르면 그 레시피', (await p.getByText('장보기 담기').count()) > 0)
// 연필 · 펭펭 · 빈 곳 = 보던 인덱스의 화면 (143)
const 목록보임 = () => p.evaluate(() => { const e = [...document.querySelectorAll('button[aria-label="삭제"]')].find((x) => x.offsetParent), r = e?.getBoundingClientRect(); return !!r && r.top > 40 && r.bottom < innerHeight - 64 })
await 연다('shop'); 본다('레시피를 보다가 연필 = 장보기 목록이 보이고 지울 수 있다', await 목록보임())
await p.evaluate(() => { for (const e of [document.scrollingElement, ...document.querySelectorAll('*')]) if (e && e.scrollHeight > e.clientHeight + 200) e.scrollTop = 99999 }); await p.waitForTimeout(300)
await 연다('shop'); 본다('장보기를 맨 아래까지 내려 둔 채 연필을 눌러도 목록이 보인다', await 목록보임())
await 연다('money'); if (OUT) { await 문치움(); await p.screenshot({ path: OUT + '/아이폰-가계부.png' }) } 본다('가계부 보기 = 가계부가 열린다', (await p.getByText('외식·배달 적기').count()) > 0)
await 문치움(); await p.getByText('냉장고', { exact: true }).nth(1).click({ timeout: 4000 }).catch(() => {}); await p.waitForTimeout(400)
본다('(냉장고 칸으로 옮겨 두고)', (await p.getByText('외식·배달 적기').count()) === 0)
await 연다('money'); 본다('냉장고를 보다가 가계부 보기 = 가계부로 바뀐다', (await p.getByText('외식·배달 적기').count()) > 0)
await 연다('shop'); 본다('가계부를 보다가 연필 = 장보기 목록', await 목록보임())
await 문치움(); if (OUT) await p.screenshot({ path: OUT + '/아이폰-연필.png' }); await p.locator('button[aria-label="삭제"]').first().click({ timeout: 4000 }).catch(() => {}); await p.waitForTimeout(900)
본다('거기서 지우면 위젯에서도 없어진다', !(await 상자()).json.items.some((i) => i.i === id))
await 연다('home'); 본다('펭펭을 누르면 홈', (await p.locator('.nav-item.active, .nav-item.on, .nav-item[aria-current]').first().textContent())?.includes('홈'))
본다('화면 오류 0', 오류.length === 0, 오류.slice(0, 2).join(' | '))
await b.close(); srv.close(); console.log(실패 ? `⛔ ${실패}칸 실패` : '✅ 전부 통과'); process.exit(실패 ? 1 : 0)
