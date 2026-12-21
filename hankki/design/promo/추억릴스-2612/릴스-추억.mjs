// 🎬 추억 릴스 「우리 아이가 떠올릴 음식」 (창업자 2026-12-21 「좋아 그걸로 만들어봐」)
//   구성 = 첫 3초 궁금하게 → 공감 → 앱(요리 달력) → 반전 → 첫 장면과 짝 맞춘 끝
//   그림 = 장면그림/ (그림책 풍 · 힉스필드) · 앱 = 앱화면/ (지금 앱 · scripts/_shot-추억릴스-1221.mjs)
// 실행: node design/promo/추억릴스-2612/릴스-추억.mjs   (PREVIEW=2,6 면 그 장면만 png)
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { 굽기, 앱아이콘, 그림파일, 스토어, 이즈JS } from '../이번주한끼/12월/공통.mjs'
const 여기 = decodeURIComponent(new URL('.', import.meta.url).pathname)
const 글꼴 = readFileSync(join(여기, '../이번주한끼/1월/fonts-gowunbatang.css'), 'utf8')
const 그 = (f) => 그림파일(join(여기, f))
const 장 = [
  { s: 0, e: 4.5, 그림: '장면그림/장면1-회상.png', 말: ['어릴 때 엄마가 해준 음식,', '하나 떠올려 보세요'] },
  { s: 4.5, e: 8.5, 그림: '장면그림/장면1-회상.png', 흐림: 1, 말: ['맛은 생생한데', '언제였는지는 흐릿하죠'] },
  { s: 8.5, e: 12.5, 그림: '장면그림/장면2-저녁식탁.png', 말: ['오늘은', '펭펭이 두 그릇 먹은 날'] },
  { s: 12.5, e: 16.5, 앱: '앱화면/a-달력-12월.png', 말: ['한끼에 한 칸씩', '남겨 두면'] },
  { s: 16.5, e: 20.5, 앱: '앱화면/b-12월-목록.png', 올림: 1, 말: ['한 달이', '이렇게 쌓여요'] },
  { s: 20.5, e: 25, 그림: '장면그림/장면3-달력보는펭펭.png', 말: ['매일 똑같던 밥이', '아이에겐 「엄마 음식」이 돼요'] },
  { s: 25, e: 30, 끝: 1 },
]
const 총 = 30
const 장면html = 장.map((x, i) => x.끝
  ? `<section id="c${i}" class="끝"><div class="끝말"><p>우리 아이가 떠올릴 음식,</p><p class="큰">오늘 기록하세요</p></div><div class="알약"><img src="${앱아이콘}"><span>${스토어}<br>「한끼 레시피북」 검색</span></div></section>`
  : x.앱
  ? `<section id="c${i}" class="앱판"><div class="폰"><img class="화면" src="${그(x.앱)}"></div><div class="말 위"><p>${x.말[0]}</p><p class="큰">${x.말[1]}</p></div></section>`
  : `<section id="c${i}"><img class="그림${x.흐림 ? ' 흐림' : ''}" src="${그(x.그림)}"><div class="말 위"><p>${x.말[0]}</p><p class="큰">${x.말[1]}</p></div></section>`).join('')
const html = `<!doctype html><html><head><meta charset="utf-8"><style>${글꼴}
html,body{margin:0;width:1080px;height:1920px;overflow:hidden;background:#f6eedd;font-family:'Gowun Batang',serif}
section{position:absolute;inset:0;opacity:0;overflow:hidden}
.그림{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;transform-origin:50% 60%}
.흐림{filter:sepia(.55) blur(5px) brightness(1.04)}
.말{position:absolute;left:0;right:0;text-align:center;color:#4a3a2a}
.말.위{top:150px}.말 p{margin:0;font-size:52px;line-height:1.45;text-shadow:0 0 18px #fbf4e4,0 0 30px #fbf4e4}
.말 .큰{font-size:78px;font-weight:700}
.앱판{background:radial-gradient(ellipse at 50% 40%,#fbf4e4,#efe1c6)}
.폰{position:absolute;left:190px;top:520px;width:700px;height:1300px;border-radius:70px;overflow:hidden;background:#fff;box-shadow:0 30px 80px rgba(80,50,20,.28);border:14px solid #3b2f25}
.화면{width:100%;display:block}
.끝{background:#f6eedd}
.끝말{position:absolute;top:620px;left:0;right:0;text-align:center;color:#4a3a2a}
.끝말 p{margin:0;font-size:60px}.끝말 .큰{font-size:96px;font-weight:700;margin-top:14px}
.알약{position:absolute;left:50%;top:1180px;transform:translateX(-50%);display:flex;align-items:center;gap:26px;background:#fff;border-radius:999px;padding:22px 46px 22px 22px;box-shadow:0 12px 40px rgba(80,50,20,.15);white-space:nowrap}
.알약 img{width:110px;height:110px;border-radius:26px}.알약 span{font-size:38px;color:#4a3a2a;line-height:1.35}
</style></head><body>${장면html}<script>${이즈JS}
const 장=${JSON.stringify(장.map(({ s, e, 흐림, 올림, 앱, 끝 }) => ({ s, e, 흐림, 올림, 앱, 끝 })))}
window.render=(t)=>{장.forEach((x,i)=>{const el=document.getElementById('c'+i),d=x.e-x.s,u=(t-x.s)/d
 const 들=이즈((t-x.s)/0.6),나=i===장.length-1?1:1-이즈((t-(x.e-0.5))/0.5)
 el.style.opacity=(t<x.s||t>x.e)?0:Math.max(0,Math.min(들,나))
 const g=el.querySelector('.그림');if(g)g.style.transform='scale('+(1.04+0.06*Math.min(1,Math.max(0,u)))+')'
 const m=el.querySelector('.말');if(m)m.style.transform='translateY('+(30*(1-들))+'px)'
 const f=el.querySelector('.폰');if(f)f.style.transform='translateY('+(160*(1-들))+'px)'
 const h=el.querySelector('.화면');if(h&&x.올림)h.style.transform='translateY('+(-210*이즈(Math.max(0,u-0.15)/0.8))+'px)'
 const k=el.querySelector('.알약');if(k)k.style.opacity=이즈((t-x.s-0.8)/0.6)})}
window.render(0)</script></body></html>`
await 굽기(html, 총, '추억릴스-우리아이가떠올릴음식', process.env.OUT || 여기)
