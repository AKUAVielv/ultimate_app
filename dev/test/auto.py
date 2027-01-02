"""Automatic steps card and reminders of single habits, with a made-up server."""
import os;src=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'ntf.py')).read().rsplit('async def main():',1)[0];exec(src)
import hashlib
SL={'row':None,'calls':[]}
async def links(r):
    q=r.request
    if q.method=='OPTIONS':return await r.fulfill(status=200,headers=H)
    SL['calls'].append((q.method,q.post_data_json if q.post_data else None))
    if q.method=='DELETE':SL['row']=None;return await r.fulfill(status=204,headers=H)
    if q.method=='POST':SL['row']={'hash':q.post_data_json['hash'],'created_at':'2027-01-01T10:00:00Z','seen_at':None};return await r.fulfill(status=201,headers=H,json=None)
    x=SL['row'] and {k:v for k,v in SL['row'].items() if k!='hash'}
    if 'pgrst.object' in (q.headers.get('accept') or ''):return await (r.fulfill(headers=H,json=x) if x else r.fulfill(status=406,headers=H,json={'code':'PGRST116','details':'The result contains 0 rows','message':'none'}))
    await r.fulfill(headers=H,json=[x] if x else [])
sc="[...document.querySelectorAll('#app section')].find(s=>/^(Automatic steps|Pasos autom)/.test((s.querySelector('h3')||{}).textContent))"
HB="(()=>{document.querySelector('#tabs [data-v=me]').click();document.querySelector('.srow[data-v=habits]').click()})()"
async def main():
  async with async_playwright() as pw:
    br=await pw.chromium.launch();G['mode']='off'
    for cf in('phC','pcS','phD','pcW'):
      for lang in('en','es'):
        SL['row']=None;c,p=await dv(br,cf,lang);await p.evaluate(HB);await c.route('https://*.supabase.co/rest/v1/step_links**',links);await p.evaluate("UA.stLook()");await p.wait_for_timeout(700)
        E=p.evaluate;ok(cf+lang+' in Habits',await E("!!("+sc+")"))
        shot=lambda n:p.screenshot(path=f'/tmp/au_{cf}_{lang}_{n}.png')
        await E(sc+".scrollIntoView({block:'center'})");await p.wait_for_timeout(200);await shot(0);r=await E(CHECK);ok('layout before',not r,r[:2])
        await E(sc+".querySelector('button').click()");await p.wait_for_timeout(800);u=await E(sc+".querySelector('input').value");ok('address',u.startswith('https://') and '/functions/v1/steps/' in u and len(u.split('/')[-1])==43 and hashlib.sha256(u.split('/')[-1].encode()).hexdigest()==SL['row']['hash'],u)
        await E(sc+".scrollIntoView({block:'center'})");await p.wait_for_timeout(200);await shot(1);r=await E(CHECK);ok('layout waiting',not r,r[:2])
        SL['row']['seen_at']=(datetime.datetime.now(datetime.timezone.utc)).isoformat();await p.wait_for_timeout(10500);t=await E(sc+".innerText");ok('arrived',('today at' if lang=='en' else 'hoy a las') in t,t);await shot(2);r=await E(CHECK);ok('layout on',not r,r[:2])
        await E(sc+".querySelector('button').click()");await p.wait_for_timeout(600);ok('stopped',SL['row'] is None and await E("!localStorage.getItem('ua:st')"))
        # reminder in the editor
        H0=store['meta']['habits'];tid=H0[1]['id'];await E("localStorage.setItem('t:perm','default')")
        await E(f"document.querySelector('[data-a=iopen][data-id=\"{tid}\"]').click()");await p.wait_for_timeout(600);q="document.querySelector('#itpop [data-a=irem]')"
        await E(q+".scrollIntoView({block:'center'})");await p.wait_for_timeout(200);y=await E(q+".getBoundingClientRect().top");n0=len(PS['rows']);await E(q+".click()");await p.wait_for_timeout(1300);y2=await E(q+".getBoundingClientRect().top")
        ok('on, nothing moves',store['meta'].get('rem')=={tid:{'on':True,'t':'20:00'}} and abs(y-y2)<1,(store['meta'].get('rem'),y,y2));ok('asks for permission',len(PS['rows'])>=1,PS['rows']);PS['rows'].clear();await shot(3);r=await E(CHECK);ok('layout editor',not r,r[:2])
        await E("(()=>{const i=document.querySelector('#itpop [data-c=iremt]');i.value='18:30';i.dispatchEvent(new Event('change',{bubbles:true}))})()");await p.wait_for_timeout(900);ok('time',store['meta']['rem'][tid]=={'on':True,'t':'18:30'},store['meta']['rem'])
        await E(q+".click()");await p.wait_for_timeout(900);ok('off keeps the time',store['meta']['rem'][tid]=={'on':False,'t':'18:30'},store['meta']['rem']);ok('no errors',not p.errs,p.errs);await c.close()
    # steps card on Home: last update and the button to ask the phone
    hc="[...document.querySelectorAll('#app section')].find(s=>s.querySelector('.hst'))"
    for cf in('phC','phD','pcS','pcW'):
      for lang in('en','es'):
        SL['row']=None;c,p=await dv(br,cf,lang);await p.evaluate(HB);E=p.evaluate;await c.route('https://*.supabase.co/rest/v1/step_links**',links);await E("Object.defineProperty(navigator,'userAgent',{value:'Android'})");await E("UA.stLook()");await p.wait_for_timeout(500);await tab(p,'home');await p.wait_for_timeout(900);ok(cf+lang+' card, not set up',await E("!"+hc+".querySelector('.stq')"))
        SL['row']={'hash':'x','created_at':'2027-01-01T10:00:00Z','seen_at':datetime.datetime.now(datetime.timezone.utc).isoformat()};await E("UA.stLook()");await p.wait_for_timeout(900);t=await E(hc+".innerText");ok('last update',('Updated ' if lang=='en' else 'Actualizado ') in t,t);r=await E(CHECK);ok('layout',not r,r[:2]);await E(hc+".scrollIntoView({block:'center'})");await p.wait_for_timeout(200);await p.screenshot(path=f'/tmp/hs_{cf}_{lang}.png')
        y=await E(hc+".getBoundingClientRect().top");await p.route('http://localhost:8782/index.html?go=me&st=1',lambda r:r.abort());await E("(()=>{window._nav=[];if(window.navigation)navigation.addEventListener('navigate',e=>{_nav.push(e.destination.url)})})()");await E(hc+".querySelector('.stq').click()");await p.wait_for_timeout(300);ok('turning, still on Home',await E("!!document.querySelector('.stq.spin')") and abs(y-await E(hc+".getBoundingClientRect().top"))<1)
        SL['row']['seen_at']=(datetime.datetime.now(datetime.timezone.utc)+datetime.timedelta(seconds=5)).isoformat();await p.wait_for_timeout(2600);ok('done',await E("!document.querySelector('.stq.spin')&&!UA.stBusy()"));await E("document.querySelector('#app .hst').click()");await p.wait_for_timeout(300);ok('the card itself does nothing',await E("document.querySelector('#tabs [data-v=home]').classList.contains('on')"));bs=await E("(()=>{const s=getComputedStyle(document.querySelector('.stq'));return[s.borderTopWidth,s.backgroundColor,s.boxShadow]})()");ok('only the arrow',bs==['0px','rgba(0, 0, 0, 0)','none'],bs)
        for th in('track','tide'):
          store['meta']['theme']=th;VER['meta']=NOWV();await p.reload();await p.wait_for_timeout(2500);await E(HB);await E("Object.defineProperty(navigator,'userAgent',{value:'Android'})");await E("UA.stLook()");await tab(p,'day');await p.wait_for_timeout(1200);ok(th+' on Habits',await E("document.querySelectorAll('.stq').length")==1);r=await E(CHECK);ok('layout',not r,r[:2]);await E("document.querySelector('.stq').scrollIntoView({block:'center'})");await p.wait_for_timeout(300);await p.screenshot(path=f'/tmp/hb_{cf}_{lang}_{th}.png')
          y=await E("document.querySelector('.stq').closest('section').getBoundingClientRect().top");await E("document.querySelector('.stq').click()");await p.wait_for_timeout(300);ok('turning there',await E("!!document.querySelector('.stq.spin')") and abs(y-await E("document.querySelector('.stq').closest('section').getBoundingClientRect().top"))<1);SL['row']['seen_at']=(datetime.datetime.now(datetime.timezone.utc)+datetime.timedelta(seconds=9)).isoformat();await p.wait_for_timeout(2400);ok('done there',await E("!document.querySelector('.stq.spin')"))
        ok('no errors',not p.errs,p.errs);await c.close()
    c,p=await dv(br,'pcS');await p.evaluate(HB.replace('habits','claude'));await c.route('https://*.supabase.co/rest/v1/step_links**',links);await p.evaluate("(()=>{const t=document.querySelector('#setup');t.value=JSON.stringify({habits:[{name:'Steps',target:9000,reminder:'19:00'},{name:'Piano',target:20,unit:'min',reminder:'20:15'},{name:'Plain',reminder:null}],trackers:[{name:'Tea',target:2,unit:'cups',reminder:'17:00'},{name:'Swim',reminder:'16:00'}],settings:{watchlistOnHome:3,notifications:{habitReminders:false}}});document.querySelector('[data-a=import]').click()})()");await p.wait_for_timeout(1500);M=store['meta'];ids={x['id']:x['name'] for x in M['habits']+M.get('trackers',[])+M.get('acts',[])};got={ids.get(k):v['t'] for k,v in M.get('rem',{}).items()};ok('setup code',got.get('Piano')=='20:15' and got.get('Tea')=='17:00' and got.get('Swim')=='16:00' and '19:00' in got.values() and len(got)==4 and M['ntf']['r']=={'on':False} and M['pf']['nw']==3,(got,M.get('ntf'),M.get('pf')));await c.close();print('bad',bad)
asyncio.run(main())
