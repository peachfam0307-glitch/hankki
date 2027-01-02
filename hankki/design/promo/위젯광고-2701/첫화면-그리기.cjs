const {chromium}=require('/opt/node22/lib/node_modules/playwright'),fs=require('fs'),out=process.argv[2]
const A='/home/user/dep/hankki/src/assets/',b=p=>fs.readFileSync(p).toString('base64')
const ff=fs.readdirSync(A+'fonts').filter(f=>/^jua-(korean|latin)-400\.woff2$/.test(f)).map(f=>`@font-face{font-family:jua;src:url(data:font/woff2;base64,${b(A+'fonts/'+f)});${/latin/.test(f)?'unicode-range:U+0000-00FF;':''}}`).join('')
const im=(k,s)=>`<img src="data:image/png;base64,${b(A+'sharepool/'+k+'.png')}" style="position:absolute;${s}">`
const 아=b('/tmp/claude-0/-home-user-hankki/2414fcda-d05a-5b79-84dc-8c748bfda84b/scratchpad/곰아이콘.png')
const 판=[
['#e5533d','두부 또<br>안 샀죠?','#fff',250,im('pn_search','left:-90px;top:880px;width:1240px;filter:drop-shadow(0 0 5px #fff) drop-shadow(0 0 5px #fff) drop-shadow(0 0 3px #fff)')],
['#ffd23f','장보기 앱<br>열지 마세요','#2b2118',205,`<div style="position:absolute;left:250px;top:1000px;width:580px;height:580px"><img src="data:image/png;base64,${아}" style="width:100%;border-radius:130px;box-shadow:0 24px 50px rgba(0,0,0,.3)"><svg viewBox="0 0 100 100" style="position:absolute;inset:-70px"><path d="M12 12L88 88M88 12L12 88" stroke="#fff" stroke-width="17" stroke-linecap="round"/><path d="M12 12L88 88M88 12L12 88" stroke="#e02f2f" stroke-width="11" stroke-linecap="round"/></svg></div>`],
['#1f5f4a','장 보고 와서<br>또 나가요?','#fff',190,im('pjs_07','left:-60px;top:800px;width:1200px')]]
;(async()=>{const br=await chromium.launch(),p=await br.newPage({viewport:{width:1080,height:1920}})
for(let i=0;i<판.length;i++){const[bg,t,c,z,x]=판[i];await p.setContent(`<style>${ff}*{margin:0}body{background:${bg};height:1920px;overflow:hidden;position:relative}h1{position:absolute;left:0;right:0;top:${i?440:400}px;text-align:center;font:400 ${z}px/1.14 jua;color:${c};letter-spacing:-.02em;z-index:2;word-break:keep-all}</style>${x}<h1>${t}</h1>`);await p.evaluate(()=>document.fonts.ready);await p.screenshot({path:`${out}/첫${i+1}.png`})}
await br.close()})()
