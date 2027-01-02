import asyncio,io
from playwright.async_api import async_playwright
from PIL import Image,ImageDraw,ImageFont,ImageEnhance
K=['dino','egg','volcano','foot','fern'];BG='#0e1a14'
async def main():
 async with async_playwright() as p:
  b=await p.chromium.launch();g=await b.new_page(device_scale_factor=2);await g.set_content('<body></body>');await g.add_script_tag(content=open('a.js').read());R={}
  async def shot(d,k,w,h,s,bg):
   await g.set_viewport_size({'width':w,'height':h});await g.evaluate("([d,k,w,h,bg])=>{const q=PRE[d][k](.7),v=k==='dino'?'0 0 200 200':'0 0 200 150';document.body.style.cssText='margin:0;background:'+bg;document.body.innerHTML=`<svg width=${w} height=${h} viewBox=\"${v}\"><defs>${PRE.DEF}</defs>${q}</svg>`}",[d,k,w,h,bg]);return Image.open(io.BytesIO(await g.screenshot())).convert('RGB')
  for k in K:
   w,h=(400,400) if k=='dino' else(300,225)
   for d in'AC':R[d,k]=await shot(d,k,w,h,2,BG)
   # fine pixels from the living version
   n=(100,100) if k=='dino' else(92,69);a=ImageEnhance.Color(ImageEnhance.Contrast(R['A',k].resize(n,Image.LANCZOS)).enhance(1.14 if k=='dino' else 1)).enhance(1.3);q=a.quantize(110 if k=='dino' else 48,method=Image.Quantize.MAXCOVERAGE,dither=Image.Dither.NONE).convert('RGB');R['B',k]=q.resize((w*2,h*2),Image.NEAREST)
  await b.close()
 F=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',34)
 for d,n in(('A','A · Living world'),('B','B · Fine pixels'),('C','C · Fossils and amber')):
  o=Image.new('RGB',(800+2*620+40,980),BG);ImageDraw.Draw(o).text((24,26),n,font=F,fill='#f2f5ee');o.paste(R[d,'dino'],(20,100))
  for i,k in enumerate(K[1:]):o.paste(R[d,k],(850+i%2*620,60+i//2*455))
  o.save(f'pre_{d}.png')
asyncio.run(main())
