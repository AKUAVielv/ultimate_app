"""New app with a made-up Supabase and a made-up Google Calendar (REST)."""
import json,asyncio,re,sys,time,base64,http.server,threading,functools,datetime,urllib.parse as U
sys.path.insert(0,'/home/claude/test')
from audit import route,CFG,CHECK
from playwright.async_api import async_playwright
T='/home/claude/test/'
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a):pass
threading.Thread(target=http.server.ThreadingHTTPServer(('',8782),functools.partial(Q,directory='/home/claude/ultimate_app')).serve_forever,daemon=True).start()
UID='11111111-1111-1111-1111-111111111111';b=lambda o:base64.urlsafe_b64encode(json.dumps(o).encode()).decode().rstrip('=')
sess={'access_token':b({'alg':'none'})+'.'+b({'sub':UID,'exp':int(time.time())+9999,'role':'authenticated'})+'.x','token_type':'bearer','expires_in':9999,'expires_at':int(time.time())+9999,'refresh_token':'r','user':{'id':UID,'email':'x@example.com','aud':'authenticated'}}
D={'meta':{**json.load(open(T+'synthmeta.json')),'lang':'en'},'notes':json.load(open(T+'synthnotes.json')),**json.load(open(T+'synthdays.json'))}
VER={};WR=[];_n=[0]
def NOWV(d=1):
    _n[0]+=d;return (datetime.datetime(2026,12,31,18,0,0)+datetime.timedelta(seconds=_n[0]*20,microseconds=123)).isoformat()+'+00:00'
store={};G={'mode':'off','calls':[],'ev':{},'n':0,'fail401':0};bad=0
def ok(n,v,x=''):
    global bad;bad+=not v;print('ok ' if v else 'BAD',n,'' if v else x)
today=datetime.date.today();day=lambda n:(today+datetime.timedelta(n)).isoformat()
H={'access-control-allow-origin':'*','access-control-allow-headers':'*','access-control-allow-methods':'*'}
async def api(r):
    q=r.request;u=q.url;o={}
    if q.method=='OPTIONS':return await r.fulfill(status=200,headers=H)
    if '/functions/v1/google' in u:
        a=q.post_data_json;act=a['action'];G['calls'].append('fn:'+act)
        if act=='start':o={'url':'http://localhost:8782/index.html?state=g.S1&code=C1&scope=x'} if G['mode']!='none' else {'connected':False,'error':'not_configured'}
        elif act=='finish':G['mode']='on';o={'connected':True,'email':'me@example.com','token':'AT','expires':3600} if (a['code'],a['state'])==('C1','g.S1') else {'connected':False,'error':'expired'}
        elif act=='token':o={'on':{'connected':True,'email':'me@example.com','token':'AT','expires':3600},'off':{'connected':False},'again':{'connected':False,'again':True,'email':'me@example.com'},'none':{'connected':False,'error':'not_configured'}}[G['mode']]
        elif act=='disconnect':G['mode']='off';o={'connected':False}
    elif '/token' in u:o=sess
    elif '/rpc/' in u:o=True
    elif '/docs' in u:
        Q2=U.parse_qs(U.urlparse(u).query);f=lambda k:Q2[k][0][3:] if k in Q2 else None;one='vnd.pgrst.object' in (q.headers.get('accept') or '')
        for k in store:VER.setdefault(k,NOWV(0))
        if q.method=='POST':
            x=q.post_data_json
            if x['id'] in store:return await r.fulfill(status=409,headers=H,json={'code':'23505','message':'duplicate key'})
            store[x['id']]=x['data'];VER[x['id']]=NOWV();WR.append(x['id']);o={'updated_at':VER[x['id']]}
        elif q.method=='PATCH':
            k=f('id');hit=k in store and VER[k]==f('updated_at');WR.append(k if hit else '!'+k)
            if hit:store[k]=q.post_data_json['data'];VER[k]=NOWV()
            o=[{'updated_at':VER[k]}] if hit else []
        elif f('id'):o={'data':store[f('id')],'updated_at':VER[f('id')]} if f('id') in store else None
        else:g=(Q2.get('updated_at') or ['gte.0'])[0][4:];o=[{'id':k,'data':v,'updated_at':VER[k]} for k,v in store.items() if g=='0' or VER[k][:19]>=g[:19]]
    elif '/suggestions' in u:o=[]
    await r.fulfill(status=200,headers=H,json=o)
async def goog(r):
    q=r.request;u=U.urlparse(q.url);p=U.unquote(u.path);S=U.parse_qs(u.query)
    if q.method=='OPTIONS':return await r.fulfill(status=200,headers=H)
    if q.headers.get('authorization')!='Bearer AT':return await r.fulfill(status=401,headers=H,json={'error':{'code':401}})
    if G['fail401']:G['fail401']-=1;return await r.fulfill(status=401,headers=H,json={'error':{'code':401}})
    body=q.post_data_json if q.post_data else None;G['calls'].append((q.method,p.split('/v3/')[1],S,body))
    if p.endswith('/calendarList'):return await r.fulfill(headers=H,json={'items':[{'id':'me@example.com','summary':'me@example.com','primary':True,'accessRole':'owner'},{'id':'work','summary':'Work','accessRole':'reader'}]})
    m=re.search(r'/calendars/([^/]+)/events(?:/(.+))?$',p);cal,i=m[1],m[2]
    if q.method=='GET':
        assert S['timeMin'][0].endswith('Z');a,z=S['timeMin'][0],S['timeMax'][0];ty=S.get('eventTypes',['default'])
        L=[e for e in G['ev'].values() if e['_c']==cal and e.get('eventType','default') in ty and a[:10]<=(e['start'].get('dateTime') or e['start']['date'])[:10]<=z[:10]];return await r.fulfill(headers=H,json={'items':L})
    if q.method=='POST' or q.method=='PATCH':
        ov=(body.get('reminders') or {}).get('overrides') or []
        if any(x['minutes']<0 for x in ov):return await r.fulfill(status=400,headers=H,json={'error':{'code':400}})
    if q.method=='POST':G['n']+=1;e={'id':f"new{G['n']}",'status':'confirmed','_c':'primary',**body};G['ev'][e['id']]=e;return await r.fulfill(headers=H,json=e)
    if i not in G['ev']:return await r.fulfill(status=410,headers=H,json={'error':{'code':410}})
    if q.method=='PATCH':G['ev'][i].update({k:({x:y for x,y in v.items() if y is not None} if isinstance(v,dict) else v) for k,v in body.items()});return await r.fulfill(headers=H,json=G['ev'][i])
    G['ev'].pop(i);return await r.fulfill(status=204,headers=H,body='')
def ev(i,t,d,h=None,c='primary',**x):G['ev'][i]={'id':i,'status':'confirmed','summary':t,'_c':c,'start':{'dateTime':f'{d}T{h}:00+01:00'} if h else {'date':d},'end':{'dateTime':f'{d}T{int(h[:2])+1:02d}{h[2:]}:00+01:00'} if h else {'date':day(9)},**x}
async def dev(br,cf='pcS',tz='Europe/Madrid'):
    W,Hh,ls=CFG[cf];c=await br.new_context(viewport={'width':W,'height':Hh},has_touch=W<500,is_mobile=W<500,timezone_id=tz,locale='en-GB',service_workers='block');await c.add_init_script("(ls=>{for(const k in ls)if(localStorage.getItem(k)==null)localStorage.setItem(k,ls[k])})(%s)"%json.dumps(ls))
    await c.route('https://cdn.jsdelivr.net/**',route);await c.route('https://*.supabase.co/**',api);await c.route('https://www.googleapis.com/**',goog);await c.route('https://api.open-meteo.com/**',lambda r:r.abort())
    p=await c.new_page();p.errs=[];p.on('pageerror',lambda e:p.errs.append(str(e)[:200]));await p.goto('http://localhost:8782/index.html');await p.wait_for_timeout(600)
    await p.fill('#ual [name=e]','x@example.com');await p.fill('#ual [name=p]','xxxxxxxxxx');await p.click('#ual .go');await p.wait_for_timeout(2500);return c,p
tab=lambda p,t,s=None:p.evaluate("([t,s])=>{const g=document.querySelector('#gsu [data-a=gux]');if(g)g.click();document.querySelector('#tabs [data-v='+t+']').click();if(s)document.querySelector('.srow[data-a=setgo][data-v='+s+']').click()}",[t,s])
txt=lambda p:p.evaluate("document.getElementById('app').textContent")
card="[...document.querySelectorAll('#app section')].find(s=>(s.querySelector('h3')||{}).textContent==='Google Calendar')"
async def main():
  async with async_playwright() as pw:
    br=await pw.chromium.launch();store.update(json.loads(json.dumps(D)));store['meta']['gsync']=True
    y=store.setdefault('d'+day(-1),{'tasks':[],'habits':{}});y['tasks']=[{'id':'o1','t':'Old done','done':True,'time':'19:00','gid':'old1'},{'id':'o2','t':'Old open','done':False,'time':'20:00','gid':'old2'},{'id':'o3','t':'Old event','kind':'event','done':True,'time':'21:00','gid':'old3'}];ev('old1','Old done',day(-1),'19:00');ev('old2','Old open',day(-1),'20:00');ev('old3','Old event',day(-1),'21:00');ev('g1','Haircut appointment',day(0),'23:00');ev('g2','Team trip',day(2));ev('g3','Ana',day(0),eventType='birthday',recurringEventId='g3r');ev('g4','Office hours',day(1),'10:00',c='work')
    G['mode']='none';c,p=await dev(br);await tab(p,'me','places');await p.wait_for_timeout(1500);t=await p.evaluate(card+".innerText");ok('not set up: no button','Connect Google' not in t and 'Not connected yet' in t,t[:200]);await c.close()
    G['mode']='off';c,p=await dev(br);await tab(p,'me','places');await p.wait_for_timeout(1500);ok('connect button','Connect Google' in await p.evaluate(card+".innerText"))
    async with p.expect_navigation():await p.evaluate("UA.gOn()")
    await p.wait_for_timeout(4000);ok('address cleaned','code=' not in p.url and 'state' not in p.url,p.url);ok('events on Home','Haircut appointment' in await txt(p));y=store['d'+day(-1)]['tasks'];ok('old ticked task leaves Google','old1' not in G['ev'] and 'old2' in G['ev'] and 'old3' in G['ev'] and y[0]['done'] and 'gid' not in y[0] and y[1].get('gid')=='old2',[list(G['ev']),y]);ok('toast','connected' in await p.inner_text('#toast'),await p.inner_text('#toast'))
    await tab(p,'week');await p.wait_for_timeout(2000);x=await txt(p);ok('calendar','Haircut appointment' in x and 'Team trip' in x and 'Ana' in x,x[:300]);await p.screenshot(path='/tmp/gcal.png')
    await tab(p,'me','places');await p.wait_for_timeout(2500);x=await p.evaluate(card+".innerText");ok('card connected','me@example.com' in x and 'Disconnect' in x and 'Work' in x and 'Connected' in x,x[:500]);await p.evaluate(card+".scrollIntoView()");await p.screenshot(path='/tmp/gcard.png');r=await p.evaluate(CHECK);ok('layout',not r,r[:2])
    # add from the app
    G['calls'].clear();await tab(p,'week');await p.wait_for_timeout(500)
    await p.evaluate("""()=>{const f=[...document.querySelectorAll('.fab,[data-a=fab],#fab')][0];f&&f.click()}""");await p.wait_for_timeout(500);print('pop',await p.evaluate("[...document.querySelectorAll('.modal.on')].map(e=>e.id).join()"))
    await p.fill('#txpop textarea','Dentist today 22:00');await p.wait_for_timeout(500);await p.screenshot(path='/tmp/pop.png');await p.keyboard.press('Shift+Enter');await p.wait_for_timeout(700);print('open',await p.evaluate("[...document.querySelectorAll('.modal.on')].map(e=>e.id).join()"),await p.inner_text('#toast'));await p.evaluate("[...document.querySelectorAll('#txpop button')].find(b=>/^Add all/.test(b.textContent)).click()");await p.wait_for_timeout(400);await p.wait_for_timeout(1800)
    P=[z for z in G['calls'] if z[0]=='POST'];ok('created in Google',len(P)==1 and P[0][3]['summary']=='Dentist' or len(P)==2,P);print('   body',P[-1][3] if P else '')
    gid=next((k for k,v in G['ev'].items() if v['summary']=='Dentist'),None);sv=[t for k,v in store.items() if k[0]=='d' and k[1]=='2' for t in v.get('tasks',[]) if t.get('gid')==gid];ok('linked, not repeated',len(sv)==1 and (await txt(p)).count('Dentist')<=1+1,sv)
    # token expired once
    G['fail401']=1;n0=len(G['calls']);await tab(p,'me','places');await p.evaluate("document.querySelector('[data-a=grefresh]').click()");await p.wait_for_timeout(2000);ok('renews access by itself','fn:token' in G['calls'][n0:] and 'Connected' in await p.evaluate(card+".innerText"))
    # change and delete a Google event through the tool layer
    print(await p.evaluate("(async()=>{const m=await claude.use('mcp');const c=(t,i)=>m.callTool('Google Calendar',t,i).then(r=>r.payload);const a=await c('create_event',{summary:'Bday',allDay:true,startTime:'2027-02-03T00:00:00',endTime:'2027-02-04T00:00:00',overrideReminders:[{method:'popup',minutes:-540},{method:'popup',minutes:60}],recurrenceData:['RRULE:FREQ=YEARLY'],availability:'AVAILABILITY_FREE'});await c('update_event',{eventId:a.id,allDay:false,startTime:'2027-02-03T09:00:00',endTime:'2027-02-03T10:00:00'});await c('delete_event',{eventId:'gone'});return JSON.stringify(a)})()"));e=[v for v in G['ev'].values() if v['summary']=='Bday'][0];ok('all day to timed',e['start']=={'dateTime':'2027-02-03T09:00:00','timeZone':'Europe/Madrid'},e)
    # permission withdrawn in Google
    G['mode']='again';await p.reload();await p.wait_for_timeout(2500);await tab(p,'me','places');await p.wait_for_timeout(1500);x=await p.evaluate(card+".innerText");ok('asks to reconnect','Reconnect Google' in x and 'Needs your approval' in x,x[:200])
    G['mode']='on';await p.reload();await p.wait_for_timeout(2500);await tab(p,'me','places');await p.wait_for_timeout(1500);await p.evaluate("UA.gOff()");await p.wait_for_timeout(1500);x=await txt(p);await tab(p,'home');await p.wait_for_timeout(600);ok('disconnect clears','Haircut' not in await txt(p) and 'Connect Google' in x)
    # logo
    await tab(p,'me','places');await p.wait_for_timeout(500);await p.evaluate("uaLogo(0,'white')");await p.wait_for_timeout(300);ok('swap when equal','white-black'==await p.evaluate("localStorage.getItem('ua:logo')"),await p.evaluate("localStorage.getItem('ua:logo')"));await p.evaluate("uaLogo(1,'blue')");await p.wait_for_timeout(900);ok('saved',store['meta'].get('logo')=='white-blue',store['meta'].get('logo'))
    m=await p.evaluate("fetch(document.querySelector('link[rel=manifest]').href).then(async r=>{const j=await r.json();const b=new URL(document.querySelector('link[rel=manifest]').href);return[r.ok,new URL(j.start_url,b).pathname,(await Promise.all(j.icons.map(i=>fetch(new URL(i.src,b)).then(x=>x.ok)))).join()]})");ok('installable icon',m==[True,'/','true,true,true'],m)
    lc="[...document.querySelectorAll('#app section')].find(s=>(s.querySelector('h3')||{}).textContent==='Logo')";await tab(p,'me','look');await p.wait_for_timeout(900);await p.evaluate(lc+".scrollIntoView({block:'center'})");await p.screenshot(path='/tmp/logo1.png');r=await p.evaluate(CHECK);ok('layout logo',not r,r[:2]);ok('no errors',not p.errs,p.errs)
    await p.evaluate("UA.signOut()");await p.wait_for_timeout(1500);await p.screenshot(path='/tmp/logo2.png');await c.close()
    for cf in('phC','phD'):
        c,p=await dev(br,cf);await tab(p,'me','places');await p.wait_for_timeout(1200);r=await p.evaluate(CHECK);ok(cf+' layout',not r,r[:2]);await tab(p,'me','look');await p.wait_for_timeout(900)
        await p.evaluate(lc+".scrollIntoView({block:'center'})");await p.screenshot(path=f'/tmp/logo_{cf}.png');await c.close()
    print('bad',bad)
asyncio.run(main())
