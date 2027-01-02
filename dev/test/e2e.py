import asyncio,json,sys,urllib.request
sys.path.insert(0,'/home/claude/test')
from audit import route,CHECK,TABS,CFG
from playwright.async_api import async_playwright
T='/home/claude/test/';U='http://localhost:8770/';bad=0
def ok(n,v,x=''):
    global bad;bad+=not v;print('ok ' if v else 'BAD',n,x if not v else '')
D={'meta':json.load(open(T+'synthmeta.json')),'notes':json.load(open(T+'synthnotes.json')),**json.load(open(T+'synthdays.json')),'xseed':json.load(open('/home/claude/planner/exp.json')),'xutd':{'en':{'Comida':'Food'},'es':{}},'hist2024':{'days':{}}}
D['meta']['lang']='en'
open('/tmp/bk.json','w').write(json.dumps({'app':'ultimate-app','v':1,'docs':D}))
def net(v):urllib.request.urlopen(U+'__down?v='+('1' if v else '0')).read()
async def dev(b,cfg='phC',lang='en-GB'):
    W,H,ls=CFG[cfg];c=await b.new_context(viewport={'width':W,'height':H},has_touch=W<500,is_mobile=W<500,timezone_id='Europe/Madrid',locale=lang)
    await c.add_init_script("(ls=>{for(const k in ls)if(localStorage.getItem(k)==null)localStorage.setItem(k,ls[k])})(%s)"%json.dumps(ls))
    await c.route('https://cdn.jsdelivr.net/**',route);await c.route('https://api.open-meteo.com/**',lambda r:r.fulfill(json={'current':{'time':'2026-12-31T18:00','temperature_2m':7.4,'weather_code':61},'daily':{'temperature_2m_max':[9.1],'temperature_2m_min':[1.2]}}))
    p=await c.new_page();p.errs=[];p.on('pageerror',lambda e:p.errs.append(str(e)[:200]))
    await p.goto(U);await p.wait_for_timeout(900);return c,p
async def signin(p,e,w):
    await p.fill('#ual [name=e]',e);await p.fill('#ual [name=p]',w);await p.click('#ual .go');await p.wait_for_timeout(2500)
tab=lambda p,t,s=None:p.evaluate("([t,s])=>{const g=document.querySelector('#gsu [data-a=gux]');if(g)g.click();document.querySelector('#tabs [data-v='+t+']').click();if(s)document.querySelector('.srow[data-a=setgo][data-v='+s+']').click()}",[t,s])
wake=lambda p:p.evaluate("document.dispatchEvent(new Event('visibilitychange'))")
cache="JSON.parse(localStorage.getItem('planner:cache')||'{}')"
async def main():
  async with async_playwright() as pw:
    b=await pw.chromium.launch();c,p=await dev(b)
    ok('login shown',await p.locator('#ual').count()==1);await p.screenshot(path='/tmp/login.png')
    await signin(p,'owner@example.com','nope');ok('wrong password',"Wrong" in await p.inner_text('#ual p'),await p.inner_text('#ual p'))
    await signin(p,'owner@example.com','ownerpass123');ok('signed in',await p.locator('#ual').count()==0);await p.screenshot(path='/tmp/empty.png')
    await tab(p,'me','data');await p.wait_for_timeout(500)
    async with p.expect_navigation():
        async with p.expect_file_chooser() as fc:await p.evaluate("UA.pick()")
        await (await fc.value).set_files('/tmp/bk.json')
    await p.wait_for_timeout(3000);n=await p.evaluate(f"Object.keys({cache}).length");ok('restore',n>=len(D)-1,(n,len(D)))
    await p.screenshot(path='/tmp/home.png')
    for cf in('phC','phD','pcS','pcW'):
        for lg in('en','es'):
            await p.evaluate("0");c2,q=await dev(b,cf);await signin(q,'owner@example.com','ownerpass123')
            if lg=='es':await q.evaluate("1")
            for t in TABS:
                await tab(q,t);await q.wait_for_timeout(700);r=await q.evaluate(CHECK)
                if r or q.errs:ok(f'{cf} {t}',False,(r[:3],q.errs[:2]))
                if t in('me','home','exp') and lg=='en':await q.screenshot(path=f'/tmp/w_{cf}_{t}.png',full_page=True)
            print('swept',cf,await q.inner_text('#sync'));await c2.close()
            break
    # two devices
    c2,q=await dev(b,'pcS');await signin(q,'owner@example.com','ownerpass123')
    day=await p.evaluate("'d'+new Date().toLocaleDateString('sv')")
    await tab(p,'me','data');await p.wait_for_timeout(400)
    await tab(p,'home');await p.wait_for_timeout(400)
    async def tick(x,who):
        return await x.evaluate("()=>{const e=[...document.querySelectorAll('#app [data-a=water],#app [data-a=wplus],#app [data-a=glass]')].pop();if(!e)return 'none';e.click();return e.dataset.a}")
    a=await p.evaluate("[...new Set([...document.querySelectorAll('#app [data-a]')].map(e=>e.dataset.a))].join(' ')");print(a[:600])
    # offline via service worker
    print('sw',await p.evaluate("navigator.serviceWorker.ready.then(r=>!!r.active)"));await p.reload();await p.wait_for_timeout(2500)
    net(1);await p.reload();await p.wait_for_timeout(6500);ok('opens offline',await p.locator('#app .card').count()>3 and await p.locator('#ual').count()==0,(await p.inner_text('#sync')))
    print('sync text',await p.inner_text('#sync'));await p.screenshot(path='/tmp/off.png')
    await p.evaluate("1");net(0);await c2.close();await c.close()
    # friend
    c,p=await dev(b,'phC','es-ES');ok('spanish login','Entrar' in await p.inner_text('#ual'));await signin(p,'friend@example.com','friendpass123')
    n=await p.evaluate(f"Object.keys({cache}).join()");ok('friend starts empty','xseed' not in n and 'notes' not in n,n);await p.screenshot(path='/tmp/friend.png')
    await tab(p,'me','you');await p.wait_for_timeout(500);await p.evaluate("UA.signOut()");await p.wait_for_timeout(1500);ok('signed out',await p.locator('#ual').count()==1 and await p.evaluate("Object.keys(localStorage).filter(k=>/cache|outbox|ua:/.test(k)).length")==0)
    print('bad',bad);await b.close()
if __name__=="__main__":asyncio.run(main())
