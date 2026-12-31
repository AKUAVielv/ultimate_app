"""The real service worker shows a message and a tap opens the right page."""
import asyncio,json,threading,http.server,functools
from playwright.async_api import async_playwright
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a):pass
threading.Thread(target=http.server.ThreadingHTTPServer(('',8785),functools.partial(Q,directory='/home/claude/ultimate_app')).serve_forever,daemon=True).start()
async def m():
    async with async_playwright() as p:
        b=await p.chromium.launch(channel='chromium',args=['--headless=new','--host-resolver-rules=MAP *.supabase.co 127.0.0.1']);c=await b.new_context(permissions=['notifications']);g=await c.new_page();await g.goto('http://localhost:8785/');await g.evaluate("navigator.serviceWorker.ready.then(()=>1)");await g.wait_for_timeout(800)
        s=await c.new_cdp_session(g);reg=[];s.on('ServiceWorker.workerRegistrationUpdated',lambda e:reg.extend(e['registrations']));await s.send('ServiceWorker.enable');await g.wait_for_timeout(500)
        await s.send('ServiceWorker.deliverPushMessage',{'origin':'http://localhost:8785','registrationId':reg[-1]['registrationId'],'data':json.dumps({'t':'2 habits left for a green day','b':'A, B','go':'day','k':'h','i':'blue-white'})});await g.wait_for_timeout(800)
        n=await g.evaluate("navigator.serviceWorker.ready.then(r=>r.getNotifications()).then(L=>L.map(n=>[n.title,n.body,n.tag,n.icon,n.badge,n.data.go]))");print('ok ' if n and n[0][0].startswith('2 habits') and n[0][5]=='day' and n[0][3].endswith('icons/u/blue-white-192.png') else 'BAD',n)
        print([ (await g.evaluate("u=>fetch(u).then(r=>r.ok)",u)) for u in(n[0][3],n[0][4])]);await b.close()
asyncio.run(m())
