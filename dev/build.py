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
# Google: connect button, and redraw when it changes
i=s.index('<button class="btn g" data-a="grefresh">Refresh from Google</button></section>`;');e=i+len('<button class="btn g" data-a="grefresh">Refresh from Google</button></section>`;')
s=s[:i]+"${UA.gIs()==='on'?'<button class=\"btn g\" data-a=\"grefresh\">Refresh from Google</button>':''}</section>`;"+s[e:]
r('birthdays you add here are copied to Google so it can remind you.</p>','birthdays you add here are copied to Google so it can remind you.</p>${UA.gUI()}')
r("window.uaToast=toast;","window.uaToast=toast;window.uaDraw=()=>{if(S.tab==='me')softRender()};window.uaGoogle=on=>{G.months={};G.state='';if(!on){G.ev={};G.at=null;G.cals=null;try{localStorage.removeItem(GK)}catch(e){}}G.calsAt=0;render();if(on)gEnsure(true)};window.uaLogo=(i,v)=>{const a=UA.lgOf(S.meta.logo),o=a[i];a[i]=v;if(a[0]===a[1])a[1-i]=o;S.meta.logo=a.join('-');saveMeta();render()};")
# logo of each person
r("'Theme','Background photo',","'Theme','Logo','Background photo',")
r("const applyTheme=()=>{const m=S.meta,","const applyTheme=()=>{UA.logo(S.meta.logo);const m=S.meta,")
r("""h+=`<section class="card"><div class="ch"><h3>Text size</h3>""","""{const lg=UA.lgOf(M.logo),LN=LANG==='es'?{black:'Negro',white:'Blanco',pink:'Rosa',orange:'Naranja',yellow:'Amarillo',green:'Verde',teal:'Turquesa',blue:'Azul',indigo:'Índigo',purple:'Morado',magenta:'Magenta',gray:'Gris'}:{},row=(i,t)=>`<div class="ifl"><span class="mut">${t}</span><div class="sws" role="group" aria-label="${t}">${Object.keys(UA.LC).map(c=>`<button type="button" class="swb${lg[i]===c?' on':''}" style="background:${UA.LC[c]};${lg[i]===c?'':'box-shadow:inset 0 0 0 1px var(--line)'}" onclick="uaLogo(${i},'${c}')" aria-pressed="${lg[i]===c}" aria-label="${LN[c]||c[0].toUpperCase()+c.slice(1)}"></button>`).join('')}</div></div>`;h+=`<section class="card"><div class="ch"><h3>Logo</h3></div><div style="width:72px">${UA.tile(M.logo)}</div>${row(0,TT('Background','Fondo'))}${row(1,TT('Letters','Letras'))}<small class="mut">${TT('An installed icon can take a few days to change. Installing the app again changes it right away.','El icono instalado puede tardar unos días en cambiar. Al instalar la app otra vez cambia al momento.')}</small></section>`}
 h+=`<section class="card"><div class="ch"><h3>Text size</h3>""")
r("if(typeof s.askBeforeDeleting==='boolean')","if(s.logo&&UA.LC[s.logo.background]&&UA.LC[s.logo.letters]&&s.logo.background!==s.logo.letters)M.logo=s.logo.background+'-'+s.logo.letters;if(typeof s.askBeforeDeleting==='boolean')")
r('"askBeforeDeleting":false}','"askBeforeDeleting":false,"logo":{"background":"black","letters":"white"}}',2)
r("how my habit dials look;","how my habit dials look; the background and letter colors of my logo (black, white, pink, orange, yellow, green, teal, blue, indigo, purple, magenta or gray, two different ones);")
r("cómo se ven las esferas de mis hábitos","los colores de fondo y de letras de mi logo (en inglés: black, white, pink, orange, yellow, green, teal, blue, indigo, purple, magenta o gray, dos distintos); cómo se ven las esferas de mis hábitos")
# notifications: settings card, defaults and setup code
r("const SETG=[",open(W+'/src/ntf.js',encoding='utf8').read()+"const SETG=[")
r("['Google Calendar','Calendar defaults']],","['Google Calendar','Calendar defaults']],['notif','Notifications','Notificaciones',['Notifications','Notificaciones']],")
r(" h+=uiSetCard();"," h+=ntfCard();h+=uiSetCard();")
r(" feattg:e=>{"," ntftg:e=>{const k=e.dataset.k;ntfSet(k,{on:!ntfOf(k).on})},ntfhide:()=>{S.meta.ntf={...(S.meta.ntf||{}),hide:!(S.meta.ntf||{}).hide};saveMeta()},\n feattg:e=>{")
r("bdremt:e=>{","ntft:e=>{if(!/^([01]\\d|2[0-3]):[0-5]\\d$/.test(e.value))return true;ntfSet(e.dataset.k,{t:e.value});return true},bdremt:e=>{")
r(".nsw:disabled{",".navr .ntt{width:76px;min-width:0;text-align:center;padding-left:8px;padding-right:8px}.nsw:disabled{")
r('"logo":{"background":"black","letters":"white"}}','"logo":{"background":"black","letters":"white"},"notifications":{"morning":"08:00","habitsLeft":"21:00","streakAtRisk":"22:30","payments":"10:00","birthdays":null,"tasks":false,"hideDetails":false}}',2)
r("how my habit dials look; the background","which notifications I want and at what time (a morning summary, habits left for a green day, a streak about to end, payments the day before, birthdays, tasks at their time) and whether to hide details on the lock screen; how my habit dials look; the background")
r("los colores de fondo y de letras de mi logo","qué notificaciones quiero y a qué hora (resumen de la mañana, hábitos que faltan para un día verde, racha a punto de acabar, pagos el día antes, cumpleaños, tareas a su hora) y si ocultar los detalles en la pantalla de bloqueo; los colores de fondo y de letras de mi logo")
r("if(s.logo&&UA.LC","{const q=s.notifications;if(q&&typeof q==='object'){const n={...(M.ntf||{})};for(const[f,k]of[['morning','m'],['habitsLeft','h'],['streakAtRisk','s'],['payments','b'],['birthdays','d']]){const v=q[f];if(v===null||v===false)n[k]={...(n[k]||{}),on:false};else if(/^([01]\\d|2[0-3]):[0-5]\\d$/.test(v||''))n[k]={on:true,t:v}}if(typeof q.tasks==='boolean')n.t={on:q.tasks};if(typeof q.hideDetails==='boolean')n.hide=q.hideDetails;M.ntf=n}}if(s.logo&&UA.LC")
# Google isn't connected in this version yet: no messages about it
m=re.search(r"const toast=\((\w+)[^)]*\)=>\{",s);assert m;s=s[:m.end()]+"if(G.state==='unavailable'&&/Google/.test(%s))return;"%m[1]+s[m.end():]
for w in['Claude','u_eOG','hist.json','exp.json','1rkhG7','Villalegre']:
    L=[s[max(0,x.start()-40):x.start()+50] for x in re.finditer(w,s)]
    if L:print('still there:',w,len(L),L[:12])
open(O+'index.html','w',encoding='utf8').write(s)
for f in('cities.json','world.json'):shutil.copy(SRC+'/'+f,O+f)
b=open(W+'/src/backend.js',encoding='utf8').read();open(O+'backend.js','w').write(b)
v=hashlib.sha1((s+b).encode()).hexdigest()[:8];open(O+'sw.js','w').write(open(W+'/src/sw.js').read().replace("'ua-1'","'ua-%s'"%v))
print('built',v,len(s))
