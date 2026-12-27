# The pictures for the "Back to the Moon" opening: the shape of Shackleton crater and where its shadows fall.
# Needs LDEM_875S_20M.IMG (NASA LRO LOLA, PDS Geosciences Node, lrolol_1xxx/data/lola_gdr/polar/img/), 115 MB,
# not kept in the repository.   python3 scripts/data/build-shackleton.py FOLDER_WITH_THE_IMG
import numpy as np, math, sys, os
from PIL import Image
d=os.path.join(sys.argv[1],'')
out=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','public','img','learn','')
h=np.memmap(d+'ldem_875s_20m.img',dtype='<i2',mode='r',shape=(7584,7584)).astype(np.float32)*0.5
# 100 m cells
S=5; n=7584//S; z=h[:n*S,:n*S].reshape(n,S,n,S).mean((1,3))
cell=100.0; c=(7584/2-0.5-(S-1)/2)/S
yy,xx=np.mgrid[0:n,0:n].astype(np.float32)
z=z-(((xx-c)**2+(yy-c)**2)*cell*cell)/(2*1737400.0)   # heights above the plane that touches the pole
# Shackleton: 89.67 S, 129 E
r=(90-89.67)*math.pi/180*1737400; lon=math.radians(129)
cx=c+r*math.sin(lon)/cell; cy=c-r*math.cos(lon)/cell
M=150; x0,y0=int(round(cx))-M, int(round(cy))-M; N=2*M
base=z[y0:y0+N,x0:x0+N]
lim=math.tan(math.radians(1.54+0.266))
AZ=36
masks=[]
gy,gx=np.mgrid[y0:y0+N,x0:x0+N].astype(np.float32)
for a in range(AZ):
    L=math.radians(a*10)                       # longitude under the Sun
    dx,dy=math.sin(L),-math.cos(L)             # towards the Sun on the grid
    dark=np.zeros((N,N),bool); ray=base.copy()
    for k in range(1,720):
        px=np.clip(gx+dx*k,0,n-1.001); py=np.clip(gy+dy*k,0,n-1.001)
        ix=px.astype(np.int32); iy=py.astype(np.int32); fx=px-ix; fy=py-iy
        v=(z[iy,ix]*(1-fx)+z[iy,ix+1]*fx)*(1-fy)+(z[iy+1,ix]*(1-fx)+z[iy+1,ix+1]*fx)*fy
        dark|= (v-base) > lim*k*cell
    masks.append(dark)
m=np.stack(masks)
never=m.all(0)
yc,xc=np.mgrid[0:N,0:N]; rad=np.hypot(xc-(cx-x0),yc-(cy-y0))*0.1
floor=rad<3.3
print('centre h',base[int(cy-y0),int(cx-x0)],'rim max',base[(rad>9)&(rad<12)].max(),'rim mean',base[(rad>10)&(rad<11)].mean(), 'floor mean',base[floor].mean())
print('floor never lit',never[floor].mean(),'whole never lit',never.mean())
# shape picture: soft shading from the north-west, only to show the ground's form
gyv,gxv=np.gradient(base,cell)
nx,ny,nz=-gxv,-gyv,np.ones_like(base); ln=np.sqrt(nx*nx+ny*ny+1)
l=np.array([-0.6,-0.6,0.53]); l/=np.linalg.norm(l)
sh=np.clip((nx*l[0]+ny*l[1]+nz*l[2])/ln,0,1)
relief=(40+200*sh).astype(np.uint8)
sheet=Image.new('1',(N*6,N*6),0)
for a in range(AZ): sheet.paste(Image.fromarray(m[a]), ((a%6)*N,(a//6)*N))
Image.fromarray(relief,'L').save(out+'shackleton-relief.webp',quality=82,method=6)
sheet.save(out+'shackleton-shadows.png',optimize=True)
still=relief.copy(); still[m[2]]=0   # the direction with most ground lit, where the control starts
Image.fromarray(still,'L').save(out+'shackleton-still.webp',quality=82,method=6)
print('lit share per direction',[round(float(1-m[a].mean()),3) for a in range(AZ)])
