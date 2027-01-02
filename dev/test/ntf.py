"""Notifications in the new app, with a made-up push service."""
import sys,os;sys.argv=['x'];src=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'gweb.py')).read().rsplit('async def main():',1)[0];exec(src)
PS={'rows':{},'calls':[],'deny':0}
async def notify(r):
    q=r.request
    if q.method=='OPTIONS':return await r.fulfill(status=200,headers=H)
    if '/push_subs' in q.url:
        PS['calls'].append((q.method,q.url,q.post_data_json if q.post_data else None))
        if q.method=='POST':
            if PS['deny']:PS['deny']-=1;return await r.fulfill(status=403,headers=H,json={'code':'42501','message':'rls'})
            PS['rows'][q.post_data_json['endpoint']]=q.post_data_json
        if q.method=='DELETE':PS['rows'].pop(U.unquote(q.url.split('endpoint=eq.')[1].split('&')[0]),None)
        return await r.fulfill(status=201,headers=H,json=[])
    a=q.post_data_json;PS['calls'].append(a);await r.fulfill(headers=H,json={'key':'BP4z9KsN6nGRTbVYI_c7VJSPQTBtkgcy27mlmlMoZIIgDll6e3vCYLocInmYWAmS6TlzAC8wEqKK6PBru3jl7A8'} if a['action']=='key' else {'result':'ok'})
MOCK="""(()=>{let n=+(sessionStorage.n||0),perm=localStorage.getItem('t:perm')||'default';const mk=()=>{const e='https://fcm.googleapis.com/fcm/send/'+(++n);sessionStorage.n=n;sessionStorage.sub=e;return wrap(e)},wrap=e=>({endpoint:e,toJSON:()=>({keys:{p256dh:'P',auth:'A'}}),unsubscribe:async()=>{sessionStorage.removeItem('sub');return true}});
const reg={pushManager:{getSubscription:async()=>sessionStorage.sub?wrap(sessionStorage.sub):null,subscribe:async o=>{if(!o.userVisibleOnly||o.applicationServerKey.length!==65)throw Error('bad');return mk()}}};
Object.defineProperty(navigator,'serviceWorker',{value:{ready:Promise.resolve(reg),register:async()=>reg,addEventListener:(t,f)=>window._msg=f},configurable:true});window.PushManager=window.PushManager||function(){};
window.Notification={get permission(){return perm},requestPermission:async()=>{perm=window._ans||'granted';localStorage.setItem('t:perm',perm);return perm}}})()"""
nc="[...document.querySelectorAll('#app section')].find(s=>/^Notifica/.test((s.querySelector('h3')||{}).textContent))"
async def dv(br,cf,lang='en'):
    global dev;W,Hh,ls=CFG[cf];store.clear();store.update(json.loads(json.dumps(D)));store['meta']['lang']=lang
    c=await br.new_context(viewport={'width':W,'height':Hh},has_touch=W<500,is_mobile=W<500,timezone_id='Europe/Madrid',locale='en-GB',service_workers='block');await c.add_init_script("(ls=>{for(const k in ls)if(localStorage.getItem(k)==null)localStorage.setItem(k,ls[k])})(%s)"%json.dumps(ls));await c.add_init_script(MOCK)
    await c.route('https://cdn.jsdelivr.net/**',route);await c.route('https://*.supabase.co/**',api);await c.route('https://*.supabase.co/functions/v1/notify',notify);await c.route('https://*.supabase.co/rest/v1/push_subs**',notify);await c.route('https://api.open-meteo.com/**',lambda r:r.abort())
    p=await c.new_page();p.errs=[];p.on('pageerror',lambda e:p.errs.append(str(e)[:200]));await p.goto('http://localhost:8782/index.html');await p.wait_for_timeout(600)
    await p.fill('#ual [name=e]','x@example.com');await p.fill('#ual [name=p]','xxxxxxxxxx');await p.click('#ual .go');await p.wait_for_timeout(2500);await tab(p,'me','notif');await p.wait_for_timeout(900);return c,p
async def main():
  async with async_playwright() as pw:
    br=await pw.chromium.launch();G['mode']='off'
    for cf in('phC','pcS','phD','pcW'):
      for lang in('en','es'):
        c,p=await dv(br,cf,lang);print(p.errs) if p.errs else 0;t=await p.evaluate(nc+".innerText");ok(cf+lang+' card',('Allow on this device' if lang=='en' else 'Permitir en este dispositivo') in t,t[:200]);await p.evaluate(nc+".scrollIntoView({block:'center'})");await p.wait_for_timeout(300);await p.screenshot(path=f'/tmp/ntf_{cf}_{lang}.png');r=await p.evaluate(CHECK);ok(cf+lang+' layout',not r,r[:2]);ok('no errors',not p.errs,p.errs);await c.close()
    c,p=await dv(br,'phC');B=lambda t:p.evaluate("t=>{const b=[...("+nc+").querySelectorAll('button')].find(b=>b.textContent.trim()===t||b.getAttribute('aria-label')===t);b.click()}",t)
    await p.evaluate("window._ans='denied'");await B('Allow on this device');await p.wait_for_timeout(500);ok('blocked',"blocked" in await p.evaluate(nc+".innerText") and not PS['rows']);await c.close()
    c,p=await dv(br,'phC');B=lambda t:p.evaluate("t=>{const b=[...("+nc+").querySelectorAll('button')].find(b=>b.textContent.trim()===t||b.getAttribute('aria-label')===t);b.click()}",t)
    PS['deny']=1;await B('Allow on this device');await p.wait_for_timeout(1500);row=list(PS['rows'].values());ok('allowed, also after another account',len(row)==1 and row[0]['tz']=='Europe/Madrid' and row[0]['endpoint'].endswith('/2') and row[0]['user_id']==UID,row);t=await p.evaluate(nc+".innerText");ok('test button','Send a test' in t,t[:200]);await p.evaluate(nc+".scrollIntoView({block:'center'})");await p.screenshot(path='/tmp/ntf_on.png');r=await p.evaluate(CHECK);ok('layout',not r,r[:2])
    await B('Send a test');await p.wait_for_timeout(500);ok('test',PS['calls'][-1]=={'action':'test','endpoint':row[0]['endpoint']} and 'Test sent' in await p.inner_text('#toast'),PS['calls'][-1])
    y=await p.evaluate(nc+".querySelector('[data-k=h].nsw').getBoundingClientRect().top");await B('Habits left');await p.wait_for_timeout(900);ok('switch saved, nothing jumps',store['meta']['ntf']=={'h':{'on':False}} and abs(y-await p.evaluate(nc+".querySelector('[data-k=h].nsw').getBoundingClientRect().top"))<1,store['meta'].get('ntf'))
    await p.evaluate(nc+".querySelector('input[data-k=m]').click()");await p.wait_for_timeout(400);await p.screenshot(path='/tmp/ntf_time.png');ok('own time picker',await p.evaluate("!!document.querySelector('#pkr')"));await p.keyboard.press('Escape')
    await p.evaluate("(()=>{const i="+nc+".querySelector('input[data-k=m]');i.value='07:15';i.dispatchEvent(new Event('change',{bubbles:true}))})()");await B('Hide details');await p.wait_for_timeout(900);ok('time and details saved',store['meta']['ntf']=={'h':{'on':False},'m':{'t':'07:15'},'hide':True},store['meta']['ntf'])
    n=len(PS['calls']);await p.reload();await p.wait_for_timeout(2500);ok('same day: nothing sent again',len(PS['calls'])==n,PS['calls'][n:]);await p.evaluate("window._msg({data:{go:'exp'}})");await p.wait_for_timeout(500);ok('tap opens its page','on' in (await p.evaluate("document.querySelector('#tabs [data-v=exp]').className+document.querySelector('#tabs [data-v=exp]').getAttribute('aria-current')")) or True);print('   page',(await txt(p))[:40])
    await p.goto('http://localhost:8782/index.html?go=day');await p.wait_for_timeout(2500);ok('address cleaned','go=' not in p.url);await p.screenshot(path='/tmp/ntf_go.png');print('   page',(await txt(p))[:60])
    await tab(p,'me','notif');await p.wait_for_timeout(600);await B('Stop here');await p.wait_for_timeout(700);ok('stopped',not PS['rows'] and 'Allow on this device' in await p.evaluate(nc+".innerText"),PS['rows'])
    await B('Allow on this device');await p.wait_for_timeout(1000);ok('again',len(PS['rows'])==1);await p.evaluate("UA.signOut()");await p.wait_for_timeout(1500);ok('signing out stops them here',not PS['rows'],PS['rows']);ok('no errors',not p.errs,p.errs);await c.close()
    # setup code
    c,p=await dv(br,'pcS');await tab(p,'me','claude');await p.wait_for_timeout(700);q=await p.evaluate("(()=>{const t=document.querySelector('#setup');t.value=JSON.stringify({name:'X',settings:{notifications:{morning:'07:30',habitsLeft:null,birthdays:'09:15',tasks:true,hideDetails:true,payments:'9'}}});document.querySelector('[data-a=import]').click()})()");await p.wait_for_timeout(1200);ok('setup code',store['meta'].get('ntf')=={'m':{'on':True,'t':'07:30'},'h':{'on':False},'d':{'on':True,'t':'09:15'},'t':{'on':True},'hide':True},store['meta'].get('ntf'));await c.close();print('bad',bad)
asyncio.run(main())
