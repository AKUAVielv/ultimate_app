# ticker charts with a made-up price source: card, pop-up, ranges, comparison, line, trades, TradingView frame, errors
import asyncio
from audit import *
UA="""window.__h=[];window.UA={history:async(q,d)=>{__h.push(q+d);if(window.__fail)throw 0;await new Promise(r=>setTimeout(r,120));const n={1:288,7:168,30:720,365:366}[d],b=/BTC/.test(q)?47000:92,now=Date.now(),o=[];let v=b*1.1;const s=q.charCodeAt(0)*7+d;for(let i=0;i<n;i++){const t=now-(n-1-i)*d*864e5/n;v=b*(1+.12*Math.sin(i/n*5+s)+.04*Math.sin(i/n*31+s)+.012*Math.sin(i*1.7));o.push([t,v])}return o}};"""
SET="""([t,m])=>{const q=Object.keys(__store).find(k=>k.endsWith('/meta')),x=q.replace(/meta$/,'exp'),M=JSON.parse(JSON.stringify(__store[q])),K=n=>new Date(Date.now()-n*864e5).toLocaleDateString('sv');Object.assign(M,{theme:t,mood:m=='d'?'day':'night',glass:true,real:true});const E={add:[[3,'Bitcoin',50,'btc'],[12,'Bitcoin',80,'btc'],[19,'Bitcoin',-30,'btc'],[25,'btc',20,'btc'],[140,'Bitcoin',200,'btc'],[400,'Bitcoin',100,'btc'],[9,'Solana',40,'alt'],[30,'Adobe 5x',97,'lev'],[60,'S&P 500',100,'etf']].map((r,i)=>({id:'i'+i,tab:'i',k:K(r[0]),t:r[1],a:r[2],c:r[3],n:''})),ed:{},del:[]};return claude.use('db').then(d=>Promise.all([d.doc(q).set(M),d.doc(x).set(E)]))}"""
async def main():
 V=sys.argv[1] if len(sys.argv)>1 else 'phC';lang=sys.argv[2] if len(sys.argv)>2 else 'en';T=sys.argv[3].split(',') if len(sys.argv)>3 else ['track:n'];bad=0
 async with async_playwright() as p:
  b=await p.chromium.launch();n0=b.new_context
  async def nc(**k):
   c=await n0(**k);await c.add_init_script(UA);await c.route('**/*tradingview*/**',lambda r:r.fulfill(content_type='text/html',body='<body style="background:#223;color:#fff;font:16px sans-serif">TradingView frame<script>document.body.append(" "+Math.random())</script>'));return c
  b.new_context=nc
  for q in T:
   t,m=q.split(':');ctx,pg,errs=await newpage(b,V,lang,'track','n');E=pg.evaluate;R=[];k=f'{V}_{lang}_{t}_{m}'
   def ok(n,v,x=''):
    nonlocal bad
    if not v:bad+=1;print('BAD',k,n,x)
   for _ in range(4):
    await E(SET,[t,m]);await pg.wait_for_timeout(600)
    if await E("t=>document.body.classList.contains('t-'+t)",t):break
   await E("document.querySelector('#tabs [data-v=exp]').click()");await pg.wait_for_timeout(600);await E("document.querySelector('[data-a=exptab][data-v=i]').click()");await pg.wait_for_timeout(1200)
   ok('card',await E("!!document.querySelector('.tkcard svg path')"));ok('layout',not await E(CHECK),await E(CHECK));c=await pg.query_selector('.tkcard');await c.scroll_into_view_if_needed();await pg.wait_for_timeout(200);await c.screenshot(path=f'shots/tk_{k}_card.png')
   ok('dots',await E("document.querySelectorAll('.tkcard .tkd').length")==4,await E("document.querySelectorAll('.tkcard .tkd').length"))
   await E("document.querySelector('.tkcard [data-a=tkr][data-v=y]').click()");await pg.wait_for_timeout(500);ok('year dots',await E("document.querySelectorAll('.tkcard .tkd').length")==5);ok('range on',await E("document.querySelector('.tkr .on').dataset.v")=='y')
   await E("(()=>{const i=document.querySelector('.tkcard [data-c=tkline]');i.value='45000';i.dispatchEvent(new Event('change',{bubbles:true}))})()");await pg.wait_for_timeout(900);ok('line',await E("!!document.querySelector('.tkcard .tkl.ln')"));ok('line saved',await E("Object.values(__store[Object.keys(__store).find(k=>k.endsWith('/meta'))].tkl||{})[0]")==45000)
   await E("document.querySelector('.tkcard .tkc').scrollIntoView({block:'center'})");await pg.wait_for_timeout(200);bx=await (await pg.query_selector('.tkcard .tkc')).bounding_box();await pg.mouse.move(bx['x']+bx['width']*.62,bx['y']+90);await pg.wait_for_timeout(150);ok('tip',await E("!document.querySelector('.tkcard .tkt').hidden&&document.querySelector('.tkcard .tkt').textContent.length>6"));await (await pg.query_selector('.tkcard')).screenshot(path=f'shots/tk_{k}_year.png')
   await E("(()=>{const i=document.querySelector('.tkcard [data-c=tkcmp]');i.value=i.options[1].value;i.dispatchEvent(new Event('change',{bubbles:true}))})()");await pg.wait_for_timeout(700);ok('compare',await E("!!document.querySelector('.tkcard .tkg')"));await (await pg.query_selector('.tkcard')).screenshot(path=f'shots/tk_{k}_cmp.png')
   n=await E("__h.length");await E("document.querySelector('[data-a=expflt][data-tab=i][data-v=btc]').click()");await pg.wait_for_timeout(700);ok('no new requests on redraw',await E("__h.length")==n,await E("__h"));ok('compare kept',await E("!!document.querySelector('.tkcard .tkg')"))
   # a stock in the card: TradingView, and it survives a redraw
   await E("(()=>{const i=document.querySelector('[data-c=tkpick]');i.value=[...i.options].find(o=>o.text=='ADBE').value;i.dispatchEvent(new Event('change',{bubbles:true}))})()");await pg.wait_for_timeout(900);ok('frame',await E("document.querySelectorAll('.tkcard iframe').length")==1);fr=[f for f in pg.frames if 'tradingview' in f.url];a=await fr[0].evaluate("document.body.textContent") if fr else '';await (await pg.query_selector('.tkcard')).screenshot(path=f'shots/tk_{k}_stock.png')
   await E("document.querySelector('[data-a=expflt][data-tab=i][data-v=\"\"]').click()");await pg.wait_for_timeout(900);fr=[f for f in pg.frames if 'tradingview' in f.url];ok('frame kept',fr and await fr[0].evaluate("document.body.textContent")==a,len(fr));ok('one frame',await E("document.querySelectorAll('iframe').length")==1)
   # home: tap a ticker
   await E("document.querySelector('#tabs [data-v=home]').click()");await pg.wait_for_timeout(900);ok('rows tap',await E("document.querySelectorAll('.wr[data-a=tkopen]').length")>3);await E("document.querySelector('.wr[data-a=tkopen]').click()");await pg.wait_for_timeout(900);ok('pop-up',await E("!!document.querySelector('#tkpop .tkc svg')"));ok('pop-up layout',not await E(CHECK),await E(CHECK));await pg.screenshot(path=f'shots/tk_{k}_pop.png')
   ok('pop-up fits',await E("(()=>{const b=document.querySelector('#tkpop>div').getBoundingClientRect();return b.top>=-1&&b.bottom<=innerHeight+1&&b.left>=-1&&b.right<=innerWidth+1&&document.querySelector('#tkpop>div').scrollWidth<=document.querySelector('#tkpop>div').clientWidth+1})()"))
   await E("document.querySelector('#tkpop [data-a=tkfull]').click()");await pg.wait_for_timeout(700);ok('full',await E("!!document.querySelector('#tkpop .tkw.full iframe')"));await pg.screenshot(path=f'shots/tk_{k}_full.png');await E("document.querySelector('#tkpop [data-a=tkfull]').click()");await pg.wait_for_timeout(400);ok('back',await E("!!document.querySelector('#tkpop .tkc svg')&&!document.querySelector('#tkpop iframe')"))
   await E("document.querySelector('#tkpop [data-a=tkclose]').click()");ok('closed',not await E("!!document.getElementById('tkpop')"))
   await E("[...document.querySelectorAll('.wr[data-a=tkopen]')].find(e=>/SPXEW/.test(e.textContent)).click()");await pg.wait_for_timeout(700);ok('index note',await E("/RSP/.test(document.querySelector('#tkpop').textContent)&&!!document.querySelector('#tkpop iframe')"));await pg.screenshot(path=f'shots/tk_{k}_idx.png');await pg.mouse.click(4,4);await pg.wait_for_timeout(200);ok('tap outside closes',not await E("!!document.getElementById('tkpop')"))
   # no connection
   await E("(()=>{window.__fail=1;localStorage.setItem('x','1')})()");await E("[...document.querySelectorAll('.wr[data-a=tkopen]')].find(e=>/SOL/.test(e.textContent)).click()");await pg.wait_for_timeout(300);await E("document.querySelector('#tkpop [data-a=tkr][data-v=w]').click()");await pg.wait_for_timeout(600);ok('error shown',await E("!!document.querySelector('#tkpop [data-a=tktry]')"));await E("window.__fail=0;document.querySelector('#tkpop [data-a=tktry]').click()");await pg.wait_for_timeout(700);ok('retry',await E("!!document.querySelector('#tkpop .tkc svg')"))
   ok('errors',not errs,errs[:3]);await ctx.close();print('done',k)
  await b.close();print('problems:',bad)
asyncio.run(main())
