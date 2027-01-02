// 🧪 가계부 한눈에 셋(오늘·이번 주·이번 달) ＋ 「기간 정하기」 한 창 — 창업자 2026-12-31 「시안대로 만들어줘」
//   쓰는 법: SMOKE_CHROMIUM=/opt/pw-browsers/chromium node scripts/_repro-가계부기간-1231.mjs [그림 폴더]
import './_fresh.mjs'
import { chromium } from 'playwright'
import { readFileSync } from 'node:fs'
import { createServer } from 'node:http'
import { extname, join } from 'node:path'
import { SEED_COACH_SEEN } from '../src/coach.js'
import { 같은날열림 } from '../src/utils.js'
const OUT = process.argv[2], DIST = join(new URL('..', import.meta.url).pathname, 'dist')
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.json': 'application/json', '.woff2': 'font/woff2' }
const srv = createServer((q, s) => { let p = decodeURIComponent(q.url.split('?')[0]).replace(/^\/hankki/, ''); if (p === '/' || !p) p = '/index.html'
  let b, t = MIME[extname(p)] || 'application/octet-stream'; try { b = readFileSync(join(DIST, p)) } catch { b = readFileSync(join(DIST, 'index.html')); t = 'text/html' }
  s.writeHead(200, { 'content-type': t }); s.end(b) })
await new Promise((r) => srv.listen(0, r))
let 통과 = 0, 실패 = 0; const 본다 = (이름, 참, 덧 = '') => { 참 ? 통과++ : 실패++; console.log(참 ? '  ✓' : '  ✗', 이름, 참 ? '' : 덧) }
const b = await chromium.launch({ executablePath: process.env.SMOKE_CHROMIUM || undefined }), 오류 = []
const 열기 = async (씨, { 폭 = 390, 높이 = 844, 위젯 = false, 창업자 = false } = {}) => {
  const c = await b.newContext({ viewport: { width: 폭, height: 높이 }, deviceScaleFactor: 2, locale: 'ko-KR', timezoneId: 'Asia/Seoul' })
  await c.clock.setFixedTime(new Date('2026-12-31T12:00:00+09:00'))   // 해가 바뀌는 주·달이라 경계가 다 걸린다
  await c.addInitScript(SEED_COACH_SEEN)
  await c.addInitScript((w) => { try { localStorage.setItem('hankki:onboarded', '1'); localStorage.setItem('hankki:news:off', '1'); localStorage.setItem('hankki:nudge:cloudgate', '1'); localStorage.setItem('hankki:push:consent', 'no'); sessionStorage.setItem('hankki:shopView', 'cost'); if (w) sessionStorage.setItem('hankki:wshell', '1') } catch { /* */ } }, 위젯)
  if (창업자) await c.addInitScript(() => { try { localStorage.setItem('hankki:founder', 'x') } catch { /* */ } })
  const p = await c.newPage(); p.on('pageerror', (e) => 오류.push(String(e)))
  const 주소 = `http://127.0.0.1:${srv.address().port}/hankki/`
  await p.goto(주소, { waitUntil: 'domcontentloaded' }); await p.waitForTimeout(1500)
  if (씨) { await p.evaluate((x) => { const s = JSON.parse(localStorage.getItem('hankki:v1')); Object.assign(s, x); localStorage.setItem('hankki:v1', JSON.stringify(s)) }, 씨); await p.reload({ waitUntil: 'domcontentloaded' }); await p.waitForTimeout(1500) }
  await p.locator('.nav-item').filter({ hasText: '냉장고' }).first().click(); await p.waitForTimeout(500)
  return p
}
const 줄 = [['2026-12-31', 18000, '치킨'], ['2026-12-30', 9000, '김밥'], ['2026-12-28', 32400, ''], ['2026-12-14', 27000, '짜장면'], ['2026-12-05', 5000, '떡볶이']].map(([d, won, memo], i) => ({ id: 's' + i, k: memo ? 'out' : 'shop', won, memo, d }))
const 칸 = (p) => p.locator('.fc-tiles button').allInnerTexts().then((a) => a.map((t) => t.split(/\s*\n\s*/).join('|')))
const 예산 = (p) => p.evaluate(() => JSON.parse(localStorage.getItem('hankki:v1')).foodBudget || {})
const 찍 = (p, n) => OUT && p.screenshot({ path: join(OUT, `가계부기간-${n}.png`) })

let p = await 열기({ foodCost: 줄 })
let a = await 칸(p)
본다('처음엔 1일 · 월요일부터 센다', a.join(' ') === '오늘|18,000원|12월 31일 이번 주|59,400원|12.28 ~ 1.3 이번 달|91,400원|12.1 ~ 12.31', a.join(' '))
본다('처음 켜진 칸은 이번 주', (await p.locator('.fc-tiles .on').innerText()).startsWith('이번 주'))
await 찍(p, '1-처음')
await p.locator('.fc-set').click(); await p.waitForTimeout(400)
본다('위젯이 없는 사람에게는 위젯 얘기를 안 한다', !(await p.locator('.fc-span').innerText()).includes('위젯'))
본다('처음 열면 숫자 칸도 요일 일곱 개도 없다', await p.locator('.fc-span-num').count() === 0 && await p.locator('.fc-span-days').count() === 0)
await 찍(p, '2-창처음')
await p.getByText('날짜 정하기').click()
본다('숫자를 안 적으면 저장이 잠긴다', await p.locator('.fc-save').isDisabled())
for (const [v, 되나] of [['0', false], ['29', false], ['31', false], ['가12', true], ['28', true], ['1', true], ['12', true]]) { await p.getByLabel('매달 며칠부터').fill(v); 본다(`「${v}」 = ${되나 ? '된다' : '잠긴다'}`, await p.locator('.fc-save').isDisabled() !== 되나) }
await p.getByText('요일 정하기').click(); await p.getByLabel('수요일', { exact: true }).click()
const 결과 = await p.locator('.fc-span-res').allInnerTexts()
본다('고르는 자리에서 기간이 보인다', 결과.join(' / ') === '12월 12일 ~ 1월 11일 / 12월 30일 수 ~ 1월 5일 화', 결과.join(' / '))
await p.waitForTimeout(200); await 찍(p, '3-창바꿈')
본다('저장 전에는 안 바뀐다', !(await 예산(p)).start)
await p.locator('.fc-save').click(); await p.waitForTimeout(700)
let f = await 예산(p); 본다('저장하면 달과 주가 같이 적힌다', f.start === 12 && f.wstart === 3, JSON.stringify(f))
a = await 칸(p); 본다('세 칸이 바로 새 기간으로 센다', a.join(' ') === '오늘|18,000원|12월 31일 이번 주|27,000원|12.30 ~ 1.5 이번 달|86,400원|12.12 ~ 1.11', a.join(' '))
본다('지금 기간이 한 줄로 적혀 있다', (await p.locator('.fc-set').innerText()).startsWith('매달 12일 · 매주 수요일부터'))
await p.waitForTimeout(2600); await 찍(p, '4-바꾼뒤')
await p.locator('.fc-set').click(); await p.waitForTimeout(300)
본다('다시 열면 정한 값이 그대로 켜져 있다', await p.getByLabel('매달 며칠부터').inputValue() === '12' && await p.locator('.fc-span-days .on').innerText() === '수')
await p.getByText('1일부터', { exact: true }).click(); await p.getByText('일요일부터').click(); await p.locator('.fc-save').click(); await p.waitForTimeout(500)
f = await 예산(p); 본다('단추 하나로 1일 · 일요일', f.start === 1 && f.wstart === 0, JSON.stringify(f))
await p.locator('.fc-tiles button').nth(0).click(); await p.waitForTimeout(200)
본다('오늘을 누르면 오늘 것만', await p.locator('.fc-row').count() === 1 && await p.locator('.fc-bud-new').count() === 0)
await 찍(p, '5-오늘')
await p.locator('.fc-tiles button').nth(2).click(); 본다('이번 달을 누르면 달 예산을 정한다', (await p.locator('.fc-bud-new').innerText()) === '이번 달 예산 정하기')
await p.getByText('다른 날짜 보기').click(); await p.locator('.fc-range input').nth(0).fill('2026-12-05'); await p.locator('.fc-range input').nth(1).fill('2026-12-14')
본다('다른 날짜 보기 = 그 사이만', (await p.locator('.fc-v').innerText()).startsWith('32,000'))
await 찍(p, '6-다른날짜'); await p.getByText('이번 주로 돌아가기').click()
본다('이번 주로 돌아온다', (await p.locator('.fc-tiles .on').innerText()).startsWith('이번 주'))
await p.context().close()

p = await 열기({ foodCost: 줄.map((x) => ({ ...x, won: 9999999 })), foodBudget: { w: 200000, m: 400000, start: 12, wstart: 3 } }, { 폭: 320, 높이: 640, 위젯: true })
const 넘친것 = () => p.evaluate(() => [...document.querySelectorAll('.fc-tiles button > *, .fc-set span')].filter((e) => e.scrollWidth > e.clientWidth + 1 || e.getBoundingClientRect().right > e.parentElement.getBoundingClientRect().right + .5).map((e) => e.textContent))
let 넘침 = await 넘친것(); 본다('제일 좁은 폰에서 큰돈도 칸을 안 넘는다', 넘침.length === 0, 넘침.join())
const 넓은글꼴 = await p.addStyleTag({ content: '.fc-tiles * { font-family: "DejaVu Sans", Arial, sans-serif !important }' }); 넘침 = await 넘친것()
본다('넓은 글꼴로 떠도 안 넘는다(배포 서버가 그랬다)', 넘침.length === 0, 넘침.join()); await 넓은글꼴.evaluate((e) => e.remove())
await 찍(p, '7-좁은폰')
await p.locator('.fc-set').click(); await p.waitForTimeout(400)
본다('위젯이 있으면 똑같이 바뀐다고 말한다', (await p.locator('.fc-span').innerText()).includes('앱과 위젯이 똑같이 바뀌어요'))
await p.locator('.fc-save').scrollIntoViewIfNeeded(); await p.waitForTimeout(200)
본다('제일 좁은 폰에서도 저장이 눌린다', await p.evaluate(() => { const r = document.querySelector('.fc-save').getBoundingClientRect(); return r.bottom <= innerHeight && document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2)?.className.includes('fc-save') }))
await 찍(p, '8-좁은창'); await p.context().close()
// ⌨️ 키보드가 떴을 때 — 창업자 갤럭시에서 앱에 남은 높이 = 232 (2026-12-31 캡처)
p = await 열기({ foodCost: 줄, foodBudget: { w: 0, m: 0, start: 13, wstart: 3 } }, { 폭: 384, 높이: 800 })
await p.locator('.fc-set').click(); await p.waitForTimeout(400); await p.getByLabel('매달 며칠부터').click(); await p.setViewportSize({ width: 384, height: 232 }); await p.waitForTimeout(1100)
본다('키보드가 떠도 숫자 · 기간 · 저장이 다 보인다', await p.evaluate(() => ['.fc-span-num input', '.fc-span-res', '.fc-span-foot .fc-save'].every((q) => { const e = document.querySelector(q), r = e.getBoundingClientRect(), 위 = document.elementFromPoint(r.x + r.width / 2, r.y + 3), 밑 = document.elementFromPoint(r.x + r.width / 2, r.bottom - 3); return 위 === e && 밑 === e })))
await 찍(p, '9-키보드'); await p.keyboard.type('25'); 본다('누르고 바로 치면 새 숫자가 된다', await p.getByLabel('매달 며칠부터').inputValue() === '25')
await p.locator('.fc-save').click(); await p.waitForTimeout(400); 본다('키보드가 뜬 채 저장된다', (await 예산(p)).start === 25); await p.context().close()
// 🗓 기간과 금액을 내가 정한다 (창업자 2027-01-02 「본인이 간단입력으로 기간 금액정하게」)
const 누르기 = async (p, 글) => { for (const n of 글) await p.locator('.fc-key', { hasText: new RegExp('^' + n + '$') }).first().click() }
if (!같은날열림) {
  p = await 열기({ foodCost: 줄 }); await p.getByText('이번 주 예산 정하기').click(); await p.waitForTimeout(400)
  본다('여는 날 전 유저에게는 옛 창 그대로', await p.getByLabel('언제부터').count() === 0 && (await p.locator('.fc-ask-t').innerText()).startsWith('이번 주 식비'))
  await 누르기(p, ['2', '0', '000', '0']); await p.locator('.fc-save').click(); await p.waitForTimeout(400)
  f = await 예산(p); 본다('옛 창으로 정해도 한 주 그대로', f.w === 200000 && !f.wl, JSON.stringify(f)); await p.context().close()
}
p = await 열기({ foodCost: 줄 }, { 폭: 360, 높이: 780, 창업자: true })
await p.getByText('기간과 예산 정하기').click(); await p.waitForTimeout(400)
본다('처음엔 이번 주가 들어 있다', await p.getByLabel('언제부터').inputValue() === '2026-12-28' && await p.getByLabel('언제까지').inputValue() === '2027-01-03')
await p.getByLabel('언제까지').fill('2027-01-10'); await 누르기(p, ['2', '0', '000', '0'])
본다('날짜를 고르면 몇 주인지 말해 준다', (await p.locator('.fc-bud-len').innerText()).startsWith('2주 동안'), await p.locator('.fc-bud-len').innerText())
본다('지난 2주에 쓴 돈', (await p.locator('.fc-bud-ref').innerText()) === '지난 2주엔 27,000원 썼어요', await p.locator('.fc-bud-ref').innerText())
await 찍(p, '10-기간창')
await p.getByLabel('언제까지').fill('2026-12-20'); 본다('거꾸로 된 날짜는 저장이 잠긴다', await p.locator('.fc-save').isDisabled())
await p.getByLabel('언제까지').fill(''); 본다('날짜가 비면 저장이 잠긴다', await p.locator('.fc-save').isDisabled())
await p.getByLabel('언제까지').fill('2027-01-10'); await p.locator('.fc-save').click(); await p.waitForTimeout(2800)
f = await 예산(p); 본다('기간과 금액이 적힌다', f.w === 200000 && f.wl === 14 && f.wa === '2026-12-28', JSON.stringify(f))
본다('가운데 칸이 2주가 된다', (await 칸(p))[1] === '이번 2주|59,400원|12.28 ~ 1.10', (await 칸(p))[1])
본다('남은 돈 · 한 줄 설명', (await p.locator('.fc-bud-s').innerText()).includes('140,600원 남았어요') && (await p.locator('.fc-set').innerText()).startsWith('매달 1일 · 12월 28일부터 2주씩'), await p.locator('.fc-set').innerText())
넘침 = await 넘친것(); 본다('칸을 안 넘는다', 넘침.length === 0, 넘침.join()); await 찍(p, '11-2주')
await p.clock.setFixedTime(new Date('2027-01-11T09:00:00+09:00')); await p.reload({ waitUntil: 'domcontentloaded' }); await p.waitForTimeout(1500); await p.locator('.nav-item').filter({ hasText: '냉장고' }).first().click(); await p.waitForTimeout(500)
본다('끝나면 다음 2주가 저절로', (await 칸(p))[1] === '이번 2주|0원|1.11 ~ 1.24', (await 칸(p))[1])
await p.locator('.fc-set').click(); await p.waitForTimeout(300); await p.locator('.fc-save').click(); await p.waitForTimeout(300); 본다('기간 창을 열었다 저장만 해도 안 바뀐다', (await 예산(p)).wl === 14)
await p.locator('.fc-set').click(); await p.waitForTimeout(300); await p.getByText('월요일부터', { exact: true }).click(); await p.locator('.fc-save').click(); await p.waitForTimeout(300)
본다('요일을 고르면 한 주로 돌아간다', (await 칸(p))[1].startsWith('이번 주|') && !(await 예산(p)).wl); await p.context().close()
// 🗓 「바꾸기」 창에서도 날짜와 금액으로(창업자 2027-01-02 「1.2일부터 13일까지 30만원만 쓰고싶다」)
if (!같은날열림) { p = await 열기({ foodCost: 줄 }); await p.locator('.fc-set').click(); await p.waitForTimeout(300); 본다('여는 날 전 유저의 바꾸기 창은 그대로', await p.getByText('기간과 금액 정하기').count() === 0); await p.context().close() }
p = await 열기({ foodCost: 줄, foodBudget: { w: 70000, m: 0 } }, { 폭: 360, 높이: 780, 창업자: true })
await p.locator('.fc-set').click(); await p.waitForTimeout(300); await p.getByText('기간과 금액 정하기').click()
본다('금액이 없으면 잠긴다', await p.locator('.fc-save').isDisabled())
await p.getByLabel('언제까지').fill('2027-01-11'); await p.getByLabel('금액', { exact: true }).fill('300000')
await p.getByLabel('이번 달 금액').fill('5000'); 본다('달 금액도 만 원부터', await p.locator('.fc-save').isDisabled()); await p.getByLabel('이번 달 금액').fill('600000')
본다('금액에 쉼표 · 며칠인지', await p.getByLabel('금액', { exact: true }).inputValue() === '300,000' && (await p.locator('.fc-span-res').nth(1).innerText()).startsWith('12일 동안'), await p.locator('.fc-span-res').nth(1).innerText())
await p.waitForTimeout(300); await 찍(p, '12-바꾸기창'); await p.locator('.fc-save').click(); await p.waitForTimeout(500)
f = await 예산(p); 본다('바꾸기 창에서 정한 기간과 금액이 적힌다', f.w === 300000 && f.m === 600000 && f.wl === 12 && f.wa === '2026-12-31', JSON.stringify(f))
본다('가운데 칸이 이번 12일', (await 칸(p))[1].endsWith('12.31 ~ 1.11') && (await 칸(p))[1].startsWith('이번 12일'), (await 칸(p))[1])
await p.locator('.fc-set').click(); await p.waitForTimeout(300); 본다('다시 열면 금액이 들어 있다', await p.getByLabel('금액', { exact: true }).inputValue() === '300,000')
await p.getByLabel('금액', { exact: true }).click(); await p.setViewportSize({ width: 360, height: 260 }); await p.waitForTimeout(1100)
const 보이나 = (이름) => p.evaluate((이름) => ['.fc-span-own input[aria-label="' + 이름 + '"]', '.fc-span-foot .fc-save'].every((q) => { const e = document.querySelector(q), r = e.getBoundingClientRect(); return document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2) === e }), 이름)
본다('키보드가 떠도 금액과 저장이 보인다', await 보이나('금액')); await 찍(p, '13-키보드금액')
await p.getByLabel('이번 달 금액').click(); await p.waitForTimeout(1100); 본다('키보드가 떠도 달 금액과 저장이 보인다', await 보이나('이번 달 금액')); await 찍(p, '14-키보드달금액')
await p.getByLabel('이번 달 금액').fill(''); await p.locator('.fc-save').click(); await p.waitForTimeout(400); f = await 예산(p); 본다('달 금액을 비우면 없어지고 기간은 그대로', f.m === 0 && f.w === 300000 && f.wl === 12, JSON.stringify(f))
await p.context().close()
p = await 열기({ foodCost: 줄, foodBudget: { w: 90000, m: 0, wl: 10, wa: '2026-12-25' } })
본다('열흘도 된다', (await 칸(p))[1] === '이번 10일|59,400원|12.25 ~ 1.3', (await 칸(p))[1]); await p.context().close()
본다('오류 0', 오류.length === 0, 오류.join())
await b.close(); srv.close(); console.log(`통과 ${통과} · 실패 ${실패}`); process.exit(실패 ? 1 : 0)
