// 💌 월요일 「말 대신 카드」 샘플 (창업자 2026-12-28 07:18 「일단 3초 훅으로 쓴다고 생각하고 샘플하나 뽑아보자」)
//   훅 3초만 힉스(그림 1＋영상 4.5) · 나머지 = 앱 카드 실제 캡처(scripts/_shot-말대신카드-1228.mjs · 배포 저장소) ＋ 있는 컷 ＋ 코드 움직임
//   카드 = 새해 카드는 맨 앞 하나만 · 검색 알약 뺌(창업자 07:22·07:23)
//   SNS 편(1·2)은 카드와 원작자 이름만 · 레시피 장은 창업자가 만든 편(3·4)만
// 실행: node design/promo/말대신카드-2702/릴스-말대신카드.mjs   (PREVIEW=2,5 면 그 초만 png)
import { readFileSync, writeFileSync, mkdirSync, readdirSync, rmSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import { join } from 'node:path'
import { chromium } from 'playwright'
import { 앱아이콘, 그림파일, 스토어, 이즈JS } from '../이번주한끼/12월/공통.mjs'
const 여기 = decodeURIComponent(new URL('.', import.meta.url).pathname)
const 앱 = process.env.DATA || '/home/user/dep/hankki'
const 작업 = '/tmp/claude-0/말대신카드-작업'; mkdirSync(작업, { recursive: true })
const 글꼴 = readFileSync(join(여기, '../이번주한끼/1월/fonts-gowunbatang.css'), 'utf8')
const FPS = 24
const 판셋 = process.env.VER === '3'   // ⭐ 3판 = 새해 카드 1장 + 기본 카드 3장에 카롱·뾰미·꼬비(창업자 07:28 「기본카드에 캐릭터가 애들도 골고루」)
const 판둘 = process.env.VER === '2'   // 2판 = 카드마다 다른 친구(새해 카드 4장 · 창업자 07:25)
const 컷 = (k) => 그림파일(join(앱, `src/assets/stickers/photo/${k}.png`)), 새해 = (id) => 그림파일(join(앱, `public/ev/newyear/${id}.webp`)), 카 = (n) => 그림파일(join(여기, `${판셋 ? "카드3" : 판둘 ? "카드2" : "카드"}/${n}.jpg`))
const 장 = [
  { s: 0, e: 3, 훅: 1, 말: ['“오늘 뭐 먹어?”', '말 대신 카드 보냈어요'] },
  { s: 3, e: 5.9, 카드: '1-1', 누구: '엄마에게', 말풍선: '엄마, 나 이거 먹고 싶어', 음식: 새해('basic-maesaengi-gulguk-kds'), 친구: 'nyb_ppyomi', 바탕: '#e7eedf', 원본: '레시피 · 김대석 셰프TV' },
  { s: 5.9, e: 8.8, 카드: '2-1', 누구: '친구에게', 말풍선: '주말에 우리 집에서 부쳐 먹자', 음식: 새해('basic-maesaengi-jeon-0cal'), 친구: 'nyb_karong', 바탕: '#f6e6ea', 원본: '레시피 · 영칼로리' },
  { s: 8.8, e: 13.8, 카드: '3-1', 뒷장: '3-2', 누구: '남편에게', 말풍선: '속 풀리게 이거 어때?', 음식: 컷('fb_b02'), 친구: 'nyb_gom_tteok', 바탕: '#fbe6d8' },
  { s: 13.8, e: 18.8, 카드: '4-1', 뒷장: '4-2', 누구: '퇴근한 나에게', 말풍선: '오늘은 이거면 돼', 음식: 컷('n3044'), 친구: 'nyb_peng_bok', 바탕: '#dcefe5' },
  { s: 18.8, e: 21.8, 물음: 1 },
  { s: 21.8, e: 24.6, 끝: 1 },
]
let 총 = 24.6
// 💌 훅 뒤 2.5초 = 어디를 누르나 (창업자 07:32·07:33 「짧게 2-3초 · 바로 보이도록 강조해서(버튼)」·「훅 뒤에 나오면 좋겠어」) · 자리는 누를곳.json(잰 값)
if (판셋) { const 더 = 4;   // 창업자 07:36 「전체 레시피 화면보여주고 그다음 버튼 … 2~3초정도로 여유」 = 전체 1.4초 → 확대 1.3초 → 카드 1.3초
  장.slice(1).forEach((x) => { x.s += 더; x.e += 더 }); 총 += 더; const 곳 = JSON.parse(readFileSync(join(여기, '보내기/누를곳.json'), 'utf8')); 장.splice(1, 0, { s: 3, e: 7, 보내기: [곳['1'], 곳['3']] }) }
if (판셋) ['nyb_ppyomi', 'nyb_karong', 'nyb_gom_tteok', 'nyb_peng_bok'].forEach((k, j) => { 장[j + 2].친구 = k })
if (판둘) ['nyb_gom_yang', 'nyb_peng_bok', 'nyb_gom_tteok', 'nyb_ppyomi'].forEach((k, j) => { 장[j + 1].친구 = k })
const 훅방 = join(작업, '훅'); rmSync(훅방, { recursive: true, force: true }); mkdirSync(훅방)
execFileSync('ffmpeg', ['-loglevel', 'error', '-i', join(여기, '장면영상/훅.mp4'), '-vf', `fps=${FPS},scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920`, '-q:v', '2', join(훅방, '%04d.jpg')])
const 훅수 = readdirSync(훅방).length
const 모두 = ['nyb_karong', 'nyb_peng_bok', 'nyb_gom_yang', 'nyb_ppyomi', 'nyb_kkobi']
const 장면html = 장.map((x, i) => x.훅
  ? `<section id="c${i}"><img class="그림" src="file://${훅방}/0001.jpg"><div class="말"><p>${x.말[0]}</p><p class="큰">${x.말[1]}</p></div></section>`
  : x.보내기 ? `<section id="c${i}" class="보냄"><div class="말"><p class="가">레시피에서</p><p class="큰 가">이것만 누르면</p></div><div class="말 둘째"><p>예쁜 카드가</p><p class="큰">톡!</p></div><div class="폰"><div class="화통"><img class="ㄱ" src="${그림파일(join(여기, '보내기/1.png'))}"><img class="ㄴ" src="${그림파일(join(여기, '보내기/3.png'))}">${x.보내기.map((r, j) => `<div class="고리 고${j}" style="left:${r[0] * 100 - 1.5}%;top:${r[1] * 100 - 0.6}%;width:${r[2] * 100 + 3}%;height:${r[3] * 100 + 1.2}%"></div>`).join('')}<div class="손" style="left:${(x.보내기[0][0] + x.보내기[0][2] / 2) * 100}%;top:${(x.보내기[0][1] + x.보내기[0][3] / 2) * 100}%"></div></div></div></section>`
  : x.물음 ? `<section id="c${i}" class="물음">${['1-1', '2-1', '3-1', '4-1'].map((c, j) => `<img class="부채" src="${카(c)}" data-j="${j}">`).join('')}<div class="말"><p>당신이라면</p><p class="큰">누구한테 보낼래요?</p></div><div class="댓">댓글로 알려주세요</div><div class="줄">${모두.map((k) => `<img src="${컷(k)}" class="${k === 'nyb_kkobi' ? '작' : ''}">`).join('')}</div></section>`
  : x.끝 ? `<section id="c${i}" class="끝"><div class="끝말"><p>예쁜 카드로 톡</p><p class="큰">레시피 카드 보내기</p></div><div class="알약"><img src="${앱아이콘}"><span>${스토어}<br>「한끼 레시피북」 검색</span></div></section>`
  : `<section id="c${i}" class="판" style="background:${x.바탕}"><div class="누구">${x.누구}</div><div class="톡">${x.말풍선}</div><div class="카드칸"><div class="창"><div class="두루"><img class="앞" src="${카(x.카드)}">${x.뒷장 ? `<img class="뒤" src="${카(x.뒷장)}">` : ''}</div></div></div>${x.원본 ? `<div class="원본">${x.원본}</div>` : ''}<img class="음식" src="${x.음식}"><img class="친구" src="${컷(x.친구)}"></section>`).join('')
const html = `<!doctype html><html><head><meta charset="utf-8"><style>${글꼴}
html,body{margin:0;width:1080px;height:1920px;overflow:hidden;background:#f4f6f1;font-family:'Gowun Batang',serif;color:#3f4a38}
section{position:absolute;inset:0;opacity:0;overflow:hidden}
.그림{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.말{position:absolute;left:0;right:0;top:170px;text-align:center}.말 p{margin:0;font-size:84px;line-height:1.4;white-space:nowrap;text-shadow:0 0 18px #fff,0 0 30px #fff}.말 .큰{font-weight:700;font-size:132px}
.누구{position:absolute;left:0;right:0;top:120px;text-align:center;font-size:104px;font-weight:700}
.톡{position:absolute;left:50%;top:290px;background:#fff;border-radius:46px;padding:22px 44px;font-size:52px;font-weight:700;white-space:nowrap;box-shadow:0 10px 28px rgba(80,60,40,.14)}
.카드칸{position:absolute;left:140px;top:450px;width:800px;height:1000px;perspective:2400px}
.카드칸 .창{border-radius:40px;overflow:hidden;max-height:1000px;box-shadow:0 26px 60px rgba(80,60,40,.26);background:#fbf6ec}.카드칸 img{display:block;width:100%}

.원본{position:absolute;left:0;right:0;bottom:84px;text-align:center;font-size:36px;color:#6d6a5c}
.음식{position:absolute;right:40px;top:1290px;width:470px;filter:drop-shadow(0 16px 22px rgba(80,60,40,.28))}
.친구{position:absolute;left:44px;top:1370px;height:390px}
.보냄{background:#fdeee6}.보냄 .말{z-index:3}.폰{position:absolute;left:210px;top:520px;width:660px;height:1320px;border-radius:64px;overflow:hidden;background:#fff;border:14px solid #3b2f25;box-sizing:border-box;box-shadow:0 30px 80px rgba(80,50,20,.28)}
.화통{position:absolute;inset:0}.화통 img{position:absolute;inset:0;width:100%;height:100%}.고리{position:absolute;border-radius:999px;border:7px solid #ffd54a;box-sizing:border-box;box-shadow:0 0 0 3000px rgba(40,28,18,.5),0 0 34px 10px rgba(255,213,74,.95)}
.손{position:absolute;width:70px;height:70px;margin:-35px 0 0 -35px;border-radius:50%;background:rgba(255,255,255,.75);border:6px solid #fff;box-shadow:0 6px 18px rgba(0,0,0,.35)}
.물음{background:#f3f6ee}.부채{position:absolute;left:290px;top:720px;width:500px;border-radius:28px;box-shadow:0 18px 44px rgba(80,60,40,.26);transform-origin:50% 130%}
.댓{position:absolute;left:50%;top:480px;transform:translateX(-50%);background:#f0644e;color:#fff;font-size:52px;font-weight:700;border-radius:999px;padding:18px 48px;white-space:nowrap}
.줄{position:absolute;left:0;right:0;bottom:110px;display:flex;justify-content:center;align-items:flex-end;gap:0}.줄 img{height:250px}.줄 .작{height:165px}
.끝{background:#f4f6f1}.끝말{position:absolute;top:640px;left:0;right:0;text-align:center;color:#4a3a2a}.끝말 p{margin:0;font-size:64px}.끝말 .큰{font-size:104px;font-weight:700;margin-top:14px}
.알약{position:absolute;left:50%;top:1140px;transform:translateX(-50%);display:flex;align-items:center;gap:26px;background:#fff;border-radius:999px;padding:22px 46px 22px 22px;box-shadow:0 12px 40px rgba(80,50,20,.15);white-space:nowrap}
.알약 img{width:110px;height:110px;border-radius:26px}.알약 span{font-size:38px;color:#4a3a2a;line-height:1.35}
#c0 .말{top:270px}
</style></head><body>${장면html}<script>${이즈JS}
const 장=${JSON.stringify(장.map(({ s, e, 훅, 물음, 끝, 뒷장, 보내기 }) => ({ s, e, 훅, 물음, 끝, 뒷장: !!뒷장, 보내기 })))}
const 통=(v)=>v<=0?0:v>=1?1:1+2.2*Math.pow(v-1,3)+1.2*Math.pow(v-1,2)
window.render=async(t)=>{const 기다=[];장.forEach((x,i)=>{const el=document.getElementById('c'+i),u=t-x.s,보=t>=x.s&&(t<x.e||i===장.length-1);el.style.opacity=보?1:0;if(!보)return
 const q=(c)=>el.querySelector(c)
 if(x.훅){const g=q('.그림'),src='file://${훅방}/'+String(Math.min(${훅수},Math.floor(u*${FPS})+1)).padStart(4,'0')+'.jpg';if(decodeURI(g.src)!==src){g.src=src;기다.push(g.decode().catch(()=>{}))}
  const b=q('.큰');b.style.opacity=이즈((u-0.45)/0.3);b.style.transform='scale('+(0.8+0.2*통((u-0.45)/0.4))+')';return}
 if(x.보내기){const r=x.보내기[0],탭=2.55,둘=u>=탭+0.15,z=이즈((u-1.4)/0.45),c=q('.화통'),확=둘?1:1+0.75*z
  q('.폰').style.transform='translateY('+(500*(1-통(u/0.35)))+'px)';c.style.transformOrigin=(r[0]+r[2]/2)*100+'% '+(r[1]+r[3]/2)*100+'%';c.style.transform='translate('+(둘?0:-78*z)+'px,'+(둘?0:-120*z)+'px) scale('+확+')'
  el.querySelectorAll('.말')[0].style.opacity=둘?0:1;el.querySelectorAll('.말')[1].style.opacity=둘?1:0;el.querySelectorAll('.말')[1].style.transform='scale('+(0.7+0.3*통((u-탭-0.12)/0.3))+')'
  q('.ㄱ').style.opacity=둘?0:1;q('.ㄴ').style.opacity=둘?1:0;const 깜=0.72+0.28*Math.sin(u*15);q('.고0').style.opacity=둘?0:이즈((u-0.75)/0.2)*깜;q('.고0').style.transform='scale('+(1+0.05*Math.sin(u*15))+')';q('.고1').style.opacity=0
  const h=q('.손');h.style.opacity=u>1.95&&!둘?1:0;h.style.transform='scale('+(u>탭-0.12?0.65:1.25-0.25*이즈((u-1.95)/0.3))+')';return}
 if(x.물음){el.style.opacity=이즈(u/0.25);el.querySelectorAll('.부채').forEach((f,j)=>{const v=통((u-0.1-j*0.12)/0.5);f.style.transform='translateY('+(900*(1-v))+'px) rotate('+((j-1.5)*13*v)+'deg)'});const d=q('.댓');d.style.opacity=이즈((u-0.9)/0.3);d.style.transform='translateX(-50%) scale('+(1+0.03*Math.sin(u*7))+')'
  el.querySelectorAll('.줄 img').forEach((m,j)=>{const v=통((u-0.3-j*0.08)/0.45);m.style.transform='translateY('+(360*(1-v)-Math.abs(Math.sin(u*4+j))*14)+'px)'});return}
 if(x.끝){el.style.opacity=이즈(u/0.3);q('.알약').style.opacity=이즈((u-0.4)/0.4);return}
 const v=통(u/0.5),나=이즈((u-(x.e-x.s-0.25))/0.25),k=q('.카드칸')
 k.style.transform='translate('+(-1100*나)+'px,'+(1300*(1-v))+'px) rotate('+(10*(1-v)-8*나+Math.sin(u*1.6)*0.7)+'deg)'
 q('.누구').style.opacity=이즈(u/0.2);const o=q('.톡'),w=통((u-0.55)/0.35);o.style.opacity=이즈((u-0.55)/0.2);o.style.transform='translateX(-50%) scale('+(0.6+0.4*w)+')'
 const 두=q('.두루'),앞=q('.앞'),뒤=q('.뒤');let 넘=0;if(x.뒷장){넘=이즈((u-2.1)/0.5);const 끝=Math.max(0,두.offsetHeight-1000),첫=Math.min(끝,앞.offsetHeight-10);두.style.transform='translateY('+(-첫*넘-(끝-첫)*이즈((u-2.1-0.9)/1.2))+'px)';k.style.scale=String(1+0.17*넘);k.style.translate='0 '+(105*넘)+'px'}
 const f=q('.음식'),z=통((u-0.7)/0.45);f.style.opacity=이즈((u-0.7)/0.15)*(1-넘);f.style.transform='scale('+(0.4+0.6*z)+') translateX('+(700*나)+'px)'
 const c=q('.친구'),y=통((u-0.35)/0.45);c.style.opacity=1-넘;c.style.transform='translateY('+(620*(1-y)-Math.abs(Math.sin(u*4))*16)+'px)'
 o.style.zIndex=2});await Promise.all(기다)}
</script></body></html>`
const 이름 = 판셋 ? '말대신카드-샘플3-기본카드친구들' : 판둘 ? '말대신카드-샘플2-친구들' : '말대신카드-샘플'
const 판 = join(작업, 이름 + '.html'); writeFileSync(판, html)
const b = await chromium.launch(process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM } : {})
const 열기 = async () => { const pg = await b.newPage({ viewport: { width: 1080, height: 1920 } }); await pg.goto('file://' + 판, { waitUntil: 'load' }); await pg.evaluate(() => document.fonts.ready)
  await pg.evaluate(() => { for (const p of document.querySelectorAll('.말 p')) { p.style.display = 'inline-block'; let s = parseFloat(getComputedStyle(p).fontSize); while (p.offsetWidth > 980 && s > 60) { s -= 2; p.style.fontSize = s + 'px' } p.style.display = '' } }); return pg }
if (process.env.PREVIEW) {
  const pg = await 열기(); let n = 0
  for (const 초 of process.env.PREVIEW.split(',').map(Number)) { await pg.evaluate((t) => window.render(t), 초); await pg.screenshot({ path: join(작업, `미리-${String(n++).padStart(2, '0')}.png`) }) }
  await b.close(); console.log('미리보기 →', 작업); process.exit(0)
}
const 방 = join(작업, 'frames'); rmSync(방, { recursive: true, force: true }); mkdirSync(방)
const 수 = Math.round(총 * FPS), 손 = 4
await Promise.all([...Array(손)].map(async (_, k) => { const pg = await 열기(); for (let i = k; i < 수; i += 손) { await pg.evaluate((t) => window.render(t), i / FPS); await pg.screenshot({ path: join(방, String(i).padStart(4, '0') + '.jpg'), type: 'jpeg', quality: 92 }) } }))
await b.close()
const 파일 = join(여기, 이름 + '.mp4')
execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', String(FPS), '-i', join(방, '%04d.jpg'), '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '19', '-movflags', '+faststart', 파일])
rmSync(방, { recursive: true, force: true }); console.log('✅', 파일, 총 + '초')
