// 🧧 「올해가 가기 전에」 — 12/31 감사·새해 인사 (창업자 2026-12-28 16:02 「한끼를 사랑해주셔서 감사하다는 영상하나 하자 새해복 많으시라는 영상」 · 16:03 「이대로 만들어」)
//   바탕 = 바탕움직임.py 가 그림 그대로 움직인 낱장(/tmp/claude-0/감사-작업/바탕) → 이 파일이 글씨·눈·불꽃을 얹는다
// 실행: python3 바탕움직임.py && node 릴스-감사인사.mjs   (PREVIEW=1,5 면 그 초만)
import { readFileSync, writeFileSync, mkdirSync, rmSync, readdirSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import { join } from 'node:path'
import { chromium } from 'playwright'
import { 앱아이콘, 그림파일, 스토어, 이즈JS } from '../이번주한끼/12월/공통.mjs'
const 여기 = decodeURIComponent(new URL('.', import.meta.url).pathname), 앱 = process.env.DATA || '/home/user/dep/hankki', FPS = 24, 총 = 18.6
const 작업 = '/tmp/claude-0/감사-작업', 바탕 = join(작업, '바탕'), 글꼴 = readFileSync(join(여기, '../이번주한끼/1월/fonts-gowunbatang.css'), 'utf8')
const 컷 = (k) => 그림파일(join(앱, `src/assets/stickers/photo/${k}.png`))
const 말 = (id, a, b) => `<div class="말" id="${id}"><p>${a}</p><p class="큰">${b}</p></div>`
const 한마디 = [['nyb_peng_bok', '바쁜 날에도'], ['nyb_ppyomi', '귀찮은 날에도'], ['nyb_karong', '한 끼 챙기느라']]
const html = `<!doctype html><html><head><meta charset="utf-8"><style>${글꼴}
html,body{margin:0;width:1080px;height:1920px;overflow:hidden;background:#13264f;font-family:'Gowun Batang',serif}
#바{position:absolute;inset:0;width:1080px;height:1920px}#눈{position:absolute;inset:0;z-index:15}
.말{position:absolute;left:0;right:0;top:280px;text-align:center;z-index:20;color:#fffaf0;opacity:0}.말 p{margin:0;font-size:82px;line-height:1.4;white-space:nowrap;text-shadow:0 4px 18px rgba(8,18,46,.75)}.말 .큰{font-size:120px;font-weight:700;color:#ffe9b0}
#그늘{position:absolute;left:0;right:0;top:0;height:900px;background:linear-gradient(rgba(14,30,74,.92) 45%,rgba(14,30,74,0));opacity:0;z-index:16}#한{position:absolute;inset:0;opacity:0;z-index:10}#한 .흐{position:absolute;left:-410px;top:-60px;width:1900px;filter:blur(7px) brightness(.74)}
.명{position:absolute;inset:0;opacity:0}.명 img{position:absolute;left:50%;top:880px;height:660px;filter:drop-shadow(0 18px 26px rgba(6,14,40,.5))}.풍{position:absolute;left:50%;top:560px;background:#fffdf6;color:#33406a;border-radius:70px;padding:34px 74px;font-size:96px;font-weight:700;white-space:nowrap;box-shadow:0 16px 40px rgba(6,14,40,.4)}
.셋 img{top:1080px;height:400px}
.알약{position:absolute;left:50%;top:640px;transform:translateX(-50%);display:flex;align-items:center;gap:26px;background:#fffdf6;border-radius:999px;padding:22px 50px 22px 22px;box-shadow:0 14px 40px rgba(6,14,40,.45);white-space:nowrap;z-index:22;opacity:0}.알약 img{width:116px;height:116px;border-radius:26px}.알약 span{font-size:42px;font-weight:700;color:#33406a;line-height:1.35}
</style></head><body><img id="바"><div id="한"><img class="흐" src="${그림파일(join(여기, '장면그림/인사-빈자리.png'))}">
${한마디.map(([k, t]) => `<div class="명"><div class="풍">${t}</div><img src="${컷(k)}"></div>`).join('')}
<div class="명 셋">${한마디.map(([k], i) => `<img src="${컷(k)}" style="left:${[205, 520, 835][i]}px">`).join('')}</div></div>
${말('ㄱ', '올해가 가기 전에', '꼭 할 말이 있어요')}${말('ㄴ', '올 한 해', '정말 애쓰셨어요')}<div id="그늘"></div>${말('ㄷ', '그 옆에 한끼를', '두셔서 고마워요')}${말('ㄹ', '새해 복', '많이 받으세요')}${말('ㅁ', '카롱아…', '일어나')}${말('ㅂ', '고마운 마음으로', '내년에도 한끼해요')}
<div class="알약"><img src="${앱아이콘}"><span>${스토어}<br>「한끼 레시피북」 검색</span></div><canvas id="눈" width="1080" height="1920"></canvas><script>${이즈JS}
const G=(k)=>document.getElementById(k),통=(v)=>v<=0?0:v>=1?1:1+2.2*Math.pow(v-1,3)+1.2*Math.pow(v-1,2)
const 글=[['ㄱ',0,3,1],['ㄴ',5.55,7.0],['ㄷ',7.0,9.6],['ㄹ',9.6,13],['ㅁ',13,15.5],['ㅂ',15.5,18.7]]
window.render=async(t)=>{const 기다=[];글.forEach(([k,a,b,첫])=>{const e=G(k),u=t-a,보=t>=a&&t<b;e.style.opacity=보?1:0;if(!보)return;const p=e.querySelectorAll('p');p[0].style.opacity=첫?1:이즈(u/0.18);const w=u-(첫?0.45:0.2);p[1].style.opacity=이즈(w/0.18);p[1].style.transform='scale('+(0.82+0.18*통(w/0.35))+')'})
 const 중=t>=3&&t<7.0;G('한').style.opacity=중?1:0;if(중)document.querySelectorAll('.명').forEach((e,i)=>{const a=3+i*0.85,u=t-a,보=u>=0&&(i===3||u<0.85);e.style.opacity=보?1:0;if(!보)return;const v=통(u/0.28)
  if(i<3){e.querySelector('.풍').style.transform='translateX(-50%) scale('+(0.5+0.5*v)+')';e.querySelector('img').style.transform='translateX(-50%) translateY('+(500*(1-v)-Math.abs(Math.sin(u*6))*14)+'px)'}
  else e.querySelectorAll('img').forEach((m,j)=>{const w=통((u-j*0.06)/0.3);m.style.transform='translateX(-50%) translateY('+(500*(1-w)-Math.abs(Math.sin(u*5+j))*14)+'px)'})})
 if(!중){const g=G('바'),s='file://${바탕}/'+String(Math.min(${Math.round(총 * FPS) - 1},Math.round(t*${FPS}))).padStart(4,'0')+'.jpg';if(decodeURI(g.src)!==s){g.src=s;기다.push(g.decode())}}
 G('그늘').style.opacity=t>=7&&t<9.6?1:0
 document.querySelector('.알약').style.opacity=이즈((t-16.1)/0.3)
 const c=G('눈').getContext('2d');c.clearRect(0,0,1080,1920);c.fillStyle='#fff'
 for(let i=0;i<44;i++){const x=(i*137.5)%1080,v=80+(i*53)%120,y=((i*211)%2000+t*v)%2000-40;c.globalAlpha=0.45+0.4*((i*7)%5)/5;c.beginPath();c.arc(x+Math.sin(t*0.9+i)*26,y,2.5+(i*13)%5,0,7);c.fill()}
 const 불=(cx,cy,t0,색,R)=>{const u=t-t0;if(u<0||u>1.5)return;if(u<0.3){c.globalAlpha=.9;c.fillStyle=색;c.beginPath();c.arc(cx,cy+260*(1-u/0.3),6,0,7);c.fill();return}const r=1-Math.pow(1-(u-0.3)/1.2,3);for(let i=0;i<26;i++)for(const k of [1,.62]){const a=i/26*6.283+(k<1?.12:0);c.globalAlpha=Math.max(0,1-(u-0.3)/1.2);c.fillStyle=k<1?'#fff6d8':색;c.beginPath();c.arc(cx+Math.cos(a)*R*r*k,cy+Math.sin(a)*R*r*k+60*r*r,7*(1-r*.55),0,7);c.fill()}}
 불(190,170,15.6,'#ffd76a',150);불(890,150,16.05,'#ff9fb0',170);불(150,520,16.7,'#a9e3c8',130);불(930,560,17.0,'#ffd76a',140);불(540,120,17.3,'#ffb58a',150)
 if(t>=7.9&&t<9.6)for(let i=0;i<7;i++){const u=t-7.9-i*0.13;if(u<0)continue;const x=250+i*98+Math.sin(u*3+i)*18,y=1010-u*190-(i%3)*50,s=(20+(i%3)*8)*통(u/0.25);c.globalAlpha=Math.max(0,1-u/1.6);c.fillStyle='#ff8b94';c.beginPath();c.moveTo(x,y+s);c.bezierCurveTo(x-s*1.7,y-s*.2,x-s*.8,y-s*1.4,x,y-s*.5);c.bezierCurveTo(x+s*.8,y-s*1.4,x+s*1.7,y-s*.2,x,y+s);c.fill()}
 await Promise.all(기다)}
</script></body></html>`
const 판 = join(작업, '판.html'); writeFileSync(판, html); const b = await chromium.launch()
const 열기 = async () => { const pg = await b.newPage({ viewport: { width: 1080, height: 1920 } }); pg.on('pageerror', (e) => { console.error('⛔', e.message); process.exitCode = 1 }); await pg.goto('file://' + 판, { waitUntil: 'load' }); await pg.evaluate(() => document.fonts.ready); return pg }
if (process.env.PREVIEW) { const pg = await 열기(); let n = 0; for (const f of readdirSync(작업)) if (f.startsWith('미리')) rmSync(join(작업, f))
  for (const 초 of process.env.PREVIEW.split(',').map(Number)) { await pg.evaluate((t) => window.render(t), 초); await pg.screenshot({ path: join(작업, `미리-${String(n++).padStart(2, '0')}.png`) }) } await b.close(); process.exit() }
const 방 = join(작업, 'frames'); rmSync(방, { recursive: true, force: true }); mkdirSync(방); const 수 = Math.round(총 * FPS), 손 = 4
await Promise.all([...Array(손)].map(async (_, k) => { const pg = await 열기(); for (let i = k; i < 수; i += 손) { await pg.evaluate((t) => window.render(t), i / FPS); await pg.screenshot({ path: join(방, String(i).padStart(4, '0') + '.jpg'), type: 'jpeg', quality: 93 }) } }))
await b.close(); const 파일 = join(여기, '감사인사릴스-올해가가기전에.mp4')
execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', String(FPS), '-i', join(방, '%04d.jpg'), '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '19', '-movflags', '+faststart', 파일]); rmSync(방, { recursive: true, force: true }); console.log('✅', 파일)
