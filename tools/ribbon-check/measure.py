import json,numpy as np
from PIL import Image
info=json.load(open('ms/info.json'))
for n,v in info.items():
    A=np.asarray(Image.open(f'ms/{n}-A.png').convert('RGB')).astype(int);B=np.asarray(Image.open(f'ms/{n}-B.png').convert('RGB')).astype(int)
    h,w,_=A.shape;d=(B.min(2)>235)&(np.abs(A-B).sum(2)>90)
    ys,xs=np.where(d);t0,t1=ys.min(),ys.max();cx=int((xs.min()+xs.max())/2)
    # ink of the middle letters only (the text curves): columns within 12% of the centre
    m=d[:,max(0,cx-int(w*.06)):cx+int(w*.06)];yy=np.where(m.any(1))[0];i0,i1=yy.min(),yy.max()
    # band face at the centre column: walk up/down from the ink centre while colour changes gently
    col=A[:,cx];c=(i0+i1)//2
    def walk(step):
        y=c
        while 0<y+step<h and np.abs(col[y+step]-col[y]).sum()<45: y+=step
        return y
    f0,f1=walk(-1),walk(1)
    band=(f0+f1)/2;ink=(i0+i1)/2
    print(f"{n:8s} H={h/2:.0f}px band {f0/2:.1f}-{f1/2:.1f} (mid {band/2:.1f}) ink {i0/2:.1f}-{i1/2:.1f} (mid {ink/2:.1f})  off {(ink-band)/2:+.1f}px = {(ink-band)/h:+.3f} of H  fs={v['fs']} shadow={v['shadow']}")
