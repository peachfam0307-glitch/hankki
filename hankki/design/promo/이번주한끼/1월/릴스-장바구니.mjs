// 🧾 1월 3편 = 장보기 — 크라프트 종이봉투 위에 «장보기 영수증»이 내려오고 레시피가 한 줄씩 담긴다 (1/18 주)
//   📮 창업자 「근데 같은 디자인으로는 말구」 — 이 편 = 크라프트 갈색 · 영수증 종이(점선·No.) · 고운돋움 · 접시 대신 네모 사진
// 실행: node design/promo/이번주한끼/1월/릴스-장바구니.mjs 2027-01-18   (PREVIEW=2,8 면 그 장면만 png)
import { 만들기, 자산 } from './틀.mjs'
// 📮 창업자 「스티커가 다 너무 비슷한것같은데」 → 이 편 = 「주부의 장바구니」 제품 그림 · 끝 = 장보기 탭 친구 뾰미
const 제 = (k) => 자산(`curation/${k}.png`)
await 만들기({
  월: process.argv[2] || '2027-01-18', 이름: '장바구니', 갈래작: '오늘의 장보기 목록', 등장: '바구니', 마을: false,
  배경더: `<div id="종이"></div>`,
  css: `body{background:#c69c6d;font-family:'GowunDodum',sans-serif}body:before{background:repeating-linear-gradient(90deg,rgba(0,0,0,.025) 0 2px,transparent 2px 7px),repeating-linear-gradient(0deg,rgba(255,255,255,.04) 0 1px,transparent 1px 5px)}
#종이{position:absolute;left:90px;right:90px;top:70px;bottom:120px;background:#fffdf7;box-shadow:0 30px 60px rgba(60,35,10,.3);-webkit-mask:radial-gradient(circle 14px at 50% 100%,#0000 98%,#000) bottom/36px 100% repeat-x}
#머리{top:130px}#머리 .작{font-family:'GowunDodum';letter-spacing:6px;color:#7a5a3a}
#머리 .큰{font-family:'GowunDodum';font-weight:700;font-size:104px;letter-spacing:12px;color:#2f2a24}
#머리 .낙{border-radius:0;transform:rotate(-8deg);left:820px;top:20px;width:150px;height:66px;line-height:56px;padding:0;font-size:34px;border-width:4px}
#머리 .낙 br{display:none}
.괘{border-top:3px dashed #b9a78f !important;left:140px;right:140px}
.접시{border-radius:14px;background:#f6f1e6;box-shadow:none;border:2px solid #e6dccb}
#큰 .위,#모음 .위,#갈래 .작{font-family:'GowunDodum';letter-spacing:4px;color:#a0563f}
#큰 .위:before,#모음 .위:before{content:'No. '}
#큰 .접시{left:190px;width:700px;height:700px}#큰 .접시 img{width:600px;height:580px}
#큰 .이름{top:900px;font-family:'GowunDodum';font-size:68px;border-top:3px dashed #b9a78f;border-bottom:3px dashed #b9a78f;padding:26px 0;left:150px;right:150px}
#갈래 .큰{font-family:'GowunDodum';letter-spacing:8px}
#갈래 .선{border-top:3px dashed #b9a78f;width:420px}
#모음 .칸 .이름{font-family:'GowunDodum'}
#끝{background:#c69c6d}#끝 .말,#끝 .큰{font-family:'GowunDodum'}#끝 .작1{color:#fff}#끝 .작,#끝 .스{color:#fff}
#표 .선반{position:absolute;left:130px;right:130px;top:120px;height:380px;display:flex;justify-content:space-between;align-items:flex-end;border-bottom:4px solid #b9a78f;padding:0 10px}
#표 .물{width:190px;height:360px;display:flex;align-items:flex-end;justify-content:center}
#표 .물 img{max-width:200px;max-height:330px;object-fit:contain;filter:drop-shadow(0 8px 8px rgba(60,40,20,.16))}
#표 .말{font-family:'GowunDodum';border-top:3px dashed #b9a78f;border-bottom:3px dashed #b9a78f;padding:20px 0;left:150px;right:150px}`,
  // 📮 창업자 「크라프트도 제일처음 스티커 배열이나 위치 선택이 좀 이상해」 → 흩뿌리기 대신 «선반 한 줄»: 같은 높이·같은 간격·바닥선 하나
  표지: `<div class="선반">${['cu_bread', 'cu_tofu', 'cu_doenjang', 'cu_tteokday'].map((k) => `<div class="물"><img src="${제(k)}"></div>`).join('')}</div>`,
  표지말: (n) => `이번 주 장보기 · 총 <b>${n}가지</b>`,
  끝작: '장 볼 때 꺼내 보세요', 끝말: '이번 주도 든든하게', 끝그림: 'nyc_ppyomi',
})
