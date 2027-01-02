import json,re
s=open('/home/claude/lab2/before2.html').read();O=json.load(open('/home/claude/lab/tone.json'))
def rep(a,b,n=1):
    global s;assert s.count(a)==n,(a[:70],s.count(a));s=s.replace(a,b)
G={}
for k,v in O.items():G.setdefault(k[:-1],{})[k[-1]]=''.join(c[1:] for c in v['c'])
i=s.index("const relab=()=>{");j=s.index("catSync()};",i)+len("catSync()};")
s=s[:i]+"/* LTON is the theme's own template and the standard: tones of the theme's two colours (4 + 4) and its neutral (2). meta.labc[theme]='g' uses the general one in that theme */\nconst LTFAM={groc:0,eat:4,trans:1,bills:5,home:2,leis:6,other:8,btc:0,etf:4,alt:1,stk:5,lev:2,bond:6,gold:3,cash:7,prop:9},LTON={"+',\n '.join(f"{t}:{{"+','.join(f"{m}:'{v}'" for m,v in q.items())+'}' for t,q in G.items())+"""};
const labG=()=>((S.meta||{}).labc||{})[S.meta.theme]==='g',labC=g=>{const T=g?LGEN:LTON,F=g?LFAM:LTFAM,t=T[S.meta.theme]||T.tide,L=!!(TNOW&&TNOW.light),q=L&&t.l||t.d,o={};for(const k in F){const c='#'+q.substr(F[k]*6,6);o[k]=TNOW?fitC(c,[TNOW.card],3,L?'#000000':'#ffffff'):c}return o};
const relab=()=>{Object.assign(LABT,labC(labG()));catSync()};
const labCard=()=>{const G=labG(),b=(v,l,on)=>{const C=labC(v==='g');return`<button type="button" class="lbo${on?' on':''}" data-a="labc" data-v="${v}" aria-pressed="${on}"><i>${['btc','etf','alt','stk','lev','bond','gold','cash','prop','other'].map(k=>`<s style="background:${C[k]}"></s>`).join('')}</i><small>${l}</small></button>`};return`<section class="card"><div class="ch"><h3>Label colors</h3><small>${(THEMES[S.meta.theme]||THEMES.tide).n}</small></div><div class="lbos">${b('t',TT('Theme tones','Tonos del tema'),!G)}${b('g',TT('General','General'),G)}</div><p class="xnote">${TT('Saved for each theme. A color you pick yourself stays.','Se guarda para cada tema. Los colores que elijas tú se mantienen.')}</p></section>`};"""+s[j:]
rep("if(featOn('exp'))h+=catCard('d','Expense labels')","if(featOn('exp'))h+=labCard()+catCard('d','Expense labels')")
rep("['Watchlist','Expense labels','Investment types']","['Watchlist','Label colors','Expense labels','Investment types']")
rep('"Expense labels": "Etiquetas de gastos",','"Expense labels": "Etiquetas de gastos","Label colors": "Colores de las etiquetas",')
rep(" bgd:e=>{"," labc:e=>{(S.meta.labc=S.meta.labc||{})[S.meta.theme]=e.dataset.v;relab();saveMeta()},bgd:e=>{")
rep("if(typeof j.ui.realMaterials==='boolean')","if(['theme','general'].includes(j.ui.labelColors))(M.labc=M.labc||{})[M.theme]=j.ui.labelColors==='general'?'g':'t';if(typeof j.ui.realMaterials==='boolean')")
c="\n.lbos{display:grid;grid-template-columns:1fr 1fr;gap:10px}.lbo{display:grid;gap:8px;padding:10px;border-radius:12px;background:color-mix(in srgb,var(--ink) 5%,transparent);border:2px solid transparent;color:var(--ink)}.lbo.on{border-color:var(--accv,var(--acc))}.lbo i{display:flex;height:22px;border-radius:7px;overflow:hidden;gap:2px}.lbo s{flex:1}.lbo small{font-weight:600;text-align:center;font-size:calc(12px*var(--fss,1))}"
m=re.search(r"\n\.bgos\{[^\n]*|\n[^\n]*\.bgos\{[^\n]*",s);s=s[:m.end()]+c+s[m.end():]
# setup code text
n=s.count('"backgroundDesign":""');print('json',n)
s=s.replace('"backgroundDesign":""','"backgroundDesign":"","labelColors":""')
a=re.search(r"; the background design, which is a, b or plain",s);s=s.replace(a.group(0),"; the colors of the expense and investment labels, theme (tones of the theme) or general (one color per label)"+a.group(0),1)
a=re.search(r"; el diseño de fondo, que es a, b o plain",s);s=s.replace(a.group(0),"; los colores de las etiquetas de gastos e inversiones, theme (tonos del tema) o general (un color por etiqueta)"+a.group(0),1)
open('/home/claude/planner/index.html','w').write(s);print(len(s))
