// 🐑 1월 레꾸 「한끼 친구들의 새해」 후보 검수판 (2026-12-04 · 창업자 「2번은 있는걸로」 · 「애들 한복컷도 정하자」)
//   ⭐ 후보 = 새해 홈에 쓰는 한복 컷 nyc_* 7장(배포 갈래 src/assets/stickers/season) — 새로 뽑지 않는다
//   ⭐ 진한·밝은·빨간 ＋ 실제 앱 크기(캐릭터 238px · 규칙 13) · 체크＋복사 · 그림은 한 번만 싣는다
//   실행: node hankki/scripts/_판-새해한복-1204.mjs <배포갈래 hankki 폴더>  → $CLAUDE_SCRATCHPAD_DIR/새해한복판-1204.html
//   ⛔ 보내기 전 = node hankki/scripts/check-판보내기.mjs <판.html>
import { readFileSync, writeFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
const APP = process.argv[2] || '/home/user/dep/hankki'
const 곳 = join(APP, 'src/assets/stickers/season')
const 이름 = { nyc_gom_yang: '꼬르곰 · 양 안기', nyc_gom_tteok: '꼬르곰 · 떡국', nyc_peng_bok: '펭펭 · 복주머니', nyc_karong: '카롱 · 윷', nyc_ppyomi: '뾰미', nyc_kkobi: '꼬비', nyc_duo_sebae: '꼬르곰·펭펭 · 세배' }
const 키들 = readdirSync(곳).filter((f) => /^nyc_.*\.webp$/.test(f)).map((f) => f.replace('.webp', ''))
if (!키들.length) { console.error('⛔ nyc_ 컷을 못 찾았다:', 곳); process.exit(1) }
const 그림들 = {}
let 칸 = ''
for (const k of 키들) {
  그림들[k] = `data:image/webp;base64,${readFileSync(join(곳, k + '.webp')).toString('base64')}`
  칸 += `<div class="c" data-k="${k}"><div class="n">${이름[k] || k} <small>${k}</small></div><div class="two"><div class="dk" data-bg="진한"><img data-i="${k}"></div><div class="lt" data-bg="밝은"><img data-i="${k}"></div><div class="rd" data-bg="빨간"><img data-i="${k}"></div></div>
<div class="app" data-app="238"><span>앱 크기 238px</span><img data-i="${k}" style="width:min(238px,100%)"></div>
<div class="b"><button data-v="넣는다">넣는다</button><button data-v="뺀다">뺀다</button><button data-v="모르겠다">모르겠다</button></div></div>`
}
const html = `<!doctype html><html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>새해 한복 컷 검수판</title>
<style>:root{--bg:#faf7f2;--tx:#3a2f2a;--ac:#6e5a8f}@media (prefers-color-scheme:dark){:root:not([data-theme="light"]){--bg:#1f1b19;--tx:#eee}}:root[data-theme="dark"]{--bg:#1f1b19;--tx:#eee}
body{margin:0;padding:16px;background:var(--bg);color:var(--tx);font-family:system-ui,sans-serif}h1{font-size:20px}small{opacity:.6;font-weight:400}
.c{border:1px solid #8884;border-radius:12px;padding:10px;margin:10px 0}.n{font-size:15px;margin-bottom:6px}.two{display:flex;gap:6px;flex-wrap:wrap}.two>div{flex:1 1 100px;border-radius:8px;padding:8px;display:flex;align-items:center;justify-content:center}
.dk{background:#2b2420}.lt{background:#fff}.rd{background:#c0392b}.app{margin-top:6px;background:#fffaf3;border-radius:8px;padding:8px;color:#3a2f2a}.app span{display:block;font-size:12px;opacity:.6;margin-bottom:4px}.app img{display:block;margin:0 auto}img{max-width:100%;height:auto}
.b{display:flex;gap:6px;margin-top:8px}.b button{flex:1;padding:10px;border-radius:8px;border:1px solid #8886;background:transparent;color:inherit;font-size:15px}.b button.on{background:var(--ac);color:#fff}
#cp{position:sticky;bottom:8px;width:100%;padding:14px;border:0;border-radius:12px;background:var(--ac);color:#fff;font-size:16px;margin-top:20px}#out{white-space:pre-wrap;font-size:13px}</style></head><body>
<h1>🐑 1월 레꾸 「한끼 친구들의 새해」 — 한복 컷 ${키들.length}장</h1><p>새해 홈에 쓰는 컷 그대로야. 진한 · 흰 · 빨간 바탕 ＋ 실제 앱 크기. 칸마다 고르고 맨 아래 「복사하기」.</p>
${칸}<button id="cp">복사하기</button><div id="out"></div>
<script>const I=${JSON.stringify(그림들)};document.querySelectorAll("img[data-i]").forEach(m=>{m.src=I[m.dataset.i]});
const K='hankki-새해한복-1204';let s={};try{s=JSON.parse(localStorage.getItem(K)||'{}')}catch(e){}
document.querySelectorAll('.c').forEach(c=>{const k=c.dataset.k;c.querySelectorAll('button').forEach(b=>{if(s[k]===b.dataset.v)b.classList.add('on');b.onclick=()=>{s[k]=b.dataset.v;try{localStorage.setItem(K,JSON.stringify(s))}catch(e){}c.querySelectorAll('button').forEach(x=>x.classList.toggle('on',x===b))}})});
document.getElementById('cp').onclick=async()=>{const t='[새해 한복 컷 검수]\\n'+[...document.querySelectorAll('.c')].map(c=>'· '+c.querySelector('.n').textContent+' — '+(s[c.dataset.k]||'안 봄')).join('\\n');const o=document.getElementById('out');o.textContent=t;let ok=false;try{await navigator.clipboard.writeText(t);ok=true}catch(e){}const r=document.createRange();r.selectNodeContents(o);const sel=getSelection();sel.removeAllRanges();sel.addRange(r);document.getElementById('cp').textContent=ok?'복사했어요 (안 되면 아래 글을 길게 눌러 복사)':'아래 글을 길게 눌러 복사해 주세요'}</script></body></html>`
const 나감 = join(process.env.CLAUDE_SCRATCHPAD_DIR || '/tmp', '새해한복판-1204.html')
writeFileSync(나감, html)
console.log(`✅ 한복 컷 ${키들.length}장 → ${나감} (${Math.round(html.length / 1024)}KB)`)
