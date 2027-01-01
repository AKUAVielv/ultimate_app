"""Load screen: logo and name at once, centered, gone when the planner or the sign-in page is there, in every view and logo color."""
import os;src=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'ntf.py')).read().rsplit('async def main():',1)[0];exec(src)
Q="(()=>{const d=document.getElementById('uald');if(!d)return null;const s=d.querySelector('svg').getBoundingClientRect(),t=d.querySelector('div').getBoundingClientRect(),b=d.getBoundingClientRect(),c=getComputedStyle(d),z=+getComputedStyle(document.documentElement).zoom||1;return{cx:s.left+s.width/2-innerWidth/2,cy:s.top+s.height/2-innerHeight/2,h:s.height,gap:t.top-s.bottom,cover:b.width>=innerWidth-1&&b.height>=innerHeight-1,bg:c.backgroundColor,col:c.color,txt:d.innerText.trim(),z}})()"
async def main():
  async with async_playwright() as pw:
    br=await pw.chromium.launch();G['mode']='off'
    for cf in('phC','phD','pcS','pcW'):
      for lg in(None,'blue-white'):
        c,p=await dv(br,cf);E=p.evaluate
        await E("v=>v?localStorage.setItem('ua:logo',v):localStorage.removeItem('ua:logo')",lg);store['meta']['logo']=lg;VER['meta']=NOWV()
        await p.add_init_script("window.__t=performance.now();new MutationObserver(()=>{const d=document.getElementById('uald');if(d&&!window.__a)window.__a=performance.now();if(window.__a&&!d&&!window.__b)window.__b=performance.now()}).observe(document,{childList:true,subtree:true})")
        await p.goto(p.url.split('?')[0],wait_until='commit');await p.wait_for_selector('#uald');await p.wait_for_timeout(250);a=await E(Q);await p.screenshot(path=f'/tmp/ld_{cf}_{lg}.png');await p.wait_for_timeout(2500)
        g=await E("[window.__a,window.__b,!document.getElementById('uald'),!!document.querySelector('#app section')]");ok(f'{cf} {lg}',a and abs(a['cx'])<2 and abs(a['cy'])<2 and a['gap']>10 and a['cover'] and a['txt']=='Ultimate App' and g[2] and g[3] and a['bg']==('rgb(54, 163, 255)' if lg else 'rgb(0, 0, 0)'),(a,g));ok('no errors',not p.errs,p.errs);await c.close()
    store['meta'].pop('logo',None);c=await br.new_context(viewport={'width':390,'height':844});p=await c.new_page();await p.goto('http://localhost:8782/index.html',wait_until='commit');await p.wait_for_timeout(2500);ok('sign-in page',await p.evaluate("!document.getElementById('uald')&&!!document.getElementById('ual')"));await p.screenshot(path='/tmp/ld_login.png')
    print('bad',len(BAD) if 'BAD' in globals() else '?')
asyncio.run(main())
