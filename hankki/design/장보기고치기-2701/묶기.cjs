// node 묶기.cjs <위젯목록> <위젯창> <앱목록> <앱고치는중> <나갈 png>
const {chromium}=require('/opt/node22/lib/node_modules/playwright'),fs=require('fs'),[,,a,b,c,d,out]=process.argv
const i=p=>'data:image/png;base64,'+fs.readFileSync(p).toString('base64')
const A='/home/user/dep/hankki/src/assets/fonts/',f=fs.readdirSync(A).filter(f=>/^jua-(korean|latin)-400\.woff2$/.test(f)).map(f=>`@font-face{font-family:jua;src:url(data:font/woff2;base64,${fs.readFileSync(A+f).toString('base64')});${/latin/.test(f)?'unicode-range:U+0000-00FF;':''}}`).join('')
const 칸=(t,s,p,앱)=>`<div class="k"><b>${t}</b><p>${s}</p><div class="${앱?'앱':'창'}"><img src="${i(p)}"></div></div>`
;(async()=>{const br=await chromium.launch(),p=await br.newPage({viewport:{width:1000,height:1500},deviceScaleFactor:2})
await p.setContent(`<style>${f}*{margin:0;box-sizing:border-box}body{font-family:jua;background:#efe6d9;color:#4a3a2c;padding:34px;width:1000px}h2{font-weight:400;font-size:34px;margin:6px 0 16px}h2+.r{margin-bottom:34px}.r{display:flex;gap:26px}.k{flex:1}b{font-weight:400;font-size:25px}p{font-size:20px;color:#8a7460;margin:4px 0 12px}.창{background:#8f877d;border-radius:26px;padding:20px;height:625px;display:flex;align-items:center}.창 img{width:100%;border-radius:22px}.앱{border-radius:26px;overflow:hidden;height:620px;border:5px solid #2b2730}.앱 img{width:100%;display:block}</style>
<h2>갤럭시 위젯 — 연필 창</h2><div class="r">${칸('1. 줄마다 작은 연필','틀린 줄의 연필을 눌러요',a)}${칸('2. 글자만 고치기','고치고 「고치기」 누르면 끝',b)}</div>
<h2>앱 장보기 (갤럭시 · 아이폰)</h2><div class="r">${칸('1. 이름 옆에 작은 연필','이름이나 연필을 눌러요',c,1)}${칸('2. 그 자리에서 고치기','지금도 되는 것 — 표시만 더해요',d,1)}</div>`)
await p.evaluate(()=>document.fonts.ready);await p.screenshot({path:out,fullPage:true});await br.close()})()
