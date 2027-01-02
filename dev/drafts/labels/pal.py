import math,random,json,itertools
FAM=['red','orange','yellow','green','teal','blue','purple','pink','brown','grey']
T={ # theme:(card, bright card, [colours], [names])
'track':('Racing','#111827','#ff4d4d #ff8a2b #ffd23f #35c46a #25c9c3 #3d8bff #b45cff #ff8fd0 #b07a52 #96a1b5','Soft tyre|Papaya|Yellow flag|Inter tyre|Pit wall teal|Wet tyre|Purple sector|Livery pink|Gravel trap|Tarmac'),
'raptor':('Hawk','#25303c','#d9604c #e08a3a #e9c25a #86a85a #4fb0a8 #6fa8dc #a58bd0 #e3a3b6 #a67c58 #a3a9b0','Rufous tail|Talon|Hawk eye|Pine|Mountain lake|Open sky|Dusk|Dawn|Feather|Mist'),
'darkroom':('Darkroom','#1e1515','#e8483c #ec8b3a #f2cb5e #7fae6a #4fb5ab #4a86c5 #a06fc0 #efa6b0 #a9744f #b0a09c','Safelight|Film base|Filter yellow|Filter green|Coated lens|Cyanotype|Selenium|Faded print|Sepia|Silver'),
'vital':('Vitality','#0e2a2d','#ff5f6e #ff9c54 #f5d35c #4fdc8a #27c2c9 #4a9bff #a98bff #f9a8d2 #b98a66 #8fb0aa','Artery|Vitamin C|Plasma|Heart trace|Scrubs|Vein|Gram stain|Tissue|Iodine|Steel'),
'workshop':('Robotics','#143766','#ff6b62 #ff9b45 #ffd24a #5fd68a #3fd0d6 #62b4ff #b79bff #ffaad4 #c9915f #a9bbd3','Stop button|Robot arm|Hazard tape|Circuit board|Coolant|Blueprint|UV light|Jumper wire|Copper|Aluminium'),
'mission':('Space','#101a35','#ff5e57 #ff9642 #ffd76a #5fd39a #45c8dc #5b9bff #a27bff #f79ad0 #b98e68 #9aa5c4','Mars|Booster flame|Sunlight|Aurora|Uranus|Neptune|Nebula|Star nursery|Jupiter|Moon'),
'night':('Vinyl','#27133c','#ff4f6d #ff934f #ffe14d #45e89a #4fe3ff #4f8dff #b26bff #ff8fd8 #b5836d #a99ab8','Peak light|Sunset|Neon yellow|Equalizer|Laser|Midnight|Ultraviolet|Hot pink|Walnut|Groove'),
'pixel':('Prehistoric','#183326','#e5533d #f2953a #f4d35e #7bc74d #3fb8a0 #5a9fd6 #a37fcf #f2a8b3 #a9784f #a8ad9a','Lava|Amber|Sunrise|Fern|Lagoon|Open sea|Orchid|Blossom|Mud|Fossil')}
# quiet themes: one shared set, tuned to each theme's own tone
Q={'tide':('Tide','#15272e',195,.82,.06,0),'ember':('Ember','#231915',45,.9,.1,0),'moss':('Moss','#182217',130,.78,.1,0),'plum':('Plum','#24172c',330,.85,.1,0.02),'graphite':('Graphite','#1c1d1f',260,.72,.0,0),'paper':('Paper','#ffffff',265,.9,.0,-.13),'sand':('Sand','#fbf6ee',60,.78,.12,-.15),'ice':('Ice','#ffffff',220,.8,.1,-.13)}
BASE='#f25c5c #f0914a #f0cb55 #62bd72 #3dbdb8 #5596ee #a283ea #f0a0c8 #b0835f #9aa3ad'.split()
def s2l(c):return c/12.92 if c<=.04045 else ((c+.055)/1.055)**2.4
def l2s(c):return 12.92*c if c<=.0031308 else 1.055*c**(1/2.4)-.055
def rgb(h):return[s2l(int(h[i:i+2],16)/255) for i in(1,3,5)]
def lab(r):
 a,b,c=r;l=(.4122214708*a+.5363325363*b+.0514459929*c);m=(.2119034982*a+.6806995451*b+.1073969566*c);s=(.0883024619*a+.2817188376*b+.6299787005*c);l,m,s=[math.copysign(abs(x)**(1/3),x) for x in(l,m,s)]
 return(.2104542553*l+.793617785*m-.0040720468*s,1.9779984951*l-2.428592205*m+.4505937099*s,.0259040371*l+.7827717662*m-.808675766*s)
def unlab(L,a,b):
 l=(L+.3963377774*a+.2158037573*b)**3;m=(L-.1055613458*a-.0638541728*b)**3;s=(L-.0894841775*a-1.291485548*b)**3
 return[4.0767416621*l-3.3077115913*m+.2309699292*s,-1.2684380046*l+2.6097574011*m-.3413193965*s,-.0041960863*l-.7034186147*m+1.707614701*s]
def lch(h):L,a,b=lab(rgb(h));return[L,math.hypot(a,b),math.degrees(math.atan2(b,a))%360]
def tohex(L,C,H):
 while 1:
  r=unlab(L,C*math.cos(math.radians(H)),C*math.sin(math.radians(H)))
  if all(-.0005<=x<=1.0005 for x in r):return'#'+''.join('%02x'%round(255*l2s(min(1,max(0,x)))) for x in r)
  C*=.97
D=[[.367322,.860646,-.227968],[.280085,.672501,.047413],[-.01182,.04294,.968881]];P=[[.152286,1.052583,-.204868],[.114503,.786281,.099216],[-.003882,-.048116,1.051998]]
ap=lambda M,r:[sum(M[i][j]*r[j] for j in range(3)) for i in range(3)]
def views(h):r=rgb(h);return lab(r),lab(ap(D,r)),lab(ap(P,r))
dist=lambda a,b:100*math.dist(a,b)
lum=lambda h:sum(k*x for k,x in zip((.2126,.7152,.0722),rgb(h)))
def con(a,b):x,y=sorted((lum(a),lum(b)));return(y+.05)/(x+.05)
EXP=None
def score(cs,card,sub):
 V=[views(c) for c in cs];n=99;c=99;ns=99;cv=99
 for i,j in itertools.combinations(range(10),2):
  a=dist(V[i][0],V[j][0]);b=min(dist(V[i][1],V[j][1]),dist(V[i][2],V[j][2]));n=min(n,a);c=min(c,b)
  if i in sub and j in sub:ns=min(ns,a);cv=min(cv,b)
 k=min(con(x,card) for x in cs);return n,c,ns,cv,k
def tune(cs,card,sub,seed,rng=(.07,.035,9),need=3.0,it=2500):
 R=random.Random(seed);o=[lch(c) for c in cs];cur=[x[:] for x in o]
 def val(p):
  h=[tohex(*q) for q in p];n,c,ns,cv,k=score(h,card,sub);mv=sum(abs(a[0]-b[0])/rng[0]+abs(a[2]-b[2])/rng[2] for a,b in zip(p,o))/20
  return min(n,15)+1.1*min(c,7)+.5*min(ns,17)+1.2*min(cv,9)-30*max(0,need+.1-k)-1.2*mv,h
 best,bh=val(cur)
 for _ in range(it):
  q=[x[:] for x in cur];i=R.randrange(10);x=q[i]
  x[0]=min(o[i][0]+rng[0],max(o[i][0]-rng[0],x[0]+R.gauss(0,.025)));x[1]=max(.01,min(o[i][1]+rng[1],max(o[i][1]-rng[1],x[1]+R.gauss(0,.012))));d=((x[2]+R.gauss(0,3)-o[i][2]+180)%360)-180;x[2]=(o[i][2]+max(-rng[2],min(rng[2],d)))%360
  v,h=val(q)
  if v>best:best,bh,cur=v,h,q
 return bh
if __name__=='__main__':
 core=[0,2,5,6,9];res={}
 # which two families complete the seven expense labels best
 for a in itertools.combinations([1,3,4,7,8],2):
  s=core+list(a);m=[score(v[2].split(),v[1],s) for v in T.values()];res[a]=(min(x[3] for x in m),sum(x[3] for x in m)/8,min(x[2] for x in m))
 for a,v in sorted(res.items(),key=lambda q:-q[1][1]):print([FAM[i] for i in a],[round(x,1) for x in v])
