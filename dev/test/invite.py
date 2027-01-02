"""An invited person creates their password in the setup, and then signs in with it on another device."""
from e2e import *
import time
async def main():
  async with async_playwright() as pw:
    b=await pw.chromium.launch();mail=f'guest{int(time.time())}@example.com';up=lambda p:p.evaluate("!!document.querySelector('#gsu.on')");T=lambda p:p.evaluate("(document.querySelector('.gsti b')||{}).textContent");N=lambda p,s:p.evaluate("s=>document.querySelectorAll(s).length",s)
    c,p=await dev(b);j=await p.evaluate("e=>fetch('/auth/v1/testinvite?e='+e).then(r=>r.json())",mail)
    await p.goto('about:blank');await p.goto(f"http://localhost:8770/#access_token={j['access_token']}&expires_in=3600&refresh_token={j['refresh_token']}&token_type=bearer&type=invite");await p.wait_for_timeout(4500)
    ok('invite: setup opens',await up(p) and await T(p)=='Welcome',await T(p));ok('can’t be closed yet',await N(p,'[data-a=gux],[data-a=gulist],[data-a=gumin],[data-a=gunever]')==0)
    await p.evaluate("document.querySelector('[data-a=guskip]').click()");await p.wait_for_timeout(400);ok('password is next',await T(p)=='Your password' and await N(p,'[data-a=guskip]')==0);await p.screenshot(path='/tmp/inv1.png')
    await p.reload();await p.wait_for_timeout(3500);ok('still asked after reopening',await T(p) in('Your password','Welcome'),await T(p));
    if await T(p)=='Welcome':await p.evaluate("document.querySelector('[data-a=gunext]').click()");await p.wait_for_timeout(300)
    await p.fill('#gupw [name=p]','short');await p.click('.gsf [form=gupw]');await p.wait_for_timeout(400);ok('too short: stays',await T(p)=='Your password')
    await p.fill('#gupw [name=p]','password');await p.click('.gsf [form=gupw]');await p.wait_for_timeout(900);ok('weak: explained, text kept','less common' in await p.inner_text('#gupm') and await p.input_value('#gupw [name=p]')=='password');await p.evaluate("document.querySelector('[data-a=gupe]').click()");await p.screenshot(path='/tmp/inv2.png')
    await p.fill('#gupw [name=p]','my own pass 77');await p.keyboard.press('Enter');await p.wait_for_timeout(1200);ok('goes on to Look',await T(p)=='Look',await T(p));ok('can be closed now',await N(p,'[data-a=gux]')==1)
    await p.evaluate("document.querySelector('[data-a=guback]').click()");await p.wait_for_timeout(300);ok('back: created, no form',await N(p,'#gupw')==0 and await N(p,'[data-a=gunext]')==1);await p.screenshot(path='/tmp/inv3.png')
    await p.evaluate("document.querySelector('[data-a=gux]').click()");await p.wait_for_timeout(1500);await p.reload();await p.wait_for_timeout(3500);ok('not asked again',await T(p)!='Your password' and not await p.evaluate("UA.needPw()"),await T(p))
    c2,q=await dev(b,'pcS');await signin(q,mail,'my own pass 77');await q.wait_for_timeout(1500);ok('signs in elsewhere with it',not await q.locator('#ual').count());ok('not asked there',not await q.evaluate("UA.needPw()"))
    c3,r=await dev(b);await signin(r,'friend@example.com','friendpass123');await r.wait_for_timeout(1500);ok('others never asked',not await r.evaluate("UA.needPw()"));p.errs[:]=[e for e in p.errs if 'localStorage' not in e];ok('no errors',not p.errs and not q.errs,(p.errs,q.errs));print('bad',bad)
if __name__=='__main__':asyncio.run(main())
