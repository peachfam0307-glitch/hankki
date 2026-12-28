# 감사·새해 인사 릴스 — 장면 그림을 «그림 그대로» 살짝 움직인 낱장 (힉스 움직임은 꼬비 얼굴이 뭉개져 안 씀 · 2026-12-28)
import cv2, numpy as np, os, sys
OUT='/tmp/claude-0/감사-작업/바탕'; os.makedirs(OUT,exist_ok=True); FPS=24
W,H=1080,1920; 읽=lambda f:cv2.resize(cv2.imread('장면그림/'+f,cv2.IMREAD_UNCHANGED),(W,H),interpolation=cv2.INTER_LANCZOS4)
s=W/752; gx,gy=np.meshgrid(np.arange(W,dtype=np.float32),np.arange(H,dtype=np.float32))
A,Z,B,C=읽('인사-빈자리.png'),읽('꼬비만.png'),읽('큰절-빈자리.png'),읽('카롱잠.png')
def 창(x0,x1,위,발,번=16):
    f=lambda v,a,b:1/(1+np.exp(-(v-a)/(번/4)))*1/(1+np.exp((v-b)/(번/4)))
    return f(gx,x0*s,x1*s)*f(gy,위*s,발*s+6)
def 변형(im,목록):
    dx=np.zeros((H,W),np.float32); dy=dx.copy()
    for (w,발,키,기,눌) in 목록:            # 기 = 머리 쪽이 옆으로 가는 px · 눌 = 머리 쪽이 아래로 가는 px
        k=np.clip((발*s-gy)/(키*s),0,1.15); dx+=w*k*k*기; dy+=w*k*눌
    return cv2.remap(im,gx-dx.astype(np.float32),gy-dy.astype(np.float32),cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE)
A창=dict(카=창(30,176,880,1182),펭=창(164,307,935,1182),곰=창(284,466,795,1182),뾰=창(552,745,872,1182))
B창=dict(카=창(12,184,905,1130),펭=창(178,314,940,1130),곰=창(304,498,870,1132),뾰=창(500,745,895,1130))
C창=dict(카=창(84,425,920,1230),펭=창(440,672,845,1215))
def 겹(im,z,dy,돌=0,누=1):
    cx,by=503*s,1179*s; M=cv2.getRotationMatrix2D((cx,by),돌,1); M[1,2]+=dy
    q=cv2.warpAffine(z,M,(W,H),flags=cv2.INTER_CUBIC); a=q[...,3:]/255.; h=min(1,-dy/40)
    g=np.exp(-(((gx-cx)/(46*(1-.25*h)))**2+((gy-by+2)/9)**2)**2)[...,None]*.6*(1-.35*h)
    im=im*(1-g)+np.array([225,188,184])*g; return im*(1-a)+q[...,:3]*a
이즈=lambda v:(lambda t:t*t*(3-2*t))(min(1,max(0,v)))
def 장면A(u,곰목록=None,뛰=True):
    im=변형(A,[(A창['카'],1180,300,2*np.sin(u*1.7),1.5*np.sin(u*2.2)),(A창['펭'],1180,235,0,1.6*np.sin(u*2.4+1)),곰목록 or (A창['곰'],1178,375,3*np.sin(u*2),7*abs(np.sin(u*3.1))*(u<1.6)),(A창['뾰'],1180,300,9*np.sin(u*3.2),1.5*np.sin(u*3))]).astype(np.float32)
    p=(u*1.9)%1; dy=-34*4*p*(1-p) if 뛰 else 0
    return 겹(im,Z,dy,4*np.sin(u*6))
def 확(im,cx,cy,z):
    M=np.float32([[z,0,W/2-cx*z],[0,z,H*.6-cy*z]]); M[0,2]=min(0,max(W-W*z,M[0,2])); M[1,2]=min(0,max(H-H*z,M[1,2])); return cv2.warpAffine(im.astype(np.float32),M,(W,H),flags=cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE)
def 장면G(u):                                            # 꼬르곰이 꾸벅
    꾸=이즈((u-.7)/.4)*(1-이즈((u-1.6)/.45)); im=장면A(u,(A창['곰'],1178,375,0,11*꾸),False); return 확(im,375*s,1010*s,1.0+.36*이즈(u/.6)+.05*꾸)
def 장면B(u):
    내=이즈(u/.55); im=변형(B,[(B창[k],1128,{'카':205,'펭':175,'곰':245,'뾰':220}[k],0,-13*(1-내)+3*np.sin(u*2.5+i)) for i,k in enumerate(B창)])
    # 꼬비가 앞으로 데구르르 → 앉아서 손 모으고 방긋
    v=min(1,max(0,(u-.5)/1.5)); v=1-(1-v)**2; x=860-560*v; 돌=-720*v; 발y=1735; 높=172; 통통=-abs(np.sin(v*np.pi*4))*16-(26*abs(np.sin((u-2.1)*7)) if u>2.1 else 0)
    M=cv2.getRotationMatrix2D((503*s,1120*s),-돌 if False else 돌*-1,1); M[0,2]+=x-503*s; M[1,2]+=발y-높/2-1120*s+통통
    q=cv2.warpAffine(Z,M,(W,H),flags=cv2.INTER_CUBIC); al=q[...,3:]/255.
    g=np.exp(-(((gx-x)/58)**2+((gy-발y-4)/11)**2)**2)[...,None]*.55; im=im*(1-g)+np.array([225,188,184])*g; return im*(1-al)+q[...,:3]*al
def 장면C(u):
    콕=sum(np.exp(-((u-t)/.09)**2) for t in (.9,1.25,1.9)); im=변형(C,[(C창['카'],1225,290,0,5*np.sin(u*2.6)),(C창['펭'],1212,360,-9*콕,1.5*np.sin(u*2))])
    cx,cy=130*s,1140*s; z=1+.2*np.sin(u*2.6); w=np.clip(1.5-np.hypot(gx-cx,gy-cy)/(40*s),0,1); w=(w*w*(3-2*w)).astype(np.float32)   # 콧방울
    k=1-w+w/z; return cv2.remap(im,(cx+(gx-cx)*k).astype(np.float32),(cy+(gy-cy)*k).astype(np.float32),cv2.INTER_CUBIC)
칸=[('A',0,3,장면A),('G',7.0,9.6,장면G),('B',9.6,13,장면B),('C',13,15.5,장면C),('E',15.5,18.6,장면A)]
고=[float(x) for x in sys.argv[1].split(',')] if len(sys.argv)>1 else None
def 하나(i):
    t=i/FPS
    for n,a,b,f in 칸:
        if a<=t<b: cv2.imwrite(f'{OUT}/{i:04d}.jpg',f(t-a).clip(0,255).astype(np.uint8),[1,94]); return
if __name__=='__main__':
    cv2.setNumThreads(1); from multiprocessing import Pool
    쪽=[round(x*FPS) for x in 고] if 고 else [i for i in range(round(18.6*FPS)) if not 3*FPS<=i<round(7.0*FPS)]
    with Pool(4) as p: p.map(하나,쪽)
    print(len(쪽),'장')
