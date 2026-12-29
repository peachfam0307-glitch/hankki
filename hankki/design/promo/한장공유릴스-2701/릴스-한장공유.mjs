// 📜 「레시피 물어봤더니 캡처가 9장 왔어요」 — 공유하면 카드+레시피가 그림 한 장 (창업자 2026-12-28 「캡처 9장 훅으로 이대로 만들어줘 계절옷입혀서(겨울) 배경도 겨울느낌으로」)
//   카드 = 앱이 진짜로 내보낸 파일(배포 저장소 scripts/_shot-한장공유-1228.mjs → 카드/) · 화면 = _shot-카드보내기길-1228.mjs → 화면/
//   카드 맨 아래 알약(Google Play 만 적힘)은 잘라 낸다 — 홍보물엔 두 스토어를 끝 장에 같이 적는다
// 실행: node design/promo/한장공유릴스-2701/릴스-한장공유.mjs   (PREVIEW=1,5 면 그 초만 png)
import { readFileSync, writeFileSync, mkdirSync, readdirSync, rmSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import { join } from 'node:path'
import { chromium } from 'playwright'
import { 앱아이콘, 그림파일, 스토어, 이즈JS } from '../이번주한끼/12월/공통.mjs'
const 여기 = decodeURIComponent(new URL('.', import.meta.url).pathname), 앱 = process.env.DATA || '/home/user/dep/hankki', FPS = 24
const 작업 = '/tmp/claude-0/한장공유-작업'; mkdirSync(작업, { recursive: true })
const 풀 = (k) => 그림파일(join(앱, `src/assets/sharepool/${k}.png`)), 내 = (k) => 그림파일(join(여기, k)), 글꼴 = readFileSync(join(여기, '../이번주한끼/1월/fonts-gowunbatang.css'), 'utf8')
const 장 = []; let 총 = 0; const 넣 = (길, k) => { 장.push({ s: 총, e: +(총 + 길).toFixed(2), k }); 총 = +(총 + 길).toFixed(2) }
넣(3, '훅'); 넣(2.3, '합'); 넣(4.6, '펼'); 넣(5, '앱'); 넣(3.2, '네'); 넣(2.2, '말'); 넣(2.6, '끝')
const 훅방 = join(작업, '훅'); rmSync(훅방, { recursive: true, force: true }); mkdirSync(훅방)
execFileSync('ffmpeg', ['-loglevel', 'error', '-i', join(여기, '장면영상/훅.mp4'), '-vf', `fps=${FPS},scale=1080:1920:force_original_aspect_ratio=increase:flags=lanczos,crop=1080:1920`, '-q:v', '2', join(훅방, '%04d.jpg')])
const 훅수 = readdirSync(훅방).length, 곳 = JSON.parse(readFileSync(join(여기, '화면/누를곳.json'), 'utf8')), 곳셋 = ['1', '2', '3'].map((k) => 곳[k])
const 네 = ['news-10분 쌀수제비', 'comic-굴 매생이 떡국', 'award-돼지고기 김치찌개', 'game-떡국']
// 캡처 아홉 장 = 흔히 받는 «쪼개진 레시피 캡처» 흉내(글자는 줄로만)
const 캡 = (i, c = '') => `<div class="캡 ${c}"><b>${i + 1}</b>${i % 3 === 0 ? '<i class="사"></i>' : ''}${'<i></i>'.repeat(i % 3 === 0 ? 3 : 6)}</div>`
const 말 = (a, b) => `<div class="말"><p>${a}</p><p class="큰">${b}</p></div>`
const 마을 = `<img class="그림" src="${내('장면그림/겨울마을.png')}">`
const 몸 = {
  훅: `<img class="그림 훅그림" src="file://${훅방}/0001.jpg">${말('레시피 물어봤더니', '캡처가 9장 왔어요')}<div class="물">그거 어떻게 만들어?</div>${[...Array(9)].map((_, i) => 캡(i, '떨')).join('')}<div class="수"><span>사진</span> <b>1</b><span>장</span></div>`,
  합: `${마을}${말('이제', '한 장이면 돼요')}${[...Array(9)].map((_, i) => 캡(i, '모')).join('')}<div class="한"><img src="${내('카드/panel-어묵탕.jpg')}"></div><img class="뾰" src="${풀('win_ppyomi_01')}">`,
  펼: `${마을}<div class="두루"><img src="${내('카드/panel-어묵탕.jpg')}"></div><div class="말이"></div><img class="꼬" src="${풀('win_kkobi_01')}">${말('카드 아래에', '레시피가 촤르륵')}<div class="띠">재료랑 만드는 법까지 전부</div>`,
  앱: `${마을}${말('레시피 화면에서', '카드 보내기 누르고')}${말('랜덤 카드', '하나 뽑아서')}${말('공유하기', '누르면 끝')}<div class="폰"><div class="화통">${[1, 2, 3].map((n) => `<img class="화" src="${내(`화면/${n}.png`)}">`).join('')}<div class="고리"></div><div class="손"></div></div></div>`,
  네: `${마을}${말('카드는', '매번 다르게')}${네.map((n) => `<div class="장"><img src="${내(`카드/${n}.jpg`)}"></div>`).join('')}`,
  말: `<img class="그림 말그림" src="${내('장면그림/꼬비말이.png')}">${말('근데 꼬비야', '너무 길었나…?')}`,
  끝: `${마을}<img class="다" src="${풀('win_all_02')}"><div class="말"><p>레시피 보낼 땐</p><p class="큰">한 장으로 톡</p></div><div class="알약"><img src="${앱아이콘}"><span>${스토어}<br>「한끼 레시피북」 검색</span></div>`,
}
const html = `<!doctype html><html><head><meta charset="utf-8"><style>${글꼴}
html,body{margin:0;width:1080px;height:1920px;overflow:hidden;background:#eef4fa;font-family:'Gowun Batang',serif;color:#2f4238}
section{position:absolute;inset:0;opacity:0;overflow:hidden}.그림{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}#눈{position:absolute;inset:0;z-index:50;pointer-events:none}
.말{position:absolute;left:0;right:0;top:140px;text-align:center;z-index:20}.말 p{margin:0;font-size:80px;line-height:1.38;white-space:nowrap;text-shadow:0 0 16px #fff,0 0 28px #fff,0 0 40px #fff}.말 .큰{font-weight:700;font-size:124px}
.물{position:absolute;right:70px;top:500px;background:#ffe36e;border-radius:44px 44px 10px 44px;padding:20px 40px;font-size:50px;font-weight:700;box-shadow:0 14px 34px rgba(60,80,100,.2);transform-origin:100% 100%;z-index:6}
.캡{position:absolute;box-sizing:border-box;width:190px;height:270px;background:#fff;border:3px solid #cfdbe4;border-radius:22px;padding:22px 20px;box-shadow:0 12px 26px rgba(60,80,100,.24)}.캡 b{position:absolute;right:-16px;top:-18px;width:56px;height:56px;line-height:56px;text-align:center;border-radius:50%;background:#f0644e;color:#fff;font-size:34px}.캡 i{display:block;height:13px;border-radius:7px;background:#d9e3ea;margin:0 0 17px}.캡 i:nth-child(odd){width:72%}.캡 .사{height:104px;width:100%!important;border-radius:14px;background:linear-gradient(160deg,#ffd9b0,#f6b78d)}
.떨{z-index:5}.수{position:absolute;right:70px;top:630px;z-index:7;background:#fff;border-radius:44px 10px 44px 44px;padding:14px 40px;font-size:54px;font-weight:700;box-shadow:0 14px 34px rgba(60,80,100,.2);transform-origin:100% 0}.수 b{color:#f0644e;font-size:96px;line-height:1.1}
.한{position:absolute;left:290px;top:540px;width:500px;height:1017px;border-radius:30px;overflow:hidden;box-shadow:0 30px 70px rgba(50,70,90,.34);z-index:8}.한 img{width:100%;display:block}.뾰{position:absolute;right:20px;bottom:90px;height:560px;z-index:9}
.두루{position:absolute;left:190px;top:420px;width:700px;overflow:hidden;border-radius:28px 28px 0 0;box-shadow:0 26px 60px rgba(50,70,90,.3);transform-origin:50% 0;z-index:3}.두루 img{width:100%;display:block}
.말이{position:absolute;left:176px;width:728px;height:52px;border-radius:26px;z-index:4;background:linear-gradient(#fffdf6,#f3ead6 45%,#d9caa9);box-shadow:0 12px 22px rgba(50,70,90,.32)}.꼬{position:absolute;right:120px;height:270px;z-index:5}
.띠{position:absolute;left:50%;bottom:110px;z-index:21;background:#f0644e;color:#fff;font-size:62px;font-weight:700;border-radius:999px;padding:20px 54px;white-space:nowrap;box-shadow:0 14px 34px rgba(60,40,40,.28)}
.폰{position:absolute;left:190px;top:500px;width:700px;height:1400px;border-radius:66px;overflow:hidden;background:#fff;border:14px solid #2f3a33;box-sizing:border-box;box-shadow:0 30px 80px rgba(50,70,90,.35)}.화통{position:absolute;inset:0;transform-origin:68% 78%}.화통 img{position:absolute;inset:0;width:100%;height:100%}.고리{position:absolute;border-radius:999px;border:8px solid #ffd54a;box-sizing:border-box;box-shadow:0 0 0 3000px rgba(20,28,34,.42),0 0 36px 12px rgba(255,213,74,.95)}.손{position:absolute;width:80px;height:80px;margin:-40px 0 0 -40px;border-radius:50%;background:rgba(255,255,255,.75);border:6px solid #fff;box-shadow:0 6px 18px rgba(0,0,0,.35)}
.장{position:absolute;left:150px;top:470px;width:780px;height:1290px;overflow:hidden;border-radius:36px;box-shadow:0 30px 70px rgba(50,70,90,.36)}.장 img{width:100%;display:block}
.다{position:absolute;left:50%;top:560px;width:900px}
.알약{position:absolute;left:50%;top:1540px;transform:translateX(-50%);display:flex;align-items:center;gap:26px;background:#fff;border-radius:999px;padding:24px 52px 24px 24px;box-shadow:0 12px 40px rgba(50,70,90,.24);white-space:nowrap}.알약 img{width:124px;height:124px;border-radius:28px}.알약 span{font-size:44px;font-weight:700;color:#2f4238;line-height:1.35}
#훅 .말{top:270px}#훅 .물{top:600px}#훅 .수{top:730px}
</style></head><body>${장.map((x) => `<section id="${x.k}">${몸[x.k]}</section>`).join('')}<canvas id="눈" width="1080" height="1920"></canvas><script>${이즈JS}
const 장=${JSON.stringify(장)},훅수=${훅수},곳셋=${JSON.stringify(곳셋)},집=(k)=>document.getElementById(k)
const 통=(v)=>v<=0?0:v>=1?1:1+2.2*Math.pow(v-1,3)+1.2*Math.pow(v-1,2)
const 제목=(el,u)=>{const p=el.querySelectorAll('.말 p');p[0].style.opacity=이즈(u/0.15);p[1].style.opacity=이즈((u-0.2)/0.2);p[1].style.transform='scale('+(0.8+0.2*통((u-0.2)/0.35))+')'}
const 떨=[0.45,0.85,1.15,1.38,1.56,1.7,1.82,1.92,2.0],떨x=[620,120,430,760,250,560,60,700,380],떨y=[1300,1330,1400,1330,1450,1290,1420,1450,1330]
const 자x=(i)=>95+(i%3)*350,자y=(i)=>470+Math.floor(i/3)*430
window.render=async(t)=>{const 기다=[]
 장.forEach((x,n)=>{const el=집(x.k),u=t-x.s,보=t>=x.s&&(t<x.e||n===장.length-1);el.style.opacity=보?1:0;if(!보)return
 const q=(c)=>el.querySelector(c),qa=(c)=>[...el.querySelectorAll(c)]
 if(x.k!=='훅')제목(el,u)
 if(x.k==='훅'){const g=q('.그림'),src='file://${훅방}/'+String(Math.min(훅수,Math.floor(u*${FPS})+1)).padStart(4,'0')+'.jpg';if(decodeURI(g.src)!==src){g.src=src;기다.push(g.decode().catch(()=>{}))}
  const p=qa('.말 p');p[0].style.opacity=1;p[1].style.opacity=이즈((u-0.3)/0.15);p[1].style.transform='scale('+(0.8+0.2*통((u-0.3)/0.3))+')'
  q('.물').style.transform='scale('+통((u-0.02)/0.25)+')';let c=0;qa('.캡').forEach((e,i)=>{const v=(u-떨[i])/0.34;if(v>0.35)c=i+1;e.style.opacity=v<0?0:1;const y=v<1?-320+(떨y[i]+320)*v*v:떨y[i]-Math.abs(Math.sin((v-1)*4))*36*Math.max(0,1.6-v);e.style.left=떨x[i]+'px';e.style.top=y+'px';e.style.transform='rotate('+((i%2?1:-1)*(9+i*2)+(1-Math.min(1,v))*40)+'deg)'})
  const s=q('.수');s.style.opacity=c?1:0;q('.수 b').textContent=Math.max(1,c);const 막=c?떨[c-1]+0.12:0;s.style.transform='scale('+(1+0.05*c/3+0.22*Math.max(0,1-(u-막)/0.12))+') rotate('+(c>=9?Math.sin(u*60)*1.5:0)+'deg)';return}
 if(x.k==='합'){const m=이즈((u-0.55)/0.42);qa('.캡').forEach((e,i)=>{const 흔=Math.sin(u*18+i)*4*(1-m);e.style.left=(자x(i)+(445-자x(i))*m)+'px';e.style.top=(자y(i)+(900-자y(i))*m)+'px';e.style.transform='rotate('+((i%2?1:-1)*7*(1-m)+흔+360*m*(i%2?1:-1)*0.5)+'deg) scale('+(1.35-0.5*m)+')';e.style.opacity=u>0.98?0:이즈((u-i*0.02)/0.1)})
  const v=통((u-0.95)/0.4),k=q('.한');k.style.opacity=u>0.95?1:0;k.style.transform='scale('+(0.3+0.7*v)+') rotate('+(-3+Math.sin(u*3))+'deg)';q('.뾰').style.transform='translateX('+(700*(1-통((u-1.05)/0.4)))+'px) rotate('+Math.sin(u*6)*1.5+'deg)';return}
 if(x.k==='펼'){const 머=734,전=1424,o=이즈((u-0.75)/1.05),h=머+(전-머)*o+(u<0.75?Math.sin(u*22)*5:0),z=이즈((u-2.35)/0.45),팬=이즈((u-2.9)/1.4),d=q('.두루'),S=1+0.44*z
  d.style.height=h+'px';d.style.transform='translateY('+(700*(1-통(u/0.35))-z*(780+140*팬))+'px) scale('+S+')';const b=q('.말이');b.style.top=(420+h-22)+'px';b.style.opacity=(u>0.3?1:0)*(1-이즈((u-2.3)/0.15));const c=q('.꼬');c.style.top=(420+h-40+(o>=1?Math.abs(Math.sin(u*7))*-20:0))+'px';c.style.top=Math.min(parseFloat(c.style.top),1625)+'px';c.style.opacity=(u>0.35?1:0)*(1-이즈((u-2.3)/0.15));c.style.transform='rotate('+Math.sin(u*(o<1?26:7))*(o<1?7:3)+'deg)'
  q('.말').style.opacity=1-이즈((u-2.3)/0.2);const w=q('.띠'),y=통((u-2.6)/0.35);w.style.opacity=u>2.6?1:0;w.style.transform='translateX(-50%) scale('+(0.6+0.4*y)+')';return}
 if(x.k==='앱'){const 탭=[1.6,2.85,4.25],시=[0,1.75,3.0],j=u<시[1]?0:u<시[2]?1:2,w=u-시[j],r=곳셋[j],z=이즈((w-(j?0.15:0.55))/0.35),눌=u>=탭[j],c=q('.화통'),cx=r[0]+r[2]/2,cy=r[1]+r[3]/2,S=1+[0.62,0.12,0.5][j]*z,W=672,H=1372
  // 📱 레시피 공유 → 랜덤 카드 뽑기 → 공유하기 (창업자 15:56 「레시피화면에서 레시피공유버튼까지 넣어줘」) — 누를 단추를 키우되 폰 밖으로 안 나가게
  c.style.transformOrigin='0 0';const tx=Math.min(0,Math.max(W-W*S,W/2-cx*W*S)),ty=Math.min(0,Math.max(H-H*S,H*0.55-cy*H*S));c.style.transform='translate('+tx+'px,'+ty+'px) scale('+S+')'
  q('.폰').style.transform='translateY('+(1300*(1-통(u/0.35))-(u>4.55?1900*Math.pow(Math.min(1,(u-4.55)/0.42),2):0))+'px)'
  qa('.화').forEach((e,i)=>{e.style.opacity=i===j?1:0});qa('.말').forEach((e,i)=>{e.style.opacity=i===j&&u<4.55?1:0;const p=e.querySelectorAll('p');p[0].style.opacity=1;p[1].style.opacity=이즈(((i===j?w:0)-0.05)/0.15);p[1].style.transform='scale('+(0.8+0.2*통((i===j?w:0)/0.3))+')'})
  const g=q('.고리');g.style.left=(r[0]*100-1.5)+'%';g.style.top=(r[1]*100-0.6)+'%';g.style.width=(r[2]*100+3)+'%';g.style.height=(r[3]*100+1.2)+'%';g.style.borderRadius=j===1?'56px':'999px';g.style.opacity=이즈((w-(j?0.3:0.7))/0.2)*(눌?1:0.7+0.3*Math.sin(u*16))
  const h=q('.손');h.style.left=(r[0]+r[2]*(j===1?0.93:0.98))*100+'%';h.style.top=(r[1]+r[3]*1.1)*100+'%';h.style.opacity=u>탭[j]-0.5?1:0;h.style.transform='scale('+(눌?0.6:1.2-0.2*이즈((u-탭[j]+0.5)/0.3))+')';return}
 if(x.k==='네'){qa('.장').forEach((e,i)=>{const w=u-i*0.78,v=통(w/0.3);e.style.opacity=w>0?1:0;e.style.transform='translate('+((i%2?1:-1)*1100*(1-v))+'px,0) rotate('+((i%2?1:-1)*(14*(1-v)+2.5))+'deg)'});return}
 if(x.k==='말'){q('.그림').style.transform='scale('+(1.02+0.05*u)+')';q('.그림').style.transformOrigin='42% 76%';return}
 if(x.k==='끝'){const v=통((u-0.1)/0.45);q('.다').style.transform='translateX(-50%) translateY('+(500*(1-v)-Math.abs(Math.sin(u*4))*10)+'px)';q('.다').style.opacity=이즈((u-0.1)/0.15);q('.알약').style.opacity=이즈((u-0.45)/0.3)}})
 const c=집('눈').getContext('2d');c.clearRect(0,0,1080,1920);if(t<3)return Promise.all(기다);c.fillStyle='#fff';c.shadowColor='rgba(110,140,170,.5)';c.shadowBlur=5
 for(let i=0;i<30;i++){const a=(i*137.5)%1080,v=70+(i*53)%110,y=((i*211)%2000+t*v)%2000-40;c.globalAlpha=0.55+0.4*((i*7)%5)/5;c.beginPath();c.arc(a+Math.sin(t*0.9+i)*26,y,3+(i*13)%6,0,7);c.fill()}
 await Promise.all(기다)}
</script></body></html>`
const 판 = join(작업, '판.html'); writeFileSync(판, html)
const b = await chromium.launch()
const 열기 = async () => { const pg = await b.newPage({ viewport: { width: 1080, height: 1920 } }); pg.on('pageerror', (e) => { console.error('⛔', e.message); process.exitCode = 1 }); await pg.goto('file://' + 판, { waitUntil: 'load' }); await pg.evaluate(() => document.fonts.ready)
  await pg.evaluate(() => { for (const p of document.querySelectorAll('.말 p')) { p.style.display = 'inline-block'; let s = parseFloat(getComputedStyle(p).fontSize); while (p.offsetWidth > 980 && s > 60) { s -= 2; p.style.fontSize = s + 'px' } p.style.display = '' } }); return pg }
if (process.env.PREVIEW) { const pg = await 열기(); let n = 0; for (const f of readdirSync(작업)) if (f.startsWith('미리')) rmSync(join(작업, f))
  for (const 초 of process.env.PREVIEW.split(',').map(Number)) { await pg.evaluate((t) => window.render(t), 초); await pg.screenshot({ path: join(작업, `미리-${String(n++).padStart(2, '0')}.png`) }) }
  await b.close(); console.log('미리보기 →', 작업, 총 + '초'); process.exit() }
const 방 = join(작업, 'frames'); rmSync(방, { recursive: true, force: true }); mkdirSync(방)
const 수 = Math.round(총 * FPS), 손 = 4
await Promise.all([...Array(손)].map(async (_, k) => { const pg = await 열기(); for (let i = k; i < 수; i += 손) { await pg.evaluate((t) => window.render(t), i / FPS); await pg.screenshot({ path: join(방, String(i).padStart(4, '0') + '.jpg'), type: 'jpeg', quality: 92 }) } }))
await b.close(); const 파일 = join(여기, '한장공유릴스-캡처9장.mp4')
execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', String(FPS), '-i', join(방, '%04d.jpg'), '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '19', '-movflags', '+faststart', 파일])
rmSync(방, { recursive: true, force: true }); console.log('✅', 파일, 총 + '초')
