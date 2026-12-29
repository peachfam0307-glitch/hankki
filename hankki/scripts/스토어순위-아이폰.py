import json,subprocess,sys,time,urllib.parse
for q in ["레시피","레시피북","레시피 저장","요리 레시피","집밥","나만의 레시피","한끼","한끼 레시피북"]:
    for t in range(4):
        o=subprocess.run(['curl','-s','https://itunes.apple.com/search?country=kr&entity=software&limit=200&lang=ko_kr&term='+urllib.parse.quote(q)],capture_output=True,text=True).stdout
        try: r=json.loads(o)['results'];break
        except Exception: r=None;time.sleep(4)
    if r is None: print(q,'못 잼');continue
    i=[k+1 for k,x in enumerate(r) if x['trackId']==6811288851]
    print(q,'| 우리',i or '없음','/',len(r),'|',' · '.join(x['trackName'][:18]+'('+str(x.get('userRatingCount',0))+')' for x in r[:6]));time.sleep(2)
