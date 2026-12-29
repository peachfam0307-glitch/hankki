// 💗 「올해 제일 맛있었던 한끼, 기억나세요?」 — 최애 하트 ＋ 카드 보내기 (창업자 2026-12-29 09:04 시안 → 09:19 「이대로 만들어」 · 12/30 수)
//   화면 = 배포 저장소 scripts/_shot-최애릴스화면-1229.mjs → 화면/ · 카드 = 앱이 내보낸 상장 카드(돼지고기 김치찌개) · 친구들 = sharepool/win_* · 그림 고침 = 장면그림/카드바꾸기.py
// 실행: node design/promo/올해의한끼릴스-2612/릴스-올해의한끼.mjs   (PREVIEW=1,5 면 그 초만 png)
import { readFileSync, writeFileSync, mkdirSync, readdirSync, rmSync, existsSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import { join } from 'node:path'
import { chromium } from 'playwright'
import { 앱아이콘, 그림파일, 스토어, 이즈JS } from '../이번주한끼/12월/공통.mjs'
const 여기 = decodeURIComponent(new URL('.', import.meta.url).pathname), 앱 = process.env.DATA || '/home/user/dep/hankki', FPS = 24
const 작업 = '/tmp/claude-0/올해-작업'; mkdirSync(작업, { recursive: true })
const 풀 = (k) => 그림파일(join(앱, `src/assets/sharepool/${k}.png`)), 내 = (k) => 그림파일(join(여기, k)), 글꼴 = readFileSync(join(여기, '../이번주한끼/1월/fonts-gowunbatang.css'), 'utf8')
const 장 = []; let 총 = 0; const 넣 = (길, k) => { 장.push({ s: 총, e: +(총 + 길).toFixed(2), k }); 총 = +(총 + 길).toFixed(2) }
넣(3, '훅'); 넣(2, '또'); 넣(4.4, '하'); 넣(2.8, '슝'); 넣(3.4, '밥'); 넣(2.2, '꼬비'); 넣(3, '끝')
const 훅방 = join(작업, '훅'); rmSync(훅방, { recursive: true, force: true }); mkdirSync(훅방)
const 훅길 = join(여기, '장면영상/훅.mp4')
if (existsSync(훅길)) execFileSync('ffmpeg', ['-loglevel', 'error', '-i', 훅길, '-vf', `fps=${FPS},scale=1080:1920:force_original_aspect_ratio=increase:flags=lanczos,crop=1080:1920`, '-q:v', '2', join(훅방, '%04d.jpg')])
else execFileSync('ffmpeg', ['-loglevel', 'error', '-i', join(여기, '장면그림/훅-찌개.png'), '-vf', 'scale=1080:1920:force_original_aspect_ratio=increase:flags=lanczos,crop=1080:1920', '-q:v', '2', join(훅방, '0001.jpg')])
const 훅수 = readdirSync(훅방).length, 곳 = JSON.parse(readFileSync(join(여기, '화면/누를곳.json'), 'utf8'))
const 말 = (a, b) => `<div class="말"><p>${a}</p><p class="큰">${b}</p></div>`
const 마을 = `<img class="그림" src="${내('../한장공유릴스-2701/장면그림/겨울마을.png')}">`, 흐린방 = `<img class="그림 흐림" src="${내('장면그림/훅-찌개.png')}">`
const 카드 = (c) => `<div class="카 ${c}"><img src="${내('카드/상장.jpg')}"></div>`
const 몸 = {
  훅: `<img class="그림 훅그림" src="file://${훅방}/0001.jpg">${말('올해 제일 맛있었던 한끼', '기억나세요?')}`,
  또: `<img class="그림 또그림" src="${내('장면그림/훅-찌개.png')}">${말('이거!', '이거 또 해줘')}`,
  하: `${흐린방}${말('좋았던 건', '하트 콕콕')}${말('올해의 최애', '여기 다 모였네')}<div class="폰"><div class="화통">${['찾은것', '모자', '하트', '레시피탭', '최애목록'].map((k, i) => `<img class="화" data-k="${i}" src="${내('화면/' + k + '.png')}">`).join('')}<div class="고리"></div><div class="손"></div></div></div>`,
  슝: `${마을}${말('맛있는 건', '나눠야지')}<img class="받1" src="${풀('win_ppyomi_01')}"><img class="받2" src="${풀('win_karong_02')}">${카드('날')}`,
  밥: `<img class="그림 밥그림" src="${내('장면그림/식탁-고침.png')}">`,
  꼬비: `<img class="그림 꼬그림" src="${내('장면그림/꼬비밥산.png')}">${말('저기…', '꼬비 것도…?')}`,
  끝: `${마을}${말('여러분 집', '올해의 한끼는?')}${카드('들')}<img class="다" src="${풀('win_all_01')}"><div class="알약"><img src="${앱아이콘}"><span>${스토어}<br>「한끼 레시피북」 검색</span></div>`,
}
const html = `<!doctype html><html><head><meta charset="utf-8"><style>${글꼴}
html,body{margin:0;width:1080px;height:1920px;overflow:hidden;background:#eef4fa;font-family:'Gowun Batang',serif;color:#2f4238}
section{position:absolute;inset:0;opacity:0;overflow:hidden}.그림{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}.흐림{filter:blur(16px) brightness(1.06) saturate(.8);transform:scale(1.08)}#눈{position:absolute;inset:0;z-index:50;pointer-events:none}
.말{position:absolute;left:0;right:0;top:140px;text-align:center;z-index:20}.말 p{margin:0;font-size:80px;line-height:1.38;white-space:nowrap;text-shadow:0 0 16px #fff,0 0 28px #fff,0 0 40px #fff}.말 .큰{font-weight:700;font-size:124px}
.카{position:absolute;overflow:hidden;border-radius:30px;box-shadow:0 26px 60px rgba(50,70,90,.38);z-index:6}.카 img{width:100%;display:block}.날{width:430px;height:560px;left:325px;top:700px}.들{width:500px;height:600px;left:290px;top:450px}.받1{position:absolute;left:10px;bottom:150px;height:660px;z-index:4}.받2{position:absolute;right:20px;bottom:150px;height:620px;z-index:4}
.폰{position:absolute;left:190px;top:500px;width:700px;height:1400px;border-radius:66px;overflow:hidden;background:#fff;border:14px solid #2f3a33;box-sizing:border-box;box-shadow:0 30px 80px rgba(50,70,90,.35)}.화통{position:absolute;inset:0;transform-origin:0 0}.화{position:absolute;inset:0;width:100%;height:100%;opacity:0}
.고리{position:absolute;border:8px solid #ffd54a;box-sizing:border-box;box-shadow:0 0 0 3000px rgba(20,28,34,.3),0 0 36px 12px rgba(255,213,74,.95);z-index:5;opacity:0;border-radius:999px}.손{position:absolute;width:84px;height:84px;margin:-42px 0 0 -42px;border-radius:50%;background:rgba(255,255,255,.78);border:6px solid #fff;box-shadow:0 6px 18px rgba(0,0,0,.35);z-index:6;opacity:0;box-sizing:border-box}
.다{position:absolute;left:50%;top:900px;width:880px;z-index:7}
.알약{position:absolute;left:50%;top:1640px;transform:translateX(-50%);display:flex;align-items:center;gap:26px;background:#fff;border-radius:999px;padding:24px 52px 24px 24px;box-shadow:0 12px 40px rgba(50,70,90,.24);white-space:nowrap;z-index:8}.알약 img{width:124px;height:124px;border-radius:28px}.알약 span{font-size:44px;font-weight:700;color:#2f4238;line-height:1.35}
#훅 .말{top:270px}
</style></head><body>${장.map((x) => `<section id="${x.k}">${몸[x.k]}</section>`).join('')}<canvas id="눈" width="1080" height="1920"></canvas><script>${이즈JS}
const 장=${JSON.stringify(장)},훅수=${훅수},곳=${JSON.stringify(곳)},집=(k)=>document.getElementById(k),눈칸=['슝','끝'],W=672,H=1372
const 통=(v)=>v<=0?0:v>=1?1:1+2.2*Math.pow(v-1,3)+1.2*Math.pow(v-1,2)
const 글=(m,u,보=1)=>{const p=m.querySelectorAll('p');m.style.opacity=보;p[0].style.opacity=이즈(u/0.15);p[1].style.opacity=이즈((u-0.2)/0.18);p[1].style.transform='scale('+(0.8+0.2*통((u-0.2)/0.33))+')'}
const 폰그=(el,{j,r,z=0,S=2,켬=0,눌=0,손=0})=>{const c=el.querySelector('.화통');c.querySelectorAll('[data-k]').forEach((e)=>{e.style.opacity=+e.dataset.k===j?1:0})
 const s=1+(S-1)*z,tx=Math.min(0,Math.max(W-W*s,W/2-(r[0]+r[2]/2)*W*s)),ty=Math.min(0,Math.max(H-H*s,H*0.42-(r[1]+r[3]/2)*H*s));c.style.transform='translate('+tx+'px,'+ty+'px) scale('+s+')'
 const g=el.querySelector('.고리'),h=el.querySelector('.손');g.style.opacity=켬;g.style.left=(r[0]*W-10)+'px';g.style.top=(r[1]*H-8)+'px';g.style.width=(r[2]*W+20)+'px';g.style.height=(r[3]*H+16)+'px'
 h.style.opacity=손?1:0;h.style.left=((r[0]+r[2]*0.9)*W)+'px';h.style.top=((r[1]+r[3]*1.05)*H)+'px';h.style.transform='scale('+(눌?0.6:1.1)/(1+0.4*z)+')'}
window.render=async(t)=>{const 기다=[];let 눈=0
 장.forEach((x,n)=>{const el=집(x.k),u=t-x.s,보=t>=x.s&&(t<x.e||n===장.length-1);el.style.opacity=보?1:0;if(!보)return;눈=눈칸.includes(x.k)
 const q=(c)=>el.querySelector(c),qa=(c)=>[...el.querySelectorAll(c)]
 if(x.k==='훅'){const g=q('.그림'),src='file://${훅방}/'+String(Math.min(훅수,Math.floor(u*${FPS})+1)).padStart(4,'0')+'.jpg';if(decodeURI(g.src)!==src){g.src=src;기다.push(g.decode().catch(()=>{}))}
  const p=qa('.말 p');p[0].style.opacity=1;p[1].style.opacity=이즈((u-0.25)/0.15);p[1].style.transform='scale('+(0.8+0.2*통((u-0.25)/0.3))+')';return}
 if(x.k==='또'){글(q('.말'),u);const v=이즈(u/0.4);q('.그림').style.transformOrigin='64% 74%';q('.그림').style.transform='scale('+(1+0.32*v+0.03*u)+') translateX('+(u>0.35&&u<0.95?Math.sin(u*42)*6:0)+'px)';return}
 if(x.k==='하'){const m=qa('.말');글(m[0],u,u<2.55?1:0);글(m[1],u-2.55,u>=2.55?1:0);q('.폰').style.transform='translateY('+(1450*(1-통(u/0.32))+(u>4.05?1900*Math.pow(Math.min(1,(u-4.05)/0.35),2):0))+'px)'
  const 핀=곳.꽂이,z=이즈((u-0.4)/0.35)*(1-이즈((u-2.2)/0.3))
  if(u<2.55)폰그(el,{j:u<1.05?0:u<1.5?1:2,r:핀,z,켬:이즈((u-0.55)/0.15)*(1-이즈((u-2.1)/0.15)),손:u>0.6&&u<1.7,눌:(u>0.95&&u<1.12)||(u>1.4&&u<1.57)})
  else 폰그(el,{j:u<3.2?3:4,r:곳.최애칩,켬:u<3.35?이즈((u-2.65)/0.15):0,손:u>2.75&&u<3.45,눌:u>3.12&&u<3.3});return}
 if(x.k==='슝'){글(q('.말'),u);const v=이즈((u-0.15)/1.05);q('.날').style.transform='translate('+(-900*(1-v))+'px,'+(-420*Math.sin(Math.PI*v)-40*v)+'px) rotate('+(-34*(1-v)+Math.sin(u*4)*2)+'deg) scale('+(0.75+0.25*통((u-1.1)/0.3))+')'
  const 점=Math.abs(Math.sin(u*6))*-26*(u>1.2?1:0);q('.받1').style.transform='translate('+(-700*(1-통((u-0.3)/0.4)))+'px,'+점+'px)';q('.받2').style.transform='translate('+(700*(1-통((u-0.45)/0.4)))+'px,'+점*0.7+'px)';return}
 if(x.k==='밥'){const v=이즈((u-1.35)/0.7);q('.그림').style.transformOrigin=(20+44*v)+'% '+(74+2*v)+'%';q('.그림').style.transform='scale('+(1.5-0.22*v+0.02*u)+')';return}
 if(x.k==='꼬비'){글(q('.말'),u-0.35);q('.그림').style.transformOrigin='62% 66%';q('.그림').style.transform='scale('+(1+0.16*이즈((u-0.15)/0.6)+0.015*u)+')';return}
 if(x.k==='끝'){글(q('.말'),u);const v=통((u-0.1)/0.45);q('.들').style.transform='translateY('+(900*(1-통((u-0.3)/0.45)))+'px) rotate('+(Math.sin(u*3)*1.4)+'deg)';q('.들').style.opacity=이즈((u-0.3)/0.1);q('.다').style.transform='translateX(-50%) translateY('+(600*(1-v)-Math.abs(Math.sin(u*4))*8)+'px)';q('.다').style.opacity=이즈((u-0.1)/0.15);q('.알약').style.opacity=이즈((u-0.6)/0.3)}})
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
const 틀방 = join(작업, 'frames'); rmSync(틀방, { recursive: true, force: true }); mkdirSync(틀방)
const 수 = Math.round(총 * FPS), 손 = 4
await Promise.all([...Array(손)].map(async (_, k) => { const pg = await 열기(); for (let i = k; i < 수; i += 손) { await pg.evaluate((t) => window.render(t), i / FPS); await pg.screenshot({ path: join(틀방, String(i).padStart(4, '0') + '.jpg'), type: 'jpeg', quality: 92 }) } }))
await b.close(); const 파일 = join(여기, '올해의한끼릴스-기억나세요.mp4')
execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', String(FPS), '-i', join(틀방, '%04d.jpg'), '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '19', '-movflags', '+faststart', 파일])
rmSync(틀방, { recursive: true, force: true }); console.log('✅', 파일, 총 + '초')
