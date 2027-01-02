# every quick add, typed and sent in the app itself
import asyncio
from audit import *
M="__store[Object.keys(__store).find(k=>k.endsWith('/meta'))]"
async def main():
 bad=0
 async with async_playwright() as p:
  b=await p.chromium.launch()
  for cfg,lang in(('phC','en'),('pcS','es'),('pcW','en')):
   ctx,pg,errs=await newpage(b,cfg,lang,'track','n');E=pg.evaluate
   def ok(n,v,x=''):
    nonlocal bad
    if not v:bad+=1;print('BAD',cfg,lang,n,x)
   async def tab(t):await E(f"document.querySelector('#tabs [data-v={t}]').click()");await pg.wait_for_timeout(700)
   async def sub(sel,v):
    r=await E("([s,v])=>{const f=document.querySelector(s);if(!f)return 0;const i=f.querySelector('input');i.value=v;i.dispatchEvent(new Event('input',{bubbles:true}));f.requestSubmit();return 1}",[sel,v]);await pg.wait_for_timeout(650);ok('form '+sel,r)
   async def L():return await E(M+".list.map(x=>x.cat+':'+x.t)")
   await tab('goals');await sub("form[data-enter=lsortf]",'movie the dark knight');await sub("form[data-enter=lsortf]",'watch the gem');await sub("form[data-enter=lsortf]",'books: the hobbit, 1984');l=await L();ok('list',all(x in l for x in['watch:The Dark Knight','watch:The Gem','read:The Hobbit','read:1984']),l[-5:])
   await sub("form[data-enter=addgoal]",'goal: learn to fly');ok('goal',await E(M+".goals.slice(-1)[0].name")=='Learn to fly')
   await sub("form[data-enter=addstep]",'- find a school');ok('step',await E(M+".goals.some(g=>g.steps.some(s=>s.t==='Find a school'))"))
   await pg.screenshot(path=f'shots/qk_{cfg}_goals.png')
   await tab('home')
   if await E("!!document.querySelector('form[data-enter=addlist]')"):
    await sub("form[data-enter=addlist]",'visit las vegas');ok('home list','travel:Las Vegas' in await L(),(await L())[-2:])
   await E("document.querySelector('[data-a=qopen]')?.click()");await pg.wait_for_timeout(400);await E("(()=>{const i=document.getElementById('qin');i.value='dentist tomorrow 10-11:30';i.dispatchEvent(new Event('input',{bubbles:true}))})()");pv=await E("document.getElementById('qprev').textContent");ok('preview','Dentist' in pv and '10:00–11:30' in pv,pv);await E("document.getElementById('qform').requestSubmit()");await pg.wait_for_timeout(700)
   d=await E("(()=>{const k=Object.keys(__store).find(k=>k.endsWith('/d'+new Date(Date.now()+864e5).toLocaleDateString('sv')));return k?__store[k].tasks.map(t=>[t.t,t.time,t.end,t.kind].join('|')):[]})()");ok('calendar','Dentist|10:00|11:30|event' in d,d)
   await E("(()=>{const i=document.getElementById('qin');i.value='movie: her';i.dispatchEvent(new Event('input',{bubbles:true}))})()");pv=await E("document.getElementById('qprev').textContent");ok('preview list','Her' in pv and '·' in pv,pv);await E("document.getElementById('qin').value='';document.getElementById('sheet')?.classList.remove('on')")
   # clear your head
   await tab('home');T='movie the dark knight rises\nwatch dune tomorrow 9pm\nbuy 2 shirts\nsushi 32\n- pay rent by friday\nbuy milk, eggs and bread\ncafé 3€';r=await E("t=>{const i=document.getElementById('dump');if(!i)return 0;i.value=t;i.dispatchEvent(new Event('input',{bubbles:true}));const b=document.querySelector('[data-a=sort]');b&&b.click();return 1}",T);await pg.wait_for_timeout(900);rows=await E("[...document.querySelectorAll('.dpr')].map(r=>r.querySelector('.dpl').textContent.trim()+' > '+r.querySelector('.dpt').textContent.trim())");ok('dump rows',len(rows)==9,rows);print(cfg,lang,rows);await pg.screenshot(path=f'shots/qk_{cfg}_dump.png')
   await E("document.querySelector('[data-a=dpgo]')?.click()");await pg.wait_for_timeout(900);l=await L();ok('dump list',all(x in l for x in['watch:The Dark Knight Rises','buy:2 shirts','buy:Milk','buy:Eggs','buy:Bread']),l[-6:]);await E("document.querySelector('[data-a=txx],[data-a=txclose]')?.click()");await pg.keyboard.press('Escape');await pg.wait_for_timeout(300)
   x=await E("(()=>{const e=__store[Object.keys(__store).find(k=>k.endsWith('/exp'))];return e?e.add.map(r=>r.t+'|'+r.a+'|'+r.c):[]})()");ok('dump money','Sushi|32|eat' in x and any(q.startswith('Café|3|') for q in x),x)
   await tab('exp');await E("(()=>{const i=document.getElementById('qxin');i.value='paid 1.200€ for rent yesterday';i.dispatchEvent(new Event('input',{bubbles:true}));i.closest('form').requestSubmit()})()");await pg.wait_for_timeout(700);x=await E("__store[Object.keys(__store).find(k=>k.endsWith('/exp'))].add.slice(-1)[0]");ok('expense',x['t']=='Rent' and x['a']==1200 and x['c']=='bills',x)
   await tab('me');await sub("form[data-enter=addhabit]",'yoga 30 min mon wed');h=await E(M+".habits.slice(-1)[0]");ok('habit',h['name']=='Yoga' and h.get('target')==30 and h['days']==[1,3] and h.get('unit')=='min',h);n=await E(M+".habits.length");await sub("form[data-enter=addhabit]",'yoga');ok('habit twice',await E(M+".habits.length")==n)
   await sub("form[data-enter=addtracker]",'tea 2 cups');ok('tracker',await E(M+".trackers.some(t=>t.name==='Tea'&&t.target===2&&t.unit==='cups')"));await sub("form[data-enter=wadd]",'tesla');w=await E(M+".watch.slice(-1)[0]");ok('watch',w['q']=='TSLA',w);n=await E(M+".watch.length");await sub("form[data-enter=wadd]",'bitcoin');ok('watch twice',await E(M+".watch.length")==n)
   ok('errors',not errs,errs[:3]);await ctx.close()
  await b.close();print('problems:',bad)
asyncio.run(main())
