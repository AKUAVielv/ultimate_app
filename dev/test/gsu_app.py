# new Settings and guided setup. python3 gsu.py <view> <lang> <theme:n|d>
import asyncio
from audit import *
import audit
def nostub(lang):
  from audit_stub import stub,OWN
  s=stub(lang);i=s.index('const store=')+12;j=s.index(',evs=',i);return s[:i]+'{}'+s[j:]
SNAP="JSON.stringify(Object.fromEntries(Object.entries(__store).map(([k,v])=>{if(k.endsWith('/meta')){v={...v};delete v.gs;delete v.tz;delete v.utr}return[k,v]})))"
async def main():
 V,lang,th=(sys.argv[1:]+['phC','en','track:n'][len(sys.argv)-1:])[:3];t,m=th.split(':');bad=0;k=f'{V}_{lang}_{t}_{m}'
 def ok(n,v,x=''):
  nonlocal bad
  if not v:bad+=1;print('BAD',k,n,x)
 FIT="(()=>{const e=document.querySelector('#gsu>.gsw'),b=e.getBoundingClientRect(),q=e.querySelector('.gsb'),R=[];if(b.top<-1||b.bottom>innerHeight+1||b.left<-1||b.right>innerWidth+1)R.push('outside');if(q.scrollWidth>q.clientWidth+1)R.push('wide '+q.scrollWidth+'>'+q.clientWidth);q.querySelectorAll('*').forEach(x=>{const r=x.getBoundingClientRect(),c=q.getBoundingClientRect();if(r.width&&r.right>c.right+1&&!x.closest('.xscroll,.sps,svg'))R.push('over '+x.className+' '+x.textContent.slice(0,20))});[...q.children].forEach(x=>{if(x.scrollHeight>x.clientHeight+3)R.push('cut '+x.className+' '+x.scrollHeight+'>'+x.clientHeight)});if(/undefined|NaN|\\[object/.test(q.textContent))R.push('text');return R.slice(0,4)})()"
 async with async_playwright() as p:
  b=await p.chromium.launch()
  # 1. an account with everything: Settings
  ctx,pg,errs=await newpage(b,V,lang,t,'n');E=pg.evaluate;W=pg.wait_for_timeout
  await W(1500)
  for _ in range(5):
   await E("m=>{const q=Object.keys(__store).find(k=>k.endsWith('/meta')),M=JSON.parse(JSON.stringify(__store[q]));M.mood=m;M.real=M.glass=true;return claude.use('db').then(d=>d.doc(q).set(M))}",'day' if m=='d' else 'night');await W(700)
   if await E("document.body.classList.contains('real')"):break
  ok('sample data reached the app',await E("document.body.classList.contains('real')"))
  ok('not by itself',not await E("!!document.getElementById('gsu')"))
  await E("document.querySelector('#tabs [data-v=me]').click()");await W(900);await pg.screenshot(path=f'shots/gs_{k}_menu.png');ok('menu layout',not await E(CHECK),await E(CHECK))
  S0=await E(SNAP);secs=await E("[...document.querySelectorAll('.srow[data-a=setgo]')].map(e=>e.dataset.v)");ok('sections',len(secs)>=6,secs);names=[]
  for v in secs:
   await E("v=>document.querySelector(`.srow[data-a=setgo][data-v=${v}]`).click()",v);await W(700);ok('section '+v,not await E(CHECK),await E(CHECK));n=await E("[...document.querySelectorAll('#app section[data-sc]')].map(e=>e.dataset.sc)");names+=n;ok('cards '+v,n);ok('top '+v,await E('scrollY')<5)
   if v in('you','habits','money'):await pg.screenshot(path=f'shots/gs_{k}_{v}.png',full_page=True)
   if await E("!!document.querySelector('[data-a=setback]')"):await E("document.querySelector('[data-a=setback]').click()");await W(300)
  ok('all cards once',len(names)==len(set(names)) and len(names)>=27,names)
  for q,w in (('moneda','Units'),('copia','Backup')) if lang=='es' else (('currency','Units'),('backup','Backup'),('dark','Theme')):
   await pg.fill('#stq',q);await W(200);ok('search '+q,await E("document.querySelectorAll('#stres .srow').length")>0);ok('focus',await E("document.activeElement.id")=='stq')
   if q in('moneda','currency'):await pg.screenshot(path=f'shots/gs_{k}_find.png')
   await E("document.querySelector('#stres .srow').click()");await W(500);ok('goes to '+w,await E("w=>{const e=[...document.querySelectorAll('#app section[data-sc]')].find(e=>e.dataset.sc===w);if(!e)return false;const r=e.getBoundingClientRect();return r.top>=-2&&r.top<innerHeight*.75}",w));await E("document.querySelector('#tabs [data-v=me]').click()");await W(300)
  # 2. setup opened in an account with data: walk through everything with Next and nothing changes
  await E("document.querySelector('[data-a=guopen]').click()");await W(500);ok('opens',await E("!!document.querySelector('#gsu.on .slist')"));ok('list fit',not await E(FIT),await E(FIT));await pg.screenshot(path=f'shots/gs_{k}_list.png')
  await E("document.querySelector('[data-a=gugo]').click()");await W(300);n=0
  while await E("!!document.querySelector('[data-a=gunext]')") and n<20:
   n+=1;q=await E("document.querySelector('.gsti b').textContent");f=await E(FIT);ok('step '+q,not f,f);await pg.screenshot(path=f'shots/gs_{k}_s{n:02d}.png');await E("document.querySelector('[data-a=gunext]').click()");await W(350)
  ok('steps',n>=12,n);await W(600);S1=await E(SNAP);ok('NOTHING CHANGED after going through it',S0==S1,[i for i in range(min(len(S0),len(S1))) if S0[i]!=S1[i]][:1] and (lambda i:(S0[i-60:i+60],S1[i-60:i+60]))([i for i in range(min(len(S0),len(S1))) if S0[i]!=S1[i]][0]))
  # switch off and on again: everything back as it was
  for st,a in(('hab','habsw'),('trk','trksw')):
   await E("s=>document.querySelector(`[data-a=gugo][data-v=${s}]`).click()",st);await W(300);ids=await E("a=>[...document.querySelectorAll(`#gsu .nsw.on[data-a=${a}]`)].map(e=>e.dataset.k)",a);ok('some on '+st,ids)
   for i in ids:
    for _ in(0,1):await E("([a,i])=>document.querySelector(`#gsu .nsw[data-a=${a}][data-k=\"${CSS.escape(i)}\"]`).click()",[a,i]);await W(160)
   await W(500);on2=await E("a=>[...document.querySelectorAll(`#gsu .nsw.on[data-a=${a}]`)].map(e=>e.dataset.k)",a);ok('back on '+st,ids==on2,(ids,on2));await E("document.querySelector('[data-a=gulist]').click()");await W(200)
  N="((o)=>{const q=Object.keys(o).find(k=>k.endsWith('/meta')),v=JSON.parse(JSON.stringify(o[q]));return[v.habits.map(h=>h.id+h.name+(h.target||'')+h.created+!!h.ended).sort(),(v.trackers||[]).map(x=>JSON.stringify(x)),(v.acts||[]).map(x=>x.id+x.name),(v.goals||[]).length,(v.list||[]).length,(v.watch||[]).length,(v.inc||[]).length]})"
  a=json.loads(S0);a1=await E("o=>JSON.stringify("+N+"(o))",a);a2=await E("JSON.stringify("+N+"(__store))");ok('same items after off and on',a1==a2,(a1[:900],a2[:900]))
  days=lambda o:{x:y for x,y in o.items() if not x.endswith('/meta')};ok('days untouched',days(a)==days(json.loads(await E(SNAP))))
  # see the app, and close
  await E("document.querySelector('[data-a=gumin]').click()");await W(300);ok('pill',await E("!!document.getElementById('gspill')&&!document.querySelector('#gsu.on')"));await pg.screenshot(path=f'shots/gs_{k}_pill.png');await E("document.getElementById('gspill').click()");await W(300);ok('pill back',await E("!!document.querySelector('#gsu.on')"))
  await E("document.querySelector('[data-a=gux]').click()");await W(300);ok('closed',not await E("!!document.getElementById('gsu')"));ok('errors',not errs,errs[:3]);await ctx.close()
  # 3. a new account
  o=audit.stub;audit.stub=lambda l,th=None:nostub(l);ctx,pg,errs=await newpage(b,V,lang,None,'n');audit.stub=o;E=pg.evaluate;W=pg.wait_for_timeout;await W(900)
  G="(f)=>{const v=__store[Object.keys(__store).find(k=>k.endsWith('/meta'))];return Function('m','return '+f)(v)}"
  ok('new: opens',await E("!!document.querySelector('#gsu.on [data-a=gunext]')"));await pg.screenshot(path=f'shots/gs_{k}_new.png');ok('new: fit',not await E(FIT),await E(FIT))
  nx=lambda a='gunext':E("a=>document.querySelector(`[data-a=${a}]`).click()",a)
  await pg.fill('#gsu input[data-c=name]','Ana');await pg.keyboard.press('Tab');await W(300)
  async def to(s):
   await E("document.querySelector('[data-a=gulist]')?.click()");await W(150);await E("s=>document.querySelector(`[data-a=gugo][data-v=${s}]`).click()",s);await W(300)
  await to('hab');ok('new: only steps on',await E("document.querySelectorAll('#gsu .nsw.on[data-a=habsw]').length")==1);await pg.screenshot(path=f'shots/gs_{k}_newhab.png')
  await E("document.querySelector('#gsu [data-k=\"+read\"]').click()");await W(300);ok('new: read on',await E("document.querySelectorAll('#gsu .nsw.on[data-a=habsw]').length")==2)
  await pg.fill('#gsu form[data-enter=addhabit] input','Push-ups 50');await pg.keyboard.press('Enter');await W(400);ok('new: own habit',await E("document.querySelectorAll('#gsu .nsw.on[data-a=habsw]').length")==3);ok('new: focus stays',await E("!!document.activeElement.closest('#gsu form[data-enter=addhabit]')"))
  await E("document.querySelector('#gsu .itn[data-a=iopen]').click()");await W(300);ok('new: item pop-up',await E("!!document.querySelector('#itpop')&&+getComputedStyle(document.querySelector('#itpop')).zIndex>+getComputedStyle(document.querySelector('#gsu')).zIndex"));await E("document.querySelector('#itpop [data-a=iclose]').click()")
  await to('trk');await E("document.querySelector('#gsu [data-k=\"+coff\"]').click()");await W(300);await pg.screenshot(path=f'shots/gs_{k}_newtrk.png')
  await to('money');await pg.fill('#gsu form[data-enter=addreg] input[name=v]','Rent');await pg.fill('#gsu form[data-enter=addreg] input[name=a]','500');await E("document.querySelector('#gsu form[data-enter=addreg] button').click()");await W(500)
  await to('inv');ok('new: empty watchlist',await E("document.querySelectorAll('#gsu [data-a=wdel]').length")==0);await pg.screenshot(path=f'shots/gs_{k}_newinv.png');await E("document.querySelector('#gsu [data-a=wsug]').click()");await W(400)
  await to('goal');await pg.fill('#gsu form[data-enter=addbd] input[name=v]','Leo');await pg.fill('#gsu form[data-enter=addbd] input[name=k]','1999-05-04');await E("document.querySelector('#gsu form[data-enter=addbd] button').click()");await W(300)
  await pg.fill('#gsu form[data-enter=addgoal] input','Learn Dutch');await pg.keyboard.press('Enter');await W(300);await pg.screenshot(path=f'shots/gs_{k}_newgoal.png')
  await to('use');await E("document.querySelector('#gsu [data-a=feattg][data-k=goals]').click()");await W(300);await E("document.querySelector('[data-a=gulist]').click()");await W(200);ok('new: step gone',not await E("!!document.querySelector('[data-a=gugo][data-v=goal]')"))
  await to('home');await nx('guskip');await W(300);await nx('gux');await W(900)
  ok('new: saved',await E(G,"m.name=='Ana'&&m.habits.length==3&&m.trackers.length==1&&m.watch.length==1&&m.inc.length==1&&m.inc[0].neg&&m.birthdays.length==1&&m.goals.length==1&&m.gs.s.home==2&&!m.gs.end"),await E(G,"JSON.stringify(m).slice(0,1500)"));ok('new: home',not await E(CHECK),await E(CHECK));await pg.screenshot(path=f'shots/gs_{k}_newhome.png')
  # delete asks by default
  await E("document.querySelector('#tabs [data-v=me]').click()");await W(400);await E("document.querySelector('[data-a=setgo][data-v=habits]').click()");await W(400);await E("[...document.querySelectorAll('#app [data-a=iopen]')].find(e=>/Push/.test(e.textContent)).click()");await W(300);await E("document.querySelector('#itpop [data-a=idel]').click()");await W(200);ok('asks before deleting',await E("!!document.getElementById('askpop')"));await pg.screenshot(path=f'shots/gs_{k}_ask.png');await E("document.querySelector('#askpop [data-n]').click()");ok('kept',await E(G,"m.habits.length")==3)
  ok('errors new',not errs,errs[:3]);await ctx.close();await b.close();print('done',k,'problems:',bad)
asyncio.run(main())
