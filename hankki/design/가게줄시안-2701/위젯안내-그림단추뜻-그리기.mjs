// 🎨 시안 — 위젯 안내에 「그림 단추 뜻」 한 장 (창업자 2027-01-02 「그림단추뜻이 뭐야? 시안보여줘」)
//   node 위젯안내-그림단추뜻-그리기.mjs  → 위젯안내-그림단추뜻-시안.png
import { createRequire } from 'node:module'
import { readFileSync } from 'node:fs'
const { chromium } = createRequire('/home/user/dep/hankki/package.json')('playwright')
const H = '/home/user/dep/hankki/', A = '/home/user/ios/ios-app/ios/App/HankkiWidget/'
const u = (f) => 'data:image/' + (f.endsWith('webp') ? 'webp' : 'png') + ';base64,' + readFileSync(f).toString('base64')
const 그림 = process.argv.slice(2)   // 가방 · 연필 · 얼굴 · 달력
const [bag, pen, app, cal] = 그림.map(u), peng = u(H + 'src/assets/ui/widget/peng.webp')
const k = (cls, 안) => `<i class="k ${cls}">${안}</i>`, im = (s) => `<img src="${s}">`
const 장 = [[k('p', '＋'), '살 것 적기'], [k('rose', im(bag)), '사러가기'], [k('', im(pen)), '고치기']]
const 가 = [[k('p', '＋'), '쓴 돈 적기'], [k('', im(app)), '앱 가계부'], [k('', im(cal)), '기간 · 금액']]
const 칸 = (이름, 색, 줄) => `<div class="g"><em style="background:${색}">${이름}</em><div class="c">${줄.map(([a, b]) => `<div>${a}<b>${b}</b></div>`).join('')}</div></div>`
const 줄 = (이름, 색, 줄) => `<div class="g l"><em style="background:${색}">${이름}</em>${줄.map(([a, b]) => `<div class="r">${a}<b>${b}</b></div>`).join('')}</div>`
const 판 = (제, 속) => `<div><div class="t">${제}</div><div class="phone"><div class="sheet wg"><section class="wg-one"><div class="wg-art">${속}</div><h2>그림을 누르면 돼요</h2><p>위젯 아래쪽 단추예요</p></section><div class="wg-dots">${[0, 1, 2, 3, 4, 5].map((i) => `<i data-on="${i === 4}"></i>`).join('')}</div><button class="btn-primary wg-go">다음</button><div class="wg-end"><button class="wg-no">닫기</button><button class="wg-no">더 이상 보지 않기</button></div></div></div></div>`
const css = readFileSync(H + 'src/styles.css', 'utf8')
const html = `<meta charset=utf8><style>${css}
html,body{height:auto!important;overflow:visible!important;background:#8f867c!important;margin:0}
#w{display:flex;gap:36px;padding:28px;width:max-content;font-family:Pretendard,'Noto Sans KR',sans-serif}
.t{color:#fff;font-weight:800;font-size:22px;margin-bottom:12px}
.phone{width:390px}.phone .sheet{position:static!important;transform:none!important;animation:none!important;border-radius:26px;width:390px;box-sizing:border-box}
.g{position:absolute;left:14px;right:14px;height:139px;background:#fffdf8;border-radius:18px;padding:13px 10px 0;box-sizing:border-box}
.g:nth-child(1){top:16px}.g:nth-child(2){top:171px}
.g em{font-style:normal;display:inline-block;padding:4px 13px;border-radius:10px;font-size:15px;font-weight:800;color:#5b4d42;margin-left:4px}
.c{display:flex;margin-top:12px}.c>div{flex:1;text-align:center}.c b,.r b{display:block;color:#3a3633;font-size:16px;font-weight:700;letter-spacing:-.3px}.c b{margin-top:8px}
.k{display:inline-grid;place-items:center;width:58px;height:40px;border-radius:20px;background:#efe7dc;box-shadow:0 2px 0 #cdbfaf;font-style:normal}
.k.p{background:#85776a;box-shadow:0 2px 0 #5f5348;color:#fff;font-size:22px;font-weight:700}.k.rose{background:#f0d5cb;box-shadow:0 2px 0 #d9b3a6}.k img{width:29px;height:29px;object-fit:contain}
.l{height:294px!important;top:16px!important;width:160px;right:auto;padding:14px 10px}.l:nth-child(2){left:auto;right:14px}
.r{margin-top:17px;text-align:center}.r b{margin-top:7px}
</style><div id=w>${판('1번 · 가로로', 칸('장보기', '#dfe8d8', 장) + 칸('가계부', '#f3dcd6', 가))}${판('2번 · 세로로', 줄('장보기', '#dfe8d8', 장) + 줄('가계부', '#f3dcd6', 가))}</div>`
const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' }); const p = await b.newPage({ viewport: { width: 900, height: 760 }, deviceScaleFactor: 2 })
await p.route(/^https?:/, (r) => r.abort()); await p.setContent(html, { waitUntil: 'domcontentloaded' }); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(500)
await p.locator('#w').screenshot({ path: new URL('./위젯안내-그림단추뜻-시안.png', import.meta.url).pathname.replace(/.*/, decodeURIComponent) }); await b.close()
