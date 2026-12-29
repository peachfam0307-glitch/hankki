// 🏪 스토어 스크린샷 v9 — v8 뼈대에 «앞 세 장»을 새로 (2026-12-29)
//   📮 창업자 「스토어그림에서 매주 레시피가 올라온다는 이미지가 없어」·「귀여운 느낌 나게 안써도 되고, 스토어 그림에서 그 느낌을 살리면 좋을 것 같아」·「두부를 치는 걸로 하자.」
//   새 화면 = scripts/_shot-스토어v9-1229.mjs (ON=2026-11-09 · 계절 장식 없는 주) · 실행: OUT=폴더 SMOKE_CHROMIUM=… node scripts/_판-스토어v9-1229.mjs (IOS=1 · IPAD=1)
// ── 아래는 v8 원문 ──
//
// 📮 창업자 (2026-09-05~06)
//   · *"스토어 스샷은 8장을 새 디자인으로"* · *"비슷한데 다른 느낌으로 글씨체는 주아로 가고 배경(뼈대)를 바꿔"*
//   · *"너무 진하지 않게 우리 인스타에 올린 것과 색감 너무 겹치지 않게 부탁해 좀 은은하게 (배경)"*
//   · *"저번거랑 너무 비슷한 것 같아"* → *"배경무늬나 글씨색의 변화를 줘"* → 짜임을 바꾼 D·E·F 중 *"캡쳐를 제일 잘 설명해주는건 1.3번"*
//   · *"1번으로 할까?"* → ✅ **D 에디토리얼** 확정 = 모눈 무늬 · 올리브 글씨 · 헤드라인 왼쪽 정렬 · 폰이 오른쏙 아래로 «화면 밖까지» · 왼쪽에 세로 단계
//   · 화면 교체 = 3 레꾸(콩국수 여름 씬 → 가을 꾸밈) · 5 요리모드(+타이머 열린 것 둘 다) · 6 일기(달력 → **일꾸 한 장**)
//
// 🖼 재료 = `design/promo/스토어v8-원본-2509/` (⛔ scratchpad 가 아니라 «저장소» — 8/28 사고: 갱신 자리와 읽는 자리가 다르면 조용히 낡는다)
//    다시 찍을 땐 `SMOKE_CHROMIUM=/opt/pw-browsers/chromium SHOT_RECIPE='공심채 볶음' node scripts/_shot-스토어용화면-0822.mjs` → 그 폴더로 복사.
// 🧭 v5·v7 에서 물려받은 것 = 앞 2~3장만 검색결과에 뜬다 · 「진짜 앱 화면 한 장 ＋ 헤드라인 한 줄」 · 마지막 장만 이야기.
// 🔎 규칙 21 — 만들고 «열어 본다». 특히 폰이 화면 밖으로 나가는 짜임이라 «아래가 잘리는 장»(07 카드 단추)을 장별 값으로 잡는다.
//
// 실행: cd /home/user/hankki/hankki && SMOKE_CHROMIUM=/opt/pw-browsers/chromium node scripts/_판-스토어v8-0906.mjs
import './_fresh.mjs'
import { chromium } from 'playwright'
import { readFileSync, mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { execFileSync } from 'node:child_process'

const ROOT = new URL('..', import.meta.url).pathname
const 원본 = join(ROOT, 'design/promo/스토어v8-원본-2509')
const 안내원본 = join(ROOT, 'design/promo/가져오기안내-원본캡처-2508')
const OUT = process.env.OUT || '/tmp/claude-0/-home-user-hankki/0848ab85-00e3-56db-9a26-e87075950c12/scratchpad/v8'
mkdirSync(OUT, { recursive: true })

const b64 = (p) => `data:image/png;base64,${readFileSync(p).toString('base64')}`
const 폰트 = readFileSync(join(ROOT, 'design/promo/fonts-embed.css'), 'utf8')
// 🐧 [창업자 00:33] *"펭펭 옛컷 그만 써..ㅠ"* — `gp_peng*`·`gp_duo*`(벨트 없는 트렌치)는 옛 펭펭이다. 펭펭·콤비는 **sharepool 의 정본**(`pjs_`·`duos_` · 2026-09-02 창업자 제공)만 쓴다. 곰 솔로 `gp_gom*` 은 그대로.
const 스티커 = (k) => b64(join(ROOT, /^(pjs|duos|fr|kb|xb|kc|pc|gc)_/.test(k) ? `src/assets/sharepool/${k}.png` : `src/assets/stickers/photo/${k}.png`))
const 앱 = (f) => b64(join(원본, `v8-${f}.png`)) // ⛔ 파일 이름에 v8- 접두 — latest-map 이 앱화면-2508 과 «같은 이름»을 잡는다(2026-09-06 배포 직전에 걸렸다)

// 🎨 D 뼈대 — 모눈 #f1ede6 · 올리브 #4a4f36 · 포인트 #c2703a(앱 토큰) · 폰 테 #fffdf8
const 올리브 = '#4a4f36'
// 📱 [00:46] *"이거 캐러셀도 줘~!"* — 같은 8장을 인스타 캐러셀(1080×1350 · 4:5)로. `CAROUSEL=1` 이면 키만 줄이고 폰·단계·카드를 위로 당긴다.
const 캐러셀 = !!process.env.CAROUSEL
// 🍎 [2026-09-13] 아이폰·아이패드 판의 01 단계는 「공유→더보기→한끼」가 아니라 「캡처 → 한끼 가져오기 → 사진 고르기」다 —
//    아이폰 껍데기엔 공유 시트(share_target) 길이 없다(딸 폰 실물 09-13). 없는 흐름을 스샷에 그리면 2.3.3(앱과 다른 스샷)에 걸린다.
// 🍎 [2026-09-08] 애플 App Store 규격 — 같은 8장을 «비율만 바꿔» 뽑는다(창업자 "13일 전에 할 수 있는 건 다").
//    원문 = developer.apple.com/help/app-store-connect/reference/app-information/screenshot-specifications (2026-09-08 이 세션에서 열람)
//    · iPhone 6.9" = 1320×2868 (세로) — «필수»(6.5" 도 안 주면). · iPad 13" = 2064×2752 — 껍데기가 아이패드도 켜져 있어(TARGETED_DEVICE_FAMILY 1,2) «필수».
//    · 1~10장 · JPEG/PNG · ⛔알파 채널 금지 → 마지막에 RGB 로 굳힌다.
//    그리는 법 = 1080 폭 CSS 를 그대로 두고 «키»만 바꾼 뒤(아이폰 2346 · 아이패드 1440) 2배로 찍고 Pillow 로 정확한 픽셀에 맞춘다(비율이 같아서 찌그러지지 않는다).
const 아이폰 = process.env.IOS === '1'
const 인스타 = process.env.INSTA === '1' // 📷 인스타 여러 장(3:4 · 1080×1440) = 아이패드 짜임 그대로 ＋ 끝 장에 두 가게
const 아이패드 = process.env.IPAD === '1' || 인스타
const 캔버스높이 = 캐러셀 ? 1350 : 아이폰 ? 2346 : 아이패드 ? 1440 : 1920
const 아이폰CSS = 아이폰 ? `
body{height:2346px}
.wrap{padding-top:150px}.hh{font-size:104px}.ss{font-size:42px;margin-top:24px}.rule{top:500px}
.front{top:700px;width:760px;height:1800px;right:-30px}
.front img{height:100%} /* 📮 [09-08 창업자] *"아이폰 아래가 많이 남네?"* — 그림에 높이 100% 가 없어 틀보다 «먼저» 끝나고 틀 바탕색이 남았다(안드로이드 1920 캔버스에선 그림이 더 길어 안 보이던 구멍) → cover 로 틀을 꽉 채운다 */
.back{top:720px;width:430px;height:780px}
.duo{top:840px!important}
.steps{top:1880px;gap:22px}
.step{background:#fffdf8;border-radius:999px;padding:12px 38px 12px 12px;box-shadow:0 12px 28px rgba(74,79,54,.18);align-self:flex-start}.step img,.step .dot{box-shadow:none}
.sp{z-index:2}
` : ''
// 아이패드(3:4)는 캐러셀(4:5)보다 조금 더 «넓적»하다 — 캐러셀 값을 물려받고 키만 90px 늘린다
const 아이패드CSS = 아이패드 ? `
body{height:1440px}
.wrap{padding-top:70px}.hh{font-size:84px}.ss{font-size:32px;margin-top:12px}.rule{top:340px}
.front{top:430px;width:620px;height:1080px;right:-20px}
.front img{height:100%}
.back{top:440px;width:350px;height:640px}
.steps{top:1110px;gap:16px}.step img,.step .dot{width:80px;height:80px}.step b{font-size:29px}.step small{font-size:22px}
.duo{top:490px!important}
.sp{transform:scale(.85);z-index:2}
.card{top:400px!important;padding:34px 40px!important}.card p{font-size:31px!important;line-height:1.55!important}.card hr{margin:20px 0!important}
.pill{bottom:170px!important;font-size:30px!important;padding:14px 32px!important}.end{bottom:48px!important;font-size:42px!important}
` : ''
const 캐러셀CSS = 캐러셀 ? `
body{height:1350px}
.wrap{padding-top:64px}.hh{font-size:84px}.ss{font-size:32px;margin-top:12px}.rule{top:330px}
.front{top:410px;width:600px;height:1000px;right:-20px}
.front img{height:100%} /* 캐러셀은 폰 키가 짧다 — 높이를 채워야 object-position(자리)이 먹는다. 안 그러면 늘 «위»만 보인다(05 타이머·07 단추가 잘렸다) */
.back{top:420px;width:340px;height:600px} /* 13:44 *"인스타용 1번 인스타장면 크기 키우기"* */
.steps{top:1040px;gap:14px}.step img,.step .dot{width:78px;height:78px}.step b{font-size:29px}.step small{font-size:22px}
.duo{top:470px!important} /* 폭은 장() 이 스티커폭()×0.8 로 준다 — 13:44 *"캐러셀 모두 애들 스티커 크기 맞추기"* */
.sp{transform:scale(.8)}
.card{top:400px!important;padding:32px 38px!important}.card p{font-size:30px!important;line-height:1.55!important}.card hr{margin:18px 0!important}
.pill{bottom:150px!important;font-size:30px!important;padding:14px 32px!important}.end{bottom:40px!important;font-size:40px!important}
` : ''
const 공통0 = `${폰트}
*{margin:0;padding:0;box-sizing:border-box}
body{width:1080px;height:1920px;overflow:hidden;position:relative;font-family:'Jua','Gowun Dodum',system-ui,sans-serif;-webkit-font-smoothing:antialiased;
  background:#f1ede6;background-image:linear-gradient(rgba(74,79,54,.09) 1px,transparent 1px),linear-gradient(90deg,rgba(74,79,54,.09) 1px,transparent 1px);background-size:54px 54px}
.wrap{position:relative;z-index:3;text-align:left;padding:110px 64px 0}
.hh{font-family:'Jua';color:${올리브};letter-spacing:-0.02em;font-size:96px;line-height:1.28}
.ss{font-family:'Gowun Dodum';color:rgba(74,79,54,.62);font-size:38px;line-height:1.5;margin-top:20px}
.rule{position:absolute;z-index:2;left:64px;right:64px;top:432px;height:3px;background:rgba(74,79,54,.22)}
/* 📱 주인공 폰 — 오른쪽 아래로 화면 밖까지. 살짝 기울여 «놓인» 느낌 */
.front{position:absolute;z-index:4;right:-30px;top:590px;width:720px;height:1400px;border-radius:52px;overflow:hidden;
  border:12px solid #fffdf8;transform:rotate(-4deg);box-shadow:0 40px 80px rgba(74,79,54,.22);background:#fffdf8}
.front img{width:100%;display:block;object-fit:cover;object-position:top}
/* 📱 곁 폰(작게 · 왼쪽 · 반대로 기울여) */
.back{position:absolute;z-index:3;left:44px;top:600px;width:410px;height:740px;border-radius:28px;overflow:hidden;
  border:9px solid #fffdf8;transform:rotate(3deg);box-shadow:0 30px 62px rgba(74,79,54,.18);background:#fffdf8}
.back img{width:100%;height:100%;object-fit:cover;object-position:top;display:block}
/* 🪜 왼쪽 세로 단계/포인트 */
.steps{position:absolute;z-index:6;left:64px;top:1390px;display:flex;flex-direction:column;gap:26px}
.step{display:flex;align-items:center;gap:18px}
.step img,.step .dot{width:96px;height:96px;border-radius:50%;display:block;box-shadow:0 4px 12px rgba(74,79,54,.16);border:4px solid #fffdf8;flex:0 0 auto}
.step .dot{background:#e6e2d6;display:flex;align-items:center;justify-content:center;font-size:44px}
.step b{font-family:'Jua';font-weight:400;color:${올리브};font-size:34px;letter-spacing:-0.02em;display:block}
.step small{display:block;font-family:'Gowun Dodum';color:rgba(74,79,54,.6);font-size:26px}
.duo{position:absolute;z-index:5;left:56px;top:700px;width:300px;filter:drop-shadow(0 10px 20px rgba(74,79,54,.16))}
.leaf{position:absolute;z-index:2;opacity:.5}
/* ✨ 샤랄라 — 📮 [00:42] *"효과도 넣어줘. 샤랄라같은거"* · 네 갈래 별을 폰 둘레와 헤드라인 곁에 흩는다(연한 금빛 · 은은한 광) */
.sp{position:absolute;z-index:5;filter:drop-shadow(0 0 10px rgba(255,214,120,.85))}
`
const 공통 = 공통0 + 캐러셀CSS + 아이폰CSS + 아이패드CSS
const 별 = (x, y, s, o = 1, c = '#f2c86a') => `<svg class="sp" style="left:${x}px;top:${y}px;width:${s}px;height:${s}px;opacity:${o}" viewBox="0 0 48 48"><path d="M24 2C25.6 16 32 22.4 46 24 32 25.6 25.6 32 24 46 22.4 32 16 25.6 2 24 16 22.4 22.4 16 24 2Z" fill="${c}"/></svg>`
const 샤랄라 = () => (아이폰 || 아이패드) ? 별(700, 96, 74) + 별(790, 190, 40, .8, '#fff3d6') + 별(1000, 아이폰 ? 560 : 370, 62) : 별(700, 96, 74) + 별(790, 190, 40, .8, '#fff3d6') + 별(380, 560, 52, .9) + 별(440, 640, 28, .7, '#fff3d6') + 별(1000, 520, 62) + 별(950, 600, 30, .75, '#fff3d6') + 별(300, 1180, 44, .85) + 별(360, 1250, 24, .7, '#fff3d6')
const 머리 = (h, s) => `<div class="wrap"><div class="hh">${h}</div><div class="ss">${s}</div></div><div class="rule"></div>`
const 포인트 = (rows) => `<div class="steps">${rows.map(([e, b, s]) => `<div class="step"><div class="dot">${e}</div><div><b>${b}</b>${s ? `<small>${s}</small>` : ''}</div></div>`).join('')}</div>`

// 🍎 [2026-09-14] 아이폰 공유 단추(네모＋위 화살표) — 17~19판 실물로 공유 시트에 「한끼」가 뜨는 걸 확인한 뒤 «그 길»을 가르친다.
//    안드로이드의 i-공유.png 는 점 세 개 모양이라 아이폰과 다르다 → 아이폰 것은 iOS 글리프를 그대로 그린다(파란 □↑).
const iOS공유단추 = 'data:image/svg+xml;utf8,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96"><circle cx="48" cy="48" r="48" fill="#fff"/><g fill="none" stroke="#3478F6" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"><path d="M48 22v36"/><path d="M34 36l14-14 14 14"/><path d="M36 46h-6a4 4 0 0 0-4 4v22a4 4 0 0 0 4 4h36a4 4 0 0 0 4-4V50a4 4 0 0 0-4-4h-6"/></g></svg>`)
// 01 캡처하는 법 — 8/28 확정 장면 ㉢(인스타 › 한끼 ＋ 단계) 을 D 짜임으로
const 장01 = () => `<style>${공통}${아이폰 ? '.front{width:720px;right:-20px}.front img{object-position:left top}.back{left:30px;width:400px;height:690px}.back img{height:850px;object-position:left top}' : ''}</style>
${머리('캡처 한 장이면<br>레시피가 정리돼요', '보다가 캡처 · 재료도 순서도 알아서')}${샤랄라()}
<div class="back"><img src="${b64(join(안내원본, '인스타-공유동그라미.png'))}"></div>
<div class="front"><img src="${앱('21-상세-재료순서')}"></div>
${(아이폰 || 아이패드) ? `<div class="steps">
<div class="step"><div class="dot">①</div><div><b>캡처</b><small>보다가 찰칵</small></div></div>
<div class="step"><img src="${iOS공유단추}"><div><b>② 공유 › 한끼</b><small>사진에서 공유 누르고</small></div></div>
<div class="step"><img src="${b64(join(안내원본, 'i-한끼.png'))}"><div><b>③ 한끼 열기</b><small>담겨 있어요 · AI가 읽어요</small></div></div></div>` : `<div class="steps">
<div class="step"><img src="${b64(join(안내원본, 'i-공유.png'))}"><div><b>① 공유</b><small>캡처한 글에서</small></div></div>
<div class="step"><img src="${b64(join(안내원본, 'i-더보기.png'))}"><div><b>② 더보기</b></div></div>
<div class="step"><img src="${b64(join(안내원본, 'i-한끼.png'))}"><div><b>③ 한끼</b><small>누르면 끝</small></div></div></div>`}`

// 02~07 — 헤드라인 ＋ 주인공 폰 ＋ 왼쪽에 곰펭 한 마리와 포인트 둘
//    📮 [00:45] *"펭펭에 비해 꼬르곰이 작게 느껴져"* — gp_gom* 컷은 여백이 커서 같은 폭이면 작아 보인다 → 곰 360 · 펭 290
// 📏 [13:35 창업자] *"펭펭 크기를 조금 줄여 꼬르곰만하게"* · *"전체적으로 애들 스티커 사이즈 균일하게"* — 파일 폭이 아니라 «그림 자체(투명 뺀 bbox) 높이»를 맞춘다.
//    Pillow 로 잰 값(2026-09-06): 곰 gp_gomhi 593×667 · gomtb 581×698 · gomft 572×699 / 펭 pjs_01 427(bbox 551) · pjs_03 401(552) / 콤비 duos_02 595(533) · duos_06 620(475)
//    목표 = 그림 높이 곰 400 · 펭 360(곰보다 살짝 작게 — 창업자 말) · 콤비 380
const 스티커치수 = { pc_02: [609, 606], gp_gomhi: [593, 667], gp_gomtb: [581, 698], gp_gomft: [572, 699], gp_gomv: [548, 663], pjs_01: [427, 551], pjs_03: [401, 552], pjs_05: [486, 546], duos_02: [595, 533], duos_06: [620, 475] }
const 스티커폭 = (k) => { const [w, h] = 스티커치수[k] || [1, 1]; const H = /^gp_gom/.test(k) ? 400 : /^pjs_/.test(k) ? 360 : 380; return Math.round(H * w / h) }
// 🍎 아이패드는 폰이 짧아 캐러셀 자리·크기 규칙을 그대로 따른다 · 아이폰은 폰이 «더 길어» 장별 덮어쓰기를 따로 받는다(아이폰폰)
const 짧은폰 = 캐러셀 || 아이패드
const 장 = ({ 머리: h, 부제, 파일, 곰, 포인트: pts, 자리 = 'top', 폰 = '', 캐러셀자리 = null, 아이폰폰 = '', 아이패드폰 = '' }) => `<style>${공통}
.front img{object-position:${짧은폰 && 캐러셀자리 ? 캐러셀자리 : 자리}} ${캐러셀 ? '' : 아이패드 ? 아이패드폰 : 아이폰 ? 아이폰폰 : 폰}</style>
${머리(h, 부제)}${샤랄라()}
${곰 ? `<img class="duo" style="width:${Math.round(스티커폭(곰) * (짧은폰 ? 0.8 : 1))}px;top:${/^gp_gom/.test(곰) ? 660 : 690}px" src="${스티커(곰)}">` : ''}
<div class="front"><img src="${앱(파일)}"></div>
${포인트(pts)}`

// 05 요리모드 — 📮 [00:18] *"불앞에서도 편하게는 요리모드인데 타이머 켜놓은 상태를 찍어줘"* → 타이머가 «돌아가는» 걸음 화면 한 장
//    (⛔ 첫 판은 걸음＋타이머 «시트» 두 폰이었다 — 시트는 「맞추는 중」이고 창업자가 원한 건 「켜 둔」 모습)
const 장05 = () => 장({ 머리: '불 앞에서도<br>편하게', 부제: '큰 글씨 걸음 · 타이머 켜 두고 · 화면도 안 꺼져요', 파일: '25c-요리모드-타이머작동', 곰: 'gp_gomft',
  포인트: [['⏲', '걸음마다 타이머', '끓는 시간 딱 맞게'], ['🔔', '소리와 진동으로', '다른 화면에 있어도']],
  // ⛔ 첫 판은 타이머 띠(이 장의 값어치)가 아래로 잘렸다(규칙 21) → 폰을 줄여 올리고 «아래»가 보이게 자른다
  // 📮 [09-06 01:11] *"타이머, 요리모드 잘 안보여"* → 폰을 더 넓게(700) · 덜 기울여 타이머 띠와 걸음 글이 크게 들어오게
  자리: '50% 100%', 폰: '.front{top:470px;right:-10px;width:700px;height:1480px;transform:rotate(-2deg)}',
  아이폰폰: '.front{top:600px;right:-10px;width:740px;height:1860px;transform:rotate(-2deg)}',
  // 🍎 아이패드(3:4)는 키가 1440 이라 «타이머 띠＋이전·다음»이 아래로 잘렸다(규칙 21 · 09-08 검수판) → 폰을 올려 아래가 남게
  아이패드폰: '.front{top:330px;height:1090px;transform:rotate(-2deg)}' })

// 08 왜 만들었나 — v5 마지막 장 글 «그대로»(창업자 확정 문단) · 뼈대만 D 로
const 장08 = () => `<style>${공통}
.wrap{padding-top:96px}.hh{font-size:88px}
/* 📮 [00:49] *"8번에서 설명이 제목밑에 바짝 붙어있어"* — 제목이 한 줄이라 부제가 붙어 보인다 → 부제를 한 호흡 띄운다 */
.ss{margin-top:34px}.rule{top:340px}
.duo{left:auto;right:64px;top:110px;width:300px} /* 08 은 헤드라인 옆 작은 자리라 «균일» 규칙에서 뺀다 — 496px 로 하니 카드를 덮었다(규칙 21) */
${짧은폰 ? '.duo{top:40px!important;width:200px!important}.rule{top:300px}' : ''}
${아이폰 ? '.wrap{padding-top:140px}.hh{font-size:96px}.rule{top:400px}.duo{top:150px!important;width:320px!important}.card{top:520px!important;left:40px!important;right:40px!important;padding:92px 56px!important}.card p{font-size:46px!important;line-height:1.95!important}.card hr{margin:70px 0!important}.pill{bottom:300px!important;font-size:40px!important;padding:24px 50px!important}.end{bottom:100px!important;font-size:58px!important}' : ''} /* ⛔ 이 줄은 아래 .card 기본 규칙보다 «앞»에 있어 !important 가 없으면 진다(첫 판이 그랬다) */ /* 09-08 창업자 "아래가 남네" — 08 은 카드 글을 키워 아래 알약과 붙인다 */
.card{position:absolute;left:64px;right:64px;top:440px;z-index:3;background:#fffdf8;border-radius:36px;padding:60px 54px;box-shadow:0 20px 44px rgba(74,79,54,.12);text-align:left}
.card p{font-family:'Gowun Dodum';color:${올리브};font-size:42px;line-height:1.72;letter-spacing:-0.01em}
.card .go{color:#c2703a;font-weight:700}
.card hr{border:0;border-top:2px dashed rgba(74,79,54,.22);margin:40px 0}
.pill{position:absolute;left:64px;bottom:214px;z-index:3;background:${올리브};color:#fff8ec;border-radius:999px;padding:20px 44px;font-size:36px;font-family:'Jua';white-space:nowrap}
.end{position:absolute;left:64px;right:64px;bottom:62px;z-index:3;text-align:left;font-family:'Jua';color:${올리브};font-size:50px;line-height:1.42;letter-spacing:-0.02em}
</style>
${머리('꼬르곰은 저예요', '펭펭은 제 사춘기 딸이고요')}${별(640, 90, 60)}${별(720, 170, 32, .8, '#fff3d6')}
<img class="duo" src="${스티커('duos_06')}">
<div class="card">
  <p>저장만 해둔 레시피 캡처가 수백 장.<br>정작 해먹고 싶을 땐 못 찾았어요.<br><span class="go">그래서 한끼를 만들었어요.</span></p>
  <hr>
  <p>꼬르곰과 펭펭, 티격태격하지만<br>그게 곧 사랑이에요.<br>우리 집 이야기이자, 여느 집 이야기죠.</p>
  <hr>
  <p>제가 엄마의 밥상을 기억하듯<br>저희 아이도 언젠가 오늘의 한 끼를<br><span class="go">기억했으면 좋겠어요.</span></p>
</div>
${인스타 ? `<div style="position:absolute;z-index:4;left:64px;right:64px;top:1020px;display:flex;align-items:center;gap:26px;background:#fffdf8;border-radius:999px;padding:16px 40px 16px 18px;box-shadow:0 12px 28px rgba(74,79,54,.16);font-family:'Jua';color:${올리브}"><img src="${b64(join(안내원본, 'i-한끼.png'))}" style="width:104px;border-radius:50%"><div style="font-size:40px;line-height:1.35">App Store · Google Play 에서<br><span style="color:#c2703a">「한끼 레시피북」 검색</span></div></div>` : ''}<div class="pill">18년차 주부가 만든 앱</div>
<div class="end">오늘도 한 끼 해냈다면,<br>한끼에서 만나요</div>`

// 🆕 01 매주 새 레시피 — 월·수·금 접시 셋(실제로 그 요일에 열린 편) ＋ 전골 둘러앉은 친구들 ＋ 폰 위 꼬비
const 접시 = (k, 날, 이름, x, y, w) => `<div class="dish" style="left:${x}px;top:${y}px;width:${w}px"><img src="${스티커(k)}"><i>${날}</i><b>${이름}</b></div>`
const 장매주 = () => `<style>${공통}
.dish{position:absolute;z-index:6;text-align:center}.dish img{width:100%;aspect-ratio:1;object-fit:contain;display:block;background:#fffdf8;border-radius:50%;padding:9%;box-shadow:0 16px 34px rgba(74,79,54,.18)}
.dish i{position:absolute;left:-6px;top:-6px;width:78px;height:78px;border-radius:50%;background:#c2703a;color:#fffdf8;font:400 44px/78px 'Jua';box-shadow:0 6px 14px rgba(120,60,20,.28)}
.dish b{display:block;font:400 32px/1.2 'Jua';color:${올리브};margin-top:12px;white-space:nowrap;text-shadow:0 0 10px #f1ede6,0 0 10px #f1ede6}
.front{top:545px;height:1400px;width:660px;right:-14px}
.떼{position:absolute;z-index:8;left:20px;bottom:40px;width:500px;filter:drop-shadow(0 14px 24px rgba(74,79,54,.22))}
.꼬{position:absolute;z-index:9;right:96px;top:436px;width:150px;filter:drop-shadow(0 8px 14px rgba(74,79,54,.2))}
${아이폰 ? '.front{top:600px;height:1640px;width:690px}.떼{width:590px;bottom:60px}.꼬{top:484px;width:160px}' : ''}${아이패드 ? '.front{top:350px;height:1090px;width:600px}.떼{width:520px;bottom:20px}.꼬{top:262px;width:120px}' : ''}</style>
${머리('매주 새 레시피가<br>열려요', '월 · 수 · 금마다 새로 · 지금 300개 넘게')}${아이폰 ? 별(800, 130, 60) : 별(640, 210, 60)}${별(980, 300, 46, .9)}${별(330, 1200, 40, .8)}
${(아이폰 ? [[60, 600, 270], [150, 980, 270], [50, 1360, 270]] : 아이패드 ? [[60, 380, 190], [290, 480, 190], [80, 680, 190]] : [[52, 500, 240], [132, 820, 240], [46, 1140, 240]]).map(([x, y, w], i) => 접시(...[['fe_326', '월', '고등어김치찜'], ['n3053', '수', '매콤숙주두부찜'], ['n3091', '금', '유부 주먹밥']][i], x, y, w)).join('')}
<div class="front"><img src="${앱('40-홈-이번주')}"></div>
<img class="떼" src="${스티커('fr_03')}"><img class="꼬" src="${스티커('kb_08')}">`

// 🆕 02 오늘 뭐 먹지 — 「두부」 한 번
const 장두부 = () => 장({ 머리: '오늘 뭐 먹지?<br>재료로 골라요', 부제: '두부 하나만 쳐도 요리가 주르륵', 파일: '41-검색-두부', 곰: 'pc_02',
  포인트: [['🔍', '재료 이름으로', '두부 · 양파 · 감자'], ['🧊', '냉장고 재료로', '있는 걸로 뚝딱']],
  아이폰폰: '.front{width:690px;right:-20px;top:680px;height:1720px}.front img{object-position:left top}.duo{top:900px!important;left:30px}' })

// 🆕 03 계절 샘플 표지 여섯을 한데 (창업자 19:35 「계절별 샘플들있자나 그거를 한데 다 모아좋으면」)
const 장계절 = () => {
  const 폭 = 아이패드 ? 330 : 아이폰 ? 478 : 452, 틈 = 아이폰 ? 575 : 아이패드 ? 480 : 476, 위 = 아이폰 ? 590 : 아이패드 ? 385 : 486
  const 여섯 = [['여름', '여름', -3], ['가을', '가을', 2.5], ['핼러윈', '핼러윈', 2.5], ['크리스마스', '크리스마스', -2.5], ['크리스마스2', '겨울', -2], ['새해', '새해', 3]]
  return `<style>${공통}
.pola{position:absolute;z-index:4;background:#fffdf8;padding:14px 14px 0;border-radius:18px;box-shadow:0 18px 38px rgba(74,79,54,.2)}.pola img{width:100%;aspect-ratio:1/.91;object-fit:cover;object-position:50% 30%;display:block;border-radius:10px}
.pola b{display:block;font:400 ${아이패드 ? 28 : 34}px/1 'Jua';color:${올리브};text-align:center;padding:11px 0 13px}
.뾰{position:absolute;z-index:6;right:44px;top:${아이폰 ? 200 : 아이패드 ? 60 : 150}px;width:${아이패드 ? 190 : 270}px;filter:drop-shadow(0 10px 18px rgba(74,79,54,.2))}
.꼬{position:absolute;z-index:7;width:${아이패드 ? 110 : 140}px;left:470px;top:${위 + 틈 - (아이패드 ? 30 : 60)}px;filter:drop-shadow(0 8px 14px rgba(74,79,54,.2))}</style>
${머리('내 레시피북은<br>아기자기하게', '계절마다 새 스티커로 표지를 꾸며요')}${별(700, 120, 54)}${별(500, 500, 40, .9)}${별(1010, 960, 44)}${별(24, 1420, 40, .9)}
${여섯.map(([f, 이름, r], i) => `<div class="pola" style="width:${폭}px;transform:rotate(${r}deg);${아이패드 ? `left:${30 + (i % 3) * 346}px;top:${위 + Math.floor(i / 3) * 틈}px` : `left:${i % 2 ? 1080 - 폭 - 46 : 46}px;top:${위 + Math.floor(i / 2) * 틈 + (i % 2 ? 26 : 0)}px`}"><img src="${b64(join(ROOT, 'design/promo/스토어v9-계절샘플-2612', f + '.png'))}"><b>${이름}</b></div>`).join('')}
<img class="뾰" src="${스티커('xb_05')}"><img class="꼬" src="${스티커('kb_02')}">`
}

// 🧩 앱 화면 «조각» — 화면(390 폭)의 위에서 y 만큼 내려간 자리부터 보인다
const 조각 = (f, 이름, x, y, w, h, 위, r = 0, z = 4) => `<div class="조" style="left:${x}px;top:${y}px;width:${w}px;height:${h}px;transform:rotate(${r}deg);z-index:${z}"><div><img style="margin-top:${-위 * w / 390}px" src="${앱(f)}"></div><b>${이름}</b></div>`
const 조각CSS = `.조{position:absolute}.조>div{width:100%;height:100%;overflow:hidden;border-radius:34px;border:11px solid #fffdf8;background:#fffdf8;box-shadow:0 22px 46px rgba(74,79,54,.2)}.조 img{width:100%;display:block}
.조>b{position:absolute;left:26px;top:-28px;background:#c2703a;color:#fffdf8;font:400 34px/1 'Jua';padding:13px 24px 12px;border-radius:999px;box-shadow:0 8px 18px rgba(120,60,20,.24);white-space:nowrap}.친{position:absolute;z-index:8;filter:drop-shadow(0 10px 18px rgba(74,79,54,.2))}
${아이폰 ? '.판{position:absolute;inset:0;transform:translateY(165px) scale(1.0);transform-origin:50% 0}' : 아이패드 ? '.판{position:absolute;left:0;top:0;width:1080px;height:1920px;transform:translate(0,40px) scale(.72);transform-origin:50% 0}' : ''}`
const 친 = (k, x, y, w) => `<img class="친" style="left:${x}px;top:${y}px;width:${w}px" src="${스티커(k)}">`

// 🆕 04 장보기 ＋ 가계부 ＋ 주부의 장바구니 (창업자 19:38 「우리장바구니+가계부+장보기」)
const 장살림 = () => `<style>${공통}${조각CSS}</style>${머리('장보기부터<br>가계부까지', '살 것 적으면 금액까지 · 18년차 주부의 추천도')}${별(700, 120, 60)}${별(960, 330, 44, .9)}${별(60, 1000, 40, .85)}
<div class="판">${조각('42-장보기-금액', '장보기', 40, 510, 640, 440, 212, -2)}${조각('43-가계부', '가계부', 400, 960, 640, 460, 238, 2, 5)}${조각('44-주부의장바구니', '주부의 장바구니', 40, 1440, 640, 520, 0, -1.5, 6)}
${친('kc_01', 730, 560, 270)}${친('gp_gomtb', 60, 1040, 300)}${친('xb_07', 720, 1500, 320)}</div>`

// 🆕 05 카드 ＋ 레시피까지 한 장 (「레시피카드샘플도 다시만들어서 넣어보자」 · 19:43 「레시피카드+레시피를 공우할수있는게 들어가면 좋겠어」)
const 장카드 = () => `<style>${공통}${조각CSS}.카{position:absolute;border-radius:18px;overflow:hidden;box-shadow:0 18px 36px rgba(74,79,54,.24);border:8px solid #fffdf8;background:#fffdf8;z-index:4}.카 img{width:100%;display:block}
.긴{left:500px;top:500px;width:540px;transform:rotate(1.5deg);z-index:6;border-width:10px;border-radius:24px}.딱{position:absolute;z-index:9;background:#c2703a;color:#fffdf8;font:400 36px/1 'Jua';padding:15px 26px 14px;border-radius:999px;box-shadow:0 8px 18px rgba(120,60,20,.24);white-space:nowrap}</style>
${머리('레시피 카드로<br>친구에게 공유해요', '재료 · 만드는 법까지 카드 한 장으로 전송')}${별(760, 110, 60)}${별(1000, 330, 44, .9)}
<div class="판">${[['comic', 34, 500, -4], ['news', 262, 560, 3], ['game', 30, 806, 3], ['board', 262, 860, -3], ['receipt', 40, 1130, -3]].map(([k, x, y, r]) => `<div class="카" style="left:${x}px;top:${y}px;width:236px;transform:rotate(${r}deg)"><img src="${b64(join(ROOT, 'design/promo/스토어v9-카드여섯-2612', k + '.png'))}"></div>`).join('')}
<div class="카 긴"><img src="${b64(join(ROOT, 'design/promo/스토어v9-카드여섯-2612/긴장-상장.png'))}"></div>
<div class="딱" style="left:470px;top:1130px">재료 · 만드는 법까지</div>${친('fr_02', 40, 1500, 440)}${친('kb_09', 292, 1215, 180)}</div>`

// 🆕 06 해볼 것·최애 → 요리모드 → 일기 (창업자 19:40 「한장에 넣자」 · 19:44 「해볼 것 최애 북마크에 표시. 요리모드는 애매하게 잘려서 잘 모르겠어」 → 북마크 확대 · 요리모드는 화면 통째로)
const 찜 = (f, 이름, y, r) => { const w = 372, 배 = w / 186, 줌 = 5.2; return `<div class="찜" style="left:44px;top:${y}px;width:${w}px;height:${Math.round(222 * 배)}px;transform:rotate(${r}deg)"><div class="속"><img style="width:${390 * 배}px;margin:${-262 * 배}px 0 0 ${-12 * 배}px" src="${앱(f)}"></div>
<div class="돋"><img style="width:${390 * 줌}px;margin:${-262 * 줌}px 0 0 ${-149 * 줌}px" src="${앱(f)}"></div><b>${이름}</b></div>` }
const 장하루 = () => `<style>${공통}${조각CSS}
.찜{position:absolute;z-index:5}.찜 .속{width:100%;height:100%;overflow:hidden;border-radius:30px;border:10px solid #fffdf8;background:#f4f1ea;box-shadow:0 20px 42px rgba(74,79,54,.2)}.찜 .속 img,.돋 img{display:block;max-width:none}
.돋{position:absolute;right:-46px;top:-40px;width:180px;height:180px;border-radius:50%;overflow:hidden;border:9px solid #ffd54a;background:#f4f1ea;box-shadow:0 14px 28px rgba(120,90,20,.3)}
.찜>b{position:absolute;left:22px;top:-26px;background:#c2703a;color:#fffdf8;font:400 40px/1 'Jua';padding:14px 26px 13px;border-radius:999px;box-shadow:0 8px 18px rgba(120,60,20,.24)}</style>
${머리('찜해 두고, 만들고,<br>일기로 남겨요', '콕 누르면 해볼 것 · 한 번 더 누르면 최애')}${별(860, 130, 60)}${별(470, 930, 40, .9)}
<div class="판">${찜('45-해볼것', '해볼 것', 530, -2)}${찜('46-최애', '최애', 1030, 2)}${조각('47-요리모드-새김치찌개', '요리 모드', 512, 520, 524, 1134, 0, 1.5, 4)}${조각('26-창업자-일꾸', '한끼 일기', 44, 1520, 560, 480, 60, -2, 7)}
${친('gc_0801', 745, 1545, 300)}</div>`

// 🗂 8장 — ⛔순서가 곧 값어치다(앞 2~3장만 검색결과에 뜬다) · 파일 이름은 v8- 접두(latest-map)
const 장들 = {
  'v9-01-매주새레시피': 장매주,
  'v9-02-재료로골라요': 장두부,
  'v9-03-아기자기': 장계절,
  'v9-04-장보기가계부': 장살림,
  'v9-05-레시피카드': 장카드,
  'v9-06-찜요리일기': 장하루,
  'v9-07-캡처정리': 장01,
  'v9-08-왜만들었나': 장08,
}

const CHROMIUM = process.env.SMOKE_CHROMIUM
const br = await chromium.launch(CHROMIUM ? { executablePath: CHROMIUM } : {})
const p = await br.newPage({ viewport: { width: 1080, height: 캔버스높이 }, deviceScaleFactor: 2 })
// 🍎 파일 이름 접두 = 어느 가게 것인지(ios-/ipad-) · 애플 정확 픽셀(같은 비율이라 늘리기만 한다 · 알파 없이 RGB)
const 접두 = 인스타 ? 'insta-' : 아이폰 ? 'ios-' : 아이패드 ? 'ipad-' : ''
const 애플크기 = 인스타 ? [1080, 1440] : 아이폰 ? [1320, 2868] : 아이패드 ? [2064, 2752] : null
const 이름들 = []
for (const [이름0, 만들기] of Object.entries(장들)) {
  if (process.env.ONLY && !process.env.ONLY.split(',').some((k) => 이름0.includes(k))) continue
  const 이름 = 접두 ? 이름0.replace(/^v[89]-/, 접두) : 이름0
  if (process.env.HTML_DUMP) { writeFileSync(join(process.env.HTML_DUMP, 이름0 + '.html'), `<!doctype html><meta charset="utf-8">${만들기()}`); continue } // 🎬 릴스가 이 그림들을 그대로 움직인다(문서 저장소 design/promo/스토어그림릴스-2612)
  await p.setContent(`<!doctype html><meta charset="utf-8">${만들기()}`)
  await p.evaluate(() => document.fonts.ready)
  await p.waitForTimeout(350)
  await p.screenshot({ path: join(OUT, `${이름}.png`) })
  이름들.push(이름); console.log(`  ✅ ${이름}`)
}
await br.close()
// 🔎 검수판 — 8장을 한눈에(규칙 21). sharp 가 없어 Pillow. 애플 갈래는 먼저 정확 픽셀로 맞추고 RGB 로 굳힌다.
if (process.env.HTML_DUMP) process.exit(0)
const 검수판이름 = 접두 ? `${접두}검수판` : 'v8-검수판'
execFileSync('python3', ['-c', `from PIL import Image
fs=${JSON.stringify(이름들)}
target=${애플크기 ? JSON.stringify(애플크기) : 'None'}
for f in fs:
  if target:
    im=Image.open('${OUT}/'+f+'.png').convert('RGB')
    if im.size!=tuple(target): im=im.resize(tuple(target),Image.LANCZOS)
    im.save('${OUT}/'+f+'.png',optimize=True)
    assert Image.open('${OUT}/'+f+'.png').size==tuple(target), f
    assert Image.open('${OUT}/'+f+'.png').mode=='RGB', f
w=486; h=round(w*${캔버스높이}/1080)
sh=Image.new('RGB',(w*4+50,h*2+30),'white')
for i,f in enumerate(fs):
  sh.paste(Image.open('${OUT}/'+f+'.png').resize((w,h)),(10+(i%4)*(w+10),10+(i//4)*(h+10)))
sh.save('${OUT}/${검수판이름}.png')`])
console.log(`\n📸 8장 ＋ 검수판 → ${OUT}${애플크기 ? ` (애플 정확 픽셀 ${애플크기.join('×')} · RGB)` : ''}`)
