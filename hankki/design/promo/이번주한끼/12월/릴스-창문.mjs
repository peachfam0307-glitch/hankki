// ❄️ 12월 2편 = 눈 오는 창문 — 성에 낀 유리를 손으로 닦으면 그 주 레시피가 보인다 (창업자 2026-12-03 「좋아」 · 계획 4편 중 2)
//   큰 창 = 이번 주 재료 · 한끼 레시피(하나씩) · 작은 창 6칸 = 수·금 새 레시피·장바구니
// 실행: node design/promo/이번주한끼/12월/릴스-창문.mjs 2026-12-14   (PREVIEW=2,8,15 면 그 장면만 png)
import { 주목록, 굽기, 줄만들기, 폰트, 앱아이콘, 스티커, md, 스토어, 이즈JS } from './공통.mjs'
const 월 = process.argv[2] || '2026-12-14'
const OUT = process.env.OUT || `/tmp/claude-0/이번주한끼-12월/${월}`
const 목 = await 주목록(월)

const 줄 = 줄만들기()
const 편들 = []
줄.넣기(2.6, '표지')
for (const g of 목.묶음) {
  if (g.갈래 === '월요일 집밥' && 목.묶음.some((h) => h.갈래 === '한끼 레시피' && h.편.map((x) => x.이름).join() === g.편.map((x) => x.이름).join())) continue
  줄.넣기(1.0, '갈래', { 제목: g.갈래 })
  const 크게 = /이번 주 재료|특별한 한끼|한끼 레시피/.test(g.갈래)
  if (크게) g.편.forEach((p, i) => { 줄.넣기(1.4, '큰창', { 편: p, 위: g.갈래, 번: `${i + 1} / ${g.편.length}` }); 편들.push(p) })
  else for (let i = 0; i < g.편.length; i += 6) { const 쪽 = g.편.slice(i, i + 6); 줄.넣기(1.1 + 쪽.length * 0.3, '모음', { 편들: 쪽, 위: g.갈래 }); 편들.push(...쪽) }
}
줄.넣기(3.4, '끝')
console.log(`${월} · ${편들.length}편 · ${줄.총.toFixed(1)}초`)

const C = { 밤: '#17223B', 밤2: '#24345A', 틀: '#7B4F2E', 틀2: '#9A6A42', 빛: '#FFD9A0', 잉크: '#3A2A22', 글: '#F4F1EA', 금: '#E9C27A' }
// 눈송이 — 정해진 자리(매 판 같은 값 · 흔들림 0)
const 눈 = Array.from({ length: 70 }, (_, i) => ({ x: (i * 397) % 1080, y: (i * 613) % 1920, r: 3 + (i % 4) * 2, v: 60 + (i % 5) * 25 }))

const html = `<!doctype html><meta charset="utf-8"><style>${폰트}
*{margin:0;padding:0;box-sizing:border-box}
body{width:1080px;height:1920px;overflow:hidden;position:relative;font-family:'Jua',sans-serif;color:${C.글};background:linear-gradient(${C.밤},${C.밤2} 70%,#2E4170)}
.눈{position:absolute;border-radius:50%;background:#fff;opacity:.85}
#바닥{position:absolute;left:0;right:0;bottom:0;height:170px;background:#EEF3FA;border-radius:60% 60% 0 0/40px 40px 0 0}
#머리{position:absolute;left:0;right:0;top:110px;text-align:center}
#머리 .작{font-size:44px;color:${C.금}}#머리 .큰{font-size:104px;margin-top:6px;text-shadow:0 6px 0 rgba(0,0,0,.25)}
#창{position:absolute;left:110px;top:420px;width:860px;height:1100px;border-radius:430px 430px 26px 26px;background:${C.틀};padding:34px;box-shadow:0 30px 60px rgba(0,0,0,.35)}
#창 .유리{position:absolute;inset:34px;border-radius:400px 400px 12px 12px;overflow:hidden;background:radial-gradient(circle at 50% 70%,${C.빛},#F3B56C 60%,#C9814A)}
#창 .살{position:absolute;background:${C.틀2}}
#창 .서{position:absolute;inset:0;backdrop-filter:blur(16px) saturate(.8) brightness(1.08);background:radial-gradient(ellipse at 50% 45%,rgba(240,246,252,.12) 0,rgba(240,246,252,.25) 55%,rgba(250,252,255,.5) 100%);box-shadow:inset 0 0 50px rgba(255,255,255,.45)}
#창 .턱{position:absolute;left:-40px;right:-40px;bottom:-40px;height:60px;border-radius:14px;background:${C.틀2}}
.장식{position:absolute}
#덮{position:absolute;inset:0;background:rgba(10,16,32,.5);opacity:0}
#갈래{position:absolute;left:100px;right:100px;top:780px;height:280px;border-radius:40px;background:rgba(236,243,252,.96);display:flex;flex-direction:column;align-items:center;justify-content:center;opacity:0;text-align:center;color:${C.잉크}}
#갈래 .작{font-size:40px;color:#4D6A99}#갈래 .큰{font-size:72px;color:#C8432F;margin-top:10px;padding:0 30px;line-height:1.15;white-space:pre-line}
#큰{position:absolute;left:150px;top:540px;width:780px;height:940px;border-radius:390px 390px 30px 30px;background:${C.틀};padding:26px;opacity:0}
#큰 .안{position:relative;width:100%;height:100%;border-radius:370px 370px 14px 14px;overflow:hidden;background:#FFFBF4;display:flex;flex-direction:column;align-items:center}
#큰 .위{margin-top:170px;font-size:36px;color:#4D6A99}#큰 img{width:600px;height:470px;object-fit:contain;margin-top:6px}
#큰 .이름{font-size:62px;color:${C.잉크};padding:0 30px;text-align:center;line-height:1.1}#큰 .번{position:absolute;left:0;right:0;top:110px;text-align:center;font-size:30px;color:#B9A58C}
#큰 .서{position:absolute;inset:0;backdrop-filter:blur(16px) saturate(.8) brightness(1.08);background:radial-gradient(ellipse at 50% 45%,rgba(240,246,252,.12) 0,rgba(240,246,252,.25) 55%,rgba(250,252,255,.5) 100%);box-shadow:inset 0 0 50px rgba(255,255,255,.45)}
#모음{position:absolute;left:60px;right:60px;top:430px;height:1200px;opacity:0}
#모음 .위{margin:0 auto;width:max-content;padding:14px 44px;border-radius:999px;background:rgba(236,243,252,.96);font-size:46px;color:#C8432F}
#모음 .칸{position:absolute;width:465px;height:340px;border-radius:22px;background:#FFFBF4;border:14px solid ${C.틀};overflow:hidden}
#모음 .칸 img{position:absolute;left:50%;top:16px;transform:translateX(-50%);height:200px;max-width:390px;object-fit:contain}
#모음 .칸 .이름{position:absolute;left:10px;right:10px;bottom:42px;text-align:center;font-size:36px;line-height:1.05;color:${C.잉크}}
#모음 .칸 .작{position:absolute;left:0;right:0;bottom:8px;text-align:center;font-size:26px;color:#4D6A99}
#모음 .칸 .서{position:absolute;inset:0;backdrop-filter:blur(16px) saturate(.8) brightness(1.08);background:radial-gradient(ellipse at 50% 45%,rgba(240,246,252,.12) 0,rgba(240,246,252,.25) 55%,rgba(250,252,255,.5) 100%);box-shadow:inset 0 0 50px rgba(255,255,255,.45)}
#끝{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;opacity:0;text-align:center;background:linear-gradient(${C.밤},${C.밤2})}
#끝 img.앱{width:260px;height:260px;border-radius:58px;box-shadow:0 16px 40px rgba(0,0,0,.35)}
#끝 .큰{font-size:92px;margin-top:40px}#끝 .작{font-size:48px;color:${C.금};margin-top:16px}#끝 .스{font-size:40px;margin-top:40px;opacity:.9}
#끝 img.애{width:420px;margin-top:40px}
</style>
<div id="눈들">${눈.map((n, i) => `<div class="눈" id="눈${i}" style="width:${n.r * 2}px;height:${n.r * 2}px"></div>`).join('')}</div>
<div id="바닥"></div>
<div id="머리"><div class="작">${md(월)} – ${md(목.일)} · ${목.레시피수}가지 레시피</div><div class="큰">이번 주 한끼</div></div>
<div id="창"><div class="유리"><div class="살" style="left:50%;top:0;bottom:0;width:22px;margin-left:-11px"></div><div class="살" style="left:0;right:0;top:52%;height:22px"></div><div class="서" id="창서리"></div></div><div class="턱"></div></div>
<img class="장식" src="${스티커('xk_n05_02')}" style="left:640px;top:1380px;width:300px">
<img class="장식" src="${스티커('xg07')}" style="left:60px;top:330px;width:120px">
<img class="장식" src="${스티커('xg07')}" style="left:900px;top:300px;width:100px">
<div id="덮"></div>
<div id="갈래"><div class="작">이번 주 한끼</div><div class="큰"></div></div>
<div id="큰"><div class="안"><div class="번"></div><div class="위"></div><img><div class="이름"></div><div class="서"></div></div></div>
<div id="모음"></div>
<div id="끝"><img class="앱" src="${앱아이콘}"><div class="큰">한끼 레시피북</div><div class="작">매주 새 레시피가 열려요</div><div class="스">${스토어}</div><img class="애" src="${스티커('xk_c02_03')}"></div>
<script>${이즈JS}
const 장면=${JSON.stringify(줄.장면.map((s) => ({ ...s, 편: s.편 ? { 이름: s.편.이름, i: 편들.indexOf(s.편) } : undefined, 편들: s.편들 ? s.편들.map((p) => ({ 이름: p.이름, 작게: p.작게 || '', i: 편들.indexOf(p) })) : undefined })))}
const 그림=${JSON.stringify(편들.map((p) => p.src))}
const 눈=${JSON.stringify(눈)}
// 손으로 닦은 자국 = 지그재그로 지나가는 동그라미들(마스크)
const 닦기=(el,q,w,h)=>{if(q<=0){el.style.webkitMaskImage='none';el.style.opacity=1;return}if(q>=1){el.style.opacity=0;return}el.style.opacity=1
 const n=14,구멍=[];for(let k=0;k<n*q;k++){const a=k/n,x=(a*5%1<.5?a*5%1*2:2-a*5%1*2)*w,y=a*h;구멍.push('radial-gradient(circle at '+x.toFixed(0)+'px '+y.toFixed(0)+'px,transparent 0,transparent '+(w*0.22).toFixed(0)+'px,#000 '+(w*0.3).toFixed(0)+'px)')}
 if(!구멍.length){el.style.webkitMaskImage='none';return}
 const m=구멍.join(',');el.style.webkitMaskImage=m;el.style.webkitMaskComposite='source-in';el.style.maskComposite='intersect'}
window.render=(t)=>{
 const s=장면.find(x=>t>=x.s&&t<x.s+x.d)||장면[장면.length-1],p=(t-s.s)/s.d
 눈.forEach((n,i)=>{const e=$('눈'+i);e.style.left=(n.x+Math.sin(t*1.3+i)*18)+'px';e.style.top=((n.y+t*n.v)%1960-20)+'px'})
 // 표지 = 큰 창의 서리가 닦이며 불빛이 보인다
 const 창서리=$('창서리');if(s.종류==='표지')닦기(창서리,구간(p,0.25,0.95),792,1032);else 창서리.style.opacity=0
 $('머리').style.opacity=s.종류==='표지'?이즈(p*3):1
 $('덮').style.opacity=['갈래','큰창','모음'].includes(s.종류)?Math.min(1,이즈(p*5)):0
 const g=$('갈래');if(s.종류==='갈래'){g.style.opacity=이즈(p*4)*(1-구간(p,0.85,1));g.style.transform='scale('+(0.85+0.15*이즈(p*4))+')';g.children[1].textContent=s.제목.replace(' · ','\\n')}else g.style.opacity=0
 const k=$('큰');if(s.종류==='큰창'){const 들=이즈(구간(p,0,0.16)),나=구간(p,0.88,1)
  k.style.opacity=들*(1-나);k.style.transform='translateY('+(60*(1-들)-40*나)+'px)'
  if(k.dataset.s!=String(s.s)){k.dataset.s=String(s.s);k.querySelector('.위').textContent=s.위;k.querySelector('img').src=그림[s.편.i];k.querySelector('.이름').textContent=s.편.이름;k.querySelector('.번').textContent=s.번}
  닦기(k.querySelector('.서'),구간(p,0.12,0.5),728,888)}else k.style.opacity=0
 const m=$('모음');if(s.종류==='모음'){m.style.opacity=이즈(p*6)*(1-구간(p,0.9,1))
  if(m.dataset.s!=String(s.s)){m.dataset.s=String(s.s);m.innerHTML='<div class="위">'+s.위+'</div>'+s.편들.map((q,j)=>'<div class="칸" style="left:'+((j%2)*495)+'px;top:'+(100+Math.floor(j/2)*370)+'px"><img src="'+그림[q.i]+'"><div class="이름" style="font-size:'+(q.이름.length>13?28:q.이름.length>10?32:36)+'px">'+q.이름+'</div><div class="작">'+q.작게+'</div><div class="서"></div></div>').join('')}
  ;[...m.querySelectorAll('.칸')].forEach((c,j)=>닦기(c.querySelector('.서'),구간(p,0.1+j*0.08,0.34+j*0.08),437,312))}else m.style.opacity=0
 const e=$('끝');e.style.opacity=s.종류==='끝'?이즈(p*3):0;if(s.종류==='끝')e.querySelector('.앱').style.transform='scale('+(0.7+0.3*이즈(p*3))+')'
}
</script>`
await 굽기(html, 줄.총, `이번주한끼-창문-${월}`, OUT)
