// 📱 레시피 위젯 시안 — 이번 주 레시피 네 편 ＋ 찾기 (시안 · node … <폴더>)
import { chromium } from 'playwright'
import { readFileSync, readdirSync } from 'node:fs'
import { allBasicRecipes as B } from '../src/data/basics.js'
import { WEEKLY } from '../src/data/weekly.js'
const OUT = process.argv[2], 뿌 = new URL('../', import.meta.url).pathname
const 주 = WEEKLY.find((w) => w.from === '2026-12-28'), 편 = 주.ids.map((id) => B.find((r) => r.id === id))
const 그 = (id) => { for (const k of readdirSync(뿌 + 'public/ev')) { try { return 'data:image/webp;base64,' + readFileSync(`${뿌}public/ev/${k}/${id}.webp`).toString('base64') } catch { /* 다음 */ } } return '' }
const 곰 = 'data:image/png;base64,' + readFileSync(뿌 + 'src/assets/ui/wave/gom_thumbsup.png').toString('base64')
const 글 = '#3b342e', 연 = '#8a7e74', 파 = '#5878a0'
const 돋 = `<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="${연}" stroke-width="2.2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="M16.5 16.5L21 21"/></svg>`
const 찾 = `<div style="display:flex;align-items:center;gap:9px;height:44px;padding:0 15px;border-radius:99px;background:#fff;border:1px solid #eadfce;font-size:16px;color:${연}">${돋}무슨 요리 할까요?</div>`
const 넓 = `<div style="background:#fdf6ea;border-radius:26px;padding:16px;width:344px;box-sizing:border-box">${찾}<div style="display:flex;align-items:center;margin:13px 2px 9px"><b style="font-size:18px;color:${글};flex:1">이번 주 재료, ${주.title}</b><img src="${곰}" style="height:40px;margin:-8px 0"></div><div style="display:grid;grid-template-columns:1fr 1fr;gap:10px">${편.map((r) => `<div style="background:#fff;border-radius:18px;padding:8px 8px 10px;text-align:center"><img src="${그(r.id)}" style="height:92px;max-width:100%;object-fit:contain"><div style="font-size:15px;font-weight:700;color:${글};margin-top:4px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${r.title}</div></div>`).join('')}</div></div>`
const 작 = `<div style="background:#fdf6ea;border-radius:26px;padding:14px 16px;width:344px;box-sizing:border-box;display:flex;align-items:center;gap:14px"><img src="${그(편[1].id)}" style="width:104px;height:92px;object-fit:contain"><div style="flex:1;min-width:0"><div style="font-size:14px;color:${파};font-weight:700">오늘 뭐 먹지?</div><div style="font-size:19px;font-weight:800;color:${글};margin:3px 0 9px">${편[1].title}</div><div style="display:flex;gap:7px"><span style="padding:7px 13px;border-radius:99px;background:${파};color:#fff;font-weight:700;font-size:14px">만들기</span><span style="padding:7px 13px;border-radius:99px;background:#e8e0d2;color:${파};font-weight:700;font-size:14px">다른 거</span></div></div></div>`
const 폰 = (이, w) => `<div style="width:392px"><div style="font-size:22px;font-weight:800;color:#333;margin:0 0 12px 6px">${이}</div><div style="height:500px;border-radius:38px;padding:34px 24px 24px;box-sizing:border-box;background:linear-gradient(160deg,#b9cfe0,#dfe3d6 55%,#efd9c6)">${w}</div></div>`
const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 900, height: 640 }, deviceScaleFactor: 2 })
await p.setContent(`<body style="margin:0;font-family:Pretendard,'Noto Sans KR','Noto Sans CJK KR',sans-serif"><div id="a" style="display:flex;gap:24px;padding:26px;background:#fff;width:max-content">${폰('큰 것. 이번 주 레시피', 넓)}${폰('작은 것. 오늘 뭐 먹지', 작)}</div></body>`)
await p.waitForTimeout(500); await p.locator('#a').screenshot({ path: OUT + '/위젯시안-레시피.png' }); await b.close()
