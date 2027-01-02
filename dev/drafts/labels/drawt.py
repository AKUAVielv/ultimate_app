import json,asyncio,math
from pal import *
from playwright.async_api import async_playwright
from tone import TH
Q0=json.load(open('tone.json'));O={k:dict(c=v['c'],n=TH[k[:-1]][0],card=TH[k[:-1]][1]) for k,v in Q0.items()}
BG={'track':'#090c13','raptor':'#1b222b','darkroom':'#120c0c','vital':'#071c1e','workshop':'#0d2a52','mission':'#070d20','night':'#1a0b2a','pixel':'#10231a','tide':'#0e1b20','ember':'#17110e','moss':'#10170f','plum':'#1a1020','graphite':'#121314','paper':'#f4f1ea','sand':'#efe4d2','ice':'#e9f1f6'}
E=[('Groceries',0,26),('Eating out',4,17),('Transport & travel',1,16),('Bills & subscriptions',5,14),('Home & tech',2,10),('Leisure',6,11),('Other',8,6)]
I=[('Bitcoin',0,18),('ETFs & funds',4,22),('Altcoins',1,10),('Stocks',5,14),('Leveraged & options',2,7),('Bonds',6,6),('Gold & commodities',3,7),('Cash & savings',7,8),('Property',9,4),('Other',8,4)]
def donut(L,c,s=128):
 t=sum(x[2] for x in L);a=-90;o='';r=s/2-11
 for n,i,v in L:
  d=360*v/t;g=1.6;p=lambda q:f'{s/2+r*math.cos(math.radians(q)):.2f} {s/2+r*math.sin(math.radians(q)):.2f}'
  o+=f'<path d="M{p(a+g/2)}A{r} {r} 0 {int(d-g>180)} 1 {p(a+d-g/2)}" fill="none" stroke="{c[i]}" stroke-width="20"/>';a+=d
 return f'<svg width="{s}" height="{s}">{o}</svg>'
def leg(L,c,nm,two):
 return '<div class="lg'+(' two' if two else '')+'">'+''.join(f'<div><i style="background:{c[i]}"></i><span>{n}'+(f'<em>{nm[i]}</em>' if nm else '')+'</span></div>' for n,i,v in L)+'</div>'
def card(k,sp):
 o=O[k+'d'];c=o['c'];nm=None;lt=k in('paper','sand','ice');ink,mut=('#1b1d21','#666b73') if lt else('#f1f3f7','#a4acb8')
 b=f'<section style="background:{BG[k]};color:{ink};--m:{mut}"><h2>{o["n"]} <small>{TH[k][5]}</small></h2><div class="c" style="background:{o["card"]}"><h3>Expenses</h3><div class="r">{donut(E,c)}{leg(E,c,nm,0)}</div></div><div class="c" style="background:{o["card"]}"><h3>Investments</h3><div class="r">{donut(I,c)}{leg(I,c,nm,1)}</div></div>'
 if sp:b+='<div class="bm"><span>Bright mode</span>'+''.join(f'<i style="background:{x}"></i>' for x in O[k+'l']['c'])+'</div>'
 return b+'</section>'
CSS='''*{box-sizing:border-box;margin:0}body{font-family:"DejaVu Sans",sans-serif;background:#dfe1e6;padding:20px;width:1640px}.g{display:grid;grid-template-columns:1fr 1fr;gap:20px}section{border-radius:20px;padding:20px;display:grid;grid-template-columns:330px 1fr;gap:14px}h2{grid-column:1/-1;font-size:22px}h2 small{font-size:14px;font-weight:400;color:var(--m);margin-left:8px}h3{font-size:13px;color:var(--m);margin-bottom:12px}.c{border-radius:14px;padding:16px}.r{display:flex;gap:16px;align-items:center}.r svg{flex:none}.lg{display:grid;gap:7px;font-size:12px;line-height:1.25}.two{grid-template-columns:1fr 1fr;column-gap:10px}.lg div{display:flex;gap:8px;align-items:flex-start}.lg i{width:12px;height:12px;border-radius:4px;flex:none;margin-top:2px}em{display:block;font-style:normal;color:var(--m);font-size:10.5px}.bm{grid-column:1/-1;background:#fff;color:#444;border-radius:10px;padding:9px 14px;display:flex;gap:8px;align-items:center;font-size:12px}.bm span{margin-right:8px}.bm i{height:18px;flex:1;border-radius:5px}'''
async def main():
 async with async_playwright() as p:
  b=await p.chromium.launch();pg=await b.new_page(viewport={'width':1640,'height':900},device_scale_factor=1.25)
  for f,ks,sp in(('tone-templates-special-themes',list(T),1),('tone-templates-plain-themes',list(Q),0)):
   await pg.set_content(f'<style>{CSS}</style><div class="g">{"".join(card(k,sp) for k in ks)}</div>');await pg.screenshot(path=f'/home/claude/{f}.png',full_page=True)
  await b.close()
asyncio.run(main())
