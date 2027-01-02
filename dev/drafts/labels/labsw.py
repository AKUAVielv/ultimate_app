# the Label colors setting: switch live, per theme, no jump, both languages and all views
import asyncio
from audit import *
async def go(E,pg,TH,t):
 for _ in range(6):
  await E(TH+f"('{t}')");await pg.wait_for_timeout(900)
  if await E(f"document.body.classList.contains('t-{t}')"):return
  await pg.wait_for_timeout(900)
async def main():
 bad=0
 async with async_playwright() as p:
  b=await p.chromium.launch()
  for cfg,lang in(('phC','en'),('phD','es'),('pcS','es'),('pcW','en')):
   ctx,pg,errs=await newpage(b,cfg,lang,'track','n');E=pg.evaluate;await E("document.querySelector('#tabs [data-v=me]').click()");await pg.wait_for_timeout(700)
   if not await E("!!document.querySelector('[data-a=labc]')?.offsetParent"):await E("for(const q of document.querySelectorAll('[data-a]'))if(/^(Money|Dinero)$/.test(q.textContent.trim())){q.click();break}")
   await pg.wait_for_timeout(700);C="[...document.querySelectorAll('.cdot')].map(e=>e.style.background).join()";ON="document.querySelector('.lbo.on').dataset.v";TH="(t=>{const q=Object.keys(__store).find(k=>k.endsWith('/meta')),M=JSON.parse(JSON.stringify(__store[q]));M.theme=t;return claude.use('db').then(x=>x.doc(q).set(M))})"
   await E("document.querySelector('.lbos').scrollIntoView({block:'center'})");y=await E("scrollY");a=await E(C);R=[await E(ON)=='t',not await E(CHECK)]
   await pg.screenshot(path=f'shots/ls_{cfg}.png');await E("document.querySelector('.lbo[data-v=g]').click()");await pg.wait_for_timeout(700);g=await E(C);R+=[g!=a,await E(ON)=='g',abs(await E("scrollY")-y)<2]
   await pg.screenshot(path=f'shots/ls2_{cfg}.png')
   await go(E,pg,TH,'night');R.append([await E("document.body.className.match(/t-\\w+/)[0]"),await E(ON),await E("document.querySelector('.lbos').closest('.card').querySelector('small').textContent"),await E("JSON.stringify(__store[Object.keys(__store).find(k=>k.endsWith('/meta'))].labc||0)")])
   await go(E,pg,TH,'track');R+=[await E(ON)=='g',await E(C)==g]
   await E("document.querySelector('.lbo[data-v=t]').click()");await pg.wait_for_timeout(600);R.append(await E(C)==a)
   ok=all(R) and R[5][1]=='t' and not errs;bad+=not ok;print('ok ' if ok else 'BAD',cfg,lang,R,errs[:2]);await ctx.close()
  await b.close();print('problems:',bad)
asyncio.run(main())
