# the setup as on his phone: 360x740, real font, his own look. python3 phone.py <compact|desktop> <lang> [size]
import asyncio,audit
from audit import *
MODE,lang,sz=(sys.argv[1:]+['desktop','en','n'][len(sys.argv)-1:])[:3]
CFG['his']=(360,732,{'planner:device':'phone','planner:phoneview':MODE})
SORA='/home/claude/fontpk/node_modules/@fontsource-variable/sora/files/sora-latin-wght-normal.woff2'
async def main():
 async with async_playwright() as p:
  b=await p.chromium.launch();n0=b.new_context
  async def nc(**k):
   k['device_scale_factor']=2;c=await n0(**k)
   await c.route('**/fonts.googleapis.com/**',lambda r:r.fulfill(content_type='text/css',body="@font-face{font-family:Sora;src:url(https://fonts.gstatic.com/sora.woff2) format('woff2');font-weight:100 800}"))
   await c.route('**/fonts.gstatic.com/**',lambda r:r.fulfill(path=SORA,content_type='font/woff2',headers={'access-control-allow-origin':'*'}));return c
  b.new_context=nc
  ctx,pg,errs=await newpage(b,'his',lang,'track',sz);E=pg.evaluate;W=pg.wait_for_timeout;await W(1200)
  await E("()=>{const q=Object.keys(__store).find(k=>k.endsWith('/meta')),M=JSON.parse(JSON.stringify(__store[q]));Object.assign(M,{mood:'night',glass:true,real:true,tone:'black',icals:[{id:'ic1',url:'webcal://rooster.rug.nl/maat/api/2026-2027/schedule/875afc7d-4bf2-4920-87a8-01e5f4ed1efc',n:164,on:true}]});return claude.use('db').then(d=>d.doc(q).set(M))}");await W(900)
  print('font',await E("document.fonts.check('16px Sora')+' '+getComputedStyle(document.body).fontFamily.slice(0,30)"))
  await E("document.querySelector('#tabs [data-v=me]').click()");await W(500);await E("document.querySelector('[data-a=guopen]').click()");await W(500);await pg.screenshot(path='shots/his_00.png');await E("document.querySelector('[data-a=gugo]').click()");await W(400);n=0
  while await E("!!document.querySelector('[data-a=gunext]')") and n<20:
   n+=1;r=await E("""(()=>{const q=document.querySelector('.gsb'),c=q.getBoundingClientRect(),R=[];q.querySelectorAll('*').forEach(x=>{if(x.closest('.xscroll,svg,.sps'))return;const r=x.getBoundingClientRect();if(r.width&&(r.right>c.right+1||r.left<c.left-1))R.push('out '+x.className+' '+x.textContent.slice(0,25));const t=[...x.childNodes].filter(z=>z.nodeType===3&&z.data.trim());if(!t.length||x.matches('option,input,select'))return;const g=document.createRange();g.selectNodeContents(x);const s=x.textContent.trim(),h=parseFloat(getComputedStyle(x).lineHeight)||20,L=g.getBoundingClientRect().height/h,z=1;const pr=x.parentElement.getBoundingClientRect(),gr=g.getBoundingClientRect();if(gr.right>pr.right+2)R.push('spill '+s.slice(0,30));if(L>3.5&&s.length/L<14)R.push('narrow '+Math.round(L)+' lines '+s.slice(0,30));if(getComputedStyle(x).textOverflow==='ellipsis'&&x.scrollWidth>x.clientWidth+1)R.push('cut '+s.slice(0,30))});const h=document.querySelector('.gst>small');if(h&&h.getBoundingClientRect().height>24*1.3)R.push('title wraps');return[...new Set(R)].slice(0,9)})()""")
   print(n,await E("document.querySelector('.gsti b').textContent"),r);await pg.screenshot(path=f'shots/his_{n:02d}.png');await E("document.querySelector('[data-a=gunext]').click()");await W(450)
  print('errs',errs[:2]);await b.close()
asyncio.run(main())
