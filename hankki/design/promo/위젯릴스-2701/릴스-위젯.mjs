// 🎁 위젯 홍보 릴스 「한끼가 일냈어요」 (창업자 2026-12-31 「이런거 본적있냐. 한끼에서 일을 냈나」 · 「화려한 의상」 · 「위젯눌러서 변하는 장면」 · 「실제 핸드폰에 깔린 앱처럼 목업」 · 「세로로 조금 더 늘려주라」)
//   화면/ = 진짜 위젯(안드로이드 시험기로 그린 것)·진짜 앱 화면 · 무대와 친구들만 그림
// 실행: node 릴스-위젯.mjs   (PREVIEW=1,5 면 그 초만)
import { readFileSync, writeFileSync, mkdirSync, rmSync, readdirSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import { join } from 'node:path'
import { chromium } from 'playwright'
import { 앱아이콘, 스토어, 폰트, 이즈JS } from '../이번주한끼/12월/공통.mjs'
const 여기 = decodeURIComponent(new URL('.', import.meta.url).pathname), FPS = 24, 총 = 30, 작업 = '/tmp/claude-0/위젯-작업', 바탕체 = readFileSync(join(여기, '../이번주한끼/1월/fonts-gowunbatang.css'), 'utf8')
mkdirSync(작업, { recursive: true })
const 장 = (k) => 'file://' + join(여기, '장면그림', k + '.png'), 화 = (k) => 'file://' + join(여기, '화면', k + '.png')
const 위젯들 = ['buy1', 'buy2', 'buy3', 'buy4', 'money1', 'money2', 'food'], 창들 = ['add0', 'add1', 'add2', 'cost0', 'cost1', 'cost2', 'mall'], 앱들 = ['장보기2', '귤적기', '귤생김', '고르기1', '찾기0', '찾기1', '찾기2', '찾기3', '골랐다', '모은것', '담았다']
const 획 = (d, 더 = '') => `<svg viewBox="0 0 24 24" fill="none" stroke="#8a7a6b" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" ${더}>${d}</svg>`
const 아 = (색, 안, 이름) => `<div class="아"><i style="background:${색}">${안}</i><b>${이름}</b></div>`
const 폰속 = `<div class="벽"></div>
<div class="줄" style="top:470px"><div class="아"><i class="한"><img src="${앱아이콘}"></i><b>한끼</b></div>${아('#fbf7f0', 획('<rect x="3" y="7" width="18" height="13" rx="3"/><circle cx="12" cy="13.5" r="3.6"/><path d="M8 7l1.5-3h5L16 7"/>'), '카메라')}${아('#fbf7f0', 획('<rect x="3" y="4" width="18" height="16" rx="3"/><path d="M4 17l5-5 4 4 3-3 4 4"/><circle cx="15.5" cy="8.5" r="1.4"/>'), '사진')}${아('#fbf7f0', '<em>14</em>', '달력')}</div>
<div class="줄" style="top:568px">${아('#fbf7f0', 획('<circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6L7 7M17 17l1.4 1.4M5.6 18.4L7 17M17 7l1.4-1.4"/>'), '날씨')}${아('#fbf7f0', 획('<path d="M12 21s7-6.3 7-11.5A7 7 0 0 0 5 9.500C5 14.700 12 21 12 21z"/><circle cx="12" cy="9.500" r="2.400"/>'), '지도')}${아('#fbf7f0', 획('<path d="M9 18V6l10-2v12"/><circle cx="6.500" cy="18" r="2.500"/><circle cx="16.500" cy="16" r="2.500"/>'), '음악')}${아('#fbf7f0', 획('<circle cx="12" cy="12" r="8.500"/><path d="M12 7.500V12l3 2"/>'), '시계')}</div>
<div class="독">${아('#fbf7f0', 획('<path d="M6 3h3l1.500 5-2 1.500a12 12 0 0 0 6 6l1.500-2 5 1.500v3a2 2 0 0 1-2 2A16.500 16.500 0 0 1 4 5a2 2 0 0 1 2-2z"/>'), '')}${아('#fbf7f0', 획('<path d="M4 5h16v11H9l-5 4z"/>'), '')}${아('#fbf7f0', 획('<circle cx="12" cy="12" r="8.500"/><path d="M3.500 12h17M12 3.500c3 3 3 14 0 17M12 3.500c-3 3-3 14 0 17"/>'), '')}${아('#fbf7f0', 획('<circle cx="12" cy="12" r="3"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.600 5.600l2.200 2.200M16.200 16.200l2.200 2.200M5.600 18.400l2.200-2.200M16.200 7.800l2.200-2.200"/>'), '')}</div>
<div class="위">${위젯들.map((k) => `<img data-w="${k}" src="${화('위젯-' + k)}">`).join('')}<div class="표"></div></div>
<div class="어둠"></div>${창들.map((k) => `<img class="창" data-d="${k}" src="${화('위젯-' + k)}">`).join('')}
<div class="앱"><div class="앱안">${앱들.map((k) => `<img data-a="${k}" src="${화('앱-' + k)}">`).join('')}<div class="표"></div></div></div>
<div class="상"><span>11:00</span><svg viewBox="0 0 60 16" width="56" fill="#3b3733"><rect x="0" y="10" width="3" height="5" rx="1"/><rect x="5" y="7" width="3" height="8" rx="1"/><rect x="10" y="4" width="3" height="11" rx="1"/><rect x="15" y="1" width="3" height="14" rx="1"/><rect x="28" y="2" width="25" height="12" rx="3.500" fill="none" stroke="#3b3733" stroke-width="1.600"/><rect x="30.500" y="4.500" width="17" height="7" rx="1.800"/><rect x="54.500" y="5.500" width="2.500" height="5" rx="1"/></svg></div><div class="바닥줄"></div>
<div class="손"><u></u></div>`
const 친구 = [['카롱', 195, 1040, 480], ['뾰미', 900, 1020, 440], ['꼬르곰', 515, 945, 575], ['펭펭', 715, 1300, 370], ['꼬비', 330, 1480, 185]]   // 이름 · 가운데 x · 위 y · 키 (꼬르곰 > 카롱 > 뾰미 > 펭펭 > 꼬비)
const html = `<!doctype html><html><head><meta charset="utf-8"><style>${폰트}${바탕체}
*{box-sizing:border-box}html,body{margin:0;width:1080px;height:1920px;overflow:hidden;background:#1d1228;font-family:'Gowun Batang',serif;font-weight:700}
.겹{position:absolute;inset:0;overflow:hidden}.꽉{position:absolute;left:0;top:-5px;width:1080px;height:1930px}
#무대{transform-origin:698px 1220px}#구멍{position:absolute;left:466px;top:716px;width:466px;height:1012px;background:#f9ebd1;overflow:hidden}#꼬비{position:absolute;left:92px;width:255px;bottom:62px}
#뒤 img{position:absolute;left:-160px;top:-240px;width:1400px;filter:blur(12px) brightness(.55) saturate(.6)}
.말{position:absolute;left:0;right:0;top:272px;text-align:center;z-index:30;opacity:0;color:#fff8e6;font-size:98px;line-height:1.3;letter-spacing:-.02em;white-space:nowrap;text-shadow:0 3px 16px rgba(15,5,15,.85)}.말 p{margin:0}.말 .금{color:#f6dfae}#말1{font-size:62px;line-height:1.32;top:268px}#말1 .금{font-size:172px;line-height:1.16;letter-spacing:-.04em;color:#ffe3a3;text-shadow:0 0 46px rgba(255,205,120,.55),0 4px 18px rgba(15,5,15,.85)}
#풍{position:absolute;left:530px;top:1120px;z-index:25;background:#fff;color:#4a3a2c;border-radius:60px;padding:22px 44px;font-size:64px;white-space:nowrap;box-shadow:0 12px 30px rgba(20,5,25,.45);opacity:0}#풍:after{content:'';position:absolute;left:46%;bottom:-24px;border:14px solid transparent;border-top-color:#fff}
.폰{position:absolute;left:329px;top:590px;width:422px;height:844px;border-radius:58px;background:#2b2730;transform-origin:211px 0;padding:16px;box-shadow:0 0 0 2px #6b6170,0 0 0 4px #17131a,0 30px 70px rgba(10,0,20,.65)}
.속{position:relative;width:390px;height:812px;overflow:hidden;border-radius:44px;background:#fff}#구멍 .속{border-radius:0;transform-origin:0 0}
.벽{position:absolute;inset:0;background:linear-gradient(#efe4d6,#dfd0be)}
.위{position:absolute;left:23px;top:46px;width:344px;height:400px}.위 img{position:absolute;inset:0;width:344px;height:400px;opacity:0;filter:drop-shadow(0 6px 12px rgba(90,60,70,.22))}
.표{position:absolute;left:12px;width:320px;height:42px;border-radius:12px;background:#f3d9a4;mix-blend-mode:multiply;opacity:0}.앱안 .표{left:10px;width:370px;height:54px}
.줄,.독{position:absolute;left:20px;right:20px;display:grid;grid-template-columns:repeat(4,1fr);justify-items:center}.독{top:688px;background:rgba(255,255,255,.38);border-radius:30px;padding:14px 0 6px;left:14px;right:14px}
.아{text-align:center;font:400 12px 'GowunDodum';color:#4b4350}.아 b{display:block;font-weight:700;margin-top:4px}.아 i{display:flex;width:58px;height:58px;border-radius:18px;align-items:center;justify-content:center;overflow:hidden;box-shadow:0 3px 8px rgba(80,50,70,.18)}.아 svg{width:32px}.아 em{font:700 27px 'Gowun Batang';font-style:normal;color:#8a7a6b}.한 img{width:58px}
.어둠{position:absolute;inset:0;background:#241c22;opacity:0}.창{position:absolute;left:23px;top:0;width:344px;opacity:0;border-radius:28px}
.앱{position:absolute;inset:0;background:#eef0e3;opacity:0;overflow:hidden}.앱안{position:absolute;left:0;top:32px;width:390px;height:780px}.앱안 img{position:absolute;left:0;top:0;width:390px;height:780px;opacity:0}
.상{position:absolute;left:26px;right:22px;top:11px;display:flex;justify-content:space-between;align-items:center;font:700 15px 'GowunDodum';color:#3b3733}.바닥줄{position:absolute;left:140px;top:801px;width:110px;height:4px;border-radius:4px;background:rgba(50,45,50,.6)}
.손{position:absolute;width:0;height:0;opacity:0;z-index:9}.손:before{content:'';position:absolute;left:-19px;top:-19px;width:38px;height:38px;border-radius:50%;background:rgba(110,90,75,.5);border:3px solid #fff;box-shadow:0 3px 10px rgba(60,20,20,.4)}.손 u{position:absolute;left:-19px;top:-19px;width:38px;height:38px;border-radius:50%;border:4px solid #8a7a6b;opacity:0}
#끝 .친{position:absolute;filter:drop-shadow(0 14px 18px rgba(15,0,20,.5))}.알약{position:absolute;left:50%;top:610px;transform:translateX(-50%);display:flex;align-items:center;gap:26px;background:#fffdf6;border-radius:999px;padding:20px 52px 20px 20px;box-shadow:0 14px 40px rgba(20,0,30,.5);white-space:nowrap;color:#4a3a2c;font-size:44px;line-height:1.3}.알약 img{width:124px;border-radius:30px}
#번{position:absolute;inset:0;background:#fff6d8;z-index:40;opacity:0}canvas{position:absolute;inset:0;z-index:28}
</style></head><body>
<div class="겹" id="뒤"><img src="${장('무대-빈')}"></div>
<div class="겹" id="무대"><div id="구멍"><img id="꼬비" src="${장('꼬비-투명')}"><div class="속" id="작은">${폰속}</div></div><img class="꽉" src="${장('무대-뚫음')}"><img class="꽉" id="천" src="${장('무대-덮개')}"></div><div id="풍">앗, 아직이야!</div>
<div class="폰" id="폰"><div class="속" id="큰">${폰속}</div></div>
<div class="겹" id="끝"><img class="꽉" src="${장('무대-빈')}">${친구.map(([k, x, y, h]) => `<img class="친" data-x="${x}" src="${장(k + '-투명')}" style="left:${x}px;top:${y}px;height:${h}px">`).join('')}<div class="알약"><img src="${앱아이콘}"><span>${스토어}<br>「한끼 레시피북」 검색</span></div></div>
<canvas id="반" width="1080" height="1920"></canvas>
${[['한끼에', '큰 거 왔다'], ['이거 다 나예요!', '그래서 만들었어요', '한끼 위젯'], ['앱 안 열고', '바로 적어요'], ['위젯에 적으면', '앱에도 똑같이'], ['앱에 적으면', '위젯에도 똑같이'], ['오늘 뭐 먹지?', '요리를 검색하고'], ['바로 장보기', '위젯에 넣어요'], ['사러가기도', '바로 돼요'], ['쓴 돈은 톡,', '가계부 끝'], ['2027년 첫 선물', '한끼 위젯']].map((줄, i) => `<div class="말" id="말${i}">${줄.map((x, k) => `<p${k === 줄.length - 1 ? ' class="금"' : ''}>${x}</p>`).join('')}</div>`).join('')}
<div id="번"></div><script>${이즈JS}
const G=(k)=>document.getElementById(k),통=(v)=>v<=0?0:v>=1?1:1+2.2*Math.pow(v-1,3)+1.2*Math.pow(v-1,2),부=(v)=>v*v*(3-2*v)
const 말=[[0,2.0],[3.0,4.35],[4.4,7.9],[7.9,9.9],[9.9,13.0],[13.0,15.95],[15.95,19.6],[19.6,21.6],[21.6,24.4],[24.4,99]],끝초=24.4
// 위젯 그림 · 뜨는 창 · 앱 화면 — [시작 초, 이름]
const 위=[[0,'buy1'],[6.75,'buy2'],[11.0,'buy3'],[13.3,'food'],[18.6,'buy4'],[21.9,'money1'],[23.3,'money2']]
const 창=[[5.25,'add0'],[5.65,'add1'],[5.95,'add2'],[6.75,''],[20.0,'mall'],[21.35,''],[22.3,'cost0'],[22.5,'cost1'],[22.75,'cost2'],[23.3,'']]
const 앱=[[8.25,'장보기2'],[10.35,'귤적기'],[11.0,'귤생김'],[14.1,'고르기1'],[14.5,'찾기0'],[14.65,'찾기1'],[14.8,'찾기2'],[14.95,'찾기3'],[15.5,'골랐다'],[16.15,'모은것'],[17.15,'담았다']],켜짐=[[8.25,11.8],[14.1,18.1]]
const 톡=[[5.15,80,414],[6.65,273,467],[8.15,65,499],[10.15,150,227],[10.9,345,227],[13.2,244,79],[14.0,143,416],[15.4,195,196],[16.05,195,771],[17.05,195,713],[18.5,79,76],[19.9,183,414],[20.95,195,364],[21.8,163,79],[22.2,80,414],[23.2,273,547]]
const 표위=[[6.8,7.8,113],[12.1,13.0,113],[23.35,24.3,-1]],표앱=[[8.6,9.8,364],[11.05,11.8,366]]
// 폰을 얼마나 키우고(배) 얼마나 올릴지 — 앱 아래 단추를 누를 땐 폰을 위로 민다
const 눈=[[4.4,1.52,0],[4.9,1.86,0],[7.6,1.86,0],[7.95,1.56,0],[8.2,1.56,0],[8.6,1.72,0],[11.8,1.72,0],[12.15,1.86,0],[15.5,1.86,0],[15.9,1.36,0],[18.1,1.36,0],[18.4,1.86,0],[99,1.86,0],[100,1.86,0]]
const 지금=(표,t)=>{let r=['',0];for(const [a,k] of 표)if(t>=a)r=[k,a];return r}
const 폰그림=(R,t)=>{const q=(s)=>R.querySelector(s),A=(s)=>R.querySelectorAll(s)
 const [w]=지금(위,t);A('[data-w]').forEach(e=>e.style.opacity=e.dataset.w===w?1:0)
 const [d]=지금(창,t),첫=d==='mall'?20.0:d.startsWith('add')?5.25:22.3,dv=d?이즈((t-첫)/0.16):0;q('.어둠').style.opacity=d?0.45*dv:0;A('[data-d]').forEach(e=>{const 보=e.dataset.d===d;e.style.opacity=보?dv:0;if(보){e.style.top=(812-344*e.naturalHeight/e.naturalWidth)/2+'px';e.style.transform='scale('+(0.92+0.08*dv)+')'}})
 const 판=켜짐.filter(x=>t>=x[0]).pop(),av=!판||t>=판[1]+0.3?0:t<판[1]?이즈((t-판[0])/0.28):1-이즈((t-판[1])/0.28),ap=q('.앱')
 const 켜진=앱.filter(x=>x[1]&&x[0]<=t).pop();A('[data-a]').forEach(e=>e.style.opacity=켜진&&e.dataset.a===켜진[1]?1:0)
 ap.style.opacity=av>0?Math.min(1,av*3):0;ap.style.borderRadius=(44)+'px';ap.style.transformOrigin=t<12?'65px 500px':'143px 416px';ap.style.transform='scale('+(0.16+0.84*av)+')'
 const pw=q('.위 .표'),pa=q('.앱안 .표');pw.style.opacity=0;pa.style.opacity=0
 표위.forEach(([a,b,y])=>{if(t>=a&&t<b){const o=이즈((t-a)/0.15)*(1-이즈((t-b+0.2)/0.2));pw.style.opacity=o*0.6;pw.style.top=(y<0?199:y-46)+'px';pw.style.height=y<0?'38px':'40px'}})
 표앱.forEach(([a,b,y])=>{if(t>=a&&t<b){pa.style.opacity=이즈((t-a)/0.15)*(1-이즈((t-b+0.2)/0.2))*0.55;pa.style.top=(y-32-27)+'px'}})
 const h=q('.손');h.style.opacity=0;톡.forEach(([a,x,y])=>{const u=t-a;if(u<-0.3||u>0.22)return;h.style.opacity=u<0?이즈((u+0.3)/0.15):1-이즈(u/0.22);h.style.left=(x+(u<0?(-u)*70:0))+'px';h.style.top=(y+(u<0?(-u)*110:0))+'px';h.style.transform='scale('+(u<0?1.15:0.88)+')';const r=h.querySelector('u');r.style.opacity=u>=0?1-u/0.22:0;r.style.transform='scale('+(1+Math.max(0,u)*7)+')'})}
// 첫 문장(창업자 2026-12-31 「폰 메모장, 카톡에, 종이에 적지. 이제는 그러지마세요?」) — 뒤 장면은 모두 «앞»초 뒤로 민다 · 📮 10:38 「사실 이거 다 나예요」 · 「그래서 만들었어요. 한끼 위젯」
const 열기초=1.05,첫말=[[-9,'한끼에','큰 거 왔다'],[0,'장 볼 때','종이에 적는 사람?'],[1.0,'폰 메모장에','적는 사람?'],[1.7,'나한테','카톡 보내는 사람?'],[2.45,'마트에서','그 카톡 뒤지는 사람?']],답=3.45   // 답 = 천이 떨어지며 「이거 다 나예요! 그래서 만들었어요 한끼 위젯」 한 장면
window.render=(TT)=>{const T=TT-열기초,t=T<3.8?T-1.85:T<4.54?T-0.85:T<5.35?3.69:T-1.65
 말.forEach(([a,b],i)=>{const e=G('말'+i),u=i===1?T-답:t-a,보=i===0?T<답:i===1?T>=답&&t<b:t>=a&&t<b;e.style.opacity=보?1:0;if(!보)return;const p=e.children
  if(i===0){const x=첫말.filter(q=>T>=q[0]).pop();p[0].textContent=x[1];p[1].textContent=x[2];p[1].style.transform='scale('+(x[0]>=0?0.8+0.2*통((T-x[0])/0.24):1)+')';p[1].style.fontSize=x[0]<0?'158px':'';p[1].style.lineHeight=x[0]<0?'1.2':'';return}
  [...p].forEach((q,k)=>{const 때=i===1?[0,0.45,0.95][k]:k*0.1,큰말=i===1&&k===2;q.style.opacity=이즈((u-때)/0.12);q.style.transform='scale('+(큰말?0.45+0.55*통((u-때)/0.34):0.78+0.22*통((u-때)/0.28))+')'})})
 const 무=t<4.55,큰=t>=4.25&&t<끝초,끝=t>=끝초
 G('무대').style.opacity=무?1-이즈((t-4.25)/0.3):0;const z=t<3.7?1+0.035*(T+열기초)/6.4:1.035+0.42*부(구간(t,3.7,4.4));G('무대').style.transform='scale('+z+')'
 const 천=G('천'),f=부(구간(t,1.55,1.95));천.style.clipPath='inset('+(f*100)+'% 0 0 0)';천.style.transform=t<1.55?'translateX('+(Math.sin(t*34)*(t>1.05?3:0))+'px)':'none'
 const 뜸=true;G('작은').style.opacity=뜸?1:0;G('작은').style.transform='translate(-14px,0) scale(1.247)';const k=통((t-1.75)/0.3);G('꼬비').style.opacity=뜸?0:1;G('꼬비').style.transform='translateY('+(560*(1-k)-Math.abs(Math.sin((t-1.75)*9))*(t>2.05?16:0))+'px)'
 G('풍').style.opacity=0;G('풍').style.transform='scale('+(0.5+0.5*통((t-2.0)/0.22))+')'
 G('번').style.opacity=t>=2.9&&t<3.35?(t<3?(t-2.9)*10:1-이즈((t-3)/0.35)):t>=끝초-0.1&&t<끝초+0.25?(t<끝초?(t-끝초+0.1)*7:0.7*(1-이즈((t-끝초)/0.25))):0
 G('뒤').style.opacity=t>=4.2?1:0;G('폰').style.opacity=큰?이즈((t-4.25)/0.25):0
 if(큰){let i=0;while(t>=눈[i+1][0])i++;if(t<눈[0][0])i=0;const a=눈[i],b=눈[i+1],v=부(구간(t,a[0],b[0]));G('폰').style.transform='translateY('+(a[2]+(b[2]-a[2])*v)+'px) scale('+(a[1]+(b[1]-a[1])*v)+')';폰그림(G('큰'),t)}
 if(무)폰그림(G('작은'),0)
 G('끝').style.opacity=끝?1:0;if(끝)document.querySelectorAll('.친').forEach((e,j)=>{const u=t-끝초-0.05-j*0.07,v=통(u/0.3);e.style.transform='translateX(-50%) translateY('+(700*(1-v)-Math.abs(Math.sin((t+j*0.3)*4.6))*12*(u>0.3?1:0))+'px)'})
 document.querySelector('.알약').style.opacity=이즈((t-끝초-0.6)/0.25)
 const c=G('반').getContext('2d');c.clearRect(0,0,1080,1920);const 색=['#e9c878','#f6e6c2','#d9b264','#fff6e0','#c99f55']
 const 터짐=(t0,cx,cy,n,힘,지금=t)=>{const u=지금-t0;if(u<0||u>2.2)return;for(let i=0;i<n;i++){const a=i*2.399,s=힘*(0.45+((i*37)%100)/100),x=cx+Math.cos(a)*s*(1-Math.exp(-3*u)),y=cy+Math.sin(a)*s*(1-Math.exp(-3*u))+260*u*u;c.save();c.globalAlpha=Math.max(0,1-u/2.2);c.translate(x,y);c.rotate(i+u*6);c.fillStyle=색[i%5];c.fillRect(-9,-5,18,10);c.restore()}}
 터짐(4.42,540,560,90,680,T);터짐(18.65,540,900,34,520);터짐(끝초+.1,220,1000,60,520);터짐(끝초+.25,860,1000,60,520);터짐(끝초+1.2,540,760,50,560)
 if(t<4.4||끝)for(let i=0;i<20;i++){const x=(i*223)%1080,y=(i*317)%1100,o=Math.abs(Math.sin(T*2.6+i));c.globalAlpha=o*0.8;c.fillStyle='#ffe9a8';c.save();c.translate(x,y);const r=5+(i%4)*3;c.beginPath();for(let q=0;q<8;q++){const a=q*Math.PI/4,m=q%2?r*0.3:r*1.6;c.lineTo(Math.cos(a)*m,Math.sin(a)*m)}c.fill();c.restore()}
}</script></body></html>`
const 판 = join(작업, '판.html'); writeFileSync(판, html); const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' })
const 열기 = async () => { const pg = await b.newPage({ viewport: { width: 1080, height: 1920 } }); pg.on('pageerror', (e) => { console.error('⛔', e.message); process.exitCode = 1 }); pg.on('requestfailed', (r) => { console.error('⛔ 그림', decodeURI(r.url())); process.exitCode = 1 }); await pg.goto('file://' + 판, { waitUntil: 'load' }); await pg.evaluate(async () => { window.render(1); await document.fonts.ready; await Promise.all([...document.images].map((i) => i.decode())) }); return pg }
// 🖼 표지만 (창업자 2026-12-31 「커버화면에 한끼위젯도 넣어줘」) — 영상 첫 장면에는 안 넣고 표지에만 천 위에 이름을 얹는다 · COVER=1 node 릴스-위젯.mjs
if (process.env.COVER) { const pg = await 열기(); await pg.evaluate(() => { window.render(0.5); const d = document.createElement('div'); d.innerHTML = '한끼<br>위젯'; d.style.cssText = "position:absolute;left:452px;width:500px;top:800px;text-align:center;z-index:50;font:700 208px/1.14 'Gowun Batang';letter-spacing:-.05em;color:#6b1f2e;text-shadow:0 0 34px #fff6df,0 0 14px #fff6df,0 2px 0 #fff"; document.body.append(d) }); await pg.screenshot({ path: join(여기, '위젯릴스-한끼가일냈어요-표지.png') }); await b.close(); process.exit() }
if (process.env.PREVIEW) { const pg = await 열기(); let n = 0; for (const f of readdirSync(작업)) if (f.startsWith('미리')) rmSync(join(작업, f))
  for (const 초 of process.env.PREVIEW.split(',').map(Number)) { await pg.evaluate((t) => window.render(t), 초); await pg.screenshot({ path: join(작업, `미리-${String(n++).padStart(2, '0')}.png`) }) } await b.close(); process.exit() }
const 방 = join(작업, 'frames'); rmSync(방, { recursive: true, force: true }); mkdirSync(방); const 수 = Math.round(총 * FPS), 손 = 4
await Promise.all([...Array(손)].map(async (_, k) => { const pg = await 열기(); for (let i = k; i < 수; i += 손) { await pg.evaluate((t) => window.render(t), i / FPS); await pg.screenshot({ path: join(방, String(i).padStart(4, '0') + '.jpg'), type: 'jpeg', quality: 93 }) } }))
await b.close(); const 파일 = join(여기, '위젯릴스-한끼가일냈어요.mp4')
execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', String(FPS), '-i', join(방, '%04d.jpg'), '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '19', '-movflags', '+faststart', 파일]); rmSync(방, { recursive: true, force: true }); console.log('✅', 파일)
