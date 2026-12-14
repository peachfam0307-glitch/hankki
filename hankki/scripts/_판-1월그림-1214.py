#!/usr/bin/env python3
# 🖼 1월 레시피 음식 그림 검수판 (2026-12-14 · 창업자 「내가 전부 보고싶은데 검수판만들어줘」)
#  · 한 편 = 원본 완성 사진(유튜브 썸네일·장면 / 인스타 표지) ↔ 뽑은 그림
#  · 뽑은 그림은 1024px 그대로 + 진한·밝은·빨간 바탕 + 실제 앱 크기(56px)
#  · 칸마다 좋다 / 다시 / 모르겠다 + 메모 → localStorage · 맨 아래 복사(실패하면 글자 골라 줌)
#  · 클로드 눈 검사 결과를 같이 적는다(판정은 창업자)
# 쓰기: python3 scripts/_판-1월그림-1214.py <출력.html>
#  재료(이 세션 작업 폴더): /tmp/claude-0/spec.json · jobs.json · imgs.json · sheets/idx.json · out/<번호>.webp · fr/
import json, sys, base64, io, os, html
from PIL import Image

T = '/tmp/claude-0'
spec = {str(s['n']): s for s in json.load(open(f'{T}/spec.json'))}
jobs = json.load(open(f'{T}/jobs.json'))
imgs = json.load(open(f'{T}/imgs.json'))
idx = {str(n): (k, t) for n, k, t in json.load(open(f'{T}/sheets/idx.json'))}
# 유튜브 편 중 썸네일이 완성 모양이 아니라 «영상 장면»에서 찾은 것
장면 = {'16': 'hq3', '50': 'hq3', '70': 'hq3', '71': 'hq1', '73': 'hq3'}
눈 = {  # 클로드가 본 것(판정 아님)
    '8': '⚠️ 밥알이 구슬처럼 오돌토돌 — 다시 뽑을 후보',
    '11': '⚠️ 밥알이 구슬처럼 오돌토돌 — 다시 뽑을 후보',
    '17': '⚠️ 밥알이 구슬처럼 오돌토돌 — 다시 뽑을 후보',
    '3': '2판 — 1판은 다진 고기 알갱이가 잘못 들어가 버림',
    '21': '2판 — 1판은 옆에 흰 밥 덩이가 붙어 버림',
    '20': '원본에 다진 고기가 있어 고기 알갱이는 맞다',
}


def b64(path, w, q=88):
    im = Image.open(path).convert('RGB')
    if im.width > w:
        im = im.resize((w, round(im.height * w / im.width)))
    buf = io.BytesIO()
    im.save(buf, 'WEBP', quality=q)
    return 'data:image/webp;base64,' + base64.b64encode(buf.getvalue()).decode()


def 원본길(n):
    k = idx[n][0]
    r = imgs.get(k, {})
    if n in 장면 and r.get('imgs'):
        vid = r['imgs'][0].split('/')[-2]
        p = f'{T}/fr/{vid}_{장면[n]}.jpg'
        if os.path.exists(p):
            return p
    for p in r.get('imgs', []):
        if os.path.exists(p):
            return p
    return None


칸 = []
for n in sorted(jobs, key=int):
    k, t = idx[n]
    s = spec[n]
    그림 = f'{T}/out/{n}.webp'
    if not os.path.exists(그림):
        continue
    큰 = b64(그림, 1024, 90)
    원 = 원본길(n)
    원img = f'<img src="{b64(원, 480, 80)}" alt="원본">' if 원 else '<div class="none">원본 사진 없음</div>'
    메모 = 눈.get(n, '')
    칸.append(f'''
<section class="card" data-n="{n}">
  <h2>{n}. {html.escape(t)}</h2>
  <p class="sub">{imgs.get(k, {}).get('from', '')} · 그릇 {s['그릇']} · job {jobs[n][:8]}</p>
  {f'<p class="eye">👁 {html.escape(메모)}</p>' if 메모 else ''}
  <div class="pair">
    <figure><figcaption>원본 완성</figcaption>{원img}</figure>
    <figure><figcaption>뽑은 그림 (밝은)</figcaption><img src="{큰}" alt="뽑은 그림" data-bg="밝은" class="bg-light"></figure>
  </div>
  <div class="bgs">
    <div data-bg="진한" class="bg-dark"><img src="{큰}"></div>
    <div data-bg="빨간" class="bg-red"><img src="{큰}"></div>
    <div data-app="56" class="app"><img src="{큰}" width="56" height="56"><span>앱 크기</span></div>
  </div>
  <details><summary>1024px 원본 크기로 보기</summary><div class="full"><img src="{큰}"></div></details>
  <div class="pick">
    <button data-v="좋다">좋다</button><button data-v="다시">다시</button><button data-v="모르겠다">모르겠다</button>
  </div>
  <input class="memo" placeholder="메모 (예: 그릇 바꿔)">
</section>''')

page = f'''<!doctype html><html lang="ko"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>1월 음식 그림 검수</title>
<style>
:root{{--bg:#faf7f2;--fg:#2b2420;--card:#fff;--line:#e8e0d6;--accent:#c0563b}}
@media (prefers-color-scheme: dark){{:root:not([data-theme="light"]){{--bg:#1d1a18;--fg:#f1ebe4;--card:#2a2623;--line:#3d3733}}}}
:root[data-theme="dark"]{{--bg:#1d1a18;--fg:#f1ebe4;--card:#2a2623;--line:#3d3733}}
*{{box-sizing:border-box}} body{{margin:0;background:var(--bg);color:var(--fg);font-family:-apple-system,"Apple SD Gothic Neo","Noto Sans KR",sans-serif}}
header{{padding:16px;position:sticky;top:0;background:var(--bg);border-bottom:1px solid var(--line);z-index:2}}
h1{{font-size:18px;margin:0 0 4px}} .cnt{{font-size:13px;opacity:.8}}
main{{padding:12px 16px 120px;max-width:720px;margin:0 auto}}
.card{{background:var(--card);border:1px solid var(--line);border-radius:14px;padding:14px;margin:14px 0}}
.card.done-좋다{{border-color:#4a9d5b}} .card.done-다시{{border-color:var(--accent)}} .card.done-모르겠다{{border-color:#c9a23a}}
h2{{font-size:16px;margin:0}} .sub{{font-size:12px;opacity:.7;margin:4px 0 8px}} .eye{{font-size:13px;margin:0 0 8px;color:var(--accent)}}
.pair{{display:grid;grid-template-columns:1fr 1fr;gap:8px}} figure{{margin:0}} figcaption{{font-size:12px;opacity:.75;margin-bottom:4px}}
.pair img{{width:100%;border-radius:10px;display:block;aspect-ratio:1/1;object-fit:cover}} .none{{aspect-ratio:1/1;display:grid;place-items:center;border:1px dashed var(--line);border-radius:10px;font-size:12px}}
.bg-light{{background:#ffffff}}
.bgs{{display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px;margin-top:8px}}
.bgs>div{{border-radius:10px;padding:6px;display:grid;place-items:center}} .bgs img{{width:100%;display:block;border-radius:6px}}
.bg-dark{{background:#2b2420}} .bg-red{{background:#b8322a}} .app{{background:#fff;color:#333;font-size:11px;gap:4px}} .app img{{width:56px!important;height:56px}}
details{{margin-top:8px;font-size:13px}} .full{{overflow-x:auto;background:#fff;border-radius:8px}} .full img{{width:1024px;max-width:none;display:block}}
.pick{{display:flex;gap:8px;margin-top:10px}} .pick button{{flex:1;padding:10px;border-radius:10px;border:1px solid var(--line);background:transparent;color:var(--fg);font-size:15px}}
.pick button.on{{background:var(--accent);color:#fff;border-color:var(--accent)}}
.memo{{width:100%;margin-top:8px;padding:9px;border-radius:10px;border:1px solid var(--line);background:transparent;color:var(--fg);font-size:14px}}
footer{{position:fixed;left:0;right:0;bottom:0;background:var(--bg);border-top:1px solid var(--line);padding:10px 16px}}
#cp{{width:100%;padding:12px;border:0;border-radius:12px;background:var(--accent);color:#fff;font-size:16px}}
#out{{white-space:pre-wrap;font-size:13px;max-height:30vh;overflow:auto;margin-top:8px}}
</style></head><body>
<header><h1>1월 음식 그림 검수 ({len(칸)}장)</h1>
<div class="cnt">왼쪽 = 원본 완성 사진 · 오른쪽 = 뽑은 그림 · 아래 = 진한·빨간 바탕과 앱 크기 · <span id="cnt"></span></div></header>
<main>{''.join(칸)}</main>
<footer><button id="cp">복사하기</button><div id="out"></div></footer>
<script>
const KEY='hankki-1월그림-1214';
let st={{}};try{{st=JSON.parse(localStorage.getItem(KEY)||'{{}}')}}catch(e){{}}
function save(){{try{{localStorage.setItem(KEY,JSON.stringify(st))}}catch(e){{}}}}
function paint(){{let c=0;document.querySelectorAll('.card').forEach(cd=>{{const n=cd.dataset.n,v=(st[n]||{{}}).v;cd.className='card'+(v?' done-'+v:'');
cd.querySelectorAll('.pick button').forEach(b=>b.classList.toggle('on',b.dataset.v===v));if(v)c++;
const m=cd.querySelector('.memo');if(document.activeElement!==m)m.value=(st[n]||{{}}).m||''}});
document.getElementById('cnt').textContent='고른 것 '+c+' / '+document.querySelectorAll('.card').length}}
document.querySelectorAll('.card').forEach(cd=>{{const n=cd.dataset.n;
cd.querySelectorAll('.pick button').forEach(b=>b.onclick=()=>{{st[n]=Object.assign(st[n]||{{}},{{v:b.dataset.v}});save();paint()}});
cd.querySelector('.memo').oninput=e=>{{st[n]=Object.assign(st[n]||{{}},{{m:e.target.value}});save()}}}});
paint();
document.getElementById('cp').onclick=async()=>{{
const L=['[1월 음식 그림 검수]'];document.querySelectorAll('.card').forEach(cd=>{{const n=cd.dataset.n,s=st[n]||{{}};if(!s.v&&!s.m)return;
L.push(cd.querySelector('h2').textContent+' — '+(s.v||'안 고름')+(s.m?' · '+s.m:''))}});
if(L.length===1)L.push('아직 고른 것 없음');const t=L.join('\\n');const o=document.getElementById('out');o.textContent=t;
try{{await navigator.clipboard.writeText(t)}}catch(e){{}}
const r=document.createRange();r.selectNodeContents(o);const sel=getSelection();sel.removeAllRanges();sel.addRange(r)}};
</script></body></html>'''
open(sys.argv[1], 'w').write(page)
print(len(칸), '장', round(len(page) / 1024 / 1024, 2), 'MB')
