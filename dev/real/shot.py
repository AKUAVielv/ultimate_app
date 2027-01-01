import asyncio,sys,http.server,threading,functools
from playwright.async_api import async_playwright
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a):pass
threading.Thread(target=http.server.ThreadingHTTPServer(('',8790),functools.partial(Q,directory='/home/claude/real')).serve_forever,daemon=True).start()
async def m():
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    for o in sys.argv[1].split(','):
      pg=await b.new_page(viewport={'width':900,'height':720});pg.on('pageerror',lambda e:print(o,e));pg.on('console',lambda e:print(o,e.text[:200]) if e.type=='error' else 0)
      await pg.goto(f'http://localhost:8790/d3.html?o={o}')
      try:await pg.wait_for_function("document.title==='ok'",timeout=120000)
      except Exception as e:print(o,'timeout')
      await pg.screenshot(path=f'd3_{o}.png')
      await pg.goto(f'http://localhost:8790/d3.html?o={o}&c=1');await pg.wait_for_function("document.title==='ok'",timeout=120000);await pg.screenshot(path=f'd3c_{o}.png',omit_background=True);await pg.close()
    for o in sys.argv[1].split(','):
      pg=await b.new_page(viewport={'width':900,'height':720});pg.on('pageerror',lambda e:print(o,e));await pg.goto(f'http://localhost:8790/mat.html?o={o}');await pg.wait_for_timeout(300);await pg.screenshot(path=f'mt_{o}.png');await pg.close()
    await b.close()
asyncio.run(m())
