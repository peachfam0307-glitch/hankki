// 🎄 12월 1편 = 어드벤트 캘린더 — 달력 칸이 하나씩 열리며 그 주 레시피가 나온다 (창업자 2026-12-03 「좋아」)
//   큰 칸 = 이번 주 재료 · 한끼 레시피(하나씩 크게) · 모음 = 수·금 새 레시피·장바구니(한 화면 6칸까지)
// 실행: node design/promo/이번주한끼/12월/릴스-어드벤트.mjs 2026-12-07   (PREVIEW=2,8,15 면 그 장면만 png)
import { join } from 'node:path'
import { 주목록, 굽기, 줄만들기, 폰트, 앱아이콘, 스티커, md, 스토어, 이즈JS } from './공통.mjs'
const 월 = process.argv[2] || '2026-12-07'
const OUT = process.env.OUT || `/tmp/claude-0/이번주한끼-12월/${월}`
const 목 = await 주목록(월)

// 장면 짜기 — 이번 주 재료·한끼 = 큰 칸 · 나머지 = 6칸씩 모음
const 줄 = 줄만들기()
const 편들 = []   // 달력 칸 순서
줄.넣기(2.6, '표지')
for (const g of 목.묶음) {
  줄.넣기(1.0, '갈래', { 제목: g.갈래 })
  const 크게 = /이번 주 재료|특별한 한끼|한끼 레시피/.test(g.갈래)
  if (크게) g.편.forEach((p, i) => { 줄.넣기(1.35, '큰칸', { 칸: 편들.length, 편: p, 위: g.갈래, 번: `${i + 1} / ${g.편.length}` }); 편들.push(p) })
  else for (let i = 0; i < g.편.length; i += 6) { const 쪽 = g.편.slice(i, i + 6); 줄.넣기(1.0 + 쪽.length * 0.28, '모음', { 칸: 편들.length, 편들: 쪽, 위: g.갈래 }); 편들.push(...쪽) }
}
줄.넣기(3.4, '끝')
const 칸수 = Math.ceil(편들.length / 4) * 4, 줄수 = 칸수 / 4
console.log(`${월} · 칸 ${편들.length} · ${줄.총.toFixed(1)}초`)

const C = { bg: '#8F2230', bg2: '#A62C3B', 판: '#F6E7CF', 문: '#FFF7EA', 금: '#D9A441', 잉크: '#4A2A22', 초록: '#2F5D46' }
const 판 = { x: 70, y: 400, w: 940, h: 1170 }
const 문w = (판.w - 60 - 3 * 20) / 4, 문h = (판.h - 60 - (줄수 - 1) * 16) / 줄수
const 문자리 = (i) => ({ x: 판.x + 30 + (i % 4) * (문w + 20), y: 판.y + 30 + Math.floor(i / 4) * (문h + 16) })
const 장식 = [['xg01', 40, 330, 120], ['xg06', 930, 320, 120], ['xg03', 20, 1560, 110], ['xg04', 960, 1580, 100], ['xg08', 880, 1610, 130]]

const html = `<!doctype html><meta charset="utf-8"><style>${폰트}
*{margin:0;padding:0;box-sizing:border-box}
body{width:1080px;height:1920px;overflow:hidden;position:relative;font-family:'Jua',sans-serif;color:${C.잉크};
 background:radial-gradient(circle at 20% 15%,${C.bg2} 0 2px,transparent 3px) 0 0/90px 90px,radial-gradient(circle at 70% 60%,#B8404D 0 2px,transparent 3px) 0 0/120px 120px,${C.bg}}
#머리{position:absolute;left:0;right:0;top:110px;text-align:center;color:#FFF4E2}
#머리 .작{font-size:44px;color:#F3C978;letter-spacing:2px}
#머리 .큰{font-size:104px;margin-top:6px;text-shadow:0 6px 0 rgba(0,0,0,.18)}
#판{position:absolute;left:${판.x}px;top:${판.y}px;width:${판.w}px;height:${판.h}px;background:${C.판};border-radius:36px;border:10px solid ${C.금};box-shadow:0 24px 50px rgba(0,0,0,.28)}
.문{position:absolute;width:${문w}px;height:${문h}px;border-radius:18px;background:#EBD6B4;overflow:hidden}
.문 .속{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;background:#fff}
.문 .속 img{max-width:88%;max-height:88%}
.문 .짝{position:absolute;inset:0;background:${C.문};border:4px dashed ${C.금};border-radius:18px;display:flex;align-items:center;justify-content:center;font-size:${Math.round(문h * 0.42)}px;color:#B23A45;transform-origin:left center}
.장식{position:absolute}
#덮{position:absolute;inset:0;background:rgba(40,8,12,.55);opacity:0}
#갈래{position:absolute;left:90px;right:90px;top:760px;height:300px;border-radius:40px;background:${C.문};border:10px solid ${C.금};display:flex;flex-direction:column;align-items:center;justify-content:center;opacity:0;text-align:center}
#갈래 .작{font-size:40px;color:${C.초록}}#갈래 .큰{font-size:72px;color:#B23A45;margin-top:10px;padding:0 30px;line-height:1.15}
#큰{position:absolute;left:140px;top:560px;width:800px;height:900px;opacity:0;perspective:2400px}
#큰 .안{position:absolute;inset:0;border-radius:44px;background:#fff;border:12px solid ${C.금};display:flex;flex-direction:column;align-items:center;overflow:hidden}
#큰 .위{margin-top:46px;font-size:38px;color:${C.초록}}#큰 img{width:640px;height:560px;object-fit:contain;margin-top:10px}
#큰 .이름{font-size:66px;color:${C.잉크};margin-top:4px;padding:0 30px;text-align:center;line-height:1.1}#큰 .번{position:absolute;right:40px;top:40px;font-size:34px;color:#B9A58C}
#큰 .짝{position:absolute;inset:0;border-radius:44px;background:${C.문};border:12px solid ${C.금};display:flex;align-items:center;justify-content:center;font-size:300px;color:#B23A45;transform-origin:left center;backface-visibility:hidden}
#모음{position:absolute;left:60px;right:60px;top:430px;height:1200px;opacity:0}
#모음 .위{margin:0 auto;width:max-content;padding:14px 44px;border-radius:999px;background:${C.문};border:6px solid ${C.금};font-size:46px;color:#B23A45}
#모음 .칸{position:absolute;width:465px;height:340px;border-radius:30px;background:#fff;border:8px solid ${C.금};overflow:hidden;perspective:1600px}
#모음 .칸 img{position:absolute;left:50%;top:22px;transform:translateX(-50%);height:205px;max-width:390px;object-fit:contain}
#모음 .칸 .이름{position:absolute;left:12px;right:12px;bottom:46px;text-align:center;font-size:38px;line-height:1.05}
#모음 .칸 .작{position:absolute;left:0;right:0;bottom:12px;text-align:center;font-size:27px;color:${C.초록}}
#모음 .칸 .짝{position:absolute;inset:0;background:${C.문};display:flex;align-items:center;justify-content:center;font-size:150px;color:#B23A45;transform-origin:left center}
#끝{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;opacity:0;color:#FFF4E2;text-align:center;background:${C.bg}}
#끝 img.앱{width:260px;height:260px;border-radius:58px;box-shadow:0 16px 40px rgba(0,0,0,.3)}
#끝 .큰{font-size:92px;margin-top:40px}#끝 .작{font-size:48px;color:#F3C978;margin-top:16px}#끝 .스{font-size:40px;margin-top:40px;opacity:.9}
#끝 img.애{width:430px;margin-top:40px}
</style>
<div id="머리"><div class="작">${md(월)} – ${md(목.일)} · ${목.레시피수}가지 레시피</div><div class="큰">이번 주 한끼</div></div>
<div id="판">${Array.from({ length: 칸수 }, (_, i) => { const z = 문자리(i); return `<div class="문" id="문${i}" style="left:${z.x - 판.x - 10}px;top:${z.y - 판.y - 10}px"><div class="속">${편들[i] ? `<img src="${편들[i].src}">` : ''}</div><div class="짝">${i + 1}</div></div>` }).join('')}</div>
${장식.map(([k, x, y, w]) => `<img class="장식" src="${스티커(k)}" style="left:${x}px;top:${y}px;width:${w}px">`).join('')}
<div id="덮"></div>
<div id="갈래"><div class="작">이번 주 한끼</div><div class="큰"></div></div>
<div id="큰"><div class="안"><div class="위"></div><img><div class="이름"></div><div class="번"></div></div><div class="짝"></div></div>
<div id="모음"><div class="위"></div></div>
<div id="끝"><img class="앱" src="${앱아이콘}"><div class="큰">한끼 레시피북</div><div class="작">매주 새 레시피가 열려요</div><div class="스">${스토어}</div><img class="애" src="${스티커('xk_n012_03')}"></div>
<script>${이즈JS}
const 장면=${JSON.stringify(줄.장면.map((s) => ({ ...s, 편: s.편 ? { 이름: s.편.이름, 작게: s.편.작게 || '', i: 편들.indexOf(s.편) } : undefined, 편들: s.편들 ? s.편들.map((p) => ({ 이름: p.이름, 작게: p.작게 || '', i: 편들.indexOf(p) })) : undefined })))}
const 그림=${JSON.stringify(편들.map((p) => p.src))}
const 칸수=${칸수}
window.render=(t)=>{
 const s=장면.find(x=>t>=x.s&&t<x.s+x.d)||장면[장면.length-1],p=(t-s.s)/s.d
 // 달력 = 지금까지 열린 칸
 let 열림=0;for(const x of 장면){if(x.s+x.d*0.6<=t){if(x.종류==='큰칸')열림=Math.max(열림,x.칸+1);if(x.종류==='모음')열림=Math.max(열림,x.칸+x.편들.length)}}
 for(let i=0;i<칸수;i++){const d=$('문'+i);const 짝=d.children[1];const 보임=s.종류==='표지'?이즈(구간(t,0.2+i*0.03,0.6+i*0.03)):1;d.style.opacity=보임;d.style.transform='scale('+(0.6+0.4*보임)+')'
  짝.style.transform='rotateY('+(i<열림?-100:0)+'deg)';짝.style.opacity=i<열림?0:1}
 const 덮=['갈래','큰칸','모음'].includes(s.종류);$('덮').style.opacity=덮?Math.min(1,이즈(p*5)):0
 // 갈래
 const g=$('갈래');if(s.종류==='갈래'){g.style.opacity=이즈(p*4)*(1-구간(p,0.85,1));g.style.transform='scale('+(0.85+0.15*이즈(p*4))+')';g.children[1].textContent=s.제목.replace(' · ','\\n');g.children[1].style.whiteSpace='pre-line'}else g.style.opacity=0
 // 큰 칸 — 문이 열리고 음식
 const k=$('큰');if(s.종류==='큰칸'){const 들=이즈(구간(p,0,0.18)),열=이즈(구간(p,0.12,0.42)),나=구간(p,0.88,1)
  k.style.opacity=들*(1-나);k.style.transform='translateY('+(60*(1-들)-40*나)+'px) scale('+(0.9+0.1*들)+')'
  k.querySelector('.짝').style.transform='rotateY('+(-108*열)+'deg)';k.querySelector('.짝').textContent=s.칸+1
  k.querySelector('.위').textContent=s.위;k.querySelector('img').src=그림[s.편.i];k.querySelector('.이름').textContent=s.편.이름;k.querySelector('.번').textContent=s.번}else k.style.opacity=0
 // 모음 — 6칸이 차례로 열림
 const m=$('모음');if(s.종류==='모음'){const 나=구간(p,0.9,1);m.style.opacity=이즈(p*6)*(1-나)
  if(m.dataset.s!=String(s.s)){m.dataset.s=String(s.s);m.innerHTML='<div class="위">'+s.위+'</div>'+s.편들.map((q,j)=>'<div class="칸" style="left:'+((j%2)*495)+'px;top:'+(100+Math.floor(j/2)*370)+'px"><img src="'+그림[q.i]+'"><div class="이름">'+q.이름+'</div><div class="작">'+q.작게+'</div><div class="짝">'+(s.칸+j+1)+'</div></div>').join('')}
  ;[...m.querySelectorAll('.칸')].forEach((c,j)=>{const 열=이즈(구간(p,0.12+j*0.09,0.32+j*0.09));c.querySelector('.짝').style.transform='rotateY('+(-105*열)+'deg)';c.querySelector('.짝').style.opacity=열>0.98?0:1;c.style.transform='scale('+(0.92+0.08*이즈(구간(p,0.05+j*0.05,0.2+j*0.05)))+')'})}else m.style.opacity=0
 // 끝
 const e=$('끝');e.style.opacity=s.종류==='끝'?이즈(p*3):0;if(s.종류==='끝'){e.querySelector('.앱').style.transform='scale('+(0.7+0.3*이즈(p*3))+')'}
 // 표지 = 머리 글씨
 $('머리').style.opacity=s.종류==='표지'?이즈(p*3):1
}
</script>`
await 굽기(html, 줄.총, `이번주한끼-어드벤트-${월}`, OUT)
