# ticker charts (TradingView): card, pop-up, survives a redraw, trades summary. python3 tkt.py <view> <lang> <theme:n|d,...>
import asyncio
from audit import *
SET="""([t,m])=>{const q=Object.keys(__store).find(k=>k.endsWith('/meta')),x=q.replace(/meta$/,'exp'),M=JSON.parse(JSON.stringify(__store[q])),K=n=>new Date(Date.now()-n*864e5).toLocaleDateString('sv');Object.assign(M,{theme:t,mood:m=='d'?'day':'night',glass:true,real:true});const E={add:[[3,'Bitcoin',50,'btc'],[19,'Bitcoin',-30,'btc'],[30,'Adobe 5x',97,'lev']].map((r,i)=>({id:'i'+i,tab:'i',k:K(r[0]),t:r[1],a:r[2],c:r[3],n:''})),ed:{},del:[]};return claude.use('db').then(d=>Promise.all([d.doc(q).set(M),d.doc(x).set(E)]))}"""
async def main():
 V,lang,T=(sys.argv[1:]+['phC','en','track:n'][len(sys.argv)-1:])[:3];bad=0
 async with async_playwright() as p:
  b=await p.chromium.launch();n0=b.new_context
  async def nc(**k):
   c=await n0(**k);await c.add_init_script("window.UA={}");await c.route('**/*tradingview*/**',lambda r:r.fulfill(content_type='text/html',body='<body style="background:#223;color:#fff;font:16px sans-serif">TradingView<script>document.body.append(" "+Math.random())</script>'));return c
  b.new_context=nc
  for q in T.split(','):
   t,m=q.split(':');ctx,pg,errs=await newpage(b,V,lang,'track','n');E=pg.evaluate;k=f'{V}_{lang}_{t}_{m}'
   def ok(n,v,x=''):
    nonlocal bad
    if not v:bad+=1;print('BAD',k,n,x)
   FR=lambda:[f for f in pg.frames if 'tradingview' in f.url]
   for _ in range(4):
    await E(SET,[t,m]);await pg.wait_for_timeout(600)
    if await E("t=>document.body.classList.contains('t-'+t)",t):break
   await E("document.querySelector('#tabs [data-v=exp]').click()");await pg.wait_for_timeout(600);await E("document.querySelector('[data-a=exptab][data-v=i]').click()");await pg.wait_for_timeout(1200)
   ok('card',len(FR())==1 and 'BTCUSD' in FR()[0].url,[f.url for f in FR()]);ok('layout',not await E(CHECK),await E(CHECK));ok('trades',await E("/50/.test(document.querySelector('.tkcard .tks').textContent)&&/30/.test(document.querySelector('.tkcard .tks').textContent)"))
   a=await FR()[0].evaluate("document.body.textContent");await E("document.querySelector('[data-a=expflt][data-tab=i][data-v=btc]').click()");await pg.wait_for_timeout(900);ok('kept on redraw',len(FR())==1 and await FR()[0].evaluate("document.body.textContent")==a)
   c=await pg.query_selector('.tkcard');await c.scroll_into_view_if_needed();await c.screenshot(path=f'shots/tk_{k}_card.png')
   await E("(()=>{const i=document.querySelector('[data-c=tkpick]');i.value=[...i.options].find(o=>o.text=='ADBE').value;i.dispatchEvent(new Event('change',{bubbles:true}))})()");await pg.wait_for_timeout(900);ok('other ticker',len(FR())==1 and 'ADBE' in FR()[0].url and await E("/97/.test(document.querySelector('.tkcard .tks').textContent)"))
   U=lambda:__import__('json').loads(__import__('urllib.parse').parse.unquote(FR()[-1].url.split('#')[1]))
   ok('candles',U()['style']=='1' and U()['interval']=='D',U())
   await E("(()=>{const i=document.querySelector('[data-c=tkint]');i.value='240';i.dispatchEvent(new Event('change',{bubbles:true}))})()");await pg.wait_for_timeout(1200);ok('4 h',len(FR())==1 and U()['interval']=='240',[f.url for f in FR()]);ok('saved',await E("__store[Object.keys(__store).find(k=>k.endsWith('/meta'))].tki")=='240');ok('layout 4h',not await E(CHECK),await E(CHECK))
   await E("(()=>{const q=(c,t)=>{const i=document.querySelector('[data-c='+c+']');if(t)i.value=[...i.options].find(o=>o.text==t).value;i.dispatchEvent(new Event('change',{bubbles:true}))};q('tkpick','BTCUSD')})()");await pg.wait_for_timeout(700);ok('kept for other ticker',U()['interval']=='240');await (await pg.query_selector('.tkcard')).screenshot(path=f'shots/tk_{k}_card.png')
   await E("document.querySelector('[data-a=tkfull]').click()");await pg.wait_for_timeout(600);ok('full same candle',U()['interval']=='240' and U()['withdateranges']);ok('full from card',await E("!!document.querySelector('#tkpop iframe')"));await pg.mouse.click(4,4);await pg.wait_for_timeout(200);ok('tap outside',not await E("!!document.getElementById('tkpop')"))
   await E("document.querySelector('#tabs [data-v=home]').click()");await pg.wait_for_timeout(900)
   for w in('BTCUSD','SPXEW'):
    await E("w=>[...document.querySelectorAll('.wr[data-a=tkopen]')].find(e=>e.textContent.includes(w)).click()",w);await pg.wait_for_timeout(700);ok('pop-up '+w,await E("(()=>{const e=document.querySelector('#tkpop>div'),b=e.getBoundingClientRect();return!!e.querySelector('iframe')&&e.querySelector('.tkf').offsetHeight>innerHeight*.5&&b.top>=-1&&b.bottom<=innerHeight+1&&b.left>=-1&&b.right<=innerWidth+1&&e.scrollWidth<=e.clientWidth+1&&e.scrollHeight<=e.clientHeight+1})()"));ok('layout '+w,not await E(CHECK),await E(CHECK));await pg.screenshot(path=f'shots/tk_{k}_{w}.png');await E("document.querySelector('[data-a=tkclose]').click()")
   ok('errors',not errs,errs[:3]);await ctx.close();print('done',k)
  await b.close();print('problems:',bad)
asyncio.run(main())
