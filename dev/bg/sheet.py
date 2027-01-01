import sys,json,subprocess
from PIL import Image,ImageDraw,ImageFont
V,out,cols=sys.argv[1],sys.argv[2],int(sys.argv[3]);T=sys.argv[4].split(',')
N=json.loads(subprocess.check_output(['node','-e',"const B=require('/home/claude/bg/bg.js');console.log(JSON.stringify(Object.fromEntries(Object.entries(B).map(([k,v])=>[k,Object.keys(v)]))))"]))
G=dict(track='Racing',raptor='Hawk',darkroom='Darkroom',vital='Vitality',workshop='Robotics',mission='Space',night='Vinyl',pixel='Prehistoric',tide='Tide',ember='Ember',moss='Moss',plum='Plum',graphite='Graphite',paper='Paper',sand='Sand',ice='Ice')
F=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',24);f=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',20)
g=[]
for t in T:
  g.append((t,0,Image.open(f'{V}_{t}_0.png')))
  for i in range(1,len(N[t])+1):g+=[(t,-i,Image.open(f'b_{t}_{i}.png')),(t,i,Image.open(f'{V}_{t}_{i}.png'))]
w,h=390,844;R=-(-len(g)//cols);o=Image.new('RGB',(cols*(w+24)+24,R*(h+74)+20),'#e9e9ec');d=ImageDraw.Draw(o)
for k,(t,i,m) in enumerate(g):
  x=24+k%cols*(w+24);y=64+k//cols*(h+74);o.paste(m.convert('RGB').resize((w,h)),(x,y));a=abs(i);d.text((x,y-52),G[t] if i==0 else ('AB'[a-1]+' · ' if len(N[t])>1 else '')+N[t][a-1],font=F,fill='#111');d.text((x,y-24),'now' if i==0 else 'the design' if i<0 else 'behind the app',font=f,fill='#777')
o.save(out);print(o.size)
