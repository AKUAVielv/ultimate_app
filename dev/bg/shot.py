# current and proposals behind the real Home: python3 shot.py <view>
import asyncio,sys,os,json
os.chdir('/home/claude/test');sys.path.insert(0,'.')
from audit import *
V=sys.argv[1];T=sys.argv[2].split(',') if len(sys.argv)>2 else None;J=open('/home/claude/bg/bg.js').read()
async def main():
 async with async_playwright() as p:
  b=await p.chromium.launch();n=b.new_context
  async def nc(**k):
   k['device_scale_factor']=1.5 if V=='phC' else 1;return await n(**k)
  b.new_context=nc;ctx,pg,e=await newpage(b,V,'en','track','n');await pg.evaluate(J.replace('const BG=','window.BG='))
  L=await pg.evaluate("Object.fromEntries(Object.entries(BG).map(([k,v])=>[k,Object.keys(v)]))")
  for t in T or L:
   for _ in range(6):
    await pg.evaluate("t=>{const k=Object.keys(__store).find(k=>k.endsWith('/meta')),M=JSON.parse(JSON.stringify(__store[k]));M.theme=t;M.acc='';M.hue=null;M.real=true;M.glass=true;M.amb=true;M.mood='night';return claude.use('db').then(x=>x.doc(k).set(M))}",t);await pg.wait_for_timeout(700)
    await pg.evaluate("document.querySelector('#tabs [data-v=home]').click()");await pg.wait_for_timeout(400)
    if await pg.evaluate("t=>document.body.classList.contains('t-'+t)||getComputedStyle(document.body).getPropertyValue('--bg')",t):break
   await pg.evaluate("document.getElementById('bgst')?.remove();scrollTo(0,0)");await pg.wait_for_timeout(400);await pg.screenshot(path=f'/home/claude/bg/{V}_{t}_0.png')
   for i,nm in enumerate(L[t]):
    await pg.evaluate("([t,n])=>{let s=document.getElementById('bgst');if(!s){s=document.createElement('style');s.id='bgst';document.head.appendChild(s)}const u=URL.createObjectURL(new Blob([BG[t][n](innerWidth,innerHeight)],{type:'image/svg+xml'}));s.textContent=`#ambl{display:none!important}body.amb{background:var(--bg)!important}body #bgl{background:url(${u}) 0 0/100% 100% no-repeat!important;z-index:-1!important}body::before{display:none}`}",[t,nm]);await pg.wait_for_timeout(700);await pg.screenshot(path=f'/home/claude/bg/{V}_{t}_{i+1}.png')
   print(t,e)
  await b.close()
asyncio.run(main())
