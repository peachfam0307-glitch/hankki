// 🐑 1월 「이번 주 한끼」 공통 틀 — 1/4 복주머니 편(창업자 「이 느낌으로 나머지」 2026-12-19)과 같은 글씨·색·접시
//   편마다 바뀌는 것 = 표지 그림 · 레시피가 «나오는 방식»(등장) · 끝 문구
//   ⛔ 새 그림 안 뽑는다(창업자 「너무 ai느낌안나게」) — 앱 새해 그림 ＋ CSS 로 그린 모양(냉장고 문·바구니·눈·창 불빛)만
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { 주목록, 굽기, 줄만들기, 폰트, 앱아이콘, 스티커, md, 스토어, 이즈JS, DATA } from '../12월/공통.mjs'
const 여기 = decodeURIComponent(new URL('.', import.meta.url).pathname)
export const 사진 = (k) => `data:image/png;base64,${readFileSync(join(DATA, `src/assets/stickers/photo/${k}.png`)).toString('base64')}`
export const 시즌 = (k) => 스티커(k)
// 앱 그림 아무거나(배포판 src/assets 아래 경로) — 냉장고 재료·장바구니 제품·주방 친구들
export const 자산 = (rel) => `data:image/${rel.endsWith('.webp') ? 'webp' : 'png'};base64,${readFileSync(join(DATA, 'src', 'assets', rel)).toString('base64')}`
const 마을 = `data:image/webp;base64,${readFileSync(join(DATA, 'src/assets/season/newyear-card-village.webp')).toString('base64')}`
export const C = { 바탕: '#eff1e5', 바탕2: '#e4e9da', 청자: '#3f6457', 청자연: '#8aa597', 빨: '#b8402f', 종이: '#fbfaf3', 잉크: '#2f2a24', 금: '#b89656' }

// 옵션: { 월, 이름, 갈래작(갈래 위 작은 글씨), 표지(HTML), 표지말(HTML), 등장('자석'|'바구니'|'불빛'), 배경더(HTML), 끝작, 끝말, 끝그림(스티커 키), 마을진하게 }
export async function 만들기(o) {
  const 월 = o.월, OUT = process.env.OUT || `/tmp/claude-0/이번주한끼-1월/${월}`
  const 목 = await 주목록(월)
  const 바탕글꼴 = readFileSync(join(여기, 'fonts-gowunbatang.css'), 'utf8')
  const 주차 = ['첫째', '둘째', '셋째', '넷째', '다섯째'][Math.floor((+월.slice(8, 10) - 1) / 7)]
  const 줄 = 줄만들기(), 편들 = []
  줄.넣기(2.8, '표지')
  for (const g of 목.묶음) {
    if (g.갈래 === '월요일 집밥' && 목.묶음.some((h) => h.갈래 === '한끼 레시피' && h.편.map((x) => x.이름).join() === g.편.map((x) => x.이름).join())) continue
    줄.넣기(1.1, '갈래', { 제목: g.갈래 })
    if (/이번 주 재료|특별한 한끼|한끼 레시피/.test(g.갈래)) g.편.forEach((p, i) => { 줄.넣기(1.5, '큰', { 편: p, 위: g.갈래, 번: `${String(i + 1).padStart(2, '0')} / ${String(g.편.length).padStart(2, '0')}` }); 편들.push(p) })
    else for (let i = 0; i < g.편.length; i += 6) { const 쪽 = g.편.slice(i, i + 6); 줄.넣기(1.2 + 쪽.length * 0.3, '모음', { 편들: 쪽, 위: g.갈래 }); 편들.push(...쪽) }
  }
  줄.넣기(3.6, '끝')
  console.log(`${월} · ${편들.length}편 · ${줄.총.toFixed(1)}초`)

  const html = `<!doctype html><meta charset="utf-8"><style>${폰트}${바탕글꼴}
*{margin:0;padding:0;box-sizing:border-box}
body{width:1080px;height:1920px;overflow:hidden;position:relative;font-family:'Gowun Batang',serif;color:${C.잉크};background:linear-gradient(${C.바탕2} 0,${C.바탕} 1100px)}
body:before{content:'';position:absolute;inset:0;background:repeating-linear-gradient(17deg,rgba(90,80,50,.022) 0 2px,transparent 2px 9px),repeating-linear-gradient(-23deg,rgba(90,80,50,.018) 0 1px,transparent 1px 13px)}
#마을{position:absolute;left:0;bottom:0;width:1080px;opacity:${o.마을진하게 ? 0.9 : 0.6};-webkit-mask-image:linear-gradient(transparent 0,#000 ${o.마을진하게 ? 18 : 38}%)}
.괘{position:absolute;left:90px;right:90px;height:0;border-top:1.5px solid ${C.청자연}}
#머리{position:absolute;left:0;right:0;top:118px;text-align:center}
#머리 .작{font-size:34px;letter-spacing:10px;color:${C.청자}}
#머리 .큰{font-size:112px;font-weight:700;margin-top:18px;letter-spacing:4px}
#머리 .낙{position:absolute;left:878px;top:150px;width:74px;height:74px;border:4px solid ${C.빨};border-radius:10px;color:${C.빨};font-size:30px;font-weight:700;line-height:30px;padding:3px 0;text-align:center;transform:rotate(6deg)}
#표{position:absolute;left:0;right:0;top:560px;height:900px}
#표 .말{position:absolute;left:0;right:0;top:600px;text-align:center;font-size:54px;color:${C.청자};letter-spacing:2px}
#표 .말 b{color:${C.빨};font-weight:700}
#갈래{position:absolute;left:0;right:0;top:700px;text-align:center;opacity:0}
#갈래 .작{font-size:34px;letter-spacing:12px;color:${C.빨}}
#갈래 .큰{font-size:96px;font-weight:700;margin-top:34px;line-height:1.2;white-space:pre-line}
#갈래 .선{width:120px;height:0;border-top:2px solid ${C.청자연};margin:44px auto 0}
.접시{position:absolute;border-radius:50%;background:radial-gradient(circle at 50% 42%,${C.종이} 0 66%,#f1efe4 67% 100%);box-shadow:0 30px 60px rgba(60,50,30,.16),inset 0 0 0 2px rgba(184,150,86,.35)}
.접시 img{position:absolute;left:50%;top:50%;object-fit:contain;transform:translate(-50%,-50%)}
#큰{position:absolute;left:0;right:0;top:470px;height:1250px;opacity:0}
#큰 .위{text-align:center;font-size:40px;letter-spacing:8px;color:${C.빨}}
#큰 .번{text-align:center;font-size:30px;letter-spacing:6px;color:${C.청자연};margin-top:12px}
#큰 .접시{left:160px;top:150px;width:760px;height:760px}
#큰 .접시 img{width:600px;height:560px}
#큰 .이름{position:absolute;left:60px;right:60px;top:960px;text-align:center;font-size:72px;font-weight:700;line-height:1.15}
#모음{position:absolute;left:40px;right:40px;top:450px;height:1300px;opacity:0}
#모음 .위{text-align:center;font-size:40px;letter-spacing:8px;color:${C.빨}}
#모음 .칸{position:absolute;width:480px;height:420px}
#모음 .칸 .접시{left:75px;top:0;width:330px;height:330px;box-shadow:0 16px 30px rgba(60,50,30,.14),inset 0 0 0 2px rgba(184,150,86,.3)}
#모음 .칸 .접시 img{width:270px;height:250px}
#모음 .칸 .이름{position:absolute;left:0;right:0;top:344px;text-align:center;font-size:34px;font-weight:700;line-height:1.1}
#모음 .칸 .작{position:absolute;left:0;right:0;top:390px;text-align:center;font-size:24px;letter-spacing:3px;color:${C.청자}}
/* 자석 = 접시 위에 꽂히는 둥근 자석 */
.자{position:absolute;left:50%;top:-6px;width:56px;height:56px;margin-left:-28px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#e6735f,${C.빨} 60%,#8f2e22);box-shadow:0 6px 10px rgba(0,0,0,.25);opacity:0}
.칸 .자{width:34px;height:34px;margin-left:-17px;top:-4px}
#끝{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;opacity:0;text-align:center;background:${C.바탕}}
#끝 .작1{font-size:34px;letter-spacing:12px;color:${C.빨}}
#끝 .말{font-size:92px;font-weight:700;margin-top:24px}
#끝 img.애{width:640px;margin:30px 0 40px}
#끝 img.앱{width:180px;height:180px;border-radius:42px;box-shadow:0 12px 30px rgba(0,0,0,.16)}
#끝 .큰{font-size:66px;font-weight:700;margin-top:28px}#끝 .작{font-size:38px;color:${C.청자};margin-top:10px}#끝 .스{font-size:32px;margin-top:24px;letter-spacing:4px;color:${C.청자연}}
${o.css || ''}
</style>
${o.배경더 || ''}
<img id="마을" src="${마을}" style="${o.마을 === false ? 'display:none' : ''}">
<div id="머리"><div class="작">${md(월)} – ${md(목.일)} · 1월 ${주차} 주</div><div class="큰">이번 주 한끼</div><div class="낙">한<br>끼</div></div>
<div class="괘" id="괘1" style="top:330px"></div>
<div id="표">${o.표지}<div class="말">${o.표지말(목.레시피수)}</div></div>
<div id="갈래"><div class="작">${o.갈래작}</div><div class="큰"></div><div class="선"></div></div>
<div id="큰"><div class="위"></div><div class="번"></div><div class="접시"><img><div class="자"></div></div><div class="이름"></div></div>
<div id="모음"></div>
<div id="끝"><div class="작1">${o.끝작}</div><div class="말">${o.끝말}</div><img class="애" src="${o.끝그림.startsWith('data:') ? o.끝그림 : 스티커(o.끝그림)}"><img class="앱" src="${앱아이콘}"><div class="큰">한끼 레시피북</div><div class="작">매주 새 레시피가 열려요</div><div class="스">${스토어}</div></div>
<script>${이즈JS}
const 등장='${o.등장}'
const 장면=${JSON.stringify(줄.장면.map((s) => ({ ...s, 편: s.편 ? { 이름: s.편.이름, i: 편들.indexOf(s.편) } : undefined, 편들: s.편들 ? s.편들.map((p) => ({ 이름: p.이름, 작게: p.작게 || '', i: 편들.indexOf(p) })) : undefined })))}
const 그림=${JSON.stringify(편들.map((p) => p.src))}
// 등장 방식 — q = 0→1
const 놓기=(el,q,작)=>{const a=이즈(q)
 if(등장==='자석'){ // 옆에서 미끄러져 와 문에 «착» 붙는다(살짝 기울었다 바로)
  const 넘=Math.sin(Math.min(1,q*1.4)*Math.PI)*0.06
  el.style.transform='translateX('+((1-a)*(작?400:700))+'px) rotate('+((1-a)*14-4*넘*10)+'deg) scale('+(1+넘)+')';el.style.opacity=Math.min(1,q*3)
  const 자=el.querySelector('.자');if(자){자.style.opacity=구간(q,0.6,0.75);자.style.transform='scale('+(1.6-0.6*이즈(구간(q,0.6,0.8)))+')'}}
 else if(등장==='바구니'){ // 위에서 떨어져 «통» 튀고 앉는다
  const 튀=q<0.7?0:Math.sin((q-0.7)/0.3*Math.PI)*0.06
  el.style.transform='translateY('+(-(1-a)*(작?500:900))+'px) scale('+(1+튀)+','+(1-튀)+')';el.style.opacity=Math.min(1,q*4)}
 else { // 불빛 — 창에 불이 켜지듯 빛이 번진 뒤 접시가 드러난다
  el.style.transform='scale('+(0.92+0.08*a)+')';el.style.opacity=a;el.style.filter='brightness('+(1+0.6*(1-a))+') blur('+(8*(1-a))+'px)'}}
window.render=(t)=>{
 const s=장면.find(x=>t>=x.s&&t<x.s+x.d)||장면[장면.length-1],p=(t-s.s)/s.d
 const 표=s.종류==='표지',끝=s.종류==='끝'
 $('표').style.opacity=표?이즈(p*4)*(1-구간(p,0.9,1)):0
 if(표&&window.표움직임)window.표움직임(p)
 if(window.늘움직임)window.늘움직임(t,끝)
 $('머리').style.opacity=끝?0:(표?이즈(p*3):1);$('괘1').style.opacity=끝?0:(표?이즈(구간(p,0.1,0.4)):1)
 // ✂️ 첫 화면(표지)에서만 제목을 150 내린다 — 인스타 프로필은 위 240을 잘라 보여준다(창업자 2026-12-29 「릴스제목이 다 잘려서 보여」)
 const 내림='translateY('+(표?150*(1-이즈(구간(p,0.88,1))):0)+'px)';$('머리').style.transform=내림;$('괘1').style.transform=내림
 const 낙=$('머리').querySelector('.낙');낙.style.transform='rotate(6deg) scale('+(표?(1.6-0.6*이즈(구간(p,0.3,0.5))):1)+')';낙.style.opacity=표?이즈(구간(p,0.3,0.45)):1
 $('마을').style.opacity=끝?0:${o.마을 === false ? 0 : o.마을진하게 ? 0.9 : 0.6}
 const g=$('갈래');if(s.종류==='갈래'){g.style.opacity=이즈(p*4)*(1-구간(p,0.85,1));g.style.transform='translateY('+(24*(1-이즈(p*4)))+'px)';g.children[1].textContent=s.제목.replace(' · ','\\n')}else g.style.opacity=0
 const k=$('큰');if(s.종류==='큰'){k.style.opacity=이즈(p*6)*(1-구간(p,0.88,1))
  if(k.dataset.s!=String(s.s)){k.dataset.s=String(s.s);k.querySelector('.위').textContent=s.위;k.querySelector('.접시 img').src=그림[s.편.i];k.querySelector('.이름').textContent=s.편.이름;k.querySelector('.이름').style.fontSize=(s.편.이름.length>12?54:72)+'px';k.querySelector('.번').textContent=s.번;k.querySelector('.자').style.display=등장==='자석'?'block':'none'}
  놓기(k.querySelector('.접시'),구간(p,0.02,0.4),false);k.querySelector('.이름').style.opacity=구간(p,0.3,0.5)}else k.style.opacity=0
 const m=$('모음');if(s.종류==='모음'){m.style.opacity=이즈(p*6)*(1-구간(p,0.9,1))
  if(m.dataset.s!=String(s.s)){m.dataset.s=String(s.s);m.innerHTML='<div class="위">'+s.위+'</div>'+s.편들.map((q,j)=>'<div class="칸" style="left:'+((j%2)*520)+'px;top:'+(100+Math.floor(j/2)*430)+'px"><div class="접시"><img src="'+그림[q.i]+'">'+(등장==='자석'?'<div class="자"></div>':'')+'</div><div class="이름" style="font-size:'+(q.이름.length>13?26:q.이름.length>10?30:34)+'px">'+q.이름+'</div><div class="작">'+q.작게+'</div></div>').join('')}
  ;[...m.querySelectorAll('.칸')].forEach((c,j)=>{const q=구간(p,0.06+j*0.08,0.3+j*0.08);놓기(c.querySelector('.접시'),q,true);c.querySelector('.이름').style.opacity=구간(q,0.5,0.9);c.querySelector('.작').style.opacity=구간(q,0.5,0.9)})}else m.style.opacity=0
 const e=$('끝');e.style.opacity=끝?이즈(p*3):0;if(끝){e.querySelector('.애').style.transform='scale('+(0.85+0.15*이즈(p*3))+')';e.querySelector('.말').style.transform='translateY('+(30*(1-이즈(구간(p,0.05,0.3))))+'px)'}
}
${o.js || ''}
</script>`
  await 굽기(html, 줄.총, `이번주한끼-${o.이름}-${월}`, OUT)
}
