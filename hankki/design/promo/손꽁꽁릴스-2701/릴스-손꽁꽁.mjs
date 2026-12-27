// 🎬 1/29 「손이 꽁꽁, 마음은 뜨끈」 (창업자 2026-12-27 「5번으로 하자」·「이대로 만들어」) · 색 흰+세이지 · 펭펭 원본 얼굴 · 앱 = 들깨수제비 → 장보기 담기
// 실행: node design/promo/손꽁꽁릴스-2701/릴스-손꽁꽁.mjs (PREVIEW=초,초) · 확인 = node hankki/scripts/영상얼굴확인.mjs <mp4>
import { readFileSync, writeFileSync, mkdirSync, existsSync, readdirSync, rmSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import { join } from 'node:path'
import { chromium } from 'playwright'
import { 앱아이콘, 그림파일, 스토어, 이즈JS } from '../이번주한끼/12월/공통.mjs'
const 여기 = decodeURIComponent(new URL('.', import.meta.url).pathname)
const OUT = process.env.OUT || 여기
const 작업 = '/tmp/claude-0/손꽁꽁릴스-작업'
mkdirSync(작업, { recursive: true })
const 글꼴 = readFileSync(join(여기, '../이번주한끼/1월/fonts-gowunbatang.css'), 'utf8')
const 그 = (f) => 그림파일(join(여기, f))
const FPS = 24
const 장 = [
  { s: 0, e: 4.5, 그림: '장면그림/장면1-칼바람.png', 영상: '장면영상/1.mp4', 말: ['손이 꽁꽁,', '발도 꽁꽁'] },
  { s: 4.5, e: 8.5, 그림: '장면그림/장면2-꼭붙어.png', 말: ['', ''],
    풍선: [['펭', '따뜻한 거 먹고 싶어…', 0.6, 60, 700]] },
  { s: 8.5, e: 12.5, 앱: '앱화면/m-들깨수제비-레시피.png', 말: ['오늘은', '들깨수제비'] },
  { s: 12.5, e: 17, 앱: '앱화면/o-담은뒤.png', 강조: [0.045, 0.596, 0.91, 0.07], 말: ['재료는 장보기에 쏙,', '오는 길에 한 번에'] },
  { s: 17, e: 21.5, 그림: '장면그림/장면5-수제비.png',   /* 움직임 3.5초쯤 펭펭 눈이 동그래짐(영상얼굴확인) → 그림 그대로 */ 말: ['뚝뚝 떼어 넣고,', '보글보글'] },
  { s: 21.5, e: 26.5, 그림: '장면그림/장면6-사르르.png', 영상: '장면영상/6.mp4', 말: ['손은 꽁꽁,', '마음은 뜨끈'] },
  { s: 26.5, e: 30.5, 끝: 1 },
]
const 총 = 30.5

for (const x of 장) {
  if (!x.영상) continue
  x.폴더 = join(작업, x.영상.replace(/[^\w]/g, '_'))
  const 원본 = join(여기, x.영상)
  if (!existsSync(원본)) { x.장수 = 0; continue }
  {   // ⛔ 낱장은 «매번» 새로 푼다 — 남은 낱장을 다시 쓰다가 새 움직임 대신 옛 펭펭이 들어갔다(2026-12-27)
    rmSync(x.폴더, { recursive: true, force: true }); mkdirSync(x.폴더, { recursive: true })
    execFileSync('ffmpeg', ['-loglevel', 'error', '-i', 원본, '-vf', `fps=${FPS},scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920`, '-q:v', '3', join(x.폴더, '%04d.jpg')])
  }
  x.장수 = readdirSync(x.폴더).length
}

const 풍선html = (x) => (x.풍선 || []).map(([누, 말, , px, py, 큼]) => `<div class="풍선 ${누}${큼 ? ' 큼' : ''}" style="left:${px}px;top:${py}px">${말}</div>`).join('')
const 장면html = 장.map((x, i) => x.끝
  ? `<section id="c${i}" class="끝"><div class="끝말"><p>추운 날엔 따끈한 한 그릇,</p><p class="큰">오늘도 한끼하세요</p></div><div class="알약"><img src="${앱아이콘}"><span>${스토어}<br>「한끼 레시피북」 검색</span></div></section>`
  : x.앱
  ? `<section id="c${i}" class="앱판"><div class="폰"><img class="화면" src="${그(x.앱)}">${x.강조 ? `<div class="강조" style="left:${x.강조[0]*100}%;top:${x.강조[1]*100}%;width:${x.강조[2]*100}%;height:${x.강조[3]*100}%"></div>` : ''}</div><div class="말 위"><p>${x.말[0]}</p><p class="큰">${x.말[1]}</p></div></section>`
  : `<section id="c${i}"><img class="그림" src="${x.장수 ? 'file://' + join(x.폴더, '0001.jpg') : 그(x.그림)}"><div class="말 위"><p>${x.말[0]}</p>${x.말[1] ? `<p class="큰">${x.말[1]}</p>` : ''}</div>${풍선html(x)}</section>`).join('')
const html = `<!doctype html><html><head><meta charset="utf-8"><style>${글꼴}
html,body{margin:0;width:1080px;height:1920px;overflow:hidden;background:#f4f6f1;font-family:'Gowun Batang',serif}
section{position:absolute;inset:0;opacity:0;overflow:hidden}
.그림{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;transform-origin:50% 60%}
.말{position:absolute;left:0;right:0;text-align:center;color:#3f4a38}
.말.위{top:150px}.말 p{margin:0;font-size:56px;line-height:1.45;text-shadow:0 0 18px #ffffff,0 0 30px #ffffff}
.말 .큰{font-size:82px;font-weight:700}
#c0 .말.위{top:120px}#c0 .말 p{font-size:84px;white-space:nowrap}#c0 .말 .큰{font-size:132px}
.풍선{position:absolute;padding:22px 34px;border-radius:40px;font-size:50px;font-weight:700;color:#4a3a2a;white-space:nowrap;box-shadow:0 8px 24px rgba(80,50,20,.18);opacity:0;transform-origin:50% 100%}
.풍선.곰{background:#fff8e8;border:4px solid #e9b46a}.풍선.펭{background:#eef4fb;border:4px solid #8fa9c8}
.풍선.큼{font-size:92px;padding:26px 50px}
.강조{position:absolute;border-radius:28px;border:7px solid #ffd54a;box-shadow:0 0 0 6px rgba(255,213,74,.35),0 0 40px 12px rgba(255,200,40,.55);opacity:0;pointer-events:none}
.앱판{background:radial-gradient(ellipse at 50% 40%,#ffffff,#e3eadc)}
.폰{position:absolute;left:190px;top:520px;width:700px;height:1300px;border-radius:70px;overflow:hidden;background:#fff;box-shadow:0 30px 80px rgba(80,50,20,.28);border:14px solid #3b2f25}
.화면{width:100%;display:block}
.끝{background:#f4f6f1}
.끝말{position:absolute;top:620px;left:0;right:0;text-align:center;color:#4a3a2a}
.끝말 p{margin:0;font-size:60px}.끝말 .큰{font-size:96px;font-weight:700;margin-top:14px}
.알약{position:absolute;left:50%;top:1180px;transform:translateX(-50%);display:flex;align-items:center;gap:26px;background:#fff;border-radius:999px;padding:22px 46px 22px 22px;box-shadow:0 12px 40px rgba(80,50,20,.15);white-space:nowrap}
.알약 img{width:110px;height:110px;border-radius:26px}.알약 span{font-size:38px;color:#4a3a2a;line-height:1.35}
</style></head><body>${장면html}<script>${이즈JS}
const 장=${JSON.stringify(장.map(({ s, e, 올림, 끝, 폴더, 장수, 영상앞, 풍선, 강조 }) => ({ s, e, 올림, 끝, 폴더, 장수, 영상앞, 풍선, 강조 })))}
window.render=async(t)=>{const 기다릴=[];장.forEach((x,i)=>{const el=document.getElementById('c'+i),d=x.e-x.s,u=(t-x.s)/d
 const 들=이즈((t-x.s)/0.5),나=i===장.length-1?1:1-이즈((t-(x.e-0.4))/0.4)
 const 보임=!(t<x.s||t>x.e);el.style.opacity=보임?Math.max(0,Math.min(들,나)):0
 const g=el.querySelector('.그림')
 if(g&&x.장수&&보임){const n=Math.min(x.장수,Math.max(1,Math.floor(((x.영상앞||0)+t-x.s)*${FPS})+1));const src='file://'+x.폴더+'/'+String(n).padStart(4,'0')+'.jpg';if(!g.src.endsWith(src.slice(7))){g.src=src;기다릴.push(g.decode().catch(()=>{}))}}
 const m=el.querySelector('.말');if(m)m.style.transform='translateY('+(30*(1-들))+'px)'
 el.querySelectorAll('.풍선').forEach((b,j)=>{const 나옴=x.풍선[j][2],v=이즈((t-x.s-나옴)/0.35);b.style.opacity=v;b.style.transform='scale('+(0.6+0.4*v)+')'})
 const f=el.querySelector('.폰');if(f)f.style.transform='translateY('+(160*(1-들))+'px)'
 const 강=el.querySelector('.강조');if(강){const 경=Math.max(0,(t-x.s-0.4));const 깜=0.55+0.45*Math.sin(경*Math.PI*2*1.4);강.style.opacity=경>0?String(Math.min(1,경*3)*깜):'0';강.style.transform='scale('+(1+0.04*Math.sin(경*Math.PI*2*1.4))+')'}
 const h=el.querySelector('.화면');if(h&&x.올림)h.style.transform='translateY('+(-150*이즈(Math.max(0,u-0.45)/0.5))+'px)'
 const k=el.querySelector('.알약');if(k)k.style.opacity=이즈((t-x.s-0.8)/0.6)});await Promise.all(기다릴)}
</script></body></html>`

const 이름 = '손꽁꽁릴스-마음은뜨끈'
const 판 = join(작업, 이름 + '.html'); writeFileSync(판, html)
const b = await chromium.launch(process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM } : {})
const pg = await b.newPage({ viewport: { width: 1080, height: 1920 } })
await pg.goto('file://' + 판, { waitUntil: 'load' }); await pg.evaluate(() => document.fonts.ready)
// 첫 3초 공감 문장 크게(창업자 2026-12-28 「문장 크게 키워」) — 화면 폭 1000px 안에 들어오게 줄인다
await pg.evaluate(() => { for (const p of document.querySelectorAll('#c0 .말 p')) { p.style.display = 'inline-block'; let s = parseFloat(getComputedStyle(p).fontSize); while (p.offsetWidth > 1000 && s > 60) { s -= 2; p.style.fontSize = s + 'px' } p.style.display = '' } })
if (process.env.PREVIEW) {
  for (const 초 of process.env.PREVIEW.split(',').map(Number)) { await pg.evaluate((tt) => window.render(tt), 초); await pg.screenshot({ path: join(작업, `${이름}-미리-${초}.png`) }) }
  await b.close(); console.log('미리보기 →', 작업); process.exit(0)
}
const 장폴더 = join(작업, 'frames'); rmSync(장폴더, { recursive: true, force: true }); mkdirSync(장폴더)
const 장수 = Math.round(총 * FPS)
for (let i = 0; i < 장수; i++) { await pg.evaluate((tt) => window.render(tt), i / FPS); await pg.screenshot({ path: join(장폴더, String(i).padStart(4, '0') + '.jpg'), type: 'jpeg', quality: 90 }) }
await b.close()
const 파일 = join(OUT, 이름 + '.mp4')
execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', String(FPS), '-i', join(장폴더, '%04d.jpg'), '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '20', '-movflags', '+faststart', 파일])
rmSync(장폴더, { recursive: true, force: true })
console.log('✅', 파일, 총 + '초')
