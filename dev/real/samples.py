import asyncio,sys,base64,json
sys.argv=['x'];from audit import *
src=open('styles.py').read();i=src.index('SETD="""')+8;SETD=src[i:src.index('"""',i)].replace("[['a',80,0],['b',80,20],['c',50,35],['d',100,100]]","[['a',100,65]]").replace("{b:20,c:35,d:100}","{a:65}")
R='/home/claude/real/';b64=lambda f:'data:image/png;base64,'+base64.b64encode(open(f,'rb').read()).decode()
ST=[('track','Racing'),('night','Vinyl'),('mission','Space'),('vital','Vitality')];DI=[('darkroom','iris','Darkroom'),('workshop','gear','Robotics'),('raptor','nest','Hawk'),('vital','heart','Vitality'),('night','knob','Vinyl'),('mission','moon','Space')]
async def main():
 async with async_playwright() as p:
  b=await p.chromium.launch();_n=b.new_context
  async def nc(**k):
   k.setdefault('device_scale_factor',3);return await _n(**k)
  b.new_context=nc
  import os
  for t,s in [(t,None) for t,_ in ST]+[(t,s) for t,s,_ in DI]:
   f=f'/tmp/now_{t}_{s}.png'
   if os.path.exists(f):continue
   ctx,pg,e=await newpage(b,'pcS','en',t,'n');await pg.wait_for_timeout(2500)
   if s:
    for _ in range(6):
     await pg.evaluate(SETD,[{t:s},None,'night']);await pg.wait_for_timeout(800);await pg.evaluate("document.querySelector('#tabs [data-v=day]').click()");await pg.wait_for_timeout(600)
     if await pg.evaluate("!!document.querySelector('.dpa [data-scrub][data-id=a]')"):break
   else:await pg.evaluate("document.querySelector('#tabs [data-v=day]').click()")
   await pg.wait_for_timeout(1500);await pg.add_style_tag(content='#fab,#tabs,#sync{visibility:hidden!important}')
   h=await pg.evaluate_handle("s=>{if(!s)return document.querySelector('#stepviz');const e=document.querySelector('.dpa [data-scrub][data-id=a]');return e.tagName==='svg'?e:e.querySelector('svg')}",s);await h.as_element().screenshot(path=f);await ctx.close()
  c=await _n(viewport={'width':1640,'height':400},device_scale_factor=1.4);q=await c.new_page();await q.set_content("<meta charset=utf-8><body>");await q.add_script_tag(path=R+'themes.js')
  CSS="<style>body{margin:0;background:#07090d;color:#eef3ff;font-family:Inter,Arial;padding:28px}.g{display:grid;gap:16px;align-items:center}.t{aspect-ratio:var(--r);border-radius:20px;display:grid;place-items:center;overflow:hidden}.t svg{width:90%;height:90%}.t img{max-width:88%;max-height:88%;width:88%;height:88%;object-fit:contain}h2{font-size:22px;margin:0}h3{font-size:20px;margin:0;text-align:center}</style>"
  for name,rows,fn,vb,cols in(('steps',[(t,None,n) for t,n in ST],{'track':"wheelR('a')",'night':"deckR('b')",'mission':"rocketR('c')",'vital':"monitorR('d')"},'0 0 200 200',4),('dials',DI,{'darkroom':"irisR(.65,'e')",'workshop':"gearsR(.65,'f')",'raptor':"nestR(.65,'g')",'vital':"heartR(.65,'h')",'night':"knobR(.65,'i')",'mission':"moonR(.65,'j')"},'0 0 200 160',3)):
   cell=lambda t,x:f'<div class=t style="background:radial-gradient(circle at 12% 0,color-mix(in srgb,var(--{t}a) 16%,transparent),transparent 62%),radial-gradient(circle at 92% 100%,color-mix(in srgb,var(--{t}b) 16%,transparent),transparent 62%),var(--{t}k)">{x}</div>'
   V=await q.evaluate("Object.entries(TH).map(([k,v])=>`--${k}a:${v.a};--${k}b:${v.b};--${k}k:${v.card}`).join(';')")
   h=CSS+f'<div class=g style="--r:{"1" if cols==4 else "1.25"};{V};grid-template-columns:110px repeat({cols},1fr)">'
   for k in range(0,len(rows),cols):
    G=rows[k:k+cols];h+='<i></i>'+''.join(f'<h3>{x[2]}</h3>' for x in G)+'<h2>Now</h2>'+''.join(cell(t,f'<img src="{b64(f"/tmp/now_{t}_{s}.png")}">') for t,s,_ in G)+'<h2>Realistic</h2>'
    for t,s,_ in G:h+=cell(t,f'<svg viewBox="{vb}">'+await q.evaluate(fn[t])+'</svg>')
   await q.evaluate("h=>{document.body.innerHTML=h}",h+'</div>');await q.wait_for_timeout(900);await q.screenshot(path=R+f'samples-{name}.png',full_page=True)
  await b.close()
asyncio.run(main())
