// 🎨 11/1 «저절로» 열리는 꾸미기 4갈래 27컷 검수판 (2026-10-19 · 창업자 「그것도 바로 할게」)
//   ⛔ 컷 목록을 손으로 적지 않는다 — Stickers.jsx 의 STICKER_GROUPS 에서 from 이 그날인 갈래를 읽는다(release-calendar 와 같은 자리).
//   ⭐ 원본 PNG 를 «줄이지 않고» 진한 판 · 밝은 판 두 바탕에 깐다(절대원칙 13) · 체크 ＋ 복사(절대원칙 2026-08-19)
//   실행: node scripts/_판-꾸미기검수-1101.mjs [날짜]  → $CLAUDE_SCRATCHPAD_DIR/꾸미기검수판-<날짜>.html
import { readFileSync, writeFileSync } from 'node:fs'
import sharp from 'sharp'
import { join } from 'node:path'
const 날 = process.argv[2] || '2026-11-01'
const APP = new URL('..', import.meta.url).pathname
const 글 = readFileSync(join(APP, 'src/components/Stickers.jsx'), 'utf8')
const 갈래들 = []
for (const m of 글.matchAll(/\{\s*key:\s*'([^']+)'[^\n]*?from:\s*'([^']+)'[^\n]*?label:\s*'([^']+)'[^\n]*?items:\s*\[([^\]]*)\]/g)) {
  if (m[2] !== 날) continue
  갈래들.push({ key: m[1], label: m[3], tab: (m[0].match(/tab:\s*'([^']+)'/) || [])[1] || '', items: [...m[4].matchAll(/'([^']+)'/g)].map((x) => x[1]) })
}
if (!갈래들.length) { console.error('⛔ 그날 열리는 갈래를 못 찾았다:', 날); process.exit(1) }
// ⭐ [2026-12-04] 무손실 webp — 픽셀 100% 그대로 · 아티팩트 16MB 한도 안에 (PNG 그대로는 16.8MB 라 게시가 안 됐다)
const 그림 = async (k) => `data:image/webp;base64,${(await sharp(join(APP, 'src/assets/stickers/photo', `${k}.png`)).webp({ lossless: true, effort: 6 }).toBuffer()).toString('base64')}`
// 📏 실제 앱 크기 = 규칙 13 전문(캐릭터 238px · 프레임 626px) — 띠(tape)는 가로로 긴 컷이라 프레임 폭에 둔다
const 앱폭 = (tab) => (tab === 'frame' || tab === 'tape' ? 626 : 238)
let 칸 = '', 수 = 0
const 그림들 = {}
for (const g of 갈래들) {
  칸 += `<h2>${g.label} <small>${g.tab} 탭 · ${g.items.length}컷</small></h2>`
  for (const k of g.items) {
    수++
    그림들[k] = await 그림(k); const src = k   // ⭐ 그림은 한 번만 싣고 4칸이 같이 쓴다(4번 넣으면 20MB)
    칸 += `<div class="c" data-k="${g.label}|${k}"><div class="n">${k}</div><div class="two"><div class="dk" data-bg="진한"><img data-i="${src}"></div><div class="lt" data-bg="밝은"><img data-i="${src}"></div><div class="rd" data-bg="빨간"><img data-i="${src}"></div></div>
<div class="app" data-app="${앱폭(g.tab)}"><span>앱 크기 ${앱폭(g.tab)}px</span><img data-i="${src}" style="width:min(${앱폭(g.tab)}px,100%)"></div>
<div class="b"><button data-v="좋다">좋다</button><button data-v="다시">다시</button><button data-v="모르겠다">모르겠다</button></div></div>`
  }
}
const html = `<!doctype html><html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>꾸미기 검수판 ${날}</title>
<style>:root{--bg:#faf7f2;--tx:#3a2f2a;--ac:#6e5a8f}@media (prefers-color-scheme:dark){:root:not([data-theme="light"]){--bg:#1f1b19;--tx:#eee}}:root[data-theme="dark"]{--bg:#1f1b19;--tx:#eee}
body{margin:0;padding:16px;background:var(--bg);color:var(--tx);font-family:system-ui,sans-serif}h1{font-size:20px}h2{font-size:17px;margin:26px 0 8px}small{opacity:.6;font-weight:400}
.c{border:1px solid #8884;border-radius:12px;padding:10px;margin:10px 0}.n{font-size:13px;opacity:.7}.two{display:flex;gap:6px;flex-wrap:wrap}.two>div{flex:1 1 100px;border-radius:8px;padding:8px;display:flex;align-items:center;justify-content:center}
.dk{background:#2b2420}.lt{background:#fff}.rd{background:#c0392b}.app{margin-top:6px;background:#fffaf3;border-radius:8px;padding:8px;color:#3a2f2a}.app span{display:block;font-size:12px;opacity:.6;margin-bottom:4px}.app img{display:block;margin:0 auto}img{max-width:100%;height:auto}.b{display:flex;gap:6px;margin-top:8px}.b button{flex:1;padding:10px;border-radius:8px;border:1px solid #8886;background:transparent;color:inherit;font-size:15px}
.b button.on{background:var(--ac);color:#fff}#cp{position:sticky;bottom:8px;width:100%;padding:14px;border:0;border-radius:12px;background:var(--ac);color:#fff;font-size:16px;margin-top:20px}#out{white-space:pre-wrap;font-size:13px}</style></head><body>
<h1>🎨 ${날} 저절로 열리는 꾸미기 — ${갈래들.length}갈래 ${수}컷</h1><p>원본 크기 그대로 · 진한 · 흰 · 빨간 바탕 ＋ 아래 실제 앱 크기. 칸마다 고르고 맨 아래 「복사하기」.</p>
${칸}<button id="cp">복사하기</button><div id="out"></div>
<script>const I=${JSON.stringify(그림들)};document.querySelectorAll("img[data-i]").forEach(m=>{m.src=I[m.dataset.i]});
const K='hankki-꾸미기검수-${날}';let s={};try{s=JSON.parse(localStorage.getItem(K)||'{}')}catch(e){}
document.querySelectorAll('.c').forEach(c=>{const k=c.dataset.k;c.querySelectorAll('button').forEach(b=>{if(s[k]===b.dataset.v)b.classList.add('on');b.onclick=()=>{s[k]=b.dataset.v;try{localStorage.setItem(K,JSON.stringify(s))}catch(e){}c.querySelectorAll('button').forEach(x=>x.classList.toggle('on',x===b))}})});
document.getElementById('cp').onclick=async()=>{const t='[꾸미기 검수 ${날}]\\n'+[...document.querySelectorAll('.c')].map(c=>'· '+c.dataset.k+' — '+(s[c.dataset.k]||'안 봄')).join('\\n');const o=document.getElementById('out');o.textContent=t;let ok=false;try{await navigator.clipboard.writeText(t);ok=true}catch(e){}const r=document.createRange();r.selectNodeContents(o);const sel=getSelection();sel.removeAllRanges();sel.addRange(r);document.getElementById('cp').textContent=ok?'복사했어요 (안 되면 아래 글을 길게 눌러 복사)':'아래 글을 길게 눌러 복사해 주세요'}</script></body></html>`
const 곳 = join(process.env.CLAUDE_SCRATCHPAD_DIR || '/tmp', `꾸미기검수판-${날}.html`)
writeFileSync(곳, html)
console.log(`✅ ${갈래들.map((g) => `${g.label}(${g.items.length})`).join(' · ')} = ${수}컷 → ${곳} (${Math.round(html.length / 1024)}KB)`)
