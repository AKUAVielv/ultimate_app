import asyncio,sys,http.server,threading,functools
from playwright.async_api import async_playwright
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a):pass
threading.Thread(target=http.server.ThreadingHTTPServer(('',8790),functools.partial(Q,directory='/home/claude/real')).serve_forever,daemon=True).start()
async def m():
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    for n,x in(('can77','p=.77&b=090d16'),('canw','p=.3&b=171d2b'),('can','p=.3&b=10131c'),('mask','m=1')):
      pg=await b.new_page(viewport={'width':900,'height':720});await pg.goto('http://localhost:8790/d3.html?o=can&c=1&'+x);await pg.wait_for_function("document.title==='ok'",timeout=120000);await pg.screenshot(path=f'd3c_{n}.png',omit_background=True);await pg.close()
    await b.close()
asyncio.run(m())

from PIL import Image
k=Image.open('d3c_mask.png').convert('RGBA').split()[3]
for n in('can77','canw','can'):
    i=Image.open(f'd3c_{n}.png').convert('RGBA');i.putalpha(k);i.save(f'd3c_{n}.png')
