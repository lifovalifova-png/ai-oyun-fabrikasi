import sys, os, glob, subprocess, shutil
sys.path.insert(0,'/home/claude/kapak')
import numpy as np
from PIL import Image
import kapak_yap as K
G=Image.open('/mnt/user-data/uploads/7dfb5555-image.jpg').convert('RGB'); GW,GH=G.size; print(G.size)
def golge(im,ust=0,alt=.42,k=.72):
    a=np.asarray(im,np.float32); h=a.shape[0]; y=np.arange(h)/h; f=1-np.clip((y-(1-alt))/alt,0,1)**1.2*k
    if ust: f-=np.clip(1-y/ust,0,1)**1.5*k
    return Image.fromarray((a*f[:,None,None]).clip(0,255).astype(np.uint8))
# kapak: kahraman + dev dalga, başlık altta
w=int(GH*1.26); x0=int(GW*.17); kap=golge(G.crop((x0,0,x0+w,GH)).resize((1260,1000),Image.LANCZOS)).convert('RGBA')
K.golgeli_yazi(kap,(630,800),'EBB & SIEGE',196,kalin=14); K.golgeli_yazi(kap,(630,930),'The tide fights back',74,kalin=8)
kap=kap.convert('RGB'); kap.save('kapak_1260x1000.png'); kap.resize((630,500),Image.LANCZOS).save('kapak_630x500.png')
# afiş 1200x300
h=int(GW/4); y0=int(GH*.13); af=G.crop((0,y0,GW,y0+h)).resize((1200,300),Image.LANCZOS)
af=golge(af,alt=.6,k=.6).convert('RGBA'); K.golgeli_yazi(af,(905,130),'EBB & SIEGE',94,kalin=9); K.golgeli_yazi(af,(905,215),'Tower defense where the tide fights back',28,kalin=4); af.convert('RGB').save('afis_1200x300.png')
F=sorted(glob.glob('f/*.jpg'))
def ters(p):   # renkleri dönen darbe karesini GIF'e alma: çimen mor olur
    r,g,b=np.asarray(Image.open(p).resize((32,18))).reshape(-1,3).mean(0); return b>g+4 and True
gece=[i for i,p in enumerate(F) if 30<=i<86 and ters(p) or i>104 and ters(p)]; print('atlanan',gece)
def dizi(aralik): return [i for i in aralik if i not in gece]
def gif(ad,kare,boy,fps,renk,titreme):
    d='g_'+ad; shutil.rmtree(d,ignore_errors=True); os.makedirs(d)
    for n,im in enumerate(kare): im.save(f'{d}/{n:03d}.png')
    subprocess.run(['ffmpeg','-v','error','-y','-framerate',str(fps),'-i',f'{d}/%03d.png','-filter_complex',f'split[a][b];[a]palettegen=max_colors={renk}:stats_mode=full[p];[b][p]paletteuse=dither={titreme}:diff_mode=rectangle',ad+'.gif'],check=True); print(ad,len(kare),round(os.path.getsize(ad+'.gif')/1e6,2),'MB')
def kk(i):     # kapak kırpımı: kahraman ortada
    im=Image.open(F[i]).convert('RGB'); W,H=im.size
    if i<30: x=W-int(H*1.26)
    elif 85<=i<105: x=int(W*.10)
    else: x=int((W-H*1.26)/2)
    return im.crop((x,0,x+int(H*1.26),H)).resize((630,500),Image.LANCZOS)
ks=kap.resize((630,500),Image.LANCZOS)
kare=[ks]*14+[kk(i) for i in dizi(range(9,24,3))]+[kk(i) for i in dizi(range(50,74,2))]+[kk(i) for i in dizi(range(107,120,2))]
gif('kapak_hareketli',kare,None,8,96,'bayer:bayer_scale=4')
s=lambda i:Image.open(F[i]).convert('RGB').resize((640,360),Image.LANCZOS)
sayfa=[s(i) for i in [1,3,5]+dizi(range(8,26,2))+dizi(range(34,84,2))+dizi(range(86,104,3))+dizi(range(105,121,2))]
gif('oynanis_goz',sayfa,None,8,96,'bayer:bayer_scale=4')
# ekran görüntüleri
i=[j for j in range(62,72) if j not in gece]
os.makedirs('itch',exist_ok=True)
def ss(src,ad): Image.open(src).convert('RGB').resize((1920,1080),Image.LANCZOS).save('itch/'+ad,quality=90)
ss('ss/gunduz.png','ss1_day.jpg'); ss(F[13],'ss3_wardens_eye.jpg'); ss(F[92],'ss5_tidal_strike.jpg'); ss('ss/gece.png','ss4_night.jpg'); ss('ss/firtina.png','ss6_storm.jpg')
t=Image.new('RGB',(5*480,4*270))
for n,j in enumerate(range(48,68)): t.paste(Image.open(F[j]).resize((480,270)),((n%5)*480,(n//5)*270))
t.save('sec.jpg')
