// 🎬 「세상에서 제일 어려운 메뉴, 아무거나」 릴스 (창업자 2026-12-21 「좋아 그걸로 만들어봐」)
//   구성 = 첫 3초 「…아무거나」 → 냉장고 앞 고민 → 앱(매주 월요일 새 레시피) → 「…응」 → 반전 「…더」 → 끝(펭펭이 먼저 묻는다)
//   펭펭 옷 = 겨울 스웨터(창업자 「옷은 바꿔져 펭펭」·「겨울이니까 스웨터같은걸루」)
//   그림 = 장면그림/ · 움직임 = 장면영상/ (kling3_0) · 앱 = 앱화면/ (dep 갈래 scripts/_shot-추억릴스-1221.mjs 의 d-홈-이번주재료)
// 실행: node design/promo/아무거나릴스-2612/릴스-아무거나.mjs   (PREVIEW=2,6 면 그 장면만 png)
import { readFileSync, writeFileSync, mkdirSync, existsSync, readdirSync, rmSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import { join } from 'node:path'
import { chromium } from 'playwright'
import { 앱아이콘, 그림파일, 스토어, 이즈JS } from '../이번주한끼/12월/공통.mjs'
const 여기 = decodeURIComponent(new URL('.', import.meta.url).pathname)
const OUT = process.env.OUT || 여기
const 작업 = '/tmp/claude-0/아무거나릴스-작업'
mkdirSync(작업, { recursive: true })
const 글꼴 = readFileSync(join(여기, '../이번주한끼/1월/fonts-gowunbatang.css'), 'utf8')
const 그 = (f) => 그림파일(join(여기, f))
const FPS = 24
// 풍선 = [누가, 말, 나오는 초(장면 안), x, y] · 곰 = 크림 바탕 · 펭 = 하늘 바탕
const 장 = [
  { s: 0, e: 4.5, 그림: '장면그림/장면1.png', 영상: '장면영상/1.mp4', 말: ['세상에서 제일 어려운 메뉴', '「아무거나」'],
    풍선: [['곰', '뭐 먹고 싶어?', 0.3, 30, 560], ['펭', '…아무거나.', 1.6, 560, 960]] },
  { s: 4.5, e: 8.5, 그림: '장면그림/장면2.png', 영상: '장면영상/2.mp4', 말: ['오늘 저녁 뭐 하지…', '내일도, 모레도'] },
  { s: 8.5, e: 14, 앱: '앱화면/d-홈-이번주재료.png', 올림: 1, 말: ['한끼엔 매주 월요일,', '새 레시피가 열려요'] },
  { s: 14, e: 19, 그림: '장면그림/장면3.png', 영상: '장면영상/3.mp4', 말: ['그 「응」 하나에', '안도하는 중'],
    풍선: [['곰', '맛있어?', 0.3, 60, 560], ['펭', '…응.', 2.2, 700, 760]] },
  { s: 19, e: 23, 그림: '장면그림/장면3.png', 영상: '장면영상/3.mp4', 영상앞: 5, 말: ['다 먹은 줄 알았는데', ''],
    풍선: [['펭', '…더.', 0.8, 640, 640, 1]] },
  { s: 23, e: 27, 그림: '장면그림/장면4.png', 영상: '장면영상/4.mp4', 말: ['그리고 다음 날', ''],
    풍선: [['펭', '엄마, 오늘은 뭐야?', 1.0, 480, 740]] },
  { s: 27, e: 31, 끝: 1 },
]
const 총 = 31

for (const x of 장) {
  if (!x.영상) continue
  x.폴더 = join(작업, x.영상.replace(/[^\w]/g, '_'))
  const 원본 = join(여기, x.영상)
  if (!existsSync(원본)) { x.장수 = 0; continue }
  {   // ⛔ 낱장은 «매번» 새로 푼다(2026-12-27 · 옛 낱장 재사용 사고)
    rmSync(x.폴더, { recursive: true, force: true })
    mkdirSync(x.폴더, { recursive: true })
    execFileSync('ffmpeg', ['-loglevel', 'error', '-i', 원본, '-vf', `fps=${FPS},scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920`, '-q:v', '3', join(x.폴더, '%04d.jpg')])
  }
  x.장수 = readdirSync(x.폴더).length
}

const 풍선html = (x) => (x.풍선 || []).map(([누, 말, , px, py, 큼]) => `<div class="풍선 ${누}${큼 ? ' 큼' : ''}" style="left:${px}px;top:${py}px">${말}</div>`).join('')
const 장면html = 장.map((x, i) => x.끝
  ? `<section id="c${i}" class="끝"><div class="끝말"><p>매주 월요일, 새 레시피</p><p class="큰">오늘도 한끼하세요</p></div><div class="알약"><img src="${앱아이콘}"><span>${스토어}<br>「한끼 레시피북」 검색</span></div></section>`
  : x.앱
  ? `<section id="c${i}" class="앱판"><div class="폰"><img class="화면" src="${그(x.앱)}"></div><div class="말 위"><p>${x.말[0]}</p><p class="큰">${x.말[1]}</p></div></section>`
  : `<section id="c${i}"><img class="그림" src="${x.장수 ? 'file://' + join(x.폴더, '0001.jpg') : 그(x.그림)}"><div class="말 위"><p>${x.말[0]}</p>${x.말[1] ? `<p class="큰">${x.말[1]}</p>` : ''}</div>${풍선html(x)}</section>`).join('')
const html = `<!doctype html><html><head><meta charset="utf-8"><style>${글꼴}
html,body{margin:0;width:1080px;height:1920px;overflow:hidden;background:#f6eedd;font-family:'Gowun Batang',serif}
section{position:absolute;inset:0;opacity:0;overflow:hidden}
.그림{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;transform-origin:50% 60%}
.말{position:absolute;left:0;right:0;text-align:center;color:#4a3a2a}
.말.위{top:150px}.말 p{margin:0;font-size:56px;line-height:1.45;text-shadow:0 0 18px #fbf4e4,0 0 30px #fbf4e4}
.말 .큰{font-size:82px;font-weight:700}
.풍선{position:absolute;padding:22px 34px;border-radius:40px;font-size:50px;font-weight:700;color:#4a3a2a;white-space:nowrap;box-shadow:0 8px 24px rgba(80,50,20,.18);opacity:0;transform-origin:50% 100%}
.풍선.곰{background:#fff8e8;border:4px solid #e9b46a}.풍선.펭{background:#eef4fb;border:4px solid #8fa9c8}
.풍선.큼{font-size:92px;padding:26px 50px}
.앱판{background:radial-gradient(ellipse at 50% 40%,#fbf4e4,#efe1c6)}
.폰{position:absolute;left:190px;top:520px;width:700px;height:1300px;border-radius:70px;overflow:hidden;background:#fff;box-shadow:0 30px 80px rgba(80,50,20,.28);border:14px solid #3b2f25}
.화면{width:100%;display:block}
.끝{background:#f6eedd}
.끝말{position:absolute;top:620px;left:0;right:0;text-align:center;color:#4a3a2a}
.끝말 p{margin:0;font-size:60px}.끝말 .큰{font-size:96px;font-weight:700;margin-top:14px}
.알약{position:absolute;left:50%;top:1180px;transform:translateX(-50%);display:flex;align-items:center;gap:26px;background:#fff;border-radius:999px;padding:22px 46px 22px 22px;box-shadow:0 12px 40px rgba(80,50,20,.15);white-space:nowrap}
.알약 img{width:110px;height:110px;border-radius:26px}.알약 span{font-size:38px;color:#4a3a2a;line-height:1.35}
</style></head><body>${장면html}<script>${이즈JS}
const 장=${JSON.stringify(장.map(({ s, e, 올림, 끝, 폴더, 장수, 영상앞, 풍선 }) => ({ s, e, 올림, 끝, 폴더, 장수, 영상앞, 풍선 })))}
window.render=async(t)=>{const 기다릴=[];장.forEach((x,i)=>{const el=document.getElementById('c'+i),d=x.e-x.s,u=(t-x.s)/d
 const 들=이즈((t-x.s)/0.5),나=i===장.length-1?1:1-이즈((t-(x.e-0.4))/0.4)
 const 보임=!(t<x.s||t>x.e);el.style.opacity=보임?Math.max(0,Math.min(들,나)):0
 const g=el.querySelector('.그림')
 if(g&&x.장수&&보임){const n=Math.min(x.장수,Math.max(1,Math.floor(((x.영상앞||0)+t-x.s)*${FPS})+1));const src='file://'+x.폴더+'/'+String(n).padStart(4,'0')+'.jpg';if(!g.src.endsWith(src.slice(7))){g.src=src;기다릴.push(g.decode().catch(()=>{}))}}
 const m=el.querySelector('.말');if(m)m.style.transform='translateY('+(30*(1-들))+'px)'
 el.querySelectorAll('.풍선').forEach((b,j)=>{const 나옴=x.풍선[j][2],v=이즈((t-x.s-나옴)/0.35);b.style.opacity=v;b.style.transform='scale('+(0.6+0.4*v)+')'})
 const f=el.querySelector('.폰');if(f)f.style.transform='translateY('+(160*(1-들))+'px)'
 const h=el.querySelector('.화면');if(h&&x.올림)h.style.transform='translateY('+(-150*이즈(Math.max(0,u-0.45)/0.5))+'px)'
 const k=el.querySelector('.알약');if(k)k.style.opacity=이즈((t-x.s-0.8)/0.6)});await Promise.all(기다릴)}
</script></body></html>`

const 이름 = '아무거나릴스-세상에서제일어려운메뉴'
const 판 = join(작업, 이름 + '.html'); writeFileSync(판, html)
const b = await chromium.launch(process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM } : {})
const pg = await b.newPage({ viewport: { width: 1080, height: 1920 } })
await pg.goto('file://' + 판, { waitUntil: 'load' }); await pg.evaluate(() => document.fonts.ready)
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
