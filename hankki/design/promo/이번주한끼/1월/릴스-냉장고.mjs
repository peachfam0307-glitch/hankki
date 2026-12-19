// 🧲 1월 2편 = 냉장고 자석 — 크림 냉장고 문에 폴라로이드 레시피가 «착» 붙는다 (1/11 주)
//   📮 창업자 「기획 이대로」·「이 느낌으로 나머지」 → 「근데 같은 디자인으로는 말구」 — 편마다 색·배경·놓이는 모양을 바꾼다
//   이 편 = 마을 배경 없음 · 화면 가득 크림 냉장고 문(CSS) · 폴라로이드(하얀 테두리 사각) · 빨간 자석 · 이름은 손글씨(NanumPen)
// 실행: node design/promo/이번주한끼/1월/릴스-냉장고.mjs 2027-01-11   (PREVIEW=2,8 면 그 장면만 png)
import { 만들기, 자산 } from './틀.mjs'
// 📮 창업자 「스티커가 다 너무 비슷한것같은데」 → 이 편 = 냉장고 «재료» 스티커(앱 재료 아이콘)를 자석처럼 · 끝 = 주방 친구들
const 재 = (k) => 자산(`stickers/ing/${k}.png`)
await 만들기({
  월: process.argv[2] || '2027-01-11', 이름: '냉장고', 갈래작: '냉장고 문에 붙여 둔', 등장: '자석', 마을: false,
  배경더: `<div id="문"><div class="손"></div><div class="틈"></div></div>`,
  css: `body{background:#f3efe4}body:before{display:none}
#문{position:absolute;inset:40px;border-radius:70px;background:linear-gradient(170deg,#fbf8f0,#efe9da);box-shadow:inset 0 0 0 3px rgba(120,100,70,.12),inset 0 -40px 80px rgba(120,100,70,.06)}
#문 .손{position:absolute;left:34px;top:300px;width:24px;height:420px;border-radius:12px;background:linear-gradient(90deg,#d9d2c2,#fffdf8,#cfc7b6);box-shadow:0 4px 10px rgba(0,0,0,.12)}
#문 .틈{position:absolute;left:0;right:0;top:1280px;height:0;border-top:3px solid rgba(120,100,70,.14)}
#머리 .큰{font-family:'NanumPen',cursive;font-size:150px;font-weight:400;letter-spacing:0;color:#3a3028}
#머리 .작{color:#a0563f}
#머리 .낙{border-radius:50%;width:84px;height:84px;padding:9px 0;left:850px;background:radial-gradient(circle at 35% 30%,#e6735f,#b8402f 60%,#8f2e22);color:#fff;border:none;box-shadow:0 6px 10px rgba(0,0,0,.25)}
.괘{display:none}
.접시{border-radius:10px;background:#fff;box-shadow:0 18px 30px rgba(60,40,20,.18),0 2px 0 rgba(0,0,0,.04)}
#큰 .접시{left:180px;top:150px;width:720px;height:820px}
#큰 .접시 img{top:44%;width:620px;height:600px}
#큰 .이름{top:880px;font-family:'NanumPen',cursive;font-weight:400;font-size:96px;color:#3a3028}
#큰 .위,#모음 .위,#갈래 .작{color:#a0563f;font-family:'Gowun Batang',serif}
#모음 .칸 .접시{left:85px;width:310px;height:340px}
#모음 .칸 .접시 img{top:44%;width:280px;height:250px}
#모음 .칸 .이름{font-family:'NanumPen',cursive;font-weight:400;font-size:44px !important;top:350px}
#갈래 .큰{font-family:'NanumPen',cursive;font-weight:400;font-size:130px}
#끝{background:#f3efe4}#끝 .말{font-family:'NanumPen',cursive;font-weight:400;font-size:120px}
#표 img{position:absolute;filter:drop-shadow(0 10px 10px rgba(60,40,20,.2))}`,
  표지: `<img src="${재('ig_s3_01')}" style="left:150px;top:20px;width:230px;transform:rotate(-14deg)"><img src="${재('ig_s9_09')}" style="left:420px;top:0px;width:220px;transform:rotate(6deg)"><img src="${재('ig_s9_01')}" style="left:680px;top:60px;width:230px;transform:rotate(-6deg)"><img src="${재('ig_s2_09')}" style="left:250px;top:290px;width:240px;transform:rotate(8deg)"><img src="${재('ig_s7_13')}" style="left:560px;top:300px;width:240px;transform:rotate(-10deg)">`,
  표지말: (n) => `이번 주엔 <b>${n}가지</b>를 붙여 뒀어요`,
  끝작: '냉장고 문에 붙여 두고', 끝말: '하나씩 꺼내 드세요', 끝그림: 자산('stickers/kitchen/gomgom.png'),
})
