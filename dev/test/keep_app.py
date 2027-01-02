# rows and boxes scrolled by hand keep their place when the tab is drawn again
import asyncio
from audit import *
SET=open('labs.py').read().split('SET="""')[1].split('"""')[0]
async def main():
 bad=0
 async with async_playwright() as p:
  b=await p.chromium.launch()
  for cfg,lang in(('phC','en'),('phC','es'),('phD','en'),('pcS','es'),('pcW','en')):
   ctx,pg,errs=await newpage(b,cfg,lang,'track','n');E=pg.evaluate
   for _ in range(2):await E(SET,['track','n','']);await pg.wait_for_timeout(600)
   await E("document.querySelector('#tabs [data-v=exp]').click()");await pg.wait_for_timeout(700)
   for tab in'di':
    await E("v=>document.querySelector(`[data-a=exptab][data-v=${v}]`).click()",tab);await pg.wait_for_timeout(800)
    await E("t=>{const i=document.getElementById('qxin');i.value=t;i.dispatchEvent(new Event('input',{bubbles:true}))}",'sushi 32' if tab=='d' else 'btc 20');await pg.wait_for_timeout(300)
    q=await E("(()=>{const e=document.querySelector('.qxc');e.scrollLeft=1e4;const w=e.scrollLeft,b=e.querySelectorAll('button');b[b.length-1].click();const n=document.querySelector('.qxc');return[w,n.scrollLeft,n.querySelector('.on').dataset.v]})()");ok=abs(q[0]-q[1])<2 and q[2]=='other';bad+=not ok;print('ok ' if ok else 'BAD',cfg,tab,'quick entry',q)
    await E("(()=>{const i=document.getElementById('qxin');i.value='';i.dispatchEvent(new Event('input',{bubbles:true}));i.blur()})()");await pg.wait_for_timeout(200)
    n=await E("document.querySelectorAll('#app .xchips').length");st=await E("[...document.querySelectorAll('#app .xchips')].map(e=>e.scrollLeft)")
    for i in range(n):
     w=await E("i=>{const e=document.querySelectorAll('#app .xchips')[i];e.scrollLeft=1e4;return[e.scrollLeft,e.scrollWidth-e.clientWidth]}",i);await pg.wait_for_timeout(250)
     y=await E("i=>{const e=document.querySelectorAll('#app .xchips')[i];e.scrollIntoView({block:'center'});const y=scrollY,q=e.querySelectorAll('button');q[q.length-1].click();return y}",i);await pg.wait_for_timeout(900)
     a=await E("i=>document.querySelectorAll('#app .xchips')[i]?.scrollLeft",i);on=await E("i=>[...document.querySelectorAll('#app .xchips')[i].querySelectorAll('button')].findIndex(b=>b.classList.contains('on'))",i)
     ok=abs((a or 0)-w[0])<2 and max(st)<1;bad+=not ok;print('ok ' if ok else 'BAD',cfg,lang,tab,'row',i,'can scroll',w[1],'before',w[0],'after',a,'selected',on,'start',st)
   await E("document.querySelector('#tabs [data-v=me]').click()");await pg.wait_for_timeout(700)
   w=await E("(()=>{const e=document.querySelector('.setchips');e.scrollLeft=90;return e.scrollLeft})()");await pg.wait_for_timeout(250);await E("document.querySelector('.lbo[data-v=g]').click()");await pg.wait_for_timeout(800);a=await E("document.querySelector('.setchips').scrollLeft")
   ok=abs(a-w)<2 and not errs;bad+=not ok;print('ok ' if ok else 'BAD',cfg,'settings row',w,a,errs[:2]);await ctx.close()
  await b.close();print('problems:',bad)
asyncio.run(main())
