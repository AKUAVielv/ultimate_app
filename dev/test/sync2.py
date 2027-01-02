"""Two devices at once, and offline: nothing anybody saved gets lost."""
import os;src=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'gweb.py')).read().rsplit('async def main():',1)[0];exec(src)
MERGE=re.search(r"const same=[\s\S]*?\n return m\};",open('/home/claude/ultimate_app/backend.js').read())[0]
T="""()=>{%s;const J=JSON.stringify,o=[],ck=(n,a,b)=>{if(J(a)!==J(b))o.push(n+': '+J(a))};
ck('fields',merge({a:1,b:1,c:1},{a:2,b:1},{a:1,b:3,c:1,d:4}),{a:2,b:3,d:4});
ck('my delete, their change',merge({x:{v:1}},{},{x:{v:2}}),{x:{v:2}});
const L=(...x)=>x.map(i=>typeof i==='string'?{id:i}:i);
ck('both add',merge(L('a','b'),L('a','b','m'),L('a','t','b')),L('a','t','b','m'));
ck('one removes, one adds',merge(L('a','b','c'),L('a','c'),L('a','b','c','n')),L('a','c','n'));
ck('same item, other fields',merge([{id:'r',a:1,d:1}],[{id:'r',a:1,d:25}],[{id:'r',a:9,d:1}]),[{id:'r',a:9,d:25}]);
ck('my order, their addition',merge(L('a','b','c'),L('c','a','b'),L('a','b','c','n')),L('c','n','a','b'));
ck('their order, my addition',merge(L('a','b'),L('a','b','m'),L('b','a')),L('b','m','a'));
ck('names',merge(['x','y'],['y'],['x','y','z']),['y','z']);ck('pairs',merge([['d','h']],[['d','h'],['d','k']],[]),[['d','k']]);
ck('numbers are one value',merge([1,2],[1,2,3],[2]),[1,2,3]);ck('first time',merge(undefined,{a:1,l:L('m')},{b:2,l:L('t')}),{b:2,l:L('m','t'),a:1});return o}"""%MERGE
async def main():
  async with async_playwright() as pw:
    br=await pw.chromium.launch();store.update(json.loads(json.dumps(D)));store['meta'].update(inc=[{'id':'r','t':'Rent','a':500,'kind':'m','from':'2026-01','neg':True}],name='Test');G['mode']='off';M=lambda:store['meta']
    p0=await br.new_page();x=await p0.evaluate(T);ok('combining rules',not x,x)
    c1,a=await dev(br,'phC');c2,b=await dev(br,'pcS');st="S" # the app keeps its state private: act through the screen
    go=lambda p:p.evaluate("document.dispatchEvent(new Event('visibilitychange'))")
    setd=lambda p,c,v:p.evaluate("([c,v])=>{const i=document.querySelector('[data-c='+c+']');i.value=v;i.dispatchEvent(new Event('change',{bubbles:true}))}",[c,v])
    await tab(a,'me','notif');await tab(b,'me','notif');await a.wait_for_timeout(500)
    # both change different settings without having seen each other
    await a.evaluate("document.querySelector('[data-a=ntftg][data-k=h]').click()");await a.wait_for_timeout(1500);await b.evaluate("document.querySelector('[data-a=ntftg][data-k=b]').click()");await b.wait_for_timeout(2500)
    ok('both changes kept',M().get('ntf')=={'h':{'on':False},'b':{'on':False}},M().get('ntf'));ok('second device shows both',await b.evaluate("document.querySelector('[data-a=ntftg][data-k=h]').getAttribute('aria-checked')")=='false')
    await go(a);await a.wait_for_timeout(1200);ok('first device too',await a.evaluate("document.querySelector('[data-a=ntftg][data-k=b]').getAttribute('aria-checked')")=='false')
    # a change made elsewhere arrives in the very moment this device is saving (what happened on 1 Jan 2027)
    await a.evaluate("document.querySelector('[data-a=ntfhide]').click()");store['meta']=json.loads(json.dumps(M()));M()['inc'][0]['d']=15;VER['meta']=NOWV();await go(a);await a.wait_for_timeout(3000);ok('not lost',M()['inc'][0].get('d')==15 and M()['ntf'].get('hide') is True,[M()['inc'],M()['ntf']])
    await a.evaluate("document.querySelector('[data-a=ntfhide]').click()");await a.wait_for_timeout(1800);ok('nor by the next save',M()['inc'][0].get('d')==15 and not M()['ntf'].get('hide'),[M()['inc'],M()['ntf']])
    # offline
    await c1.set_offline(True);await c1.unroute('https://*.supabase.co/**');await a.evaluate("document.querySelector('[data-a=ntftg][data-k=m]').click()");await a.wait_for_timeout(1500)
    M()['name']='Other device';M()['list'].append({'id':'zz','t':'From the other device','cat':'watch'});VER['meta']=NOWV()
    await c1.set_offline(False);await c1.route('https://*.supabase.co/**',api);await a.evaluate("dispatchEvent(new Event('online'))");await a.wait_for_timeout(4500);ok('offline change and the other device’s',M()['ntf'].get('m')=={'on':False} and M()['name']=='Other device' and any(x['id']=='zz' for x in M()['list']),[M()['ntf'],M()['name']])
    # offline, closed and opened again later
    await c1.unroute('https://*.supabase.co/**');await c1.route('https://*.supabase.co/**',lambda r:r.abort());await a.evaluate("document.querySelector('[data-a=ntftg][data-k=s]').click()");await a.wait_for_timeout(1500);M()['name']='Third';VER['meta']=NOWV()
    await c1.unroute('https://*.supabase.co/**');await c1.route('https://*.supabase.co/**',api);await a.reload();await a.wait_for_timeout(4500);ok('after opening it again',M()['ntf'].get('s')=={'on':False} and M()['name']=='Third' and M()['inc'][0].get('d')==15,[M()['ntf'],M()['name']])
    n=len(WR);await a.wait_for_timeout(3000);await go(a);await a.wait_for_timeout(1500);ok('quiet afterwards',len(WR)==n,WR[n:]);ok('no errors',not a.errs+b.errs,a.errs+b.errs)
    await a.evaluate("UA.signOut()");await a.wait_for_timeout(1500);ok('signing out leaves nothing',not await a.evaluate("Object.keys(localStorage).filter(k=>k.startsWith('ua:b:')).length"));print('writes',WR,'bad',bad)
asyncio.run(main())
