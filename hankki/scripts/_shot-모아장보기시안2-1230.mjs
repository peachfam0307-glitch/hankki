// 🧺 시안 2판 — 모은 재료(분량·비슷한 재료 알림 포함)와 복사되는 글 (앱 코드는 안 건드린다 · node … <폴더>)
import { chromium } from 'playwright'
import { allBasicRecipes as B } from '../src/data/basics.js'
import { 모으기 } from './_repro-재료모으기-계산-1230.mjs'
const OUT = process.argv[2], 고름 = ['제육볶음', '된장찌개', '어묵볶음']
const 다 = 모으기(고름.map((t) => B.find((r) => r.title === t)), ['양파', '두부', '고추'])
const 칸 = (c) => 다.filter((x) => x.칸 === c), 살것 = 칸('살것')
const 양 = (x, 짧게) => [...x.요리].map(([t, v]) => (짧게 ? '' : t + ' ') + v.join(', ')).join(짧게 ? ' + ' : ' · ')
const 색 = '#5878a0', 연 = '#8a7e74', 선 = '#eadfce', 바탕 = '#fdf1e1'
const 체 = (켬) => `<span style="flex:0 0 auto;width:26px;height:26px;border-radius:8px;display:flex;align-items:center;justify-content:center;${켬 ? `background:${색}` : `border:2px solid ${선};background:#fff`}">${켬 ? '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>' : ''}</span>`
const 줄 = (x, 켬) => `<div style="display:flex;align-items:center;gap:12px;padding:10px 0;border-bottom:1px solid ${선}">${체(켬)}<div style="min-width:0"><div style="font-size:17px;font-weight:700;color:${켬 ? '#3b342e' : 연}">${x.이름}</div><div style="font-size:13.5px;color:${연};margin-top:2px">${양(x)}</div>${x.비슷 ? `<div style="font-size:13.5px;color:${색};font-weight:700;margin-top:2px">냉장고에 ${x.비슷}가 있어요</div>` : ''}</div></div>`
const 머리 = (a, b) => `<div style="margin:20px 0 3px"><b style="font-size:17px;color:${색}">${a}</b> <span style="font-size:14px;color:${연}">${b}</span></div>`
const 단추 = (t, 진) => `<div style="flex:1;text-align:center;padding:15px 0;border-radius:15px;font-size:16px;font-weight:700;${진 ? `background:${색};color:#fff` : `background:#e8e0d2;color:${색}`}">${t}</div>`
const 왼 = `<div style="font-size:25px;font-weight:800;color:#3b342e">세 끼 장보기</div><div style="margin-top:5px;font-size:15px;color:${연}">${고름.join(' · ')}</div>
${머리('살 것', 살것.length + '개')}${살것.map((x) => 줄(x, true)).join('')}
${머리('냉장고에 있어요', '모자라면 눌러서 더해요')}${칸('있음').map((x) => 줄(x, false)).join('')}
${머리('양념', '떨어진 것만 눌러요')}<div style="display:flex;flex-wrap:wrap;gap:8px;margin-top:9px">${칸('양념').map((x) => `<span style="padding:8px 13px;border-radius:99px;background:#fff;border:1px solid ${선};font-size:15px;color:#6d6259">${x.이름}</span>`).join('')}</div>
<div style="margin-top:22px;display:flex">${단추(살것.length + '개 장보기에 담기', 1)}</div><div style="display:flex;gap:9px;margin-top:9px">${단추('메모로 복사')}${단추('AI에게 부탁하기')}</div>`
const 종이 = (h, t) => `<div style="font-size:16px;font-weight:700;color:${색};margin:0 0 8px">${h}</div><div style="white-space:pre-wrap;padding:17px 18px;border-radius:18px;background:#fff;border:1px solid ${선};font-size:16px;line-height:1.6;color:#3b342e;margin-bottom:24px">${t}</div>`
const 오 = 종이('「메모로 복사」를 누르면', `한끼 장보기\n${고름.join(', ')}\n\n${살것.map((x) => '□ ' + x.이름).join('\n')}`) + 종이('「AI에게 부탁하기」를 누르면', `컬리에서 아래 재료를 찾아 장바구니에 담아 줘.\n괄호는 요리에 쓰는 양이야. 그보다 적지 않은 것 중에 제일 작은 포장으로 골라 줘.\n없는 재료는 빼고 알려 줘. 결제는 내가 할게.\n\n${살것.map((x) => `- ${x.이름} (${양(x, true)})`).join('\n')}`)
const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 840, height: 900 }, deviceScaleFactor: 2 })
await p.setContent(`<body style="margin:0;background:#fff;font-family:Pretendard,'Noto Sans KR','Noto Sans CJK KR',sans-serif"><div id="a" style="display:flex;gap:20px;width:840px"><div style="width:410px;box-sizing:border-box;padding:26px 22px;background:${바탕}">${왼}</div><div style="flex:1;box-sizing:border-box;padding:26px 22px;background:${바탕}">${오}</div></div></body>`)
await p.waitForTimeout(500); await p.locator('#a').screenshot({ path: OUT + '/모아2.png' }); await b.close()
