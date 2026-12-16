import sys, cv2, numpy as np
from PIL import Image
def cut(src, out_png, out_webp=None):
    im=np.array(Image.open(src).convert('RGB'))
    h,w=im.shape[:2]
    # 흰 바탕 = 테두리에서 번지는 밝고 무채색인 칸
    f=im.astype(np.int16); mx=f.max(2); mn=f.min(2)
    bgish=((mn>=int(sys.argv[4]) if len(sys.argv)>4 else mn>=232)&(mx-mn<=(int(sys.argv[5]) if len(sys.argv)>5 else 14))).astype(np.uint8)
    n,lab=cv2.connectedComponents(bgish,connectivity=4)
    edge=set(np.unique(np.r_[lab[0],lab[-1],lab[:,0],lab[:,-1]]))-{0}
    bg=np.isin(lab,list(edge))
    fg=(~bg).astype(np.uint8)
    # 가장 큰 덩어리만(떨어진 부스러기 제거) + 구멍 메움
    n,lab,st,_=cv2.connectedComponentsWithStats(fg,connectivity=8)
    big=1+np.argmax(st[1:,4]); fg=(lab==big).astype(np.uint8)
    cnts,_=cv2.findContours(fg,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE)
    hull=cv2.convexHull(np.vstack(cnts))
    fg=np.zeros_like(fg); cv2.drawContours(fg,[hull],-1,1,-1)
    if len(sys.argv)>6 and sys.argv[6]=='타원':
        pts=np.vstack(cnts).reshape(-1,2); cy=pts[:,1].mean()
        top=pts[pts[:,1]<cy].reshape(-1,1,2).astype(np.int32)
        (ex,ey),(ea,eb),ang=cv2.fitEllipse(top)
        em=np.zeros_like(fg); cv2.ellipse(em,((ex,ey),(ea,eb),ang),1,-1); fg=fg&em
    if len(sys.argv)>6 and sys.argv[6]=='금테':
        # 금테 = 노란끼 픽셀(R>G>B · B가 확 낮음) 중 바깥 고리 → 타원 맞춤 → 그 타원이 곧 접시
        R,G,Bc=f[...,0],f[...,1],f[...,2]
        gold=((R-Bc)>=45)&(R>=G)&(G>Bc)&(R>=140)
        cy0,cx0=np.array(np.where(fg>0)).mean(1)
        ys,xs=np.where(gold); d=np.hypot((xs-cx0)/w,(ys-cy0)/h)
        keep=d>=np.percentile(d,88) if len(d) else d>0
        if len(sys.argv)>7: keep=keep&(ys<cy0+float(sys.argv[7])*h)
        pts=np.c_[xs[keep],ys[keep]].reshape(-1,1,2).astype(np.int32)
        el=cv2.fitEllipse(pts); (ex,ey),(ea,eb),ang=el
        em=np.zeros_like(fg); cv2.ellipse(em,((ex,ey),(ea+2,eb+2),ang),1,-1); fg=em
    if len(sys.argv)>6 and sys.argv[6]=='분홍':
        # 분홍 접시 = R이 B보다 확실히 큰 칸(그림자 회색은 R≈B) → 제일 큰 덩어리 → 타원
        pd=int(sys.argv[7]) if len(sys.argv)>7 else 10
        pink=(((f[...,0]-f[...,2])>=pd)&(mn>=150)&(fg>0)).astype(np.uint8)
        k,lb,st2,_=cv2.connectedComponentsWithStats(pink,connectivity=8)
        bg2=(lb==1+np.argmax(st2[1:,4])).astype(np.uint8)
        c2,_=cv2.findContours(bg2,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE)
        el=cv2.fitEllipse(np.vstack(c2)); (ex,ey),(ea,eb),ang=el
        em=np.zeros_like(fg); cv2.ellipse(em,((ex,ey),(ea+2,eb+2),ang),1,-1); fg=em
    fg=cv2.morphologyEx(fg,cv2.MORPH_OPEN,np.ones((3,3),np.uint8))
    # 톱니 없애기: 윤곽을 크게 흐린 뒤 다시 잘라 매끈하게 → 1px 안으로 → 가장자리만 부드럽게
    m=cv2.GaussianBlur((fg*255).astype(np.uint8),(21,21),0); fg=(m>=128).astype(np.uint8)
    fg=cv2.erode(fg,np.ones((3,3),np.uint8))
    a=cv2.GaussianBlur((fg*255).astype(np.uint8),(5,5),0)
    ys,xs=np.where(fg>0); p=6
    y0,y1,x0,x1=max(ys.min()-p,0),min(ys.max()+p,h),max(xs.min()-p,0),min(xs.max()+p,w)
    rgba=np.dstack([im,a])[y0:y1,x0:x1]
    o=Image.fromarray(rgba,'RGBA'); W=620; o=o.resize((W,round(o.height*W/o.width)),Image.LANCZOS)
    o.save(out_png,optimize=True)
    if out_webp: o.save(out_webp,'WEBP',quality=88,method=6)
    return o.size
if __name__=='__main__':
    print(cut(sys.argv[1],sys.argv[2],sys.argv[3] if len(sys.argv)>3 else None))
