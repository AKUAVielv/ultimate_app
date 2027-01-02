import asyncio,re,sys,os
from PIL import Image,ImageDraw,ImageFont
os.chdir('/home/claude/test');sys.path.insert(0,'.')
from audit import *
async def main():
 src=open('/home/claude/planner/index.html').read();J=open('/home/claude/bg/bg.js').read();head=J[:J.index('const BG={')].split('\n',1)[1]
 D=open('/home/claude/pre/dark.js').read()
 async with async_playwright() as p:
  b=await p.chromium.launch();ctx,pg,e=await newpage(b,'phC','en','darkroom','n');R=[];await pg.add_script_tag(content='(()=>{'+head+D+'})()')
  for _ in range(4):
   await pg.evaluate("(()=>{const q=Object.keys(__store).find(k=>k.endsWith('/meta')),M=JSON.parse(JSON.stringify(__store[q]));Object.assign(M,{theme:'darkroom',mood:'night',glass:true,real:true});M.bgd={darkroom:'a'};return claude.use('db').then(x=>x.doc(q).set(M))})()");await pg.wait_for_timeout(600)
  N=[None]+list(await pg.evaluate("Object.keys(DK)"))
  for n in N:
   if n:await pg.evaluate("n=>{const c=document.querySelector('#bgl canvas'),i=new Image();return new Promise(r=>{i.onload=()=>{const x=c.getContext('2d');x.clearRect(0,0,c.width,c.height);x.drawImage(i,0,0,c.width,c.height);r()};i.onerror=()=>r('bad');i.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(DK[n](innerWidth,innerHeight))})}",n)
   st=await pg.add_style_tag(content='#app,#tabs,#fab,#sync{visibility:hidden!important}');await pg.wait_for_timeout(300);f1=f'/home/claude/pre/k{N.index(n)}a.png';await pg.screenshot(path=f1);await st.evaluate('e=>e.remove()');await pg.evaluate("document.querySelector('#tabs [data-v=goals]').click()");await pg.wait_for_timeout(500);await pg.screenshot(path=f1.replace('a.png','b.png'));R.append((n or 'Contact sheet (now)',f1))
  await b.close()
 F=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',22);o=Image.new('RGB',(5*410+20,2*844+90),'#e9e9ec');d=ImageDraw.Draw(o)
 for i,(n,x) in enumerate(R):
  d.text((20+i*410,18),('' if not i else str(i)+' · ')+n,font=F,fill='#111')
  for k,s in enumerate('ab'):o.paste(Image.open(x.replace('a.png',s+'.png')).convert('RGB').resize((390,844)),(20+i*410,56+k*856))
 o.save('/home/claude/darkroom-proposals.png')
asyncio.run(main())
