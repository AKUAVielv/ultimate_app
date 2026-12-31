"""Builds the installable version from the live app's index.html: python3 build.py <live folder>. Every replacement must match exactly."""
import sys,re,os,shutil,json,hashlib
SRC=sys.argv[1] if len(sys.argv)>1 else '/home/claude/planner';W=os.path.dirname(os.path.abspath(__file__));O=(W+'/site/' if os.path.isdir(W+'/site') else os.path.dirname(W)+'/')
s=open(SRC+'/index.html',encoding='utf8').read()
def r(a,b,n=1):
    global s;c=s.count(a);assert c==n,(c,a[:90]);s=s.replace(a,b)
def cut(start,end,new):
    global s;assert s.count(start)==1,(s.count(start),start);i=s.index(start);j=s.index(end,i);s=s[:i]+new+s[j:]
# head
s=re.sub(r'<meta name="claude:search"[^>]*>\n','',s,count=1)
r('<title>Ultimate App</title>','<title>Ultimate App</title>\n<meta name="robots" content="noindex">\n<meta name="theme-color" content="#0e1b20">\n<link rel="manifest" href="manifest.webmanifest">\n<link rel="icon" href="icons/icon-192.png">\n<link rel="apple-touch-icon" href="icons/icon-192.png">\n<script src="config.js"></script>\n<script src="vendor/supabase.js"></script>\n<script src="backend.js"></script>')
s,k=re.subn(r'<link rel="preconnect"[^>]*>\n<link href="https://fonts.googleapis.com[^>]*>\n','',s);assert k==1,k # same system font as inside Claude
# personal data out of the code
i=s.index("if(m&&!S.meta.impMaps1&&S.meta.wsheet===");j=s.index('MAPS1.forEach',i);k=s.index('mig=true}',j)+9
print('removed migration:',len(s[i:k]));s=s[:i]+s[k:]
cut('const MAPS1=[','\n','')
cut('const UTD={','\n','const UTD={en:{},es:{}};')
cut('const OWNER=\'','const loadHist=',"let OWNER='';")
cut('const loadHist=','const start=','const loadHist=()=>{};\n')
r("const id=await user.id();if(!id)return fail();","const id=await user.id();if(!id)return fail();OWNER=user.admin()?id:'';")
r("const applyDoc=(id,v)=>{","const applyDoc=(id,v)=>{if(id==='xseed'){EXPSEED=v;QX_LM=null;return}if(id==='xutd'){for(const l of['en','es'])Object.assign(UTD[l],(v||{})[l]||{});return}")
# weather without an AI
cut("if(WXS===undefined)WXS=","\n","WXS=UA;")
cut("const j=await WXS.json(`Search the web","\n","const j=await UA.weather(loc,ac.signal);")
# words
r("Weather on the Day cycle · uses Claude","Weather on the Day cycle",2)
r("El tiempo en Ciclo del día · usa Claude","El tiempo en Ciclo del día");r("El tiempo en el ciclo del día · usa Claude","El tiempo en el ciclo del día")
r("Your planner syncs to your Claude account","Your planner syncs to your account",3)
r("se sincroniza con tu cuenta de Claude","se sincroniza con tu cuenta",2)
cut(",['ai','Claude helpers'","];\nconst featOn","")
r("const featOn=k=>{","const featOn=k=>{if(k==='ai')return false;")
r("G.state==='unavailable'?'Not available here'","G.state==='unavailable'?(LANG==='es'?'Aún sin conectar':'Not connected yet')")
r(", Claude helpers)",")");r(", ayudas de Claude)",")")
# account card and whole-app backup file
i=s.index('<button class="btn g" data-a="export">Copy backup</button></section>`;');e=i+len('<button class="btn g" data-a="export">Copy backup</button></section>`;')
s=s[:i]+"""<div class="row"><button class="btn g" onclick="UA.download()">${LANG==='es'?'Descargar copia':'Download backup'}</button><button class="btn g" onclick="UA.pick()">${LANG==='es'?'Restaurar copia':'Restore backup'}</button></div></section>`;
 h+=`<section class="card"><div class="ch"><h3>${LANG==='es'?'Cuenta':'Account'}</h3></div><p class="mut" translate="no" style="margin:0;font-size:calc(14px*var(--fss,1));overflow-wrap:anywhere">${esc(UA.mail())}</p><div class="row"><button class="btn g" onclick="UA.newPassword()">${LANG==='es'?'Cambiar contraseña':'Change password'}</button><button class="btn g" onclick="UA.signOut()">${LANG==='es'?'Cerrar sesión':'Sign out'}</button></div></section>`;"""+s[e:]
r("You can also copy everything as a backup.</p>","${LANG==='es'?'Descarga una copia de todo de vez en cuando.':'Download a copy of everything from time to time.'}</p>")
r("if(window.claude?.use){loadCache();connect()}else localMode()","window.uaToast=toast;window.uaFlush=()=>{if(S.mode!=='db'||!Object.keys(lsGet(OB)||{}).length)return;flushOutbox();Promise.all(Object.values(queue)).then(()=>{if(!Object.keys(lsGet(OB)||{}).length){setBanner('');$('sync').textContent='Synced'}})};if(localStorage.getItem('ua:uid'))loadCache();connect()")
# Google isn't connected in this version yet: no messages about it
m=re.search(r"const toast=\((\w+)[^)]*\)=>\{",s);assert m;s=s[:m.end()]+"if(G.state==='unavailable'&&/Google/.test(%s))return;"%m[1]+s[m.end():]
for w in['Claude','u_eOG','hist.json','exp.json','1rkhG7','Villalegre']:
    L=[s[max(0,x.start()-40):x.start()+50] for x in re.finditer(w,s)]
    if L:print('still there:',w,len(L),L[:12])
open(O+'index.html','w',encoding='utf8').write(s)
for f in('cities.json','world.json'):shutil.copy(SRC+'/'+f,O+f)
b=open(W+'/src/backend.js').read();open(O+'backend.js','w').write(b)
v=hashlib.sha1((s+b).encode()).hexdigest()[:8];open(O+'sw.js','w').write(open(W+'/src/sw.js').read().replace("'ua-1'","'ua-%s'"%v))
print('built',v,len(s))
