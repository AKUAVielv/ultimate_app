from pal import *
from concurrent.futures import ProcessPoolExecutor as PX
SUB=[0,2,3,5,7-1,8,9] # red yellow green blue purple brown grey
LI={'track':'#ffffff'}
def job(a):
 k,mode=a
 if k in T:
  n,card,c,nm=T[k];c=c.split();dark=mode=='d'
  if not dark:
   c=[tohex(min(x[0]-.1,.66 if i==2 else .62),x[1]*1.02,x[2]) for i,x in enumerate(map(lch,c))];card='#ffffff'
 else:
  n,card,h,cm,mx,dl=Q[k];c=[]
  for i,b in enumerate(BASE):
   L,C,H=lch(b);L+=dl;C*=cm
   a1,b1=C*math.cos(math.radians(H)),C*math.sin(math.radians(H));a1+=mx*.35*math.cos(math.radians(h));b1+=mx*.35*math.sin(math.radians(h))
   c.append(tohex(L,math.hypot(a1,b1),math.degrees(math.atan2(b1,a1))))
  dark=dl>-.05
 best=max((tune(c,card,SUB,s,rng=(.1,.016,9)) for s in(1,2,3)),key=lambda h:(lambda q:min(q[0],13)+min(q[1],7)+min(q[3],9))(score(h,card,SUB)))
 return k,mode,n,card,best,[round(x,1) for x in score(best,card,SUB)]
J=[(k,m) for k in T for m in'dl']+[(k,'d') for k in Q]
if __name__=='__main__':
 O={}
 with PX() as ex:
  for k,m,n,card,b,sc in ex.map(job,J):O[k+m]=dict(n=n,card=card,c=b,s=sc);print(k,m,' '.join(b),'all',sc[:2],'exp',sc[2:4],'con',sc[4])
 json.dump(O,open('out.json','w'))
