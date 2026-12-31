// 🧺 시험에서 «위젯 부르기(intent 주소)»를 실제로 떠나지 않고 «적어만» 둔다.
//   ⛔ 시험용 크로미움은 intent 로 한 번 떠나면 그 뒤 마우스·키보드를 «삼킨다»(2026-12-31 실측 — 앱의 click 귀에 아예 안 온다)
//      → 앱이 멀쩡한데 시험이 빨개졌다. 떠나기 직전에 잡아서 취소한다(앱 코드는 그대로 location.href 를 부른다).
export async function 부름잡기(c, 적기) {
  await c.exposeFunction('__위젯부름', 적기)
  await c.addInitScript(() => window.navigation?.addEventListener('navigate', (e) => { if (!e.destination.url.startsWith('intent:')) return; e.preventDefault(); window.__위젯부름(e.destination.url) }))
}
