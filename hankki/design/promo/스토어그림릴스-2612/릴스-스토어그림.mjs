// 🎬 스토어 그림 여덟 장(2026-12-29 확정)을 «그대로» 움직이는 릴스 — 📮 창업자 20:00 「영상은 우리 에셋을 보여주는 걸로 할까봐」·「스토어 그림 여덟 장」
//   그림 짜임 = 배포 저장소 scripts/_판-스토어v9-1229.mjs 가 HTML_DUMP 로 내준 것 · 여기서는 «등장»만 붙인다 · 힉스필드 0
// 실행: node design/promo/스토어그림릴스-2612/릴스-스토어그림.mjs   (PREVIEW=0,1.5 면 그 초만 png)
import { writeFileSync, readFileSync, mkdirSync, rmSync, readdirSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import { join } from 'node:path'
import { chromium } from 'playwright'
import { 앱아이콘, 그림파일, 스토어 } from '../이번주한끼/12월/공통.mjs'
const 여기 = decodeURIComponent(new URL('.', import.meta.url).pathname), 앱 = process.env.DATA || '/home/user/dep/hankki', FPS = 24
const 작업 = '/tmp/claude-0/스토어그림-작업', 뼈 = join(작업, '뼈'); mkdirSync(뼈, { recursive: true })
execFileSync('node', ['scripts/_판-스토어v9-1229.mjs'], { cwd: 앱, env: { ...process.env, HTML_DUMP: 뼈, OUT: 뼈 } })
const 풀 = (k) => 그림파일(join(앱, `src/assets/sharepool/${k}.png`)), 읽 = (k) => readFileSync(join(뼈, k + '.html'), 'utf8')
const 공 = `<script>
const 이=(v)=>v<=0?0:v>=1?1:1-Math.pow(1-v,3)
const 통=(v)=>v<=0?0:v>=1?1:1+2.2*Math.pow(v-1,3)+1.2*Math.pow(v-1,2)
const Q=(c)=>document.querySelector(c),A=(c)=>[...document.querySelectorAll(c)]
const 원=new Map();const 기=(e)=>{if(!원.has(e)){const c=getComputedStyle(e).transform;원.set(e,c==='none'?'':c)}return 원.get(e)}
const 뽕=(e,u,d=.34)=>{const b=기(e),v=통(u/d);e.style.opacity=u>0?1:0;e.style.transform=b+' scale('+(.3+.7*v)+')'}
const 날=(e,u,x,y,r=0,d=.4)=>{const b=기(e),v=1-통(u/d);e.style.opacity=u>0?1:0;e.style.transform='translate('+x*v+'px,'+y*v+'px) '+b+' rotate('+r*v+'deg)'}
const 흔=(e,u,t,x,y,a=2,d=.4)=>{const b=기(e),v=1-통(u/d);e.style.opacity=u>0?1:0;e.style.transformOrigin='50% 100%';e.style.transform='translate('+x*v+'px,'+(y*v-Math.abs(Math.sin(t*4.6))*8)+'px) '+b+' rotate('+Math.sin(t*4.6)*a+'deg)'}
const 별들=(t)=>A('.sp').forEach((e,i)=>{e.style.transform='scale('+(.75+.3*Math.sin(t*5+i*1.7))+') rotate('+Math.sin(t*2+i)*12+'deg)'})
const 머=(u)=>{const h=Q('.hh');h.style.transformOrigin='0 60%';const v=통(u/.28);h.style.transform='scale('+(.9+.1*v)+')';if(Q('.ss'))Q('.ss').style.opacity=이((u-.15)/.2)}
</script>`
// 첫 장면은 프로필 격자(위 240px 이 잘린다)에 제목이 남게 통째로 내린다
const 장 = [
  ['두부', 2.4, 읽('v9-02-재료로골라요') + `<style>body>.wrap,body>.rule,body>.duo,body>.front,body>.steps{margin-top:165px}.wrap{margin-top:0!important;padding-top:275px!important}
.sp:nth-of-type(3),.sp:nth-of-type(4){display:none}
.막{position:absolute;left:0;right:0;bottom:0;background:#f4f1ea}.칸{position:absolute;left:112px;top:138px;width:160px;height:54px;background:#fff;font:400 30px/54px Pretendard,system-ui,sans-serif;color:#3a3530;padding-left:7px;box-sizing:border-box}.칸 i{display:inline-block;width:3px;height:32px;background:#5577a5;vertical-align:-6px;margin-left:3px}</style>
<script>addEventListener('DOMContentLoaded',()=>{});window.준비=()=>{Q('.front').insertAdjacentHTML('beforeend','<div class="칸"></div><div class="막"></div>')}
window.render=(u)=>{별들(u);흔(Q('.duo'),u+1,u,0,0,2.5);const n=u<.08?'':u<.17?'ㄷ':u<.27?'두':u<.36?'둡':'두부';const k=Q('.칸');k.innerHTML=n+'<i></i>';k.style.display=u<.5?'block':'none'
Q('.막').style.top=(238+1300*이((u-.45)/.6))+'px';Q('.front img').style.transform='translateY('+(-120*이((u-1.2)/.9))+'px)';A('.step').forEach((e,i)=>날(e,u-.95-i*.2,-500,0))}</script>`],
  ['매주', 2.1, 읽('v9-01-매주새레시피') + `<script>window.render=(u)=>{별들(u);머(u);날(Q('.front'),u-.08,800,0,8);A('.dish').forEach((e,i)=>뽕(e,u-.3-i*.28));흔(Q('.떼'),u-1.15,u,0,700,1.6);흔(Q('.꼬'),u-1.35,u+.5,0,-300,5)}</script>`],
  ['계절', 2.3, 읽('v9-03-아기자기') + `<script>window.render=(u)=>{별들(u);머(u);A('.pola').forEach((e,i)=>날(e,u-.12-i*.2,i%2?700:-700,200,i%2?25:-25,.36));흔(Q('.뾰'),u-.2,u,400,0,3);흔(Q('.꼬'),u-1.4,u+.4,0,300,6)}</script>`],
  ['카드', 2.1, 읽('v9-05-레시피카드') + `<script>window.render=(u)=>{별들(u);머(u);A('.카:not(.긴)').forEach((e,i)=>날(e,u-.1-i*.13,-600,-100,-30,.34));날(Q('.긴'),u-.65,700,300,14,.45);뽕(Q('.딱'),u-1.15);const c=A('.친');흔(c[0],u-1,u,0,600,1.6);흔(c[1],u-.8,u+.4,-500,0,7)}</script>`],
  ['살림', 1.9, 읽('v9-04-장보기가계부') + `<script>window.render=(u)=>{별들(u);머(u);const c=A('.친');A('.조').forEach((e,i)=>{날(e,u-.1-i*.38,i%2?900:-900,0,i%2?6:-6);흔(c[i],u-.3-i*.38,u+i,i===1?-500:500,0,3)})}</script>`],
  ['하루', 2.1, 읽('v9-06-찜요리일기') + `<script>window.render=(u)=>{별들(u);머(u);A('.찜').forEach((e,i)=>{날(e,u-.08-i*.4,-700,0,-6);const d=e.querySelector('.돋');뽕(d,u-.38-i*.4,.3)});A('.조').forEach((e,i)=>날(e,u-(i?1.15:.85),i?0:800,i?700:0,4));흔(Q('.친'),u-1.3,u,400,300,2.5)}</script>`],
  ['끝', 2.6, 읽('v9-08-왜만들었나').replace(/<body[\s\S]*/, '').replace(/<div class="wrap">[\s\S]*$/, '') + `<style>.wrap{padding-top:250px!important;text-align:center!important}.hh{font-size:112px!important;line-height:1.3}
.떼{position:absolute;left:60px;top:640px;width:960px;z-index:4;filter:drop-shadow(0 18px 30px rgba(74,79,54,.22))}.꼬{position:absolute;right:84px;top:600px;width:190px;z-index:5;filter:drop-shadow(0 8px 14px rgba(74,79,54,.2))}
.알약{position:absolute;left:50%;top:1520px;margin-left:-440px;width:880px;box-sizing:border-box;z-index:6;display:flex;align-items:center;gap:30px;background:#fffdf8;border-radius:999px;padding:24px 40px 24px 28px;box-shadow:0 18px 40px rgba(74,79,54,.2);font:400 48px/1.35 'Jua';color:#4a4f36}.알약 img{width:126px;border-radius:30px}.알약 b{font-weight:400;color:#c2703a}</style>
<div class="wrap"><div class="hh">오늘도<br>한끼에서 만나요</div></div><svg class="sp" style="left:120px;top:260px;width:64px" viewBox="0 0 48 48"><path d="M24 2C25.6 16 32 22.4 46 24 32 25.6 25.6 32 24 46 22.4 32 16 25.6 2 24 16 22.4 22.4 16 24 2Z" fill="#f2c86a"/></svg><svg class="sp" style="left:900px;top:300px;width:52px" viewBox="0 0 48 48"><path d="M24 2C25.6 16 32 22.4 46 24 32 25.6 25.6 32 24 46 22.4 32 16 25.6 2 24 16 22.4 22.4 16 24 2Z" fill="#f2c86a"/></svg>
<img class="떼" src="${풀('fr_03')}"><img class="꼬" src="${풀('kb_08')}"><div class="알약"><img src="${앱아이콘}"><span>${스토어}<br><b>「한끼 레시피북」 검색</b></span></div>
<script>window.render=(u)=>{별들(u);머(u);Q('.hh').style.transformOrigin='50% 60%';흔(Q('.떼'),u-.05,u,0,900,1.2);흔(Q('.꼬'),u-.4,u+.4,300,-200,6);날(Q('.알약'),u-.55,0,500)}</script>`],
]
let 총 = 0; const 표 = 장.map(([k, 길, h]) => { const s = 총; 총 = +(총 + 길).toFixed(2); const f = join(작업, k + '.html'); writeFileSync(f, h.replace('</style>', '</style>' + 공)); return { k, s, e: 총, f } })
const b = await chromium.launch(), 열기 = async (x) => { const pg = await b.newPage({ viewport: { width: 1080, height: 1920 } }); pg.on('pageerror', (e) => { console.error('⛔', x.k, e.message); process.exitCode = 1 }); await pg.goto('file://' + encodeURI(x.f)); await pg.evaluate(async () => { await document.fonts.ready; await Promise.all([...document.images].map((i) => i.decode().catch(() => {}))); window.준비 && window.준비() }); return pg }
if (process.env.PREVIEW) { for (const f of readdirSync(작업)) if (f.startsWith('미리')) rmSync(join(작업, f)); let n = 0
  for (const t of process.env.PREVIEW.split(',').map(Number)) { const x = 표.find((y) => t >= y.s && t < y.e) || 표.at(-1), pg = await 열기(x); await pg.evaluate((u) => window.render(u), t - x.s); await pg.screenshot({ path: join(작업, `미리-${String(n++).padStart(2, '0')}.png`) }); await pg.close() }
  await b.close(); console.log('미리', 총 + '초'); process.exit() }
const 방 = join(작업, 'frames'); rmSync(방, { recursive: true, force: true }); mkdirSync(방)
const 일 = 표.flatMap((x) => { const a = Math.round(x.s * FPS), z = Math.round(x.e * FPS), m = Math.round((a + z) / 2); return [[x, a, m], [x, m, z]] })
await Promise.all([0, 1, 2, 3].map(async () => { for (let j; (j = 일.shift());) { const [x, a, z] = j, pg = await 열기(x); for (let i = a; i < z; i++) { await pg.evaluate((u) => window.render(u), i / FPS - x.s + (x.k === '두부' ? 0 : .2)); await pg.screenshot({ path: join(방, String(i).padStart(4, '0') + '.jpg'), type: 'jpeg', quality: 92 }) } await pg.close() } }))
await b.close(); const 파일 = join(여기, '스토어그림릴스-오늘뭐먹지.mp4')
execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', String(FPS), '-i', join(방, '%04d.jpg'), '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '18', '-movflags', '+faststart', 파일])
console.log('✅', 파일, 총 + '초', readdirSync(방).length + '장')
