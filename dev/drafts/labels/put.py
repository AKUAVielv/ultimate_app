import json,re
s=open('/home/claude/lab2/before.html').read();O=json.load(open('/home/claude/lab/out.json'))
def rep(a,b,n=1):
    global s;assert s.count(a)==n,(a[:70],s.count(a));s=s.replace(a,b)
# Racing background
R=open('/home/claude/pre/race.js').read();i=R.index("'Wet tyre':");j=R.index("\n 'Livery'");W=R[i:j].rstrip()
i=s.index("'Circuit from above':(W,H)=>");j=s.index("\n raptor:{'Ridges at dawn'",i);old=s[i:j];print(repr(old[-50:]))
assert old.endswith('}},');s=s[:i]+W.rstrip(',')+'},'+s[j:]
rep("'Circuit from above':'Circuito desde arriba'","'Wet tyre':'Neumático de lluvia'")
rep("racing a carbon fibre, b circuit;","racing a carbon fibre, b wet tyre;")
m=re.search(r"carreras? a [^;,]*, b circuito",s) or re.search(r"racing a [^;,]*, b circuito",s);print(m and m.group(0));s=s.replace(m.group(0),m.group(0).replace('b circuito','b neumático de lluvia'),1)
# labels
rep("['etf','ETFs','#36a3ff'],['alt','Altcoins','#9945ff'],['stk','Stocks & leveraged','#ff5f5f']]}","['etf','ETFs & funds','#36a3ff'],['alt','Altcoins','#9945ff'],['stk','Stocks','#ff5f5f'],['lev','Leveraged & options','#fea1c8'],['gold','Gold & commodities','#fecd00'],['bond','Bonds','#25c9c3'],['cash','Cash & savings','#43cf72'],['prop','Property','#a0703a'],['other','Other','#9b9b9b']]}")
rep("ot=t==='d'?L.pop():null;","ot=L.pop();")
G={}
for k in O:
    th,md=k[:-1],k[-1];G.setdefault(th,{})[md]=''.join(c[1:] for c in O[k]['c'])
pal="/* colours of the expense and investment labels. LGEN is the general template: ten colour families (red orange yellow green teal blue purple pink brown grey) tuned to each theme, d dark and l bright. Every label keeps its family in every theme (LFAM) */\nconst LFAM={groc:0,eat:5,trans:2,bills:6,home:8,leis:3,other:9,btc:1,alt:6,etf:5,stk:0,lev:7,gold:2,bond:4,cash:3,prop:8},LGEN={"+',\n '.join(f"{t}:{{"+','.join(f"{m}:'{v}'" for m,v in q.items())+'}' for t,q in G.items())+"};\n"
i=s.index("const LAB0=EXC.d.map(c=>c[2]),LABX=");j=s.index("catSync()};",s.index("const relab=acc=>"))+len("catSync()};")
s=s[:i]+pal+"const relab=()=>{const t=LGEN[S.meta.theme]||LGEN.tide,L=!!(TNOW&&TNOW.light),q=L&&t.l||t.d;for(const k in LFAM){const c='#'+q.substr(LFAM[k]*6,6);LABT[k]=TNOW?fitC(c,[TNOW.card],3,L?'#000000':'#ffffff'):c}catSync()};"+s[j:]
rep("relab(m.acc||t1.acc);","relab();");rep("relab(hsl2hex(+e.value))","")
# quick entry
rep("stk:['stock','stocks','acciones','cfd','leveraged',","lev:['cfd','cfds','leveraged','leverage','apalancado','apalancados','option','options','opciones','futures','futuros','warrant','warrants'],gold:['gold','oro','silver','plata','platinum','commodity','commodities'],bond:['bond','bonds','bono','bonos','treasury','treasuries'],cash:['savings','ahorro','ahorros','deposit','deposito'],prop:['property','reit','reits','inmueble','inmuebles','crowdfunding'],stk:['stock','stocks','acciones',")
rep('"Stocks & leveraged": "Acciones y apalancados"','"ETFs & funds": "ETF y fondos","Stocks": "Acciones","Leveraged & options": "Apalancados y opciones","Gold & commodities": "Oro y materias primas","Bonds": "Bonos","Cash & savings": "Efectivo y ahorro","Property": "Inmuebles"')
rep("const hueGap=(a,b)=>{const d=Math.abs(a-b)%360;return Math.min(d,360-d)};\n","")
rep("acciones|cfd|leverag","acciones|bonds?|gold(?! (?:ring|chain|earring|necklace|watch|medal|bracelet))|commodit(?:y|ies)|reits?|futures|warrants?|cfd|leverag")
rep(" let c=null,best=0;for(const k2 in sc)if(sc[k2]>best)"," if(tab==='i'&&/\\b\\d+x\\b/.test(s))sc.lev=(sc.lev||0)+4;\n let c=null,best=0;for(const k2 in sc)if(sc[k2]>best)")
open('/home/claude/planner/index.html','w').write(s);print(len(s))
