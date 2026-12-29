// 🧅 「양파는 있는데 뭐 해 먹지?」(처음 글씨 「냉장고에 양파밖에 없어요」 → 창업자 12/29 07:11 「양파밖에 없으면 요리를 못하지않아?」·「1번이 낫겠다」) — 재료로 찾기 ＋ 테마별 그림 고르기 (창업자 2026-12-29 「해먹을거 생각안날때 검색기능이용하는 걸로」·「카테고리 보여주는 것도 같이 넣자」·「이대로 진행」)
//   화면 = 배포 저장소 scripts/_shot-검색릴스화면-1229.mjs → 화면/ · 친구들 = 앱 겨울옷 컷(sharepool/win_*) · 그림 = 장면그림/
// 실행: node design/promo/검색릴스-2701/릴스-검색.mjs   (PREVIEW=1,5 면 그 초만 png)
import { readFileSync, writeFileSync, mkdirSync, readdirSync, rmSync, existsSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import { join } from 'node:path'
import { chromium } from 'playwright'
import { 앱아이콘, 그림파일, 스토어, 이즈JS } from '../이번주한끼/12월/공통.mjs'
const 여기 = decodeURIComponent(new URL('.', import.meta.url).pathname), 앱 = process.env.DATA || '/home/user/dep/hankki', FPS = 24
const 작업 = '/tmp/claude-0/검색-작업'; mkdirSync(작업, { recursive: true })
const 풀 = (k) => 그림파일(join(앱, `src/assets/sharepool/${k}.png`)), 테 = (k) => 그림파일(join(앱, `src/assets/theme/${k}.webp`)), 내 = (k) => 그림파일(join(여기, k)), 글꼴 = readFileSync(join(여기, '../이번주한끼/1월/fonts-gowunbatang.css'), 'utf8')
const 장 = []; let 총 = 0; const 넣 = (길, k) => { 장.push({ s: 총, e: +(총 + 길).toFixed(2), k }); 총 = +(총 + 길).toFixed(2) }
넣(3, '훅'); 넣(2.2, '펭'); 넣(5.6, '양'); 넣(2.3, '소'); 넣(6, '테'); 넣(2.8, '기'); 넣(2, '상'); 넣(2.5, '꼬비'); 넣(2.6, '끝')
const 훅방 = join(작업, '훅'); rmSync(훅방, { recursive: true, force: true }); mkdirSync(훅방)
const 훅길 = join(여기, '장면영상/훅.mp4')
if (existsSync(훅길)) execFileSync('ffmpeg', ['-loglevel', 'error', '-i', 훅길, '-vf', `fps=${FPS},scale=1080:1920:force_original_aspect_ratio=increase:flags=lanczos,crop=1080:1920`, '-q:v', '2', join(훅방, '%04d.jpg')])
else execFileSync('ffmpeg', ['-loglevel', 'error', '-i', join(여기, '장면그림/훅-양파.png'), '-vf', 'scale=1080:1920:force_original_aspect_ratio=increase:flags=lanczos,crop=1080:1920', '-q:v', '2', join(훅방, '0001.jpg')])
const 훅수 = readdirSync(훅방).length, 곳 = JSON.parse(readFileSync(join(여기, '화면/누를곳.json'), 'utf8'))
const 말 = (a, b) => `<div class="말"><p>${a}</p><p class="큰">${b}</p></div>`
const 마을 = `<img class="그림" src="${내('../한장공유릴스-2701/장면그림/겨울마을.png')}">`
const 부엌 = `<img class="그림 흐림" src="${내('장면그림/꼬비냉장고.png')}">`, 거실 = `<img class="그림 흐림" src="${내('장면그림/소파-고침.png')}">`
const 폰 = (긴) => `<div class="폰"><div class="화통"><img class="화" data-k="0" src="${내('화면/' + 긴[0] + '.png')}">${긴.slice(1).map((k, i) => `<img class="${/긴/.test(k) ? '긴' : '화'}" data-k="${i + 1}" src="${내('화면/' + k + '.png')}">`).join('')}<div class="탭"><img src="${내('화면/검색.png')}"></div><div class="고리"></div><div class="손"></div></div></div>`
const 기분 = [['win_karong_02', 'th_diet', '다이어트', 50, 440], ['win_ppyomi_04', 'th_breakfast', '간단 아침', 400, 880], ['win_peng_04', 'th_haejang', '해장', 50, 1330]]
const 몸 = {
  훅: `<img class="그림 훅그림" src="file://${훅방}/0001.jpg">${말('양파는 있는데', '뭐 해 먹지?')}`,
  펭: `${부엌}${말('그럼', '양파라고 쳐봐')}<img class="펭" src="${풀('win_peng_04')}"><div class="작폰"><img src="${내('화면/검색.png')}"></div>`,
  양: `${부엌}${말('돋보기 누르고', '양파 톡톡')}${말('양파 들어간 요리', '100개 넘게')}${폰(['홈', '검색', '친-1', '친-2', '친-3', '양파-긴'])}`,
  소: `<img class="그림 소그림" src="${내('장면그림/소파-고침.png')}">${말('난 재료도', '생각하기 싫은데')}`,
  테: `${거실}${말('그럼', '그림만 보고 골라')}${말('빨리 되는 것만', '쫙 모아서')}${폰(['검색', '테마-긴', '초스피드-긴'])}`,
  기: `${마을}${말('오늘 기분대로', '골라서 톡')}${기분.map(([k, t, n, x, y]) => `<div class="기" style="left:${x}px;top:${y}px"><img class="친" src="${풀(k)}"><div class="접"><img src="${테(t)}"><b>${n}</b></div></div>`).join('')}`,
  상: `${마을}${말('오늘 메뉴', '해결')}<img class="다" src="${풀('win_all_02')}">`,
  꼬비: `<img class="그림 꼬그림" src="${내('장면그림/꼬비냉장고.png')}">${말('꼬비는', '재료 아니야')}`,
  끝: `${마을}${말('뭐 해 먹지 싶을 땐', '일단 검색')}<img class="다" src="${풀('win_all_03')}"><div class="알약"><img src="${앱아이콘}"><span>${스토어}<br>「한끼 레시피북」 검색</span></div>`,
}
const html = `<!doctype html><html><head><meta charset="utf-8"><style>${글꼴}
html,body{margin:0;width:1080px;height:1920px;overflow:hidden;background:#eef4fa;font-family:'Gowun Batang',serif;color:#2f4238}
section{position:absolute;inset:0;opacity:0;overflow:hidden}.그림{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}.흐림{filter:blur(16px) brightness(1.06) saturate(.8);transform:scale(1.08)}#눈{position:absolute;inset:0;z-index:50;pointer-events:none}
.말{position:absolute;left:0;right:0;top:140px;text-align:center;z-index:20}.말 p{margin:0;font-size:80px;line-height:1.38;white-space:nowrap;text-shadow:0 0 16px #fff,0 0 28px #fff,0 0 40px #fff}.말 .큰{font-weight:700;font-size:124px}
.펭{position:absolute;left:10px;bottom:120px;height:900px;z-index:4}.작폰{position:absolute;right:60px;top:640px;width:470px;height:940px;border-radius:52px;border:11px solid #2f3a33;overflow:hidden;box-shadow:0 30px 70px rgba(50,70,90,.4);z-index:5;box-sizing:border-box}.작폰 img{width:100%;height:100%}
.폰{position:absolute;left:190px;top:500px;width:700px;height:1400px;border-radius:66px;overflow:hidden;background:#eef1e4;border:14px solid #2f3a33;box-sizing:border-box;box-shadow:0 30px 80px rgba(50,70,90,.35)}.화통{position:absolute;inset:0;transform-origin:0 0}.화{position:absolute;inset:0;width:100%;height:100%;opacity:0}.긴{position:absolute;left:0;top:0;width:100%;height:auto;opacity:0}
.탭{position:absolute;left:0;right:0;bottom:0;height:8.2%;overflow:hidden;z-index:3;opacity:0}.탭 img{position:absolute;left:0;bottom:0;width:100%;height:1372px}
.고리{position:absolute;border:8px solid #ffd54a;box-sizing:border-box;box-shadow:0 0 0 3000px rgba(20,28,34,.38),0 0 36px 12px rgba(255,213,74,.95);z-index:5;opacity:0}.손{position:absolute;width:84px;height:84px;margin:-42px 0 0 -42px;border-radius:50%;background:rgba(255,255,255,.78);border:6px solid #fff;box-shadow:0 6px 18px rgba(0,0,0,.35);z-index:6;opacity:0;box-sizing:border-box}
.기{position:absolute;width:640px;height:520px}.친{position:absolute;left:0;bottom:0;height:520px}.접{position:absolute;right:0;top:40px;width:270px;background:#fff;border-radius:34px;padding:14px 14px 12px;box-shadow:0 16px 36px rgba(50,70,90,.28);text-align:center;box-sizing:border-box}.접 img{width:100%;border-radius:24px;display:block}.접 b{font-size:42px;line-height:1.5}
.다{position:absolute;left:50%;top:640px;width:940px}
.알약{position:absolute;left:50%;top:1540px;transform:translateX(-50%);display:flex;align-items:center;gap:26px;background:#fff;border-radius:999px;padding:24px 52px 24px 24px;box-shadow:0 12px 40px rgba(50,70,90,.24);white-space:nowrap}.알약 img{width:124px;height:124px;border-radius:28px}.알약 span{font-size:44px;font-weight:700;color:#2f4238;line-height:1.35}
#훅 .말{top:270px}
</style></head><body>${장.map((x) => `<section id="${x.k}">${몸[x.k]}</section>`).join('')}<canvas id="눈" width="1080" height="1920"></canvas><script>${이즈JS}
const 장=${JSON.stringify(장)},훅수=${훅수},곳=${JSON.stringify(곳)},집=(k)=>document.getElementById(k),눈칸=['기','상','끝']
const 통=(v)=>v<=0?0:v>=1?1:1+2.2*Math.pow(v-1,3)+1.2*Math.pow(v-1,2)
const 글=(m,u,보=1)=>{const p=m.querySelectorAll('p');m.style.opacity=보;p[0].style.opacity=이즈(u/0.15);p[1].style.opacity=이즈((u-0.2)/0.18);p[1].style.transform='scale('+(0.8+0.2*통((u-0.2)/0.33))+')'}
const W=672,H=1372,L=W*2600/390
// 폰 — 보일 화면 j · 긴 화면이면 밀기 y(0~1) · 누를 자리 r(화면 비율) · 확대 z
const 폰그=(el,{j,y=0,r,z=0,S=1.4,켬=0,눌=0,손=0,둥='999px'})=>{const c=el.querySelector('.화통'),긴=[];c.querySelectorAll('[data-k]').forEach((e)=>{const 보=+e.dataset.k===j;e.style.opacity=보?1:0;if(e.className==='긴'){e.style.transform='translateY('+(-y*(L-H-90))+'px)';if(보)긴.push(1)}});el.querySelector('.탭').style.opacity=긴.length?1:0
 const s=1+(S-1)*z;let tx=0,ty=0;if(r){tx=Math.min(0,Math.max(W-W*s,W/2-(r[0]+r[2]/2)*W*s));ty=Math.min(0,Math.max(H-H*s,H*0.45-(r[1]+r[3]/2)*H*s))}c.style.transform='translate('+tx+'px,'+ty+'px) scale('+s+')'
 const g=el.querySelector('.고리'),h=el.querySelector('.손');g.style.opacity=켬;h.style.opacity=손?1:0;if(r){g.style.left=(r[0]*W-8)+'px';g.style.top=(r[1]*H-8)+'px';g.style.width=(r[2]*W+16)+'px';g.style.height=(r[3]*H+16)+'px';g.style.borderRadius=둥;h.style.left=((r[0]+r[2]*0.72)*W)+'px';h.style.top=((r[1]+r[3]*0.8)*H)+'px';h.style.transform='scale('+(눌?0.6:1.2-0.2*손)+')'}}
window.render=async(t)=>{const 기다=[];let 눈=0
 장.forEach((x,n)=>{const el=집(x.k),u=t-x.s,보=t>=x.s&&(t<x.e||n===장.length-1);el.style.opacity=보?1:0;if(!보)return;눈=눈칸.includes(x.k)
 const q=(c)=>el.querySelector(c),qa=(c)=>[...el.querySelectorAll(c)]
 if(x.k==='훅'){const g=q('.그림'),src='file://${훅방}/'+String(Math.min(훅수,Math.floor(u*${FPS})+1)).padStart(4,'0')+'.jpg';if(decodeURI(g.src)!==src){g.src=src;기다.push(g.decode().catch(()=>{}))}
  const p=qa('.말 p');p[0].style.opacity=1;p[1].style.opacity=이즈((u-0.25)/0.15);p[1].style.transform='scale('+(0.8+0.2*통((u-0.25)/0.3))+')';return}
 if(x.k==='펭'){글(q('.말'),u);q('.펭').style.transform='translateX('+(-900*(1-통(u/0.35)))+'px) rotate('+Math.sin(u*5)*1.2+'deg)';q('.작폰').style.transform='translateX('+(800*(1-통((u-0.35)/0.35)))+'px) rotate('+(7+Math.sin(u*6)*1)+'deg)';return}
 const 올=(끝)=>{q('.폰').style.transform='translateY('+(1450*(1-통(u/0.32))+(u>끝?1900*Math.pow(Math.min(1,(u-끝)/0.35),2):0))+'px)'}
 if(x.k==='양'){const m=qa('.말');글(m[0],u,u<2.75?1:0);글(m[1],u-2.75,u>=2.75?1:0);올(5.25)
  if(u<1.35)폰그(el,{j:0,r:곳.홈,z:이즈((u-0.4)/0.3),S:1.55,켬:이즈((u-0.55)/0.15),손:u>0.75?이즈((u-0.75)/0.25):0,눌:u>1.12})
  else if(u<2.75){const j=u<1.7?1:u<1.95?2:u<2.2?3:u<2.45?4:5;폰그(el,{j,r:[0.045,0.086,0.91,0.064],z:1-이즈((u-1.35)/0.2)*0.8-(j===5?이즈((u-2.45)/0.3)*0.2:0),S:1.55,켬:j===5?0:이즈((u-1.45)/0.15)})}
  else 폰그(el,{j:5,y:0.96*이즈((u-2.95)/2.1)});return}
 if(x.k==='소'){글(q('.말'),u);q('.그림').style.transformOrigin='50% 72%';q('.그림').style.transform='scale('+(1.02+0.03*u)+') translateY('+Math.sin(u*2.4)*5+'px)';return}
 if(x.k==='테'){const m=qa('.말');글(m[0],u,u<4?1:0);글(m[1],u-4,u>=4?1:0);올(5.65)
  const r0=곳.초스피드,r=[r0[0],r0[1]*2600/780,r0[2],r0[3]*2600/780]
  if(u<4){const y=u<1.5?0.42*이즈((u-0.35)/1.15):0.42*(1-이즈((u-1.65)/0.75));폰그(el,{j:1,y,r,z:이즈((u-2.45)/0.35),S:1.45,켬:이즈((u-2.75)/0.15)*(u>3.4?1:0.75+0.25*Math.sin(u*16)),손:u>2.95?이즈((u-2.95)/0.3):0,눌:u>3.4,둥:'40px'})}
  else 폰그(el,{j:2,y:0.7*이즈((u-4.15)/1.5)});return}
 if(x.k==='기'){글(q('.말'),u);qa('.기').forEach((e,i)=>{const w=u-0.25-i*0.4;e.style.opacity=w>0?1:0;e.style.transform='translateX('+((i%2?1:-1)*900*(1-통(w/0.32)))+'px)';e.querySelector('.친').style.transform='rotate('+Math.sin(u*5+i)*2+'deg)';const s=통((w-0.25)/0.3);e.querySelector('.접').style.transform='scale('+s+') rotate('+(i%2?-4:4)+'deg)'});return}
 if(x.k==='상'){글(q('.말'),u);const v=통(u/0.4);q('.다').style.transform='translateX(-50%) translateY('+(-Math.abs(Math.sin(u*4.5))*12)+'px) scale('+(0.6+0.4*v)+')';return}
 if(x.k==='꼬비'){글(q('.말'),u-0.55);const v=이즈((u-0.1)/0.5);q('.그림').style.transformOrigin='50% 47%';q('.그림').style.transform='scale('+(1+0.28*v+0.015*u)+')';return}
 if(x.k==='끝'){글(q('.말'),u);const v=통((u-0.1)/0.45);q('.다').style.transform='translateX(-50%) translateY('+(500*(1-v)-Math.abs(Math.sin(u*4))*10)+'px)';q('.다').style.opacity=이즈((u-0.1)/0.15);q('.알약').style.opacity=이즈((u-0.45)/0.3)}})
 const c=집('눈').getContext('2d');c.clearRect(0,0,1080,1920);if(눈){c.fillStyle='#fff';c.shadowColor='rgba(110,140,170,.5)';c.shadowBlur=5
 for(let i=0;i<30;i++){const a=(i*137.5)%1080,v=70+(i*53)%110,y=((i*211)%2000+t*v)%2000-40;c.globalAlpha=0.55+0.4*((i*7)%5)/5;c.beginPath();c.arc(a+Math.sin(t*0.9+i)*26,y,3+(i*13)%6,0,7);c.fill()}}
 await Promise.all(기다)}
</script></body></html>`
const 판 = join(작업, '판.html'); writeFileSync(판, html)
const b = await chromium.launch(process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM } : {})
const 열기 = async () => { const pg = await b.newPage({ viewport: { width: 1080, height: 1920 } }); pg.on('pageerror', (e) => { console.error('⛔', e.message); process.exitCode = 1 }); await pg.goto('file://' + 판, { waitUntil: 'load' }); await pg.evaluate(() => document.fonts.ready)
  await pg.evaluate(() => { for (const p of document.querySelectorAll('.말 p')) { p.style.display = 'inline-block'; let s = parseFloat(getComputedStyle(p).fontSize); while (p.offsetWidth > 980 && s > 60) { s -= 2; p.style.fontSize = s + 'px' } p.style.display = '' } }); return pg }
if (process.env.PREVIEW) { const pg = await 열기(); let n = 0; for (const f of readdirSync(작업)) if (f.startsWith('미리')) rmSync(join(작업, f))
  for (const 초 of process.env.PREVIEW.split(',').map(Number)) { await pg.evaluate((t) => window.render(t), 초); await pg.screenshot({ path: join(작업, `미리-${String(n++).padStart(2, '0')}.png`) }) }
  await b.close(); console.log('미리보기 →', 작업, 총 + '초'); process.exit() }
const 방 = join(작업, 'frames'); rmSync(방, { recursive: true, force: true }); mkdirSync(방)
const 수 = Math.round(총 * FPS), 손 = 4
await Promise.all([...Array(손)].map(async (_, k) => { const pg = await 열기(); for (let i = k; i < 수; i += 손) { await pg.evaluate((t) => window.render(t), i / FPS); await pg.screenshot({ path: join(방, String(i).padStart(4, '0') + '.jpg'), type: 'jpeg', quality: 92 }) } }))
await b.close(); const 파일 = join(여기, '검색릴스-양파밖에없어요.mp4')
execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', String(FPS), '-i', join(방, '%04d.jpg'), '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '19', '-movflags', '+faststart', 파일])
rmSync(방, { recursive: true, force: true }); console.log('✅', 파일, 총 + '초')
