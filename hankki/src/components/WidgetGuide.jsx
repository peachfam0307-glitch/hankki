import { 조각 } from '../조각.jsx'
import Icon from './Icon'
import { 앱안인가 } from '../nativeAuth'
import { todayKST } from '../today'
import { COACH } from '../coach'
import { 위젯있나, 위젯수 } from '../widget'
import peng from '../assets/ui/widget/peng.webp'

// 📱📣 한끼 위젯 안내 — 옆으로 넘기는 다섯 장 · 「더 이상 보지 않기」를 누르거나 다 볼 때까지 하루 한 번.
// 📮 창업자 2026-12-31 = 「인스타 안하는 사람들은 모를 것 같아서」 · 「팝업창을 띄울까」 · 「위젯 설명에셋으로 만들어서 넘기게끔」
//    · 「간단명료하게 유저들이 쉽게 알도록 해줘」 · 「아까 처럼 소개 4장에 갤. 아 해서 5장으로 하자」 · 「갤럭시도 바탕화면 꾹 누르면 아래 위젯 추가뜨지않아?」
// ⛔ 위젯이 «들어 있는» 앱에서만 뜬다(위젯있나) — 옛 갤럭시 앱에서 붙이기를 누르면 플레이스토어가 열려 버린다.
// ⛔ 갤럭시는 이미 붙인 사람에게 안 띄운다(위젯수 = 껍데기가 알려 준 붙인 수). 아이폰은 붙였는지 알 길이 없어 다 보거나 「더 이상 보지 않기」까지만 띄운다.
// ⛔ 붙이기 단추는 폰의 바탕화면이 받아 줄 때만 된다(developer.android.com 위젯 discoverability · 2026-12-31 열람) → 손으로 붙이는 세 단계를 같은 장에 늘 보여 준다.
// 🍎 단추 이름은 애플 안내 그대로 — 「편집」 · 「위젯 추가」 (support.apple.com/ko-kr/118610 · 2026-12-31 열람)
const KEY = COACH.widget

/** 홈 화면 위젯을 쓸 수 있는 앱인가 — 아이폰은 iOS 17 부터 */
export const 위젯안내되나 = () => {
  if (!위젯있나()) return false
  if (!앱안인가()) return true
  const m = navigator.userAgent.match(/OS (\d+)_/)
  return !m || Number(m[1]) >= 17
}
export const 위젯안내띄울까 = () => {
  try { return 위젯안내되나() && ![ '1', todayKST() ].includes(localStorage.getItem(KEY)) && (앱안인가() || 위젯수() === '0') } catch { return false }
}
/** 📮 창업자 2026-12-31 「팝업은 아래 더이상 보지않기 누르면 없어지게할까」 — 영영 = '1' · 그냥 닫기 = 오늘 날짜만 적어 다른 날 다시 뜬다(하루 한 번) */
export const 위젯안내봤다 = (영영) => { try { if (영영 || localStorage.getItem(KEY) !== '1') localStorage.setItem(KEY, 영영 ? '1' : todayKST()) } catch { /* 저장 못 해도 화면은 돈다 */ } }

/** 장보기 위쪽 띠 — 아직 안 붙인 사람에게만. 아이폰은 붙였는지 알 길이 없어 안내를 끝까지 볼 때까지 (창업자 2026-12-31 「글씨가 작고 아래있어서 잘 못찾을 듯해」) */
export const 위젯띠보일까 = () => { try { return 위젯안내되나() && (앱안인가() ? localStorage.getItem(KEY) !== '1' : 위젯수() === '0') } catch { return false } }
export const WidgetBanner = ({ onOpen }) => (
  <button type="button" className="press wg-band" data-widget-guide="1" onClick={onOpen}>
    <img src={peng} alt="" draggable={false} />
    <span><b>장보기, 바탕화면에서 바로 적어요</b><small>한끼 위젯 알아보기</small></span>
    <Icon name="chevron-right" size={20} color="var(--brown)" />
  </button>
)

// 📏 다섯 장은 «열 때» 받는다 — 홈이 이 파일을 쓰는 바람에 가끔 뜨는 창이 앱 본체에 들어가 크기 예산을 넘었다(2026-12-31 check-precache)
export default 조각(() => import('./WidgetGuideSheet'), null)
