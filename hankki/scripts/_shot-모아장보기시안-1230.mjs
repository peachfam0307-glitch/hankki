// 🧺 시안 — 레시피 여러 개 고르기 → 재료 모으기(냉장고에 있는 것 빼기) → 복사·담기 (앱 코드는 안 건드린다 · node … <폴더>)
import './_fresh.mjs'
import { chromium } from 'playwright'
import { readFileSync } from 'node:fs'
import { createServer } from 'node:http'
import { extname, join } from 'node:path'
import { allBasicRecipes } from '../src/data/basics.js'
import { ingredientName } from '../src/utils.js'
const OUT = process.argv[2], 고름 = ['제육볶음', '된장찌개', '어묵볶음'], DIST = join(new URL('..', import.meta.url).pathname, 'dist')
const 있음 = new Set(['양파', '두부', '달걀', '계란']), 양념 = /간장|고추장|된장|고춧가루|설탕|아우노슈가|올리고당|미림|맛술|후추|참기름|들기름|깨|소금|식용유|올리브유|굴소스|다진 ?마늘|육수|참치액|물엿|식초|매실/
const 모음 = new Map(); for (const t of 고름) { const r = allBasicRecipes.find((x) => x.title === t); if (!r) { console.log('⛔ 없음', t); continue } for (const l of r.ingredients) { if (/^[-—=]|^\[/.test(String(l).trim())) continue; const n = ingredientName(l).replace(/\s+[0-9].*$/, ''); if (n && n !== '물') 모음.set(n, (모음.get(n) || new Set()).add(t)) } }
const 다 = [...모음], 살것 = 다.filter(([n]) => !있음.has(n) && !양념.test(n)), 집 = 다.filter(([n]) => 있음.has(n)), 양 = 다.filter(([n]) => 양념.test(n) && !있음.has(n)); console.log('살것', 살것.map((x) => x[0]).join(','), '| 집', 집.map((x) => x[0]).join(','), '| 양념', 양.map((x) => x[0]).join(','))
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.json': 'application/json', '.woff2': 'font/woff2' }
const srv = createServer((q, s) => { let p = decodeURIComponent(q.url.split('?')[0]).replace(/^\/hankki/, ''); if (p === '/' || !p) p = '/index.html'
  let body, type = MIME[extname(p)] || 'application/octet-stream'; try { body = readFileSync(join(DIST, p)) } catch { body = readFileSync(join(DIST, 'index.html')); type = 'text/html' }
  s.writeHead(200, { 'content-type': type }); s.end(body) })
await new Promise((r) => srv.listen(0, r))
const { SEED_COACH_SEEN } = await import('../src/coach.js')
const 체 = (켬) => `<span style="flex:0 0 auto;width:25px;height:25px;border-radius:8px;display:inline-flex;align-items:center;justify-content:center;${켬 ? 'background:var(--brown)' : 'border:2px solid var(--line);background:var(--surface)'}">${켬 ? '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>' : ''}</span>`
const 줄 = ([n, t], 켬) => `<div style="display:flex;align-items:center;gap:11px;padding:10px 0;border-bottom:1px solid var(--line)">${체(켬)}<span style="font-size:17px;font-weight:600;color:var(--text);${켬 ? '' : 'opacity:.45'}">${n}</span><span style="margin-left:auto;font-size:13px;color:#978b80;white-space:nowrap">${t.size > 1 ? `${t.size}개 요리에` : [...t][0]}</span></div>`
const 머리 = (a, b) => `<div style="display:flex;align-items:baseline;gap:7px;margin:17px 0 2px"><b style="font-size:16px;color:var(--brown)">${a}</b><span style="font-size:13.5px;color:#978b80">${b}</span></div>`
const 칩 = ([n]) => `<span style="padding:8px 13px;border-radius:999px;background:var(--cream);font-size:15px;color:#7d7268">${n}</span>`
const 단추 = (t, 진) => `<span style="flex:1;min-width:0;display:flex;align-items:center;justify-content:center;min-height:50px;border-radius:15px;font-size:15.5px;font-weight:700;white-space:nowrap;${진 ? 'background:var(--brown);color:#fff' : 'background:var(--cream);color:var(--brown)'}">${t}</span>`
const 판 = `<div style="position:fixed;inset:0;z-index:9999;background:var(--bg, #fdf1e1);padding:22px 20px 0;overflow:hidden;font-family:inherit"><div style="font-size:24px;font-weight:800;color:var(--text)">세 끼 장보기</div><div style="margin-top:6px;font-size:14.5px;color:#978b80">${고름.join(' · ')}</div>
${머리('살 것', `${살것.length}개`)}${살것.map((x) => 줄(x, true)).join('')}
${머리('냉장고에 있어요', '뺐어요')}${집.map((x) => 줄(x, false)).join('')}
${머리('집에 있을 만한 양념', '떨어진 것만 눌러요')}<div style="display:flex;flex-wrap:wrap;gap:8px;margin-top:9px">${양.map(칩).join('')}</div>
<div style="position:absolute;left:0;right:0;bottom:0;padding:13px 20px 20px;background:var(--surface);border-top:1px solid var(--line)">${`<div style="display:flex">${단추(`${살것.length}개 장보기에 담기`, true)}</div><div style="display:flex;gap:9px;margin-top:9px">${단추('메모로 복사')}${단추('AI에게 부탁하기')}</div>`}</div></div>`
const 글 = `한끼 장보기\n(${고름.join(', ')})\n\n${살것.map(([n]) => '□ ' + n).join('\n')}`, 부탁 = `아래 재료를 컬리에서 찾아서 장바구니에 담아줘. 2~3인 가족이 먹을 양이고, 너무 큰 용량은 빼줘. 결제는 내가 할게.\n\n${살것.map(([n]) => '- ' + n).join('\n')}`
const 종이 = (h, t) => `<div style="margin-top:20px"><div style="font-size:15px;font-weight:700;color:var(--brown);margin-bottom:8px">${h}</div><div style="white-space:pre-wrap;padding:17px 18px;border-radius:18px;background:#fff;border:1px solid var(--line);font-size:16px;line-height:1.62;color:#3b342e">${t}</div></div>`
const 복사판 = `<div style="position:fixed;inset:0;z-index:9999;background:var(--bg, #fdf1e1);padding:4px 20px;overflow:hidden">${종이('메모로 복사하면', 글)}${종이('AI에게 부탁하기를 누르면', 부탁)}</div>`
const b = await chromium.launch()
const 열기 = async () => { const c = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 }); await c.addInitScript(SEED_COACH_SEEN)
  await c.addInitScript(() => { try { localStorage.setItem('hankki:onboarded', '1'); localStorage.setItem('hankki:news:off', '1') } catch {} })
  const p = await c.newPage(); await p.goto(`http://127.0.0.1:${srv.address().port}/`, { waitUntil: 'load' }); await p.waitForTimeout(2200)
  for (let i = 0; i < 3; i++) { if (!(await p.locator('.sheet-mask').count())) break; await p.keyboard.press('Escape'); await p.waitForTimeout(300) } return p }
const 얹기 = async (h, f) => { const p = await 열기(); await p.evaluate((x) => { const d = document.createElement('div'); d.innerHTML = x; document.body.append(d) }, h); await p.waitForTimeout(400); await p.screenshot({ path: `${OUT}/${f}.png` }) }
const 고르기 = async () => { const p = await 열기(); await p.locator('.nav-item', { hasText: '레시피' }).first().click(); await p.waitForTimeout(1300)
  await p.evaluate(({ 체크, 빈 }) => { const 카드 = [...document.querySelectorAll('.grid-card')].filter((e) => e.getBoundingClientRect().top < 780); 카드.forEach((c, i) => { const s = document.createElement('span'); s.innerHTML = [0, 1, 3].includes(i) ? 체크 : 빈; s.style.cssText = 'position:absolute;right:10px;top:10px;z-index:9;transform:scale(1.25)'; c.style.position = 'relative'; c.append(s) })
    const d = document.createElement('div'); d.style.cssText = 'position:fixed;left:16px;right:16px;bottom:96px;z-index:9999;display:flex;align-items:center;justify-content:space-between;padding:15px 16px 15px 20px;border-radius:20px;background:var(--brown);color:#fff;box-shadow:0 8px 24px rgba(0,0,0,.2)'; d.innerHTML = '<b style="font-size:17px">3개 골랐어요</b><span style="background:#fff;color:var(--brown);font-weight:800;font-size:15.5px;padding:10px 16px;border-radius:999px">재료 모으기</span>'; document.body.append(d) }, { 체크: 체(true), 빈: 체(false) })
  await p.waitForTimeout(400); await p.screenshot({ path: `${OUT}/1.png` }) }
await Promise.all([고르기(), 얹기(판, '2'), 얹기(복사판, '3')]); await b.close(); srv.close()
