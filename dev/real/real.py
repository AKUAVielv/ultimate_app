import asyncio,sys,base64,json
sys.argv=['x'];from audit import *
src=open('styles.py').read();SETD=src[src.index('SETD="""')+8:src.index('"""',src.index('SETD="""')+8)]
R='/home/claude/real/';b64=lambda f:'data:image/png;base64,'+base64.b64encode(open(R+f,'rb').read()).decode()
async def main():
 async with async_playwright() as p:
  b=await p.chromium.launch();now={};_nc=b.new_context
  async def nc(**k):
   k.setdefault('device_scale_factor',2);return await _nc(**k)
  b.new_context=nc
  W,H,ls=CFG['phC']
  ctx,pg,errs=await newpage(b,'phC','en','track','n');await pg.wait_for_timeout(3500)
  now['can']=await pg.evaluate("document.querySelector('svg.cup').outerHTML")
  seed=SETD.replace("[['a',80,0],['b',80,20],['c',50,35],['d',100,100]]","[['a',100,77],['b',100,77],['c',100,77],['d',100,77]]").replace("{b:20,c:35,d:100}","{a:77,b:77,c:77,d:77}")
  for _ in range(6):
   await pg.evaluate(seed,[{},[{'track':q} for q in('speedo','shift','lap','fuel')],'night']);await pg.wait_for_timeout(900);await pg.evaluate("document.querySelector('#tabs [data-v=day]').click()");await pg.wait_for_timeout(600)
   if await pg.evaluate("document.querySelectorAll('.dpa [data-scrub][data-id]').length>=4"):break
  for i,n in zip('abcd',('speedo','shift','lap','fuel')):now[n]=await pg.evaluate("i=>{const e=document.querySelector(`.dpa [data-id=${i}]`),r=e.closest('.gauge,.dgz,div'),s=e.tagName==='svg'?e:e.querySelector('svg');return s.outerHTML}",i)
  json.dump(now,open(R+'now.json','w'))
  await pg.add_style_tag(content='#fab,#sync,.toast{visibility:hidden!important}')
  await pg.evaluate("document.querySelector('.dpa').scrollIntoView({block:'start'});scrollBy(0,-70)");await pg.wait_for_timeout(900);await pg.screenshot(path=R+'ph0.png')
  await pg.add_script_tag(path=R+'mat.js')
  # the fourth one shows the can, as on Home
  swap="""([m,im])=>{const P='.77',o={a:['speedo',()=>speedoM(.77,'a','77',1)],b:['shift',()=>shiftM(.77,'b')],c:['lap',()=>lapM(.77,'c')],d:['can',()=>canM(.77,'d')]};for(const i in o){const e=document.querySelector(`.dpa [data-id=${i}]`),s=e.tagName==='svg'?e:e.querySelector('svg');const r=(window._sz=window._sz||{})[i]=window._sz[i]||s.getBoundingClientRect().toJSON();const d=document.createElement(m?'img':'div');const k=i==='a'?1.28:1.02;d.style.cssText=`width:${r.width*k}px;height:${r.width*.8*k}px;display:block;margin:${i==='a'?'-4px':'0'} ${-(r.width*(k-1))/2}px ${i==='a'?'-4px':'0'}`;if(m){d.src=im[o[i][0]];d.style.objectFit='contain'}else d.innerHTML=`<svg viewBox="0 0 200 160" width="100%" height="100%">${o[i][1]()}</svg>`;d.dataset.id=i;d.className='rl';const old=document.querySelector('.rl[data-id='+i+']');if(old)old.replaceWith(d);else{s.replaceWith(d)}}}"""
  await pg.add_style_tag(content="body{background:repeating-linear-gradient(45deg,#14171d 0 3px,#1d222b 3px 6px)!important}#app .card{background:linear-gradient(160deg,#262c37,#12151b 55%,#0c0e13)!important;border:1px solid #454d5a!important;border-bottom-color:#000!important;box-shadow:inset 0 1px 0 #ffffff2e,inset 0 0 24px #0007,0 10px 22px #000a!important}#app .dpa .hsub.card,#app .dpa .hsub{background:linear-gradient(180deg,#0a0c10,#151921)!important;box-shadow:inset 0 3px 9px #000c,0 1px 0 #ffffff1f!important;border-color:#000!important}#app input.f{background:linear-gradient(180deg,#07080b,#161a21)!important;box-shadow:inset 0 2px 5px #000,0 1px 0 #ffffff26!important;border:1px solid #000!important}#tabs{background:linear-gradient(180deg,#333a46,#14171d)!important;box-shadow:inset 0 1px 0 #ffffff40,0 8px 18px #000b!important;border:1px solid #000!important}#tabs button.on{background:linear-gradient(180deg,#fff,#aeb6c2)!important;box-shadow:inset 0 1px 0 #fff,0 2px 5px #000a!important}")
  im={n:b64(f'd3c_{n}.png') for n in('speedo','shift','lap','can')}
  W3='''([m,im])=>{const e=document.querySelector('svg.cup')||document.querySelector('.rw');const r=window._cw=window._cw||e.getBoundingClientRect().toJSON(),d=document.createElement('div');d.className='rw';d.style.cssText=`width:${r.width}px;height:${r.height}px;flex:none;overflow:hidden;position:relative;display:grid;place-items:center;border-radius:10px`;d.innerHTML=m?`<img src="${im.can3}" style="position:absolute;left:50%;top:50%;translate:-50% -50%;width:${r.height*1.28}px;height:${r.height*1.024}px;max-width:none">`:`<svg viewBox="44 6 112 150" height="100%">${canM(.3,'w')}</svg>`;e.replaceWith(d)}'''
  await pg.evaluate(swap,[0,{}]);await pg.evaluate(W3,[0,{}]);await pg.wait_for_timeout(600);await pg.screenshot(path=R+'ph1.png')
  await pg.evaluate(swap,[1,{**im,'can':b64('d3c_can77.png')}]);await pg.evaluate(W3,[1,{'can3':b64('d3c_canw.png')}]);await pg.wait_for_timeout(900);await pg.screenshot(path=R+'ph2.png');print(errs)
  # comparison sheet
  c2=await b.new_context(viewport={'width':1640,'height':1130},device_scale_factor=1.25);q=await c2.new_page()
  await q.goto('about:blank');await q.set_content("<meta charset=utf-8><style>:root{--acc:#ff6b1a;--acc2:#36a3ff;--ink:#eef3ff;--mut:#8d99b3;--line:rgba(255,255,255,.12)}body{margin:0;background:#07090d;color:#eef3ff;font-family:Inter,Arial;padding:30px}.g{display:grid;grid-template-columns:150px repeat(4,1fr);gap:16px;align-items:center}.t{height:340px;border-radius:20px;background:#0d1118;display:grid;place-items:center;overflow:hidden}.t svg{width:86%;height:86%}.t img{width:100%;height:100%;object-fit:cover}.t img.ct{object-fit:contain}h2{font-size:25px;margin:0}</style><div class=g id=g></div>");await q.add_script_tag(path=R+'mat.js')
  await q.evaluate("""([now,im])=>{const M={speedo:()=>speedoM(.77,'a1','7,700'),shift:()=>shiftM(.77,'b1'),lap:()=>lapM(.77,'c1'),can:()=>canM(.3,'d1')},N=['speedo','shift','lap','can'];let h='<h2>Now</h2>'+N.map(n=>`<div class=t>${now[n]}</div>`).join('')+'<h2>Real materials</h2>'+N.map(n=>`<div class=t><svg viewBox="${n==='speedo'?'20 0 160 160':n==='can'?'26 2 144 160':'0 -4 200 168'}" style="width:94%;height:94%">${M[n]()}</svg></div>`).join('')+'<h2>True 3D</h2>'+N.map(n=>`<div class=t style="background:radial-gradient(circle at 40% 30%,#1a1f29,#090b10)"><img class="${n==='can'?'':'ct'}" src="${im[n]}"></div>`).join('');g.innerHTML=h;g.querySelectorAll('.ndl').forEach(e=>e.style.transform='rotate('+e.dataset.to+'deg)')}""",[now,im]);await q.add_style_tag(content='.ndl{transform-origin:100px 100px}.wv{transform:translateY(90px)}')
  await q.wait_for_timeout(700);await q.screenshot(path=R+'sheet.png');await b.close()
asyncio.run(main())
