from e2e import *
import e2e
async def main():
  async with async_playwright() as pw:
    b=await pw.chromium.launch();c,p=await dev(b);await signin(p,'owner@example.com','ownerpass123')
    c2,q=await dev(b,'pcS');await signin(q,'owner@example.com','ownerpass123')
    wat="(()=>{const k='d'+new Date().toLocaleDateString('sv');return (JSON.parse(localStorage.getItem('planner:cache'))[k]||{}).water})()"
    w=lambda x,n:x.evaluate("n=>[...document.querySelectorAll('#app [data-a=water],#app [data-a=waterset]')][n]?.click()",n)
    async def setw(x,n):
        await x.evaluate("n=>{const e=[...document.querySelectorAll('#app [data-a=waterset]')];e[n].click()}",n);await x.wait_for_timeout(1500);return await x.evaluate(wat)
    v0=await p.evaluate(wat);a=await setw(p,3);print('phone water',v0,a)
    await wake(q);await q.wait_for_timeout(1200);ok('reaches the other device',await q.evaluate(wat)==a,(await q.evaluate(wat),a))
    a=await setw(q,1);await wake(p);await p.wait_for_timeout(1200);ok('and back',await p.evaluate(wat)==a)
    await p.evaluate("navigator.serviceWorker.ready");await p.reload();await p.wait_for_timeout(2500)
    net(1);await p.reload();await p.wait_for_timeout(9000);print('sync:',await p.inner_text('#sync'),'| banner:',await p.evaluate("document.getElementById('banner').hidden+' '+document.getElementById('banner').innerText"))
    a=await setw(p,5);print('offline edit',a,'outbox',await p.evaluate("localStorage.getItem('planner:outbox')?.length"),await p.inner_text('#sync'))
    net(0);await p.evaluate("dispatchEvent(new Event('online'))");await p.wait_for_timeout(5000);print('sync:',await p.inner_text('#sync'),'outbox',await p.evaluate("localStorage.getItem('planner:outbox')"))
    await wake(q);await q.wait_for_timeout(1500);ok('offline edit synced',await q.evaluate(wat)==a,(await q.evaluate(wat),a))
    print('weather',await p.evaluate("Object.values(JSON.parse(localStorage.getItem('planner:cache')).meta.wxm||{}).map(x=>[x.t,x.hi,x.lo,x.c,x.src])"))
    # suggestion
    c3,f=await dev(b);await signin(f,'friend@example.com','friendpass123');await tab(f,'me','data');await f.wait_for_timeout(600)
    await f.evaluate("()=>{const t=document.querySelector('#sugsend').closest('section').querySelector('textarea');t.value='More colors please';t.dispatchEvent(new Event('input',{bubbles:true}))}");await f.evaluate("document.getElementById('sugsend').click()");await f.wait_for_timeout(1500)
    await p.reload();await p.wait_for_timeout(2500);await tab(p,'me','data');await p.wait_for_timeout(1500);ok('suggestion reaches owner','More colors please' in await p.evaluate("document.getElementById('app').textContent"));ok('owner inbox hidden from friend','Tus sugerencias' in (x:=await f.evaluate("document.getElementById('app').textContent")) or 'Your suggestions' in x)
    async with p.expect_download() as d:await p.evaluate("UA.download()")
    j=json.load(open(await (await d.value).path()));ok('backup file',len(j['docs'])>=6 and 'meta' in j['docs'])
    await p.evaluate("UA.newPassword()");await p.wait_for_timeout(200);await p.fill('#ual [name=p]','ownerpass1234');await p.click('#ual .go');await p.wait_for_timeout(1200);ok('password changed',await p.locator('#ual').count()==0)
    print('errs',p.errs,q.errs,f.errs)
asyncio.run(main())
