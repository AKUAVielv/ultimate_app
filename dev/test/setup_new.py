"""A brand new account gets the guided setup by itself; one with data never does."""
from e2e import *
async def main():
  async with async_playwright() as pw:
    b=await pw.chromium.launch();up=lambda p:p.evaluate("!!document.querySelector('#gsu.on')");c,p=await dev(b);await signin(p,'friend@example.com','friendpass123');await p.wait_for_timeout(1500)
    ok('new account: opens',await up(p));n=0;S=[]
    while await p.locator('[data-a=gunext]').count() and n<20:
        S.append(await p.inner_text('.gsti b'));n+=1;r=await p.evaluate("(()=>{const q=document.querySelector('.gsb');return q.scrollWidth>q.clientWidth+1||/undefined|NaN/.test(q.textContent)})()");ok('step '+S[-1],not r)
        if S[-1] in('Notifications','Extras','Calendar','Investments'):await p.screenshot(path=f'/tmp/new_{S[-1]}.png')
        if n==4:
            await p.evaluate("document.querySelector('[data-a=gux]').click()");await p.wait_for_timeout(1500);await p.reload();await p.wait_for_timeout(3500);ok('continues where it was',await up(p) and await p.inner_text('.gsti b')==S[-1],await p.evaluate("(document.querySelector('.gsti b')||{}).textContent"))
        await p.evaluate("document.querySelector('[data-a=gunext]').click()");await p.wait_for_timeout(400)
    ok('14 steps',n==14,(n,S));await p.screenshot(path='/tmp/new_end.png');await p.evaluate("document.querySelector('[data-a=guend]').click()");await p.wait_for_timeout(1500);await p.reload();await p.wait_for_timeout(3500);ok('finished: not again',not await up(p))
    c2,q=await dev(b,'pcS');await signin(q,'friend@example.com','friendpass123');await q.wait_for_timeout(1500);ok('another device: not again',not await up(q));m=await q.evaluate(f"{cache}.meta");ok('saved',m['gs'].get('end')==1 and m['watch']==[] and [h['name'] for h in m['habits']]==['Steps'],m)
    c3,o=await dev(b);await signin(o,'owner@example.com','ownerpass123');await o.wait_for_timeout(2000);ok('owner: opens',await up(o));await o.screenshot(path='/tmp/new_owner.png');d0=await o.evaluate(f"JSON.stringify({cache})")
    await o.evaluate("document.querySelector('[data-a=gulist]').click()");await o.wait_for_timeout(200);await o.screenshot(path='/tmp/new_list.png');await o.evaluate("document.querySelector('[data-a=guend]').click()");await o.wait_for_timeout(900);await o.reload();await o.wait_for_timeout(3500);ok('owner: again after Done',await up(o))
    await o.evaluate("document.querySelector('[data-a=gunever]').click()");await o.wait_for_timeout(1500);d1=await o.evaluate(f"JSON.stringify({cache})");a,z=json.loads(d0),json.loads(d1);[x['meta'].pop(k,None) for x in(a,z) for k in('gs','wxm')];ok('his data untouched',a==z,[k for k in z if a.get(k)!=z[k]]);await o.reload();await o.wait_for_timeout(3500);ok('owner: not after Don’t show again',not await up(o))
    await o.evaluate("document.querySelector('#tabs [data-v=me]').click()");await o.wait_for_timeout(500);await o.evaluate("document.querySelector('[data-a=guopen]').click()");await o.wait_for_timeout(300);await o.evaluate("document.querySelector('[data-a=guns]').click()");await o.wait_for_timeout(1500);await o.reload();await o.wait_for_timeout(3500);ok('owner: switch brings it back',await up(o));ok('no errors',not p.errs and not q.errs and not o.errs,(p.errs,q.errs,o.errs));print('bad',bad)
if __name__=='__main__':asyncio.run(main())
