// 🎆 12월 4편 = 새해 카운트다운 — 남은 편 수가 하나씩 줄어들고 0이 되면 불꽃과 「새해 복 많이 받으세요」 (창업자 2026-12-03 「좋아」 · 계획 4편 중 4)
//   큰 카드 = 이번 주 재료 · 한끼 레시피(하나씩) · 6칸 = 수·금 새 레시피·장바구니 · 끝 = 한복 꼬르곰·펭펭 세배
// 실행: node design/promo/이번주한끼/12월/릴스-카운트다운.mjs 2026-12-28   (PREVIEW=2,8,15 면 그 장면만 png)
import { 주목록, 굽기, 줄만들기, 폰트, 앱아이콘, 스티커, md, 스토어, 이즈JS } from './공통.mjs'
const 월 = process.argv[2] || '2026-12-28'
const OUT = process.env.OUT || `/tmp/claude-0/이번주한끼-12월/${월}`
const 목 = await 주목록(월)

const 줄 = 줄만들기()
const 편들 = []
줄.넣기(2.6, '표지')
for (const g of 목.묶음) {
  if (g.갈래 === '월요일 집밥' && 목.묶음.some((h) => h.갈래 === '한끼 레시피' && h.편.map((x) => x.이름).join() === g.편.map((x) => x.이름).join())) continue
  줄.넣기(1.0, '갈래', { 제목: g.갈래 })
  const 크게 = /이번 주 재료|특별한 한끼|한끼 레시피/.test(g.갈래)
  if (크게) g.편.forEach((p, i) => { 줄.넣기(1.4, '큰카드', { 편: p, 위: g.갈래, 번: `${i + 1} / ${g.편.length}` }); 편들.push(p) })
  else for (let i = 0; i < g.편.length; i += 6) { const 쪽 = g.편.slice(i, i + 6); 줄.넣기(1.1 + 쪽.length * 0.3, '모음', { 편들: 쪽, 위: g.갈래 }); 편들.push(...쪽) }
}
줄.넣기(4.0, '끝')
const 총편 = 편들.length
// 남은 수 = 그 장면이 끝나면 몇 편 남나(카운터가 장면 안에서 줄어든다)
{ let 본 = 0; for (const s of 줄.장면) { s.앞 = 총편 - 본; if (s.종류 === '큰카드') 본 += 1; if (s.종류 === '모음') 본 += s.편들.length; s.뒤 = 총편 - 본 } }
console.log(`${월} · ${총편}편 · ${줄.총.toFixed(1)}초`)

const C = { 밤: '#0E1330', 밤2: '#1E2457', 금: '#F2C76B', 금2: '#C9993F', 크림: '#FFF8EC', 잉크: '#3A2A22', 빨: '#D2453A' }
const 별 = Array.from({ length: 60 }, (_, i) => ({ x: (i * 431) % 1080, y: (i * 557) % 1300, r: 1.5 + (i % 3), p: i * 0.7 }))
const 불꽃 = [{ x: 260, y: 520, c: '#F2C76B', t: 0.15 }, { x: 800, y: 420, c: '#FF7A6B', t: 0.25 }, { x: 540, y: 300, c: '#9BD7FF', t: 0.35 }, { x: 180, y: 260, c: '#FFB3D9', t: 0.45 }, { x: 900, y: 700, c: '#B8F08A', t: 0.55 }]

const html = `<!doctype html><meta charset="utf-8"><style>${폰트}
*{margin:0;padding:0;box-sizing:border-box}
body{width:1080px;height:1920px;overflow:hidden;position:relative;font-family:'Jua',sans-serif;color:${C.크림};background:radial-gradient(ellipse at 50% 110%,#3B2E6E 0,${C.밤2} 45%,${C.밤} 100%)}
.별{position:absolute;border-radius:50%;background:#fff}
#머리{position:absolute;left:0;right:0;top:100px;text-align:center}
#머리 .작{font-size:42px;color:${C.금}}#머리 .큰{font-size:100px;margin-top:4px}
#판{position:absolute;left:50%;top:330px;transform:translateX(-50%);display:flex;align-items:center;gap:22px}
#판 .글{font-size:40px;color:${C.금}}
.칸{width:150px;height:190px;border-radius:20px;background:linear-gradient(#2B2F5C 0 49%,#161A3D 51%);box-shadow:0 10px 24px rgba(0,0,0,.5),inset 0 0 0 3px ${C.금2};display:flex;align-items:center;justify-content:center;font-size:140px;color:${C.크림};position:relative;overflow:hidden}
.칸::after{content:'';position:absolute;left:0;right:0;top:50%;height:4px;background:${C.밤}}
#표{position:absolute;left:0;right:0;top:620px;text-align:center}
#표 img{width:560px}#표 .말{font-size:64px;margin-top:30px;color:${C.금}}
#갈래{position:absolute;left:110px;right:110px;top:800px;height:300px;border-radius:40px;background:${C.크림};border:8px solid ${C.금};display:flex;flex-direction:column;align-items:center;justify-content:center;opacity:0;text-align:center;color:${C.잉크}}
#갈래 .작{font-size:40px;color:${C.금2}}#갈래 .큰{font-size:72px;color:${C.빨};margin-top:10px;padding:0 30px;line-height:1.15;white-space:pre-line}
#큰{position:absolute;left:120px;right:120px;top:600px;height:1080px;border-radius:44px;background:${C.크림};border:10px solid ${C.금};opacity:0;color:${C.잉크};text-align:center;box-shadow:0 30px 60px rgba(0,0,0,.45)}
#큰 .위{margin-top:50px;font-size:40px;color:${C.금2}}#큰 .번{font-size:30px;color:#B9A58C;margin-top:8px}
#큰 img{width:700px;height:560px;object-fit:contain;margin-top:40px}
#큰 .이름{font-size:64px;padding:20px 40px 0;line-height:1.1}
#모음{position:absolute;left:50px;right:50px;top:650px;height:1300px;opacity:0}
#모음 .칸2{position:absolute;width:478px;height:385px;border-radius:28px;background:${C.크림};border:6px solid ${C.금};color:${C.잉크};overflow:hidden}
#모음 .칸2 img{position:absolute;left:50%;top:18px;transform:translateX(-50%);height:240px;max-width:420px;object-fit:contain}
#모음 .칸2 .이름{position:absolute;left:10px;right:10px;bottom:52px;text-align:center;font-size:36px;line-height:1.05}
#모음 .칸2 .작{position:absolute;left:0;right:0;bottom:12px;text-align:center;font-size:26px;color:${C.금2}}
#모음 .위{margin:0 auto 0;width:max-content;padding:12px 40px;border-radius:999px;background:${C.금};font-size:44px;color:${C.잉크};position:absolute;left:50%;top:-74px;transform:translateX(-50%)}
#끝{position:absolute;inset:0;opacity:0;text-align:center}
#끝 .년{position:absolute;left:0;right:0;top:250px;font-size:230px;color:${C.금};text-shadow:0 0 40px rgba(242,199,107,.6)}
#끝 .말{position:absolute;left:0;right:0;top:530px;font-size:86px}
#끝 img.애{position:absolute;left:50%;top:700px;width:620px;transform:translateX(-50%)}
#끝 .아래{position:absolute;left:0;right:0;top:1330px;display:flex;flex-direction:column;align-items:center}
#끝 img.앱{width:180px;height:180px;border-radius:42px;box-shadow:0 12px 30px rgba(0,0,0,.4)}
#끝 .앱이름{font-size:70px;margin-top:20px}#끝 .작{font-size:42px;color:${C.금};margin-top:8px}#끝 .스{font-size:36px;margin-top:22px;opacity:.85}
.불{position:absolute;width:0;height:0}
.불 i{position:absolute;width:16px;height:16px;border-radius:50%;margin:-8px 0 0 -8px}
</style>
<div id="별들">${별.map((s, i) => `<div class="별" id="별${i}" style="left:${s.x}px;top:${s.y}px;width:${s.r * 2}px;height:${s.r * 2}px"></div>`).join('')}</div>
<div id="머리"><div class="작">${md(월)} – ${md(목.일)} · ${목.레시피수}가지 레시피</div><div class="큰">이번 주 한끼</div></div>
<div id="판"><div class="칸" id="십">0</div><div class="칸" id="일">0</div><div class="글">편 남았어요</div></div>
<div id="표"><img src="${스티커('duo301')}"><div class="말">새해까지 함께 세어 볼까요?</div></div>
<div id="갈래"><div class="작">새해 카운트다운</div><div class="큰"></div></div>
<div id="큰"><div class="위"></div><div class="번"></div><img><div class="이름"></div></div>
<div id="모음"></div>
<div id="끝">${불꽃.map((f, i) => `<div class="불" id="불${i}" style="left:${f.x}px;top:${f.y}px">${Array.from({ length: 24 }, () => `<i style="background:${f.c};box-shadow:0 0 12px ${f.c}"></i>`).join('')}</div>`).join('')}
<div class="년">2027</div><div class="말">새해 복 많이 받으세요!</div><img class="애" src="${스티커('duo101')}">
<div class="아래"><img class="앱" src="${앱아이콘}"><div class="앱이름">한끼 레시피북</div><div class="작">새해에도 매주 새 레시피가 열려요</div><div class="스">${스토어}</div></div></div>
<script>${이즈JS}
const 장면=${JSON.stringify(줄.장면.map((s) => ({ ...s, 편: s.편 ? { 이름: s.편.이름, i: 편들.indexOf(s.편) } : undefined, 편들: s.편들 ? s.편들.map((p) => ({ 이름: p.이름, 작게: p.작게 || '', i: 편들.indexOf(p) })) : undefined })))}
const 그림=${JSON.stringify(편들.map((p) => p.src))}
const 별=${JSON.stringify(별)},불꽃=${JSON.stringify(불꽃)},총=${총편}
let 앞값=-1
const 세기=(n,t)=>{const 십=$('십'),일=$('일');십.textContent=Math.floor(n/10);일.textContent=n%10
 // 숫자가 바뀌면 살짝 접히는 느낌
 if(n!==앞값){앞값=n;일.dataset.t=String(t)};const d=t-(+일.dataset.t||0);일.style.transform='scaleY('+(d<0.18?Math.abs(Math.cos(d/0.18*Math.PI)):1)+')'}
window.render=(t)=>{
 const s=장면.find(x=>t>=x.s&&t<x.s+x.d)||장면[장면.length-1],p=(t-s.s)/s.d
 별.forEach((b,i)=>{$('별'+i).style.opacity=0.35+0.65*Math.abs(Math.sin(t*1.6+b.p))})
 const 끝=s.종류==='끝'
 $('머리').style.opacity=끝?0:(s.종류==='표지'?이즈(p*3):1);$('판').style.opacity=끝?1-이즈(p*6):(s.종류==='표지'?이즈(구간(p,0.1,0.4)):1)
 // 카운터 = 큰카드는 장면 중간에 한 칸 · 모음은 칸이 놓일 때마다 한 칸씩
 let n=s.앞;if(s.종류==='큰카드'&&p>0.3)n=s.뒤;if(s.종류==='모음'){n=s.앞-s.편들.filter((q,j)=>p>0.1+j*0.08+0.12).length};if(끝)n=0
 세기(Math.max(0,n),t)
 $('표').style.opacity=s.종류==='표지'?이즈(구간(p,0.3,0.6)):0
 const g=$('갈래');if(s.종류==='갈래'){g.style.opacity=이즈(p*4)*(1-구간(p,0.85,1));g.style.transform='scale('+(0.85+0.15*이즈(p*4))+')';g.children[1].textContent=s.제목.replace(' · ','\\n')}else g.style.opacity=0
 const k=$('큰');if(s.종류==='큰카드'){const 들=이즈(구간(p,0,0.22)),나=구간(p,0.88,1)
  k.style.opacity=Math.min(1,들*1.4)*(1-나);k.style.transform='perspective(1400px) rotateY('+(90*(1-들))+'deg) translateY('+(-40*나)+'px)'
  if(k.dataset.s!=String(s.s)){k.dataset.s=String(s.s);k.querySelector('.위').textContent=s.위;k.querySelector('img').src=그림[s.편.i];k.querySelector('.이름').textContent=s.편.이름;k.querySelector('.이름').style.fontSize=(s.편.이름.length>12?50:64)+'px';k.querySelector('.번').textContent=s.번}}else k.style.opacity=0
 const m=$('모음');if(s.종류==='모음'){m.style.opacity=이즈(p*6)*(1-구간(p,0.9,1))
  if(m.dataset.s!=String(s.s)){m.dataset.s=String(s.s);m.innerHTML='<div class="위">'+s.위+'</div>'+s.편들.map((q,j)=>'<div class="칸2" style="left:'+(j===s.편들.length-1&&j%2===0?251:(j%2)*502)+'px;top:'+(Math.floor(j/2)*405)+'px"><img src="'+그림[q.i]+'"><div class="이름" style="font-size:'+(q.이름.length>13?28:q.이름.length>10?32:36)+'px">'+q.이름+'</div><div class="작">'+q.작게+'</div></div>').join('')}
  ;[...m.querySelectorAll('.칸2')].forEach((c,j)=>{const q=이즈(구간(p,0.1+j*0.08,0.3+j*0.08));c.style.opacity=q;c.style.transform='perspective(1000px) rotateX('+(80*(1-q))+'deg)'})}else m.style.opacity=0
 const e=$('끝');e.style.opacity=끝?이즈(p*4):0
 if(끝){e.querySelector('.년').style.transform='scale('+(0.5+0.5*이즈(구간(p,0.05,0.25)))+')';e.querySelector('.애').style.opacity=구간(p,0.2,0.35)
  불꽃.forEach((f,i)=>{const q=(구간(p,f.t,f.t+0.3)+구간(p,f.t+0.4,f.t+0.7))%1||(p>f.t+0.7?0:구간(p,f.t,f.t+0.3));[...$('불'+i).children].forEach((d,j)=>{const a=j/24*Math.PI*2,r=260*이즈(q);d.style.transform='translate('+(Math.cos(a)*r)+'px,'+(Math.sin(a)*r+60*q*q)+'px)';d.style.opacity=q>0&&q<1?1-q*q:0})})}
}
</script>`
await 굽기(html, 줄.총, `이번주한끼-카운트다운-${월}`, OUT)
