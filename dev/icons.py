"""Every logo color pair as installable icons: python3 dev/icons.py"""
import asyncio,io,json,os
from PIL import Image
from playwright.async_api import async_playwright
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/icons/u/';os.makedirs(R,exist_ok=True)
LC=dict(black='#000000',white='#ffffff',pink='#ff5f7a',orange='#ff8a3d',yellow='#ffb23f',green='#3ddc97',teal='#2ed3c6',blue='#36a3ff',indigo='#7c7cff',purple='#a77bff',magenta='#ff5fd2',gray='#8a94a6')
# letters at 80% in the normal icon, 62% in the maskable one: Android cuts its edges off
SC={'any':.8,'mask':.62}
M='<g transform="translate(256 260) scale(%s) translate(-256 -260)" fill="none" stroke="%s" stroke-width="42" stroke-linecap="round" stroke-linejoin="round"><path d="M152 404L256 150L360 404"/><path d="M152 116V212a104 104 0 0 0 208 0V116"/></g>'
async def m():
    async with async_playwright() as p:
        b=await p.chromium.launch();g=await b.new_page(viewport={'width':512,'height':512})
        for a in LC:
            for c in LC:
                if a==c:continue
                k=f'{a}-{c}';D=(a,c)==('black','white')
                for n,r in(('any',116),('mask',0)):
                    await g.set_content(f'<body style="margin:0"><svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 512 512"><rect width="512" height="512" rx="{r}" fill="{LC[a]}"/>{M%(SC[n],LC[c])}</svg>')
                    im=Image.open(io.BytesIO(await g.screenshot(omit_background=True))).convert('RGBA')
                    if D: # the default logo has its own names
                        if n=='any':im.save(R+'../icon-512.png',optimize=True);im.resize((192,192),Image.LANCZOS).save(R+'../icon-192.png',optimize=True)
                        else:im.convert('RGB').save(R+'../icon-maskable-512.png',optimize=True)
                    elif n=='any':
                        im.quantize(32,method=Image.Quantize.FASTOCTREE).save(R+k+'-512.png',optimize=True);im.resize((192,192),Image.LANCZOS).quantize(48,method=Image.Quantize.FASTOCTREE).save(R+k+'-192.png',optimize=True)
                    else:im.convert('RGB').quantize(16).save(R+k+'-mask.png',optimize=True)
                if D:continue
                json.dump({'id':'./','name':'Ultimate App','short_name':'Ultimate App','description':'Planner, habits, expenses, goals and notes','start_url':'../../','scope':'../../','display':'standalone','background_color':LC[a],'theme_color':LC[a],'icons':[{'src':k+'-192.png?v=2','sizes':'192x192','type':'image/png'},{'src':k+'-512.png?v=2','sizes':'512x512','type':'image/png'},{'src':k+'-mask.png?v=2','sizes':'512x512','type':'image/png','purpose':'maskable'}]},open(R+k+'.webmanifest','w'))
asyncio.run(m())
