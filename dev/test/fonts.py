"""Every theme with its fonts: nothing cut, nothing overlapping. fonts.py [views]"""
import os,sys;V=sys.argv[1:] or['phC','pcS'];sys.argv=['x'];src=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'feat.py')).read().rsplit('async def main():',1)[0];exec(src)
TH='track raptor darkroom vital workshop mission night pixel tide ember moss plum graphite paper sand ice'.split()
CUT="""()=>{const o=[];document.querySelectorAll('#app .big,#app .ringw b,#app .wgh b,#app .bstats b,#app h3,nav.tabs button').forEach(e=>{if(!e.offsetWidth)return;const r=document.createRange();r.selectNodeContents(e);const a=r.getBoundingClientRect(),c=(e.closest('.card')||e.parentElement).getBoundingClientRect();if(a.right>c.right+1||a.left<c.left-1||e.scrollWidth>e.clientWidth+2&&getComputedStyle(e).overflow!=='visible')o.push(e.className+'|'+e.textContent.slice(0,30)+'|'+Math.round(a.right-c.right))});return o}"""
async def main():
  n=0
  async with async_playwright() as pw:
    br=await pw.chromium.launch();G['mode']='off'
    for cf in V:
      c,p=await dv(br,cf)
      for lang in('en','es'):
        for t in TH:
          store['meta'].update(lang=lang,theme=t);await p.evaluate("()=>localStorage.removeItem('planner:cache')");await p.reload();await p.wait_for_timeout(900);await p.evaluate("document.fonts.ready.then(()=>1)");await p.wait_for_timeout(250)
          if (await p.evaluate("document.body.className")).find('t-'+t)<0:ok('theme '+t,False,await p.evaluate("document.body.className"))
          for tb in(['home','day'] if t!='track' else ['home','week','day','year','exp','goals','notes','me']):
            await tab(p,tb);await p.wait_for_timeout(350);r=await p.evaluate(CHECK);k=await p.evaluate(CUT);n+=1
            if r or k:ok(f'{cf} {lang} {t} {tb}',False,str(r[:2])+str(k[:3]))
            if tb=='home' and lang=='en':await p.screenshot(path=f'/tmp/f_{cf}_{t}.png')
      print(cf,'used',await p.evaluate("[...document.fonts].filter(f=>f.status==='loaded').map(f=>f.family+f.weight).filter((x,i,a)=>a.indexOf(x)===i).join()"),'errors',p.errs);await c.close()
  print(n,'pages, bad',bad)
asyncio.run(main())
