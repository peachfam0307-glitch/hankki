import { chromium } from 'playwright'
import { createServer } from 'node:http'
import { readFileSync } from 'node:fs'
import { join, extname } from 'node:path'
const DIST='/home/user/dep/hankki/dist'
const M={'.html':'text/html','.js':'text/javascript','.css':'text/css','.webp':'image/webp','.png':'image/png','.svg':'image/svg+xml','.json':'application/json','.woff2':'font/woff2'}
const srv=createServer((q,s)=>{let p=decodeURIComponent(q.url.split('?')[0]).replace(/^\/hankki/,'');if(p==='/'||!p)p='/index.html';let b,t=M[extname(p)]||'application/octet-stream';try{b=readFileSync(join(DIST,p))}catch{b=readFileSync(join(DIST,'index.html'));t='text/html'}s.writeHead(200,{'content-type':t});s.end(b)})
await new Promise(r=>srv.listen(4499,r))
const b=await chromium.launch();const pg=await b.newPage({userAgent:'Mozilla/5.0 (Linux; Android 14; SM-F956N) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Mobile Safari/537.36'})
await pg.addInitScript(()=>{Object.defineProperty(navigator,'webdriver',{get:()=>false})})
const 받은=[];await pg.route('**/hankki-push.annyeong-hankki.workers.dev/**',r=>{받은.push(r.request().postData()||'');r.fulfill({status:200,body:'{}'})})
await pg.goto('http://127.0.0.1:4499/hankki/');await pg.waitForTimeout(2500)
console.log('① 정상 켜짐:',await pg.evaluate(()=>localStorage.getItem('hankki:boot')))
// 멈춘 켜짐 흉내 = 끝을 못 찍은 기록을 남기고 다시 연다
await pg.evaluate(()=>{const x=JSON.parse(localStorage.getItem('hankki:boot'));delete x.done;x.last='js';x.at={html:40,js:9000};localStorage.setItem('hankki:boot',JSON.stringify(x))})
const 보낸=[];pg.on('request',r=>{if(r.method()==='POST')보낸.push(r.url()+' '+(r.postData()||'').slice(0,400))})
await pg.reload();await pg.waitForTimeout(800)
console.log('② 다음 켜짐 직후 멈춤목록:',await pg.evaluate(()=>localStorage.getItem('hankki:bootStuck')))
await pg.waitForTimeout(6000)
console.log('③ 보고 뒤 멈춤목록:',await pg.evaluate(()=>localStorage.getItem('hankki:bootStuck')))
const 켜짐보고=받은.filter(x=>x.includes('켜짐'));console.log('④ 오류 보고(켜짐):',켜짐보고.length?켜짐보고.map(x=>x.slice(0,700)):'없음');if(!켜짐보고.length)process.exitCode=1
await b.close();srv.close()
