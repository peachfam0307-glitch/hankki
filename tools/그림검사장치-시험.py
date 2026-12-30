import json,subprocess,re,hashlib,time,unicodedata
G='/home/user/hankki/.claude/hooks/food-prompt-guard.py';M=['0e40c51f-0ac3-4c5a-8737-b46afe549397','2aecad3f-bd07-416f-9c1c-d2bcd414b334']
S='/tmp/claude-0/-home-user-hankki/2414fcda-d05a-5b79-84dc-8c748bfda84b/scratchpad/';F='/tmp/그림뽑기-발급.txt'
def P(f): return json.loads('{'+open(S+f,encoding='utf8').read().strip().rstrip(',')+'}')['prompt']
def 돌(p,발급=True):
    원=open(F,encoding='utf8').read()
    try:
        if 발급:open(F,'a',encoding='utf8').write(json.dumps({'때':int(time.time()*1000),'id':'장치시험','해시':hashlib.sha1(re.sub(r'\s+',' ',unicodedata.normalize('NFC',p)).strip().encode()).hexdigest(),'참고':sorted(M)},ensure_ascii=False)+'\n')
        i={'tool_name':'mcp__Higgsfield__generate_image','tool_input':{'params':{'model':'gpt_image_2_6','prompt':p,'medias':[{'value':m,'role':'image_references'} for m in M]}}}
        r=subprocess.run(['python3',G],input=json.dumps(i),capture_output=True,text=True)
    finally:open(F,'w',encoding='utf8').write(원)
    return r.returncode,(re.findall(r'빠짐: (.*)',r.stderr) or [r.stderr[-150:]])[0][:110]
a,b=P('윤1.txt'),P('윤2.txt')
def 빼(p,x): assert x in p,x; return ''.join(p.split(x))
T=[('제육 그대로',a,1,0),('솥밥 그대로',b,1,0),('도구 발급 아님',a+' x',0,2),('밥 윤기 뺌',빼(b,'The rice is moist and glossy, freshly cooked, with a thin natural shine so the light glides over it, '),1,2),('고기 윤기 뺌',빼(a,'have a natural moist sheen from their own juices, oil and sauce, '),1,2),('깨 문장 뺌',빼(a,', no sesame seeds'),1,2),('붙은 밥알',b+' grains sticking together.',1,2),('면인데 집은 문장 없음','thick black bean noodles in a bowl'.join(a.split('Korean spicy stir-fried pork')),1,2),('모르는 틀','A photo of Korean pork soup in a bowl.',1,2)]
for n,p,i,w in T:
    c,m=돌(p,bool(i));print('✅' if c==w else '⛔ 틀림',n,c,m if c else '')
