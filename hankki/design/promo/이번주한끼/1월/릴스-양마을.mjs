// 🏮 1월 4편 = 눈 오는 양 마을의 밤 — 남색 밤하늘에 눈 · 초롱 불빛이 번지면 레시피 (1/25 주)
//   📮 창업자 「근데 같은 디자인으로는 말구」 — 이 편 = 밤(남색) · 금색 글씨 · 마을은 밤빛으로 · 접시 둘레 초롱 불빛
// 실행: node design/promo/이번주한끼/1월/릴스-양마을.mjs 2027-01-25   (PREVIEW=2,8 면 그 장면만 png)
import { 만들기, 사진, 시즌 } from './틀.mjs'
// 📮 창업자 「청사초롱 스티커 단독은 겹쳐서..」 → 초롱 빼고 한복 친구들(카롱·꼬비)이 눈 오는 밤에 · 눈송이
const 눈송이 = Array.from({ length: 70 }, (_, i) => `<i style="left:${(i * 173) % 1080}px;top:${(i * 97) % 1920}px;width:${5 + (i % 4) * 3}px;height:${5 + (i % 4) * 3}px;opacity:${0.35 + (i % 5) * 0.12}" data-v="${0.6 + (i % 7) * 0.12}" data-x="${(i % 9) - 4}"></i>`).join('')
await 만들기({
  월: process.argv[2] || '2027-01-25', 이름: '양마을', 갈래작: '눈 오는 양 마을의 밤', 등장: '불빛', 마을진하게: true,
  배경더: `<div id="눈">${눈송이}</div>`,
  css: `body{background:radial-gradient(ellipse at 50% 30%,#2b3a5c 0,#1b2440 55%,#141a30 100%);color:#f4ecd8}body:before{display:none}
#마을{filter:brightness(.55) saturate(.8) hue-rotate(10deg);-webkit-mask-image:linear-gradient(transparent 0,#000 30%) !important}
#눈{position:absolute;inset:0;z-index:5;pointer-events:none}#눈 i{position:absolute;border-radius:50%;background:#fff;box-shadow:0 0 8px rgba(255,255,255,.9)}
#머리 .작{color:#c9b27a}#머리 .큰{color:#f4ecd8;text-shadow:0 0 30px rgba(255,214,140,.25)}
#머리 .낙{border-color:#e0b25c;color:#e0b25c}
.괘{border-top-color:rgba(224,178,92,.5) !important}
.접시{background:radial-gradient(circle at 50% 42%,#fbf6e8 0 66%,#efe5cc 67% 100%);box-shadow:0 0 80px 20px rgba(255,190,100,.28),0 30px 60px rgba(0,0,0,.4)}
#큰 .위,#모음 .위,#갈래 .작{color:#e0b25c}
#큰 .번{color:#8d97b3}#큰 .이름,#갈래 .큰,#모음 .칸 .이름{color:#f4ecd8}
#모음 .칸 .작{color:#c9b27a}
#표 .말{color:#f4ecd8}#표 .말 b{color:#e0b25c}
#끝{background:#141a30;color:#f4ecd8}#끝 .작1{color:#e0b25c}#끝 .작{color:#c9b27a}#끝 .스{color:#8d97b3}
#표 img{position:absolute;filter:drop-shadow(0 0 40px rgba(255,190,100,.55))}`,
  표지: `<img src="${시즌('nyc_karong')}" style="left:110px;top:120px;width:420px"><img src="${시즌('nyc_kkobi')}" style="left:560px;top:110px;width:400px"><img src="${사진('nys10')}" style="left:470px;top:0px;width:130px">`,
  표지말: (n) => `마을 창마다 <b>${n}가지</b> 레시피`,
  끝작: '눈 오는 밤에도', 끝말: '따뜻한 한끼 드세요', 끝그림: 'nyc_gom_yang',
  js: `const 눈=[...document.querySelectorAll('#눈 i')].map(e=>({e,y:parseFloat(e.style.top),x:parseFloat(e.style.left),v:+e.dataset.v,dx:+e.dataset.x}))
window.늘움직임=(t,끝)=>{for(const n of 눈){n.e.style.transform='translate('+(Math.sin(t*0.8+n.x)*12+n.dx*t*3)+'px,'+(((n.y+t*n.v*120)%1920)-n.y)+'px)';n.e.style.display=끝?'none':'block'}}`,
})
