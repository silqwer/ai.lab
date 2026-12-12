from PIL import Image
import numpy as np, sys
src=sys.argv[1]; outdir=sys.argv[2]
im=np.array(Image.open(src).convert('RGB')).astype(float)
def region(cand):
    m=np.zeros_like(cand); m[0,:]=cand[0,:]; m[-1,:]=cand[-1,:]; m[:,0]=cand[:,0]; m[:,-1]=cand[:,-1]
    while True:
        d=m.copy(); d[1:]|=m[:-1]; d[:-1]|=m[1:]; d[:,1:]|=m[:,:-1]; d[:,:-1]|=m[:,1:]
        d&=cand
        if (d==m).all(): return m
        m=d
def colorize(x0,x1,name,shoe_y=715,pants=(555,745)):
    c=im[40:810,x0:x1].copy(); v=c.mean(axis=2)
    bg=region(np.abs(v-237)<=5)
    out=c.copy(); yy=np.arange(c.shape[0])[:,None]+40+0*v
    skin=np.array([250,212,186]); denim=np.array([92,112,148])
    k=v/255
    s=(~bg)&(v>=165)&(yy<shoe_y); out[s]=skin*k[s][:,None]
    p=(~bg)&(v>=95)&(v<165)&(yy>=pants[0])&(yy<pants[1]); out[p]=denim*(v[p]/130)[:,None]
    out[bg]=255
    Image.fromarray(np.clip(out,0,255).astype(np.uint8)).save(f'{outdir}/{name}')
colorize(60,480,'front_color.png'); colorize(560,900,'side_color.png'); colorize(980,1420,'back_color.png')
