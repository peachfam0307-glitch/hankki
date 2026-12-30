// 🧪 바탕화면 위젯 ↔ 웹앱 주고받기 — 브라우저로 갤럭시 앱을 흉내 낸다 (2026-12-30)
import './_fresh.mjs'
import { chromium } from 'playwright'
import { readFileSync } from 'node:fs'
import { createServer } from 'node:http'
import { extname, join } from 'node:path'
import { SEED_COACH_SEEN } from '../src/coach.js'
import { 위젯주소 } from '../src/widget.js'
const OUT = process.argv[2], DIST = join(new URL('..', import.meta.url).pathname, 'dist')
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.json': 'application/json', '.woff2': 'font/woff2' }
const srv = createServer((q, s) => { let p = decodeURIComponent(q.url.split('?')[0]).replace(/^\/hankki/, ''); if (p === '/' || !p) p = '/index.html'
  let b, t = MIME[extname(p)] || 'application/octet-stream'; try { b = readFileSync(join(DIST, p)) } catch { b = readFileSync(join(DIST, 'index.html')); t = 'text/html' }
  s.writeHead(200, { 'content-type': t }); s.end(b) })
await new Promise((r) => srv.listen(0, r))
let 통과 = 0, 실패 = 0; const 본다 = (이름, 참, 덧 = '') => { 참 ? 통과++ : 실패++; console.log(참 ? '  ✓' : '  ✗', 이름, 덧) }
const b = await chromium.launch({ executablePath: process.env.SMOKE_CHROMIUM || undefined })
const 갤 = 'Mozilla/5.0 (Linux; Android 16; SM-S931N) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/150.0.0.0 Mobile Safari/537.36'
const c = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, locale: 'ko-KR', userAgent: 갤 })
await c.addInitScript(SEED_COACH_SEEN)
await c.addInitScript(() => { try { localStorage.setItem('hankki:onboarded', '1'); localStorage.setItem('hankki:news:off', '1'); localStorage.setItem('hankki:nudge:cloudgate', '1'); localStorage.setItem('hankki:push:consent', 'no') } catch {} })
const 오류 = [], 열기 = async (꼬리) => { const p = await c.newPage(); p.on('pageerror', (e) => 오류.push(String(e))); await p.goto(`http://127.0.0.1:${srv.address().port}/hankki/${꼬리}`, { waitUntil: 'load' }); await p.waitForTimeout(2300); return p }
const 상태 = (p) => p.evaluate(() => { const s = JSON.parse(localStorage.getItem('hankki:v1') || '{}'); return { 장: s.shoppingList || [], 냉: (s.pantry || []).map((x) => x.name), 돈: s.foodCost || [], ack: s.widgetAck || [] } })
const 장보기 = async (p) => { await p.locator('.nav-item').filter({ hasText: '장보기' }).first().click(); await p.waitForTimeout(700) }

let p = await 열기(''); await 장보기(p)
본다('위젯 없는 앱에서는 단추가 없다', (await p.getByText('바탕화면 메모에 보내기').count()) === 0 && (await p.getByText('요리 골라서 재료 모으기').count()) === 0)
for (const t of ['대파', '두부']) { await p.getByLabel('살 재료 적기').fill(t); await p.keyboard.press('Enter'); await p.waitForTimeout(200) }
await p.waitForTimeout(600); const 대파 = (await 상태(p)).장.find((x) => x.name === '대파'); await p.close()

const 일 = [{ t: 'check', i: 대파.id, d: true, k: 'k1' }, { t: 'add', i: 'w1', n: '우유', k: 'k2' }, { t: 'cost', i: 'c1', c: 'out', w: 18000, m: '치킨', d: '2026-12-30', k: 'k3' }, { t: 'cost', i: 'c2', c: 'out', w: -5, k: 'k4' }, { t: '모르는것', k: 'k5' }, null, 7]
const 꼬리 = '?wshell=1&wops=' + encodeURIComponent(JSON.stringify(일))
p = await 열기(꼬리); await p.waitForTimeout(700); let s = await 상태(p)
본다('위젯에서 체크한 대파 = 샀어요 + 냉장고', s.장.find((x) => x.name === '대파')?.done === true && s.냉.includes('대파'))
본다('위젯에서 적은 우유가 들어온다', s.장.some((x) => x.id === 'w1' && x.name === '우유' && !x.done))
본다('배달 18,000원이 그날(한국 날짜)로 적힌다', s.돈.length === 1 && s.돈[0].won === 18000 && s.돈[0].k === 'out' && s.돈[0].memo === '치킨' && s.돈[0].d === '2026-12-30', JSON.stringify(s.돈))
await p.close(); p = await 열기(꼬리); await p.waitForTimeout(700); s = await 상태(p)
본다('같은 소식이 또 와도 두 번 안 적힌다', s.돈.length === 1 && s.장.filter((x) => x.name === '우유').length === 1)
await p.close()
const 더 = [{ t: 'cost', i: 'c1', c: 'out', w: 20000, m: '치킨 두 마리', d: '2026-12-29', k: 'k6' }, { t: 'cost', i: 'c3', c: 'shop', w: 9000, m: '', d: '2026-12-28', k: 'k7' }, { t: 'costdel', i: 'c3', k: 'k8' }, { t: 'order', is: ['w1', 대파.id], k: 'k9' }, { t: 'del', is: [대파.id], k: 'k10' }]
p = await 열기('?wshell=1&go=money&wops=' + encodeURIComponent(JSON.stringify(더))); await p.waitForTimeout(700); s = await 상태(p)
본다('쓴 돈 고치기 = 같은 줄이 바뀐다', s.돈.length === 1 && s.돈[0].won === 20000 && s.돈[0].d === '2026-12-29' && s.돈[0].memo === '치킨 두 마리')
본다('위젯에서 지운 대파가 앱에서도 빠진다', !s.장.some((x) => x.name === '대파') && s.장.some((x) => x.name === '두부'))
본다('쓴 돈 합계를 누르면 가계부가 열린다', (await p.locator('.fc-big').count()) === 1)
await p.close(); p = await 열기('?wshell=1&go=gather'); 본다('「요리 골라 담기」를 누르면 고르기가 바로 열린다', (await p.locator('.gather').count()) === 1)
await p.close(); p = await 열기('?wshell=1&go=recipe:basic-kkomak-muchim'); await p.waitForTimeout(500); 본다('레시피를 누르면 그 레시피가 열린다', (await p.getByText('꼬막무침').count()) > 0 && (await p.getByText('장보기 담기').count()) > 0)
// 저절로 맞추기 — 앱 껍데기처럼 문을 열어 준다
await p.evaluate(() => { const c = new MessageChannel(); window.__온 = []; c.port1.onmessage = (e) => window.__온.push(JSON.parse(e.data)); window.__문 = c.port1; window.postMessage('hankki-widget', '*', [c.port2]) }); await p.waitForTimeout(500)
본다('문이 열리면 지금 목록이 바로 간다', await p.evaluate(() => window.__온.length > 0 && window.__온.at(-1).items.some((x) => x.n === '두부')))
await p.goBack(); await p.waitForTimeout(500); await 장보기(p); await p.getByLabel('살 재료 적기').fill('참치캔'); await p.keyboard.press('Enter'); await p.waitForTimeout(900)
본다('앱에서 적으면 위젯에도 저절로 간다', await p.evaluate(() => window.__온.at(-1).items.some((x) => x.n === '참치캔')))
await p.evaluate(() => window.__문.postMessage(JSON.stringify({ ops: [{ t: 'add', i: 'w9', n: '식빵', k: 'k11' }] }))); await p.waitForTimeout(900)
본다('앱이 켜진 채로 위젯에서 적으면 바로 들어온다', (await p.locator('.shop-row').filter({ hasText: '식빵' }).count()) === 1 && await p.evaluate(() => window.__온.at(-1).ack.includes('k11')))
await p.close(); p = await 열기('?wshell=1')
await 장보기(p); 본다('위젯 있는 앱에서는 단추가 보인다', (await p.getByText('바탕화면 메모에 보내기').count()) === 1 && (await p.getByText('요리 골라서 재료 모으기').count()) === 1)
if (OUT) await p.screenshot({ path: OUT + '/위젯단추.png' })
// 담는 순간 나가는 주소를 잡는다
const cdp = await c.newCDPSession(p); await cdp.send('Page.enable'); const 나간 = []; cdp.on('Page.frameRequestedNavigation', (e) => 나간.push(e.url)); cdp.on('Page.frameScheduledNavigation', (e) => 나간.push(e.url))
await p.getByText('요리 골라서 재료 모으기').click(); await p.waitForTimeout(400)
await p.getByLabel('요리 찾기').fill('제육볶음'); await p.waitForTimeout(250); await p.locator('.gather-row').filter({ has: p.locator('b', { hasText: /^제육볶음$/ }) }).first().click(); await p.locator('.gather-foot .btn-primary').click(); await p.waitForTimeout(300)
await p.locator('.gather-foot .btn-primary').click(); await p.waitForTimeout(1300)
s = await 상태(p); 본다('담으면 장보기에 들어가고 판이 닫힌다', s.장.some((x) => x.name === '돼지고기 앞다리살') && (await p.locator('.gather').count()) === 0)
const 주소 = 나간.find((u) => u.startsWith('intent:')); 본다('담는 순간 위젯으로 간다', !!주소, 나간.map((u) => u.slice(0, 40)).join(' , '))
if (주소) { const d = JSON.parse(decodeURIComponent(주소.match(/[?&]d=([^#&]*)/)[1])); 본다('보낸 목록 = 앱의 목록', JSON.stringify(d.items.map((x) => x.i).sort()) === JSON.stringify(s.장.map((x) => x.id).sort())); 본다('받은 일의 번호도 같이 간다', ['k1', 'k2', 'k3'].every((k) => d.ack.includes(k))) }
const 긴 = 위젯주소({ shoppingList: Array.from({ length: 300 }, (_, i) => ({ id: 'x' + i, name: '아주 긴 재료 이름 '.repeat(9) })), foodCost: Array.from({ length: 900 }, (_, i) => ({ id: 'c' + i, d: '2026-12-01', won: 1000, memo: '메모 '.repeat(20), k: 'out' })) }); 본다('300줄이어도 껍데기가 받는 크기 안(100줄로 자른다)', JSON.parse(decodeURIComponent(긴.match(/d=([^#&]*)/)[1])).items.length === 100 && decodeURIComponent(긴).length < 20000, decodeURIComponent(긴).length + '자')
await p.close(); p = await 열기('?wshell=1&wops=%7Bbroken'); 본다('깨진 소식에도 앱이 켜진다', (await p.locator('.nav-item').count()) > 0)
본다('화면 오류 0', 오류.length === 0, 오류.slice(0, 2).join(' | '))
await b.close(); srv.close(); console.log(실패 ? `⛔ ${실패}칸 실패` : `✅ ${통과}칸 전부 통과`); process.exit(실패 ? 1 : 0)
