// 🧪 바탕화면 위젯 ↔ 웹앱 주고받기 — 브라우저로 갤럭시 앱을 흉내 낸다 (2026-12-30)
import './_fresh.mjs'
import { chromium } from 'playwright'
import { readFileSync } from 'node:fs'
import { createServer } from 'node:http'
import { extname, join } from 'node:path'
import { SEED_COACH_SEEN } from '../src/coach.js'
import { 부름잡기 } from './_위젯부름.mjs'
import { 위젯주소, 위젯글 } from '../src/widget.js'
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
await c.addInitScript(SEED_COACH_SEEN); const 부름 = []; await 부름잡기(c, (u) => 부름.push(u))
await c.addInitScript(() => { try { localStorage.setItem('hankki:onboarded', '1'); localStorage.setItem('hankki:news:off', '1'); localStorage.setItem('hankki:nudge:cloudgate', '1'); localStorage.setItem('hankki:push:consent', 'no') } catch {} })
const 오류 = [], 열기 = async (꼬리0, 앱안 = true) => { const 꼬리 = 꼬리0.startsWith('?wshell') ? '#' + 꼬리0.slice(1) + '&n=' + Math.random() : 꼬리0; const p = await c.newPage(); if (앱안) await p.addInitScript(() => { const m = window.matchMedia.bind(window); window.matchMedia = (q) => /standalone/.test(q) ? { matches: true, addEventListener() {}, removeEventListener() {} } : m(q) }); p.on('pageerror', (e) => 오류.push(String(e))); await p.goto(`http://127.0.0.1:${srv.address().port}/hankki/${꼬리}`, { waitUntil: 'load' }); await p.waitForTimeout(2300); return p }
const 상태 = (p) => p.evaluate(() => { const s = JSON.parse(localStorage.getItem('hankki:v1') || '{}'); return { 장: s.shoppingList || [], 냉: (s.pantry || []).map((x) => x.name), 돈: s.foodCost || [], ack: s.widgetAck || [] } })
const 장보기 = async (p) => { await p.locator('.nav-item').filter({ hasText: '장보기' }).first().click(); await p.waitForTimeout(700) }

let p = await 열기(''); await 장보기(p)
본다('위젯 없는 앱에서는 단추가 없다', (await p.getByText('한끼 위젯에 보내기').count()) === 0 && (await p.getByText('요리 골라서 재료 담기').count()) === 0)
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
본다('쓴 돈 합계를 누르면 가계부가 열린다', (await p.locator('.fc-top').count()) === 1)
await p.close(); p = await 열기('?wshell=1&go=gather'); 본다('「요리 골라 담기」를 누르면 고르기가 바로 열린다', (await p.locator('.gather').count()) === 1)
await p.close(); p = await 열기('?wshell=1&go=recipe:basic-kkomak-muchim'); await p.waitForTimeout(500); 본다('레시피를 누르면 그 레시피가 열린다', (await p.getByText('꼬막무침').count()) > 0 && (await p.getByText('장보기 담기').count()) > 0)
// 저절로 맞추기 — 앱 껍데기처럼 문을 열어 준다
await p.evaluate(() => { const c = new MessageChannel(); window.__온 = []; c.port1.onmessage = (e) => window.__온.push(JSON.parse(e.data)); window.__문 = c.port1; window.postMessage('', '*', [c.port2]) }); await p.waitForTimeout(500)
본다('문이 열리면 지금 목록이 바로 간다', await p.evaluate(() => window.__온.length > 0 && window.__온.at(-1).items.some((x) => x.n === '두부')))
await p.goBack(); await p.waitForTimeout(500); await 장보기(p); await p.getByLabel('살 재료 적기').fill('참치캔'); await p.keyboard.press('Enter'); await p.waitForTimeout(900)
본다('앱에서 적으면 위젯에도 저절로 간다', await p.evaluate(() => window.__온.at(-1).items.some((x) => x.n === '참치캔')))
await p.evaluate(() => window.__문.postMessage(JSON.stringify({ ops: [{ t: 'add', i: 'w9', n: '식빵', k: 'k11' }] }))); await p.waitForTimeout(900)
본다('앱이 켜진 채로 위젯에서 적으면 바로 들어온다', (await p.locator('.shop-row').filter({ hasText: '식빵' }).count()) === 1 && await p.evaluate(() => window.__온.at(-1).ack.includes('k11')))
await p.evaluate(() => window.__문.postMessage(JSON.stringify({ ops: [{ t: 'edit', i: 'w9', n: '두부', k: 'k13' }, { t: 'check', i: 'w9', d: true, k: 'k14' }, { t: 'edit', i: '없는줄', n: '헛것', k: 'k15' }, { t: 'edit', i: 'w1', n: ' ', k: 'k16' }] }))); await p.waitForTimeout(900)
s = await 상태(p); const 고친 = s.장.find((x) => x.id === 'w9')
본다('위젯에서 고친 글자가 앱에서도 바뀐다', 고친?.name === '두부' && 고친.done === true && !s.장.some((x) => x.name === '헛것' || !x.name.trim()) && await p.evaluate(() => window.__온.at(-1).items.some((x) => x.i === 'w9' && x.n === '두부')))
await p.getByLabel('참치캔 고치기').click(); await p.locator('.shop-row input').first().fill('대파'); await p.keyboard.press('Enter'); await p.waitForTimeout(500); s = await 상태(p)
본다('앱에서 이름을 고치면 사러가기도 새 이름을 따라간다', s.장.find((x) => x.name === '대파')?.url === 대파.url && !!대파.url && !s.장.some((x) => x.name === '참치캔'))
await p.evaluate(() => window.__문.postMessage(JSON.stringify({ ops: [{ t: 'del', is: ['w9'], k: 'k17' }] }))); await p.waitForTimeout(500)
await p.close(); p = await 열기('?wshell=1')
const 단추 = async (말 = '한끼 위젯에 보내기') => p.getByText(말).count()
await 장보기(p); 본다('메모가 앱과 같으면 「보내기」 단추가 없다', (await 단추()) === 0 && (await p.getByText('요리 골라서 재료 담기').count()) === 1)
await p.close(); p = await 열기('?wshell=1&wops=' + encodeURIComponent(JSON.stringify([{ t: 'add', i: 'w10', n: '김', k: 'k12' }]))); await p.waitForTimeout(600); await 장보기(p)
본다('위젯에서 적은 것을 받아도 단추가 없다', (await 상태(p)).장.some((x) => x.id === 'w10') && (await 단추()) === 0)
await p.getByLabel('살 재료 적기').fill('어묵'); await p.keyboard.press('Enter'); await p.waitForTimeout(700)
본다('글문이 없을 때 앱에서만 바뀌면 단추가 보인다', (await 단추()) === 1)
await p.getByText('한끼 위젯에 보내기').click(); await p.waitForTimeout(400); 본다('보내기를 누르면 보냈다고 말하고 단추가 사라진다', (await p.getByText('한끼 위젯에 보냈어요').count()) > 0 && (await 단추()) === 0)
if (OUT) await p.screenshot({ path: OUT + '/위젯단추.png' })
// 담는 순간 나가는 주소를 잡는다 — 켠 지 8초가 넘었으면 고르기를 여는 누름에 먼저 한 번 맞추므로 «담은 것이 든» 마지막 부름을 본다
부름.length = 0
await p.getByText('요리 골라서 재료 담기').click(); await p.waitForTimeout(400)
await p.getByLabel('요리 찾기').fill('제육볶음'); await p.waitForTimeout(250); await p.locator('.gather-row').filter({ has: p.locator('b', { hasText: /^제육볶음$/ }) }).first().click(); await p.locator('.gather-foot .btn-primary').click(); await p.waitForTimeout(300)
await p.locator('.gather-foot .btn-primary').click(); await p.waitForTimeout(500); 본다('담으면 메모에도 담겼다고 말한다', (await p.getByText(/한끼 위젯에 담았어요/).count()) > 0); if (OUT) await p.screenshot({ path: OUT + '/담은뒤.png' }); await p.waitForTimeout(800)
본다('담고 나면 「보내기」 단추가 없다', (await 단추()) === 0)
s = await 상태(p); 본다('담으면 장보기에 들어가고 판이 닫힌다', s.장.some((x) => x.name === '돼지고기 앞다리살') && (await p.locator('.gather').count()) === 0)
const 주소 = 부름.filter((u) => decodeURIComponent(u).includes('돼지고기 앞다리살')).at(-1); 본다('담는 순간 위젯으로 간다', !!주소, 부름.map((u) => u.slice(0, 40)).join(' , '))
if (주소) { const d = JSON.parse(decodeURIComponent(주소.match(/[?&]d=([^#&]*)/)[1])); 본다('보낸 목록 = 앱의 목록', JSON.stringify(d.items.map((x) => x.i).sort()) === JSON.stringify(s.장.map((x) => x.id).sort())); 본다('받은 일의 번호도 같이 간다', ['k1', 'k2', 'k3'].every((k) => d.ack.includes(k))) }
{ const g = 위젯글({ foodCost: [{ id: 1, d: '2026-12-30', won: 5000, k: 'out' }, { id: 2, d: '2026-12-30', won: 700, k: 'shop' }, { id: 3, d: '2026-11-01', won: 30, k: 'out' }, { id: 4, d: '2026-08-01', won: 9, k: 'out' }], foodBudget: { w: 100, m: 0, start: 13, wstart: 0 } }, '2026-12-30')
본다('날짜별 합계와 앱에서 정한 시작일·예산이 간다', JSON.stringify(g.days) === '{"2026-12-30":5700,"2026-11-01":30}' && g.ms === 13 && g.ws === 0 && g.bw === 100 && !g.me, JSON.stringify(g.days)) }
const 긴 = 위젯주소({ shoppingList: Array.from({ length: 300 }, (_, i) => ({ id: 'x' + i, name: '아주 긴 재료 이름 '.repeat(9) })), foodCost: Array.from({ length: 900 }, (_, i) => ({ id: 'c' + i, d: '2026-12-01', won: 1000, memo: '메모 '.repeat(20), k: 'out' })) }); 본다('300줄이어도 껍데기가 받는 크기 안(100줄로 자른다)', JSON.parse(decodeURIComponent(긴.match(/d=([^#&]*)/)[1])).items.length === 100 && decodeURIComponent(긴).length < 20000, decodeURIComponent(긴).length + '자')
await p.close(); p = await 열기('?wshell=1&wops=' + encodeURIComponent(JSON.stringify([{ k: 's1', t: 'start', ms: 13, ws: 0 }, { k: 's2', t: 'start', ms: 99, ws: 0 }]))); await p.waitForTimeout(600)
본다('위젯에서 정한 시작일이 앱 가계부에 들어온다', await p.evaluate(() => { const b = JSON.parse(localStorage.getItem('hankki:v1')).foodBudget; return b.start === 13 && b.wstart === 0 }))
await p.close(); p = await 열기('?wshell=1&wops=' + encodeURIComponent(JSON.stringify([{ k: 'r1', t: 'start', ms: 1, ws: 1, wk: 0, wl: 12, wa: '2027-01-02', bw: 300000, bm: 600000, at: Date.now() }, { k: 'r2', t: 'start', ms: 1, ws: 1, wk: 0, wl: 99, wa: 'x', bw: 5, at: Date.now() }]))); await p.waitForTimeout(600)
{ const b = await p.evaluate(() => JSON.parse(localStorage.getItem('hankki:v1')).foodBudget); 본다('위젯에서 정한 기간과 금액이 앱에 들어온다(이상한 값은 버린다)', b.wl === 12 && b.wa === '2027-01-02' && b.w === 300000 && b.m === 600000, JSON.stringify(b)) }
const 레시피탭 = async (p) => { await p.locator('.nav-item').filter({ hasText: '레시피' }).first().click(); await p.waitForTimeout(700) }
await p.close(); p = await 열기('?wshell=1&w=1'); await 레시피탭(p); await p.setViewportSize({ width: 360, height: 740 }); await p.mouse.move(180, 400); await p.mouse.wheel(0, 1500); await p.waitForTimeout(700); if (OUT) await p.screenshot({ path: OUT + '/레시피탭.png' })
본다('레시피 탭에서 내려가도 「요리 골라서 재료 담기」가 보이고 「맨 위로」와 안 겹친다', await p.evaluate(() => { const a = document.querySelector('[data-gather]')?.getBoundingClientRect(), t = document.querySelector('[aria-label="맨 위로"]')?.getBoundingClientRect(); return !!a && a.top > innerHeight - 160 && a.bottom < innerHeight - 60 && (!t || a.right < t.left || a.bottom < t.top) }))
await p.locator('.grid-card').nth(12).click(); await p.waitForTimeout(900); 본다('요리 상세에서는 그 단추가 안 가린다', !(await p.locator('[data-gather]').isVisible())); await p.goBack(); await p.waitForTimeout(600)
await p.locator('[data-gather]').click(); await p.waitForTimeout(500); 본다('누르면 고르기가 열리고 뒤로 가면 닫힌다', (await p.locator('.gather').count()) === 1); await p.goBack(); await p.waitForTimeout(500); 본다('닫힌 뒤에도 레시피 탭이다', (await p.locator('.gather').count()) === 0 && (await p.locator('[data-gather]').count()) === 1)
await p.getByText('편집', { exact: true }).first().scrollIntoViewIfNeeded(); await p.getByText('편집', { exact: true }).first().click(); await p.waitForTimeout(300); 본다('편집하는 동안은 감춘다', (await p.locator('[data-gather]').count()) === 0)
await p.mouse.wheel(0, 1500); await p.waitForTimeout(700); if (OUT) await p.screenshot({ path: OUT + '/편집바.png' }); 본다('편집하며 목록을 내려도 아래 바가 남아 있다', await p.evaluate(() => { const r = [...document.querySelectorAll('.tab-float')].at(-1)?.getBoundingClientRect(); return !!r && r.top > innerHeight - 180 && r.bottom < innerHeight - 60 }))
const 안잘림 = () => p.evaluate(() => { const b = [...document.querySelectorAll('.tab-float')].at(-1); return [...b.querySelectorAll('button')].every((x) => { const r = x.getBoundingClientRect(); return r.left >= 0 && r.right <= innerWidth - 10 }) })
본다('360px 폰에서 편집 바 단추가 안 잘린다', await 안잘림()); await p.locator('.grid-card').nth(12).click(); await p.locator('.grid-card').nth(13).click(); await p.waitForTimeout(300); if (OUT) await p.screenshot({ path: OUT + '/편집바2.png' }); 본다('골라도 안 잘리고 「폴더」가 나온다', await 안잘림() && await p.evaluate(() => /2개/.test([...document.querySelectorAll('.tab-float')].at(-1).textContent) && /폴더/.test([...document.querySelectorAll('.tab-float')].at(-1).textContent)))
await p.setViewportSize({ width: 390, height: 844 }); await p.close(); p = await 열기(''); await 레시피탭(p); 본다('위젯 없는 앱의 레시피 탭에는 단추가 없다', (await p.locator('[data-gather]').count()) === 0)
await p.close(); p = await 열기('?wshell=1&w=1&go=recipe:basic-kkomak-muchim'); await p.waitForTimeout(500); await p.evaluate(() => { const c = new MessageChannel(); window.__온 = []; c.port1.onmessage = (e) => window.__온.push(JSON.parse(e.data)); window.postMessage('', '*', [c.port2]) }); await p.waitForTimeout(400)
{ const 줄 = p.getByText('다진 마늘 1스푼', { exact: false }).first(); await 줄.scrollIntoViewIfNeeded(); await 줄.click(); await p.waitForTimeout(200); await p.locator('[data-coach="shop"]').click(); await p.waitForTimeout(700); if (OUT) await p.screenshot({ path: OUT + '/상세담기.png' })
본다('요리 상세에서 담으면 위젯까지 바로 간다', (await p.getByText('한끼 위젯에 담았어요').count()) > 0 && await p.evaluate(() => window.__온.at(-1).items.some((x) => /마늘/.test(x.n))), await p.evaluate(() => JSON.stringify(window.__온.at(-1)?.items.slice(0, 3)))) }
await p.goBack(); await p.waitForTimeout(500); await 장보기(p); if (OUT) await p.screenshot({ path: OUT + '/장보기.png' }); 본다('담고 나서 장보기에 「보내기」 단추가 없다', (await 단추()) === 0)
// 크롬은 화면 프로그램보다 «먼저» 문을 열 수도 있다 — 빈 글 · 보낸 창 없음 (진짜 크롬 모양)
await c.addInitScript(() => { if (!sessionStorage.getItem('이른문')) return; document.addEventListener('readystatechange', () => { if (document.readyState !== 'interactive') return; const m = new MessageChannel(); window.__온 = []; m.port1.onmessage = (e) => window.__온.push(JSON.parse(e.data)); m.port1.postMessage('hankki-widget'); m.port1.postMessage(JSON.stringify({ ops: [{ t: 'add', i: 'w77', n: '연근', k: 'k77' }] })); window.dispatchEvent(new MessageEvent('message', { data: '', ports: [m.port2] })) }) })
await p.evaluate(() => sessionStorage.setItem('이른문', '1')); await p.reload({ waitUntil: 'load' }); await p.waitForTimeout(2600)
본다('앱이 다 뜨기 전에 열린 문도 놓치지 않는다(위젯 → 앱)', (await 상태(p)).장.some((x) => x.name === '연근') && await p.evaluate(() => window.__온.length > 0 && window.__온.at(-1).ack.includes('k77')))
await 장보기(p); { const 줄 = p.locator('.shop-row').filter({ hasText: '연근' }); await 줄.locator('button').last().click(); await p.waitForTimeout(900) }
본다('앱에서 지우면 위젯에서도 빠진다', !(await 상태(p)).장.some((x) => x.name === '연근') && await p.evaluate(() => !window.__온.at(-1).items.some((x) => x.n === '연근')))
// 길이 끊긴 것을 알아챈다 — 껍데기가 대답(pong)하다가 재워진 폰
{ 부름.length = 0; const 감 = 부름
const 돌아옴 = async () => { await p.evaluate(() => document.dispatchEvent(new Event('visibilitychange'))); await p.waitForTimeout(1200) }, 누름 = async () => { await p.locator('.shop-row').first().click({ position: { x: 3, y: 3 } }).catch(() => p.mouse.click(200, 90)); await p.waitForTimeout(700) }
await p.evaluate(() => { const m = new MessageChannel(); window.__온 = []; window.__대답 = false; m.port1.onmessage = (e) => { window.__온.push(JSON.parse(e.data)); if (window.__대답) m.port1.postMessage('{"pong":1}') }; window.__문 = m.port1; window.postMessage('', '*', [m.port2]) }); await p.waitForTimeout(400)
await 돌아옴(); await 누름(); 본다('처음부터 대답이 없는 길도 끊긴 것으로 알아챈다', 감.length === 1 && 감[0].startsWith('intent://list?s=1&d='), 감.length + '번'); 감.length = 0; await p.waitForTimeout(3100)
await p.evaluate(() => { window.__대답 = true }); await 돌아옴(); await 누름(); 본다('대답이 오면 그대로 글문을 쓴다', 감.length === 0)
await p.evaluate(() => { window.__대답 = false }); await 돌아옴(); 본다('끊겨도 누르기 전에는 가만히 있는다', 감.length === 0); await 누름(); 본다('끊겼으면 한 번 누를 때 위젯에 물어본다(s=1)', 감.length === 1 && 감[0].startsWith('intent://list?s=1&d='), 감.length + '번'); await 누름(); 본다('또 누른다고 자꾸 묻지 않는다', 감.length === 1)
await p.getByLabel('살 재료 적기').fill('참나물'); await p.keyboard.press('Enter'); await p.waitForTimeout(900); 본다('글을 적는 동안에는 안 끼어든다', 감.length === 1); await p.evaluate(() => document.activeElement.blur()); await 누름(); 본다('끊긴 채 앱에서 적은 것도 다음 누름에 위젯으로 간다', 감.length === 2 && decodeURIComponent(감[1]).includes('참나물'))
await p.evaluate(() => { const m = new MessageChannel(); m.port1.onmessage = () => m.port1.postMessage('{"pong":1}'); window.postMessage('', '*', [m.port2]) }); await p.waitForTimeout(500); await 돌아옴(); await 누름(); 본다('다시 이어지면 글문으로 돌아간다', 감.length === 2) }
{ const 담 = p.getByRole('button', { name: '담기', exact: true }).first(); await 담.scrollIntoViewIfNeeded(); await 담.click(); await p.waitForTimeout(400); if (OUT) await p.screenshot({ path: OUT + '/장바구니담기.png' })
본다('주부의 장바구니에서 담아도 아래에 크게 알린다', await p.evaluate(() => { const r = document.querySelector('.cart-pop')?.getBoundingClientRect(), n = document.querySelector('.bottom-nav')?.getBoundingClientRect(); return !!r && r.height > 70 && r.top > innerHeight / 2 && r.bottom <= n.top })); await p.waitForTimeout(2900); 본다('저절로 사라진다', (await p.locator('.cart-pop').count()) === 0) }
await p.close(); p = await 열기('?wshell=1&w=0'); await 장보기(p); 본다('메모를 아직 안 붙인 폰에는 위쪽에 위젯 띠', (await p.locator('.wg-band').count()) === 1 && (await 단추()) === 0 && await p.evaluate(() => document.querySelector('.wg-band').getBoundingClientRect().bottom < document.querySelector('[aria-label="살 재료 적기"]').getBoundingClientRect().top))
await p.close(); p = await 열기('?wshell=1&wops=%7Bbroken'); 본다('깨진 소식에도 앱이 켜진다', (await p.locator('.nav-item').count()) > 0)
await p.close()
// 🔒 밖에서 만든 링크로는 아무것도 못 넣는다(2026-12-30 검토)
const 나쁜 = encodeURIComponent(JSON.stringify([{ k: 'evil', t: 'cost', i: 'e1', w: 9999999, c: 'out', m: '가짜' }]))
for (const [이름, 꼬리, 앱안] of [['인터넷 창에서 연 가짜 링크는 안 들어온다', '?wshell=1&wops=' + 나쁜, false], ['물음표 뒤 가짜 링크도 안 들어온다', '?x=1&wops=' + 나쁜, true]]) { p = await 열기(꼬리, 앱안); 본다(이름, !(await 상태(p)).돈.some((x) => x.id === 'e1' || x.memo === '가짜')); await p.close() }
// 켜 둔 채 위젯을 또 누른다 = 주소의 # 뒤만 바뀐다
p = await 열기('?wshell=1&go=recipe:basic-kkomak-muchim'); await p.waitForTimeout(400)
const 또 = async (꼬리) => { await p.evaluate((h) => { location.hash = h }, `wshell=1&n=${Math.random()}&${꼬리}`); await p.waitForTimeout(1200) }
await 또('go=money&wops=' + encodeURIComponent(JSON.stringify([{ k: 'k20', t: 'cost', i: 'c20', w: 7000, c: 'out', m: '김밥', d: '2026-12-30' }])))
본다('켜 둔 채 가계부를 누르면 레시피가 닫히고 가계부가 열린다', (await p.locator('.fc-top').count()) === 1 && !(await p.evaluate(() => location.hash)))
본다('켜 둔 채 적은 것도 들어온다', (await 상태(p)).돈.some((x) => x.id === 'c20'))
await 또('go=gather'); 본다('켜 둔 채 「요리 담기」를 누르면 고르기가 열린다', (await p.locator('.gather').count()) === 1)
await p.goBack(); await p.waitForTimeout(700); 본다('뒤로 가면 고르기만 닫힌다', (await p.locator('.gather').count()) === 0 && (await p.locator('.nav-item').count()) > 0)
await 또('go=recipe:basic-kkomak-muchim'); 본다('켜 둔 채 레시피를 누르면 그 레시피', (await p.getByText('장보기 담기').count()) > 0)
await 또('go=recipe:basic-eopneun-pyeon'); 본다('지운 레시피를 눌러도 안 죽는다', (await p.getByText('레시피를 찾을 수 없어요').count()) > 0)
await p.close()
const 많 = Array.from({ length: 200 }, (_, i) => ({ k: 'm' + i, t: 'cost', i: 'mm' + i, w: 1000 + i, c: 'out', m: '양념치킨 반마리 ' + i, d: '2026-12-30' })), 많은 = () => s.돈.filter((x) => String(x.id).startsWith('mm')).length
p = await 열기('?wshell=1&wops=' + encodeURIComponent(JSON.stringify(많))); await p.waitForTimeout(800); s = await 상태(p); 본다('200번 적은 것이 한 번에 다 들어온다', 많은() === 200)
await p.close(); p = await 열기('?wshell=1&wops=' + encodeURIComponent(JSON.stringify([{ k: 'x1', t: 'del', is: 'x' }, { k: 'x2', t: 'order', is: 5 }, ...많]))); await p.waitForTimeout(500); s = await 상태(p); 본다('또 와도 두 줄이 안 되고, 이상한 것이 섞여도 안 죽는다', 많은() === 200)
// 💰 빈 가계부가 든 판을 불러와도(로그인해서 받아오는 길과 같은 importAll) 폰의 가계부가 안 사라진다
const 옛돈 = s.돈.length; await p.locator('.nav-item').first().click(); await p.waitForTimeout(500); await p.getByLabel('설정', { exact: true }).first().click(); await p.waitForTimeout(900)
await p.locator('input[type=file][accept*=json]').first().setInputFiles({ name: 'b.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify({ app: 'hankki', recipes: [{ id: 'r1', title: '시험', ingredients: ['물'], steps: ['끓여요.'] }], folders: [], profile: {}, shoppingList: [], pantry: [], foodCost: [], diary: [] })) }); await p.waitForTimeout(900)
await p.getByRole('button', { name: '불러오기', exact: true }).last().click().catch(() => {}); await p.waitForTimeout(1500)
s = await 상태(p); const 왔나 = await p.evaluate(() => JSON.parse(localStorage.getItem('hankki:v1')).recipes.some((r) => r.id === 'r1'))
본다('빈 가계부가 든 판을 불러와도 폰의 가계부가 남는다', 왔나 && s.돈.length === 옛돈, `불러옴 ${왔나} · ${옛돈} → ${s.돈.length}줄`)
본다('화면 오류 0', 오류.length === 0, 오류.slice(0, 2).join(' | '))
await b.close(); srv.close(); console.log(실패 ? `⛔ ${실패}칸 실패` : `✅ ${통과}칸 전부 통과`); process.exit(실패 ? 1 : 0)
