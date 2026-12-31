// 🛍 쇼핑몰 바로가기의 귀여운 그림 — 갤럭시 위젯 「사러가기」 창과 같은 그림·바탕색이다 (창업자 2026-12-31 「사러가기 쿠팡 컬리를 좀 귀여운 아이콘으로 바꾸자」 → 「이 그림으로 바꿔」)
//   ⛔ 가게 로고가 아니다(쿠팡 로고는 못 쓴다 — 파트너스 가이드 43쪽). 장보기 물건 그림이다.
//   ⛔ 유저가 «직접» 아이콘이나 글자를 바꾼 가게는 그대로 둔다 — 처음 주는 아이콘일 때만 바꿔 그린다.
import coupang from './assets/ui/mall/coupang.webp'
import kurly from './assets/ui/mall/kurly.webp'
import emart from './assets/ui/mall/emart.webp'
import naver from './assets/ui/mall/naver.webp'
import oasis from './assets/ui/mall/oasis.webp'
import hansalim from './assets/ui/mall/hansalim.webp'
import icoop from './assets/ui/mall/icoop.webp'

const 표 = {
  coupang: ['box', coupang, '#F3E7E2'], kurly: ['bag', kurly, '#E4EAEF'], ssg: ['cart', emart, '#EFEAE1'], naver: ['store', naver, '#E7ECE1'],
  oasis: ['basket', oasis, '#F3E7E2'], hansalim: ['sprout', hansalim, '#E4EAEF'], naturedream: ['basket', icoop, '#EFEAE1'],
}
export const 가게그림 = (s) => { const x = 표[s?.id]; return x && s.iconType === 'icon' && s.icon === x[0] ? { src: x[1], bg: x[2] } : null }
