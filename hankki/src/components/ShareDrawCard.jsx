import { isPeakSeason, inCardWindow, seasonsNow } from '../season'
import { SEASON_CUTS } from '../data/cardSeasons'
import { useState, useMemo, useRef, useCallback, useEffect } from 'react'
import { toJpeg, toCanvas } from 'html-to-image'
import { 표지굽기, 예열굽기, 사파리엔진인가 } from '../coverEncode.js'   // 🎴📦 표지 = WebP q0.8(되면) · 아니면 JPEG q0.86 (2026-09-07) · 🍎 예열굽기 = 사파리 첫 굽기 그림 누락 대비 · 사파리엔진인가 = 칩 그림자 우회(2026-09-13)
import { fontCSS, fontOptFrom } from '../fontEmbed'
import Icon from './Icon'
import { useModalBack } from '../useBackHandler'
// 🍎 2026-09-13 — 아이폰 앱 안에선 「Play스토어」 대신 「App Store」. 심사 지침 2.3.10(다른 플랫폼 이름 금지) —
//    딸 아이폰 실물(09-12 17:59 문자 카드 · 18:00 사진첩 카드)에서 「Play스토어 '한끼' 검색」이 그대로 나갔다.
//    웹·안드로이드는 그대로. 카드 «그림 안 알약» 둘 ＋ 공유 «글» 둘 = 네 곳이 전부 이 한 줄을 본다.
import { 앱안인가 } from '../nativeAuth'
// 🏪 [2026-09-24] 찾는 글자 = shareCover 의 `스토어검색` 하나로(두 곳이 따로 놀아 표지만 늦게 고쳐진 적이 있다 · 2026-08-04)
import { 스토어검색, 자랑주소 } from '../shareCover'
// ⛔ UI엔 유니코드 이모지를 쓰지 않는다 — 우리 아이콘·스티커만(CLAUDE.md 핀).
//    v8.63에서 앱 전체를 정리할 때 이 시트는 '보류'로 빠져 🔄💌🖼🐻🐧가 남아 있었다(2026-07-29 정리).
import uiDuoHi from '../assets/stickers/photo/gp_duohi.png'

// 🎴 공유 "뽑기카드" — 레시피마다 스타일×곰펭 랜덤. 🔄로 다시뽑기(가챠), 공유는 Web Share.
// ⭐ 곰펭 풀 = src/assets/sharepool 폴더 전체를 glob → "폴더에 넣기만 하면 자동으로 다 쓰임"
//    (저장해두고 안 쓰는 문제를 코드가 구조적으로 차단. 새 포즈 추가 = 그냥 폴더에 넣으면 끝.)
const POOL = import.meta.glob('../assets/sharepool/*.png', { eager: true, query: '?url', import: 'default' })
const ENTRIES = Object.entries(POOL).map(([k, url]) => ({ name: k.split('/').pop(), url }))
// 🍳 **레시피 자랑 카드엔 음식·요리 컷만 쓴다.**
//    예전엔 포즈 컷(엄지·브이·인사)을 쓰고 요리 아이콘을 옆에 따로 붙였는데,
//    그게 허공에 뜬 것처럼 어색했다(창업자 "음식 빼, 카드 이상해져").
//    ⭐ 2026-07-29 풀 확장: sharepool 밖에 요리·음식 컷이 더 있었다
//       (창업자 "요리하는 거, 음식 먹고 들고 있고… 자산 많잖아" / "이거말고 더있잖아 찾아봐").
//       · `곰펭-에피소드-2507/낱개` → duo_cooking·cart·dessert / gom_shop·shop_walk / peng_shop
//       · `음식라이프-…/콤비장면` **2시트가 아예 안 잘려 있었다** → duo_cook·serve·eat·menu·tea·popcorn
//       · 여름 흰배경 컷(`sm_*`)은 앱엔 있었지만 카드 풀엔 없었다
//    ⚠️ duo_n_beer(맥주)는 전체이용가 때문에 제외.
const COOK = /^(gom_(carrot|dough|eat|heartplate|nyam|pan|pasta|pot|shop|shop_walk|surprise)|peng_(nyam|shop)|pn_(cake|drink|fruit|icecream)|duo_(cart|cook|cooking|dessert|eat|menu|popcorn|serve|tea|n_cheers|rest|shop))/
// 🏖 여름 스킨 전용 — 수박·냉면·빙수를 12월 카드에 올리면 이상하니까 여름 카드에서만 뽑는다.
const SUMMER = /^(sm_|duo_(bingsu|naengmyeon|watermelon))/
// 🎃 핼러윈 카드 배경 — 창업자 2026-08-03 *"아까 우리 펠트배경 하나 남은거 그거 자랑카드로 쓰면 어때"*
//   ⭐ 핼러윈 «팩» 배경으로는 밝아서 안 골랐던 판이다(빛 효과가 죽는다). 그런데 **카드는 정지 그림**이라
//      밝기가 흠이 아니고, 오히려 **펠트 질감이 우리 카드 6종엔 하나도 없는 결**이라 확 갈린다.
//   ⛔ 원본은 1254 정사각인데 카드는 1080×1350 이다 → **미리 4:5 로 잘라 파일로 굳혔다**
//      ( 로 맡기면 좌우 유령의집·무덤이 잘린다)
//   ⚠️ JPEG 다 — PNG(2.15MB)는 서비스워커 미리받기 한도 2MB를 넘어 **빌드가 막혔다.**
//      투명이 필요 없는 사진이라 JPEG 로 굽는다(품질 90 · 크로마 서브샘플링 끔 = 글자·선이 안 뭉갠다)
import HW_FELT from '../assets/cardbg/hw_felt.jpg'
import HW_NIGHT_BG from '../assets/decorbg/halloween-night.webp'   // 🎃🌙 [창업자 2026-09-29 「어두운카드도 넣자 레꾸자랑은」] 꾸미기 「핼러윈 밤」 배경과 같은 그림
// 🎃 펠트 소품 — 창업자 2026-08-03 *"필요하면 써 자랑카드꾸밀때"* (3×3 로 다시 뽑아준 시트)
//   ⭐ 배경과 **같은 펠트 소재**라 카드 위에서 결이 안 싸운다.
//   ⚠️ hwf_04(검은고양이)는 유료팩 `hs_04` 와 «소재»가 겹치지만 **그대로 쓴다** —
//      창업자 2026-08-03 *"똑같은 거 안주면 되지 **아이템까지 다 안겹치게 갈순없어**"*
//      ⭐ 기준은 «같은 그림인가»지 «같은 소재인가»가 아니다. 펠트 자수 ↔ PET 필름은 마감이 완전히 다르다.
//      📌 클로드가 과하게 뺐다가 되돌린 것 — 원칙을 넓게 적용하면 쓸 게 없어진다.
//   ⚠️ 배경 그림에 이미 호박·유령의집·거미줄·박쥐가 있다 → **세 개만** 얹는다. 더 붙이면 복잡해진다.
const HWF = Object.values(import.meta.glob('../assets/cardbg/hwf/*.png', { eager: true, query: '?url', import: 'default' }))
// 🎃 핼러윈 스킨엔 **핼러윈 애들만** 올린다 (창업자 *"거기에는 딱 할로윈애들만 넣을 수있게"*)
//   여름 스킨이 여름 컷만 쓰는 것과 같은 규칙 — 배경이 세니까 아무 컷이나 얹으면 결이 죽는다.
const HALLOWEEN = /^hw_/
// 🎄 크리스마스 코스튬(xk_) — 크리스마스 카드에서만(한복·해골처럼 사철 카드로 안 새게)
const XMAS = /^xk_/
// 🎄 [창업자 2026-11-10 확정] 크리스마스 카드 2종 바탕 = 홈과 «같은 그림»(쿠키 하늘 ＋ 과자집 마을 · 코코아 밤)
import XM_TOP from '../assets/season/xmas-top.webp'
import XM_HOUSE from '../assets/season/xmas-house.webp'
import XM_TOP_N from '../assets/season/xmas-top-night.webp'
import XM_HOUSE_N from '../assets/season/xmas-house-night.webp'
const XMF = Object.values(import.meta.glob('../assets/stickers/season/xg0*.webp', { eager: true, query: '?url', import: 'default' }))
// 🐑 [창업자 2026-12-04] 새해 카드 2종 — 바탕 = 새해 홈 한지 양 마을(같은 그림) · 소품 = 1월 레꾸 새해 스티커 · 옷 = 한복(nyb_) 새해 카드에서만
const NEWYEAR = /^nyb_/
import NY_VILLAGE from '../assets/season/newyear-card-village.webp'
const NYF = Object.values(import.meta.glob('../assets/stickers/photo/nys0[12456].png', { eager: true, query: '?url', import: 'default' }))
// 🏮 추석 카드 배경 — 창업자 2026-08-03 *"이쁘게 만들어줘 카드 추석자랑카드에 조각보넣던가.."*
//   ⭐ 조각보는 **무료 드립 배경**이라 유료팩 누수 걱정이 없다(배경 README 배정표).
//      핼러윈이 펠트면 추석은 조각보 — 둘 다 «천 소재»라 계절 카드끼리 결이 맞는다.
//   가운데 얼룩 7.4(추석 팩 배경 14.2보다 깨끗) · 밝기 187.6 → 글자는 크림 판 위에 올린다.
import CS_JOGAKBO from '../assets/cardbg/cs_jogakbo.jpg'
const HANBOK = /^(cs_|hb)/   // 한복 = 추석 카드에서만
const pickPool = (re, withSummer) => {
  const ok = (n) => COOK.test(n) || (withSummer && SUMMER.test(n))
  const hit = ENTRIES.filter((e) => re.test(e.name) && ok(e.name))
  return hit.length ? hit : ENTRIES.filter((e) => re.test(e.name))   // 없으면 전체로 폴백
}
// 📸 씬 풀 — **배경이 통째로 그려진 컷**(주방·마트·캠핑·야시장·노을 피크닉).
//    배경만 지우면 그림이 부서지고, 그대로 큰 히어로로 쓰면 "카드 속 카드"처럼 겉돈다.
//    그래서 **폴라로이드 카드의 사진 자리에만** 쓴다 — 거긴 원래 네모 사진 자리라
//    배경이 있는 게 오히려 자연스럽다(빈 그라데이션이던 자리가 채워진다).
//    ⚠️ 흰 테두리 두른 띠부씰 버전은 꾸미기 스티커용으로 따로 있다(docs `낱개-씬-띠부씰`).
const SCENES = Object.entries(import.meta.glob('../assets/scenepool/*.png', { eager: true, query: '?url', import: 'default' }))
  .map(([k, url]) => ({ name: k.split('/').pop(), url, scene: true }))

// 🏖🏖 **[창업자 2026-09-02] 여름 씬은 여름에만 나온다** — *"여름씬은 이제 빼도 될 것 같아."*
//
//   ⛔⛔ **씬 풀엔 계절이 «아예» 없었다.** 폴라로이드는 65% 확률로 여기서 뽑는데,
//      11/15 카드를 찍었더니 **모래성 쌓는 바닷가**가 나왔다(실물로 잡았다 · 절대원칙 21).
//      🔢 계산하면 11월 폴라로이드의 약 26% 가 여름 씬이었다(0.65 × 4/10).
//   📌 2026-08-04 창업자 제보 *"자랑카드 여름가을같이돌아감"* 과 **같은 모양**이다 —
//      그때는 아치 뼈대의 «기본 옷»이 통째로 가을이었고, 이번은 씬 풀이다.
//
//   🔍 **10장을 다 열어 보고 골랐다**(눈으로 · 규칙 21). 잣대 = **옷차림 ＋ 여름 물건**
//      · `pool` 수영복·튜브·야자수 ／ `sandcastle` 바다·모래성 ／
//        `picnic` **수박** ／ `night_market` 민소매·반바지
//   ⭐ **`camp` 는 «안» 뺐다** — 밤 모닥불 ＋ 담요 ＋ 뜨거운 컵이라 **오히려 가을에 맞다.**
//      ⏳ `walk`(반팔 ＋ 아이스 음료)는 애매해서 남겼다 — 창업자가 빼라고 하면 이 정규식에 한 낱말만 더한다.
//   ⛔ 파일을 지우지 «않는다» — 여름이 오면 그대로 다시 나온다(한 번 만든 것을 버리지 않는다).
const SUMMER_SCENE = /^scene_(pool|sandcastle|picnic|night_market|walk)\./
// 🐧🧥 **[2026-09-05] 씬에도 옛 펭펭이 있었다 — 9/2 에 «솔로·콤비»만 내리고 «씬»은 아무도 안 봤다.**
//   📮 창업자 = *"랜덩카드 뽑기에서 또 옛날 펭펭있어;;"* (스샷 = `scene_cook_kitchen` · 흰 코트 · 벨트 없음)
//   🔍 10장을 «다 열어 보고» 골랐다(규칙 21) — 잣대는 9/2 와 같다(연한 코트 · 벨트 없음)
//      옛 펭펭 = `camp` · `cook_kitchen` · `market` · `movie` · `soup` ＋ 여름의 `sandcastle` · `picnic`
//      괜찮음 = `pool`(튜브) · `night_market`(원피스) · `walk`(원피스)
//   📌 폴라로이드는 65% 로 여기서 뽑는다 — 9월 씬 6장 중 5장이 옛 펭펭이라 **폴라로이드의 절반 넘게**가 그 펭펭이었다.
//   ⛔ 파일은 «안» 지운다(꾸미기 띠부씰 판이 같은 그림을 따로 쓴다) — 카드 뽑기 풀에서만 내린다.
//   ⭐ `walk` 를 여름 묶음에 «넣었다» — 옛 펭펭 5장을 내리면 사철 씬이 `walk` «한 장»만 남아
//      폴라로이드 65% 가 «같은 사진»이 된다. 반팔·아이스 음료라 여름이 맞기도 하다.
//      → 사철 폴라로이드는 씬 없이 캐릭터 풀(pjs_·duos_·gom_)에서 뽑는다 — 창업자 *"카드는 다양하게 나와야 예뻐(캐릭터가)"*
//   ✅ 📮 창업자 10:16 = *"여름껀 다 빼자"* → 여름 씬은 여름에도 «안» 나온다. 옛 씬 10장이 전부 풀에서 빠졌다.
//      ＝ 지금은 씬 = 0 → 폴라로이드도 캐릭터 풀(pjs_·duos_·gom_)에서 뽑는다.
//   ⭐ 창업자가 «정본 펭펭 배경 씬»(영화·불꽃·기차·서재 / 가을 4)을 다시 보내주기로 했다 —
//      `scenepool/` 에 넣기만 하면 저절로 다시 찬다(⛔아래 두 정규식에 안 걸리는 새 이름으로).
const OLD_PENG_SCENE = /^scene_(camp|cook_kitchen|market|movie|soup|sandcastle|picnic)\./
// 👀👀 **[전수검사 끝 · 2026-09-16] 43장을 «그림을 열어» 다 봤다 — 창업자 «이것도 네가 눈으로 전수검사해줘. 직접봐.»**
//   🔢 본 것 = 사철 펭펭 pjs_ 8 · 콤비 duos_ 15 · 가을 pj_01~04 ＋ au_b15·au_b16 · 추석 cs_b02 · 씬 13
//   ✅ **42장은 정본**이다 — 벨트 버클 ＋ 진한 베이지. (cs_b02 는 한복이라 코트 잣대가 안 통해 얼굴로 봤다)
//   🚨 **딱 하나 옛 펭펭이 남아 있다 = `scene_n_09`(캠핑)** — 연한 크림 · 벨트 없음 · 코트색 잣대(R-B) **11.6**
//      (옛 펭펭 11~15 · 정본 30~52 — pj_03·pjs_01 을 나란히 놓고 눈으로도 확인했다)
//   ✅✅ **창업자 판정 = «둘다 그냥 둬도돼 ㅋㅋ» (2026-09-16 19:33)** → ⛔**빼지 않는다. 이대로 둔다.**
//      ⛔⛔ **다음 세션이 이걸 「새로 찾은 옛 펭펭」이라 여기고 또 빼지 말 것** — 창업자가 보고 남기기로 정했다.
//   🐧💙 ＋ `scene_np01_cinema` 오른쪽에 **파란 펭귄**(선글라스·헌팅캡)이 있다. 한끼 친구들 다섯에 없는 애다.
//      📮 창업자 = *"파랑펭귄은 일부러한건 아닌데 귀엽네 ㅋㅋ"* → **그대로 둔다.** ⛔지우지 말 것.
//   ⭐⭐ **왜 이름 거름망이 이걸 못 잡았나** — 위 정규식은 «이름»으로 거른다(`scene_camp` 같은).
//      그런데 `scene_n_09` 는 **「새 씬」 이름표를 달고 들어왔고 그림만 옛 펭펭**이었다.
//      📌 **이름으로 거르면 이름만 바꿔 들어온 것은 못 막는다.** 그래서 눈으로 본 것이다.
const scenesNow = () => SCENES.filter((s) => !OLD_PENG_SCENE.test(s.name) && !SUMMER_SCENE.test(s.name))

const GOM = pickPool(/^gom_/)
// 🐧🧥 **옛 펭펭은 카드에서 «전부» 내렸다** (창업자 2026-09-02)
//   📮 *"연한베이지트렌치랑 트렌치에 벨트없는거."*
//      *"그건 얼굴도 펭펭이 조금 이상해 다 빼야해"* · *"부족한거 다시뽑아줄게 그펭펭은 다 빼자"*
//   🔢 코트색을 재니 갈래가 «둘»로 딱 갈렸다 (몸통 아래 밝은 면 평균 · **R−B 가 클수록 진한 베이지**)
//        사철 `peng_*`·`pn_*` 9컷 = **11~15**(거의 흰색 · 벨트 없음)
//        정본 `au_b08`·`pj_01`~`04`   = **30~52**(베이지 · 벨트 버클)
//      → 창업자가 말한 「연한 베이지 · 벨트 없음」이 **사철 9컷에 정확히 걸린다.**
//   ⛔⛔ **파일은 «안» 지운다** — `LabSheet.jsx` 와 홈 「다음에 뭐 할까」 카드가 같은 그림을 따로 쓴다.
//      여기서 «카드 뽑기 풀»에서만 내린다.
//   ⭐ 새 정본 사철 컷이 오면 `sharepool/` 에 **`pjs_` 로 넣기만 하면** 이 줄이 저절로 다시 찬다
//      (⛔목록을 손으로 적지 않는다 — 폴더가 곧 목록이다).
//   ⚠️ 그동안 **사철 펭펭 = 0** 이다. 9~11월엔 가을 정본 5컷이 대신하고,
//      12~8월엔 펭펭이 «안 나온다» → 아래 뽑기에서 곰·콤비로 비켜 가게 막아 뒀다.
const PENG = pickPool(/^pjs_/)
// 🐻🐧🧥 **콤비도 «전부» 내렸다** (창업자 2026-09-02 저녁 · 갈래 셋 중 「콤비 12컷을 다 내린다」)
//   📮 창업자 = *"둘이 장보는 컷에 펭펭이 옛컷이네.."*
//   ⛔⛔ **장보는 둘만이 아니었다 — 12컷을 다 열어보니 «전부» 그 옛 펭펭이다**(연한 베이지 트렌치 · 벨트 없음).
//      한 세트로 그려진 것이라 당연한데, 낮에 「솔로 펭펭」만 내리고 **콤비는 안 봤다.**
//      📌 **같은 그림이 «둘이 있는 컷»에도 들어 있다** — 한쪽만 내리면 절반만 고친 것이다.
//   🔢 그래서 낮의 고침이 오히려 눈에 더 띄게 만들었다 — 솔로 펭 자리(28%)가 콤비로 흘러
//      **사철 카드의 약 절반이 콤비 = 전부 옛 펭펭**이 됐다.
//   ⭐ 새 정본 콤비가 오면 `sharepool/` 에 **`duos_` 로 넣기만 하면** 이 줄이 저절로 다시 찬다
//   ⚠️ 그동안 **사철 콤비 = 0** 이다 → 사철 카드는 꼬르곰만 나온다(가을엔 정본 펭펭 넷 ＋ `au_b15`·`au_b16`).
//   ✅ **가을 콤비 `au_b15`·`au_b16` 은 그대로 둔다** — 열어보니 «벨트 버클 있는 진한 베이지»라 정본 쪽이다.
const DUO = pickPool(/^duos_/)

// 🍂 계절·이벤트 캐릭터 컷 — **창이 열렸을 때만** 기본 스킨 풀에 얹는다.
//
// ⭐ 왜 이게 스킨보다 먼저인가 = **"카드는 그릇, 스티커가 내용"**
//    (`docs/시즌-업데이트-전략-2026-07-29.md` §8) — 카드는 캐릭터 풀에서 뽑아 채우므로
//    **스킨을 새로 안 만들어도 가을 컷이 들어오는 순간 카드가 새로워진다.**
//    그래서 계절마다 스킨은 1~2장이면 충분하고, 개수를 늘리면 오히려 뽑기 확률이 묽어진다.
//
// ⚠️ **꾸미기 서랍 자산(`stickers/photo`)을 그대로 재사용한다 — 파일을 두 벌 두지 않는다.**
//    처음엔 `sharepool/`에 `sc_*`로 57개를 복사했는데, **Vite가 내용이 같은 파일을 하나로 합쳐**
//    출력은 같았지만 저장소에 같은 PNG가 두 벌씩(≈20MB) 쌓였다. 그래서 목록으로만 가리킨다.
//    (그때 테스트가 "계절 컷 0종"이라고 나온 것도 이 합쳐짐 때문 — 코드가 아니라 이름 문제였다)
// 📦 **세트 목록은 `src/data/cardSeasons.js` 로 옮겼다** (2026-08-03).
//    안내 페이지(`data/whatsnew.js`)가 *"9/1 에 뭐가 열리나"* 를 말하려면 같은 목록을 읽어야 하는데,
//    이 파일은 곰펭 PNG 를 통째로 glob 하는 무거운 컴포넌트라 홈이 그걸 끌어오게 된다.
//    ⛔ 목록을 두 벌 적으면 반드시 어긋난다 → 데이터만 떼고 그림은 여기서 붙인다.
const DECOR = import.meta.glob('../assets/stickers/photo/*.png', { eager: true, query: '?url', import: 'default' })
const decorUrl = (k) => DECOR[`../assets/stickers/photo/${k}.png`]
// ⚠️ 함수로 둔다(상수 아님) — 모듈은 한 번만 읽히므로 상수로 굳히면 앱을 켜둔 채 날짜가
//    넘어갈 때 안 바뀐다. 뽑을 때마다 계산한다.
const seasonCuts = (kind) => SEASON_CUTS
  .filter((s) => inCardWindow(s))
  .flatMap((s) => s[kind].map((k) => ({ name: k + '.png', url: decorUrl(k) })))
  .filter((e) => e.url)
// 🎃 **코스튬(hw_)은 핼러윈 카드 밖으로 안 나간다** (창업자 2026-08-03
//   *"추석에는 한복, 할로윈은 코스튬복장애들만 붙게 만들어줘"*)
//   ⛔ 안 막으면 어떻게 되나 — **추석 창(9/1~10/15)과 핼러윈 창(10/1~11/2)이 15일 겹친다.**
//      그동안 한복 곰과 해골 펭펭이 «같은 뽑기 풀»에 들어가 warm·panel 같은 사철 카드에 뒤섞인다.
//   ⭐ 한복(cs_·hb)은 추석 창에만 열리니 저절로 「추석에는 한복」이 되고,
//      코스튬은 여기서 걸러 **펠트 배경 핼러윈 카드에서만** 나오게 한다.
// ⛔ 계절 «옷»(한복·코스튬)은 사철 카드로 안 나간다 — 각자 전용 카드에서만.
//   안 막으면 추석 창(9/1~10/15)과 핼러윈 창(10/1~11/2)이 15일 겹쳐 한복과 해골이 뒤섞인다.
const notHw = (a) => a.filter((e) => !HALLOWEEN.test(e.name) && !HANBOK.test(e.name) && !XMAS.test(e.name) && !NEWYEAR.test(e.name))
const xmOnly = (kind) => seasonCuts(kind).filter((e) => XMAS.test(e.name))
const nyOnly = (kind) => seasonCuts(kind).filter((e) => NEWYEAR.test(e.name))
const gomPool = () => [...GOM, ...notHw(seasonCuts('gom'))]
const pengPool = () => [...PENG, ...notHw(seasonCuts('peng'))]
const duoPool = () => [...DUO, ...notHw(seasonCuts('duo'))]
// 👥 [창업자 2026-12-28 「기본카드에 캐릭터가 애들도 골고루들어가면 좋겠다는 뜻이었어」] 카롱·뾰미·꼬비 = 평상복 단독컷 → 기본 카드에 다섯이 고르게
//    sharepool/ 에 `ka_`(카롱)·`xb_`(뾰미 · 꼬리 큰 확정판)·`kb_`(꼬비)·`fr_`(셋·넷이 함께 웃긴 컷) 로 넣기만 하면 저절로 찬다(폴더가 곧 목록)
const 친구들 = () => [[pickPool(/^ka_/), 철옷(['karong'])], [pickPool(/^xb_/), 철옷(['ppyomi'])], [pickPool(/^kb_/), 철옷(['kkobi'])], [pickPool(/^fr_/), 철옷(['duo', 'all'])]]
// 🧣 [창업자 2026-12-28 「애들 옷 겨울 옷입힌거 좀 뽑아줄래」·「2+1 3+1도 뽑아줘 전체도 좋고」] 겨울옷 28컷 — 겨울(12~2월)에만 기본 카드에 나온다
//    sharepool/ 에 `win_gom_`·`win_peng_`·`win_karong_`·`win_ppyomi_`·`win_kkobi_`·`win_duo_`(함께)·`win_all_`(다섯) 로 넣으면 저절로 찬다
//    🍂 [창업자 2026-12-28 「계절별로 뽑아서 카드에 넣는걸로 하자」] 철마다 앞글자만 바꿔 넣으면 저절로 갈아입는다 — 봄 spr_ · 여름 sum_ · 가을 aut_ · 겨울 win_
const 철앞글자 = { spring: 'spr', summer: 'sum', autumn: 'aut', winter: 'win' }
const 철옷 = (누구) => { const 앞 = `${철앞글자[seasonsNow()[0]]}_`; return ENTRIES.filter((e) => e.name.startsWith(앞) && 누구.some((k) => e.name.startsWith(`${앞}${k}_`))) }
// 여름 스킨은 **여름 컷만** — 요리 컷이 섞이면 바다·물결 배경에 여름 느낌이 죽는다.
const summerOnly = (re) => {
  const hit = ENTRIES.filter((e) => re.test(e.name) && SUMMER.test(e.name))
  return hit.length ? hit : pickPool(re)
}
const S_GOM = summerOnly(/^(gom_|sm_gom_)/)
// ⛔⛔ **여기가 «뒷문»이었다** — 낮에 `PENG` 만 고치고 이 줄을 안 봐서
//    여름 스킨에선 옛 펭펭(`peng_`·`pn_`)과 옛 콤비(`duo_`)가 그대로 나오고 있었다.
//    📌 같은 것을 고르는 자리가 «둘»이면 둘 다 고쳐야 한다(2026-09-02).
//    ✅ `sm_peng_`·`sm_duo_` 는 남긴다 — 여름 «원피스» 차림이라 이번 잣대(트렌치·벨트)에 안 걸린다.
//       ⏳ 그 넷을 어떻게 할지는 창업자 판정 대기(여름 카드는 지금 안 뜬다 — 급하지 않다).
const S_PENG = summerOnly(/^(pjs_|sm_peng_)/)
const S_DUO = summerOnly(/^(duos_|sm_duo_)/)
// 🎃 핼러윈 전용 풀 — `seasonCuts()` 가 창이 열렸을 때만 넣어주므로 그 안에서 hw_ 만 걸러낸다.
//   ⛔ 상수로 굳히지 말 것(창이 열리고 닫힌다) → 함수다.
const hwOnly = (kind) => seasonCuts(kind).filter((e) => HALLOWEEN.test(e.name))
// 🏮 추석 전용 풀 — 창업자 *"추석에는 한복, 할로윈은 코스튬복장애들만 붙게 만들어줘"*
const csOnly = (kind) => seasonCuts(kind).filter((e) => HANBOK.test(e.name))

// 📌 계절 캐릭터 컷은 `seasonCuts()` 가 **창이 열렸을 때만** 넣어주므로 스킨별로 따로 거를 필요가 없다.
//    (아치 스킨은 이제 가을 전용이 아니라 **사철 뼈대**다 — 옷만 계절마다 갈아입는다)

const rnd = (a) => a[Math.floor(Math.random() * a.length)]
const titleFont = (t) => { const n = String(t).replace(/\s/g, '').length; return n <= 5 ? 104 : n <= 7 ? 88 : n <= 9 ? 74 : 62 }

// 레시피 태그: 실제 데이터(카테고리·태그)에서. 없으면 담백한 기본.
function tagsOf(recipe) {
  const t = [...(recipe?.tags || [])]
  if (recipe?.category && !t.includes(recipe.category)) t.unshift(recipe.category)
  return (t.length ? t : ['오늘의 한끼']).slice(0, 2)
}

// 스타일별 카테고리 규칙(적재적소): 콤비는 넓은 스타일(홀로·팝·여름)에만.
// 🎃 [창업자 2026-10-16 「레꾸자랑도 할로윈이 젤먼저보이고」] 시트를 처음 열 때(첫판)는 명절 카드만 — 「다시 뽑기」부터는 전부 섞는다.
function drawState(첫판 = false) {
  // ⚠️ 스티커는 철이 지나도 순서만 밀리지만, **카드 스킨은 뽑기 풀에서 아예 빠진다**(한정 수집감).
  //    ✅✅ **[창업자 확정 2026-08-29] 카드 스킨은 «전환기 겹침을 안 쓴다» — 계절 첫날에 바로 갈아탄다.**
  //       📮 창업자 = *"레꾸자랑은 9월에는 여름꺼는 빠지는거 아냐?"* → *"**9월1일에 빼야지 가을시작이니까.**"*
  //       🔢 고치기 «전» 실측 = 8/31 여름✅ ／ **9/01~9/14 여름✅가을✅(둘 다)** ／ 9/15 여름⛔
  //          → 아래 `isPeakSeason` 으로 바꿔서 **9/1 에 여름이 빠진다.**
  //       ⭐ 스티커는 **겹침을 그대로 둔다** — 창업자 2026-07-30 *"여름에 준비한 아이템들은 며칠 못하고…"*
  //          갈래가 다르다: **스티커 = 손에 남겨두는 것 / 카드 스킨 = 한정이라 계절이 바뀌면 갈아탄다.**
  //       ⛔⛔ **내가 여기서 두 번 틀렸다** — ①`SEASON_AT`(월 기준)만 읽고 「9/1에 빠진다」고 단정
  //          (`isSeason` 을 안 돌렸다) ②그래서 이 주석을 「낡았다」며 고쳤다가 되돌렸다.
  //          📌 상수만 보고 함수의 답을 짐작하지 말 것 — 겹침 로직이 그 위에 한 겹 더 있었다(규칙 18).
  // ⭐ **뼈대 6종은 항상 같고, 옷만 계절마다 갈아입는다**(위 옷장 주석 참고).
  //    그래서 "기본 카드 / 계절 카드" 구분이 없다 — 9월엔 6장이 전부 가을 옷이다.
  //    카드 수가 안 늘어 뽑기 확률도 안 묽어진다(6장 = 각 17%).
  // 🏖 `summer`(해·바다·물결)만 예외 — 물결·수평선이 여름 전용 구조물이라 옷만 갈아입힐 수가 없다.
  //    → **여름에만 한 장 더 얹는 이벤트 카드**로 둔다(여름엔 7장).
  // 🎃 핼러윈도 여름과 같은 «한정 한 장» — 창이 열린 동안만 뽑기 풀에 얹는다.
  //    창은 `cardSeasons.js` 의 hw(10-01~11-02)를 그대로 쓴다 ⛔날짜를 여기 또 적지 말 것(어긋난다)
  const seasonOpen = (k) => SEASON_CUTS.some((s) => s.key === k && inCardWindow(s))
  const hwOpen = seasonOpen('hw'), csOpen = seasonOpen('cs'), xmOpen = seasonOpen('xm'), nyOpen = seasonOpen('ny')
  const pool = ['warm', 'panel', 'pola', 'mag', 'arch', 'night',
    'receipt', 'news', 'comic', 'board', 'award', 'game',   // 🎨 [창업자 2026-12-28 6종 다] 영수증·신문·만화·칠판·상장·게임
    // 🍂 `isPeakSeason` = 전환기 겹침을 «안» 센다 → **9/1 에 여름 스킨이 바로 빠진다**
    //    (창업자 확정 2026-08-29 = *"9월1일에 빼야지 가을시작이니까."* · ⛔`isSeason` 이면 9/14 까지 남는다)
    ...(isPeakSeason('summer') ? ['summer'] : []),
    ...(hwOpen ? ['halloween', 'hwn_poster', 'hwn_moon', 'hwn_invite'] : []), ...(csOpen ? ['chuseok'] : []),
    ...(xmOpen ? ['xmas', 'xmas_night'] : []),   // 🎄 12/01~12/31
    ...(nyOpen ? ['newyear', 'newyear_night'] : []),   // 🐑 01/01~02/28
    // 🍂🍂 **[창업자 확정 2026-09-02] 11월엔 «둘 다» 얹는다** — *"11월은 둘가추가하자."*
    //   ⭐ 11/3 부터 덤(추석·핼러윈)이 다 빠져 **기본 6장만 남던 자리**다. 이제 11월이 **8장**이 된다.
    //   ⛔ 날짜를 여기 또 적지 «않는다» — `isLateAutumn`(LATE_AUTUMN_MONTH) 한 곳이 늦가을의 유일한 정의다.
    //      그래서 **옷(늦가을)과 뼈대(둘)가 «같은 날» 같이 온다** — 11월 1일에 화면이 확 바뀐다.
    //   🔢 뽑기 확률 = 6장 각 16.7% → **8장 각 12.5%**(창업자가 그 값을 보고 「둘 다」로 정했다)
    ...(isLateAutumn() ? ['post', 'ticket'] : [])]
  const 첫판들 = 첫판 && hwOpen ? ['halloween', 'hwn_poster', 'hwn_moon', 'hwn_invite'] : 첫판 && xmOpen ? ['xmas', 'xmas_night'] : 첫판 && nyOpen ? ['newyear', 'newyear_night'] : null   // 🎄 크리스마스도 «맨 앞에»
  const key = (() => {
    try { const v = new URLSearchParams(location.search).get('card'); if (v && SKINS[v]) return v } catch { /* noop */ }
    return rnd(첫판들 || pool)
  })()
  // 옷은 **뽑을 때** 정한다(상수로 굳히면 앱을 켜둔 채 계절이 넘어갈 때 안 바뀐다)
  const skin = { ...SKINS[key], W: wearOf(key) }
  // 밤·여름은 콤비도 잘 어울리고, 나머지는 솔로 위주(캐릭터가 크게 들어가서)
  // 여름 스킨만 여름 컷(수박·빙수·바비큐)까지 포함한 풀에서 뽑는다.
  const r = Math.random()
  const [g, p, d] = key === 'summer' ? [S_GOM, S_PENG, S_DUO]
    : (key === 'halloween' || key === 'halloween_night' || key.startsWith('hwn_')) ? [hwOnly('gom'), hwOnly('peng'), hwOnly('duo')]
      : key === 'chuseok' ? [csOnly('gom'), csOnly('peng'), csOnly('duo')]
      : key.startsWith('xmas') ? [xmOnly('gom'), xmOnly('peng'), xmOnly('duo')]
      : key.startsWith('newyear') ? [nyOnly('gom'), nyOnly('peng'), nyOnly('duo')]
      : [gomPool(), pengPool(), duoPool()]
  const 씬 = scenesNow()   // 🏖 여름 씬은 여름에만 (위 `scenesNow` 주석 참고)
  const 기본인가 = ['warm', 'panel', 'pola', 'mag', 'arch', 'night', 'receipt', 'news', 'comic', 'board', 'award', 'game'].includes(key)
  // 👥 기본 카드 = 먼저 «누구»를 고르고(다섯 고르게 · 아치·밤은 콤비까지 여섯) 그다음 그 친구의 컷을 뽑는다 — 컷 수가 많은 친구가 더 나오지 않게
  //    🧣 고른 친구의 «그 철 옷» 컷이 60%(그 철 그림이 없으면 평상복만) — 평상복도 섞여서 새 컷이 묻히지 않는다
  const 누구 = [[g, 철옷(['gom'])], [p, 철옷(['peng'])], ...친구들(), ...((key === 'arch' || key === 'night') ? [[d, []]] : [])]
    .map(([평소, 철]) => (철.length && (!평소.length || Math.random() < 0.6) ? 철 : 평소)).filter((a) => a.length)
  const cat = key === 'pola' && 씬.length && r < 0.3 ? 씬     // 폴라로이드 씬엔 곰·펭만 있어 65% → 30%
    : 기본인가 ? rnd(누구)
    : key === 'pola' && 씬.length && r < 0.65 ? 씬     // 폴라로이드는 씬 사진 위주
    : (key === 'night' || key === 'summer' || key === 'arch')
      // ⛔ **펭 자리도 비어 있을 수 있다** — 2026-09-02 에 옛 펭펭을 다 내려서 사철 펭 = 0 이 됐다.
      //    안 막으면 `rnd([])` → 아래 마지막 줄의 폴백이 «전체 풀»로 새어 **방금 내린 컷이 되살아난다.**
      ? (r < 0.5 ? g : r < 0.78 ? (p.length ? p : (d.length ? d : g)) : (d.length ? d : g))
      : (key === 'halloween' || key === 'halloween_night' || key.startsWith('hwn_') || key === 'chuseok' || key.startsWith('xmas') || key.startsWith('newyear'))
        // 곰·펭·콤비 골고루 — ⚠️ **콤비가 없으면 그 몫을 곰에게 몰지 말고 반반으로 나눈다.**
        //   안 그러면 곰 65% · 펭 35% 가 된다(추석은 콤비가 없어서 실제로 5판 중 4판이 곰이었다).
        //   📌 「명단이 2:2니까 반반이겠지」는 «명단»이지 «확률»이 아니다. 뽑아 보고 세야 안다.
        ? (d.length ? (r < 0.4 ? g : r < 0.75 ? p : d) : (r < 0.5 ? g : p))
      : (r < 0.68 ? g : (p.length ? p : g))
  // ⛔⛔ 마지막 폴백을 `ENTRIES`(폴더 전체)로 두면 **내린 컷이 뒷문으로 되살아난다**(2026-09-02).
  //    곰 풀로 떨어뜨린다 — 곰은 23컷이라 빌 일이 없다.
  const 고른풀 = cat.length ? cat : (gomPool().length ? gomPool() : ENTRIES)
  return { skin, char: rnd(고른풀), no: 2 + Math.floor(Math.random() * 46) }
}

// 🔆 이 색 «위»에 글자를 얹을 때 흰 글자가 나을까 검은 글자가 나을까.
//    표준 상대 밝기(sRGB 가중치)로 재고 0.6 을 기준으로 가른다.
const onColor = (hex) => {
  const m = /^#?([0-9a-f]{6})$/i.exec(String(hex || '').trim())
  if (!m) return '#fffdf8'
  const n = parseInt(m[1], 16)
  const lum = (0.299 * ((n >> 16) & 255) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) / 255
  return lum > 0.6 ? '#2b2118' : '#fffdf8'
}

const DIE = 'drop-shadow(2px 0 0 #fff) drop-shadow(-2px 0 0 #fff) drop-shadow(0 2px 0 #fff) drop-shadow(0 -2px 0 #fff) drop-shadow(0 16px 22px rgba(60,40,25,.26))'
// 🎴 뼈대 6종 + 여름 1 — **색이 아니라 구조가 다르다**(창업자 "다 똑같이 할 거야?" 2026-07-29).
//    warm=좌상단 볼드타이포+blob · panel=위 컬러패널+센터제목 · pola=폴라로이드+마테
//    mag=매거진(EST·바코드) · arch=아치 창틀+아래 왼쪽정렬 · night=수집카드 넘버링+홀로 창
//    summer=해·바다·물결 (여름에만 얹는 한 장)
const SKINS = {
  warm: { key: 'warm' }, panel: { key: 'panel' }, pola: { key: 'pola' },
  mag: { key: 'mag' }, arch: { key: 'arch' }, night: { key: 'night' },
  summer: { key: 'summer' },
  halloween: { key: 'halloween' },
  halloween_night: { key: 'halloween_night' },
  xmas: { key: 'xmas' }, xmas_night: { key: 'xmas_night' },
  newyear: { key: 'newyear' }, newyear_night: { key: 'newyear_night' },   // 🐑 [창업자 2026-12-04] 한지 낮 · 저녁   // 🎄 [창업자 2026-11-10] 밝은 · 코코아 밤
  hwn_poster: { key: 'hwn_poster' }, hwn_moon: { key: 'hwn_moon' }, hwn_invite: { key: 'hwn_invite' },   // 🧪 시안 셋(풀 밖 · ?card= 로만)   // 🌙 [창업자 2026-09-29] 같은 창에 얹는 어두운 한 장   // 🎃 10/01~11/02 에만 얹는 한 장 (펠트 배경 ＋ 핼러윈 애들만)
  chuseok: { key: 'chuseok' },       // 🏮 09/01~10/15 에만 얹는 한 장 (조각보 배경 ＋ 한복만)
  // 🍂❄️ **11월 뼈대 시안 셋 (2026-09-02 · ⏳창업자 판정 대기)**
  //   ⛔ `drawState` 의 `pool` 엔 «안» 넣었다 — 고르기 전엔 유저에게 안 나온다(규칙 13).
  //      지금은 `?card=post` 처럼 **주소로만** 열린다. 고른 것만 나중에 풀에 올린다.
  post: { key: 'post' },       // ✉️ 엽서 — 우표 안에 캐릭터 ＋ 소인 ＋ 주소 줄
  ticket: { key: 'ticket' },   // 🎟 티켓 — 절취선 ＋ 좌우 펀치 홈 ＋ 위 스텁
  receipt: { key: 'receipt' }, news: { key: 'news' }, comic: { key: 'comic' }, board: { key: 'board' }, award: { key: 'award' }, game: { key: 'game' },   // 🎨 새 기본 카드 6(2026-12-28)
  snow: { key: 'snow' },       // ❄️ 첫눈 — 눈 언덕 두 겹 ＋ 밝은 하늘
}

// ── 1080×1350 카드 (캡처 대상) ──
//
// 📐 2026-07-19 시안(`docs/카드-시안-2507/`)의 문법. 규칙 = docs/카드-디자인시스템-정리-2026-07-29.md
//
//    ⭐ 이 시스템의 심장 = **아주 큰 타이포 + 큰 색면**. 제목 **120~150px**.
//       (예전 내 카드는 62~88px 이었고 그게 밋밋함의 주범이었다. 줄이지 말 것.)
//
//    ⚠️ 시안엔 레이아웃이 **3계열**이었다. 색만 바꾼 6장은 "다 똑같다"는 판정을 받았다
//       (창업자 2026-07-29). 그래서 6장은 **구조가 서로 다르다**:
//         ① 웜 blob(A)  ② 컬러 패널(B)  ③ 폴꾸(C)  ④ 매거진(C)  ⑤ 여름  ⑥ 홀로그램 밤
//
//    ⚠️ 요리 아이콘은 **넣지 않는다**(창업자 "음식 빼, 카드 이상해져").
//       시안은 캐릭터 그림 자체에 음식이 들어 있었지 따로 합성한 게 아니었다.

const PAD = 64
const GRAIN = 'radial-gradient(rgba(150,120,80,.06) 1px,transparent 1px)'
const STAR_D = 'M50 3 L61 13 L75 9 L79 24 L93 30 L88 45 L96 58 L84 66 L85 81 L70 82 L61 94 L50 86 L39 94 L30 82 L15 81 L16 66 L4 58 L12 45 L7 30 L21 24 L25 9 L39 13 Z'
// 🍂 낙엽 — 가을 카드 배경 장식. ⛔별(STAR_D)과 헷갈리지 않게 **잎맥이 있는 잎사귀 실루엣**으로 그린다.
//    ⚠️ 개수를 늘리지 말 것 — "소품을 많이 붙여 채우려 한 게 실수였다"(카드 디자인시스템 §0).
//    밤 카드의 별처럼 **배경 텍스처**로만 쓴다(작게·연하게·4개).
const LEAF_D = 'M50 6 C74 24 86 50 77 70 C70 86 59 94 50 94 C41 94 30 86 23 70 C14 50 26 24 50 6 Z'
const LEAF_VEIN = 'M50 92 L50 32 M50 56 L31 42 M50 56 L69 42 M50 74 L35 62 M50 74 L65 62'
// (체크는 아래 `TEX.plaid` 로 옮겼다 — 질감이 6종으로 늘면서 한곳에 모았다)

// 제목 2줄 나누기 — 이 시스템은 2줄 볼드 타이포가 기본
// ⛔ **낱말 중간은 절대 자르지 않는다.** 예전엔 띄어쓰기가 없으면 글자 수를 반으로 잘랐는데,
//    창업자가 추가한 "교촌허니콤보"가 **"교촌허 / 니콤보"** 로 나왔다(2026-07-29 폰 제보).
//    한글은 어디가 낱말 경계인지 코드가 알 수 없다 → **띄어쓰기가 없으면 한 줄로 두고**,
//    대신 `headSize`가 칸 너비에 맞춰 글자를 줄인다.
function splitTitle(t) {
  const s = String(t || '오늘의 한 끼').trim()
  const sp = [...s.matchAll(/\s/g)].map((m) => m.index)
  if (!sp.length) return [s, '']                    // 띄어쓰기 없음 → 안 쪼갠다
  const mid = s.length / 2                          // 있으면 가장 균형 잡힌 곳에서
  const at = sp.reduce((a, b) => (Math.abs(b - mid) < Math.abs(a - mid) ? b : a))
  return [s.slice(0, at), s.slice(at + 1)]
}
// `lines` = **실제로 렌더되는 줄들.** 2줄 레이아웃은 `[l1, l2]`, 한 줄 레이아웃은 `['l1 l2']` 를 넘긴다.
// `avail` = 그 칸에서 쓸 수 있는 가로 px. 큰 타이포가 이 시스템의 심장이라 기본은 크게 두되,
//           **칸을 넘기면 그만큼 줄인다**(Jua 한글은 글자폭 ≈ 글자크기, letterSpacing -3 보정).
const headSize = (lines, base = 150, avail = 1080 - PAD * 2) => {
  const n = Math.max(1, ...lines.map((x) => String(x || '').length))
  const f = n <= 4 ? 1 : n <= 5 ? 0.92 : n <= 6 ? 0.8 : n <= 7 ? 0.7 : n <= 9 ? 0.59 : 0.5
  return Math.min(Math.round(base * f), Math.floor(avail / n) + 3)
}
function metaOf(recipe, tags) {
  const c = []
  if (recipe?.time) c.push(`${recipe.time}분`)
  if (recipe?.servings) c.push(`${recipe.servings}인분`)
  tags.forEach((t) => c.length < 3 && c.push(t))
  return c.slice(0, 3)
}
const die8 = (c) => `drop-shadow(3px 0 0 ${c}) drop-shadow(-3px 0 0 ${c}) drop-shadow(0 3px 0 ${c}) drop-shadow(0 -3px 0 ${c}) drop-shadow(3px 3px 0 ${c}) drop-shadow(-3px 3px 0 ${c}) drop-shadow(3px -3px 0 ${c}) drop-shadow(-3px -3px 0 ${c}) drop-shadow(0 22px 20px rgba(60,40,25,.34))`

// ═══════════════════ 🧵 질감(텍스처) ═══════════════════
//
// ⭐⭐ **은은하면 실패다.** 창업자 2026-07-30: *"질감은 특성을 명확히 반영해줘.
//    홀로그램이면 진짜 뭐가 반짝이거나 홀로그램 무지개빛이 확 돌게 화려하거나."*
//    처음 만든 체크가 알파 .07이라 거의 안 보였다 → 전부 **확 보이는 세기**로 올렸다.
// ⚠️ 천은 **한 겹으로 안 된다.** 굵은 결 + 가는 결 + (있으면) 하이라이트가 겹쳐야 천으로 읽힌다.
//    한 방향 줄무늬 하나만 깔면 그냥 '줄'이지 '직물'이 아니다.
// ⚠️ CSS mask·filter 는 캡처(html-to-image)에서 불안정 → **gradient 만** 쓴다.
const TEX = {
  // 🧶 플란넬 체크 — 굵은 띠 격자 + 그 위에 가는 선 격자(타탄의 문법)
  plaid: (c) => ({ backgroundImage: [
    `repeating-linear-gradient(90deg,rgba(${c},.17) 0 30px,transparent 30px 66px)`,
    `repeating-linear-gradient(0deg,rgba(${c},.17) 0 30px,transparent 30px 66px)`,
    `repeating-linear-gradient(90deg,rgba(${c},.12) 0 7px,transparent 7px 66px)`,
    `repeating-linear-gradient(0deg,rgba(${c},.12) 0 7px,transparent 7px 66px)`].join(',') }),
  // 🧵 코듀로이 — 세로 골. **그림자와 마루 하이라이트가 나란히** 있어야 도톰해 보인다
  cord: (c) => ({ backgroundImage:
    `repeating-linear-gradient(90deg,rgba(${c},.26) 0 5px,rgba(255,255,255,.16) 5px 9px,rgba(${c},.08) 9px 21px)` }),
  // 📜 한지 — 가로 결 + 비스듬한 섬유 + 뭉친 섬유 점. 규칙적이면 종이가 아니라 벽지가 된다
  hanji: (c) => ({ backgroundImage: [
    `repeating-linear-gradient(0deg,rgba(${c},.13) 0 1px,transparent 1px 5px)`,
    `repeating-linear-gradient(74deg,rgba(255,255,255,.13) 0 2px,transparent 2px 23px)`,
    `radial-gradient(rgba(${c},.16) 1.6px,transparent 2.2px)`].join(','), backgroundSize: 'auto,auto,19px 19px' }),
  // 📦 크라프트지 — 거친 종이. 굵은 점·잔 점·비스듬한 결
  kraft: (c) => ({ backgroundImage: [
    `radial-gradient(rgba(${c},.2) 1.2px,transparent 1.8px)`,
    `radial-gradient(rgba(${c},.13) 1.8px,transparent 2.6px)`,
    `repeating-linear-gradient(46deg,rgba(${c},.07) 0 1px,transparent 1px 9px)`].join(','),
  backgroundSize: '9px 9px,23px 23px,auto' }),
  // 🪡 리넨 — 성긴 평직. 가로실·세로실이 번갈아 지나가고 사이에 빛이 든다
  linen: (c) => ({ backgroundImage: [
    `repeating-linear-gradient(90deg,rgba(${c},.15) 0 2px,transparent 2px 6px)`,
    `repeating-linear-gradient(0deg,rgba(${c},.15) 0 2px,transparent 2px 6px)`,
    `repeating-linear-gradient(0deg,rgba(255,255,255,.09) 0 3px,transparent 3px 6px)`].join(',') }),
  // 🌈 홀로그램 — ⭐**화려해야 한다.** 무지개 층 + 비스듬한 광택 띠가 같이 돌아야 필름처럼 보인다
  holo: () => ({ backgroundImage: [
    `repeating-linear-gradient(114deg,rgba(255,255,255,.22) 0 11px,transparent 11px 30px)`,
    `linear-gradient(96deg,rgba(255,120,170,.38),rgba(255,214,120,.38) 17%,rgba(150,240,190,.38) 35%,rgba(120,200,255,.38) 53%,rgba(200,140,255,.38) 71%,rgba(255,130,200,.38) 89%)`].join(',') }),
}
const Tex = ({ k, c = '90,50,25', r, z = 3, o = 1 }) => {
  const t = TEX[k]?.(c)
  return t ? <div style={{ position: 'absolute', inset: 0, borderRadius: r, pointerEvents: 'none', zIndex: z, opacity: o, ...t }} /> : null
}

// ═══════════════════ 🍂 계절 옷장 ═══════════════════
//
// ⭐⭐ **뼈대(레이아웃)와 옷(색·질감)을 나눈다.** 창업자 2026-07-30:
//    *"가을되면 레꾸카드도 다 바뀌는게 아니야? 우리 기본카드가 따로 있어??"* — 맞는 지적이었다.
//    처음 내 안은 "사철 기본 4장 + 계절 2장"이라 **9월에 뽑아도 3분의 2는 평소 카드**였다.
//    → 이제 **뼈대 6종은 그대로 두고 계절마다 6장이 통째로 갈아입는다.** 카드 수는 안 늘고
//      (뽑기 확률이 안 묽어진다) "계절이 왔다"는 확실해진다.
// ⚠️⚠️ **함정 = 6장을 다 같은 계절색으로 칠하면 "다 똑같다"가 된다**(2026-07-29에 실제로 받은 판정).
//    그래서 **한 계절 안에서 6가지 다른 색**을 쓴다. 가을은 색이 풍부해서 가능하다 —
//    단풍주황 · 와인 · 올리브 · 머스터드 · 밤색 · 플럼. 거기에 **질감도 뼈대마다 하나씩**.
// 📌 여기 없는 계절은 `BASE_WEAR`(지금까지 쓰던 색)를 그대로 입는다.
const BASE_WEAR = {
  warm: { blob: '#f2a074,#e6875a 55%,#d9724a', arc: '#efd9b0', pt: '#d9724a', ink: '#3a3128', kick: '오늘도, 한 끼', sub: '#c47a58', brand: '#7a5a3f', chipRing: 'rgba(216,150,110,.25)', chipInk: '#8a5f3c', footWm: '#7a5a3f', footUrl: '#a8916f', bg: '#f4f0e8' },
  panel: { blob: '#8fd3b6,#5cbb94 58%,#48a17c', pt: '#48a17c', ink: '#2f4a3f', kick: '따뜻한 집밥 한 그릇', sub: '#4f9b7c', brand: '#3f7a63', metaInk: '#5f7d70', metaDot: '#a8c8b8', footWm: '#3f7a63', footUrl: '#93ab9f', bg: '#f6f1e6' },
  pola: { pt: '#c4708a', ink: '#4a3038', sub: '#9a5468', brand: '#9a5468', tape1: 'rgba(226,196,168,.72)', tape2: 'rgba(232,182,190,.7)', metaInk: '#8a6270', metaDot: '#dcb6c0', footWm: '#9a5468', footUrl: '#bb96a2', bg: '#f8eef0', grid: 'rgba(190,150,160,.12)', cap: '#9a5468', photoBg: 'radial-gradient(circle at 50% 38%,#fdf7f4,#f2e6e6)' },
  mag: { blob: '#cfe0c4,#b6cfa8 58%,#a3c194', pt: '#6f9a58', ink: '#2c3a27', brand: '#33422e', sub: '#7e8b74', metaInk: '#67775e', footWm: '#4d5c45', footUrl: '#8b9a82', bg: '#eef1ea', side: '#5d6b55', sideB: '#33422e' },
  // 🪟 **아치 = 창틀.** 기본 옷은 «창밖 하늘» 톤(더스티 블루) — 앱 포인트색과 같은 계열이다.
  //   ⛔⛔ **2026-08-04 고침 — 여기 기본 옷이 통째로 «가을»이었다.** (창업자 *"자랑카드 여름가을같이돌아감"*)
  //      `kick: '바람 불면, 가을 한 끼'` · 주황 · 체크(`plaid`) · **낙엽**(`leaf`)까지 박혀 있었고,
  //      정작 `WARDROBE.autumn` 엔 `arch` 가 **없었다** — 기본이 이미 가을이라 안 넣은 것이다.
  //      그래서 **가을엔 맞고 여름·겨울·봄엔 틀렸다.** 8/4 에 뽑힌 카드가 「바람 불면, 가을 한 끼」였다.
  //   📌 **기본 옷은 «사철 중립»이라야 한다.** 계절 옷은 반드시 `WARDROBE` 에 넣는다 —
  //      기본을 물들이면 나머지 세 계절이 조용히 틀어지고, 그 계절이 와야 드러난다.
  arch: { blob: '#8fa8c4,#5878a0 52%,#3d5a80', pt: '#5878a0', ink: '#2b3646', kick: '창가에 앉아, 한 끼', sub: '#6d87a8', brand: '#3d5a80', badge: '#8fa8c4,#5878a0', chipRing: 'rgba(110,140,180,.3)', chipInk: '#456a90', footWm: '#3d5a80', footUrl: '#8ea3ba', bg: 'linear-gradient(170deg,#f9f7f1,#eef2f7 58%,#e3eaf1)' },
  night: { pt: '#ffd98a', ink: '#f0e4d0', kick: '오늘 밤은, 이걸로', sub: '#ffcf8a', brand: '#f0e4d0', metaInk: '#cbbfa8', footWm: '#e8dcc9', footUrl: '#a99d88', bg: 'radial-gradient(circle at 26% 16%,#343c52,#262b3b 60%,#1c2029)' },

  // 🍂❄️ **11월 뼈대 시안 셋의 옷** (2026-09-02 · ⏳판정 대기)
  //   ⚠️ `post`·`ticket` 은 배경색으로 «구멍을 파낸다»(우표 톱니 · 티켓 펀치) →
  //      `bg` 가 **반드시 납작한 한 색**이라야 한다. 그라데를 넣으면 구멍 색이 어긋나 지저분해진다.
  //   ⚠️ `onBlob` = 색 띠 «위»에 얹는 글자색. 티켓 스텁이 진한 색이라 흰 글자가 필요하다.
  // ✉️ 엽서 = **노랑(은행잎) 결** — 창업자 2026-09-02 *"1번은 색이 노랑계열로 가면 좋겠어"*
  //   ⭐ 늦가을과도 맞는다 — 단풍이 붉다면 은행은 노랗다. 그리고 붉은 계열은
  //      `warm`(와인)·`arch`(주황)·`ticket`(김장 붉은) 셋이 이미 쓰고 있어 **노랑이 안 겹친다.**
  post: { blob: '#f0c25c,#dda032 52%,#b0761c', paper: '#fffdf3', pt: '#a8761a', ink: '#3a3120', kick: '늦가을에서, 한 끼 보냅니다', sub: '#9c7a2e', brand: '#7d5c16', chipRing: 'rgba(200,160,70,.34)', chipInk: '#8a6516', metaInk: '#7d6c46', metaDot: '#dcc78e', footWm: '#7d5c16', footUrl: '#ab9765', bg: '#f9f1d9', tex: 'kraft', texC: '150,112,36' },
  // 🥬 김장 결 — 고춧가루 붉은색 ＋ 크라프트. ⛔주황(arch·warm)과 갈리게 «붉게» 간다
  ticket: { blob: '#c8543c,#a83521 58%,#83240f', paper: '#fffaf2', onBlob: '#fff6ec', pt: '#a83521', ink: '#38211a', kick: '김장하는 날, 한 끼', sub: '#a8543c', brand: '#7d2c1c', metaInk: '#7a5a4c', metaDot: '#d9b6a6', footWm: '#7d2c1c', footUrl: '#ad8878', bg: '#f3e6d4', tex: 'linen', texC: '140,64,42' },
  // ❄️ 첫눈 — `night` 의 반대짝(밝다). 언덕은 «두 겹»이라 뒤가 회색빛, 앞이 흰색
  snow: { pt: '#5b7fa8', ink: '#2c3a4c', kick: '첫눈 오는 날, 한 끼', sub: '#7793b4', brand: '#4a6d94', chipRing: 'rgba(110,150,190,.32)', chipInk: '#456a90', metaInk: '#66809c', metaDot: '#b8cbdd', footWm: '#4a6d94', footUrl: '#93a8bd', bg: 'linear-gradient(178deg,#dceaf6 0%,#eef5fb 46%,#f7fafd 100%)', hillBack: '#e4edf5', hillFront: '#ffffff' },
}
const WARDROBE = {
  autumn: {
    badge: '가을 한정',
    warm: { blob: '#c4705f,#9c3f38 55%,#6f2429', arc: '#e6c9a4', pt: '#9c3f38', ink: '#382622', kick: '바스락, 가을 한 끼', sub: '#a85448', chipRing: 'rgba(190,110,90,.28)', chipInk: '#8a4034', footWm: '#7a3f34', footUrl: '#ab8a7c', bg: '#f7efe2', tex: 'cord', texC: '80,26,20' },
    panel: { blob: '#b4bd8c,#8a9760 58%,#68743f', pt: '#68743f', ink: '#333b22', kick: '들녘이 익어가는 계절', sub: '#7b8a4e', brand: '#5a6638', metaInk: '#6b7350', metaDot: '#bcc4a0', footWm: '#5a6638', footUrl: '#9ba286', bg: '#f4f1e0', tex: 'hanji', texC: '70,80,40' },
    // ⚠️ `photoBg`(폴라로이드 사진 칸)도 같이 갈아입혀야 한다 — 안 하면 머스터드 배경에
    //    연분홍 사진칸이 남아 혼자 다른 계절이 된다(첫 렌더에서 실제로 그랬다).
    pola: { pt: '#b3812a', ink: '#413320', sub: '#8a6a1e', brand: '#8a6a1e', tape1: 'rgba(214,186,140,.76)', tape2: 'rgba(206,164,96,.72)', metaInk: '#7d6a45', metaDot: '#d6c193', footWm: '#8a6a1e', footUrl: '#ad9a72', bg: '#f9f1dd', grid: 'rgba(180,150,100,.14)', cap: '#8a6a1e', tex: 'kraft', texC: '120,86,36', photoBg: 'radial-gradient(circle at 50% 38%,#fbf4e2,#efe0c4)' },
    // ⚠️ 첫 렌더에서 이 카드만 눈에 안 띄었다 — 배경도 원판도 연한 베이지라 대비가 없었다.
    //    창업자 *"배경이나 포인트를 명확하게. 그래야 뽑는 맛이 나"* → 원판을 확 진한 밤색으로 내렸다.
    mag: { blob: '#b98f63,#96703f 55%,#6d4c26', pt: '#8a5a2a', ink: '#2e2418', brand: '#3d3227', sub: '#8a7558', metaInk: '#6d5e49', footWm: '#544738', footUrl: '#988975', bg: '#f0e7d3', side: '#665849', sideB: '#3d3227', tex: 'linen', texC: '116,88,52' },
    night: { pt: '#ffcf8a', ink: '#f4e6dc', kick: '깊어가는 가을밤', sub: '#f0b0d0', brand: '#f4e6dc', metaInk: '#d5c2b8', footWm: '#eedcd0', footUrl: '#ab9a92', bg: 'radial-gradient(circle at 26% 16%,#4a3050,#33223c 60%,#231825)', tex: 'holo' },
    // 🍁 **원래 `BASE_WEAR.arch` 에 있던 가을 옷을 그대로 옮겨 왔다** (2026-08-04).
    //    ⭐ 색·문구·체크무늬·낙엽 하나도 안 바꿨다 — **가을엔 지금까지와 똑같이 보인다.**
    //       달라지는 건 여름·겨울·봄뿐이다(그때는 이제 중립 하늘색 아치가 나온다).
    arch: { blob: '#e0a24e,#c2632f 48%,#8f3a26', pt: '#b8532c', ink: '#3b2a1f', kick: '바람 불면, 가을 한 끼', sub: '#a8532c', brand: '#7a4326', badge: '#e0913f,#c2632f', chipRing: 'rgba(200,130,80,.3)', chipInk: '#8c4a24', footWm: '#7a4326', footUrl: '#ad8b6c', bg: 'linear-gradient(170deg,#fbf5e6,#f3e6cc 58%,#ecdab9)', tex: 'plaid', texC: '150,74,40', leaf: ['#c2632f', '#b8823a'] },
  },

  // 🍁🍁 **[창업자 확정 2026-09-02 = ⓑ] 가을 옷을 «두 벌»로 — 늦가을(11월)판**
  //
  //   📮 창업자 = *"뼈대를 추가할 필요가 있겠다. 기존에 심심한 걸 하나 바꾸거나... **a,b둘다 가자**"*
  //
  //   ⭐⭐ **왜** — 실측 = 같은 뼈대를 9/15·10/20·11/15 에 찍어 나란히 보니
  //      **배경·색·문구가 석 달 내내 똑같았다.** 바뀌는 건 곰펭 컷 하나뿐.
  //      바로 위 주석이 *"옷만 «계절마다» 갈아입는다"* 라고 적고 있는데, 그 「계절」이
  //      봄/여름/가을/겨울 단위라 **가을 «안»에서는 한 번도 안 갈아입는다.**
  //
  //   ⭐ **이건 «덧입는» 판이다** — `autumn` 위에 얹는다. 그래서 **달라지는 것만** 적는다.
  //      ⛔ 여섯 벌을 통째로 다시 적지 말 것 — 두 벌이 갈라져 한쪽이 반드시 낡는다.
  //   🎨 결 = 초가을(9~10월) **밝은 갈색·억새** ↔ 늦가을(11월) **짙은 붉은·낙엽**
  //      ⛔ 여섯을 다 같은 붉은색으로 칠하지 않는다 — 그게 2026-07-29 *"다 똑같다"* 판정의 뿌리였다.
  //         뼈대마다 «다른 방향»으로 짙어진다: 와인 / 낙엽갈색 / 감빛 / 커피 / 단풍 / 서리밤.
  //   ⛔ **새로 그리는 컷은 0이다.** 색·문구만 바뀐다.
  autumnLate: {
    badge: '늦가을 한정',
    // ⛔⛔ **첫 판은 「둘 다 똑같은데??」 판정을 받았다** (창업자 2026-09-02).
    //    맞는 지적이었다 — 배경을 `#f7efe2` → `#f2e6d6` 로 **밝기 0.02 밖에** 안 내렸다.
    //    엄지손톱 크기로 보면 그건 «같은 색»이다. 📌 **「짙게」는 마음이 아니라 «수치»로 내려야 한다.**
    //    ✅ 다시 = 배경 밝기를 **0.10 이상** 내리고, 색면도 «다른 색»으로 옮기고, 질감도 갈았다.
    //    ⛔ 초가을(`autumn`)은 **안 건드렸다** — 창업자가 9/1 에 이미 보고 통과시킨 판이다.
    //       벌리는 건 «늦가을 쪽»으로만 한다.
    warm: { blob: '#8e3a33,#5e1c1c 55%,#340d0f', arc: '#c9a883', pt: '#7a2521', ink: '#33211c', kick: '서리 내린 아침, 한 끼', sub: '#8c3b32', chipRing: 'rgba(140,70,50,.34)', chipInk: '#6e2620', footWm: '#5e2820', footUrl: '#8f7263', bg: '#e3cdb4', tex: 'plaid', texC: '62,16,14' },
    panel: { blob: '#8a7f4e,#5b5330 58%,#37331a', pt: '#4c4622', ink: '#2b2a16', kick: '거둬들이는 계절', sub: '#615a30', brand: '#403a1e', metaInk: '#5a5434', metaDot: '#a8a37c', footWm: '#403a1e', footUrl: '#8a866a', bg: '#e5dcc0', tex: 'cord', texC: '64,58,26' },
    pola: { pt: '#8a4416', sub: '#6d3410', brand: '#6d3410', cap: '#6d3410', kick: '감 익는 창가에서', tape1: 'rgba(186,146,96,.84)', tape2: 'rgba(160,96,44,.78)', metaInk: '#6b5432', metaDot: '#bfa16c', footWm: '#6d3410', footUrl: '#9a8055', bg: '#d9c49c', grid: 'rgba(120,84,40,.26)', tex: 'kraft', texC: '104,60,18', photoBg: 'radial-gradient(circle at 50% 38%,#f2e2c4,#d4b58a)' },
    mag: { blob: '#8a5f3c,#5c3a1c 55%,#341d08', pt: '#6a3f18', ink: '#221a10', brand: '#2e2418', sub: '#6d5a3e', metaInk: '#5a4c36', footWm: '#3f3426', footUrl: '#8a7c66', bg: '#d5c199', side: '#4a3c2c', sideB: '#271d13', tex: 'linen', texC: '84,56,28' },
    night: { pt: '#ffc978', kick: '길어진 밤, 뜨끈하게', sub: '#e9a07e', metaInk: '#cdb8ac', bg: 'radial-gradient(circle at 26% 16%,#4e2a28,#301819 60%,#1b0f10)' },
    arch: { blob: '#b45c26,#88300f 48%,#521404', pt: '#8a2f14', ink: '#2f1d14', kick: '낙엽 지는 날, 한 끼', sub: '#8a3a18', brand: '#5e2410', badge: '#b45c26,#88300f', chipRing: 'rgba(150,80,40,.36)', chipInk: '#6e2a10', footWm: '#5e2410', footUrl: '#96755c', bg: 'linear-gradient(170deg,#eddfbe,#dfc396 58%,#cdaa72)', tex: 'plaid', texC: '124,40,16', leaf: ['#8a2f14', '#8a5c1e'] },
  },
}
// 🍁 늦가을 = **11월**. ⛔10월은 «핼러윈 덤»이 따로 있어 그 자체로 화면이 바뀐다 —
//    거기까지 갈아입히면 10월이 두 번 바뀌고 11월의 「새로 왔다」가 묻힌다.
//    ⛔ 날짜를 여기저기 적지 말 것 — 이 한 줄이 늦가을의 «유일한» 정의다.
const LATE_AUTUMN_MONTH = 11
const isLateAutumn = (now = new Date()) => seasonsNow(now)[0] === 'autumn' && now.getMonth() + 1 === LATE_AUTUMN_MONTH

// 뼈대 하나가 지금 입을 옷. 계절 옷이 없으면 기본 옷 그대로.
// 🍁 늦가을이면 «가을 위에» 한 겹 더 덧입는다(달라지는 것만 적혀 있다).
const wearOf = (k, now) => {
  const s = seasonsNow(now)[0]
  const 늦 = isLateAutumn(now)
  return {
    ...BASE_WEAR[k],
    ...(WARDROBE[s]?.[k] || {}),
    ...(늦 ? (WARDROBE.autumnLate?.[k] || {}) : {}),
    badge: (늦 && WARDROBE.autumnLate?.badge) || WARDROBE[s]?.badge,
  }
}

// 📏📏 **표지로 저장할 때 「아래 빈 자리」를 잘라낸다.** (창업자 2026-08-18
//   *"저 이미지는 **위아래여백이달라서** 표지적용하니 **아래가 너무 휑해**"*)
//   ⭐ 왜 생겼나 = 카드 아래쪽은 원래 **「레시피 보러가기」·「Play스토어 ‘한끼’ 검색」이 앉던 자리**다.
//      표지용(`cover`)이라 그 둘을 빼니 **그 자리가 통째로 비었다.** 카드가 잘려 보일 땐 안 드러났고,
//      「카드 전체를 보여주기」로 바꾸는 순간 드러났다.
//   ⛔ 스킨 8개(warm·panel·pola·mag·summer·halloween·chuseok·arch)의 좌표를 하나씩 고치지 않는다 —
//      여덟을 손으로 맞추면 새 스킨이 생길 때마다 또 어긋난다.
//   ✅ 대신 **그리고 나서 «실제로 어디까지 찼는지»를 DOM 에 물어본다.** 스킨이 몇 개든 저절로 맞는다.
//      · 카드 «전체»를 덮는 것(배경판·텍스처·그라데이션 베일)은 뺀다 — 그건 늘 맨 아래까지 간다
//      · 남은 것들의 제일 아래 ＋ **위 여백과 같은 만큼** = 잘라낼 높이 → 위아래가 같아진다
//   ⚠️ 못 재면(0개) 원래 높이 그대로 간다 — 재기에 실패했다고 카드를 망치지 않는다.
const 찬높이 = (el) => {
  const 판 = el.firstElementChild            // shell(1080×1350)
  if (!판) return 0
  const R = 판.getBoundingClientRect()
  if (!R.height) return 0
  let 위 = Infinity, 아래 = 0
  for (const n of 판.querySelectorAll('*')) {
    const r = n.getBoundingClientRect()
    if (!r.width || !r.height) continue
    if (r.width >= R.width * 0.98 && r.height >= R.height * 0.92) continue  // 배경·베일
    위 = Math.min(위, r.top - R.top)
    아래 = Math.max(아래, r.bottom - R.top)
  }
  if (!Number.isFinite(위) || 아래 <= 0) return 0
  const 여백 = Math.max(0, 위)
  // ⛔⛔ **단위를 섞지 말 것.** `R.height` 는 «화면에 보이는» 높이(카드가 scale 로 줄어 438px),
  //    `판.offsetHeight` 는 «CSS» 높이(1350px)다. 첫 판이 `Math.min(R.height, …)` 로 둘을 견줘
  //    **438 을 골랐고 카드가 40% 로 납작하게 잘렸다**(1620×656 · 창업자에게 보이기 전에 규칙 21 로 잡았다).
  //    ⭐ 비율(`÷ R.height`)로 바꾼 «뒤»에는 **CSS 쪽 값끼리만** 비교한다.
  const h = Math.min(판.offsetHeight, Math.round((아래 + 여백) / R.height * 판.offsetHeight))
  // 🛟 하한 — 스킨이 여덟이라 «내가 안 본 배치»가 있을 수 있다. 절반 넘게 잘릴 값이 나오면
  //    재기에 실패한 것으로 보고 **원래 높이 그대로 간다**(0). 잘못 자르느니 조금 휑한 게 낫다.
  return h < 판.offsetHeight * 0.55 ? 0 : h
}

// 🎴🎴 **자랑카드를 표지로 저장할 때의 «모양».** (창업자 2026-08-18)
//   📮 *"원래 **자랑카드전체가** 표지여야하는데 동그랗게됐다고"* → *"**위에잘렸어**"*
//   ⭐⭐ 두 마디가 같은 것을 가리킨다 — **한 군데도 잘리면 안 된다.**
//      ⛔ 나는 처음에 「원래」를 «2026-08-17 이전 모습(네모 꽉 채움)»으로만 읽었다.
//         그런데 그 판도 4:5 카드를 1:1 칸에 채우느라 **위아래 20% 를 잘랐고**,
//         창업자가 그걸 바로 짚었다. 「전체」는 비유가 아니라 **글자 그대로였다.**
//   ⭐ `imageFit: 'whole'` = 「이건 사진이 아니라 **이미 완성된 표지 한 장**이다 → 통째로 보여라」
//      `Thumb` 이 표지 칸을 다 쓰되 `object-fit: contain` 으로 **카드를 한 군데도 안 자른다.**
//   ⚠️ `imagePos`·`imageZoom` 을 비운다 — 옛 사진 기준 좌표는 새 그림에서 뜻이 없다
//      (`RecipeDetailScreen.onCoverPhoto` 가 같은 이유로 같은 일을 한다).
//   📌 부르는 화면이 둘(레시피 상세 · 레꾸자랑)이라 **여기 한 곳**에서만 만든다.
//
// 🎴🎴 **[창업자 확정 2026-08-23] 카드를 표지로 올리면 «레꾸 스티커는 없앤다».**
//   📮 창업자 = *"자랑카드를 표지로 올리면 레꾸스티커는 없어지는게 맞아.
//      대신 자동등록된 음식아이콘은 살아있어야해."*
//   📮 그 앞 제보(영상) = *"배경되돌리기?지우기를 하면 백지가 되어야해. 그런데 안바뀌고 겹겹히 쌓이잖아."*
//
//   ⭐⭐ **표지는 «세 겹»인데 카드가 오면 셋 중 둘이 뜻을 잃는다.**
//      ① 배경 음식 아이콘(`icon` · 제목에서 자동) — ②와 «같은 자리». 카드가 덮는다
//      ② 표지 사진·카드(`image`)                  — 카드가 여기 앉는다
//      ③ 레꾸 스티커(`decor`)                      — 늘 «위»에 얹힌다 → **카드 위에 그대로 겹친다**
//      🔢 실측(창업자 영상 · `_repro-레꾸겹침-0823`) = 카드가 판 전체(374×374)에 깔리고
//         그 위에 옛 스티커가 그대로 그려져 **제목이 두 번** 보였다.
//   ✅ 그래서 ③을 비운다 — 카드는 **이미 완성된 한 장**이라 그 위에 옛 스티커를 얹을 이유가 없다.
//
//   ⛔⛔ **`icon` 은 «절대» 안 건드린다** (창업자가 콕 집었다) —
//      카드를 지우면(「배경 음식 아이콘 되돌리기」·아이콘 고르기) **자동 음식 아이콘이 도로 나와야 한다.**
//      `decorBg`(배경지)도 그대로 둔다 — 카드를 지웠을 때 깔려 있어야 할 바닥이다.
//   ⚠️ 스티커는 «되돌릴 수 없다» → 부르는 쪽에서 토스트로 알린다(`카드표지토스트`). 조용히 없애지 않는다.
export const 카드표지로 = (img) => ({ thumb: 'photo', image: img, imageFit: 'whole', imagePos: '', imageZoom: '', decor: [], touched: true })
// 🔔 잃은 것을 «말한다» — 스티커가 있었을 때만. 없었으면 군말이 된다.
export const 카드표지토스트 = (r) => (r?.decor?.length ? '카드를 표지로 저장했어요 · 레꾸 스티커는 치웠어요' : '카드를 표지로 저장했어요')

function Card({ char, no, title, tags, cover, recipe, skin }) {
  const K = skin
  // 👗 이 뼈대가 지금 입은 옷(색·질감·손글씨). 계절 옷이 없으면 기본 옷.
  const W = skin?.W || BASE_WEAR[skin?.key] || {}
  const [l1, l2] = splitTitle(title)
  const meta = metaOf(recipe, tags)
  const grain = <div style={{ position: 'absolute', inset: 0, backgroundImage: GRAIN, backgroundSize: '7px 7px', pointerEvents: 'none', zIndex: 2 }} />
  // 🏷🏷 **표지로 저장할 카드(`cover`)엔 「한끼」 글자를 안 넣는다.** (창업자 2026-08-18 *"한끼글자는빼야지"*)
  //   ⭐ 갈래가 분명하다 — **친구에게 «나가는» 카드**엔 브랜드가 있어야 하고,
  //      **내 앱 안에서 보는 «내 표지»**엔 있을 이유가 없다. 아래 `foot`(Play스토어 알약)과 같은 뿌리다.
  //   ⛔ `cover` 는 원래 「CTA 없는 카드」였는데 **「레시피 보러가기」 하나만 빼고 있었다** —
  //      브랜드·설치유도가 그대로 남아 있었고, 카드가 «잘려서» 안 보였을 뿐이다.
  //      카드 전체를 표지로 보여주기 시작하자 셋이 한꺼번에 드러났다.
  const brand = (col, extra) => !cover && <div style={{ position: 'absolute', top: PAD - 4, left: PAD, fontFamily: 'Jua, sans-serif', fontSize: 34, color: col, letterSpacing: 1, zIndex: 8, ...extra }}>한끼</div>
  const stamp = (col, top, bottom, extra) => (
    <div style={{ position: 'absolute', top: 70, right: PAD, width: 138, height: 138, transform: 'rotate(11deg)', zIndex: 9, ...extra }}>
      <svg viewBox="0 0 100 100" style={{ position: 'absolute', inset: 0 }}><path d={STAR_D} fill="none" stroke={col} strokeWidth="3.2" /></svg>
      <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', fontFamily: 'Jua, sans-serif', color: col, lineHeight: 1.05, textAlign: 'center' }}>
        <b style={{ fontSize: 30 }}>{top}</b><span style={{ fontSize: 18, letterSpacing: 3, marginTop: 3 }}>{bottom}</span>
      </div>
    </div>
  )
  const metabar = (col, sep) => (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 16, fontFamily: 'GowunDodum, sans-serif', fontSize: 30, color: col }}>
      {meta.map((m, i) => (<span key={i} style={{ display: 'flex', alignItems: 'center', gap: 16 }}>{i > 0 && <span style={{ width: 6, height: 6, borderRadius: 3, background: sep }} />}{m}</span>))}
    </div>
  )
  // 🍎🍎 [2026-09-13] **사파리 엔진(아이폰)은 이 칩의 box-shadow 를 SVG 안에서 잘못 굽는다** — 칩 오른쪽 절반이 갈라진 흰 반달로
  //   나온다(딸 아이폰14 · 빌드 12 · 문자 공유 카드 12:12 캡처). 맥 WebKit 재현판(`_repro-칩반달-실물-webkit-0913.mjs` · run 34736276791)
  //   = A 그대로 ⛔ · B 둥근값 고정 ⛔ · **C 그림자 대신 border ✅** · D ✅ · E 바깥 그림자만 빼기 ⛔(inset 만 남겨도 남는다).
  //   ⇒ 사파리 엔진일 때만 «그림자 0 · 진짜 테두리 2px». 크롬(안드로이드)은 원래 모양 그대로(같은 판에서 다섯 후보 전부 멀쩡).
  //   border 는 자리를 먹어(inset 은 안 먹는다) 패딩을 2px 씩 줄여 칩 크기를 같게 맞춘다.
  const 사파리칩 = 사파리엔진인가()
  const chips = (ring, text) => (
    <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
      {meta.map((c, i) => <span key={i} style={{ padding: 사파리칩 ? '9px 22px' : '11px 24px', borderRadius: 999, background: '#fffdf8', ...(사파리칩 ? { border: `2px solid ${ring}` } : { boxShadow: `0 8px 20px -12px rgba(120,80,50,.5), inset 0 0 0 2px ${ring}` }), fontFamily: 'Jua, sans-serif', fontSize: 28, color: text }}>{c}</span>)}
    </div>
  )
  // 🔍🔍 **「Play스토어 '한끼' 검색」 = 설치 유도 글자.** 이 카드에서 제일 아까운 한 줄이다.
  //   ⛔⛔ **2026-08-04 고침 — 창업자 *"랜덤자랑 아래 구글플레이스토어한끼 잘안보임"*.**
  //      19px 에 `footUrl`(연한 색)이라 배경에 묻혔다. ⚠️**바로 아래 주석에 *"실제로 렌더해 보니
  //      거의 안 읽혔다"* 고 이미 적혀 있었다** — 적어두고 안 고쳤다. 📌 적어두는 건 고친 게 아니다.
  //   ✅ 알약으로 감싼다 — 배경이 밝든 어둡든 «판»이 생겨서 글자가 항상 읽힌다
  //      (색만 진하게 하면 `night` 처럼 어두운 스킨에서 또 묻힌다).
  // ⛔ 2026-08-05 — 알약 «위»에 있던 「한끼」 한 줄을 뺐다. 창업자: *"한끼 한끼앱에서 한끼구글
  //    너무 많은데 … 가운데 한끼만빼면될듯"*. 한 카드에 「한끼 앱에서 →」·「한끼」·「Play스토어
  //    '한끼' 검색」이 세 겹으로 있었다. 브랜드는 알약 하나로 충분하다(설치 유도까지 같이 붙는다).
  // ⛔⛔ 이 주석을 아래 `(` «안»에 `{/* */}` 로 넣었다가 **빌드가 깨졌다** — 바로 위 `more` 에
  //    똑같은 경고가 적혀 있는데 또 밟았다. JSX 주석은 «자식» 자리에서만 된다.
  // 🖼🖼 **표지로 저장할 카드(`cover`)엔 이 알약을 안 붙인다** (창업자 2026-08-18 *"위에잘렸어"* 를 고치며 드러남)
  //   ⛔ `cover` 는 원래 「CTA 없는 카드」인데 **「레시피 보러가기」만 빼고 이 알약은 남아 있었다** — 반쪽이었다.
  //      그동안은 표지가 «잘려서» 안 보였을 뿐이고, 카드 전체를 보여주는 순간
  //      **내 레시피 표지에 「Play스토어 ‘한끼’ 검색」 광고가 박힌다.**
  //   ⭐ 홍보 손해는 없다 — 친구에게 나가는 «공유용» 카드(`cover` 아님)엔 그대로 붙는다.
  const foot = (wm) => !cover && (
    <div style={{ position: 'absolute', left: PAD, bottom: 52, zIndex: 8 }}>
      {/* ⚠️ 글자색은 알약 «배경 밝기»로 정한다 — `night` 처럼 어두운 스킨은 `footWm` 이
          밝은 크림이라, 흰 글자로 굳혀 두면 거기서 또 안 읽힌다(고치려던 바로 그 증상이 재발). */}
      {/* ⛔ 2026-08-05 — 줄바꿈 금지를 넣었다. 없으면 mag(매거진)처럼 자리가 빠듯한 뼈대에서
          「Play스토어 ‘한끼’ / 검색」 으로 «두 줄»이 되어 알약 밖으로 삐져나왔다.
          ⭐ 뽑힌 사진에서만 보였다 — 화면에선 한 줄이라 눈으로는 절대 못 잡는다. */}
      <span style={{ display: 'inline-flex', alignItems: 'center', whiteSpace: 'nowrap', padding: '9px 20px', borderRadius: 999, background: wm, color: onColor(wm), fontFamily: 'Jua, sans-serif', fontSize: 22, letterSpacing: '-0.01em' }}>
        {스토어검색()}
      </span>
    </div>
  )
  // ⚠️ bottom 148 → 178 (2026-08-04) — 아래 `foot` 이 알약을 달면서 세로로 30 쯤 자랐다.
  //    `night` 처럼 둘 다 왼쪽에 오는 뼈대에선 20px 밖에 안 남아 빽빽했다.
  // ⛔ 이 주석을 아래 `(` 안에 `{/* */}` 로 넣었다가 **빌드가 깨졌다** —
  //    JSX 주석은 «자식» 자리에서만 되고 표현식이 열리는 자리엔 못 온다(객체로 파싱된다).
  const more = (col, sub) => !cover && (
    <div style={{ position: 'absolute', left: PAD, bottom: 178, zIndex: 8, fontFamily: 'Jua, sans-serif', fontSize: 34, color: col }}>
      더 많은 레시피는
      <span style={{ display: 'block', fontFamily: 'GowunDodum, sans-serif', fontSize: 24, color: sub, fontWeight: 700, marginTop: 8 }}>한끼에서 →</span>
    </div>
  )
  // 🩹 사진 배경 카드(핼러윈·추석) 전용 — 아래쪽에 «위로 사라지는» 크림 베일을 깐다.
  //    ⛔ 안 깔면 `more`·`foot` 글자가 배경 그림에 통째로 묻힌다(핼러윈 보라 언덕·추석 조각보).
  //       실제로 렌더해 보니 「Play스토어 '한끼' 검색」이 거의 안 읽혔다 — 이건 설치 유도 글자라 제일 아깝다.
  //    ⭐ 판을 덮지 않고 «그라데이션»인 이유 = 배경 그림(호박·고양이·조각보 결)이 비쳐 보여야 계절감이 산다.
  //    ⚠️ zIndex 5 = 크림 판(6)·캐릭터(7)·소품(8)보다 뒤. 캐릭터가 베일 위에 선 것처럼 보인다.
  const veil = (rgb) => (
    <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: 360, zIndex: 5, pointerEvents: 'none', background: `linear-gradient(180deg, rgba(${rgb},0) 0%, rgba(${rgb},.62) 38%, rgba(${rgb},.93) 78%, rgba(${rgb},.97) 100%)` }} />
  )
  // 🦎 [창업자 2026-12-28 「꼬비는 조금 작게 넣어줘. 원래 작은애니까」] 혼자 나오는 꼬비만 0.82배(「모든경우에」) — 발 자리는 그대로(아래 가운데 기준)
  const 꼬비작게 = /^(kb_|nyb_kkobi|(win|spr|sum|aut)_kkobi)/.test(char.name || char.key || '') ? { transformOrigin: '50% 100%' } : null
  const hero = (st) => <img src={char.url} alt="" crossOrigin="anonymous" style={{ position: 'absolute', maxWidth: 'none', objectFit: 'contain', zIndex: 7, ...st, ...(꼬비작게 ? { ...꼬비작게, transform: `${st.transform || ''} scale(.82)`.trim() } : {}) }} />
  const shell = (bg, kids) => <div style={{ width: 1080, height: 1350, fontFamily: 'GowunDodum, sans-serif', position: 'relative', overflow: 'hidden', background: bg }}>{kids}</div>

  // ═══════════ 🎨 새 기본 카드 6 (2026-12-28 · 글씨 B) ═══════════
  //   📮 창업자 「기본카드가 우리 6종밖에 없었나?? 이걸 좀 더 만들면 좋겠네」·「기본+코믹 섞어도 좋아. 새 카드시안은 지금처럼 컬러만 다르게 말고, 디자인을 좀 확 바꿔서 다양하게」
  const 이름 = `${l1} ${l2}`.trim()
  const 재료들 = (recipe?.ingredients || []).map((x) => String(x).replace(/\[[^\]]*\]/g, '').replace(/\(.*?\)/g, '').trim().split(/\s+(?=[\d~½¼])|\s+(?:약간|조금|한 줌|넉넉히|적당량)/)[0].trim()).filter((x) => x && x.length <= 9 && !/^물$/.test(x)).slice(0, 5)
  // 🔤 창업자 07:48 「시안 글씨체를 좀 바꾸면 어떻까 지금은 너무 레트로 느낌이라」 → 창업자 08:24 「아 네추천은 b야? 그럼 그걸로가자」 = 글씨 B(나눔스퀘어라운드)
  const BH = "'NanumSquareRound', sans-serif", 펜 = "'Nanum Pen Script', Gaegu, sans-serif"
  const 절 = { position: 'absolute' }
  // 굵은 글꼴 한 줄 크기 = 칸 너비에 꽉 차게(글자 0.96 · 띄어쓰기 0.32 로 셈) — headSize 는 2줄용 계단이라 긴 제목이 너무 작아진다
  const 꽉 = (s, base, avail) => Math.min(base, Math.floor(avail / [...String(s)].reduce((a, c) => a + (c === ' ' ? 0.32 : /[0-9a-zA-Z!]/.test(c) ? 0.62 : 0.96), 0)))

  // 🧾 영수증 — 긴 종이 한 장이 통째로 카드. 친구가 옆에서 내민다
  if (K.key === 'receipt') {
    const 점 = <span style={{ flex: 1, borderBottom: '4px dotted #c9c2b4', margin: '0 14px 10px' }} />
    const 줄 = (a, b, k) => <div key={k} style={{ display: 'flex', alignItems: 'flex-end', fontFamily: 'Jua, sans-serif', fontSize: 35, color: '#4b453b', marginTop: 13 }}><span>{a}</span>{점}<span>{b}</span></div>
    return shell('#ef6a4c', <>
      <div style={{ ...절, inset: 0, backgroundImage: 'radial-gradient(rgba(255,255,255,.2) 9px,transparent 10px)', backgroundSize: '64px 64px' }} />
      <svg viewBox="0 0 700 1210" style={{ ...절, left: 74, top: -20, width: 700, height: 1210, filter: 'drop-shadow(0 26px 30px rgba(110,30,10,.38))', transform: 'rotate(-2.4deg)' }}>
        <path d={`M0 0 H700 V1180 ${Array.from({ length: 20 }, (_, i) => `L${700 - i * 35 - 17.5} 1206 L${700 - (i + 1) * 35} 1180`).join(' ')} Z`} fill="#fffdf6" />
      </svg>
      <div style={{ ...절, left: 122, top: 66, width: 604, transform: 'rotate(-2.4deg)', zIndex: 5 }}>
        <div style={{ textAlign: 'center', fontFamily: BH, fontSize: 74, color: '#2f2a22' }}>한끼 식당</div>
        <div style={{ textAlign: 'center', fontFamily: 'Jua, sans-serif', fontSize: 28, color: '#9b9382' }}>맛없으면 꼬르곰이 다시 끓여 드림</div>
        <div style={{ borderTop: '5px dashed #cfc7b8', margin: '24px 0 20px' }} />
        <div style={{ fontFamily: 'Jua, sans-serif', fontSize: 30, color: '#d94f30' }}>주문하신 메뉴</div>
        <div style={{ fontFamily: BH, fontSize: 꽉(이름, 150, 600), lineHeight: 1.12, color: '#2f2a22', letterSpacing: -2 }}>{이름}</div>
        <div style={{ borderTop: '5px dashed #cfc7b8', margin: '20px 0 8px' }} />
        {재료들.slice(0, 3).map((x, i) => 줄(x, '넣음', i))}
        {줄('정성', '듬뿍', 'a')}{줄('간 보기', '7번', 'b')}
        <div style={{ borderTop: '5px solid #2f2a22', margin: '26px 0 14px' }} />
        <div style={{ fontFamily: BH, color: '#2f2a22', fontSize: 40 }}>합계</div>
        <div style={{ fontFamily: BH, fontSize: 84, lineHeight: 1.05, color: '#d94f30' }}>두 그릇</div>
      </div>
      {hero({ right: 6, bottom: 118, height: 500, maxWidth: 600, filter: die8('#fffdf8') })}
      {foot('#8f2b14')}
    </>)
  }

  // 📰 신문 호외
  if (K.key === 'news') {
    const 끝 = 이름.charCodeAt(이름.length - 1), 받침 = 끝 >= 0xac00 && 끝 <= 0xd7a3 ? (끝 - 0xac00) % 28 : 0
    const 로 = 받침 && 받침 !== 8 ? '으로' : '로'
    return shell('#f1ebdd', <>
      <div style={{ ...절, inset: 0, backgroundImage: GRAIN, backgroundSize: '7px 7px' }} />
      <div style={{ ...절, left: 54, right: 54, top: 46, display: 'flex', alignItems: 'center', justifyContent: 'space-between', color: '#26221b', zIndex: 5 }}>
        <span style={{ background: '#d5281e', color: '#fff', fontFamily: BH, fontSize: 62, padding: '4px 26px 10px', transform: 'rotate(-4deg)' }}>호외</span>
        <span style={{ fontFamily: BH, fontSize: 92, letterSpacing: 6 }}>한끼일보</span>
        <span style={{ fontFamily: 'GowunDodum, sans-serif', fontSize: 25, lineHeight: 1.4, textAlign: 'right' }}>제 {no} 호<br />배고플 때 발행</span>
      </div>
      <div style={{ ...절, left: 54, right: 54, top: 182, height: 12, borderTop: '6px solid #26221b', borderBottom: '2px solid #26221b' }} />
      <div style={{ ...절, left: 54, right: 54, top: 212, textAlign: 'center', fontFamily: BH, color: '#26221b', zIndex: 5 }}>
        <div style={{ fontSize: 60 }}>오늘 저녁 메뉴,</div>
        <div style={{ fontSize: 꽉(`${이름}${로}`, 190, 950), lineHeight: 1.12, letterSpacing: -4 }}>{이름}{로}</div>
        <div style={{ fontSize: 104, lineHeight: 1.05, color: '#d5281e' }}>전격 확정!</div>
      </div>
      <div style={{ ...절, left: 54, top: 632, width: 600, height: 520, background: '#d9d0bb', border: '4px solid #26221b', overflow: 'hidden', zIndex: 4 }}>
        <div style={{ ...절, inset: 0, backgroundImage: 'radial-gradient(rgba(38,34,27,.26) 3px,transparent 4px)', backgroundSize: '15px 15px' }} />
        {hero({ left: '50%', transform: 'translateX(-50%)', bottom: 10, height: 486, maxWidth: 580, filter: die8('#fffdf8') })}
      </div>
      <div style={{ ...절, left: 680, right: 54, top: 632, height: 520, zIndex: 5, color: '#26221b', borderLeft: '2px solid #26221b', paddingLeft: 24 }}>
        <div style={{ fontFamily: BH, fontSize: 42, lineHeight: 1.22 }}>“냄새부터<br />다르다”</div>
        <div style={{ fontFamily: 'GowunDodum, sans-serif', fontSize: 27, lineHeight: 1.62, marginTop: 14, wordBreak: 'keep-all' }}>식탁 관계자에 따르면 {재료들.slice(0, 3).join(', ')} 등이 이미 부엌에 모인 것으로 알려졌다. 목격자는 “두 그릇은 기본”이라고 전했다.</div>
      </div>
      <div style={{ ...절, left: 54, right: 54, top: 1172, borderTop: '3px solid #26221b' }} />
      <div style={{ ...절, right: 54, top: 1192, fontFamily: 'Jua, sans-serif', fontSize: 34, color: '#26221b', zIndex: 5 }}>더 많은 레시피는 한끼에서 →</div>
      {foot('#26221b')}
    </>)
  }

  // 💥 만화 — 칸 셋
  if (K.key === 'comic') {
    const 칸 = (st, bg, kids) => <div style={{ ...절, border: '9px solid #1f1b18', background: bg, overflow: 'hidden', ...st }}>{kids}</div>
    const 망 = (c, s = 22) => <div style={{ ...절, inset: 0, backgroundImage: `radial-gradient(${c} 5px,transparent 6px)`, backgroundSize: `${s}px ${s}px` }} />
    return shell('#fffdf6', <>
      {칸({ left: 40, top: 40, width: 480, height: 330 }, '#bfe3f7', <>{망('rgba(30,90,150,.22)')}<div style={{ ...절, left: 26, top: 40, right: 26, background: '#fff', border: '6px solid #1f1b18', borderRadius: 60, padding: '26px 16px', textAlign: 'center', fontFamily: 'Jua, sans-serif', fontSize: 52, color: '#1f1b18' }}>오늘 뭐 먹지…</div><div style={{ ...절, right: 26, bottom: 14, fontFamily: BH, fontSize: 80, color: '#1f1b18', transform: 'rotate(-6deg)' }}>꼬르륵</div></>)}
      {칸({ right: 40, top: 40, width: 500, height: 330 }, '#ffe14d', <><div style={{ ...절, inset: -240, background: 'repeating-conic-gradient(from 0deg at 50% 50%,rgba(255,150,30,.55) 0 7deg,transparent 7deg 18deg)' }} /><div style={{ ...절, inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: BH, fontSize: 128, color: '#e5341f', WebkitTextStroke: '4px #1f1b18', transform: 'rotate(-5deg)' }}>번쩍!</div></>)}
      {칸({ left: 40, right: 40, top: 392, height: 800 }, '#ff8f6b', <>
        <div style={{ ...절, inset: -300, background: 'repeating-conic-gradient(from 4deg at 50% 62%,rgba(255,255,255,.34) 0 5deg,transparent 5deg 13deg)' }} />{망('rgba(190,40,10,.18)', 26)}
        {hero({ left: '50%', transform: 'translateX(-50%)', bottom: 0, height: 590, maxWidth: 940, filter: die8('#fffdf8') })}
      </>)}
      <svg viewBox="0 0 900 260" preserveAspectRatio="none" style={{ ...절, left: 90, top: 356, width: 900, height: 268, zIndex: 8 }}><path d="M24 128 L70 92 L44 44 L150 58 L190 10 L280 44 L372 4 L450 40 L560 6 L640 44 L748 14 L770 62 L872 52 L838 108 L892 146 L826 176 L850 226 L742 208 L690 252 L600 216 L500 254 L420 218 L310 252 L240 212 L132 236 L126 182 Z" fill="#fff" stroke="#1f1b18" strokeWidth="8" strokeLinejoin="round" /></svg>
      <div style={{ ...절, left: 130, right: 130, top: 356, height: 268, zIndex: 9, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: BH, fontSize: 꽉(`${이름}!`, 150, 700), color: '#1f1b18', letterSpacing: -2 }}>{이름}!</div>
      <div style={{ ...절, right: 48, bottom: 58, fontFamily: 'Jua, sans-serif', fontSize: 34, color: '#1f1b18' }}>더 많은 레시피는 한끼에서 →</div>
      {foot('#1f1b18')}
    </>)
  }

  // 🖍 분식집 칠판
  if (K.key === 'board') {
    return shell('#b98552', <>
      <Tex k="cord" c="90,50,20" z={0} o={0.5} />
      <div style={{ ...절, inset: 44, borderRadius: 18, background: 'radial-gradient(circle at 30% 18%,#3f6b58,#2c4f41 70%)', boxShadow: 'inset 0 0 0 8px rgba(60,32,12,.55),inset 0 0 90px rgba(0,0,0,.35)' }} />
      <div style={{ ...절, left: 100, right: 100, top: 84, zIndex: 5, color: '#fdfbf0', fontFamily: 펜 }}>
        <div style={{ textAlign: 'center', fontSize: 84, color: '#ffe28a' }}>~ 오늘의 메뉴 ~</div>
        <div style={{ textAlign: 'center', fontSize: 꽉(이름, 250, 1120), lineHeight: 1.05, marginTop: 4 }}>{이름}</div>
        <svg viewBox="0 0 800 24" style={{ width: '100%', height: 24, display: 'block', marginTop: 6 }}><path d="M10 14 Q110 2 210 13 T410 12 T610 13 T790 10" stroke="#ff9d9d" strokeWidth="7" fill="none" strokeLinecap="round" /></svg>
        <div style={{ marginTop: 26, width: 420, fontSize: 60, lineHeight: 1.16 }}>{재료들.slice(0, 5).map((x, i) => <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 14 }}><svg width="40" height="40" viewBox="0 0 40 40" fill="none" stroke="#ffe08a" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" style={{ flex: '0 0 auto' }}><path d="M6 22 L16 32 L35 8" /></svg><span>{x}</span></div>)}</div>
      </div>
      <div style={{ ...절, left: 100, top: 962, zIndex: 9, transform: 'rotate(-4deg)', background: '#ffe28a', color: '#4a3314', fontFamily: 펜, fontSize: 58, lineHeight: 1.05, padding: '22px 30px', boxShadow: '0 12px 20px rgba(0,0,0,.3)' }}>값은<br />설거지로 받아요</div>
      {hero({ right: 60, bottom: 90, height: 600, maxWidth: 560, filter: die8('#fffdf8') })}
      <div style={{ ...절, left: 0, right: 0, bottom: 0, height: 60, background: '#8f6238', zIndex: 8 }} />
      {!cover && <div style={{ ...절, left: 100, bottom: 78, zIndex: 9 }}><span style={{ display: 'inline-block', whiteSpace: 'nowrap', padding: '9px 20px', borderRadius: 999, background: '#fdfbf0', color: '#2c4f41', fontFamily: 'Jua, sans-serif', fontSize: 22 }}>{스토어검색()}</span></div>}
    </>)
  }

  // 🏆 상장
  if (K.key === 'award') {
    return shell('#fbf5e3', <>
      <Tex k="hanji" c="150,110,50" z={0} o={0.7} />
      {[[34, 10, '#c49a3c'], [58, 3, '#c49a3c']].map(([m, w, c], i) => <div key={i} style={{ ...절, inset: m, border: `${w}px solid ${c}`, zIndex: 1 }} />)}
      {[[26, 26], [null, 26, 26], [26, null, null, 26], [null, null, 26, 26]].map(([l, t, r, b2], i) => <div key={i} style={{ ...절, left: l ?? undefined, top: t ?? undefined, right: r ?? undefined, bottom: b2 ?? undefined, width: 74, height: 74, background: '#c49a3c', transform: 'rotate(45deg) scale(.55)', zIndex: 2 }} />)}
      <div style={{ ...절, left: 100, right: 100, top: 96, zIndex: 5, textAlign: 'center', color: '#3b2e18' }}>
        <div style={{ fontFamily: 'Jua, sans-serif', fontSize: 32, color: '#a07c2c', textAlign: 'left' }}>제 {no}-한끼 호</div>
        <div style={{ fontFamily: BH, fontSize: 176, letterSpacing: 90, marginLeft: 90, lineHeight: 1.05 }}>상장</div>
        <div style={{ fontFamily: 'Jua, sans-serif', fontSize: 40, marginTop: 6, color: '#a07c2c' }}>밥도둑상</div>
        <div style={{ fontFamily: BH, fontSize: 꽉(이름, 150, 840), marginTop: 6, color: '#b5321f' }}>{이름}</div>
        <div style={{ fontFamily: 'GowunDodum, sans-serif', fontWeight: 700, fontSize: 38, lineHeight: 1.62, marginTop: 12, wordBreak: 'keep-all' }}>위 음식은 냄새 하나로 온 가족을 식탁에 불러 모았으며, 밥솥을 바닥까지 비우게 한 공이 크므로 이 상장을 드립니다.</div>
      </div>
      {hero({ left: 84, bottom: 96, height: 480, maxWidth: 490, filter: die8('#fffdf8') })}
      <div style={{ ...절, right: 104, bottom: 210, zIndex: 8, textAlign: 'right', color: '#3b2e18' }}>
        <div style={{ fontFamily: BH, fontSize: 50 }}>한끼 친구들</div>
        <div style={{ display: 'inline-flex', marginTop: 14, width: 132, height: 132, border: '8px solid #c8321e', borderRadius: 18, color: '#c8321e', fontFamily: BH, fontSize: 50, lineHeight: 1.05, alignItems: 'center', justifyContent: 'center', textAlign: 'center', transform: 'rotate(-7deg)' }}>한끼<br />도장</div>
      </div>
      {!cover && <div style={{ ...절, right: 104, bottom: 104, zIndex: 9 }}><span style={{ display: 'inline-block', whiteSpace: 'nowrap', padding: '9px 20px', borderRadius: 999, background: '#7a5a17', color: '#fff', fontFamily: 'Jua, sans-serif', fontSize: 22 }}>{스토어검색()}</span></div>}
    </>)
  }

  // 🎮 게임 아이템 획득
  if (K.key === 'game') {
    const 칸 = (bg, bd) => ({ ...절, background: bg, border: `8px solid ${bd}`, boxShadow: `0 0 0 8px #15122e,inset 0 0 0 6px rgba(255,255,255,.12)` })
    const 능 = [['배부름', 96, '#ffb23e', '+99'], ['행복', 100, '#ff6f91', '+120'], ['설거지', 34, '#6fb7ff', '-50']]
    return shell('linear-gradient(180deg,#2b2463,#5a3ea1 58%,#8a57c4)', <>
      {[[90, 170], [960, 130], [820, 300], [180, 420], [1000, 560], [60, 700], [560, 90]].map(([x, y], i) => <div key={i} style={{ ...절, left: x, top: y, width: 16, height: 16, background: i % 2 ? '#ffe98a' : '#fff', boxShadow: '16px 0 0 -4px rgba(255,255,255,.6),-16px 0 0 -4px rgba(255,255,255,.6),0 16px 0 -4px rgba(255,255,255,.6),0 -16px 0 -4px rgba(255,255,255,.6)' }} />)}
      <div style={{ ...절, left: 0, right: 0, top: 58, textAlign: 'center', fontFamily: BH, fontSize: 66, color: '#ffe15c', zIndex: 5, textShadow: '0 7px 0 #15122e' }}>★ 전설의 레시피 ★</div>
      <div style={{ ...절, left: '50%', top: 150, width: 640, height: 640, marginLeft: -320, background: 'repeating-conic-gradient(#f7c948 0 10deg,transparent 10deg 24deg)', borderRadius: '50%' }} />
      <div style={{ ...절, left: '50%', top: 610, width: 620, height: 96, marginLeft: -310, borderRadius: '50%', background: 'rgba(20,14,50,.45)' }} />
      {hero({ left: '50%', transform: 'translateX(-50%)', top: 158, height: 510, maxWidth: 860, filter: die8('#fffdf8') })}
      <div style={{ ...칸('#241d52', '#f3e9ff'), left: 60, right: 60, top: 706, height: 216, zIndex: 8, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ fontFamily: BH, fontSize: 꽉(이름, 124, 840), color: '#fff', lineHeight: 1.1 }}>{이름}</div>
        <div style={{ fontFamily: 'Jua, sans-serif', fontSize: 40, color: '#ffe15c', marginTop: 6 }}>획득했다!</div>
      </div>
      <div style={{ ...절, left: 72, right: 72, top: 960, zIndex: 8 }}>
        {능.map(([a, w, c, v], i) => <div key={i} style={{ display: 'flex', alignItems: 'center', fontFamily: 'Jua, sans-serif', fontSize: 40, color: '#fff', marginTop: i ? 20 : 0 }}><span style={{ width: 170 }}>{a}</span><span style={{ flex: 1, height: 38, background: '#15122e', border: '5px solid #f3e9ff' }}><span style={{ display: 'block', height: '100%', width: `${w}%`, background: c }} /></span><span style={{ width: 140, textAlign: 'right', color: c, fontFamily: BH, fontSize: 48 }}>{v}</span></div>)}
      </div>
      <div style={{ ...절, right: 72, bottom: 58, fontFamily: 'Jua, sans-serif', fontSize: 34, color: '#fff', zIndex: 8 }}>▶ 더 많은 레시피는 한끼에서</div>
      {foot('#ffe15c')}
    </>)
  }

  // ═══ ① 웜 blob — 좌상단 볼드 타이포 + 우하단 색 덩어리가 화면 밖으로 ═══
  if (K.key === 'warm') {
    const hs = headSize([l1, l2], 150, 1080 - PAD - 340)   // 좌상단 2줄(우측 340은 도장·blob 자리)
    return shell(W.bg, <>
      <Tex k={W.tex} c={W.texC} z={0} />
      {grain}
      <div style={{ position: 'absolute', left: -150, top: -150, width: 360, height: 360, borderRadius: '50%', border: `26px solid ${W.arc}`, opacity: 0.62 }} />
      <div style={{ position: 'absolute', right: -160, bottom: -160, width: 920, height: 920, borderRadius: '50%', background: `radial-gradient(120% 120% at 34% 30%,${W.blob})`, boxShadow: '0 30px 60px -30px rgba(160,80,50,.5)' }}>
        {/* 큰 색면 위에도 같은 질감을 얹는다 — 배경에만 깔면 색면이 '플라스틱'처럼 떠 보인다 */}
        <Tex k={W.tex} c={W.texC} r="50%" z={1} o={0.85} />
        <div style={{ position: 'absolute', inset: 0, borderRadius: '50%', backgroundImage: 'radial-gradient(rgba(255,255,255,.14) 5px,transparent 6px)', backgroundSize: '60px 60px' }} />
      </div>
      {brand(W.brand)}{stamp(W.sub, '오늘의', '한 끼')}
      <div style={{ position: 'absolute', left: PAD, top: 150, right: 340, zIndex: 5 }}>
        <div style={{ fontFamily: 'Gaegu, sans-serif', fontWeight: 700, fontSize: 42, color: W.sub }}>{W.kick}</div>
        <div style={{ marginTop: 2, fontFamily: 'Jua, sans-serif', fontSize: hs, lineHeight: 0.98, letterSpacing: -3, color: W.ink, wordBreak: 'keep-all' }}>
          {l1}{l2 && <><br /><span style={{ position: 'relative', display: 'inline-block', color: W.pt }}>
            <span style={{ position: 'absolute', left: -4, right: -4, bottom: 6, height: 20, background: W.pt, opacity: 0.24, borderRadius: 6 }} />
            <span style={{ position: 'relative' }}>{l2}</span></span></>}
        </div>
        <div style={{ marginTop: 30 }}>{chips(W.chipRing, W.chipInk)}</div>
      </div>
      {hero({ right: 2, bottom: 146, height: 600, filter: die8('#fffdf8') })}
      {more(W.ink, W.sub)}{foot(W.footWm, W.footUrl)}
    </>)
  }

  // ═══ ② 컬러 패널 — 위 둥근 패널 안에 캐릭터, 아래는 가운데 정렬 ═══
  if (K.key === 'panel') {
    const hs = headSize([`${l1} ${l2}`.trim()], 128)   // 한 줄로 렌더된다
    return shell(W.bg, <>
      <Tex k={W.tex} c={W.texC} z={0} />
      {grain}
      <div style={{ position: 'absolute', left: PAD, top: 132, right: PAD, height: 660, borderRadius: 72, background: `radial-gradient(120% 130% at 30% 22%,${W.blob})`, boxShadow: '0 34px 64px -28px rgba(40,110,85,.5)', overflow: 'hidden' }}>
        <Tex k={W.tex} c={W.texC} z={1} o={0.85} />
        <div style={{ position: 'absolute', inset: 0, backgroundImage: 'radial-gradient(rgba(255,255,255,.16) 6px,transparent 7px)', backgroundSize: '72px 72px' }} />
        <div style={{ position: 'absolute', left: '50%', top: '-30%', width: 700, height: 700, marginLeft: -350, borderRadius: '50%', background: 'radial-gradient(circle,rgba(255,255,255,.3),transparent 62%)' }} />
      </div>
      {brand(W.brand)}
      {stamp('#ffffff', '오늘의', '한 끼', { top: 176, right: 104 })}
      {hero({ left: '50%', transform: 'translateX(-50%)', top: 214, height: 596, filter: die8('#fffdf8') })}
      <div style={{ position: 'absolute', left: PAD, right: PAD, top: 838, textAlign: 'center', zIndex: 8 }}>
        <div style={{ fontFamily: 'Gaegu, sans-serif', fontWeight: 700, fontSize: 40, color: W.sub }}>{W.kick}</div>
        <div style={{ marginTop: 6, fontFamily: 'Jua, sans-serif', fontSize: hs, lineHeight: 1.0, letterSpacing: -2, color: W.ink, wordBreak: 'keep-all' }}>
          {l1} {l2 && <span style={{ color: W.pt }}>{l2}</span>}
        </div>
        <div style={{ marginTop: 26 }}>{metabar(W.metaInk, W.metaDot)}</div>
      </div>
      {more(W.ink, W.sub)}{foot(W.footWm, W.footUrl)}
    </>)
  }

  // ═══ ③ 폴꾸 — 폴라로이드를 마테로 벽에 붙이고 손글씨 캡션 ═══
  if (K.key === 'pola') {
    const hs = headSize([`${l1} ${l2}`.trim()], 112)   // 한 줄
    const tape = (st) => <div style={{ position: 'absolute', width: 190, height: 52, background: W.tape1, boxShadow: '0 5px 12px rgba(90,55,70,.16)', zIndex: 9, ...st }}>
      <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(180deg,rgba(255,255,255,.34),transparent 45%)' }} />
    </div>
    return shell(W.bg, <>
      <div style={{ position: 'absolute', inset: 0, backgroundImage: `linear-gradient(${W.grid} 1.5px,transparent 1.5px),linear-gradient(90deg,${W.grid} 1.5px,transparent 1.5px)`, backgroundSize: '58px 58px' }} />
      <Tex k={W.tex} c={W.texC} z={0} />
      {grain}
      {brand(W.brand)}
      {/* 폴라로이드 종이 자체에 질감을 얹는다 — 이 카드에서 '종이'가 주인공이라 */}
      <div style={{ position: 'absolute', left: 150, top: 150, width: 780, background: '#fffdf9', borderRadius: 10, padding: '34px 34px 0', boxShadow: '0 30px 56px -20px rgba(120,80,95,.4)', transform: 'rotate(-2deg)', zIndex: 6 }}>
        <Tex k={W.tex} c={W.texC} r={10} z={9} o={0.9} />
        <div style={{ width: '100%', height: 620, borderRadius: 4, background: W.photoBg, position: 'relative', overflow: 'hidden' }}>
          {/* 씬 컷은 사진처럼 칸을 꽉 채우고(cover), 다이컷 캐릭터는 바닥에 세운다. */}
          <img src={char.url} alt="" crossOrigin="anonymous" style={char.scene
            ? { position: 'absolute', inset: 0, width: '100%', height: '100%', maxWidth: 'none', objectFit: 'cover' }
            : { position: 'absolute', left: '50%', bottom: 0, transform: 꼬비작게 ? 'translateX(-50%) scale(.82)' : 'translateX(-50%)', transformOrigin: '50% 100%', height: '96%', maxWidth: 'none', objectFit: 'contain' }} />
        </div>
        {/* 캡션은 짧은 손글씨로 고정 — 아래 큰 제목과 같은 말이 두 번 나오면 지저분하다. */}
        <div style={{ position: 'relative', zIndex: 10, fontFamily: 'Gaegu, sans-serif', fontWeight: 700, fontSize: 46, color: W.cap, textAlign: 'center', padding: '20px 0 26px', transform: 'rotate(-.8deg)', whiteSpace: 'nowrap' }}>오늘도 한 끼, 해냈다</div>
      </div>
      {tape({ left: 214, top: 128, transform: 'rotate(-9deg)' })}
      {tape({ right: 176, top: 136, transform: 'rotate(7deg)', background: W.tape2 })}
      <div style={{ position: 'absolute', left: PAD, right: PAD, top: 990, textAlign: 'center', zIndex: 8 }}>
        <div style={{ fontFamily: 'Jua, sans-serif', fontSize: hs, lineHeight: 1.0, letterSpacing: -2, color: W.ink, wordBreak: 'keep-all' }}>
          {l1} {l2 && <span style={{ color: W.pt }}>{l2}</span>}
        </div>
        <div style={{ marginTop: 20 }}>{metabar(W.metaInk, W.metaDot)}</div>
      </div>
      {more(W.ink, W.sub)}{foot(W.footWm, W.footUrl)}
    </>)
  }

  // ═══ ④ 매거진 — EST 2026 · MARKET ISSUE · 바코드 ═══
  if (K.key === 'mag') {
    const hs = headSize([`${l1} ${l2}`.trim()], 116)   // 한 줄
    return shell(W.bg, <>
      <Tex k={W.tex} c={W.texC} z={0} />
      {grain}
      <div style={{ position: 'absolute', left: 0, right: 0, top: 78, textAlign: 'center', zIndex: 6 }}>
        <div style={{ fontSize: 24, letterSpacing: 6, color: W.sub }}>EST. 2026 · 오늘도 한 끼</div>
        <div style={{ fontFamily: 'Jua, sans-serif', fontSize: 132, letterSpacing: 8, color: W.brand, lineHeight: 1.02, marginTop: 4 }}>한끼</div>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 14, marginTop: 10, fontSize: 21, letterSpacing: 3, color: W.metaInk }}>
          <span>TODAY’S ISSUE</span><span style={{ width: 42, height: 1, background: W.sub }} /><span>vol.{String(no).padStart(2, '0')}</span><span style={{ width: 42, height: 1, background: W.sub }} /><span>오늘의 한 끼</span>
        </div>
      </div>
      <div style={{ position: 'absolute', left: '50%', top: 386, width: 640, height: 640, marginLeft: -320, borderRadius: '50%', background: `radial-gradient(120% 120% at 32% 26%,${W.blob})`, boxShadow: '0 30px 60px -30px rgba(70,100,55,.45)' }}>
        <Tex k={W.tex} c={W.texC} r="50%" z={1} o={0.85} />
        <div style={{ position: 'absolute', inset: 0, borderRadius: '50%', backgroundImage: 'radial-gradient(rgba(255,255,255,.18) 5px,transparent 6px)', backgroundSize: '58px 58px' }} />
      </div>
      <div style={{ position: 'absolute', left: PAD, top: 470, width: 210, fontSize: 25, lineHeight: 1.5, color: W.side, zIndex: 8 }}>제철 재료<b style={{ display: 'block', fontFamily: 'Jua, sans-serif', fontSize: 33, color: W.sideB }}>200% 활용법</b></div>
      <div style={{ position: 'absolute', right: PAD, top: 470, width: 210, textAlign: 'right', fontSize: 25, lineHeight: 1.5, color: W.side, zIndex: 8 }}>냉장고 털어<b style={{ display: 'block', fontFamily: 'Jua, sans-serif', fontSize: 33, color: W.sideB }}>15분 집밥</b></div>
      {hero({ left: '50%', transform: 'translateX(-50%)', top: 428, height: 560, filter: die8('#fffdf8') })}
      <div style={{ position: 'absolute', left: PAD, right: PAD, top: 1020, textAlign: 'center', zIndex: 8 }}>
        <div style={{ fontFamily: 'Jua, sans-serif', fontSize: hs, lineHeight: 1.0, letterSpacing: -2, color: W.ink, wordBreak: 'keep-all' }}>
          {l1} {l2 && <span style={{ color: W.pt }}>{l2}</span>}
        </div>
        <div style={{ marginTop: 16, fontSize: 26, color: W.metaInk }}>{meta.join('   ·   ')}</div>
      </div>
      <div style={{ position: 'absolute', right: PAD, bottom: 56, textAlign: 'right', zIndex: 8 }}>
        <div style={{ display: 'flex', gap: 3, justifyContent: 'flex-end' }}>
          {[3, 1, 2, 1, 4, 1, 2, 3, 1, 2, 1, 4, 2, 1, 3].map((w, i) => <span key={i} style={{ width: w, height: 46, background: W.sideB }} />)}
        </div>
        <div style={{ marginTop: 8, fontSize: 19, letterSpacing: 2, color: W.sub }}>한끼 no.{String(no).padStart(2, '0')}</div>
      </div>
      {foot(W.footWm, W.footUrl)}
    </>)
  }

  // ═══ ⑤ 여름 한정 — 해·바다·물결. 6~8월에만 등장 ═══
  if (K.key === 'summer') {
    const hs = headSize([l1, l2], 138, 1080 - PAD - 330)   // 좌상단 2줄
    return shell('linear-gradient(168deg,#e8f5f6,#cfeaf1 56%,#dcf0e9)', <>
      <div style={{ position: 'absolute', right: -78, top: -86, width: 400, height: 400, borderRadius: '50%', background: 'radial-gradient(circle at 50% 50%,rgba(255,246,196,.98),rgba(255,232,148,.5) 44%,transparent 70%)' }} />
      {/* 물결은 캐릭터 발밑에서 끝나야 한다 — 높으면 캐릭터가 물에 잠긴 것처럼 보인다. */}
      <svg viewBox="0 0 1080 460" preserveAspectRatio="none" style={{ position: 'absolute', left: 0, right: 0, bottom: 0, width: '100%', height: 390, zIndex: 1 }}>
        <path d="M0 190 C170 140 280 230 440 208 C620 184 720 112 920 156 C1000 174 1046 184 1080 176 L1080 460 L0 460Z" fill="#8ad8de" opacity=".45" />
        <path d="M0 262 C190 216 310 296 490 278 C690 258 790 202 990 236 C1036 246 1062 250 1080 246 L1080 460 L0 460Z" fill="#4fb6cb" opacity=".55" />
        <path d="M0 340 C210 306 330 368 530 354 C730 340 830 306 1080 332 L1080 460 L0 460Z" fill="#ffffff" opacity=".5" />
      </svg>
      {grain}
      {brand('#2b7f8c')}
      <div style={{ position: 'absolute', top: 74, right: PAD, transform: 'rotate(8deg)', fontFamily: 'Jua, sans-serif', fontSize: 31, color: '#fff', background: 'linear-gradient(180deg,#ff9fae,#ff7f92)', padding: '13px 28px', borderRadius: 18, boxShadow: '0 10px 18px -6px rgba(220,90,110,.6), inset 0 2px 0 rgba(255,255,255,.4)', zIndex: 9 }}>여름 한정</div>
      <div style={{ position: 'absolute', left: PAD, top: 176, right: 330, zIndex: 6 }}>
        <div style={{ fontFamily: 'Gaegu, sans-serif', fontWeight: 700, fontSize: 44, color: '#2f96a6' }}>시원하게, 여름 한 끼</div>
        <div style={{ marginTop: 4, fontFamily: 'Jua, sans-serif', fontSize: hs, lineHeight: 0.99, letterSpacing: -3, color: '#12404d', wordBreak: 'keep-all' }}>
          {l1}{l2 && <><br /><span style={{ position: 'relative', display: 'inline-block', color: '#2f96a6' }}>
            <span style={{ position: 'absolute', left: -4, right: -4, bottom: 6, height: 18, background: 'rgba(47,150,166,.2)', borderRadius: 6 }} />
            <span style={{ position: 'relative' }}>{l2}</span></span></>}
        </div>
        <div style={{ marginTop: 28 }}>{chips('rgba(110,190,205,.32)', '#2b7f8c')}</div>
      </div>
      {hero({ right: 20, bottom: 232, height: 560, filter: die8('#ffffff') })}
      {more('#12404d', '#2f96a6')}{foot('#1d6472', '#2b7f8c')}
    </>)
  }

  // ═══ ⑥ 핼러윈 한정 — 펠트 배경 사진 한 장. 10/01~11/02 에만 등장 ═══
  //
  // ⭐ **다른 여섯 장과 근본이 다르다** — 나머지는 CSS 로 그린 색면이고 이건 «사진»이다.
  //    창업자가 핼러윈 팩 배경 두 판 중 안 고른 한 장을 여기로 돌렸다(*"자랑카드로 쓰면 어때"*).
  //    펠트 질감은 우리 카드에 하나도 없던 결이라 나란히 놓으면 이 한 장만 튄다.
  // ⚠️ 배경이 세니까 **글자는 크림 판 위에** 올린다 — 펠트 위에 바로 얹으면 안 읽힌다.
  //    (배경 그림의 가운데가 비어 있어서 그 자리를 쓴다)
  // 🌙 [창업자 2026-09-29] 어두운 한 장(`halloween_night`)도 같은 뼈대 — 배경 그림과 바깥 글자색만 다르다. 크림 판은 그대로.
  // 🎄 [창업자 2026-11-10 「좋아 이대로 가자」] 크리스마스 2종 — 핼러윈 크림 판 뼈대 그대로 · 바탕 = 홈 쿠키 마을(위 하늘 ＋ 아래 과자집)
  //    시안 = design/promo/크리스마스홈-2611/레꾸자랑/카드시안-밝은·코코아.png
  if (K.key === 'xmas' || K.key === 'xmas_night') {
    const 밤 = K.key === 'xmas_night'
    const hs = headSize([l1, l2], 132, 1080 - PAD * 2 - 40)
    const 진 = 밤 ? '#fff6ea' : '#6b3d2a'
    return shell(밤 ? '#4a3c37' : '#fdf1e1', <>
      <img src={밤 ? XM_TOP_N : XM_TOP} alt="" crossOrigin="anonymous" style={{ position: 'absolute', left: 0, top: 0, width: 1080, height: 1350, objectFit: 'cover', objectPosition: 'top' }} />
      <img src={밤 ? XM_HOUSE_N : XM_HOUSE} alt="" crossOrigin="anonymous" style={{ position: 'absolute', left: 0, bottom: 0, width: 1080 }} />
      {brand(진, { textShadow: 밤 ? '0 2px 10px rgba(40,25,15,.8)' : '0 2px 10px rgba(255,250,240,.9)' })}
      <div style={{ position: 'absolute', top: 84, right: PAD, transform: 'rotate(-7deg)', fontFamily: 'Jua, sans-serif', fontSize: 31, color: '#fff', background: 'linear-gradient(180deg,#d9483b,#b8322a)', padding: '13px 28px', borderRadius: 18, boxShadow: '0 10px 18px -6px rgba(120,30,20,.45), inset 0 2px 0 rgba(255,255,255,.35)', zIndex: 9 }}>Merry Christmas</div>
      <div style={{ position: 'absolute', left: PAD - 6, right: PAD - 6, top: 300, padding: '34px 38px 40px', borderRadius: 34, background: 'rgba(253,250,244,.93)', boxShadow: '0 18px 40px -18px rgba(90,50,20,.45)', zIndex: 6 }}>
        <div style={{ fontFamily: 'Gaegu, sans-serif', fontWeight: 700, fontSize: 44, color: '#b8322a' }}>크리스마스엔, 이 한 끼</div>
        <div style={{ marginTop: 4, fontFamily: 'Jua, sans-serif', fontSize: hs, lineHeight: 0.99, letterSpacing: -3, color: '#4a2a1c', wordBreak: 'keep-all' }}>
          {l1}{l2 && <><br />{l2}</>}
        </div>
        <div style={{ marginTop: 26 }}>{chips('rgba(80,140,90,.22)', '#2f6b3f')}</div>
        {(() => {
          const pick = [...XMF].sort(() => Math.random() - 0.5).slice(0, 2)
          const spot = [{ left: -64, bottom: -54, size: 150, rot: -14 }, { right: -40, top: -50, size: 128, rot: 12 }]
          return pick.map((u, i) => { const s = spot[i]; return <img key={i} src={u} alt="" crossOrigin="anonymous" style={{ position: 'absolute', ...s, width: s.size, height: s.size, objectFit: 'contain', transform: 'rotate(' + s.rot + 'deg)', filter: 'drop-shadow(0 10px 14px rgba(90,50,20,.3))' }} /> })
        })()}
      </div>
      {hero({ right: 24, bottom: 210, height: 540, filter: die8('#ffffff') })}
      {밤 ? veil('58,47,43') : veil('253,241,225')}
      {more(진, 밤 ? '#e9d6c4' : '#8a5a3c')}{foot(진, 밤 ? '#e9d6c4' : '#8a5a3c')}
    </>)
  }
  // 🐑 [창업자 2026-12-04] 새해 2종 — 크리스마스 크림 판 뼈대 그대로 · 바탕 = 새해 홈 한지 하늘 ＋ 양 마을(아래)
  //    저녁 판 = 홈 어두운 테마와 같은 색(#5f6c64) · 마을은 같은 그림을 어둡게(홈 .ny-village 와 같은 값)
  if (K.key === 'newyear' || K.key === 'newyear_night') {
    const 밤 = K.key === 'newyear_night'
    const hs = headSize([l1, l2], 132, 1080 - PAD * 2 - 40)
    const 진 = 밤 ? '#f3f1e6' : '#3f4a3e'
    return shell(밤 ? '#5f6c64' : '#eef0e4', <>
      <div style={{ position: 'absolute', inset: 0, background: 밤 ? 'linear-gradient(#55625a, #66736b 60%, #6f7c74)' : 'linear-gradient(#ecefe2, #f1f2e7 60%, #f4f3ea)' }} />
      <img src={NY_VILLAGE} alt="" crossOrigin="anonymous" style={{ position: 'absolute', left: 0, bottom: 0, width: 1080, filter: 밤 ? 'brightness(.72) saturate(.9)' : 'none', WebkitMaskImage: 'linear-gradient(transparent, #000 14%)', maskImage: 'linear-gradient(transparent, #000 14%)' }} />
      {brand(진, { textShadow: 밤 ? '0 2px 10px rgba(30,40,35,.8)' : '0 2px 10px rgba(250,250,240,.9)' })}
      <div style={{ position: 'absolute', top: 84, right: PAD, transform: 'rotate(-7deg)', fontFamily: 'Jua, sans-serif', fontSize: 31, color: '#fff', background: 'linear-gradient(180deg,#d65a4b,#b8382d)', padding: '13px 28px', borderRadius: 18, boxShadow: '0 10px 18px -6px rgba(120,30,20,.45), inset 0 2px 0 rgba(255,236,200,.45)', zIndex: 9 }}>Happy New Year</div>
      <div style={{ position: 'absolute', left: PAD - 6, right: PAD - 6, top: 300, padding: '34px 38px 40px', borderRadius: 34, background: 'rgba(253,252,246,.94)', boxShadow: '0 18px 40px -18px rgba(50,70,60,.45)', zIndex: 6 }}>
        <div style={{ fontFamily: 'Gaegu, sans-serif', fontWeight: 700, fontSize: 44, color: '#b8382d' }}>새해엔, 이 한 끼</div>
        <div style={{ marginTop: 4, fontFamily: 'Jua, sans-serif', fontSize: hs, lineHeight: 0.99, letterSpacing: -3, color: '#33402f', wordBreak: 'keep-all' }}>
          {l1}{l2 && <><br />{l2}</>}
        </div>
        <div style={{ marginTop: 26 }}>{chips('rgba(90,150,135,.22)', '#2f6b5c')}</div>
        {(() => {
          const pick = [...NYF].sort(() => Math.random() - 0.5).slice(0, 2)
          const spot = [{ left: -64, bottom: -54, size: 150, rot: -14 }, { right: -40, top: -50, size: 128, rot: 12 }]
          return pick.map((u, i) => { const s = spot[i]; return <img key={i} src={u} alt="" crossOrigin="anonymous" style={{ position: 'absolute', ...s, width: s.size, height: s.size, objectFit: 'contain', transform: 'rotate(' + s.rot + 'deg)', filter: 'drop-shadow(0 10px 14px rgba(50,70,60,.3))' }} /> })
        })()}
      </div>
      {/* 🐑 폭도 묶는다 — 세배 둘 컷(가로로 넓다)이 칩 「2인분」을 덮었다(12/09 캡처) */}
      {hero({ right: 24, bottom: 210, height: 540, width: 560, objectPosition: 'right bottom', filter: die8('#ffffff') })}
      {/* 🐑 「레시피 보러가기」 글자 뒤 받침 — 지붕·등이 글자와 겹쳐 안 읽혔다(12/09 캡처) */}
      <div style={{ position: 'absolute', left: -60, bottom: 40, width: 620, height: 380, zIndex: 5, pointerEvents: 'none', background: `radial-gradient(closest-side, rgba(${밤 ? '70,82,75' : '246,246,238'},.92), rgba(${밤 ? '70,82,75' : '246,246,238'},.7) 55%, rgba(${밤 ? '70,82,75' : '246,246,238'},0))` }} />
      {/* 🐑 마을(양)이 덮이지 않게 «얇은» 덮개 — 글자 줄(맨 아래 150px)만 받친다 */}
      <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: 230, zIndex: 5, pointerEvents: 'none', background: `linear-gradient(180deg, rgba(${밤 ? '70,82,75' : '244,244,236'},0) 0%, rgba(${밤 ? '70,82,75' : '244,244,236'},.55) 55%, rgba(${밤 ? '70,82,75' : '244,244,236'},.85) 100%)` }} />
      {more(진, 밤 ? '#dfe3d6' : '#5d6b58')}{foot(진, 밤 ? '#dfe3d6' : '#5d6b58')}
    </>)
  }
  if (K.key === 'halloween' || K.key === 'halloween_night') {
    const 밤 = K.key === 'halloween_night'
    const hs = headSize([l1, l2], 132, 1080 - PAD * 2 - 40)
    return shell(밤 ? '#2a2036' : '#f3ede1', <>
      <img src={밤 ? HW_NIGHT_BG : HW_FELT} alt="" crossOrigin="anonymous" style={{ position: 'absolute', inset: 0, width: 1080, height: 1350, objectFit: 'cover' }} />
      {밤 ? brand('#f4ecff', { textShadow: '0 2px 10px rgba(20,12,30,.9)' }) : brand('#4a3568', { textShadow: '0 2px 10px rgba(255,253,248,.95), 0 0 24px rgba(255,253,248,.8)' })}
      <div style={{ position: 'absolute', top: 84, right: PAD, transform: 'rotate(-7deg)', fontFamily: 'Jua, sans-serif', fontSize: 31, color: '#fff', background: 'linear-gradient(180deg,#8d6bb0,#6e4e94)', padding: '13px 28px', borderRadius: 18, boxShadow: '0 10px 18px -6px rgba(80,50,120,.55), inset 0 2px 0 rgba(255,255,255,.35)', zIndex: 9 }}>핼러윈 한정</div>
      {/* 가운데 크림 판 — 배경이 복잡해 글자를 여기 올린다 */}
      <div style={{ position: 'absolute', left: PAD - 6, right: PAD - 6, top: 300, padding: '34px 38px 40px', borderRadius: 34, background: 'rgba(253,250,244,.93)', boxShadow: '0 18px 40px -18px rgba(70,45,100,.45)', zIndex: 6 }}>
        <div style={{ fontFamily: 'Gaegu, sans-serif', fontWeight: 700, fontSize: 44, color: '#7a5a9e' }}>오늘 밤은, 이 한 끼</div>
        <div style={{ marginTop: 4, fontFamily: 'Jua, sans-serif', fontSize: hs, lineHeight: 0.99, letterSpacing: -3, color: '#33254a', wordBreak: 'keep-all' }}>
          {l1}{l2 && <><br />{l2}</>}
        </div>
        <div style={{ marginTop: 26 }}>{chips('rgba(140,110,180,.3)', '#6e4e94')}</div>
        {/* 🎃 펠트 소품 둘 — 크림 판 «바깥» 모서리에 붙인 것처럼 걸친다(스티커 느낌).
            ⭐⭐ **판의 자식으로 둔다** — 화면 좌표로 박아두면 제목이 두 줄이 되는 순간 판이 길어져
               소품이 「15분」 칩을 물어버린다(실제로 그랬다). 판에 붙여두면 판이 자라도 같이 내려간다.
            ⚠️ 뽑을 때마다 다른 둘이 오게 셔플한다 — 같은 소품이 늘 같은 자리면 카드가 똑같아 보인다.
            ⛔ **셋에서 둘로 줄였다** — 배경 그림에 이미 달·별·가랜드·집·나무·호박이 잔뜩 들어 있어
               셋은 지저분했고, 왼쪽 «위» 자리는 판 안쪽 글자를 가렸다(「오늘 밤은」의 앞 두 글자).
               📌 판 위쪽엔 글자가 붙어 있다 — 걸치려면 «아래쪽·오른쪽» 모서리라야 안전하다.
            ⚠️ 아래 왼쪽 바닥은 이제 CTA(`more`·`foot`) 자리라 비워 둔다. */}
        {(() => {
          const pick = [...HWF].sort(() => Math.random() - 0.5).slice(0, 2)
          const spot = [
            { left: -64, bottom: -54, size: 150, rot: -14 },   // 판 왼쪽 «아래» 모서리 밖
            { right: -40, top: -50, size: 128, rot: 12 },      // 판 오른쪽 «위» 모서리 밖
          ]
          return pick.map((u, i) => {
            const s = spot[i]
            return <img key={i} src={u} alt="" crossOrigin="anonymous" style={{ position: 'absolute', ...s, width: s.size, height: s.size, objectFit: 'contain', transform: 'rotate(' + s.rot + 'deg)', filter: 'drop-shadow(0 10px 14px rgba(60,40,90,.3))' }} />
          })
        })()}
      </div>
      {hero({ right: 24, bottom: 210, height: 540, filter: die8('#ffffff') })}
      {밤 ? veil('32,24,44') : veil('250,246,238')}
      {밤 ? <>{more('#f4ecff', '#d7c3f0')}{foot('#f4ecff', '#d7c3f0')}</> : <>{more('#33254a', '#6e4e94')}{foot('#4a3568', '#6e4e94')}</>}
    </>)
  }

  // 🌙✅ [2026-09-29 창업자 「웅 이거 다 넣자」] 어두운 핼러윈 카드 «뼈대 셋» 모두 뽑기 풀에 — `halloween_night`(크림 카드와 뼈대가 같던 것)은 풀에서 뺐다
  //    (옛 메모) 어두운 핼러윈 카드 «뼈대 시안 셋» — 창업자 「디자인이 너무 똑같은뎅 · 박스랑.. 배경만 다르고」
  //    ⛔ 뽑기 풀엔 «안» 넣었다 — `?card=hwn_poster|hwn_moon|hwn_invite` 로만 열린다. 고른 것 하나만 `halloween_night` 자리에 올린다.
  if (K.key === 'hwn_poster' || K.key === 'hwn_moon' || K.key === 'hwn_invite') {
    const bgImg = <img src={HW_NIGHT_BG} alt="" crossOrigin="anonymous" style={{ position: 'absolute', inset: 0, width: 1080, height: 1350, objectFit: 'cover' }} />
    const badge = <div style={{ position: 'absolute', top: 84, right: PAD, transform: 'rotate(-7deg)', fontFamily: 'Jua, sans-serif', fontSize: 31, color: '#fff', background: 'linear-gradient(180deg,#8d6bb0,#6e4e94)', padding: '13px 28px', borderRadius: 18, boxShadow: '0 10px 18px -6px rgba(0,0,0,.55), inset 0 2px 0 rgba(255,255,255,.35)', zIndex: 9 }}>핼러윈 한정</div>
    const glow = '0 4px 18px rgba(20,10,35,.85), 0 0 40px rgba(20,10,35,.6)'
    const tail = <>{veil('32,24,44')}{more('#f4ecff', '#d7c3f0')}{foot('#f4ecff')}</>
    // ① 포스터 — 박스 없음 · 캐릭터 가운데 크게 · 제목은 아래 흰 글씨
    if (K.key === 'hwn_poster') {
      const hs = headSize([l1, l2], 128, 1080 - PAD * 2)
      return shell('#2a2036', <>
        {bgImg}{brand('#f4ecff', { textShadow: glow })}{badge}
        {hero({ left: '50%', top: 130, height: 500, transform: 'translateX(-50%)', filter: die8('#ffffff') })}
        {tail}
        <div style={{ position: 'absolute', left: PAD, right: PAD, bottom: 300, zIndex: 9, textAlign: 'center' }}>
          <div style={{ fontFamily: 'Gaegu, sans-serif', fontWeight: 700, fontSize: 44, color: '#e3cffb', textShadow: glow }}>오늘 밤은, 이 한 끼</div>
          <div style={{ marginTop: 2, fontFamily: 'Jua, sans-serif', fontSize: hs, lineHeight: 0.99, letterSpacing: -3, color: '#fffaf0', textShadow: glow, wordBreak: 'keep-all' }}>{l1}{l2 && <><br />{l2}</>}</div>
          <div style={{ marginTop: 22, display: 'flex', justifyContent: 'center' }}>{chips('rgba(200,170,240,.5)', '#6e4e94')}</div>
        </div>
      </>)
    }
    // ② 보름달 창 — 위 제목 · 가운데 큰 보름달 안에 캐릭터
    if (K.key === 'hwn_moon') {
      const hs = headSize([l1, l2], 112, 1080 - PAD * 2)
      return shell('#2a2036', <>
        {bgImg}{brand('#f4ecff', { textShadow: glow })}{badge}
        <div style={{ position: 'absolute', left: PAD, right: PAD, top: 150, zIndex: 9, textAlign: 'center' }}>
          <div style={{ fontFamily: 'Gaegu, sans-serif', fontWeight: 700, fontSize: 40, color: '#e3cffb', textShadow: glow }}>오늘 밤은, 이 한 끼</div>
          <div style={{ fontFamily: 'Jua, sans-serif', fontSize: hs, lineHeight: 0.99, letterSpacing: -3, color: '#fffaf0', textShadow: glow, wordBreak: 'keep-all' }}>{l1}{l2 && <><br />{l2}</>}</div>
          <div style={{ marginTop: 18, display: 'flex', justifyContent: 'center' }}>{chips('rgba(200,170,240,.5)', '#6e4e94')}</div>
        </div>
        <div style={{ position: 'absolute', left: 250, top: 520, width: 580, height: 580, borderRadius: '50%', background: 'radial-gradient(circle at 42% 38%, #fff6d2 0%, #f7df8c 55%, #e8c45e 100%)', boxShadow: '0 0 80px 20px rgba(255,225,140,.35)', zIndex: 5 }} />
        {tail}
        {hero({ left: '50%', top: 540, height: 540, transform: 'translateX(-50%)', filter: die8('#ffffff') })}
      </>)
    }
    // ③ 초대장 — 기울인 종이 카드 안에 제목 · 캐릭터는 옆에 걸친다
    const hs = headSize([l1, l2], 104, 560)
    return shell('#2a2036', <>
      {bgImg}{brand('#f4ecff', { textShadow: glow })}{badge}
      <div style={{ position: 'absolute', left: 84, top: 230, width: 620, padding: '44px 44px 52px', background: '#fbf4e6', borderRadius: 22, transform: 'rotate(-4deg)', boxShadow: '0 30px 50px -20px rgba(0,0,0,.6)', zIndex: 6 }}>
        <div style={{ position: 'absolute', inset: 16, border: '3px dashed rgba(110,78,148,.45)', borderRadius: 14, pointerEvents: 'none' }} />
        <div style={{ fontFamily: 'Jua, sans-serif', fontSize: 28, letterSpacing: 6, color: '#8d6bb0' }}>HALLOWEEN PARTY</div>
        <div style={{ marginTop: 6, fontFamily: 'Gaegu, sans-serif', fontWeight: 700, fontSize: 42, color: '#7a5a9e' }}>오늘 밤 초대 메뉴는</div>
        <div style={{ marginTop: 10, fontFamily: 'Jua, sans-serif', fontSize: hs, lineHeight: 0.99, letterSpacing: -3, color: '#33254a', wordBreak: 'keep-all' }}>{l1}{l2 && <><br />{l2}</>}</div>
        <div style={{ marginTop: 24 }}>{chips('rgba(140,110,180,.3)', '#6e4e94')}</div>
      </div>
      {tail}
      {hero({ right: 10, bottom: 230, height: 560, filter: die8('#ffffff') })}
    </>)
  }

  // ═══ ⑦ 추석 한정 — 조각보 배경 사진 한 장. 9/1~10/15 에만 등장 ═══
  //
  // ⭐ 핼러윈 카드와 «짝»이다 — 둘 다 천 소재 사진 배경에 계절 옷 입은 애들만 올린다.
  //    조각보는 **무료 드립 배경**이라 유료팩 누수 걱정이 없다(배경 README 배정표).
  // ⚠️ 배경이 알록달록해서 글자는 크림 판 위에. 판 색은 조각보의 «가장 옅은 결」에 맞춘 미색.
  if (K.key === 'chuseok') {
    const hs = headSize([l1, l2], 132, 1080 - PAD * 2 - 40)
    return shell('#f6efe2', <>
      <img src={CS_JOGAKBO} alt="" crossOrigin="anonymous" style={{ position: 'absolute', inset: 0, width: 1080, height: 1350, objectFit: 'cover' }} />
      {brand('#8a5a3c', { textShadow: '0 2px 10px rgba(255,253,244,.95), 0 0 24px rgba(255,253,244,.8)' })}
      <div style={{ position: 'absolute', top: 84, right: PAD, transform: 'rotate(-6deg)', fontFamily: 'Jua, sans-serif', fontSize: 31, color: '#fff', background: 'linear-gradient(180deg,#d98a52,#b9633a)', padding: '13px 28px', borderRadius: 18, boxShadow: '0 10px 18px -6px rgba(150,80,45,.55), inset 0 2px 0 rgba(255,255,255,.35)', zIndex: 9 }}>추석 한정</div>
      <div style={{ position: 'absolute', left: PAD - 6, right: PAD - 6, top: 300, padding: '34px 38px 40px', borderRadius: 34, background: 'rgba(253,249,240,.94)', boxShadow: '0 18px 40px -18px rgba(120,80,45,.45)', zIndex: 6 }}>
        <div style={{ fontFamily: 'Gaegu, sans-serif', fontWeight: 700, fontSize: 44, color: '#b9633a' }}>둥근 달 아래, 한 끼</div>
        <div style={{ marginTop: 4, fontFamily: 'Jua, sans-serif', fontSize: hs, lineHeight: 0.99, letterSpacing: -3, color: '#3d2a1c', wordBreak: 'keep-all' }}>
          {l1}{l2 && <><br />{l2}</>}
        </div>
        <div style={{ marginTop: 26 }}>{chips('rgba(190,130,80,.3)', '#a15a33')}</div>
      </div>
      {/* ⚠️ 핼러윈(540)보다 크게 잡는다 — 추석 컷엔 복주머니·족자처럼 «캐릭터 위에 매달린 장식»이
          한 그림으로 들어 있어서, 같은 높이로 두면 정작 애가 절반만 차지해 아래가 텅 빈다(실제로 그랬다). */}
      {hero({ right: 10, bottom: 196, height: 648, filter: die8('#ffffff') })}
      {veil('250,244,232')}
      {more('#3d2a1c', '#a15a33')}{foot('#6b4326', '#a15a33')}
    </>)
  }

  // ═══ ⑧ 가을 한정 — 아치 창틀 + 아래 왼쪽정렬 타이포. 9~11월에만 등장 ═══
  //
  // ⭐ **구조로 차별화한다**(색만 바꾼 6장이 "다 똑같다" 판정을 받은 이력 — 2026-07-29).
  //    · 다른 카드의 큰 색면은 전부 **원**(warm blob·mag 원판·night 홀로판)이거나 **둥근 사각**(panel).
  //      가을만 **아치**(위는 반원, 아래는 각진 창틀) → 실루엣이 한눈에 다르다.
  //    · 캐릭터가 아치 **바닥선 아래로 삐져나온다** → 창밖에서 이쪽으로 넘어오는 입체감.
  //    · 제목은 **아래 + 왼쪽 정렬.** panel·mag·pola·night은 전부 가운데 정렬이라 여기서 갈린다.
  // ⚠️ warm 도 웜오렌지 계열이라 색이 겹칠 뻔했다 → 가을은 **더 깊은 적갈(단풍 끝물)** 로 내렸다.
  //    warm blob `#f2a074→#d9724a` vs 가을 아치 `#d98b4a→#8c3520`.
  if (K.key === 'arch') {
    const hs = headSize([l1, l2], 140)   // 아래 2줄 — 이 시스템의 심장(120~150px). 줄이지 말 것
    const leaf = (i, x, y, s, rot, op, col) => (
      <svg key={i} viewBox="0 0 100 100" style={{ position: 'absolute', left: x, top: y, width: s, height: s, transform: `rotate(${rot}deg)`, opacity: op, zIndex: 1 }}>
        <path d={LEAF_D} fill={col} />
        <path d={LEAF_VEIN} stroke="rgba(255,253,248,.55)" strokeWidth="3.4" fill="none" strokeLinecap="round" />
      </svg>
    )
    // ⭐ **이 카드가 맡은 질감은 「체크」 하나다.** (창업자 2026-07-30)
    //    창업자가 체크·레이스·부드러운 천을 한 번에 말했길래 다 넣었다가 지적받았다 —
    //    *"여기에 다 넣으라는 게 아니야"* / *"이거 그대로 하나 하고 다음 거에 그런 느낌 하나씩 하자고"*.
    //    → **질감 하나 = 카드 하나.** 레이스·니트·코듀로이는 다음 스킨들이 하나씩 가져간다.
    //    (재고 목록 = `docs/시즌-업데이트-전략-2026-07-29.md` §8 「질감 아이디어」)
    // 🗑 뺀 것: 아치 바닥 레이스 띠 — 캐릭터가 바닥선에 서 있어 가운데가 가려지고
    //    **좌우에 흰 동그라미 부스러기만** 남았다(렌더로 확인). 레이스를 쓸 땐 테두리를 따라 둘러야 한다.
    const AW = 620
    return shell(W.bg, <>
      {/* 🧶 배경에 먼저 질감을 깔고, 아치(큰 색면)에 한 번 더 얹는다.
          색면에 질감이 없으면 그 면만 '플라스틱'처럼 떠 보인다. */}
      <Tex k={W.tex} c={W.texC} z={0} />
      {/* 잎은 아치(x 230~850 · y 92~644)와 제목(y 694~)을 피해 좌우 바깥에만. 질감이 깔려 있어 2개면 충분 */}
      {(W.leaf || []).length === 2 && [[92, 232, 62, -18, 0.34, W.leaf[0]], [948, 566, 56, 26, 0.3, W.leaf[1]]].map((v, i) => leaf(i, ...v))}
      {/* 아치 = 창틀. overflow 를 막지 않는다 — 캐릭터가 바닥선 아래로 나와야 한다.
          inset 그림자로 가장자리를 눌러 **도톰한 천**처럼 보이게 한다(평평한 색면 → 패브릭). */}
      <div style={{ position: 'absolute', left: '50%', marginLeft: -AW / 2, top: 92, width: AW, height: 552, borderRadius: '310px 310px 36px 36px', background: `radial-gradient(120% 120% at 34% 24%,${W.blob})`, boxShadow: '0 34px 64px -30px rgba(120,50,30,.55), inset 0 -22px 40px -20px rgba(80,26,12,.55), inset 0 14px 26px -14px rgba(255,226,180,.5)', zIndex: 2 }}>
        <Tex k={W.tex} c={W.texC} r="310px 310px 36px 36px" z={1} />
        <div style={{ position: 'absolute', inset: 0, borderRadius: 'inherit', backgroundImage: 'radial-gradient(rgba(255,255,255,.13) 5px,transparent 6px)', backgroundSize: '62px 62px' }} />
        <div style={{ position: 'absolute', left: '50%', top: '-16%', width: 540, height: 540, marginLeft: -270, borderRadius: '50%', background: 'radial-gradient(circle,rgba(255,240,210,.28),transparent 62%)' }} />
      </div>
      {grain}
      {brand(W.brand)}
      {W.badge && <div style={{ position: 'absolute', top: 74, right: PAD, transform: 'rotate(8deg)', fontFamily: 'Jua, sans-serif', fontSize: 31, color: '#fffdf8', background: `linear-gradient(180deg,${W.badgeBg || '#e0913f,#c2632f'})`, padding: '13px 28px', borderRadius: 18, boxShadow: '0 10px 18px -6px rgba(150,70,30,.6), inset 0 2px 0 rgba(255,255,255,.35)', zIndex: 9 }}>{W.badge}</div>}
      {hero({ left: '50%', transform: 'translateX(-50%)', top: 152, height: 524, filter: die8('#fffdf8') })}
      <div style={{ position: 'absolute', left: PAD, right: 330, top: 694, zIndex: 8 }}>
        <div style={{ fontFamily: 'Gaegu, sans-serif', fontWeight: 700, fontSize: 42, color: W.sub }}>{W.kick}</div>
        <div style={{ marginTop: 2, fontFamily: 'Jua, sans-serif', fontSize: hs, lineHeight: 0.98, letterSpacing: -3, color: W.ink, wordBreak: 'keep-all' }}>
          {l1}{l2 && <><br /><span style={{ color: W.pt }}>{l2}</span></>}
        </div>
        <div style={{ marginTop: 28 }}>{chips(W.chipRing, W.chipInk)}</div>
      </div>
      {/* ⚠️ `more` 를 **오른쪽**에 둔다(다른 카드는 전부 왼쪽) — 이 레이아웃만 캐릭터가 위쪽 아치에 있어서
          왼쪽 아래가 통째로 글자 칸이 된다. 공용 `more` 를 그대로 쓰니 kick·제목·칩·CTA·워터마크가
          **왼쪽에 5단으로 쌓여** 답답했다(첫 렌더에서 확인). 좌=제목 / 우=CTA 로 갈라 균형을 잡는다. */}
      {!cover && (
        <div style={{ position: 'absolute', right: PAD, bottom: 150, zIndex: 8, textAlign: 'right', fontFamily: 'Jua, sans-serif', fontSize: 34, color: W.ink }}>
          더 많은 레시피는
          <span style={{ display: 'block', fontFamily: 'GowunDodum, sans-serif', fontSize: 24, color: W.sub, fontWeight: 700, marginTop: 8 }}>한끼에서 →</span>
        </div>
      )}
      {foot(W.footWm, W.footUrl)}
    </>)
  }

  // ═══════════ 🍂❄️ 11월 뼈대 «시안» 셋 — ⏳창업자 판정 대기 (2026-09-02) ═══════════
  //
  // 📮 창업자 = *"뼈대를 추가할 필요가 있겠다. … a,b둘다 가자"* → *"뽑아줘. **뼈대 예쁜걸루**"*
  //
  // ⭐⭐ **왜 11월인가** — 11/3 부터 덤(추석·핼러윈)이 다 빠져 **기본 6장만 남는다.**
  //    그런데 6장은 9월과 «똑같은 옷»이라 석 달 내내 같은 카드가 돈다.
  //
  // ⛔⛔ **셋 다 «구조»가 다르다** — 2026-07-29 에 「색만 바꾼 6장」이 *"다 똑같다"* 판정을 받았다.
  //    지금 쓰고 있는 구조 = blob · 컬러패널 · 폴라로이드 · 매거진 · 아치창 · 홀로원판.
  //    그래서 새것은 **엽서 · 티켓 · 눈언덕** — 앞의 여섯과 겹치는 게 하나도 없다.
  //
  // ⛔ **뽑기 풀엔 «안» 넣었다**(`drawState` 의 `pool` 을 안 건드렸다) — 창업자가 고르기 «전»엔
  //    유저 화면에 안 나온다. 지금은 `?card=post` 처럼 주소로만 열린다(규칙 13).
  // ⛔ 고른 뒤에 할 일 = ⑴`pool` 에 한 줄 ⑵`cardSeasons.js` 에 날짜 창 ⑶`check-cardcuts` 재확인.

  // ═══ 🅐 엽서(post) — 우표 안에 캐릭터 · 소인 · 주소 줄 ═══
  //    ⭐ 「부치는 종이」라 한끼의 일기·메모 결과 한 세트다. 우표가 캐릭터를 «액자»처럼 세운다.
  //    ⚠️ 우표 톱니는 **배경색 동그라미**로 파낸다 — 그래서 `W.bg` 는 «납작한 한 색»이라야 한다
  //       (그라데면 톱니 색이 어긋나 테두리가 지저분해진다).
  if (K.key === 'post') {
    const hs = headSize([l1, l2], 128, 1080 - PAD * 2 - 40)
    const notch = (side) => ({
      position: 'absolute', zIndex: 3, pointerEvents: 'none',
      ...(side === 'top' ? { left: -13, right: -13, top: -13, height: 26 }
        : side === 'bottom' ? { left: -13, right: -13, bottom: -13, height: 26 }
          : side === 'left' ? { top: -13, bottom: -13, left: -13, width: 26 }
            : { top: -13, bottom: -13, right: -13, width: 26 }),
      backgroundImage: `radial-gradient(circle,${W.bg} 11px,transparent 11.5px)`,
      backgroundSize: '26px 26px',
    })
    return shell(W.bg, <>
      <Tex k={W.tex} c={W.texC} z={0} />
      {grain}
      {/* ✉️ 우표 — 캐릭터가 여기 산다. 카드에서 제일 큰 덩어리라 히어로 규격(496~648)을 지킨다 */}
      <div style={{ position: 'absolute', right: PAD + 6, top: 128, width: 452, height: 566, transform: 'rotate(-2.2deg)', zIndex: 4 }}>
        <div style={{ position: 'absolute', inset: 0, background: W.paper, boxShadow: '0 30px 54px -28px rgba(90,52,26,.55)' }} />
        <div style={{ position: 'absolute', inset: 18, background: `radial-gradient(120% 120% at 34% 26%,${W.blob})`, overflow: 'hidden' }}>
          <Tex k={W.tex} c={W.texC} z={1} o={0.8} />
        </div>
        <img src={char.url} alt="" crossOrigin="anonymous" style={{ position: 'absolute', left: '50%', transform: 꼬비작게 ? 'translateX(-50%) scale(.82)' : 'translateX(-50%)', transformOrigin: '50% 100%', bottom: 26, height: 496, maxWidth: 'none', objectFit: 'contain', zIndex: 2, filter: die8('#fffdf8') }} />
        {/* 우표 액면가 — 진짜 우표엔 반드시 있다. 없으면 그냥 「네모 사진」이 된다 */}
        <div style={{ position: 'absolute', left: 30, top: 26, zIndex: 3, fontFamily: 'Jua, sans-serif', fontSize: 30, color: W.paper, textShadow: '0 2px 6px rgba(60,34,18,.5)' }}>한끼</div>
        <div style={notch('top')} /><div style={notch('bottom')} /><div style={notch('left')} /><div style={notch('right')} />
      </div>
      {brand(W.brand)}
      {/* ✍️ 받는 사람 줄 — 엽서의 문법. 글자를 안 쓰고 «줄»만 그어야 배경으로 물러난다.
          ⚠️ 자리 = 우표 «왼쪽». 첫 판엔 아래(top 742)에 뒀는데 제목·CTA와 겹쳐 안 보였다(눈으로 잡음). */}
      <div style={{ position: 'absolute', left: PAD, top: 236, width: 452, zIndex: 5 }}>
        {[0, 1, 2].map((i) => <div key={i} style={{ height: 3, background: W.pt, opacity: 0.26, margin: '0 0 46px', width: `${100 - i * 13}%` }} />)}
      </div>
      {/* 🔖 소인(도장) — 제목 «오른쪽 아래»에 걸친다. 우표(우상) → 제목(좌하) → 소인(우하) 대각선.
          ⛔ 첫 판은 우표 위에 겹쳐 뒀는데 우표의 「한끼」와 부딪히고 글자가 뭉갰다(눈으로 잡음). */}
      <div style={{ position: 'absolute', right: PAD + 8, top: 790, width: 268, height: 268, borderRadius: '50%', border: `6px solid ${W.pt}`, opacity: 0.8, transform: 'rotate(-11deg)', zIndex: 6, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: W.pt, fontFamily: 'Jua, sans-serif' }}>
        <div style={{ fontSize: 25, letterSpacing: 5 }}>HANKKI</div>
        <div style={{ width: 178, height: 3, background: W.pt, margin: '11px 0' }} />
        <div style={{ fontSize: 46, lineHeight: 1 }}>늦가을</div>
        <div style={{ fontSize: 22, letterSpacing: 4, marginTop: 8 }}>11 · NOV</div>
      </div>
      <div style={{ position: 'absolute', left: PAD, top: 726, right: 330, zIndex: 6 }}>
        <div style={{ fontFamily: 'Gaegu, sans-serif', fontWeight: 700, fontSize: 42, color: W.sub }}>{W.kick}</div>
        <div style={{ marginTop: 2, fontFamily: 'Jua, sans-serif', fontSize: hs, lineHeight: 0.98, letterSpacing: -3, color: W.ink, wordBreak: 'keep-all' }}>
          {l1}{l2 && <><br /><span style={{ color: W.pt }}>{l2}</span></>}
        </div>
        <div style={{ marginTop: 26 }}>{chips(W.chipRing, W.chipInk)}</div>
      </div>
      {more(W.ink, W.sub)}{foot(W.footWm)}
    </>)
  }

  // ═══ 🅑 티켓(ticket) — 절취선 · 좌우 펀치 홈 · 위 스텁 ═══
  //    ⭐ 「오늘 한 끼를 해냈다」는 **입장권**. 수집카드(night)와 달리 «쓰고 버리는 종이»의 결이다.
  //    ⚠️ 펀치 홈은 배경색 원이라 여기도 `W.bg` 가 납작한 한 색이라야 한다.
  if (K.key === 'ticket') {
    const hs = headSize([`${l1} ${l2}`.trim()], 118, 1080 - PAD * 2 - 80)
    const CUT = 392   // 절취선 y — 스텁과 본판을 가르는 자리
    return shell(W.bg, <>
      <Tex k={W.tex} c={W.texC} z={0} />
      {grain}
      <div style={{ position: 'absolute', inset: 46, borderRadius: 28, background: W.paper, boxShadow: '0 34px 60px -30px rgba(90,44,28,.5)', overflow: 'hidden', zIndex: 2 }}>
        <Tex k={W.tex} c={W.texC} z={1} o={0.7} />
        {/* 🎟 위 스텁 = 색 띠. 큰 색면이 이 시스템의 심장이다 */}
        <div style={{ position: 'absolute', left: 0, right: 0, top: 0, height: CUT - 46, background: `linear-gradient(158deg,${W.blob})`, zIndex: 2 }}>
          <Tex k={W.tex} c={W.texC} z={1} o={0.55} />
        </div>
      </div>
      {/* ✂️ 절취선 ＋ 좌우 펀치 홈 */}
      <div style={{ position: 'absolute', left: 96, right: 96, top: CUT, height: 4, zIndex: 6, backgroundImage: `repeating-linear-gradient(90deg,${W.pt} 0 16px,transparent 16px 34px)`, opacity: 0.5 }} />
      <div style={{ position: 'absolute', left: 46 - 34, top: CUT - 34, width: 68, height: 68, borderRadius: '50%', background: W.bg, zIndex: 7 }} />
      <div style={{ position: 'absolute', right: 46 - 34, top: CUT - 34, width: 68, height: 68, borderRadius: '50%', background: W.bg, zIndex: 7 }} />
      {/* 스텁 글자 — 흰 글자를 색 띠 위에 */}
      <div style={{ position: 'absolute', left: 96, top: 104, right: 96, zIndex: 8, display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
        <div>
          <div style={{ fontFamily: 'Jua, sans-serif', fontSize: 34, color: W.onBlob, letterSpacing: 1 }}>한끼</div>
          <div style={{ fontFamily: 'Gaegu, sans-serif', fontWeight: 700, fontSize: 44, color: W.onBlob, opacity: 0.92, marginTop: 10 }}>{W.kick}</div>
        </div>
        <div style={{ textAlign: 'right' }}>
          <div style={{ fontFamily: 'Jua, sans-serif', fontSize: 56, lineHeight: 0.92, color: W.onBlob }}>No.{String(no).padStart(2, '0')}</div>
          <div style={{ fontSize: 20, letterSpacing: 5, color: W.onBlob, opacity: 0.78, marginTop: 6 }}>ADMIT ONE</div>
        </div>
      </div>
      {hero({ left: '50%', transform: 'translateX(-50%)', top: CUT + 26, height: 528, filter: die8('#fffdf8') })}
      <div style={{ position: 'absolute', left: 96, right: 96, top: 992, textAlign: 'center', zIndex: 8 }}>
        <div style={{ fontFamily: 'Jua, sans-serif', fontSize: hs, lineHeight: 1.0, letterSpacing: -2, color: W.ink, wordBreak: 'keep-all' }}>{l1} {l2}</div>
        <div style={{ marginTop: 20 }}>{metabar(W.metaInk, W.metaDot)}</div>
      </div>
      {more(W.ink, W.sub)}{foot(W.footWm)}
    </>)
  }

  // ═══ 🅒 첫눈(snow) — 눈 언덕 두 겹 · 밝은 하늘 ═══
  //    ⭐ `night`(어두운 밤)의 «반대짝». 겨울 카드가 다 어두우면 서랍이 무거워진다.
  //    ⛔ 눈송이를 많이 뿌리지 않는다 — 카드 디자인시스템 §0 *"소품을 많이 붙여 채우려 한 게 실수"*.
  if (K.key === 'snow') {
    const hs = headSize([l1, l2], 138, 1080 - PAD * 2 - 40)
    return shell(W.bg, <>
      {grain}
      {[[112, 250, 7], [318, 168, 5], [846, 214, 8], [700, 120, 5], [206, 430, 5], [960, 366, 6], [438, 300, 4], [92, 596, 5], [906, 560, 4]].map((s, i) => (
        <div key={i} style={{ position: 'absolute', left: s[0], top: s[1], width: s[2] * 2, height: s[2] * 2, borderRadius: '50%', background: '#ffffff', opacity: 0.9, boxShadow: '0 0 14px rgba(255,255,255,.9)', zIndex: 2 }} />
      ))}
      {/* ⛰ 눈 언덕 두 겹 — 뒤가 회색빛, 앞이 흰색이라야 «쌓인» 느낌이 난다(한 겹이면 그냥 흰 띠) */}
      <div style={{ position: 'absolute', left: -180, right: -180, top: 760, height: 900, borderRadius: '50% 50% 0 0 / 42% 42% 0 0', background: W.hillBack, zIndex: 3 }} />
      <div style={{ position: 'absolute', left: -260, right: -60, top: 892, height: 900, borderRadius: '50% 50% 0 0 / 38% 38% 0 0', background: W.hillFront, boxShadow: '0 -14px 34px -18px rgba(90,110,140,.35)', zIndex: 4 }} />
      {/* 🌤 옅은 해 — 하늘 위쪽이 텅 비어 보였다(눈으로 잡음). 소품을 «더» 붙이는 대신 큰 면 하나로 채운다 */}
      <div style={{ position: 'absolute', right: -120, top: -110, width: 520, height: 520, borderRadius: '50%', background: 'radial-gradient(circle at 40% 42%,rgba(255,255,255,.95),rgba(255,255,255,0) 70%)', zIndex: 1 }} />
      {brand(W.brand)}{stamp(W.pt, '첫눈', '한 끼')}
      <div style={{ position: 'absolute', left: PAD, top: 168, right: 330, zIndex: 6 }}>
        <div style={{ fontFamily: 'Gaegu, sans-serif', fontWeight: 700, fontSize: 44, color: W.sub }}>{W.kick}</div>
        <div style={{ marginTop: 2, fontFamily: 'Jua, sans-serif', fontSize: hs, lineHeight: 0.98, letterSpacing: -3, color: W.ink, wordBreak: 'keep-all' }}>
          {l1}{l2 && <><br /><span style={{ position: 'relative', display: 'inline-block', color: W.pt }}>
            <span style={{ position: 'absolute', left: -4, right: -4, bottom: 6, height: 20, background: W.pt, opacity: 0.2, borderRadius: 6 }} />
            <span style={{ position: 'relative' }}>{l2}</span></span></>}
        </div>
        <div style={{ marginTop: 28 }}>{chips(W.chipRing, W.chipInk)}</div>
      </div>
      {hero({ left: '50%', transform: 'translateX(-50%)', bottom: 300, height: 560, filter: die8('#fffdf8') })}
      {more(W.ink, W.sub)}{foot(W.footWm)}
    </>)
  }

  // ═══ ⑥ 홀로그램 밤 — 수집카드. 큰 넘버링 + 홀로 창 ═══
  const hs = headSize([`${l1} ${l2}`.trim()], 124)   // 한 줄
  return shell(W.bg, <>
    {/* 🌈 홀로그램 — ⭐창업자 *"진짜 뭐가 반짝이거나 홀로그램 무지개빛이 확 돌게 화려하게"*.
        카드 **전면**에 무지개 필름을 덮는다(원판 안에만 두면 은은해서 안 보인다). */}
    <Tex k={W.tex} z={1} o={0.5} />
    <div style={{ position: 'absolute', inset: 0, zIndex: 2 }}>
      {[[120, 236, 5], [306, 172, 3], [872, 202, 4], [718, 116, 3], [176, 452, 3], [986, 372, 4], [430, 288, 3], [92, 640, 3], [960, 700, 4]].map((s, i) => (
        <div key={i} style={{ position: 'absolute', left: s[0], top: s[1], width: s[2] * 2, height: s[2] * 2, borderRadius: '50%', background: '#fff6d8', opacity: 0.9, boxShadow: `0 0 ${s[2] * 6}px rgba(255,240,190,.95)` }} />
      ))}
      {/* ✨ 네 갈래 별 반짝임 — 동그란 점만으론 '별'이 안 된다. 홀로그램엔 뾰족한 빛이 있어야 화려하다 */}
      {[[210, 150, 40], [900, 520, 32], [140, 880, 28], [960, 900, 36], [520, 96, 26]].map(([x, y, s], i) => (
        <svg key={i} viewBox="0 0 100 100" style={{ position: 'absolute', left: x, top: y, width: s, height: s, opacity: 0.92 }}>
          <path d="M50 0 C54 34 66 46 100 50 C66 54 54 66 50 100 C46 66 34 54 0 50 C34 46 46 34 50 0 Z" fill="#fff8e2" />
        </svg>
      ))}
    </div>
    <div style={{ position: 'absolute', inset: 14, borderRadius: 34, border: '2px solid rgba(255,222,150,.42)', zIndex: 3, pointerEvents: 'none' }} />
    {brand(W.brand)}
    <div style={{ position: 'absolute', top: 62, right: PAD, textAlign: 'right', zIndex: 9 }}>
      <div style={{ fontFamily: 'Jua, sans-serif', fontSize: 74, lineHeight: 0.9, color: W.pt, letterSpacing: -2 }}>No.{String(no).padStart(2, '0')}</div>
      <div style={{ fontSize: 20, letterSpacing: 6, color: 'rgba(255,222,150,.8)', marginTop: 4 }}>HOLO RARE</div>
    </div>
    {/* ⚠️ 홀로 원판은 캐릭터보다 커야 한다 — 작으면 발이 테두리를 밟아 어색하다(2026-07-29 수정). */}
    <div style={{ position: 'absolute', left: '50%', top: 238, width: 664, height: 664, marginLeft: -332, borderRadius: '50%', background: 'conic-gradient(from 20deg,#ff9aa2,#ffdac1,#e2f0cb,#b5ead7,#c7ceea,#f7c6ff,#ffabe0,#ff9aa2)', opacity: 0.62, filter: 'blur(4px)', zIndex: 2 }} />
    <div style={{ position: 'absolute', left: '50%', top: 274, width: 592, height: 592, marginLeft: -296, borderRadius: '50%', background: 'radial-gradient(circle at 40% 34%,rgba(255,252,240,.14),rgba(24,28,38,.6) 72%)', border: '4px solid rgba(255,226,160,.7)', boxShadow: 'inset 0 4px 0 rgba(255,255,255,.14)', zIndex: 3 }} />
    {hero({ left: '50%', transform: 'translateX(-50%)', top: 336, height: 496, filter: die8('#fffdf8') })}
    <div style={{ position: 'absolute', left: PAD, right: PAD, top: 918, textAlign: 'center', zIndex: 8 }}>
      <div style={{ fontFamily: 'Gaegu, sans-serif', fontWeight: 700, fontSize: 38, color: W.sub }}>{W.kick}</div>
      <div style={{ marginTop: 4, fontFamily: 'Jua, sans-serif', fontSize: hs, lineHeight: 1.0, letterSpacing: -2, wordBreak: 'keep-all', background: 'linear-gradient(90deg,#ffd98a,#ffb0c4,#c7b3f0)', WebkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent' }}>
        {l1} {l2}
      </div>
      <div style={{ marginTop: 22 }}>{metabar(W.metaInk, 'rgba(255,222,150,.55)')}</div>
    </div>
    {more(W.ink, W.sub)}{foot(W.footWm, W.footUrl)}
  </>)
}

// ── 2장째: 실제 레시피카드 (재료·만드는 법) — 친구가 진짜 해먹을 수 있게 ──
// export: 꾸민 표지 공유(shareDecoratedCover)에서도 이 레시피카드를 2장째로 함께 보낸다.
export function RecipeCard({ recipe }) {
  const title = recipe?.title || '오늘의 한 끼'
  const ings = (recipe?.ingredients || []).filter(Boolean)
  const steps = (recipe?.steps || []).filter(Boolean)
  // ⛔ 시계 이모지를 붙이지 않는다 — '분'이 이미 시간이라는 뜻이고, 이 글자는 **공유 이미지에 그대로 박힌다.**
  const meta = [recipe?.time && `${recipe.time}분`, recipe?.servings && `${recipe.servings}인분`, recipe?.difficulty].filter(Boolean)
  const isHead = (s) => /^\[.*\]$/.test(String(s).trim())
  // ⛔ 왼쪽 단이 소제목으로 끝나면 「국물」 혼자 남고 그 재료는 옆 단으로 간다 → 소제목을 옆 단으로 넘긴다
  let half = Math.ceil(ings.length / 2)
  while (half > 1 && isHead(ings[half - 1])) half--
  const cols = [ings.slice(0, half), ings.slice(half)]
  // 📜 [창업자 2026-12-28] *"레시피카드공유시에 레시피가 싹다가게하자"* — ⛔단계를 자르지 않는다. 길면 «그림이 길어진다»
  //    (옛 판 = 7단계에서 자르고 「전체 N단계는 한끼 앱에서 →」 · 긴 레시피는 아래 알약이 글을 덮었다)
  const ingFont = 30, stepFont = 30
  const renderIng = (arr) => arr.map((x, i) => isHead(x)
    ? <div key={i} style={{ fontWeight: 800, color: '#c2703f', marginTop: 8, fontSize: ingFont }}>{String(x).replace(/[[\]]/g, '')}</div>
    : <div key={i} style={{ fontSize: ingFont, color: '#4a4136', lineHeight: 1.48, display: 'flex', gap: 7 }}><span style={{ color: '#d2a97f' }}>·</span><span>{x}</span></div>)
  return (
    <div style={{ width: 1080, minHeight: 1350, fontFamily: 'Jua, sans-serif', position: 'relative', overflow: 'hidden', background: '#fbf6ec', display: 'flex', flexDirection: 'column' }}>
      <div style={{ padding: '64px 70px 0', textAlign: 'center' }}>
        <div style={{ fontSize: 30, color: '#c2703f', letterSpacing: 2 }}>🍳 오늘의 레시피</div>
        <div style={{ fontSize: title.length > 9 ? 60 : 72, color: '#3d3830', marginTop: 6, lineHeight: 1.1, wordBreak: 'keep-all' }}>{title}</div>
        {meta.length > 0 && <div style={{ marginTop: 14, display: 'flex', justifyContent: 'center', gap: 10 }}>{meta.map((m, i) => <span key={i} style={{ fontSize: 26, color: '#8a7d68', background: '#f0e7d8', padding: '7px 20px', borderRadius: 999 }}>{m}</span>)}</div>}
      </div>
      <div style={{ margin: '34px 58px 0', background: '#fffdf8', borderRadius: 24, padding: '24px 32px', boxShadow: '0 6px 16px rgba(120,90,50,.1)' }}>
        <div style={{ fontSize: 33, color: '#c2703f', marginBottom: 12 }}>🥕 재료</div>
        <div style={{ display: 'flex', gap: 28 }}>{cols.map((c, i) => <div key={i} style={{ flex: 1 }}>{renderIng(c)}</div>)}</div>
      </div>
      <div style={{ margin: '22px 58px 0' }}>
        <div style={{ fontSize: 33, color: '#c2703f', marginBottom: 10, paddingLeft: 6 }}>👩‍🍳 만드는 법</div>
        {steps.map((s, i) => (
          <div key={i} style={{ display: 'flex', gap: 13, marginBottom: 11, alignItems: 'flex-start' }}>
            <span style={{ flex: '0 0 auto', width: 40, height: 40, borderRadius: '50%', background: '#e8916a', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 23 }}>{i + 1}</span>
            <span style={{ fontSize: stepFont, color: '#4a4136', lineHeight: 1.42, paddingTop: 4 }}>{s}</span>
          </div>
        ))}
      </div>
      <div style={{ marginTop: 'auto', padding: '44px 0 60px', textAlign: 'center' }}>
        <div style={{ fontSize: 32, color: '#8a7d68', marginBottom: 16 }}>더 많은 레시피는 한끼에서</div>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 10, padding: '18px 42px', borderRadius: 999, background: '#5d3410', color: '#fffdf8', fontSize: 38, fontWeight: 800 }}>🔍 {스토어검색()}</span>
      </div>
    </div>
  )
}

// 📊 [2026-09-24] onTap = 「보내기」를 눌렀다 · onCancel = 폰 공유창을 닫았다 — 둘 다 부모가 계측으로 넘긴다(없으면 조용)
export default function ShareDrawCard({ recipe, onClose, onSaveCover, onShared, onTap, onCancel, onSavedFallback }) {
  // ⛔⛔ **뒤로가기가 이 카드를 못 보고 «홈»으로 샜다** (창업자 2026-08-23
  //    *"레꾸자랑 갑자기 홈가는게 뒤로가기할때야. 닫기누르면 그대로있어"*)
  //   ⭐⭐ 창업자가 「닫기 ↔ 뒤로가기」로 갈라준 게 답을 줬다 —
  //      닫기는 `onClose` 를 직접 부르니 멀쩡하고, 뒤로가기는 «층»을 타는데 이 카드가 그 층에 없었다.
  //      → `App.jsx` 의 4번 갈래(「다른 탭이면 홈으로」)로 떨어진다.
  //   ⛔ v11.23 에서 고친 건 «선택 시트»(꾸민 표지/랜덤 카드 고르는 창)뿐이라 여기는 그대로 남아 있었다.
  //   ⭐ 이 컴포넌트는 «열릴 때만» 붙는다(`{share && <ShareDrawCard …>}`) → 마운트 = 열림.
  //      그래서 `useModalBack` 이 맞다(`useLayerBack` 은 늘 붙어 있는 것용).
  //   ⭐ 레꾸자랑·레시피 상세 «두 곳»이 이 컴포넌트를 쓴다 — 여기서 고치면 둘 다 고쳐진다.
  useModalBack(onClose)
  const title = recipe?.title || '오늘의 한 끼'
  const tags = useMemo(() => tagsOf(recipe), [recipe])
  const [draw, setDraw] = useState(() => drawState(true))
  // busy = null 이거나 '지금 뭘 만들고 있는지' 한 줄. 문자열도 참이라 disabled·opacity 판정은 그대로 돈다.
  // ⚠️ 예전엔 버튼 글자만 '만드는 중…'으로 바뀌어서, 캡처가 오래 걸리면 먹통처럼 보였다
  //    (창업자 제보 2026-07-30 "레꾸자랑 공유하기 만들때 기다려달라는 멘트 안 떠").
  //    레꾸자랑의 '꾸민 표지' 경로엔 전체 오버레이가 있었는데 이 랜덤 카드 경로엔 없었다.
  const [busy, setBusy] = useState(null)
  const cardRef = useRef(null)
  const card2Ref = useRef(null)
  const coverRef = useRef(null) // 표지 저장용(CTA 없는 cover 카드)
  const [page, setPage] = useState(1)
  const [scale, setScale] = useState(0.3)
  const [ready, setReady] = useState(null) // 📮 다 만들었는데 허가가 끊긴 카드 — 「지금 보내기」 버튼용
  // 📱 [2026-08-28 ⓑ] 카드 한 장이 나갔고 «레시피 한 장»이 남았다 — 「레시피도 보내기」로 따로 보낸다
  const [남은레시피, set남은레시피] = useState(null)
  // 레시피 내용(재료·단계)이 있어야 2장째(레시피카드)를 붙인다. 없으면 1장만.
  const hasRecipe = !!((recipe?.ingredients || []).length || (recipe?.steps || []).length)

  const redraw = useCallback(() => setDraw(drawState()), [])
  useEffect(() => {
    const fit = () => setScale(Math.min((window.innerWidth - 40) / 1080, (window.innerHeight * 0.6) / 1350))
    fit(); window.addEventListener('resize', fit); return () => window.removeEventListener('resize', fit)
  }, [])

  // 🖼 카드 한 장을 파일로.
  //   ⚠️ `pixelRatio` 는 **1.6** — 표지 공유(`shareCover.js`)와 맞춘다. 2 면 2160×2700 이라 너무 무겁다.
  //   ⛔⛔ **`cacheBust` 를 껐다.** 켜면 카드 안 그림마다 `?t=…` 를 붙여 **전부 다시 내려받는다** —
  //      우리 카드엔 배경·캐릭터·소품 PNG 가 여러 장이라 캡처가 몇 배로 느려진다.
  //      우리 그림은 전부 **같은 출처**라 캐시를 그대로 써도 안전하다(CORS 문제가 안 생긴다).
  //   ⛔⛔ **PNG 를 JPEG 로 바꿨다.** 카드는 «그림»이라 무손실로 뽑을 이유가 없었는데
  //      PNG 한 장이 **4.4MB** 였다(실측 2026-08-05). JPEG 는 **713KB** — 6배 가볍다.
  //   ⛔ 글꼴 꾸러미는 아래 주석대로 «다시 뺐다» — 정확성이 먼저다.
  const toFile = useCallback(async (el, name) => {
    // 🔤 **글꼴 꾸러미를 다시 켰다 (2026-08-05 오후 · v9.73).**
    //   ⛔ 오전에 뺐던 이유 = 꾸러미에 글꼴이 «일부만» 실려 글자 폭이 어긋났다 —
    //      창업자 캡처: 「한끼」가 두 줄, 「15분」이 「15/분」, 「레시피 보러가기」가 두 줄.
    //   ⭐ 오후에 «왜 일부만 실렸나»를 찾았다 — 라이브러리는 «꾸러미를 만들 때 쓴 조각이
    //      실제로 쓰는 글꼴»만 담는다. 옛 코드는 홈 화면으로 만들어 **Jua 가 통째로 빠졌고**,
    //      위에 깨진 글자 셋이 전부 Jua 다. 근거·실측 = `src/fontEmbed.js` 머리말
    //   🔒 부르기로 한 게 다 안 들어 있으면 `fontEmbed.js` 가 «안 쓴다» → 느려도 정확한 옛 길로 돌아간다.
    //   ⭐ 2026-08-07 — **찍을 조각(`el`)을 그대로 넘긴다.** 글씨체가 열둘이 돼서 「전부 담기」를 하면
    //      4.7MB 가 되고, 글씨체 하나만 쓴 사람도 열두 벌을 다 내려받는다.
    //   ⚠️ pixelRatio 는 1.6 유지 — 1 로 낮추면 반올림 때문에 폭이 미세하게 달라진다.
    const fontOpt = fontOptFrom(await fontCSS(el))
    // 🍎 사파리 엔진은 첫 굽기에서 그림을 빠뜨린다(9/12 딸 아이폰 실물 · 재현 run 34732617886) → 예열굽기(coverEncode.js)
    const u = await 예열굽기(() => toJpeg(el, { pixelRatio: 1.6, quality: 0.92, backgroundColor: '#ffffff', ...fontOpt }))
    const b = await (await fetch(u)).blob()
    return new File([b], name.replace(/\.png$/, '.jpg'), { type: 'image/jpeg' })
  }, [])

  // 🚀🚀 **미리 캡처** — 카드가 정해지면 «백그라운드로» 파일을 만들어 둔다.
  //   ⛔⛔ 이게 2026-08-03 「자랑카드 먹통」의 뿌리다. 창업자 *"로딩은 돌아가. 그다음이 안돼"*
  //      폰의 Web Share 는 **사용자가 누른 «직후»에만** 허용된다(user activation).
  //      그런데 우리는 누른 «뒤에» 캡처를 시작했고, 캡처가 몇 초 걸리는 사이 허가가 만료돼
  //      `navigator.share` 가 통째로 거절됐다. **로딩(캡처)은 정상이고 그 «다음»이 죽는다** — 증상 그대로.
  //   ✅ 미리 만들어 두면 누른 순간 «기다림 없이» 공유창이 뜬다. (`docs` v8.57 에 *"다음엔 미리 캡처"* 라고
  //      적어두고 미뤄뒀던 그 처방이다 — 오늘 그 값을 치렀다.)
  //   ⚠️ 「다시 뽑기」로 카드가 바뀌면 다시 만든다(`draw`·`page` 가 바뀌면 useEffect 가 다시 돈다).
  //   ⛔⛔ 2026-08-05 — **두 벌이 동시에 돌고 있었다.** 미리 캡처가 아직 도는데 유저가 누르면
  //      아래 `share` 가 «또» 캡처를 시작해 넷이 서로 잡아먹었다. 이제 도는 일을 «기다린다».
  //   ⛔ `page`(①카드/②레시피 탭)는 의존성에서 뺐다 — 두 장 다 늘 렌더돼 있어 캡처 결과가
  //      같은데, 탭을 누를 때마다 처음부터 다시 만들고 있었다.
  const readyRef = useRef(null) // 다 만든 결과 File[]
  const jobRef = useRef(null) // 지금 도는 일 Promise<File[]>
  const capture = useCallback(() => {
    if (jobRef.current) return jobRef.current // 이미 돌고 있으면 그걸 쓴다
    const p = Promise.all([
      toFile(cardRef.current, 'hankki-1.png'),
      hasRecipe && card2Ref.current ? toFile(card2Ref.current, 'hankki-2-recipe.png').catch(() => null) : null,
    ])
      .then(([f1, f2]) => {
        const files = f2 ? [f1, f2] : [f1]
        readyRef.current = files
        jobRef.current = null
        return files
      })
      .catch((e) => { jobRef.current = null; throw e })
    jobRef.current = p
    return p
  }, [hasRecipe, toFile])

  useEffect(() => {
    let alive = true
    readyRef.current = null
    jobRef.current = null
    const t = setTimeout(() => {
      if (!cardRef.current || !alive) return
      capture().catch(() => { /* 실패하면 누를 때 다시 만든다 */ })
    }, 500)   // 카드 그림·글꼴이 자리잡을 틈
    return () => { alive = false; clearTimeout(t) }
  }, [draw, capture])

  // 💾 공유가 안 될 때 «저장»으로 떨어뜨린다.
  //   ⛔⛔ 예전 코드는 `document.createElement('a')` 를 만들고 **DOM 에 붙이지 않은 채** `.click()` 했다.
  //      떠 있지 않은 `<a>` 의 click 은 브라우저가 무시한다 → **아무 일도 안 일어난다.**
  //      (표지 공유 쪽 `shareCover.js` 는 `appendChild` 를 해서 «다운로드 팝업»이 떴다 —
  //       같은 원인인데 증상이 갈린 이유가 이것이다.)
  const saveFile = (f) => {
    const u = URL.createObjectURL(f)
    const a = document.createElement('a')
    a.href = u; a.download = f.name
    document.body.appendChild(a); a.click(); a.remove()
    setTimeout(() => URL.revokeObjectURL(u), 1500)
  }

  // ⭐ 준비돼 있으면 **await 없이 곧바로** 공유창을 연다 — 사이에 기다림을 두면 허가가 깨진다.
  //
  // 🎴 [2026-08-27] 공유가 «성공한» 순간에 `onShared` 를 부른다 — 한마디 청하기(㉠)의 방아쇠다.
  //    ⭐⭐ **여기 «한 곳»만 감싼다.** 공유가 성공하는 자리가 셋인데(빠른 길 · 느린 길 · 「지금 보내기」)
  //       셋 다 이 `go()` 가 돌려준 약속을 쓴다. 부르는 쪽마다 붙이면 **언젠가 하나를 빠뜨린다.**
  //    ⛔ `AbortError`(유저가 공유창을 닫음)면 `.then` 이 안 돈다 — **안 보낸 사람에게는 안 청한다.**
  //
  // 📱📱📱 **[창업자 확정 2026-08-28 · ⓑ] «한 장씩» 보낸다 — ⛔두 장을 한 번에 넘기지 않는다.**
  //    📮 창업자 = *"내꾸, 레꾸 **둘다 저렇게 작게떠.** … **폰처럼 한장씩 따로따로는 못들어가?**"* → **"ㄴ으로 하자"**
  //    🔎 뿌리 = 여기서 `share({files:[카드, 레시피]})` 로 두 장을 한 번에 넘겨, 받는 앱(카톡)이
  //       **앨범 격자**로 묶어 한 칸씩 작게 그렸다.
  //    ⭐ 폰에서 커 보였던 건 폰이 나아서가 아니라 **두 장 공유가 안 되는 폰이라 아랫줄 폴백으로
  //       한 장만 갔기** 때문이다 — 그 폴백이 이제 «기본»이 됐고, 갈림길 자체가 사라졌다.
  //    ⛔ 문구의 「· 재료·레시피 같이!」도 뺐다 — 한 장만 가는데 그렇게 적으면 거짓말이다.
  //    ⭐ 남은 레시피는 **버리지 않는다** — `남은레시피` 에 담아 아래 시트가 한 번 더 청한다.
  //       ⛔ 여기서 이어서 또 `share` 를 부르면 안 된다 — 허가(user activation)가 이미 소진돼 폰이 거절한다.
  // 🍳 [창업자 2026-10-12] 「② 레시피」를 고른 채 보내면 «레시피 카드 한 장만» — 표지 없이.
  //    📮 *"레시피만 보낼수가 없더라고. 레시피만 보내기를해도 표지가 무조건 먼저 가"* · *"작게 보이면 안되지"*
  //    ⛔ 두 장을 한 번에 넘기지 않는다(위 2026-08-28 ⓑ) — 고른 한 장만 간다.
  const go = useCallback((files) => {
    if (!(navigator.canShare && navigator.share)) return null
    const 레시피만 = page === 2 && files.length > 1
    if (레시피만) {
      const 한장 = [files[1]]
      if (!navigator.canShare({ files: 한장 })) return null
      return navigator
        .share({ files: 한장, title, text: `『${title}』 재료·만드는 법이에요 🍳\n${스토어검색()} 🔍`, url: 자랑주소 })
        .then((v) => { onShared?.(); return v })
    }
    const 표지 = [files[0]]
    const 레시피 = files.length > 1 ? files[1] : null
    if (!navigator.canShare({ files: 표지 })) return null
    return navigator
      .share({ files: 표지, title, text: `『${title}』 오늘의 한 끼 🧡\n${스토어검색()} 🔍`, url: 자랑주소 })
      .then((v) => { onShared?.(); if (레시피) set남은레시피(레시피); return v })
  }, [title, onShared, page])

  // 📱 남은 레시피 한 장을 «따로» 보낸다 — 이 버튼이 «새 터치»라 허가가 살아 있다.
  const 레시피보내기 = useCallback(() => {
    const f = 남은레시피
    if (!f) return
    const opt = { files: [f], title, text: `『${title}』 재료·만드는 법이에요 🍳\n${스토어검색()} 🔍`, url: 자랑주소 }
    if (navigator.canShare && navigator.share && navigator.canShare({ files: [f] })) {
      navigator.share(opt)
        .then(() => set남은레시피(null))
        .catch((e) => { if (e && e.name === 'AbortError') set남은레시피(null) })
      return
    }
    saveFile(f) // 이 폰은 파일 공유 자체가 안 된다
    set남은레시피(null)
  }, [남은레시피, title])

  // 📮📮 **「지금 보내기」 — 2026-08-05 창업자 제보의 답.**
  //   창업자 *"이번엔 둘다 (다운로드로 떨어진다)"* · *"너무오래걸려서 저렇게뜨는거같애"* — 맞다.
  //   ⛔ 폰의 Web Share 는 **누른 «직후»에만** 열린다(user activation). 카드 만들기가 20~30초
  //      걸리면 그 사이 허가가 끊겨, 다 만들어 놓고도 «저장»으로 밀려났다.
  //   ⭐ 그래서 **다 만든 뒤 「지금 보내기」 버튼을 띄운다** — 그걸 누르는 건 «새 터치»라
  //      허가가 살아 있어 공유창이 반드시 열린다. 기다림을 없애는 대신 **한 번 더 누르게** 한다.
  const sendNow = useCallback(() => {
    const files = ready
    if (!files) return
    const t = go(files)
    if (t) {
      t.then(() => setReady(null)).catch((e) => { if (e && e.name === 'AbortError') { setReady(null); try { onCancel?.() } catch { /* noop */ } } })
      return
    }
    files.forEach((f, i) => setTimeout(() => saveFile(f), i * 400)) // 이 폰은 파일 공유 자체가 안 된다
    setReady(null)
  }, [ready, go])

  const share = useCallback(async () => {
    if (!cardRef.current || busy) return
    try { onTap?.() } catch { /* 통계가 죽어도 공유는 된다 */ }
    const pre = readyRef.current
    if (pre) {
      const t = go(pre)
      if (t) { try { await t; return } catch (e) { if (e && e.name === 'AbortError') { try { onCancel?.() } catch { /* noop */ } return } } }
      // 여기까지 왔으면 이 폰은 파일 공유를 못 한다 → 저장으로
      if (앱안인가()) { setBusy('공유 창을 못 열었어요 · 잠시 뒤 다시 눌러 주세요'); setTimeout(() => setBusy(null), 2400); return }   // 🍎 아이폰 앱은 <a download> 가 안 된다 — 「저장했어요」라고 거짓말하지 않는다
      pre.forEach((f, i) => setTimeout(() => saveFile(f), i * 400))
      try { onSavedFallback?.() } catch { /* noop */ }
      setBusy('공유가 안 되는 폰이라 사진으로 저장했어요')
      setTimeout(() => setBusy(null), 2400)
      return
    }
    // 아직 준비 전(막 열자마자 누름) — 만들어서 시도한다. 이땐 허가가 만료될 수 있어 저장으로 갈 수 있다.
    setBusy(hasRecipe ? '카드 + 레시피 2장 준비 중이에요' : '카드를 그리고 있어요')
    try {
      // ⏱⏱ **35초 제한** — 캡처가 안 끝나면 «로딩만 도는» 상태가 되고, 그게 유저에겐 먹통이다.
      //   ⛔ 2026-08-03 창업자가 겪은 것이 정확히 이 모양이었다: *"로딩은 돌아가. 그다음이 안돼"*.
      //   ⭐ 끝나든 못 끝나든 **말은 한다.** 조용히 멈춰 있는 것보다 «안 됐다」고 말하는 게 낫다.
      //   ⛔ 2026-08-05 — 여기서 «새로» 캡처를 시작하던 것을 고쳤다. 미리 캡처가 이미 돌고 있으면
      //      그 일을 그대로 기다린다(`capture()` 가 도는 약속을 돌려준다). 예전엔 넷이 겹쳤다.
      const files = await Promise.race([
        capture(),
        new Promise((_, rej) => setTimeout(() => rej(Object.assign(new Error('capture timeout'), { name: 'TimeoutError' })), 35000)),
      ])
      const t = go(files)
      if (t) {
        try { await t; setBusy(null); return }
        catch (e) {
          if (e && e.name === 'AbortError') { setBusy(null); try { onCancel?.() } catch { /* noop */ } return }
          // ⭐ 여기까지 오면 «허가가 끊긴 것»이다(카드는 다 만들어졌다).
          //   ⛔ 예전엔 곧바로 저장으로 밀었다 — 그게 창업자가 본 「다운로드 팝업」이다.
          //   → 저장하지 말고 **「지금 보내기」 버튼**을 띄운다. 한 번 더 누르면 진짜로 나간다.
          setBusy(null); setReady(files); return
        }
      }
      files.forEach((f, i) => setTimeout(() => saveFile(f), i * 400)) // 이 폰은 파일 공유 자체가 안 된다
      try { onSavedFallback?.() } catch { /* noop */ }
      setBusy('공유가 안 되는 폰이라 사진으로 저장했어요')
      setTimeout(() => setBusy(null), 2400)
      return
    } catch (e) {
      if (e && e.name === 'AbortError') { setBusy(null); return }
      // ⛔ 여기서 조용히 끝내면 «먹통»이 된다. 준비된 게 있으면 「지금 보내기」로 넘긴다.
      const f = readyRef.current
      if (f) { setBusy(null); setReady(f); return }
      else if (e && e.name === 'TimeoutError') setBusy('카드 만들기가 오래 걸려요. 잠시 뒤 다시 눌러주세요')
      else setBusy('공유가 안 됐어요. 잠시 뒤 다시 눌러주세요')
      setTimeout(() => setBusy(null), 2800)
    }
  }, [busy, title, hasRecipe, capture, go])   // ⛔ go 를 빼면 «탭을 바꾸기 전» go(page=1)를 들고 있어 ② 레시피를 골라도 표지가 간다(2026-10-12 눈검사로 잡음)

  // 🖼 이 카드를 레시피 표지로 저장 — CTA 없는 cover 카드를 이미지로 캡처해 부모(레시피 화면)에 넘긴다.
  //    ⭐ 저장 «모양»은 아래 `카드표지로()` 한 곳에서 만든다 — 부르는 화면이 둘이라 흩어지면 한쪽이 낡는다.
  const saveCover = useCallback(async () => {
    if (!coverRef.current || busy) return
    setBusy('레시피 표지로 저장하는 중이에요')
    try {
      // ⛔ `cacheBust` 를 껐다 — 켜면 카드 안 그림을 «전부 다시» 내려받는다. 우리 그림은 같은 출처라 안전하다.
      // 📏 아래 빈 자리를 잘라낸 높이로 찍는다(위 주석) — 0 이면 원래 높이 그대로.
      const h = 찬높이(coverRef.current)
      const opt = { pixelRatio: 1.5, backgroundColor: '#ffffff', ...(h ? { height: h } : null) }
      // 폰트 임베드 단계에서 외부 stylesheet fetch가 막히면(드묾) skipFonts로 폴백 — 표지 저장이 끊기지 않게.
      // 📦 [2026-09-07] 캔버스로 받아 «작게» 굽는다 — WebP q0.8(≈1/3 · 실측) · 사파리처럼 못 구우면 JPEG q0.86 그대로.
      //    ⛔ 품질값은 coverEncode.js 한 곳에 있다 — 여기서 숫자를 적지 않는다.
      let canvas
      // 🍎 사파리 엔진 첫 굽기 그림 누락 대비 → 예열굽기(coverEncode.js · 2026-09-13)
      try { canvas = await 예열굽기(() => toCanvas(coverRef.current, opt)) } catch { canvas = await 예열굽기(() => toCanvas(coverRef.current, { ...opt, skipFonts: true })) }
      const { url } = 표지굽기(canvas)
      await onSaveCover?.(url)
      onClose?.()
    } catch (e) { /* noop */ }
    setBusy(null)
  }, [busy, onSaveCover, onClose])

  const layer = { position: 'absolute', top: 0, left: 0 }
  const tabBtn = (on) => ({ padding: '7px 18px', borderRadius: 999, fontSize: 13.5, fontWeight: 800, border: 'none', background: on ? '#fffdf8' : 'rgba(255,255,255,.22)', color: on ? '#5d3410' : '#fff' })

  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 300, background: 'rgba(40,32,24,.72)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: 16 }} onClick={onClose}>
      {/* 만드는 중 로딩 오버레이 — 레꾸자랑 '꾸민 표지' 경로와 같은 모양·같은 문구 톤.
          캡처(카드+레시피 2장)에 몇 초 걸려도 먹통처럼 안 보이게. 이 모달 위(zIndex 310)에 덮는다. */}
      {busy && (
        <div
          onClick={(e) => e.stopPropagation()}
          style={{ position: 'fixed', inset: 0, zIndex: 310, background: 'rgba(30,26,22,.62)', backdropFilter: 'blur(2px)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 16 }}
        >
          <div className="ocr-spin" />
          <div style={{ color: '#fff', fontSize: 15, fontWeight: 700 }}>예쁜 카드 만드는 중…</div>
          <div style={{ color: 'rgba(255,255,255,.8)', fontSize: 12.5 }}>{busy}</div>
          <div style={{ color: 'rgba(255,255,255,.55)', fontSize: 11.5 }}>잠깐만 기다려 주세요</div>
        </div>
      )}
      {/* 📮 다 만들었는데 «허가가 끊긴» 경우 — 저장으로 밀지 않고 한 번 더 누를 기회를 준다.
          ⭐ 이 버튼을 누르는 건 «새 터치»라 폰이 공유창을 반드시 열어 준다. */}
      {ready && !busy && (
        <div
          onClick={(e) => e.stopPropagation()}
          style={{ position: 'fixed', inset: 0, zIndex: 310, background: 'rgba(30,26,22,.62)', backdropFilter: 'blur(2px)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 14, padding: 24 }}
        >
          <img src={uiDuoHi} alt="" draggable={false} style={{ width: 64, height: 64, objectFit: 'contain' }} />
          <div style={{ color: '#fff', fontSize: 16.5, fontWeight: 800 }}>카드가 다 됐어요</div>
          <div style={{ color: 'rgba(255,255,255,.8)', fontSize: 12.5, textAlign: 'center', lineHeight: 1.5 }}>
            그리는 데 시간이 걸려서 한 번 더 눌러야 해요.<br />아래를 누르면 바로 보내집니다.
          </div>
          <button className="press" onClick={sendNow}
            style={{ marginTop: 4, display: 'flex', alignItems: 'center', gap: 8, padding: '15px 34px', borderRadius: 999, background: '#fffdf8', color: '#5d3410', fontWeight: 800, fontSize: 16, border: 'none' }}>
            <Icon name="share" size={18} stroke={2.2} />지금 보내기
          </button>
          {!앱안인가() && <button className="press"
            onClick={() => { ready.forEach((f, i) => setTimeout(() => saveFile(f), i * 400)); setReady(null) }}
            style={{ padding: '9px 18px', background: 'transparent', color: 'rgba(255,255,255,.85)', fontSize: 13.5, fontWeight: 700, border: 'none' }}>
            사진으로 저장할게요
          </button>}
        </div>
      )}
      {/* 📱 [2026-08-28 ⓑ] 카드 한 장이 나갔다 → 레시피 한 장을 «따로» 보낼지 청한다.
          📮 창업자 = *"폰처럼 한장씩 따로따로는 못들어가?"* → **"ㄴ으로 하자"**
          ⛔ `ready`(허가 끊김)와 겹치지 않게 막아 둔다 — 둘 다 z-index 310 이라 겹치면 뭐가 뭔지 모른다.
          ⛔ 여기엔 «사진으로 저장»을 안 붙였다 — 방금 보낸 사람에게 물을 건 「한 장 더 보낼까」뿐이다. */}
      {남은레시피 && !ready && !busy && (
        <div
          onClick={(e) => e.stopPropagation()}
          style={{ position: 'fixed', inset: 0, zIndex: 310, background: 'rgba(30,26,22,.62)', backdropFilter: 'blur(2px)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 14, padding: 24 }}
        >
          <img src={uiDuoHi} alt="" draggable={false} style={{ width: 64, height: 64, objectFit: 'contain' }} />
          <div style={{ color: '#fff', fontSize: 16.5, fontWeight: 800 }}>카드를 보냈어요</div>
          <div style={{ color: 'rgba(255,255,255,.8)', fontSize: 12.5, textAlign: 'center', lineHeight: 1.5 }}>
            재료·만드는 법도 한 장 더 있어요.<br />따로 보내야 크게 보여요.
          </div>
          <button className="press" onClick={레시피보내기}
            style={{ marginTop: 4, display: 'flex', alignItems: 'center', gap: 8, padding: '15px 34px', borderRadius: 999, background: '#fffdf8', color: '#5d3410', fontWeight: 800, fontSize: 16, border: 'none' }}>
            <Icon name="share" size={18} stroke={2.2} />레시피도 보내기
          </button>
          <button className="press" onClick={() => set남은레시피(null)}
            style={{ padding: '9px 18px', background: 'transparent', color: 'rgba(255,255,255,.85)', fontSize: 13.5, fontWeight: 700, border: 'none' }}>
            괜찮아요
          </button>
        </div>
      )}
      <div onClick={(e) => e.stopPropagation()} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
        {/* 미리보기(스케일). 두 장 다 렌더(캡처용) — 안 보는 장은 opacity 0(랩퍼에만). 캡처 ref는 원본 카드에. */}
        <div style={{ width: 1080 * scale, height: 1350 * scale, position: 'relative', borderRadius: 18, overflow: 'hidden', boxShadow: '0 20px 50px rgba(0,0,0,.4)' }}>
          <div style={{ position: 'absolute', top: 0, left: 0, transform: `scale(${scale})`, transformOrigin: 'top left' }}>
            <div style={{ ...layer, opacity: page === 1 ? 1 : 0 }}><div ref={cardRef}><Card {...draw} title={title} tags={tags} recipe={recipe} /></div></div>
            <div style={{ ...layer, opacity: page === 2 ? 1 : 0 }}><div ref={card2Ref}><RecipeCard recipe={recipe} /></div></div>
            {/* 표지 저장용 숨은 카드(CTA 없음). 화면엔 안 보이고 캡처만. */}
            <div style={{ ...layer, opacity: 0, pointerEvents: 'none' }}><div ref={coverRef}><Card {...draw} title={title} tags={tags} recipe={recipe} cover /></div></div>
          </div>
        </div>
        {/* 페이지 토글 (레시피 있을 때만 2장) */}
        {hasRecipe && (
          <div style={{ display: 'flex', gap: 8, marginTop: 12 }}>
            <button className="press" onClick={() => setPage(1)} style={tabBtn(page === 1)}>① 카드</button>
            <button className="press" onClick={() => setPage(2)} style={tabBtn(page === 2)}>② 레시피</button>
          </div>
        )}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 5, fontSize: 12.5, color: 'rgba(255,255,255,.82)', marginTop: 9 }}>
          {hasRecipe
            /* 📱 [2026-08-28 ⓑ] 옛 글 = 「공유하면 2장(카드+레시피)이 «함께» 가요」 → 이제 **거짓말**이다.
               한 장씩 따로 보낸다(창업자 "ㄴ으로 하자"). ⛔되는 척하는 글자를 남기지 않는다(v11.19 「링크 정직」). */
            ? <>{page === 2 ? '레시피만 한 장 보내요' : '카드 먼저, 레시피는 한 장 더 보내요'}<img src={uiDuoHi} alt="" draggable={false} style={{ width: 24, height: 24, objectFit: 'contain' }} /></>
            : <><Icon name="refresh" size={14} stroke={2} />다시 뽑기로 마음에 들 때까지</>}
        </div>
        {/* 버튼 */}
        <div style={{ display: 'flex', gap: 12, marginTop: 12 }}>
          <button className="press" onClick={redraw} style={{ display: 'flex', alignItems: 'center', gap: 7, padding: '13px 22px', borderRadius: 999, background: '#fffdf8', color: '#5d3410', fontWeight: 800, fontSize: 15.5, border: 'none' }}><Icon name="refresh" size={17} stroke={2.2} />다시 뽑기</button>
          <button className="press" onClick={share} disabled={busy} style={{ display: 'flex', alignItems: 'center', gap: 7, padding: '13px 26px', borderRadius: 999, background: '#5d3410', color: '#fffdf8', fontWeight: 800, fontSize: 15.5, border: 'none', opacity: busy ? 0.6 : 1 }}>{busy ? '만드는 중…' : <><Icon name="share" size={17} stroke={2.2} />공유하기</>}</button>
        </div>
        {onSaveCover && (
          <button className="press" onClick={saveCover} disabled={busy} style={{ marginTop: 10, display: 'inline-flex', alignItems: 'center', gap: 6, padding: '10px 20px', borderRadius: 999, background: 'rgba(255,255,255,.14)', color: '#fffdf8', fontWeight: 700, fontSize: 13.5, border: '1px solid rgba(255,255,255,.34)', opacity: busy ? 0.6 : 1 }}><Icon name="photo" size={15} stroke={2} />이 카드를 내 레시피 표지로</button>
        )}
        <button className="press" onClick={onClose} style={{ marginTop: 12, padding: '8px 18px', background: 'transparent', color: 'rgba(255,255,255,.8)', fontSize: 14, fontWeight: 700, border: 'none' }}>닫기</button>
      </div>
    </div>
  )
}
