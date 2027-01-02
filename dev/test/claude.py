"""The approval page and the Claude card, with made-up sign-in."""
import os,sys;sys.argv=['x'];src=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'feat.py')).read().rsplit('async def main():',1)[0];exec(src)
AU={'grants':[],'req':{'authorization_id':'auth-123456','client':{'id':'c1','name':'Claude'},'redirect_uri':'https://claude.ai/api/mcp/auth_callback','scope':'email'},'calls':[]}
async def oa(r):
    q=r.request;u=q.url
    if q.method=='OPTIONS':return await r.fulfill(status=200,headers=H)
    AU['calls'].append((q.method,u.split('/auth/v1')[1],q.post_data_json if q.post_data else None))
    if u.endswith('/consent'):
        a=q.post_data_json['action'];return await r.fulfill(headers=H,json={'redirect_url':AU['req']['redirect_uri']+('?code=C' if a=='approve' else '?error=access_denied')})
    if '/oauth/authorizations/' in u:return await (r.fulfill(headers=H,json=AU['req']) if AU['req'] else r.fulfill(status=404,headers=H,json={'code':'x','message':'gone'}))
    if q.method=='DELETE':AU['grants']=[];return await r.fulfill(status=204,headers=H,body='')
    await r.fulfill(headers=H,json=AU['grants'])
async def main():
  async with async_playwright() as pw:
    br=await pw.chromium.launch();G['mode']='off'
    async def page(cf,p='connect.html?authorization_id=auth-123456',c=None):
        W,Hh,_=CFG[cf];c=c or await br.new_context(viewport={'width':W,'height':Hh},locale='en-GB',service_workers='block')
        for a,f in(('https://*.supabase.co/**',api),('https://*.supabase.co/auth/v1/oauth/**',oa),('https://*.supabase.co/auth/v1/user/oauth/**',oa),('https://claude.ai/**',lambda r:r.fulfill(body='CLAUDE'))):await c.route(a,f)
        g=await c.new_page();g.errs=[];g.on('pageerror',lambda e:g.errs.append(str(e)[:200]));await g.goto('http://localhost:8782/'+p);await g.wait_for_timeout(900);return c,g
    c,p=await page('phC');ok('asks to sign in','Sign in to your app' in await p.inner_text('main'));await p.screenshot(path='/tmp/c_in.png');await p.fill('input[type=email]','x@example.com');await p.fill('input[type=password]','x');await p.click('button.go');await p.wait_for_timeout(1000);t=await p.inner_text('main');ok('says what and who','Let Claude use your app?' in t and 'x@example.com · claude.ai' in t,t);await p.screenshot(path='/tmp/c_ask.png',full_page=True);await p.click('button.go');await p.wait_for_timeout(700);ok('allowed: back to Claude',p.url=='https://claude.ai/api/mcp/auth_callback?code=C',p.url);ok('no errors',not p.errs,p.errs)
    c,p=await page('phC',c=c);await p.click('text=Cancel');await p.wait_for_timeout(600);ok('cancelled','access_denied' in p.url,p.url)
    for bad2 in('https://evil.example/cb','https://claude.ai.evil.example/cb','http://claude.ai/cb','http://localhost:3118/callback'):
        AU['req']['redirect_uri']=bad2;AU['calls'].clear();c,p=await page('phC',c=c);t=await p.inner_text('main');ok('refused '+bad2,'isn’t from Claude' in t and p.url.startswith('http://localhost:8782/connect') and AU['calls'][-1][2]=={'action':'deny'} and not await p.query_selector('button.go'),[t,AU['calls']])
    AU['req']={'redirect_url':'https://evil.example/?code=1'};c,p=await page('phC',c=c);ok('already allowed, but elsewhere: refused','isn’t from Claude' in await p.inner_text('main'));AU['req']={'redirect_url':'https://claude.ai/api/mcp/auth_callback?code=D'};c,p=await page('phC',c=c);ok('already allowed: straight back',p.url.endswith('code=D'),p.url)
    AU['req']=None;c,p=await page('phC',c=c);ok('expired','expired' in await p.inner_text('main'));c,p=await page('phC','connect.html',c=c);ok('opened by hand','Start from Claude' in await p.inner_text('main'));await c.close()
    cc="[...document.querySelectorAll('#app section')].find(s=>(s.querySelector('h3')||{}).textContent==='Claude')"
    for cf in('phC','pcS','pcW','phD'):
        AU['grants']=[];c,p=await dv(br,cf);await c.route('https://*.supabase.co/auth/v1/user/oauth/**',oa);await p.reload();await p.wait_for_timeout(2200);await tab(p,'me','claude');await p.wait_for_timeout(700);t=await p.evaluate(cc+".innerText");ok(cf+' how to connect','Add a custom connector' in t and '/functions/v1/mcp' in await p.evaluate(cc+".querySelector('input').value"),t);r=await p.evaluate(CHECK);ok('layout',not r,r[:2]);await p.evaluate(cc+".scrollIntoView({block:'center'})");await p.screenshot(path=f'/tmp/c_{cf}.png')
        await p.evaluate("document.querySelector('#fab').click()");await p.wait_for_timeout(500);ok('no button before connecting',not await p.query_selector('#tx_cl'));await p.keyboard.press('Escape')
        AU['grants']=[{'client':{'id':'c1','name':'Claude'},'scopes':['email'],'granted_at':'2027-01-01T00:00:00Z'}];await p.reload();await p.wait_for_timeout(2300);await tab(p,'me','claude');await p.wait_for_timeout(700);ok('connected','Disconnect' in await p.evaluate(cc+".innerText"));r=await p.evaluate(CHECK);ok('layout',not r,r[:2])
        await p.evaluate("document.querySelector('#fab').click()");await p.wait_for_timeout(500);await p.fill('#tx_b','How much did I spend?');r=await p.evaluate("(()=>{const b=document.querySelector('#tx_cl').getBoundingClientRect(),c=document.querySelector('.txbox').getBoundingClientRect(),o=[...document.querySelectorAll('.txbox .btn')].map(x=>x.getBoundingClientRect());return[b.left>=c.left&&b.right<=c.right,new Set(o.slice(1).map(x=>Math.round(x.top))).size]})()");ok('button fits',r==[True,1],r);await p.screenshot(path=f'/tmp/c_ask_{cf}.png')
        await c.route('https://claude.ai/**',lambda r:r.fulfill(body='x'))
        async with c.expect_page() as np:await p.click('#tx_cl')
        u=(await np.value).url;ok('opens Claude with the text',u=='https://claude.ai/new?q=Ultimate%20App%3A%20How%20much%20did%20I%20spend%3F',u);ok('time zone saved',store['meta'].get('tz')=='Europe/Madrid')
        if cf=='phC':await p.evaluate("UA.cOff()");await p.wait_for_timeout(700);ok('disconnected',not AU['grants'] and 'Add a custom connector' in await p.evaluate(cc+".innerText"))
        ok('no errors',not p.errs,p.errs);await c.close()
    print('bad',bad)
asyncio.run(main())
