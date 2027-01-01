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
r('<body class="glass">','<body class="glass">\n<script>UA.load()</script>')
r('<title>Ultimate App</title>','<title>Ultimate App</title>\n<meta name="robots" content="noindex">\n<meta name="theme-color" content="#0e1b20">\n<link rel="manifest" href="manifest.webmanifest">\n<link rel="icon" href="icons/icon-192.png">\n<link rel="apple-touch-icon" href="icons/icon-192.png">\n<script src="config.js"></script>\n<script src="vendor/supabase.js"></script>\n<script src="backend.js"></script>')
s,k=re.subn(r'<link rel="preconnect"[^>]*>\n<link href="https://fonts.googleapis.com[^>]*>\n','<link href="vendor/fonts/fonts.css" rel="stylesheet">\n',s);assert k==1,k # the same fonts as inside Claude, kept here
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
r("if(window.claude?.use){loadCache();connect()}else localMode()","window.uaToast=toast;window.uaHeld=id=>pending.has(id)||!!(lsGet(OB)||{})[id];window.uaFlush=()=>{if(S.mode!=='db'||!Object.keys(lsGet(OB)||{}).length)return;flushOutbox();Promise.all(Object.values(queue)).then(()=>{if(!Object.keys(lsGet(OB)||{}).length){setBanner('');$('sync').textContent='Synced'}})};if(localStorage.getItem('ua:uid'))loadCache();connect()")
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
r("const SETG=[",open(W+'/src/ntf.js',encoding='utf8').read()+open(W+'/src/claude.js',encoding='utf8').read()+open(W+'/src/steps.js',encoding='utf8').read()+"const SETG=[")
r("['Google Calendar','Calendar defaults']],","['Google Calendar','Calendar defaults']],['notif','Notifications','Notificaciones',['Notifications','Notificaciones']],['claude','Claude','Claude',['Claude']],")
r(" h+=uiSetCard();"," h+=ntfCard()+clCard();h+=uiSetCard();")
r(" feattg:e=>{"," ntftg:e=>{const k=e.dataset.k;ntfSet(k,{on:!ntfOf(k).on})},ntfhide:()=>{S.meta.ntf={...(S.meta.ntf||{}),hide:!(S.meta.ntf||{}).hide};saveMeta()},\n feattg:e=>{")
r("bdremt:e=>{","ntft:e=>{if(!/^([01]\\d|2[0-3]):[0-5]\\d$/.test(e.value))return true;ntfSet(e.dataset.k,{t:e.value});return true},bdremt:e=>{")
r(".nsw:disabled{",".stq.spin{animation:spin 1s linear infinite}.navr .ntt{width:76px;min-width:0;text-align:center;padding-left:8px;padding-right:8px}.nsw:disabled{")
r('"logo":{"background":"black","letters":"white"}}','"logo":{"background":"black","letters":"white"},"notifications":{"morning":"08:00","habitsLeft":"21:00","streakAtRisk":"22:30","payments":"10:00","birthdays":null,"tasks":false,"hideDetails":false}}',2)
r("how my habit dials look; the background","which notifications I want and at what time (a morning summary, habits left for a green day, a streak about to end, payments the day before, birthdays, tasks at their time, a habit at its own time if it isn’t done) and whether to hide details on the lock screen; how my habit dials look; the background")
r("los colores de fondo y de letras de mi logo","qué notificaciones quiero y a qué hora (resumen de la mañana, hábitos que faltan para un día verde, racha a punto de acabar, pagos el día antes, cumpleaños, tareas a su hora, un hábito a su propia hora si no está hecho) y si ocultar los detalles en la pantalla de bloqueo; los colores de fondo y de letras de mi logo")
r("if(s.logo&&UA.LC","{const q=s.notifications;if(q&&typeof q==='object'){const n={...(M.ntf||{})};for(const[f,k]of[['morning','m'],['habitsLeft','h'],['streakAtRisk','s'],['payments','b'],['birthdays','d']]){const v=q[f];if(v===null||v===false)n[k]={...(n[k]||{}),on:false};else if(/^([01]\\d|2[0-3]):[0-5]\\d$/.test(v||''))n[k]={on:true,t:v}}if(typeof q.tasks==='boolean')n.t={on:q.tasks};if(typeof q.hideDetails==='boolean')n.hide=q.hideDetails;M.ntf=n}}if(s.logo&&UA.LC")
# reminders of single habits, and automatic steps
r("'ifw'):''}${fld(TT('Color','Color'),swatch('icol',id,col,1),'ifw')}","'ifw'):''}${remFld(x)}${fld(TT('Color','Color'),swatch('icol',id,col,1),'ifw')}")
r(" ntftg:e=>{"," irem:e=>{const k=e.dataset.k;remSet(k,{on:!remOf(k).on})},ntftg:e=>{")
r("ntft:e=>{if(","iremt:e=>{if(!/^([01]\\d|2[0-3]):[0-5]\\d$/.test(e.value))return true;remSet(e.dataset.k,{t:e.value,on:true})},ntft:e=>{if(")
r("h+=habSetCard()+trkSetCard()+greenCard();","h+=habSetCard()+trkSetCard()+stepCard()+greenCard();")
r("['Habits','Tracking','Green days']","['Habits','Tracking','Automatic steps','Pasos automáticos','Green days']")
r("const impX=(o,x)=>{","const impX=(o,x)=>{if(/^([01]\\d|2[0-3]):[0-5]\\d$/.test(x.reminder||''))S.meta.rem={...(S.meta.rem||{}),[remK(o)]:{on:true,t:x.reminder}};")
r('"showAs":"","step":null}','"showAs":"","step":null,"reminder":null}',4)
r("ic:'train'},{color:t.color})","ic:'train'},{color:t.color,reminder:t.reminder})")
r('<section class="card"><div class="ch"><h3>Green days</h3>',"<section class=\"card${biOn('steps')&&/\\bpcwhole\\b/.test(document.documentElement.className)?' w2':''}\"><div class=\"ch\"><h3>Green days</h3>")
r('"showAs" is dial, bar or number.','"showAs" is dial, bar or number. "reminder" is a time such as "20:00", to be told if it isn’t done by then, or null.')
r('bar (barra) o number (número).','bar (barra) o number (número). "reminder" es una hora como "20:00", para avisarme si aún no está hecho, o null.')
r('"birthdays":null,"tasks":false,"hideDetails":false}','"birthdays":null,"tasks":false,"habitReminders":true,"hideDetails":false}',2)
r("if(typeof q.tasks==='boolean')n.t={on:q.tasks};","if(typeof q.tasks==='boolean')n.t={on:q.tasks};if(typeof q.habitReminders==='boolean')n.r={on:q.habitReminders};")
r("</div>`),colOf(x))};\nconst trkAll","</div>`,'',stepSide()),colOf(x))};\nconst trkAll")
r("<small>${p>=1?'Goal done':''}</small></div><div class=\"row\" style=\"gap:24px","<span class=\"row\" style=\"gap:12px\"><small>${p>=1?'Goal done':''}</small>${k===todayK()?stepSide():''}</span></div><div class=\"row\" style=\"gap:24px")
r("<h3>${esc(st.name)}</h3></div><div class=\"wheelcard\">","<h3>${esc(st.name)}</h3>${k===todayK()?stepSide():''}</div><div class=\"wheelcard\">")
# watchlist: a price sheet the app creates itself, plus CoinGecko and gold-api.com
r("const wsSetup=async()=>{","""const wsOn=()=>S.meta.wsOwn&&S.meta.wsOwn===S.meta.wsheet?S.meta.wsheet:'';
window.uaPrices=async()=>{const ES=LANG==='es';if(wsOn())return wqGet(true);try{const p=await wsCall('create_spreadsheet',{title:ES?'Ultimate App · Precios':'Ultimate App · Prices',tab:WS_TAB});if(!p.spreadsheetId)throw{};S.meta.wsheet=S.meta.wsOwn=p.spreadsheetId;S._wsErr='';S._wsOff=0;saveMeta();await wsSync();await new Promise(r=>setTimeout(r,2500));render();toast(ES?'Precios activados':'Prices turned on');wqGet(true)}catch(e){toast(e&&e.code==='api_off'?(ES?'Falta activar Google Sheets en Google Cloud':'Google Sheets isn’t turned on in Google Cloud yet'):(ES?'No se pudieron activar los precios. Inténtalo otra vez.':'Couldn’t turn on prices. Try again.'))}};
const wsSetup=async()=>{""")
r("const id=S.meta.wsheet;","const id=wsOn();",1);r("const id=S.meta.wsheet,L=wList();","const id=wsOn(),L=wList();",2)
r("const wsSoon=()=>{if(!S.meta.wsheet)return;","const wsSoon=()=>{if(!wsOn())return;")
r("(S.meta.wsheet?wsSync().catch","(wsOn()?wsSync().catch")
r("sheet=!!S.meta.wsheet,webDue=force||!c.wat||c.fv!==2||now-c.wat>2*36e5;","sheet=!!wsOn(),webDue=force||!c.wat||c.fv!==2||now-c.wat>2*6e4;")
r("err=(e&&e.code)||'sheet';","err=(e&&e.code)||'sheet';if(err==='gone'){delete S.meta.wsOwn;saveMeta()}")
i=s.index("  if(need.length&&webDue&&Date.now()>=wqOff){");j=s.index("\n  const keep={};",i)
s=s[:i]+"  if(webDue){const wit=need.length?await UA.quotes(need.map(x=>({id:x.id,q:String(x.q||'').toUpperCase().trim(),k:wType(x)})),ac.signal).catch(()=>({})):{};nc.wat=Date.now();for(const k in wit){ok=true;nc.web[k]=Object.assign({at:Date.now()},wit[k])}}"+s[j:]
i=s.index('<div class="wsl">${S.meta.wsheet?');j=s.index('</div><form class="addf" data-enter="wadd">',i)
s=s[:i]+"""<div class="wsl">${wsOn()?`<span class="mut" style="flex:1 1 100%">${ES?'Acciones, fondos e índices desde Google Finance, con una hoja que la app guarda en tu Drive':'Stocks, funds and indices from Google Finance, through a sheet the app keeps in your Drive'}${S._wsErr?` · <b class="wdn">${ES?'no se pudo leer':'couldn’t read it'}</b>`:''}</span><a class="btn g" style="text-decoration:none" href="https://docs.google.com/spreadsheets/d/${encodeURIComponent(wsOn())}" target="_blank" rel="noopener">${ES?'Abrir':'Open'}</a><button type="button" class="btn g" data-a="wsunlink">${ES?'Parar':'Stop'}</button>`:`<span class="mut" style="flex:1 1 100%">${ES?'Las criptomonedas, el oro y la plata ya tienen precio. Las acciones, fondos e índices necesitan Google.':'Crypto, gold and silver already have prices. Stocks, funds and indices need Google.'}</span><button type="button" class="btn" onclick="UA.gPrices()">${ES?'Activar con Google':'Turn on with Google'}</button>`}</div><small class="mut">${ES?'Cripto':'Crypto'}: <a href="https://www.coingecko.com/en/api" target="_blank" rel="noopener" translate="no" style="color:inherit">Data provided by CoinGecko</a> · ${ES?'Metales':'Metals'}: <a href="https://gold-api.com" target="_blank" rel="noopener" translate="no" style="color:inherit">gold-api.com</a></small>"""+s[j+6:]
r("wsunlink:()=>{delete S.meta.wsheet;","wsunlink:()=>{delete S.meta.wsheet;delete S.meta.wsOwn;")
r("'Añade un símbolo o nombre, p. ej. ETH o Tesla':'Add a symbol or name, e.g. ETH or Tesla'","'Símbolo, p. ej. ETHUSD':'Symbol, e.g. ETHUSD'")
# Clear your head: pass the text to Claude when it is connected
r(':`<button type="button" class="btn g" id="tx_x">${ES?\'Descartar\':\'Discard\'}</button><button type="button" class="btn" id="tx_ok">${ES?\'Ordenar\':\'Sort it\'}</button>`',':`${UA.cOn()?`<button type="button" class="btn g" id="tx_cl" style="margin-right:auto">${ES?\'Preguntar a Claude\':\'Ask Claude\'}</button>`:\'\'}<button type="button" class="btn g" id="tx_x">${ES?\'Descartar\':\'Discard\'}</button><button type="button" class="btn" id="tx_ok">${ES?\'Ordenar\':\'Sort it\'}</button>`')
r("else{$('tx_ok').onclick=()=>A.sort();","else{if($('tx_cl'))$('tx_cl').onclick=()=>{const v=b.value.trim();close();UA.cAsk('Ultimate App: '+v)};$('tx_ok').onclick=()=>A.sort();")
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
