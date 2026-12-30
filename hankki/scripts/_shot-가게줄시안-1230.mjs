// 🛍 시안 — 「장보기 담기」 아래 가게 줄 ＋ AI 부탁 (앱 코드는 안 건드리고 진짜 화면에 얹어 찍는다 · node … <폴더>)
import './_fresh.mjs'
import { chromium } from 'playwright'
import { readFileSync } from 'node:fs'
import { createServer } from 'node:http'
import { extname, join } from 'node:path'
const OUT = process.argv[2], DIST = join(new URL('..', import.meta.url).pathname, 'dist')
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.json': 'application/json', '.woff2': 'font/woff2' }
const srv = createServer((q, s) => { let p = decodeURIComponent(q.url.split('?')[0]).replace(/^\/hankki/, ''); if (p === '/' || !p) p = '/index.html'
  let body, type = MIME[extname(p)] || 'application/octet-stream'; try { body = readFileSync(join(DIST, p)) } catch { body = readFileSync(join(DIST, 'index.html')); type = 'text/html' }
  s.writeHead(200, { 'content-type': type }); s.end(body) })
await new Promise((r) => srv.listen(0, r))
const { SEED_COACH_SEEN } = await import('../src/coach.js')
const 바깥 = '<path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>', 복사 = '<rect x="8" y="8" width="12" height="12" rx="2.5"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/>'
const 그림 = (d, c, w = 16) => `<svg width="${w}" height="${w}" viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" style="flex:0 0 auto">${d}</svg>`
const 가게 = (이름) => `<span style="flex:1;min-width:0;display:flex;align-items:center;justify-content:center;gap:5px;min-height:46px;border-radius:14px;background:var(--surface);border:1px solid var(--line);font-size:15.5px;font-weight:700;color:var(--text);white-space:nowrap">${이름}${그림(바깥, 'var(--sub, #9a8f84)', 14)}</span>`
const 가게줄 = `<div style="display:flex;gap:8px;margin-top:9px">${['쿠팡', '컬리', '이마트몰'].map(가게).join('')}</div>`
const AI = `<div style="display:flex;align-items:center;gap:10px;margin-top:9px;padding:12px 14px;border-radius:14px;background:var(--cream)"><span style="flex:1;min-width:0"><span style="display:block;font-size:15.5px;font-weight:700;color:var(--text)">AI에게 장보기 부탁하기</span><span style="display:block;margin-top:3px;font-size:13.5px;line-height:1.45;color:var(--text-sub, #8b7f74)">피클이나 챗GPT에 붙여넣으면 돼요</span></span><span style="display:inline-flex;align-items:center;gap:5px;padding:10px 13px;border-radius:999px;background:var(--brown);color:#fff;font-size:14.5px;font-weight:700">${그림(복사, '#fff')}복사</span></div>`
const 안 = {
  가: { 체크: 0, html: `<div style="margin-top:14px"><div style="font-size:14.5px;font-weight:700;color:var(--brown)">바로 사러 가기</div>${가게줄}${AI}</div>` },
  나: { 체크: 4, html: `<div style="margin-top:12px;padding:15px 14px 14px;border-radius:18px;border:1.5px solid color-mix(in srgb, var(--brown) 35%, #fff);background:color-mix(in srgb, var(--brown) 5%, #fff)"><div style="font-size:16px;font-weight:800;color:var(--text)">4개 담았어요. 어디서 살까요?</div>${가게줄}${AI}</div>` },
}
const b = await chromium.launch()
const 열기 = async () => { const c = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 }); await c.addInitScript(SEED_COACH_SEEN)
  await c.addInitScript(() => { try { localStorage.setItem('hankki:onboarded', '1'); localStorage.setItem('hankki:news:off', '1') } catch {} })
  const p = await c.newPage(); await p.goto(`http://127.0.0.1:${srv.address().port}/`, { waitUntil: 'load' }); await p.waitForTimeout(2200)
  for (let i = 0; i < 3; i++) { if (!(await p.locator('.sheet-mask').count())) break; await p.keyboard.press('Escape'); await p.waitForTimeout(300) } return p }
const 상세 = async (이름) => { const p = await 열기(); await p.locator('.nav-item', { hasText: '레시피' }).first().click(); await p.waitForTimeout(900)
  const c = p.locator('button, a').filter({ hasText: '제육볶음' }).first(); await c.scrollIntoViewIfNeeded(); await c.click(); await p.waitForTimeout(1300)
  const { 체크, html } = 안[이름]
  for (const t of ['돼지고기 제육용', '양파 1/2개', '대파 1~2대', '배즙 1/2포'].slice(0, 체크)) { await p.getByText(t, { exact: false }).first().click(); await p.waitForTimeout(120) }
  await p.evaluate((h) => { const d = document.createElement('div'); d.innerHTML = h; d.dataset.sian = '1'; document.querySelector('button[data-coach="shop"]').after(d) }, html)
  await p.evaluate(() => { const e = document.querySelector('button[data-coach="shop"]'); e.scrollIntoView({ block: 'center' }) }); await p.waitForTimeout(700)
  console.log(이름, await p.evaluate(() => { const r = document.querySelector('[data-sian]').getBoundingClientRect(); return [Math.round(r.top), Math.round(r.height), document.documentElement.scrollWidth] })); await p.screenshot({ path: `${OUT}/${이름}.png` }) }
const 장보기 = async () => { const p = await 열기(); await p.locator('.nav-item', { hasText: '장보기' }).first().click(); await p.waitForTimeout(900)
  const 칸 = p.locator('input[placeholder*="처럼 적어"]').first(); for (const t of ['돼지고기', '양파', '대파']) { await 칸.fill(t); await 칸.press('Enter'); await p.waitForTimeout(250) }
  const 됨 = await p.evaluate((h) => { const 끝 = [...document.querySelectorAll('.shop-list')].pop(); if (!끝) return false; const d = document.createElement('div'); d.innerHTML = h; d.dataset.sian = '1'; 끝.append(d); return true }, `<div style="margin-top:14px"><div style="font-size:14.5px;font-weight:700;color:var(--brown)">바로 사러 가기</div>${가게줄}${AI}</div>`)
  await p.waitForTimeout(500); console.log('다', 됨); await p.screenshot({ path: `${OUT}/다.png` }) }
await Promise.all([상세('가'), 상세('나'), 장보기()]); await b.close(); srv.close()
