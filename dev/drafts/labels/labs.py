# label colours and investment labels: every theme, both moods, in Expenses and Settings; old entries keep their label; python3 labs.py [view]
import asyncio
from audit import *
from PIL import Image
T=[('track','n'),('track','d'),('raptor','n'),('darkroom','n'),('darkroom','d'),('vital','n'),('workshop','n'),('mission','n'),('night','n'),('pixel','n'),('pixel','d'),('tide','n'),('plum','n'),('paper','n'),('sand','n'),('ice','n')]
SET="""([t,m,tone])=>{const ks=Object.keys(__store),q=ks.find(k=>k.endsWith('/meta')),x=q.replace(/meta$/,'exp'),M=JSON.parse(JSON.stringify(__store[q])),k=new Date().toLocaleDateString('sv');Object.assign(M,{theme:t,mood:m=='d'?'day':'night',tone:tone||'',glass:true,real:true});const D=['groc','eat','trans','bills','home','leis','other'],I=['btc','alt','etf','stk','lev','gold','bond','cash','prop','other'],E={add:[...D.map((c,i)=>({id:'d'+i,tab:'d',k,t:'Entry '+i,a:60-i*6,c,n:''})),...I.map((c,i)=>({id:'i'+i,tab:'i',k,t:'Trade '+i,a:100-i*8,c,n:''}))],ed:{},del:[]};return claude.use('db').then(d=>Promise.all([d.doc(q).set(M),d.doc(x).set(E)]))}"""
async def main():
 V=sys.argv[1] if len(sys.argv)>1 else 'pcS';bad=0;I=[]
 async with async_playwright() as p:
  b=await p.chromium.launch()
  for lang in('en','es'):
   ctx,pg,errs=await newpage(b,V,lang,'track','n');E=pg.evaluate
   for t,m in (T if lang=='en' else T[:1]):
    for _ in range(5):
     await E(SET,[t,m,'']);await pg.wait_for_timeout(500)
     if await E("t=>document.body.classList.contains('t-'+t)",t):break
    await E("document.querySelector('#tabs [data-v=exp]').click()");await pg.wait_for_timeout(700);R=[]
    for tab in'di':
     await E("v=>document.querySelector(`[data-a=exptab][data-v=${v}],[data-a=etab][data-v=${v}]`)?.click()",tab);await pg.wait_for_timeout(900)
     n=await E("new Set([...document.querySelectorAll('.xdw [style*=background]')].map(e=>e.style.background)).size");x=await E(CHECK);R.append(n);bad+=bool(x)or bool(errs)or n!=(7 if tab=='d' else 10)
     if x or errs:print(t,m,tab,x[:2],errs[:2])
     e=await pg.query_selector('.xdw');f=f'shots/lb_{lang}_{t}_{m}_{tab}.png'
     if e:await e.scroll_into_view_if_needed();await pg.wait_for_timeout(200);await e.screenshot(path=f);I.append(f)
    print(lang,t,m,R)
   if lang=='en':
    await E("document.querySelector('#tabs [data-v=me]').click()");await pg.wait_for_timeout(600);await E("for(const q of document.querySelectorAll('[data-a]'))if(/^Money$/.test(q.textContent.trim())){q.click();break}");await pg.wait_for_timeout(700);await pg.screenshot(path='shots/lb_set.png',full_page=True);print('settings',await E(CHECK))
   await ctx.close()
  await b.close();print('problems:',bad)
 J=[Image.open(f).convert('RGB') for f in I];w=max(j.width for j in J);h=max(j.height for j in J);o=Image.new('RGB',(4*(w+8),(len(J)+3)//4*(h+8)),'#777')
 for i,j in enumerate(J):o.paste(j,(i%4*(w+8),i//4*(h+8)))
 o.save('/tmp/lb.png');print(o.size)
asyncio.run(main())
