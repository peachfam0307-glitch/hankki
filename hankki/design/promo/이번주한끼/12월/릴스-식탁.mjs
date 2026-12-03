// 🍽 12월 3편 = 크리스마스 식탁 — 빨간 체크 식탁보 위에 접시가 하나씩 놓인다 (창업자 2026-12-03 「좋아」 · 계획 4편 중 3)
//   큰 접시 = 이번 주 재료 · 한끼 레시피(하나씩) · 작은 접시 6개 = 수·금 새 레시피·장바구니 · 끝 = 꼬르곰·펭펭 「잘 먹겠습니다!」
// 실행: node design/promo/이번주한끼/12월/릴스-식탁.mjs 2026-12-21   (PREVIEW=2,8,15 면 그 장면만 png)
import { 주목록, 굽기, 줄만들기, 폰트, 앱아이콘, 스티커, md, 스토어, 이즈JS } from './공통.mjs'
const 월 = process.argv[2] || '2026-12-21'
const OUT = process.env.OUT || `/tmp/claude-0/이번주한끼-12월/${월}`
const 목 = await 주목록(월)

const 줄 = 줄만들기()
const 편들 = []
줄.넣기(2.6, '표지')
for (const g of 목.묶음) {
  if (g.갈래 === '월요일 집밥' && 목.묶음.some((h) => h.갈래 === '한끼 레시피' && h.편.map((x) => x.이름).join() === g.편.map((x) => x.이름).join())) continue
  줄.넣기(1.0, '갈래', { 제목: g.갈래 })
  const 크게 = /이번 주 재료|특별한 한끼|한끼 레시피/.test(g.갈래)
  if (크게) g.편.forEach((p, i) => { 줄.넣기(1.4, '큰접시', { 편: p, 위: g.갈래, 번: `${i + 1} / ${g.편.length}` }); 편들.push(p) })
  else for (let i = 0; i < g.편.length; i += 6) { const 쪽 = g.편.slice(i, i + 6); 줄.넣기(1.1 + 쪽.length * 0.3, '모음', { 편들: 쪽, 위: g.갈래 }); 편들.push(...쪽) }
}
줄.넣기(3.6, '끝')
console.log(`${월} · ${편들.length}편 · ${줄.총.toFixed(1)}초`)

const C = { 빨: '#C8392F', 빨2: '#A82C24', 크림: '#FFF8EC', 잉크: '#3A2A22', 초: '#2F6B45', 금: '#E9B85A' }
const 체크 = `repeating-linear-gradient(0deg,rgba(255,255,255,.0) 0 60px,rgba(255,255,255,.38) 60px 120px),repeating-linear-gradient(90deg,${C.빨} 0 60px,#E0685E 60px 120px)`

const html = `<!doctype html><meta charset="utf-8"><style>${폰트}
*{margin:0;padding:0;box-sizing:border-box}
body{width:1080px;height:1920px;overflow:hidden;position:relative;font-family:'Jua',sans-serif;color:${C.잉크};background:${체크}}
#머리{position:absolute;left:60px;right:60px;top:90px;padding:34px 0 40px;text-align:center;background:${C.크림};border-radius:40px;box-shadow:0 14px 0 ${C.빨2}}
#머리 .작{font-size:42px;color:${C.초}}#머리 .큰{font-size:100px;color:${C.빨};margin-top:4px}
.접시{position:absolute;border-radius:50%;background:radial-gradient(circle,#fff 0 56%,#F1E9DC 57% 60%,#fff 61% 100%);box-shadow:0 22px 34px rgba(60,10,10,.35)}
#표접시{left:190px;top:560px;width:700px;height:700px}
#표접시 img{position:absolute;left:50%;top:50%;width:470px;transform:translate(-50%,-50%)}
.포크{position:absolute;width:26px;height:520px;border-radius:13px;background:linear-gradient(90deg,#B9BCC2,#EDEFF2,#A5A8AE)}
.장식{position:absolute}
#갈래{position:absolute;left:110px;right:110px;top:760px;height:300px;border-radius:40px;background:${C.크림};border:10px dashed ${C.초};display:flex;flex-direction:column;align-items:center;justify-content:center;opacity:0;text-align:center}
#갈래 .작{font-size:40px;color:${C.초}}#갈래 .큰{font-size:72px;color:${C.빨};margin-top:10px;padding:0 30px;line-height:1.15;white-space:pre-line}
#큰{position:absolute;left:0;right:0;top:470px;height:1200px;opacity:0}
#큰 .위{margin:0 auto;width:max-content;padding:14px 44px;border-radius:999px;background:${C.크림};font-size:44px;color:${C.초}}
#큰 .번{text-align:center;font-size:32px;color:#fff;margin-top:14px;text-shadow:0 2px 4px rgba(0,0,0,.4)}
#큰 .접시{left:140px;top:170px;width:800px;height:800px}
#큰 .접시 img{position:absolute;left:50%;top:50%;width:560px;height:520px;object-fit:contain;transform:translate(-50%,-50%)}
#큰 .이름{position:absolute;left:80px;right:80px;top:1020px;padding:18px 20px;border-radius:30px;background:${C.크림};text-align:center;font-size:62px;line-height:1.1}
#모음{position:absolute;left:40px;right:40px;top:440px;height:1300px;opacity:0}
#모음 .위{margin:0 auto;width:max-content;padding:14px 44px;border-radius:999px;background:${C.크림};font-size:46px;color:${C.초}}
#모음 .칸{position:absolute;width:480px;height:410px}
#모음 .칸 .접시{left:70px;top:0;width:340px;height:340px}
#모음 .칸 img{position:absolute;left:50%;top:50%;width:250px;height:230px;object-fit:contain;transform:translate(-50%,-50%)}
#모음 .칸 .이름{position:absolute;left:0;right:0;top:300px;margin:0 auto;width:max-content;max-width:470px;padding:6px 18px;border-radius:18px;background:${C.크림};text-align:center;font-size:34px;line-height:1.05}
#모음 .칸 .작{position:absolute;left:0;right:0;top:362px;text-align:center;font-size:26px;color:#fff;text-shadow:0 2px 4px rgba(0,0,0,.5)}
#끝{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;opacity:0;text-align:center;background:${C.크림}}
#끝 .말{font-size:104px;color:${C.빨}}#끝 img.애{width:760px;margin:20px 0 30px}
#끝 img.앱{width:200px;height:200px;border-radius:46px;box-shadow:0 12px 30px rgba(0,0,0,.25)}
#끝 .큰{font-size:78px;margin-top:24px}#끝 .작{font-size:44px;color:${C.초};margin-top:10px}#끝 .스{font-size:38px;margin-top:26px;opacity:.85}
</style>
<div id="머리"><div class="작">${md(월)} – ${md(목.일)} · ${목.레시피수}가지 레시피</div><div class="큰">이번 주 한끼</div></div>
<div class="포크" id="포크" style="left:90px;top:650px"></div><div class="포크" id="칼" style="left:964px;top:650px"></div>
<div class="접시" id="표접시"><img src="${스티커('xk_c02_01')}"></div>
<img class="장식" id="장1" src="${스티커('xg07')}" style="left:40px;top:1420px;width:200px">
<img class="장식" id="장2" src="${스티커('xk_n09_03')}" style="left:700px;top:1360px;width:340px">
<div id="갈래"><div class="작">오늘의 식탁</div><div class="큰"></div></div>
<div id="큰"><div class="위"></div><div class="번"></div><div class="접시"><img></div><div class="이름"></div></div>
<div id="모음"></div>
<div id="끝"><div class="말">잘 먹겠습니다!</div><img class="애" src="${스티커('xk_five_01')}"><img class="앱" src="${앱아이콘}"><div class="큰">한끼 레시피북</div><div class="작">매주 새 레시피가 열려요</div><div class="스">${스토어}</div></div>
<script>${이즈JS}
const 장면=${JSON.stringify(줄.장면.map((s) => ({ ...s, 편: s.편 ? { 이름: s.편.이름, i: 편들.indexOf(s.편) } : undefined, 편들: s.편들 ? s.편들.map((p) => ({ 이름: p.이름, 작게: p.작게 || '', i: 편들.indexOf(p) })) : undefined })))}
const 그림=${JSON.stringify(편들.map((p) => p.src))}
// 접시 놓기 = 위에서 내려와 살짝 통 튀고 멈춤
const 놓기=(q)=>{const a=이즈(q);return 'translateY('+(-140*(1-a))+'px) scale('+(1.12-0.12*a)+')'}
window.render=(t)=>{
 const s=장면.find(x=>t>=x.s&&t<x.s+x.d)||장면[장면.length-1],p=(t-s.s)/s.d
 const 표=s.종류==='표지'
 $('표접시').style.opacity=표?구간(p,0.15,0.4):0;$('표접시').style.transform=표?놓기(구간(p,0.15,0.5)):''
 ;['포크','칼','장1','장2'].forEach((k,j)=>{$(k).style.opacity=표?구간(p,0.35+j*0.08,0.55+j*0.08):0})
 $('머리').style.opacity=s.종류==='끝'?0:(표?이즈(p*3):1)
 const g=$('갈래');if(s.종류==='갈래'){g.style.opacity=이즈(p*4)*(1-구간(p,0.85,1));g.style.transform='rotate('+(-3+3*이즈(p*4))+'deg) scale('+(0.85+0.15*이즈(p*4))+')';g.children[1].textContent=s.제목.replace(' · ','\\n')}else g.style.opacity=0
 const k=$('큰');if(s.종류==='큰접시'){const 나=구간(p,0.88,1)
  k.style.opacity=이즈(p*6)*(1-나)
  if(k.dataset.s!=String(s.s)){k.dataset.s=String(s.s);k.querySelector('.위').textContent=s.위;k.querySelector('img').src=그림[s.편.i];k.querySelector('.이름').textContent=s.편.이름;k.querySelector('.이름').style.fontSize=(s.편.이름.length>12?48:62)+'px';k.querySelector('.번').textContent=s.번}
  k.querySelector('.접시').style.transform=놓기(구간(p,0,0.3));k.querySelector('.이름').style.opacity=구간(p,0.2,0.4)}else k.style.opacity=0
 const m=$('모음');if(s.종류==='모음'){m.style.opacity=이즈(p*6)*(1-구간(p,0.9,1))
  if(m.dataset.s!=String(s.s)){m.dataset.s=String(s.s);m.innerHTML='<div class="위">'+s.위+'</div>'+s.편들.map((q,j)=>'<div class="칸" style="left:'+((j%2)*520)+'px;top:'+(110+Math.floor(j/2)*420)+'px"><div class="접시"><img src="'+그림[q.i]+'"></div><div class="이름" style="font-size:'+(q.이름.length>13?26:q.이름.length>10?30:34)+'px">'+q.이름+'</div><div class="작">'+q.작게+'</div></div>').join('')}
  ;[...m.querySelectorAll('.칸')].forEach((c,j)=>{const q=구간(p,0.06+j*0.08,0.26+j*0.08);c.style.opacity=Math.min(1,q*3);c.querySelector('.접시').style.transform=놓기(q)})}else m.style.opacity=0
 const e=$('끝');e.style.opacity=s.종류==='끝'?이즈(p*3):0;if(s.종류==='끝'){e.querySelector('.애').style.transform='scale('+(0.8+0.2*이즈(p*3))+')';e.querySelector('.말').style.transform='scale('+(0.6+0.4*이즈(구간(p,0.1,0.35)))+')'}
}
</script>`
await 굽기(html, 줄.총, `이번주한끼-식탁-${월}`, OUT)
