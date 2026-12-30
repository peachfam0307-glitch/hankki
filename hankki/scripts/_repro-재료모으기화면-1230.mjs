// 🧪 재료 모으기 «화면» — 진짜로 눌러 본다 (창업자 2026-12-30 「오류나 버그거 생길수도 있으니까」)
//   node scripts/_repro-재료모으기화면-1230.mjs [캡처 폴더]
import './_fresh.mjs'
import { chromium } from 'playwright'
import { readFileSync } from 'node:fs'
import { createServer } from 'node:http'
import { extname, join } from 'node:path'
import { SEED_COACH_SEEN } from '../src/coach.js'
const OUT = process.argv[2], DIST = join(new URL('..', import.meta.url).pathname, 'dist')
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.json': 'application/json', '.woff2': 'font/woff2' }
const srv = createServer((q, s) => { let p = decodeURIComponent(q.url.split('?')[0]).replace(/^\/hankki/, ''); if (p === '/' || !p) p = '/index.html'
  let b, t = MIME[extname(p)] || 'application/octet-stream'; try { b = readFileSync(join(DIST, p)) } catch { b = readFileSync(join(DIST, 'index.html')); t = 'text/html' }
  s.writeHead(200, { 'content-type': t }); s.end(b) })
await new Promise((r) => srv.listen(0, r))
let 통과 = 0, 실패 = 0
const 본다 = (이름, 참, 덧 = '') => { 참 ? 통과++ : 실패++; console.log(참 ? '  ✓' : '  ✗', 이름, 덧) }
const b = await chromium.launch({ executablePath: process.env.SMOKE_CHROMIUM || undefined })
const 오류 = []
const 열기 = async (꼬리, 폭 = 390, 높이 = 844) => {
  const c = await b.newContext({ viewport: { width: 폭, height: 높이 }, deviceScaleFactor: 2, locale: 'ko-KR', permissions: ['clipboard-read', 'clipboard-write'] })
  await c.addInitScript(SEED_COACH_SEEN)
  await c.addInitScript(() => { try { localStorage.setItem('hankki:onboarded', '1'); localStorage.setItem('hankki:news:off', '1'); localStorage.setItem('hankki:nudge:cloudgate', '1'); localStorage.setItem('hankki:push:consent', 'no') } catch {} })
  const p = await c.newPage(); p.on('pageerror', (e) => 오류.push(String(e)))
  await p.goto(`http://127.0.0.1:${srv.address().port}/hankki/${꼬리}`, { waitUntil: 'load' }); await p.waitForTimeout(2200)
  for (let i = 0; i < 4; i++) { if (!(await p.locator('.sheet-mask').count())) break; await p.keyboard.press('Escape'); const x = p.locator('.sheet-mask button').filter({ hasText: /닫기|나중|괜찮/ }); if (await x.count()) await x.first().click().catch(() => {}); await p.waitForTimeout(350) }
  return p
}
const 탭 = async (p, 이름) => { await p.locator('.bottom-nav .nav-item, .nav-item').filter({ hasText: 이름 }).first().click(); await p.waitForTimeout(700) }
const 찍 = async (p, 이름) => { if (OUT) { await p.waitForTimeout(500); await p.screenshot({ path: `${OUT}/${이름}.png` }) } }
const 상태 = (p) => p.evaluate(() => { const s = JSON.parse(localStorage.getItem('hankki:v1') || '{}'); return { 장: (s.shoppingList || []).map((i) => [i.name, !!i.done, i.won || 0]), 냉: (s.pantry || []).map((i) => i.name), 편: (s.recipes || []).length } })
const 문 = /요리 골라서 재료 모으기/
const 고른다 = async (p, 제목) => { await p.getByLabel('요리 찾기').fill(제목); await p.waitForTimeout(250); await p.locator('.gather-row').filter({ has: p.locator('b', { hasText: new RegExp('^' + 제목 + '$') }) }).first().click() }

// 1) 열쇠가 없으면 아무 데도 안 보인다
{ const p = await 열기(''); await 탭(p, '장보기'); 본다('열쇠가 없으면 단추가 없다', (await p.getByText(문).count()) === 0); await p.context().close() }

// 2) 장보기에서
const p = await 열기('?' + encodeURIComponent('모으기') + '=1')
await 탭(p, '장보기')
const 적기 = p.getByLabel('살 재료 적기')
for (const t of ['감자', '두부', '고추']) { await 적기.fill(t); await p.keyboard.press('Enter'); await p.waitForTimeout(150) }
for (const t of ['감자', '두부', '고추']) { await p.locator('.shop-row').filter({ hasText: t }).locator('.check-box').click(); await p.waitForTimeout(150) }
await 적기.fill('대파'); await p.keyboard.press('Enter'); await p.waitForTimeout(700)
const 전 = await 상태(p); await 찍(p, '0-장보기')
await p.getByText(문).click(); await p.waitForTimeout(500)
본다('고르기 화면이 뜬다', (await p.locator('.gather').count()) === 1)
본다('요리를 안 고르면 단추가 잠긴다', await p.locator('.gather-foot .btn-primary').isDisabled())
for (const t of ['제육볶음', '된장찌개', '어묵볶음']) await 고른다(p, t)
await p.getByLabel('요리 찾기').fill(''); await 찍(p, '1-고르기')
본다('「3개 요리 재료 모으기」', /3개 요리/.test(await p.locator('.gather-foot').innerText()))
await p.locator('.gather-foot .btn-primary').click(); await p.waitForTimeout(400); await 찍(p, '2-모은것')
const 줄 = (n) => p.locator('.gather-row').filter({ has: p.locator('b', { hasText: new RegExp('^' + n + '$') }) })
본다('냉장고에 있는 감자·두부는 꺼져 있다', (await 줄('감자').getAttribute('aria-pressed')) === 'false' && (await 줄('두부').getAttribute('aria-pressed')) === 'false')
본다('청양고추는 살 것 + 냉장고 고추 알림', (await 줄('청양고추').getAttribute('aria-pressed')) === 'true' && /냉장고에 있어요: 고추/.test(await 줄('청양고추').innerText()))
본다('양념은 처음엔 다 꺼져 있다', (await p.locator('.gather-spice[data-on="true"]').count()) === 0)
본다('아직 아무것도 저장 안 했다', JSON.stringify(await 상태(p)) === JSON.stringify(전))
await 줄('감자').click(); await 줄('양배추').click(); await p.locator('.gather-spice', { hasText: /^참기름$/ }).click()
await p.getByText('메모로 복사').click(); await p.waitForTimeout(400)
const 복 = await p.evaluate(() => navigator.clipboard.readText()), 칸글 = await p.getByLabel('복사할 글').inputValue()
본다('복사된 글 = 화면의 글', 복 === 칸글); 본다('켠 것만 복사된다', /□ 감자/.test(복) && /□ 참기름/.test(복) && !/양배추/.test(복) && !/두부/.test(복))
await p.getByLabel('복사할 글').scrollIntoViewIfNeeded(); await 찍(p, '3-복사')
// 뒤로 가기
await p.goBack(); await p.waitForTimeout(400); 본다('뒤로 = 고르기로', (await p.getByLabel('요리 찾기').count()) === 1)
본다('고른 요리가 그대로', (await p.locator('.gather-chips .pill').count()) === 3)
await p.goBack(); await p.waitForTimeout(400); 본다('한 번 더 뒤로 = 장보기로', (await p.locator('.gather').count()) === 0 && (await p.getByText(문).count()) === 1)
본다('뒤로 나가면 저장된 게 없다', JSON.stringify(await 상태(p)) === JSON.stringify(전))
// 다시 열어 담기
await p.getByText(문).click(); await p.waitForTimeout(300)
for (const t of ['제육볶음', '된장찌개', '어묵볶음']) await 고른다(p, t)
await p.locator('.gather-foot .btn-primary').click(); await p.waitForTimeout(300)
await 줄('감자').click()
const 글수 = Number((await p.locator('.gather-foot .btn-primary').innerText()).match(/\d+/)[0])
await p.locator('.gather-foot .btn-primary').click(); await p.waitForTimeout(900); await 찍(p, '4-담은뒤')
const 후 = await 상태(p)
본다('담으면 판이 닫힌다', (await p.locator('.gather').count()) === 0)
본다('전에 산 감자를 다시 담을 수 있다', 후.장.filter((x) => x[0] === '감자').length === 2 && 후.장.some((x) => x[0] === '감자' && !x[1]))
본다('이미 적힌 대파는 두 번 안 담긴다', 후.장.filter((x) => x[0] === '대파').length === 1)
본다('담긴 수가 맞다', 후.장.length === 전.장.length + 글수 - 1, `${전.장.length} → ${후.장.length}`)
본다('레시피·냉장고는 그대로', 후.편 === 전.편 && JSON.stringify(후.냉) === JSON.stringify(전.냉))
await p.goBack(); await p.waitForTimeout(500); 본다('담은 뒤 뒤로 가기가 엉키지 않는다', (await p.locator('.bottom-nav, .nav-item').count()) > 0)
// 일곱까지
await 탭(p, '장보기'); await p.getByText(문).click(); await p.waitForTimeout(400)
for (let i = 0; i < 8; i++) await p.locator('.gather-row').nth(i).click()
본다('여덟째는 막고 알려 준다', (await p.locator('.gather-chips .pill').count()) === 7 && /7개까지/.test(await p.locator('.gather-foot').innerText()))
await 찍(p, '5-일곱'); await p.locator('.gather-foot .btn-primary').click(); await p.waitForTimeout(400); await 찍(p, '6-일곱모음')
본다('다음 화면은 맨 위부터 보인다', await p.evaluate(() => document.querySelector('.gather-body').scrollTop === 0))
본다('가로로 안 넘친다', await p.evaluate(() => { const e = document.querySelector('.gather-body'); return e.scrollWidth <= e.clientWidth }))
await p.context().close()

// 3) 레시피에서
const d = await 열기('?' + encodeURIComponent('모으기') + '=1', 360, 740)
await 탭(d, '레시피'); await d.locator('.grid-card').first().click(); await d.waitForTimeout(900)
const 단 = d.getByText('다른 요리랑 같이 장보기'); await 단.scrollIntoViewIfNeeded(); await 찍(d, '7-레시피'); await 단.click(); await d.waitForTimeout(400)
본다('레시피에서 열면 그 요리가 골라져 있다', (await d.locator('.gather-chips .pill').count()) === 1)
await d.getByLabel('요리 찾기').fill('없는요리이름'); await d.waitForTimeout(200); 본다('못 찾으면 알려 준다', (await d.getByText('찾는 요리가 없어요').count()) === 1)
await d.getByLabel('닫기').click(); await d.waitForTimeout(500); 본다('닫으면 레시피로', (await 단.count()) === 1)
await d.goBack(); await d.waitForTimeout(600); 본다('뒤로 = 목록으로', (await d.locator('.grid-card').count()) > 0)
본다('화면 오류 0', 오류.length === 0, 오류.slice(0, 2).join(' | '))
await b.close(); srv.close(); console.log(실패 ? `⛔ ${실패}칸 실패` : `✅ ${통과}칸 전부 통과`); process.exit(실패 ? 1 : 0)
