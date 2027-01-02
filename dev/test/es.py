from e2e import *
async def main():
  async with async_playwright() as pw:
    b=await pw.chromium.launch()
    for cf in('phC','pcS','phD','pcW'):
        c,q=await dev(b,cf);await signin(q,'owner@example.com','ownerpass123')
        n=await q.evaluate("Object.keys(JSON.parse(localStorage.getItem('planner:cache')||'{}')).length")
        for t in TABS:
            await tab(q,t);await q.wait_for_timeout(700);r=await q.evaluate(CHECK)
            if r or q.errs:print('BAD',cf,t,r[:3],q.errs[:2])
        print(cf,'docs',n,'MB',await q.evaluate("(localStorage.getItem('planner:cache')||'').length/1e6"))
        for i,(sc,fn) in enumerate((('data','download'),('you','signOut'))):
            await tab(q,'me',sc);await q.wait_for_timeout(700);x=q.locator(f'section:has(button[onclick="UA.{fn}()"])')
            await x.evaluate("e=>{let g=e.parentElement;while(g&&g.id!=='app'){g.hidden=false;if(g.tagName==='DETAILS')g.open=true;g=g.parentElement}}")
            print(await x.is_visible(),repr(await x.inner_text()));
            if await x.is_visible():await x.screenshot(path=f'/tmp/ac_{cf}_{i}.png')
        await c.close()
asyncio.run(main())
