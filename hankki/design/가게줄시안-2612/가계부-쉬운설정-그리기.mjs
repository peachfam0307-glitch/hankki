// 가계부 설정을 앱·위젯이 같이 쓰는 창 하나로 — 시안(그림일 뿐, 앱 코드 아님)
import { createRequire } from 'module'
const { chromium } = createRequire('/home/user/dep/hankki/scripts/x.mjs')('playwright')
const 칸 = (둘째) => ['오늘|18,000원|12월 31일', '이번 주|27,000원|12.30 ~ 1.5', '이번 달|86,400원|12.12 ~ 1.11'].map((t, i) => { const [a, b, c] = t.split('|'); return `<div class="t ${둘째 && i === 1 ? 'on' : ''}"><p>${a}</p><b>${b}</b><small>${c}</small></div>` }).join('')
const 요일 = ['월', '화', '수', '목', '금', '토', '일'].map((d) => `<i class="${d === '수' ? 'on' : ''}">${d}</i>`).join('')
const 알 = (이름들, 켜짐) => `<div class="pick">${이름들.map((n, i) => `<i class="${i === 켜짐 ? 'on' : ''}">${n}</i>`).join('')}</div>`
const 창 = (달, 달결과, 주, 주결과) => `<div class="win"><h2>가계부 기간 정하기</h2><p class="sub">여기서 정하면 앱과 위젯이 똑같이 바뀌어요</p>
<section><h3>「이번 달」은 언제부터 셀까요?</h3>${달}<p class="res">${달결과}</p></section>
<section><h3>「이번 주」는 언제부터 셀까요?</h3>${주}<p class="res">${주결과}</p></section>
<button>저장</button></div>`
const 기본 = 창(알(['1일부터', '날짜 정하기'], 0), '12월 1일 ~ 12월 31일', 알(['월요일부터', '일요일부터', '요일 정하기'], 0), '12월 28일 월 ~ 1월 3일 일')
const 바꿈 = 창(알(['1일부터', '날짜 정하기'], 1) + '<div class="num">매달 <b>12</b> 일부터</div><p class="tip">월급날에 맞춰도 좋아요</p>', '12월 12일 ~ 1월 11일', 알(['월요일부터', '일요일부터', '요일 정하기'], 2) + `<div class="g">${요일}</div>`, '12월 30일 수 ~ 1월 5일 화')
const 작은 = (t) => `<h1 style="margin:0 0 10px;font-size:17px">${t}</h1>`
const 줄 = '<div class="set"><span>매달 12일 · 매주 수요일부터</span><em>바꾸기</em></div>'
const html = `<meta charset=utf8><style>*{box-sizing:border-box;margin:0;font-style:normal}body{width:860px;padding:28px;background:#d9d4cc;font-family:Pretendard,"Noto Sans KR","Noto Sans CJK KR",sans-serif;color:#3a342e}
h1{font-size:21px;margin:26px 0 12px;text-align:center;color:#5b5249}.row{display:flex;gap:20px;align-items:flex-start}.row>div{flex:1}
.card{background:#fffdf9;border-radius:22px;padding:16px}.ts{display:flex;gap:8px}.t{flex:1;background:#eee9e0;border-radius:14px;padding:12px 4px;text-align:center}.t p{font-size:14px}.t b{display:block;font-size:18.5px;margin:4px 0;letter-spacing:-.4px}.t small{font-size:13px;color:#7b7066}.t.on{background:#85786b;color:#fff}.t.on small{color:#fff}
.set{display:flex;justify-content:space-between;margin-top:12px;border:1.5px solid #e6dfd4;border-radius:14px;padding:13px 14px;font-size:15.5px;font-weight:700}.set em{color:#9a6a3a}
.win{background:#fff;border-radius:24px;padding:24px 20px}.win h2{font-size:23px}.sub{font-size:14.5px;color:#7b7066;margin-top:6px}section{margin-top:20px;background:#f8f4ee;border-radius:18px;padding:16px 14px}h3{font-size:17px;letter-spacing:-.4px}.tip{font-size:14px;color:#7b7066;margin-top:5px}
.g{display:grid;grid-template-columns:repeat(7,1fr);gap:6px;margin-top:13px}.g i{height:40px;border-radius:12px;background:#fff;display:grid;place-items:center;font-size:16px}.g i.on{background:#85786b;color:#fff;font-weight:700}
.pick{display:flex;gap:7px;margin-top:13px}.pick i{flex:1;height:48px;border-radius:13px;background:#fff;display:grid;place-items:center;font-size:15px;letter-spacing:-.4px}.pick i.on{background:#85786b;color:#fff;font-weight:700}.num{margin-top:14px;text-align:center;font-size:18px}.num b{display:inline-block;width:76px;padding:7px 0;margin:0 4px;border:2px solid #85786b;border-radius:12px;background:#fff;font-size:23px}.num+.tip{text-align:center;margin-top:8px}
.res{margin-top:13px;font-size:14.5px;font-weight:700;color:#9a6a3a;text-align:center;letter-spacing:-.3px}button{width:100%;height:54px;margin-top:20px;border:0;border-radius:16px;background:#85786b;color:#fff;font:700 18px Pretendard,"Noto Sans KR","Noto Sans CJK KR",sans-serif}</style>
<h1 style="margin-top:0">숫자 밑에 언제부터 언제까지인지 늘 보여요</h1><div class="row"><div>${작은('위젯')}<div class="card"><div class="ts">${칸(false)}</div>${줄}</div></div><div>${작은('앱')}<div class="card"><div class="ts">${칸(true)}</div>${줄}</div></div></div>
<h1>「바꾸기」를 누르면 앱도 위젯도 같은 창</h1><div class="row"><div>${작은('처음 열었을 때')}${기본}</div><div>${작은('내 날짜로 바꿨을 때')}${바꿈}</div></div>`
const b = await chromium.launch()
const p = await b.newPage({ viewport: { width: 860, height: 600 }, deviceScaleFactor: 2 })
await p.setContent(html)
await p.screenshot({ path: decodeURIComponent(new URL('./가계부-쉬운설정-시안.png', import.meta.url).pathname), fullPage: true })
await b.close()
