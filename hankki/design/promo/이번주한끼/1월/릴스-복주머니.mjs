// 🧧 1월 1편 = 복주머니 — 복주머니를 하나씩 열면 레시피가 나온다 (창업자 2026-12-19 「기획 이대로」 · 1/4 주)
//   📮 창업자 「너무 ai느낌안나게」 → 새 그림 안 뽑는다 · 앱에 들어간 새해 홈 그림(한지 양 마을)·새해 소품·한복 친구들만 쓴다
//   📮 창업자 「세련되게 만들어줘」 → 상자 걷어내고 글씨(고운바탕)·여백·가는 선·낙관(도장)으로 · 음식은 둥근 한지 접시 위에
// 실행: node design/promo/이번주한끼/1월/릴스-복주머니.mjs 2027-01-04   (PREVIEW=2,8,15 면 그 장면만 png)
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { 주목록, 굽기, 줄만들기, 폰트, 앱아이콘, 스티커, md, 스토어, 이즈JS, DATA } from '../12월/공통.mjs'
const 월 = process.argv[2] || '2027-01-04'
const OUT = process.env.OUT || `/tmp/claude-0/이번주한끼-1월/${월}`
const 목 = await 주목록(월)
const 여기 = decodeURIComponent(new URL('.', import.meta.url).pathname)
const 바탕글꼴 = readFileSync(join(여기, 'fonts-gowunbatang.css'), 'utf8')
const 사진 = (k) => `data:image/png;base64,${readFileSync(join(DATA, `src/assets/stickers/photo/${k}.png`)).toString('base64')}`
const 마을 = `data:image/webp;base64,${readFileSync(join(DATA, 'src/assets/season/newyear-card-village.webp')).toString('base64')}`
const 주차 = ['첫째', '둘째', '셋째', '넷째', '다섯째'][Math.floor((+월.slice(8, 10) - 1) / 7)]

const 줄 = 줄만들기()
const 편들 = []
줄.넣기(2.8, '표지')
for (const g of 목.묶음) {
  if (g.갈래 === '월요일 집밥' && 목.묶음.some((h) => h.갈래 === '한끼 레시피' && h.편.map((x) => x.이름).join() === g.편.map((x) => x.이름).join())) continue
  줄.넣기(1.1, '갈래', { 제목: g.갈래 })
  const 크게 = /이번 주 재료|특별한 한끼|한끼 레시피/.test(g.갈래)
  if (크게) g.편.forEach((p, i) => { 줄.넣기(1.5, '큰', { 편: p, 위: g.갈래, 번: `${String(i + 1).padStart(2, '0')} / ${String(g.편.length).padStart(2, '0')}` }); 편들.push(p) })
  else for (let i = 0; i < g.편.length; i += 6) { const 쪽 = g.편.slice(i, i + 6); 줄.넣기(1.2 + 쪽.length * 0.3, '모음', { 편들: 쪽, 위: g.갈래 }); 편들.push(...쪽) }
}
줄.넣기(3.6, '끝')
console.log(`${월} · ${편들.length}편 · ${줄.총.toFixed(1)}초`)

// 🎨 새해 홈 색(styles.css data-season='newyear') — 청자 한지 · 포인트 = 복주머니 빨강 한 점만
const C = { 바탕: '#eff1e5', 바탕2: '#e4e9da', 청자: '#3f6457', 청자연: '#8aa597', 빨: '#b8402f', 종이: '#fbfaf3', 잉크: '#2f2a24', 금: '#b89656' }
const 주머니 = 사진('nyi01')

const html = `<!doctype html><meta charset="utf-8"><style>${폰트}${바탕글꼴}
*{margin:0;padding:0;box-sizing:border-box}
body{width:1080px;height:1920px;overflow:hidden;position:relative;font-family:'Gowun Batang',serif;color:${C.잉크};background:linear-gradient(${C.바탕2} 0,${C.바탕} 1100px)}
body:before{content:'';position:absolute;inset:0;background:repeating-linear-gradient(17deg,rgba(90,80,50,.022) 0 2px,transparent 2px 9px),repeating-linear-gradient(-23deg,rgba(90,80,50,.018) 0 1px,transparent 1px 13px)}
/* 마을은 아래에서 옅게 번지게 — 그림이 글씨를 이기지 않도록 */
#마을{position:absolute;left:0;bottom:0;width:1080px;opacity:.6;-webkit-mask-image:linear-gradient(transparent 0,#000 38%)}
.괘{position:absolute;left:90px;right:90px;height:0;border-top:1.5px solid ${C.청자연}}
#머리{position:absolute;left:0;right:0;top:118px;text-align:center}
#머리 .작{font-size:34px;letter-spacing:10px;color:${C.청자}}
#머리 .큰{font-size:112px;font-weight:700;color:${C.잉크};margin-top:18px;letter-spacing:4px}
#머리 .낙{position:absolute;left:878px;top:150px;width:74px;height:74px;border:4px solid ${C.빨};border-radius:10px;color:${C.빨};font-size:30px;font-weight:700;line-height:30px;padding:3px 0;text-align:center;transform:rotate(6deg)}
#표{position:absolute;left:0;right:0;top:560px;height:900px}
#표 img.주{position:absolute;left:330px;top:70px;width:420px;filter:drop-shadow(0 18px 18px rgba(60,40,20,.18))}
#표 img.매{position:absolute;left:40px;top:10px;width:260px;transform:rotate(-12deg)}
#표 img.연{position:absolute;right:60px;top:60px;width:190px}
#표 .말{position:absolute;left:0;right:0;top:600px;text-align:center;font-size:54px;color:${C.청자};letter-spacing:2px}
#표 .말 b{color:${C.빨};font-weight:700}
#갈래{position:absolute;left:0;right:0;top:700px;text-align:center;opacity:0}
#갈래 .작{font-size:34px;letter-spacing:12px;color:${C.빨}}
#갈래 .큰{font-size:96px;font-weight:700;margin-top:34px;line-height:1.2;white-space:pre-line}
#갈래 .선{width:120px;height:0;border-top:2px solid ${C.청자연};margin:44px auto 0}
#큰{position:absolute;left:0;right:0;top:470px;height:1250px;opacity:0}
#큰 .위{text-align:center;font-size:40px;letter-spacing:8px;color:${C.빨}}
#큰 .번{text-align:center;font-size:30px;letter-spacing:6px;color:${C.청자연};margin-top:12px}
#큰 .접시{position:absolute;left:160px;top:150px;width:760px;height:760px;border-radius:50%;background:radial-gradient(circle at 50% 42%,${C.종이} 0 66%,#f1efe4 67% 100%);box-shadow:0 30px 60px rgba(60,50,30,.16),inset 0 0 0 2px rgba(184,150,86,.35)}
#큰 .접시 img{position:absolute;left:50%;top:50%;width:600px;height:560px;object-fit:contain;transform:translate(-50%,-50%)}
#큰 img.주{position:absolute;left:400px;top:700px;width:280px;filter:drop-shadow(0 12px 12px rgba(60,40,20,.18))}
#큰 .이름{position:absolute;left:60px;right:60px;top:960px;text-align:center;font-size:72px;font-weight:700;line-height:1.15}
#모음{position:absolute;left:40px;right:40px;top:450px;height:1300px;opacity:0}
#모음 .위{text-align:center;font-size:40px;letter-spacing:8px;color:${C.빨}}
#모음 .칸{position:absolute;width:480px;height:420px}
#모음 .칸 .접시{position:absolute;left:75px;top:0;width:330px;height:330px;border-radius:50%;background:radial-gradient(circle at 50% 42%,${C.종이} 0 66%,#f1efe4 67% 100%);box-shadow:0 16px 30px rgba(60,50,30,.14),inset 0 0 0 2px rgba(184,150,86,.3)}
#모음 .칸 .접시 img{position:absolute;left:50%;top:50%;width:270px;height:250px;object-fit:contain;transform:translate(-50%,-50%)}
#모음 .칸 img.주{position:absolute;left:180px;top:110px;width:120px}
#모음 .칸 .이름{position:absolute;left:0;right:0;top:344px;text-align:center;font-size:34px;font-weight:700;line-height:1.1}
#모음 .칸 .작{position:absolute;left:0;right:0;top:390px;text-align:center;font-size:24px;letter-spacing:3px;color:${C.청자}}
#끝{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;opacity:0;text-align:center;background:${C.바탕}}
#끝 .작1{font-size:34px;letter-spacing:12px;color:${C.빨}}
#끝 .말{font-size:92px;font-weight:700;margin-top:24px}
#끝 img.애{width:700px;margin:30px 0 40px}
#끝 img.앱{width:180px;height:180px;border-radius:42px;box-shadow:0 12px 30px rgba(0,0,0,.16)}
#끝 .큰{font-size:66px;font-weight:700;margin-top:28px}#끝 .작{font-size:38px;color:${C.청자};margin-top:10px}#끝 .스{font-size:32px;margin-top:24px;letter-spacing:4px;color:${C.청자연}}
</style>
<img id="마을" src="${마을}">
<div id="머리"><div class="작">${md(월)} – ${md(목.일)} · 1월 ${주차} 주</div><div class="큰">이번 주 한끼</div><div class="낙">한<br>끼</div></div>
<div class="괘" id="괘1" style="top:330px"></div>
<div id="표"><img class="매" src="${사진('nyi02')}"><img class="연" src="${사진('nyi03')}"><img class="주" src="${주머니}"><div class="말">복주머니마다 <b>${목.레시피수}가지</b> 레시피</div></div>
<div id="갈래"><div class="작">새해 복주머니</div><div class="큰"></div><div class="선"></div></div>
<div id="큰"><div class="위"></div><div class="번"></div><div class="접시"><img></div><img class="주" src="${주머니}"><div class="이름"></div></div>
<div id="모음"></div>
<div id="끝"><div class="작1">새해 복 많이 받으세요</div><div class="말">올해도 한끼와 함께</div><img class="애" src="${스티커('nyc_duo_sebae')}"><img class="앱" src="${앱아이콘}"><div class="큰">한끼 레시피북</div><div class="작">매주 새 레시피가 열려요</div><div class="스">${스토어}</div></div>
<script>${이즈JS}
const 장면=${JSON.stringify(줄.장면.map((s) => ({ ...s, 편: s.편 ? { 이름: s.편.이름, i: 편들.indexOf(s.편) } : undefined, 편들: s.편들 ? s.편들.map((p) => ({ 이름: p.이름, 작게: p.작게 || '', i: 편들.indexOf(p) })) : undefined })))}
const 그림=${JSON.stringify(편들.map((p) => p.src))}
const 주머니=${JSON.stringify(주머니)}
const 흔들=(q)=>'rotate('+(Math.sin(q*26)*7*(1-q))+'deg)'
window.render=(t)=>{
 const s=장면.find(x=>t>=x.s&&t<x.s+x.d)||장면[장면.length-1],p=(t-s.s)/s.d
 const 표=s.종류==='표지',끝=s.종류==='끝'
 $('표').style.opacity=표?이즈(p*4)*(1-구간(p,0.9,1)):0
 if(표){$('표').querySelector('.주').style.transform=흔들(구간(p,0.25,0.85))+' scale('+(0.86+0.14*이즈(p*3))+')'}
 $('머리').style.opacity=끝?0:(표?이즈(p*3):1);$('괘1').style.opacity=끝?0:(표?이즈(구간(p,0.1,0.4)):1)
 // ✂️ 첫 화면(표지)에서만 제목을 150 내린다 — 인스타 프로필은 위 240을 잘라 보여준다(창업자 2026-12-29 「릴스제목이 다 잘려서 보여」)
 const 내림='translateY('+(표?150*(1-이즈(구간(p,0.88,1))):0)+'px)';$('머리').style.transform=내림;$('괘1').style.transform=내림
 $('머리').querySelector('.낙').style.transform='rotate(6deg) scale('+(표?(1.6-0.6*이즈(구간(p,0.3,0.5))):1)+')';$('머리').querySelector('.낙').style.opacity=표?이즈(구간(p,0.3,0.45)):1
 $('마을').style.opacity=끝?0:0.6
 const g=$('갈래');if(s.종류==='갈래'){g.style.opacity=이즈(p*4)*(1-구간(p,0.85,1));g.style.transform='translateY('+(24*(1-이즈(p*4)))+'px)';g.children[1].textContent=s.제목.replace(' · ','\\n')}else g.style.opacity=0
 const k=$('큰');if(s.종류==='큰'){const 나=구간(p,0.88,1)
  k.style.opacity=이즈(p*6)*(1-나)
  if(k.dataset.s!=String(s.s)){k.dataset.s=String(s.s);k.querySelector('.위').textContent=s.위;k.querySelector('.접시 img').src=그림[s.편.i];k.querySelector('.이름').textContent=s.편.이름;k.querySelector('.이름').style.fontSize=(s.편.이름.length>12?54:72)+'px';k.querySelector('.번').textContent=s.번}
  const 열=구간(p,0.05,0.35)
  k.querySelector('img.주').style.transform=흔들(구간(p,0,0.2))+' translateY('+(160*이즈(열))+'px) scale('+(1-0.4*이즈(열))+')'
  k.querySelector('img.주').style.opacity=1-이즈(구간(p,0.2,0.4))
  k.querySelector('.접시').style.transform='translateY('+(300*(1-이즈(열)))+'px) scale('+(0.35+0.65*이즈(열))+')'
  k.querySelector('.접시').style.opacity=이즈(구간(p,0.08,0.3));k.querySelector('.이름').style.opacity=구간(p,0.25,0.45)}else k.style.opacity=0
 const m=$('모음');if(s.종류==='모음'){m.style.opacity=이즈(p*6)*(1-구간(p,0.9,1))
  if(m.dataset.s!=String(s.s)){m.dataset.s=String(s.s);m.innerHTML='<div class="위">'+s.위+'</div>'+s.편들.map((q,j)=>'<div class="칸" style="left:'+((j%2)*520)+'px;top:'+(100+Math.floor(j/2)*430)+'px"><div class="접시"><img src="'+그림[q.i]+'"></div><img class="주" src="'+주머니+'"><div class="이름" style="font-size:'+(q.이름.length>13?26:q.이름.length>10?30:34)+'px">'+q.이름+'</div><div class="작">'+q.작게+'</div></div>').join('')}
  ;[...m.querySelectorAll('.칸')].forEach((c,j)=>{const q=구간(p,0.06+j*0.08,0.26+j*0.08);c.style.opacity=Math.min(1,q*3);c.querySelector('.접시').style.transform='scale('+(0.5+0.5*이즈(q))+')';const 주=c.querySelector('img.주');주.style.opacity=1-이즈(q);주.style.transform=흔들(q)+' translateY('+(100*이즈(q))+'px)'})}else m.style.opacity=0
 const e=$('끝');e.style.opacity=끝?이즈(p*3):0;if(끝){e.querySelector('.애').style.transform='scale('+(0.85+0.15*이즈(p*3))+')';e.querySelector('.말').style.transform='translateY('+(30*(1-이즈(구간(p,0.05,0.3))))+'px)'}
}
</script>`
await 굽기(html, 줄.총, `이번주한끼-복주머니-${월}`, OUT)
