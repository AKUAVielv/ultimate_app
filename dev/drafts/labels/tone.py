# the theme's own template: tones of its two colours plus its neutral
from pal import *
import json
from concurrent.futures import ProcessPoolExecutor as PX
TH={ # name, dark card, colour A, colour B, neutral, light?
'track':('Racing','#111827','#ff6b1a','#36a3ff','#93a0b8','Orange and blue'),'raptor':('Hawk','#25303c','#e0a03a','#8fb3cf','#c9c0b2','Amber and sky'),'darkroom':('Darkroom','#1e1515','#e0483d','#f0b25a','#b3a19c','Safelight red and sepia'),'vital':('Vitality','#0e2a2d','#3fd6a0','#5cc8ff','#9dbcb5','Green and cyan'),'workshop':('Robotics','#143766','#ffcf5a','#7fb8ff','#b9c6d8','Yellow and blueprint blue'),'mission':('Space','#101a35','#f2b134','#6aa8ff','#a3adc6','Gold and blue'),'night':('Vinyl','#27133c','#ff5fa8','#4fe3ff','#b6a3c4','Pink and cyan'),'pixel':('Prehistoric','#183326','#f2a03a','#7fd34a','#b5bba6','Amber and fern'),
'tide':('Tide','#15272e','#ff7a59','#4fb7c4','#9fb3b8','Coral and sea'),'ember':('Ember','#231915','#ff6a1a','#f2c58a','#a8968d','Ember and ash'),'moss':('Moss','#182217','#b5e35b','#5fae7a','#a9b5a2','Lime and forest'),'plum':('Plum','#24172c','#f4a3d8','#9b7be8','#b3a5ba','Pink and plum'),'graphite':('Graphite','#1c1d1f','#4f8cff','#9db7e0','#a3a5a8','Blue and grey'),
'paper':('Paper','#ffffff','#2f5bea','#5f7fa8','#7d8087','Ink blue and slate'),'sand':('Sand','#fbf6ee','#c2410c','#a0783a','#85796b','Terracotta and sand'),'ice':('Ice','#ffffff','#0e8fa3','#3f74b8','#6d8290','Ice teal and blue')}
SUB=[0,1,2,4,5,6,8]
def go(a):
 k,md=a;n,card,A,B,N,_=TH[k];lt=md=='l' or k in('paper','sand','ice');card='#ffffff' if md=='l' else card;best=None
 a,b,c=map(lch,(A,B,N));gap=abs((a[2]-b[2]+180)%360-180);w=min(16,max(7,gap/2-4))
 lo,hi=(.3,.68) if lt else (.45,.95)
 for seed in range(4):
  R=random.Random(seed);P=[]
  for f,q in((a,4),(b,4),(c,2)):
   for i in range(q):P.append([lo+(hi-lo)*(i+R.random())/q,min(f[1],.2)*R.uniform(.6,1),f[2]])
  P[0]=[min(hi,max(lo,a[0])),a[1],a[2]];P[4]=[min(hi,max(lo,b[0])),b[1],b[2]]
  F=[a]*4+[b]*4+[c]*2
  def val(P):
   h=[tohex(*p) for p in P];m,cv,ns,ncv,ct=score(h,card,SUB);an=(abs(P[0][0]-a[0])+abs(P[4][0]-b[0]))*(4 if not lt else 1)
   return min(m,14)*1.3+min(cv,7)*.8+min(ns,18)+min(ncv,10)*.6-30*max(0,3.1-ct)-an*4,h
  v,h=val(P)
  for it in range(5000):
   Q=[x[:] for x in P];i=R.randrange(10);x=Q[i];f=F[i];x[0]=min(hi,max(lo,x[0]+R.gauss(0,.05)));x[1]=min(.03 if i>7 else max(f[1],.05)*1.08,max(.004 if i>7 else f[1]*.42,x[1]+R.gauss(0,.02)));d=((x[2]+R.gauss(0,4)-f[2]+180)%360)-180;x[2]=f[2]+max(-w,min(w,d))
   nv,nh=val(Q)
   if nv>v:v,h,P=nv,nh,Q
  if not best or v>best[0]:best=(v,h)
 return k+md,best[1],[round(x,1) for x in score(best[1],card,SUB)]
if __name__=='__main__':
 O={};J=[(k,'d') for k in TH]+[(k,'l') for k in list(TH)[:8]]
 with PX() as ex:
  for k,h,s in ex.map(go,J):O[k]=dict(c=h,s=s);print(k,*h,s)
 json.dump(O,open('tone.json','w'))
