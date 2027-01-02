// 🧪 인터넷이 없어도 위젯에서 앱이 열리나 (2026-12-30 · «?» 로 붙였을 때 안 열리던 것을 재현하고 «#» 로 고쳤다)
import { createRequire } from 'node:module'; import http from 'node:http'; import { readFileSync, existsSync, statSync } from 'node:fs'
const { chromium } = createRequire('/home/user/dep/hankki/')('playwright'); const D='/home/user/dep/hankki/dist'
const T={html:'text/html',js:'text/javascript',css:'text/css',json:'application/json',webmanifest:'application/json',png:'image/png',webp:'image/webp',svg:'image/svg+xml'}
const s=http.createServer((q,r)=>{let p=D+decodeURIComponent(q.url.split('?')[0]);if(existsSync(p)&&statSync(p).isDirectory())p+='/index.html';if(!existsSync(p)){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':T[p.split('.').pop()]||'application/octet-stream'});r.end(readFileSync(p))}).listen(4555)
const b=await chromium.launch(process.env.SMOKE_CHROMIUM ? { executablePath: process.env.SMOKE_CHROMIUM } : {}), c=await b.newContext(), p=await c.newPage(); const U='http://localhost:4555/'
await p.goto(U); await p.evaluate(()=>navigator.serviceWorker.ready); await p.waitForTimeout(6000); await p.reload(); await p.waitForTimeout(1500)
console.log('일꾼이 맡았나', await p.evaluate(()=>!!navigator.serviceWorker.controller)); s.close(); s.closeAllConnections(); await c.setOffline(true)
let 틀림 = 0
for (const x of ['', '#wshell=1&n=1&go=gather&wops=' + encodeURIComponent(JSON.stringify([{ k: 'a', t: 'add', i: 'w1', n: '두부' }])) ]) { const q = await c.newPage(); let 됨 = false; try { await q.goto(U + x, { timeout: 8000 }); await q.waitForTimeout(1200); 됨 = (await q.evaluate(() => document.querySelector('#root')?.children.length)) > 0 } catch { /* 안 열림 */ } console.log(됨 ? '  ✓' : '  ✗', '인터넷 없이 열린다', x.slice(0, 24) || '(그냥)'); if (!됨) 틀림++; await q.close() }
await b.close(); console.log(틀림 ? '⛔' : '✅ 전부 통과'); process.exit(틀림 ? 1 : 0)
