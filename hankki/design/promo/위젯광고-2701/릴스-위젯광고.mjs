// 🎬 위젯 광고 「적을 땐 홈 화면에서 바로」 (창업자 2027-01-02 10:41 「번거로움을 줄이려고 만든거잖아 … 이걸 강조해주면 좋겠어」 · 「디자인은 1번이 좋아. 위젯을 그대로 담은 것 같아서」)
//   화면 = 진짜 위젯·진짜 앱(위젯릴스-2701/화면 · 이 폴더/화면 = 체크) · 힉스필드 0
// 실행: node 릴스-위젯광고.mjs   (PREVIEW=1,5 면 그 초만)
import { readFileSync, mkdirSync, rmSync, readdirSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import { join } from 'node:path'
import { chromium } from 'playwright'
import { 앱아이콘, 스토어, DATA } from '../이번주한끼/12월/공통.mjs'
const 여기 = decodeURIComponent(new URL('.', import.meta.url).pathname), FPS = 24, 작업 = '/tmp/claude-0/위젯광고-작업'
mkdirSync(작업, { recursive: true })
const im = (p) => 'data:image/png;base64,' + readFileSync(p).toString('base64'), 옛 = join(여기, '../위젯릴스-2701')
const 화 = (k) => im(join(옛, '화면', k + '.png')), 새 = (k) => im(join(여기, '화면', k + '.png')), 풀 = (k) => im(join(DATA, `src/assets/sharepool/${k}.png`))
const F = join(DATA, 'src/assets/fonts'), ff = readdirSync(F).filter((f) => /^jua-(korean|latin)-400\.woff2$/.test(f)).map((f) => `@font-face{font-family:jua;src:url(data:font/woff2;base64,${readFileSync(join(F, f)).toString('base64')});${/latin/.test(f) ? 'unicode-range:U+0000-00FF;' : ''}}`).join('')
const src = readFileSync(join(옛, '릴스-위젯.mjs'), 'utf8'), 속재료 = { 위젯들: ['buy1', 'buy2'], 창들: ['add0', 'add1', 'add2'], 앱들: [] }
const 폰속 = new Function('위젯들', '창들', '앱들', '화', '앱아이콘', src.slice(src.indexOf('const 획'), src.indexOf('const 친구 =')) + ';return 폰속')(속재료.위젯들, 속재료.창들, 속재료.앱들, 화, 앱아이콘)
const 폰시작 = src.indexOf('.폰{position'), 폰css = src.slice(폰시작, src.indexOf('</style>', 폰시작)).split(/\$\{[^}]*\}/).join('')
const 색 = ['#a9c79a', '#efb3a8', '#a9c4e2'], 연 = ['#dcead3', '#fbe0da', '#dce8f5'], 진 = ['#3f5f3a', '#8a4338', '#355478'], 탭들 = ['장보기', '가계부', '레시피']
const 장면 = [['훅', +(process.env.HOOKLEN || 2.5)], ['홈', 4.9], ['체크', 3.1], ['연동', 2.5], ['전골', 7.6], ['한끼', 6], ['가계부', 3.9], ['배경', 5.7], ['붙이기', 3.3], ['끝', 2.7]]
let 총 = 0; const 표 = 장면.map(([k, 길]) => { const s = 총; 총 = +(총 + 길).toFixed(2); return { k, s, e: 총 } })
const 머둘 = (a, b) => `<div class="머 왼 머2" style="color:#fff">${a}<br><span style="color:${진[2]}">${b}</span></div>`
const 머 = (a, b, i) => `<div class="머 왼" style="color:#fff">${a}<br><span style="color:${진[i]}">${b}</span></div>`
const 철 = (k, i, 안) => `<section id="${k}" style="background:${연[i]}">${탭들.map((n, j) => `<div class="탭" style="left:${60 + j * 325}px;background:${색[j]};color:${진[j]};${j === i ? 'top:188px;font-size:58px' : 'opacity:.55'}">${n}</div>`).join('')}<div class="몸" style="background:${색[i]}"></div>${안}</section>`
const 회 = (k, 안) => `<section id="${k}" style="background:#d9d4cd">${안}</section>`
const 딱 = (t, 색, x, y) => `<div class="딱" style="left:${x}px;top:${y}px;background:${색}">${t}</div>`
const 친 = (k, x, y, w) => `<img class="친" src="${풀(k)}" style="left:${x}px;top:${y}px;width:${w}px">`
const 위 = (c, s, x, y, w, r, 표) => `<div class="위젯 ${c}" style="left:${x}px;top:${y}px;width:${w}px;--r:${r}deg">${s.map((u, i) => `<img src="${u}" style="${i ? 'position:absolute;left:0;top:0;opacity:0' : ''}">`).join('')}${표 == null ? '' : `<div class="줄표" style="top:${표}%"></div>`}</div>`
const 단 = (n, t, y, x, r) => `<div class="단" style="left:${x}px;top:${y}px;--r:${r}deg"><b>${n}</b>${t}</div>`
const 법 = (제, 줄, y, c) => `<div class="법" style="top:${y}px"><h3 style="background:${c}">${제}</h3><ol>${줄.map((t, i) => `<li><b style="background:${c}">${i + 1}</b>${t}</li>`).join('')}</ol></div>`
const 담는 = (a, b, 장들, n, 친구, 뒤) => `${머(a, b, 2)}${머둘(...뒤)}${위('가', [화('위젯-food')], 130, 720, 820, -1.5)}<div class="앱창" style="left:80px;top:672px;width:540px;height:1060px">${장들.map((k, i) => `<img data-k="${i}" src="${새('앱-' + k)}" style="position:absolute;left:0;top:0;width:100%;opacity:0">`).join('')}<div class="막"></div></div>${위('나', [새('위젯' + n)], 440, 1100, 590, 2)}<img class="알림" src="${새('알림-' + n)}">${친구}<div class="톡"></div><div class="말"><span></span><i></i></div>`
const 훅번 = +(process.env.HOOK || 5), 쪽 = (t, y) => `<div class="쪽지" style="top:${y}px">${t}</div>`
const 훅장 = [
  `<section id="훅" style="background:#ef8f7c"><div class="머 큰">살 것, 아직도<br><span style="color:#6b2a20">나한테 톡 보내요?</span></div><div class="머 큰">마트 가서<br><span style="color:#6b2a20">찾느라 더 바빠요</span></div>${['두부', '우유랑 계란', '아 콩나물!', '대파도…', '또 뭐였지?'].map((t, i) => 쪽(t, 660 + i * 185)).join('')}${친('pn_idea', 50, 1010, 520).replace('<img ', '<img data-늦="1" ')}</section>`,
  `<section id="훅" style="background:#efb04f"><div class="머 큰">마트 왔는데…<br><span style="color:#6a3f12">뭐 사러 왔더라?</span></div><div class="머 큰">두부?<br><span style="color:#6a3f12">우유? 계란?</span></div>${친('pjs_07', 150, 690, 780)}<div class="물" style="left:90px;top:640px">?</div><div class="물" style="left:800px;top:620px">?</div><div class="물" style="left:850px;top:880px">?</div></section>`,
  `<section id="훅" style="background:${색[0]}"><div class="머 큰">앱 안 열고<br><span style="color:${진[0]}">장보기 적기 끝!</span></div><div class="위젯" style="left:60px;top:680px;width:960px"><img src="${화('위젯-buy1')}"><img src="${화('위젯-buy2')}" style="position:absolute;left:0;top:0;opacity:0"><div class="줄표" style="top:17.6%"></div></div>${딱('두부 적었다!', 진[0], 560, 850)}<div class="톡"></div><div class="말"><span></span><i></i></div></section>`,
  `<section id="훅" data-넷="1" style="background:#efb04f"><div class="머 큰">다 산 것 같은데<br><span style="color:#6a3f12">뭐 빠뜨렸지?</span></div><div class="머 큰">앱 안 열고<br><span style="color:${진[0]}">바로 적어요!</span></div>${친('pjs_07', 130, 680, 820)}<div class="물" style="left:80px;top:640px">?</div><div class="물" style="left:800px;top:620px">?</div><div class="물" style="left:870px;top:880px">?</div><div class="위젯" style="left:60px;top:680px;width:960px"><img src="${화('위젯-buy1')}"><img src="${화('위젯-buy2')}" style="position:absolute;left:0;top:0;opacity:0"><div class="줄표" style="top:17.6%"></div></div>${딱('두부 적었다!', 진[0], 560, 1080)}<div class="톡"></div><div class="말"><span></span><i></i></div></section>`,
  `<section id="훅" data-셋="${process.env.CUT || .65}" style="background:#ff8a3d">${[['장보기 메모<br>어디에 해요?', 200], ['적어 놓고<br>또 까먹었죠?', 195], ['이제 홈 화면에<br>한끼 위젯이 딱!', 178]].map(([t, z]) => `<div class="머 큰" style="top:430px;font-size:${z}px;line-height:1.14;letter-spacing:-.02em">${t}</div>`).join('')}<div class="폰집" style="position:absolute;left:150px;top:960px;transform-origin:390px 0"><div class="폰Q" style="transform:scale(1.85)"><div class="폰"><div class="속">${폰속}</div></div></div></div></section>`]
const html = `<!doctype html><meta charset="utf-8"><style>${ff}${폰css}
*{box-sizing:border-box;margin:0}body{width:1080px;height:1920px;overflow:hidden;position:relative;font-family:jua;letter-spacing:-.01em}
section{position:absolute;inset:0;overflow:hidden;display:none}.머{position:absolute;left:0;right:0;top:300px;text-align:center;font-size:116px;line-height:1.22;white-space:nowrap;z-index:5;color:#5b5650}.머.왼{text-align:left;left:80px;top:362px;font-size:114px}
.탭{position:absolute;top:200px;width:300px;height:170px;border-radius:44px 44px 0 0;text-align:center;font-size:52px;line-height:100px}.몸{position:absolute;left:0;right:0;top:306px;bottom:0;border-radius:56px 56px 0 0}
.위젯,.친,.단,.딱,.앱창,.법{position:absolute;opacity:0}.위젯{z-index:3;filter:drop-shadow(0 18px 30px rgba(40,40,60,.25))}.위젯 img{width:100%;display:block}.친{z-index:6;filter:drop-shadow(0 10px 16px rgba(40,40,60,.25))}
.줄표{position:absolute;left:4%;width:92%;height:9.6%;border-radius:16px;background:#ffe08a;mix-blend-mode:multiply;opacity:0;transform-origin:0 50%}
.딱{z-index:8;white-space:nowrap;color:#fff;font-size:54px;line-height:1;padding:24px 38px;border-radius:99px}
.앱창{z-index:4;overflow:hidden;background:#fff;border:10px solid #fff;border-radius:44px;box-shadow:0 24px 44px rgba(40,40,60,.28)}
.단{width:660px;height:180px;background:#fff;border-radius:46px;box-shadow:0 14px 28px rgba(60,55,50,.18);display:flex;align-items:center;gap:34px;padding:0 44px;font-size:68px;color:#5b5650}.단 b{width:96px;height:96px;border-radius:50%;background:#a59d94;color:#fff;font-size:62px;line-height:96px;text-align:center;font-weight:400}
.알림{position:absolute;left:80px;top:860px;width:920px;z-index:7;opacity:0;filter:drop-shadow(0 0 0 #ffd34d) drop-shadow(0 22px 40px rgba(30,45,70,.45))}.막{position:absolute;inset:0;background:#1f2c40;opacity:0}#전골 .나,#한끼 .나{z-index:5}.머2{display:none}
.톡{position:absolute;width:92px;height:92px;margin:-46px 0 0 -46px;border-radius:50%;background:rgba(255,205,60,.55);border:7px solid #fff;box-shadow:0 0 0 5px #f2a900,0 10px 20px rgba(60,50,40,.35);z-index:9;opacity:0}
.톡:after{content:'';position:absolute;inset:-12px;border-radius:50%;border:9px solid #f2a900;opacity:var(--o,0);transform:scale(var(--k,1))}
.말{position:absolute;left:0;top:0;z-index:10;opacity:0;background:#ffd95a;color:#4a3a22;font-size:56px;line-height:1;padding:28px 38px 24px;border-radius:40px;white-space:nowrap;box-shadow:0 14px 26px rgba(60,50,40,.3);border:6px solid #fff}.말 i{position:absolute;bottom:-32px;width:0;height:0;margin-left:-24px;border:24px solid transparent;border-bottom:0;border-top:32px solid #ffd95a}
.말.밑 i{bottom:auto;top:-32px;border-top:0;border-bottom:32px solid #ffd95a}
.머.큰{top:300px;font-size:128px;color:#fff;z-index:6}.쪽지{position:absolute;right:80px;background:#fff3c4;color:#4a3a22;font-size:72px;line-height:1;padding:34px 46px 30px;border-radius:44px 44px 10px 44px;box-shadow:0 12px 24px rgba(90,30,20,.28);opacity:0;transform-origin:100% 100%;z-index:4}.물{position:absolute;font-size:230px;color:#fff;opacity:0;z-index:7;line-height:1}
.길{position:absolute;left:0;right:0;top:598px;text-align:center;font-size:44px;color:#8a7256;z-index:5}
#홈 .폰집{position:absolute;left:225px;top:670px;z-index:3}.폰Q{transform:scale(1.48);transform-origin:0 0}.폰Q .폰{left:0;top:0}.손{display:none}
#원{position:absolute;left:540px;top:1100px;width:20px;height:20px;margin:-10px;border-radius:50%;background:${연[0]};z-index:20;display:none}
.법{left:90px;width:900px;background:#fff;border-radius:50px;padding:36px 44px 40px;box-shadow:0 14px 30px rgba(60,55,50,.16)}.법 h3{display:inline-block;color:#fff;font-weight:400;font-size:50px;line-height:1;padding:18px 34px;border-radius:99px}.법 ol{list-style:none;padding:0;margin-top:22px}.법 li{display:flex;align-items:center;gap:24px;font-size:58px;color:#4c4742;line-height:94px}.법 li b{width:64px;height:64px;border-radius:50%;color:#fff;font-size:42px;line-height:64px;text-align:center;font-weight:400}
.알약{position:absolute;left:100px;top:1440px;width:880px;display:flex;align-items:center;gap:30px;background:#fff;border-radius:999px;padding:24px 40px 24px 28px;box-shadow:0 18px 40px rgba(60,80,60,.22);font-size:48px;line-height:1.35;color:#4a4f36;opacity:0;z-index:7}.알약 img{width:126px;border-radius:30px}.알약 b{font-weight:400;color:#3f5f3a}
</style>
${훅장[훅번 - 1]}
${철('홈', 0, `${머('살 것 생각나면', '바로 적어요', 0)}<div class="폰집"><div class="폰Q"><div class="폰"><div class="속">${폰속}</div></div></div></div>${딱('앱 안 열어도!', 진[0], 640, 880)}<div class="톡"></div><div class="말"><span></span><i></i></div>`)}
${철('체크', 0, `${머('마트에선', '보면서 톡톡 체크', 0)}${위('가', [새('체크0'), 새('체크1'), 새('체크2')], 110, 720, 780, -2)}${친('pjs_07', 610, 1290, 400)}<div class="톡"></div><div class="말"><span></span><i></i></div>`)}
${철('연동', 0, `${머('위젯에 적으면', '앱에도 똑같이', 0)}${위('가', [화('위젯-buy2')], 64, 690, 640, -2.5, 17.6)}<div class="앱창" style="left:580px;top:1080px;width:440px;height:640px;--r:2.5deg"><div style="position:relative;margin-top:-190px"><img src="${새('앱-장보기2')}" style="width:100%;display:block"><div class="줄표" style="top:45.3%;height:6.2%"></div></div></div>${딱('똑같이!', 진[0], 700, 990)}${친('gom_shop_walk', 90, 1455, 390)}`)}
${철('전골', 2, 담는('오늘은', '전골이 땡기는데…', ['전골0', '전골1', '전골2', '전골골랐다', '전골모은것', '전골담았다'], '전골', 친('ka_c02', 690, 1390, 340), ['고르기만 하면', '재료가 위젯에 쏙']))}
${철('한끼', 2, 담는('이번 주 한끼', '뭐 있나 볼까?', ['미역국', '미역국재료', '미역국체크', '미역국누름'], '미역국', 친('kb_03', 740, 1500, 230), ['레시피에서 담아도', '위젯에 바로 쏙']))}
${철('가계부', 1, `${머('쓴 돈은 톡', '이번 달이 한눈에', 1)}${위('가', [화('위젯-cost0'), 화('위젯-cost1'), 화('위젯-cost2')], 84, 700, 600, 0)}${위('나', [화('위젯-money2')], 340, 1040, 670, -2, 49.6)}${딱('적었다!', 진[1], 680, 940)}${친('xb_08', 24, 1480, 310)}<div class="톡"></div><div class="말"><span></span><i></i></div>`)}
<section id="배경" style="background:#f1e6d4"><div class="머" style="color:#7a5a3a">배경도 내 맘대로<br><span style="color:#c2703a">콕콕 골라요</span></div><div class="길">갤럭시 톱니바퀴 · 아이폰 위젯 꾹 → 「위젯 편집」</div>${위('가', [새('위젯종이0'), 새('위젯종이9')], 150, 690, 780, 0)}<div class="앱창" style="left:110px;top:680px;width:860px;height:1010px">${[0, 1, 4, 7].map((k) => `<img src="${새('꾸미기' + k)}" style="position:absolute;left:0;top:-20px;width:100%;opacity:0">`).join('')}</div><div class="톡"></div><div class="말"><span></span><i></i></div></section>
<section id="붙이기" style="background:${연[0]}"><div class="머" style="top:270px;color:${진[0]}">붙이는 법도<br><span style="color:#c2703a">세 단계면 끝</span></div>${법('갤럭시', ['바탕화면을 꾹 눌러요', '아래쪽 「위젯」', '「한끼」 → 「추가」'], 610, 진[0])}${법('아이폰', ['바탕화면을 꾹 눌러요', '왼쪽 위 「편집」', '「위젯 추가」 → 「한끼」'], 1100, 진[2])}${친('kb_04', 830, 1500, 190)}</section>
<section id="끝" style="background:${색[0]}"><div class="머" style="top:290px;color:#fff">번거로움은 쏙 빼고<br><span style="color:${진[0]}">한끼 위젯</span></div>${친('fr_08', 130, 640, 820)}<div class="알약"><img src="${앱아이콘}"><span>${스토어}<br><b>「한끼 레시피북」 검색</b></span></div></section>
<div id="원"></div>
<script>
const 표=${JSON.stringify(표)},S=(k)=>document.getElementById(k),q=(e,c)=>e.querySelector(c),qa=(e,c)=>[...e.querySelectorAll(c)]
const 이=(v)=>v<=0?0:v>=1?1:1-Math.pow(1-v,3),통=(v)=>v<=0?0:v>=1?1:1+2.2*Math.pow(v-1,3)+1.2*Math.pow(v-1,2)
const 날=(e,u,x,y,d=.42)=>{const v=1-통(u/d);e.style.opacity=u>0?1:0;e.style.transform='translate('+x*v+'px,'+y*v+'px) rotate(var(--r,0deg))'}
const 뽕=(e,u,r=5)=>{e.style.opacity=u>0?1:0;e.style.transform='scale('+(.3+.7*통(u/.32))+') rotate('+r+'deg)'}
const 흔=(e,u,t,x,y,a=2)=>{const v=1-통(u/.42);e.style.opacity=u>0?1:0;e.style.transformOrigin='50% 100%';e.style.transform='translate('+x*v+'px,'+(y*v-Math.abs(Math.sin(t*4.2))*8)+'px) rotate('+Math.sin(t*4.2)*a+'deg)'}
const 머리=(s,u)=>{const h=q(s,'.머');h.style.transformOrigin=h.classList.contains('왼')?'0 50%':'50% 50%';h.style.transform='scale('+(.92+.08*통((u+.1)/.3))+')'}
const 줄=(e,u)=>{e.style.opacity=u>0?1:0;e.style.transform='scaleX('+이(u/.3)+')'}
const 톡=(e,목,u)=>{let o=0;for(const[t,x,y]of 목){const d=u-t;if(d>-.22&&d<.3){o=d<0?(d+.22)/.22:1-d/.3;e.style.left=x+'px';e.style.top=y+'px';e.style.transform='scale('+(d<0?1.25-.45*(d+.22)/.22:.8+d)+')'}}e.style.opacity=o}
const 손=(s,점,u,끝)=>{const a=q(s,'.톡'),m=q(s,'.말');let i=0;점.forEach((p,j)=>{if(j&&u>=p[0]-.55)i=j});let w=0;점.forEach((p,j)=>{if(j&&u>=p[0]-.55)w=j});const p=점[w],o=점[Math.max(0,w-1)],v=w?이((u-(p[0]-.55))/.42):1,x=o[1]+(p[1]-o[1])*v,y=o[2]+(p[2]-o[2])*v
 const 보=Math.min(이((u-(점[0][0]-.6))/.25),1-이((u-(끝||점[점.length-1][0]+.2))/.15));a.style.opacity=Math.max(0,보);m.style.opacity=Math.max(0,보)*(1-이((u-p[0]-.14)/.1));let 눌=0,링=-1;점.forEach((r)=>{const d=u-r[0];if(r[4]===0)return;if(d>-.12&&d<.16)눌=1-Math.abs(d)/.16;if(d>=0&&d<.45)링=d/.45});눌=Math.max(0,눌)
 a.style.left=x+'px';a.style.top=y+'px';a.style.transform='scale('+(1-.28*눌)+')';a.style.setProperty('--o',링<0?0:1-링);a.style.setProperty('--k',링<0?1:1+1.3*링)
 const t=q(m,'span');if(t.textContent!==점[i][3])t.textContent=점[i][3];const W=m.offsetWidth,H=m.offsetHeight,L=Math.max(40,Math.min(1040-W,x-W/2)),바=i?통((u-(점[i][0]-.55))/.25):통((u-(점[0][0]-.6))/.3);const 밑=점[i][5]===1;m.classList.toggle('밑',밑);m.style.transformOrigin=(x-L)+(밑?'px 0%':'px 100%');m.style.transform='translate('+L+'px,'+(밑?y+92-14*눌:y-H-92+14*눌)+'px) scale('+(.75+.25*바)+')';q(m,'i').style.left=Math.max(50,Math.min(W-62,x-L-6))+'px'}
const 켜=(a,n)=>a.forEach((e,i)=>e.style.opacity=i===n?1:0)
const 담=(s,u,때,목,알,끝)=>{날(q(s,'.가'),u+.15,0,900);q(s,'.가').style.opacity=u<때[0]+.4?1:0;날(q(s,'.앱창'),u-때[0],0,1300);let n=0;때.forEach((t,i)=>{if(u>=t)n=i});켜(qa(s,'.앱창 img'),n)
 손(s,목,u);const a=q(s,'.알림'),d=u-알,k=통(d/.35);a.style.opacity=d>0?1:0;const w=1-이((d-.1)/.4);a.style.transform='translate('+(-190*w)+'px,'+(610*w)+'px) scale('+(1-.46*w+(d>.5?.035*Math.sin((d-.5)*9)*Math.exp(-(d-.5)*1.3):0))+') rotate('+(-1.5*(1-w))+'deg)';q(s,'.막').style.opacity=.5*이(d/.35);qa(s,'.머').forEach((h,i)=>h.style.display=(d>.25)===(i===1)?'block':'none');a.style.filter='drop-shadow(0 0 '+(26+14*Math.sin(d*8))+'px #ffe08a) drop-shadow(0 20px 34px rgba(30,45,70,.4))'
 날(q(s,'.나'),u-끝,800,300);const f=q(s,'.친');흔(f,u-.4,u,500,0,2);f.style.left=(f.dataset.x||(f.dataset.x=parseFloat(f.style.left)),+f.dataset.x-(+f.dataset.x-40)*이((u-끝+.25)/.4))+'px'}
const 그림={
훅(s,u){if(s.dataset.셋){const 컷=+s.dataset.셋,n=u<컷?0:u<컷*2?1:2,v=u-n*컷;s.style.background=['#ff8a3d','#e5533d','#1f5f4a'][n]
 qa(s,'.머').forEach((h,i)=>{h.style.display=i===n?'block':'none';h.style.transform='scale('+(n||v>.01?1+.1*(1-이(v/.16)):1)+')'})
 q(s,'.폰집').style.transform='scale('+(1+.035*(1-이(v/.16)))+')';켜(qa(s,'.위 img'),0);q(s,'.어둠').style.opacity=0;qa(s,'.창').forEach(e=>e.style.opacity=0);q(s,'.위 .표').style.opacity=0;return}
 if(s.dataset.넷){const v=u-1.1,뒤=v>=0;qa(s,'.머').forEach((h,i)=>{h.style.display=뒤===(i===1)?'block':'none';if(i)h.style.transform='scale('+(.8+.2*통(v/.25))+')'});s.style.background=뒤?'#a9c79a':'#efb04f'
 const c=q(s,'.친');c.style.opacity=뒤?1-이(v/.15):1;c.style.transform='translateX('+(뒤?-900*이(v/.2):Math.sin(u*9)*10)+'px) scale('+(1+.06*이(u/1.1))+')'
 qa(s,'.물').forEach((e,i)=>{뽕(e,u-.12-i*.2,[-14,10,18][i]);if(뒤)e.style.opacity=0})
 const w=q(s,'.위젯');w.style.opacity=뒤?1:0;w.style.transform='translateY('+(1300*(1-이(v/.2)))+'px)';켜(qa(s,'.위젯 img'),u<1.85?0:1);줄(q(s,'.줄표'),u-1.9);손(s,[[1.7,190,1700,'콕!']],u);뽕(q(s,'.딱'),u-2);return}
 const 둘=qa(s,'.머'),뒤=u>=1.4;if(둘.length>1)둘.forEach((h,i)=>{h.style.display=뒤===(i===1)?'block':'none';if(i)h.style.transform='scale('+(.8+.2*통((u-1.4)/.25))+')'})
 qa(s,'.쪽지').forEach((e,i)=>{const d=u+.12-i*.24;e.style.opacity=d>0?1:0;e.style.transform='translate('+(뒤?Math.sin(u*38+i*2)*7*(1-이((u-1.4)/.6)):0)+'px,'+(뒤?0:0)+'px) scale('+(.4+.6*통(d/.2))+') rotate('+(i%2?2:-2)+'deg)'})
 qa(s,'.물').forEach((e,i)=>뽕(e,u-.3-i*.22,[-14,10,18][i]));const c=q(s,'.친');if(c)흔(c,c.dataset.늦?u-1.35:u+.25,u,c.dataset.늦?0:-900,c.dataset.늦?700:0,3)
 const w=q(s,'.위젯');if(w){w.style.opacity=1;w.style.transform='scale('+(1+.05*이(u/.3))+')';켜(qa(s,'.위젯 img'),u<.95?0:1);줄(q(s,'.줄표'),u-1);손(s,[[.75,188,1660,'콕!']],u);뽕(q(s,'.딱'),u-1.25)}},
홈(s,u){const p=q(s,'.폰집'),v=1-이(u/.35);p.style.transformOrigin='0 0';p.style.transform='translate('+(-75*v)+'px,'+290*v+'px) scale('+(1+.25*v)+')'
 const w=qa(s,'.위 img'),c=qa(s,'.창'),연=u>1.15&&u<3.25;켜(w,u<3.25?0:1)
 q(s,'.어둠').style.opacity=연?.45:0;c.forEach((e,i)=>{e.style.top='250px';e.style.opacity=연&&i===(u<1.75?0:u<2.15?1:2)?1:0})
 const h=q(s,'.위 .표');h.style.top='68px';h.style.opacity=u>3.3?1:0
 손(s,[[1.05,225+(16+80)*1.48,670+(16+414)*1.48,'「추가」 콕!'],[1.95,420,1228,'살 것을 적고',0],[3.1,225+(16+288)*1.48,670+(16+414)*1.48,'「적기」 콕!']],u);뽕(q(s,'.딱'),u-3.65)},
체크(s,u){날(q(s,'.위젯'),u+.15,0,900);켜(qa(s,'.위젯 img'),u<1.05?0:u<1.95?1:2);손(s,[[1,182,925,'샀으면 톡!'],[1.9,182,1018,'또 톡!']],u);흔(q(s,'.친'),u-.25,u,600,0,2)},
연동(s,u){날(q(s,'.위젯'),u+.15,-800,0);날(q(s,'.앱창'),u-.45,800,0);const z=qa(s,'.줄표');줄(z[0],u-.6);줄(z[1],u-1.05);뽕(q(s,'.딱'),u-1.25);흔(q(s,'.친'),u-.3,u,0,600,2)},
전골(s,u){담(s,u,[1.1,1.7,2,2.95,3.85,4.75],[[1,130+.45*820,720+.925*954,'「요리 찾아 담기」 콕!'],[1.85,300,808,'전골 검색!',0,1],[2.85,300,898,'먹고 싶은 걸 콕!',1,1],[3.75,350,1680,'재료 모으기 콕!'],[4.65,350,1592,'장보기에 담기!']],4.8,5.7)},
한끼(s,u){담(s,u,[1.1,1.75,2.2,3.15],[[1,130+.28*820,720+.36*954,'이거 맛있겠다, 콕!'],[2.1,155,778,'살 것만 체크',1,1],[3.05,350,1202,'「담기」 콕!']],3.2,4.1)},
가계부(s,u){날(q(s,'.가'),u+.15,-800,0);켜(qa(s,'.가 img'),u<.5?0:u<.9?1:2);손(s,[[.75,300,962,'쓴 돈 적고',0],[1.7,545,1270,'「적기」 콕!']],u);날(q(s,'.나'),u-1.8,800,0);줄(q(s,'.줄표'),u-2.25);뽕(q(s,'.딱'),u-2.3);흔(q(s,'.친'),u-.35,u,-400,0,2)},
배경(s,u){const 창=q(s,'.앱창'),z=.8139;날(q(s,'.가'),u+.15,0,900);켜(qa(s,'.가 img'),u<4.2?0:1);날(창,u-1.1,0,1200);if(u>4.2){const v=이((u-4.2)/.35);창.style.transform='translateY('+1300*v+'px)'}켜(qa(s,'.앱창 img'),u<2.05?0:u<2.85?1:u<3.65?2:3);손(s,[[1,150+700,690+839,'톱니바퀴 콕!'],[2,120+697*z,670+830*z,'마음에 드는 걸로'],[2.8,120+333*z,670+1078*z,'콕!'],[3.6,120+880*z,670+1078*z,'한끼 친구들도 콕!']],u)},
붙이기(s,u){qa(s,'.법').forEach((e,i)=>날(e,u-i*.35+.1,i?900:-900,0));흔(q(s,'.친'),u-.7,u,300,0,5)},
끝(s,u){흔(q(s,'.친'),u+.1,u,0,900,1.2);날(q(s,'.알약'),u-.4,0,500)}}
window.render=(t)=>{const i=Math.max(0,표.findIndex((x)=>t<x.e)),x=표[i],u=t-x.s;표.forEach((y)=>S(y.k).style.display=y===x?'block':'none');머리(S(x.k),u);그림[x.k](S(x.k),u)
 const o=S('원'),h=표[1].s,d=t-(h-.35);o.style.display=false?'block':'none';o.style.transform='scale('+(1+150*Math.pow(Math.max(0,d)/.35,2))+')'}
</script>`
const 완 = html
const b = await chromium.launch(), 열기 = async () => { const p = await b.newPage({ viewport: { width: 1080, height: 1920 } }); p.on('pageerror', (e) => { console.error('⛔', e.message); process.exitCode = 1 }); await p.setContent(완); await p.evaluate(async () => { await document.fonts.ready; await Promise.all([...document.images].map((i) => i.decode().catch(() => {}))) }); return p }
if (process.env.PREVIEW) { const p = await 열기(); for (const t of process.env.PREVIEW.split(',').map(Number)) { await p.evaluate((u) => window.render(u), t); await p.screenshot({ path: join(작업, `미리-${String(t).padStart(5, '0')}.jpg`), type: 'jpeg', quality: 88 }) } await b.close(); console.log('미리', 총 + '초'); process.exit() }
const 방 = join(작업, 'frames'); rmSync(방, { recursive: true, force: true }); mkdirSync(방)
const N = Math.round(총 * FPS), 일 = Array.from({ length: Math.ceil(N / 20) }, (_, i) => i)
await Promise.all([0, 1, 2, 3].map(async () => { const p = await 열기(); for (let j; (j = 일.shift()) !== undefined;) for (let i = j * 20; i < Math.min(N, j * 20 + 20); i++) { await p.evaluate((u) => window.render(u), i / FPS); await p.screenshot({ path: join(방, String(i).padStart(4, '0') + '.jpg'), type: 'jpeg', quality: 92 }) } }))
await b.close(); const 파일 = join(여기, '위젯광고-홈화면에서바로.mp4')
execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', String(FPS), '-i', join(방, '%04d.jpg'), '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '18', '-movflags', '+faststart', 파일])
console.log('✅', 파일, 총 + '초', N + '장')
