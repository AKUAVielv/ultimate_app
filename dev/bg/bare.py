import asyncio,json
from playwright.async_api import async_playwright
async def main():
 async with async_playwright() as p:
  b=await p.chromium.launch();J=open('bg.js').read().replace('const BG=','window.BG=')
  for V,W,H,s in(('b',390,844,1.5),('w',1440,900,1)):
   g=await b.new_page(viewport={'width':W,'height':H},device_scale_factor=s);await g.evaluate(J);L=await g.evaluate("Object.entries(BG).map(([k,v])=>[k,Object.keys(v)])")
   for t,n in L:
    for i,q in enumerate(n):
     await g.evaluate("([t,q])=>{document.body.style.margin=0;document.body.innerHTML=BG[t][q](innerWidth,innerHeight)}",[t,q]);await g.screenshot(path=f'{V}_{t}_{i+1}.png')
  await b.close()
asyncio.run(main())
