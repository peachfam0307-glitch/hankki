import subprocess,re,html,urllib.parse,time
US='io.github.peachfam0307_glitch.twa'
def get(u): return subprocess.run(['curl','-s','--max-time','25','-A','Mozilla/5.0 (Windows NT 10.0) Chrome/120','-H','Accept-Language: ko-KR',u],capture_output=True,text=True).stdout
p=get(f'https://play.google.com/store/apps/details?id={US}&hl=ko&gl=KR')
print('이름',html.unescape(re.search(r'<h1[^>]*>(.*?)</h1>',p,re.S).group(1)) and re.sub('<[^>]+>','',re.search(r'<h1[^>]*>(.*?)</h1>',p,re.S).group(1)))
print('요약',[html.unescape(x) for x in re.findall(r'<meta[^>]*description"[^>]*content="([^"]*)"',p)][:2])
d=re.search(r'data-g-id="description"[^>]*>(.*?)</div>',p,re.S); t=html.unescape(re.sub('<[^>]+>','\n',d.group(1))) if d else ''; print('설명',len(t)); print(re.sub(r'\n+','\n',t)[:1500])
v=re.sub(r'\s+',' ',html.unescape(re.sub('<[^>]+>','|',p)));
for w in ['다운로드','리뷰']:
    for m in list(re.finditer(w,v))[:3]: print('..',v[max(0,m.start()-60):m.end()+20])
print('태그',re.findall(r'aria-label="([^"]{1,15})" [^>]*href="/store/search\?q=',p)[:8], re.findall(r'itemprop="genre">.*?>([^<]+)<',p)[:5])
for q in ["레시피","레시피 정리","레시피 저장","레시피북","요리 레시피","나만의 레시피","집밥","한끼","한끼 레시피북","오늘 뭐 먹지"]:
    s=get('https://play.google.com/store/search?q='+urllib.parse.quote(q)+'&c=apps&hl=ko&gl=KR')
    seen=[]
    for m in re.finditer(r'href="/store/apps/details\?id=([\w.]+)"',s):
        if m.group(1) not in seen: seen.append(m.group(1))
    names={}
    for m in re.finditer(r'href="/store/apps/details\?id=([\w.]+)".*?class="DdYX5">([^<]+)<',s,re.S): names.setdefault(m.group(1),html.unescape(m.group(2)))
    print(q,'| 우리',seen.index(US)+1 if US in seen else '없음','/',len(seen),'|',' · '.join(names.get(i,i)[:22] for i in seen[:6])); time.sleep(1)
