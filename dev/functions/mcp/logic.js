// Made by dev/logic.mjs from the app's own code. Don't edit by hand.
const RealDate=globalThis.Date;let NOW=null;
// "Now" is the person's own date and time, whatever the server's clock says
class Date extends RealDate{constructor(...a){if(a.length)super(...a);else super(NOW??RealDate.now())}static now(){return NOW??RealDate.now()}}
const pad=n=>String(n).padStart(2,'0');
const ymd=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const fromYmd=k=>{const[a,b,c]=k.split('-').map(Number);return new Date(a,b-1,c)};
const addD=(d,n)=>{const x=new Date(d);x.setDate(x.getDate()+n);return x};
const todayK=()=>ymd(new Date());
const uid=()=>Math.random().toString(36).slice(2,9);
const CARDS=[['hero','Day & progress'],['dump','Clear your head'],['note','Take a note'],['streak','Streaks'],['next','Up next'],['bday','Birthdays'],['plan',"Today's plan"],['water','Water'],['sleep','Sleep'],['streaks','Days since'],['list','The list'],['goals','Goals']];
const AREAS=['Health','Career','Money','Relationships','Fun','Growth','Home','Mind'];
const EXH=[['Push-ups',100],['Pull-ups',50],['Dips',50],['Calf raises',50],['Shin raises',50],['Morning supplements'],['Evening supplements'],['Read (min)',20],['Stretch']];
const newHabs=()=>{const b={days:[0,1,2,3,4,5,6],created:ymd(new Date())};return[{id:'hsteps',name:'Steps',sys:'steps',target:10000,...b},...EXH.map(([name,target],i)=>({id:'hex'+i,name,...(target?{target}:{}),ex:1,...b,days:[...b.days]}))]};
const defMeta=()=>({v:4,std:1,name:'',theme:'track',acc:'',radius:18,glass:true,targets:{water:10,sleep:8,move:30,pages:20},habits:newHabs(),birthdays:[],streaks:[],goals:[],wheel:Object.fromEntries(AREAS.map(a=>[a,5])),list:[],cards:Object.fromEntries(CARDS.map(c=>[c[0],true]))});
const defDay=()=>({tasks:[],habits:{},water:0,sleep:null,move:0,pages:0,mood:null,energy:null});
const S={meta:defMeta(),days:{},exp:{},notes:{notes:[]},expTab:"d"};
const HIST={};
let firstK=null;
const fromHist=k=>HIST[k]?Object.assign(defDay(),{habits:{...HIST[k]}}):defDay();
const tagD=(d,k)=>{if(d&&d.__k!==k)Object.defineProperty(d,'__k',{value:k,enumerable:false,writable:true,configurable:true});return d};
const day=k=>tagD(S.days[k]||(S.days[k]=fromHist(k)),k);
const peek=k=>tagD(S.days[k]||fromHist(k),k);
const allFirst=()=>{let f=null;for(const k in S.days)if(!f||k<f)f=k;if(firstK&&(!f||firstK<f))f=firstK;return f};
const PF=()=>(S.meta&&S.meta.pf)||{};
const nm=(v,o)=>(+v||0).toLocaleString(LANG==='es'?'es-ES':'en-GB',{useGrouping:'always',maximumFractionDigits:0,...o});
const MI=()=>PF().dist==='mi';
const kmD=v=>MI()?v/1.609344:v;
const CUR=()=>PF().cur||'€';
const curIn=s=>{const c=CUR();if(c==='€')return s;const q=c.replace(/[$]/g,'\\$&');return String(s).replace(new RegExp('('+q+')\\s*(?=-?\\d)|(\\d)\\s*'+q+'(?![a-z])','gi'),(m,a,b)=>b?b+'€':'€')};
const grAt=k=>{let v=75;for(const g of S.meta.grh||[])if(g.from<=k)v=g.v;else break;return v};
const grF=k=>grAt(k)/100-1e-9;
const habN=m=>{const now=m===todayK().slice(0,7);if(now)return liveH().length;const a=m+'-01',b=m+'-31';return S.meta.habits.filter(h=>(!h.created||h.created<=b)&&(!h.ended||h.ended>a)).length};
const frzMax=m=>Math.max(1,Math.round(habN(m)*.1));
const hfMax=m=>Math.max(1,Math.round(habN(m)*.33));
const E='(?=[\\s,.!?;]|$)';
const QW='(?:(?:i\\s+(?:want|need|have|would\\s+like|wanna|should)\\s+(?:to\\s+)?|i[\'’]d\\s+like\\s+to\\s+|want\\s+to\\s+|quiero\\s+|quisiera\\s+|me\\s+gustar[ií]a\\s+|tengo\\s+que\\s+|hay\\s+que\\s+)+)?';
const tgt=(h,k)=>{if(!h.th||!h.th.length||!k)return h.target;let t=h.th[0].target;for(const e of h.th)if(e.from<=k)t=e.target;else break;return t??undefined};
const atK=(h,k)=>{if(!h.th||!h.th.length)return h;const t=tgt(h,k);if(t===h.target)return h;const c={...h};if(t)c.target=t;else delete c.target;return c};
const daysAt=(h,k)=>{let d=h.days||[0,1,2,3,4,5,6];if(h.dh&&h.dh.length){d=h.dh[0].days;for(const e of h.dh)if(e.from<=k)d=e.days;else break}return d||[0,1,2,3,4,5,6]};
const hPaused=(h,k)=>!!h.pau&&h.pau.some(p=>k>=p[0]&&k<p[1]);
const hGet=(d,id)=>{const v=(d.habits||{})[id];return v===undefined||v===null?(d.track||{})[id]:v};
const hClr=(d,id)=>{delete d.habits[id];if(d.track)delete d.track[id]};
const hPut=(d,h,v)=>{if(h.src){d[h.src]=v?(v===true?h.target||0:v):(h.src==='sleep'?null:0);return}hClr(d,h.id);if(v)d.habits[h.id]=v};
const liveH=()=>S.meta.habits.filter(h=>!h.ended||h.ended>todayK());
const dueHabits=k=>{const w=fromYmd(k).getDay();return S.meta.habits.filter(h=>daysAt(h,k).includes(w)&&(!h.created||h.created<=k)&&(!h.ended||k<h.ended)&&!hPaused(h,k)).map(h=>atK(h,k))};
const tVal=(h,d)=>h.trk==='track'?(x=>x===true?0:+x||0)((d.track||{})[h.tid]??(d.habits||{})[h.tid]):h.trk==='run'?runsL().reduce((a,x)=>x.k===d.__k?a+kmD(+x.km||0):a,0):+d[h.trk]||0;
const hVal=(h,d)=>{if(h.trk)return tVal(h,d);h=d&&d.__k?atK(h,d.__k):h;if(h.src){const q=+d[h.src]||0;return h.target?q:(q?1:0)}const v=hGet(d,h.id);return h.target?(v===true?h.target:(+v||0)):(v?1:0)};
const hfL=k=>(S.meta.hfrz||{})[k.slice(0,7)]||[];
const hfOn=(k,id)=>!!k&&hfL(k).some(x=>x[0]===k&&x[1]===id);
const hDone=(h,d)=>hRaw(h,d)||(!h.trk&&!!d&&hfOn(d.__k,h.id));
const hRaw=(h,d)=>{if(h.trk)return h.target?tVal(h,d)>=h.target:tVal(h,d)>0;h=d&&d.__k?atK(h,d.__k):h;return h.target?hVal(h,d)>=h.target:h.src?!!d[h.src]:!!hGet(d,h.id)};
let tt;
const isTask=t=>t.kind!=='event';
const isLeap=y=>new Date(y,1,29).getDate()===29;
const bdaysOnLocal=k=>{const md=k.slice(5),y=+k.slice(0,4);return(S.meta.birthdays||[]).filter(b=>b.md===md||(b.md==='02-29'&&md==='02-28'&&!isLeap(y)))};
const bdRems=()=>Array.isArray(S.meta.bdRems)?S.meta.bdRems:[{d:0,t:'09:00'},{d:0,t:'10:00'}];
const bdRemG=()=>{const o=[];bdRems().forEach(r=>{const[h,m]=String(r.t||'09:00').split(':').map(Number),v=(+r.d||0)*1440-((h||0)*60+(m||0));if(!o.some(x=>x.minutes===v))o.push({method:'popup',minutes:v})});return o.slice(0,5)};
const bdNext=b=>{const n=new Date();let d=new Date(b.y||n.getFullYear(),+b.md.slice(0,2)-1,+b.md.slice(3));return ymd(d)};
const EVW=/(^|[^\p{L}])(haircut|barber|hairdresser|peluquer\p{L}*|dentist\p{L}*|orthodont\p{L}*|doctor|dr\.|m[eé]dico|physio\p{L}*|fisio\p{L}*|appointment|cita|meeting|meet with|reuni[oó]n|call with|videocall|dinner|lunch|breakfast|brunch|cena|comida|almuerzo|desayuno|party|fiesta|birthday|cumple\p{L}*|wedding|boda|class|clase|lecture|lesson|tutorial|seminar|workshop|exam|examen|interview|entrevista|flight|vuelo|train to|bus to|concert|concierto|match|partido|date with|session|sesi[oó]n|shoot|photoshoot|car meet|meetup|quedada|event|evento|conference|webinar|presentation|presentaci[oó]n|defen[cs]e|massage|masaje|therapy|vet|reservation|movie|cine|festival|graduation|graduaci[oó]n|ceremony)(?=$|[^\p{L}])/iu;
const TASKW=/^(buy|get|pick up|call|text|email|e-mail|mail|send|write|finish|do|make|edit|clean|fix|pay|book|order|prepare|study|read|submit|review|plan|organi[sz]e|update|check|install|print|wash|cook|return|cancel|renew|upload|post|research|reply|answer|sort|backup|charge|comprar|enviar|escribir|terminar|hacer|limpiar|pagar|reservar|pedir|estudiar|leer|llamar|preparar|revisar|editar|subir|imprimir|lavar|cocinar|devolver|contestar|responder|recoger)(?=$|[^\p{L}])/iu;
const classify=title=>{const x=(title||'').trim();if(TASKW.test(x)&&!/\b(with|con)\s+\p{L}/iu.test(x))return'task';if(EVW.test(x)||/\b(with|con)\s+\p{Lu}/u.test(x))return'event';return'task'};
let LANG='en';
const UTD={en:{},es:{}};
const utx=t=>{const k=String(t).trim();if(!k)return null;const m=(UTD[LANG]&&UTD[LANG][k])||(S.meta&&S.meta.utr&&S.meta.utr[LANG]&&S.meta.utr[LANG][k]);return m&&m!==k?String(t).replace(k,m):null};
const runStreak=ok=>{const tk=todayK();let cur=0,best=0,run=0,started=false;const f0=allFirst();if(!f0)return{cur:0,best:0,today:false};const keys=[f0];
 for(let d=fromYmd(keys[0]);ymd(d)<=tk;d=addD(d,1)){const k=ymd(d),v=ok(k);if(v===null)continue;if(v){run++;best=Math.max(best,run)}else if(k!==tk)run=0}
 const today=ok(tk)===true;let c=0;for(let d=fromYmd(tk);;d=addD(d,-1)){const k=ymd(d);if(k<keys[0])break;const v=ok(k);if(v===null){if(k===tk)continue;continue}if(v)c++;else if(k===tk)continue;else break}
 return{cur:c,best:Math.max(best,c),today}};
const greenOk=k=>{const st=S.meta.habits.filter(h=>!isSteps(h)).reduce((m,h)=>h.created&&h.created<m?h.created:m,'9999');if(k<st)return null;const hs=dueHabits(k);if(!hs.length)return null;const d=peek(k);return hs.filter(h=>hDone(h,d)).length/hs.length>=grF(k)};
const frzL=k=>{const v=(S.meta.frz||{})[k.slice(0,7)];return!v?[]:Array.isArray(v)?v:[v]};
const frzOn=k=>frzL(k).includes(k);
const frzOk=ok=>k=>{const v=ok(k);return v===false&&frzOn(k)?true:v};
const stepsOk=k=>{const h=liveH().find(isSteps)||S.meta.habits.find(isSteps);if(!h||(h.created&&k<h.created)||(h.ended&&k>=h.ended)||hPaused(h,k))return null;return hDone(h,peek(k))};
const isSteps=h=>/step|paso/i.test(h.name)||h.id==='hsteps'||h.sys==='steps';
const trkAll=()=>{const L=[];for(const f of['water','sleep'])if(biOn(f)&&!biHab(f))L.push({id:'__'+f,k:'b',x:biItem(f)});for(const x of S.meta.trackers||[])if(!(x.sys==='steps'&&!biOn('steps')))L.push({id:x.id,k:'t',x});for(const x of actsL())L.push({id:x.id,k:'a',x});const o=S.meta.trOrd||[];return L.map((v,i)=>[v,o.indexOf(v.id)<0?1e3+i:o.indexOf(v.id)]).sort((a,b)=>a[1]-b[1]).map(a=>a[0])};
const biItem=f=>({id:'__'+f,src:f,name:f==='water'?'Water':'Sleep',target:+S.meta.targets[f]});
const isRunX=a=>!!a&&(a.id==='arun'||a.sys==='run');
const isTrX=a=>!!a&&(a.id==='atrain'||a.sys==='train');
const isRunA=a=>isRunX(a)||/run|corr|jog|trot/i.test(a.name||'');
const actsRaw=()=>Array.isArray(S.meta.acts)?S.meta.acts:[{id:'arun',name:'Running',ic:'run'},{id:'atrain',name:'Training',ic:'train'}];
const trOffs=()=>S.meta.trOff||[];
const actsL=()=>actsRaw().filter(a=>!(isRunA(a)&&(trOffs().includes('run')||!featOn('runs')))&&!(isTrX(a)&&trOffs().includes('train')));
const biHab=v=>{const L=S.meta.habits,f=v==='steps'?isSteps:v==='run'?isRunX:v==='train'?isTrX:h=>h.src===v;return liveH().find(f)||(v==='steps'?L.filter(f).pop():L.find(h=>f(h)&&h.off))};
const biOn=v=>{if(v==='run'&&!featOn('runs'))return false;const h=biHab(v);if(v==='steps'&&(S.meta.trackers||[]).some(t=>t.sys==='steps'))return!trOffs().includes('steps');if(h)return !h.off&&!(h.ended&&h.ended<=todayK());if(v==='steps')return false;if(trOffs().includes(v))return false;return v==='run'?actsRaw().some(isRunA):v==='train'?actsRaw().some(isTrX):true};
const hState=k=>{const hs=dueHabits(k);if(!hs.length)return'';const d=peek(k),r=hs.filter(h=>hDone(h,d)).length/hs.length,tk=todayK();if(k>tk)return'';if(r>=grF(k))return'g';if(frzOn(k))return'f';if(k===tk)return r>0?'p':'';const first=S.meta.habits.reduce((a,h)=>h.created&&h.created<a?h.created:a,'9999');const started=allFirst()||tk;return k>=(first<'9999'?first:started)?'r':''};
const hCold=(h,k)=>!h.trk&&(frzOn(k)||hfOn(k,h.id))&&!hRaw(h,peek(k))&&dueHabits(k).some(q=>q.id===h.id);
const LCAT=[['watch','Movies & series','Películas y series','e.g. Interstellar'],['read','Books','Libros','e.g. Dune'],['travel','Travel','Viajes','e.g. Iceland'],['act','Activities','Actividades','e.g. Run a marathon'],['learn','Learn','Aprender','e.g. Learn to surf'],['food','Food & places','Comida y sitios','e.g. Try ramen in Tokyo'],['events','Events','Eventos','e.g. Go to a festival'],['buy','Wishlist','Lista de deseos','e.g. New headphones'],['other','Other','Otros','Anything else']];
const LCAT0=LCAT.map(q=>q.slice());
const catR=g=>((S.meta||{}).cats||{})[g]||{};
const catHid=(g,k)=>k!=='other'&&!!((catR(g).o||{})[k]||{}).off;
const lcHid=k=>catHid('list',k);
const catSync=()=>{const R=catR('list'),o=R.o||{},add=R.add||[];LCAT.length=0;for(const q of LCAT0){if(q[0]==='other')for(const a of add)LCAT.push([a.k,a.n,a.n,'',1]);const v=o[q[0]]||{};LCAT.push(v.n?[q[0],v.n,v.n,q[3]]:q.slice());LCOL[q[0]]=v.col||LCOL0[q[0]]}for(const a of add)LCOL[a.k]=a.col||'#8a94a6';
 for(const t of['d','i']){const X=catR(t),xo=X.o||{},L=EXC0[t].map(q=>{const v=xo[q[0]]||{};return[q[0],v.n||q[1],v.col||LABT[q[0]]||q[2]]}),ot=L.pop();for(const a of X.add||[])L.push([a.k,a.n,a.col||'#8a94a6',1]);if(ot)L.push(ot);const od=X.ord||[],S2=L.map((v,i)=>[v,od.indexOf(v[0])<0?1e3+i:od.indexOf(v[0])]).sort((a,b)=>a[1]-b[1]).map(a=>a[0]);EXC[t].length=0;EXC[t].push(...S2)}};
const WSER=/\b(series|serie|tv show|show|season|seasons|temporadas?|miniseries)\b/i;
const wClean=t=>{const u=t.replace(/\s*[-–(]?\s*\b(tv )?(mini)?series\b\)?\s*$/i,'').trim()||t;return u.charAt(0).toUpperCase()+u.slice(1)};
const wItem=(t,c)=>{const o={id:uid(),t,done:false,cat:c};if(c==='watch'){o.kind=WSER.test(t)?'s':'m';o.t=wClean(t)}return o};
const LTY=[['watch','s',"(?:tv\\s*)?series|series?|tv\\s*shows?|shows?|mini-?series?|anime|k-?dramas?|sitcoms?"],['watch','m','movies?|films?|pel[ií]culas?|pelis?|documentar(?:y|ies)|documental(?:es)?|docus?'],['read','','books?|libros?|novels?|novelas?|audiobooks?|audiolibros?|comics?|c[oó]mics?|mangas?'],['food','','restaurants?|restaurantes?'],['events','','concerts?|conciertos?|gigs?']];
const LTC=[['food','bars?|bares|caf[eé]s?|cafeter[ií]as?|recipes?|recetas?|dish(?:es)?|platos?'],['events','festival(?:es|s)?|match(?:es)?|partidos?|events?|eventos?|tickets?|entradas?'],['travel','trips?|viajes?|travel|cit(?:y|ies)|ciudad(?:es)?|countr(?:y|ies)|pa[ií]s(?:es)?|places?|lugar(?:es)?|destinations?'],['buy','wish\\s*list|shopping|compras?|buy'],['learn','courses?|cursos?|skills?|habilidades|learn']];
const LRX={events:/\b(concerts?|conciertos?|festival(?:es|s)?|gigs?|show live|grand prix|gp|eventos?|events?|tickets?|entradas?|exhibition|exposici[oó]n|(?:car|motor|auto|boat|air|fashion|light|trade|dog)\s+show|match|partido|opera|musical|theatre|teatro|meetup|expo)\b/i,watch:/\b(movies?|films?|series|serie|(?:tv|talk|reality|quiz)\s+show|seasons?|temporadas?|pel[ií]culas?|documentar(?:y|ies)|documental|anime|netflix|hbo|disney\s*(?:\+|plus)|prime video|episodes?|trailer)\b/i,read:/\b(books?|libros?|novels?|novelas?|comics?|mangas?|audiobook|kindle)\b/i,learn:/\b(learn|aprender|courses?|cursos?|language|idioma|skill|practice|practicar|lessons?|clases?|class)\b/i,food:/\b(restaurants?|restaurantes?|caf[eé]|ramen|sushi|tapas|paella|pizz[ae]r?i?a?|burgers?|brunch|cook|cocinar|recipes?|recetas?|bar|buffet|tasting menu|men[uú] degustaci[oó]n)\b/i,act:/\b(marathon|marat[oó]n|triathlon|triatl[oó]n|run|correr|hik\w*|trek\w*|senderismo|climb\w*|escal\w*|skydiv\w*|paracaid\w*|paraglid\w*|parapente|paintball|go-?\s?kart\w*|karting|karts?|bungee|puenting|escape rooms?|kayak\w*|rafting|horse riding|montar a caballo|surf\w*|div(?:e|ing)|buce\w*|ski(?:ing)?|esqu[ií]\w*|snowboard\w*|yoga|padel|p[aá]del|tennis|tenis|golf|bowling|bolos|sail\w*|challenge|reto|track day|laser tag|ice skating|patin\w*|zip ?line|tirolina)\b/i,travel:/\b(visit|visitar|trips?|viajes?|travel|viajar|islands?|islas?|countr(?:y|ies)|city|ciudad|road ?trip|aurora|northern lights|safari|backpack\w*|mochiler\w*|flights?|vuelos?|hotel|hostel|airbnb|beach|playa|mountains?|monta[ñn]as?|interrail)\b/i,buy:/\b(buy|comprar|wish\s?list)\b/i};
const LSEE=/\b(northern lights|aurora|sunrise|sunset|atardecer|amanecer|eclipse|stars|estrellas|whales?|ballenas?|pyramids?|pir[aá]mides|grand canyon|eiffel|colosseum|coliseo|waterfalls?|cataratas?|volcano\w*|volc[aá]n\w*|glaciers?|glaciar\w*|desert|desierto|fjords?|fiordos?|cherry blossoms?|tulips?|tulipanes|alps|alpes)\b/i;
const LLIVE=/\b(live|en directo|concert|concierto|festival|match|partido|game|grand prix|gp|play|musical|opera|exhibition|exposici[oó]n)\b/i;
const LBV=/^(?:book|reserve|reservar?)\s+(?:(?:a|an|the|some|my|un|una|el|la|los|las|unos|unas)\s+)?(?:\w+\s+)?(flights?|vuelos?|trains?|trenes?|hotel|hostel|airbnb|trip|viaje|holidays?|vacaciones|table|mesa|restaurants?|restaurante|tickets?|entradas?|appointment|cita|haircut|dentist|dentista|room|habitaci[oó]n|car|coche|court|pista|class|clase|session|sesi[oó]n|massage|masaje|tour|lesson|course|curso)\b/i;
const LES=t=>/[ñáéíóúü¿¡]/i.test(t)||!/\b(the|of|and|to|with|in|is|you|my|la la)\b/i.test(t)&&(LANG==='es'||/\b(el|los|las|del|una?|que|para|por|con|en|y|mi|la|de)\b/i.test(t));
const lCase=t=>{if(!t)return t;if(t!==t.toLowerCase()||LES(t))return t.charAt(0).toUpperCase()+t.slice(1);const W=t.split(' '),sm=/^(a|an|and|as|at|but|by|for|from|in|into|nor|of|on|or|the|to|vs?\.?|with)$/;return W.map((w,i)=>/^\((us|uk|usa)\)$/.test(w)?w.toUpperCase():/^(i{1,3}|iv|vi{1,3}|ix|xi{0,3})$/.test(w)&&i?w.toUpperCase():i&&i<W.length-1&&sm.test(w)&&!/[:\-–]$/.test(W[i-1])?w:w.replace(/^([^a-z]*)([a-z])/,(m,a,b)=>/\d$/.test(a)?m:a+b.toUpperCase())).join(' ')};
const LKM=/\b(scary|epic|date|disaster|superhero|teen|lego|bee|minecraft|simpsons|barbie|emoji|peanuts|mario(?: bros\.?)?|angry birds|spongebob|muppet|tigger|goofy|naked brothers|pok[eé]mon|fast food|home)\s+movie$/i;
const LKB=/\b(jungle|green|cook|colou?ring|guest|hand|note|phone|photo|address|guide|picture|scrap|sketch|year|text|work|comic|log|check)[- ]?book$/i;
const LPL='Las Vegas|New York|Los Angeles|San Francisco|San Diego|San Sebasti[aá]n|San Marino|New Orleans|New Zealand|New Zeland|Nueva York|Nueva Zelanda|Hong Kong|South Korea|North Korea|South Africa|Corea del Sur|Costa Rica|Puerto Rico|Sri Lanka|Abu Dhabi|Buenos Aires|Rio de Janeiro|R[ií]o de Janeiro|Cape Town|Machu Picchu|Saudi Arabia|United States|Estados Unidos|United Kingdom|Reino Unido|Czech Republic|Gran Canaria|Lanzarote|Tenerife|Palma de Mallorca|La Alhambra|The Alhambra|Alhambra|Louvre|Eiffel|Grand Canyon|Mount Fuji|Mount Everest|Yosemite|Big Ben|Japan|Jap[oó]n|Iceland|Islandia|Norway|Noruega|Sweden|Suecia|Finland|Finlandia|Denmark|Dinamarca|Italy|Italia|France|Francia|Germany|Alemania|Portugal|Greece|Grecia|Turkey|Turqu[ií]a|Morocco|Marruecos|Egypt|Egipto|Thailand|Tailandia|Vietnam|Indonesia|Australia|Canada|Canad[aá]|Mexico|M[eé]xico|Peru|Per[uú]|Brazil|Brasil|Argentina|Chile|Colombia|Cuba|Switzerland|Suiza|Austria|Croatia|Croacia|Ireland|Irlanda|Scotland|Escocia|Netherlands|Belgium|B[eé]lgica|Poland|Polonia|Hungary|Hungr[ií]a|Amsterdam|[AÁ]msterdam|Groningen|Rotterdam|Utrecht|Madrid|Barcelona|Sevilla|Seville|Valencia|Granada|Bilbao|Rome|Roma|Milan|Mil[aá]n|Venice|Venecia|Florence|Florencia|Paris|Par[ií]s|London|Londres|Berlin|Berl[ií]n|Munich|M[uú]nich|Hamburg|Vienna|Viena|Prague|Praga|Budapest|Lisbon|Lisboa|Porto|Oporto|Athens|Atenas|Istanbul|Estambul|Dublin|Edinburgh|Edimburgo|Copenhagen|Copenhague|Stockholm|Estocolmo|Oslo|Helsinki|Reykjavik|Tokyo|Tokio|Kyoto|Osaka|Seoul|Se[uú]l|Bangkok|Bali|Singapore|Singapur|Dubai|Marrakech|Miami|Chicago|Boston|Hawaii|Essen|N[uü]rburgring|Monaco|M[oó]naco|Le Mans|Silverstone|Monza'.split('|');
const LPR=LPL.map(w=>[new RegExp('(^|[^\\p{L}])('+w+')(?![\\p{L}])','giu'),w]);
const lPlace=t=>t!==t.charAt(0)+t.slice(1).toLowerCase()?t:LPR.reduce((x,[r,w])=>x.replace(r,(m,a,b)=>a+(/\[/.test(w)?b.charAt(0).toUpperCase()+b.slice(1).replace(/\s\p{L}/gu,c=>c.toUpperCase()).replace(/\b(De|Del)\b/g,c=>c.toLowerCase()):w)),t);
const lcRead=(raw,cat0)=>{const o0=String(raw||'').replace(/\s+/g,' ').trim(),A1='(?:(?:an?|some|un|unos|unas|una)\\s+)?',A2='(?:(?:an?|the|some|my|un|una|unos|unas|el|la|los|las)\\s+)?',R=r=>new RegExp('^(?:'+r+')','i');let x=o0.replace(R(QW.slice(3,-2)),'')||o0,cat=cat0||'',s=null,hit=false,m,tit=false;const go=(c,rest,k)=>{if(cat0&&c!==cat0)return false;if(!rest||!rest.trim())return false;cat=c;x=rest.trim();hit='t';if(k!==undefined)s=k;return true};
 const typed=()=>{for(const[c,k,w]of LTY){if(m=x.match(R('(?:(?:the|a|an|la|el|una?)\\s+)?(?:'+w+')\\s*[:\\-–]\\s*'))){if(go(c,x.slice(m[0].length),k==='s'))return true}else if((m=x.match(R('(?:(?:the|la|el)\\s+)?(?:'+w+')\\s+(?:(?:called|llamad[ao]|titulad[ao])\\s+)?')))&&!/^(nights?|marathon|theat|ticket|date|noche|festival|club|fair|store|shop|shelf|review|finale|about|sobre|hall|for|to|para|time|a (?:flight|table|hotel))\b/i.test(x.slice(m[0].length))){let r=x.slice(m[0].length);if(c==='events')r=r.replace(/^(?:of|by|de|del)\s+/i,'');if(go(c,r,k==='s'))return true}}
  for(const[c,w]of LTC)if((m=x.match(R('(?:'+w+')\\s*:\\s*')))&&go(c,x.slice(m[0].length)))return true;
  if(m=x.match(/^([^:]{2,24}):\s*(?=\S)/)){const n=nrm(m[1]),q=LCAT.find(k=>nrm(k[1])===n||nrm(k[2])===n);if(q&&go(q[0],x.slice(m[0].length)))return true}return false};
 const verb=()=>{const v=(c,w,a='')=>(m=x.match(R('(?:'+w+')\\s+'+a)))&&go(c,x.slice(m[0].length));
  if(!cat0&&LBV.test(x)){const q=x.match(LBV)[1];cat=/table|mesa|restaur/i.test(q)?'food':/ticket|entrada/i.test(q)?'events':/flight|vuelo|train|tren|hotel|hostel|airbnb|trip|viaje|holiday|vacac|tour|room|habit/i.test(q)?'travel':/class|clase|lesson|course|curso/i.test(q)?'learn':'other';hit=true;return true}
  if(R('(?:re)?watch\\s').test(x)){if(v('watch','(?:re)?watch')){tit=true;typed();return true}}
  if(R('(?:see|ver|mirar|volver a ver)\\s').test(x)){const r=x.replace(R('(?:see|ver|mirar|volver a ver)\\s+'),'');if(!cat0&&/^(?:an?\s+|the\s+|al?\s+|un\s+|el\s+)?(doctor|dentist|dentista|m[eé]dico|friends?|amigos|family|familia|if|si|about|what)\b/i.test(r))return false;if(go(LSEE.test(r)?'travel':LLIVE.test(r)&&!/\b(movie|film|serie|pel[ií]cula)\b/i.test(r)?'events':'watch',r)){if(cat==='watch'){tit=true;typed()}return true}}
  if(R('(?:re)?read\\s|(?:re)?leer\\s').test(x)&&v('read','(?:re)?read|(?:re)?leer')){tit=true;typed();return true}
  if(!/^(pedir|order)\s+(cita|hora|an? appointment)/i.test(x)&&v('buy','buy|purchase|order|get(?=\\s+(?:an?|some|new|the)\\s)|comprar(?:me|le)?|compra|pedir',A2))return true;
  if(v('travel','visit|visitar|travel\\s+to|viajar\\s+a(?:l)?|(?:road\\s+)?trip\\s+to|viaje\\s+a(?:l)?|fly\\s+to|volar\\s+a|explore|explorar|conocer',A1))return true;
  if(v('learn','learn(?:\\s+how)?(?:\\s+to(?=\\s+\\w))?|aprender(?:\\s+a(?=\\s+\\w))?',A2))return true;
  if(v('food','eat(?:\\s+at|\\s+in)?|comer(?:\\s+en)?|cenar\\s+en',A1))return true;if(v('events','attend|asistir\\s+al?',A1))return true;
  const ga=q=>LRX.act.test(q)?'act':LRX.events.test(q)?'events':LRX.food.test(q)?'food':'';
  if((m=x.match(R('(?:try(?!\\s+to\\s)|probar)(?:\\s+out)?\\s+'+A1))))return go(cat0||ga(x.slice(m[0].length))||'food',x.slice(m[0].length));
  if((m=x.match(R('(?:go\\s+to|ir\\s+al?)\\s+'+A1))))return go(cat0||ga(x.slice(m[0].length))||'travel',x.slice(m[0].length));
  if((m=x.match(R('(?:go|do|play|hacer|jugar\\s+al?)\\s+'+A1)))&&LRX.act.test(x))return go('act',x.slice(m[0].length));
  return false};
 const q=o0.match(/["“«]([^"”»]{2,})["”»]/);
 typed()||verb();
 if(!hit&&!cat0){if(m=x.match(/^(.+?)[\s,(\-–]+(?:the\s+)?(movie|film|pel[ií]cula|peli)\)?$/i)){if(!LKM.test(x)||/\)$/.test(x)){cat='watch';s=false;x=m[1]}else cat='watch';hit=tit=true}else if(m=x.match(/^(.+?)[\s,(\-–]+(?:tv\s+|mini-?)?(series|serie|tv\s+show)\)?$/i)){cat='watch';s=true;x=m[1];hit=tit=true}else if((m=x.match(/^(.+?)[\s,(\-–]+(book|libro|novel|novela)\)?$/i))&&!LKB.test(x)){cat='read';x=m[1];hit=tit=true}
  else for(const c of['events','watch','read','learn','food','act','travel','buy'])if(LRX[c].test(x)){cat=c;hit=true;if(c==='read'&&LKB.test(x))tit=true;break}}
 else if(cat==='watch'&&(m=x.match(/^(.+?)[\s,(\-–]+(?:tv\s+|mini-?)?(series|serie|tv\s+show|movie|film|pel[ií]cula)\)?$/i))&&!LKM.test(x)){x=m[1];if(s==null)s=/^(series|serie|tv)/i.test(m[2])}
 if(!cat||!cat0&&lcHid(cat))cat='other';
 if(cat==='watch'){const y=x.replace(/\s+(?:on|en|at|in)\s+(?:netflix|hbo(?:\s*max)?|max|disney\s*(?:\+|plus)?|(?:amazon\s+)?prime(?:\s+video)?|apple\s*tv\s*\+?|filmin|movistar(?:\s*plus)?\+?|skyshowtime|youtube|hulu|the cinema|cinemas?|el cine|cines)$/i,'').trim();if(y)x=y;if(s==null)s=/\b(seasons?|temporadas?|mini-?series?)\b/i.test(o0)}
 if(cat0&&(cat==='buy'||cat==='learn'))x=x.replace(/^(?:an?|some|un|una|unos|unas)\s+(?=\S)/i,''); if(q&&(cat==='watch'||cat==='read'))x=q[1].trim();x=x.replace(/^[\s:,\-–]+|[\s,;:\-–]+$/g,'')||o0;
 return{cat,t:(cat==='watch'||cat==='read')&&(tit||cat0||hit==='t')&&!q?lCase(x):lPlace(x.charAt(0).toUpperCase()+x.slice(1)),s:cat==='watch'&&!!s,hit}};
const guessCat=t=>lcRead(t).cat;
const QNUM='\\d{1,3}(?:[.,]\\d{3})+(?:[.,]\\d{1,2})?(?!\\d)|\\d+(?:[.,]\\d{1,2})?(?!\\d)';
const toAmt=t=>{t=String(t);const g=t.match(/^[1-9]\d{0,2}(?:[.,]\d{3})+(?:([.,])(\d{1,2}))?$/);if(g){const d=g[2]||'';return+(t.slice(0,d?-(d.length+1):undefined).replace(/[.,]/g,'')+(d?'.'+d:''))}return parseFloat(t.replace(',','.'))};
const LCOL={watch:'#ff5f7a',read:'#ffb23f',travel:'#36a3ff',act:'#3ddc97',learn:'#a77bff',food:'#ff8a3d',events:'#ff5fd2',buy:'#2ed3c6',other:'#8a94a6'};
const LCOL0={...LCOL};
let EXPSEED=null;
const EXC={d:[['groc','Groceries','#df5452'],['eat','Eating out','#5e87c9'],['trans','Transport & travel','#ba856f'],['bills','Bills & subscriptions','#d15796'],['home','Home & tech','#c77d48'],['leis','Leisure','#9d68d3'],['other','Other','#9b9b9b']],
 i:[['btc','Bitcoin','#f7931a'],['etf','ETFs & funds','#36a3ff'],['alt','Altcoins','#9945ff'],['stk','Stocks','#ff5f5f'],['lev','Leveraged & options','#fea1c8'],['gold','Gold & commodities','#fecd00'],['bond','Bonds','#25c9c3'],['cash','Cash & savings','#43cf72'],['prop','Property','#a0703a'],['other','Other','#9b9b9b']]};
const EXC0={d:EXC.d.map(q=>q.slice()),i:EXC.i.map(q=>q.slice())};
const LABT={};
const XN=s=>String(s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
const RX_GROC=/\b(compra|lidl|mercado|huevos?|agua|manzanas?|queso|pescado|carne|zanahorias?|lechuga|sal|pollo|fuet|panceta|pepino|creatina|langostinos|vino|stroop\w*|hierba|aldi|jumbo|albert heijn|ah|mercadona|supermercado|super|groceries|supermarket|fruta|verdura|pan|leche)\b/;
const RX_LEIS=/\b(fiesta\w*|cinema|cine|evento\w*|aquopolis|piscinas?|patinaje|liberty|chango|entradas?|caldeirao\w*|winamax|diversia|supercar\w*|re acceso|carnaval|drinks|concierto|festival|party|club|museo|museum|tickets?|bolos|karting)\b/;
const RX_TRANS=/\b(parking|diesel|gasolina|combustible|autobus|bus|tren\w*|transporte|taxi|bolt|uber|vuelo\w*|flixbus|blabla\w*|bicimad|airbnb|albergue|alojamiento|hotel|hostel|priority|ns|metro|peaje|train|flight|fuel|roadtrip|viaje\w*)\b/;
const RX_BILLS=/\b(seguro\w*|movil\w*|gym|spotify|claude|capcut|x premium|netflix|icloud|suscripcion\w*|subscription|insurance|internet|factura|alquiler|rent)\b/;
const relabel=(tab,c,t)=>{const x=XN(t);
 if(tab==='i')return({sol:'alt',usdt:'alt',der:'stk'})[c]||c;
 switch(c){case'comida':return RX_GROC.test(x)?'groc':'eat';
  case'viajes':return'trans';
  case'serv':return RX_TRANS.test(x)?'trans':RX_BILLS.test(x)?'bills':'other';
  case'var':return RX_TRANS.test(x)?'trans':RX_LEIS.test(x)?'leis':/\b(ikea|decathlon|jabon|papel|cinta|hojas|candado|engrasante|barra|accesorios)\b/.test(x)?'home':'other';
  case'hogar':case'elec':return'home';
  case'nec':return/ropa/.test(x)?'other':'home';
  case'inv':return'bills';case'regalos':return'other';default:return c}};
const exCat=(tab,c)=>EXC[tab].find(x=>x[0]===c)||(tab==='d'?EXC.d.find(x=>x[0]==='other'):0)||[c,c,'#8a94a6'];
const xFix=(t,c)=>/^c_/.test(c)&&!EXC[t].some(q=>q[0]===c)?(t==='d'?'other':'stk'):c;
const exState=()=>{if(!S.exp||typeof S.exp!=='object')S.exp={};const E=S.exp;E.add=E.add||[];E.ed=E.ed||{};E.del=E.del||[];return E};
const recDates=(p,upto)=>{const out=[],end=[upto||todayK(),p.e||'9999'].sort()[0];if(!p.s||p.s>end)return out;const d0=fromYmd(p.s);
 if(p.fr==='w'&&p.md){const sh=d=>{const w=d.getDay();if(w===6)d.setDate(d.getDate()+2);else if(w===0)d.setDate(d.getDate()+1);return d};for(let i=0;i<600;i++){const y=d0.getFullYear(),m=d0.getMonth()+i;if(ymd(new Date(y,m,1))>end)break;p.md.forEach(dd=>{const k=ymd(sh(new Date(y,m,dd)));if(k>=p.s&&k<=end)out.push(k)})}}
 else if(p.fr==='w'){for(let d=new Date(d0),i=0;ymd(d)<=end&&i<1000;d.setDate(d.getDate()+7),i++)out.push(ymd(d))}
 else{const day=d0.getDate();for(let i=0;i<600;i++){const y=d0.getFullYear(),m=d0.getMonth()+i,dim=new Date(y,m+1,0).getDate(),d=new Date(y,m,Math.min(day,dim)),k=ymd(d);if(k>end)break;out.push(k)}}
 return out};
const ymEnd=ym=>ymd(new Date(+ym.slice(0,4),+ym.slice(5),0));
let _erC=null;
const expRows=tab=>expRows0(tab);
const expRows0=tab=>{const E=exState(),del=new Set(E.del),out=[];
 if(EXPSEED){(EXPSEED[tab]||[]).forEach((r,i)=>{const id=tab+i;if(del.has(id))return;const o=E.ed[id];const x=o?Object.assign({id,tab},o):{id,tab,k:r[0],t:r[1],a:r[2],c:r[3],n:''};x.c=xFix(tab,relabel(tab,x.c,x.t));out.push(x)})}
 E.add.forEach(r=>{if(r.tab===tab&&!del.has(r.id)){const x=Object.assign({},r);x.c=xFix(tab,relabel(tab,x.c,x.t));out.push(x)}});
 if(tab==='i')(E.rec||[]).forEach(p=>recDates(p).forEach(k=>{const id='r:'+p.id+':'+k;if(del.has(id))return;const o=E.ed[id];const x=Object.assign({id,tab:'i',k,t:p.t,a:p.a,c:p.c,n:p.n||'',rec:p.id,fr:p.fr},o||{});x.c=xFix('i',relabel('i',x.c,x.t));out.push(x)}));
 return out.sort((a,b)=>a.k<b.k?1:a.k>b.k?-1:0)};
const ymAdd=(ym,n)=>{let[y,m]=ym.split('-').map(Number);m+=n;while(m<1){m+=12;y--}while(m>12){m-=12;y++}return y+'-'+String(m).padStart(2,'0')};
const QX_INV=/\b(btc|bitcoin|s&p|s&p500|sp500|s&p 500|etfs?|sol|solana|usdt|eth|ethereum|altcoins?|crypto|cripto|stocks?|acciones|bonds?|gold(?! (?:ring|chain|earring|necklace|watch|medal|bracelet))|commodit(?:y|ies)|reits?|futures|warrants?|nasdaq|cfd|leverag\w*|apalanc\w*|(?<=[a-z&] )\d+x)\b/;
const QX_INCW=/(^|\s)\+\s*\d|\b(income|salary|paycheck|wage|wages|paid me|got paid|pay day|payday|received|pension|allowance|scholarship|grant|bonus|tips|ingreso|ingresos|n[oó]mina|sueldo|salario|pensi[oó]n|cobr[eéoa]\w*|me pag\w+|recib[ií]\w*|recib\w+|ayuda|beca|paga|propina\w*)\b/i;
const QX_SELL=/\b(sold|sell|sale|vend\w*|venta|refund\w*|reembols\w*|devoluci\w*|returned|devuelto)\b/;
const QX_KW={d:{groc:['groceries','supermarket','super','mercadona','aldi','jumbo','albert','heijn','fruta','verdura','leche'],eat:['restaurant','restaurante','sushi','pizza','burger','burgers','hamburguesa','kebab','durum','ramen','cafe','coffee','cafe','bar','drinks','beer','cerveza','dinner','cena','lunch','almuerzo','breakfast','desayuno','takeaway','mcdonalds','kfc','buffet','tapas','helado'],
 trans:['train','tren','flight','vuelo','bus','autobus','taxi','uber','bolt','fuel','gasolina','diesel','parking','metro','ns','flixbus','hotel','hostel','airbnb','trip','viaje'],bills:['spotify','netflix','gym','insurance','seguro','phone','movil','claude','subscription','suscripcion','icloud','internet','rent','alquiler','capcut'],
 home:['ikea','amazon','cable','charger','cargador','laptop','monitor','keyboard','teclado','soap','jabon','lamp','furniture','mueble','headphones','cascos','decathlon'],leis:['party','fiesta','cinema','cine','concert','concierto','festival','tickets','entradas','museum','museo','event','evento','club','karting'],other:['gift','regalo','haircut','peluqueria','clothes','ropa','shoes','zapatillas','barber']},
 i:{btc:['btc','bitcoin'],etf:['etf','etfs','s&p','sp500','vanguard','msci'],alt:['sol','solana','usdt','eth','ethereum','altcoin','altcoins','crypto','cripto'],lev:['cfd','cfds','leveraged','leverage','apalancado','apalancados','option','options','opciones','futures','futuros','warrant','warrants'],gold:['gold','oro','silver','plata','platinum','commodity','commodities'],bond:['bond','bonds','bono','bonos','treasury','treasuries'],cash:['savings','ahorro','ahorros','deposit','deposito'],prop:['property','reit','reits','inmueble','inmuebles','crowdfunding'],stk:['stock','stocks','acciones','adobe','amazon','tesla','apple','nvidia']}};
const QX_STOP=new Set(['the','and','with','for','con','para','por','del','las','los','una','uno','de','la','el','en','a','to','at','in','on','my','mi','y','eur','euro','euros']);
let QX_LM=null;
const qxModel=()=>{if(QX_LM)return QX_LM;
 const M={d:{},i:{}};for(const t of['d','i'])expRows(t).forEach(r=>{XN(r.t).split(/[^a-z0-9&]+/).forEach(w=>{if(w.length<3||QX_STOP.has(w)||/^\d+$/.test(w))return;const o=M[t][w]=M[t][w]||{};o[r.c]=(o[r.c]||0)+1})});
 QX_LM=M;return M};
const QX_WD={sun:0,sunday:0,domingo:0,mon:1,monday:1,lunes:1,tue:2,tuesday:2,martes:2,wed:3,wednesday:3,miercoles:3,thu:4,thursday:4,jueves:4,fri:5,friday:5,viernes:5,sat:6,saturday:6,sabado:6};
const QX_MO={jan:1,ene:1,enero:1,january:1,feb:2,febrero:2,february:2,mar:3,marzo:3,march:3,apr:4,abr:4,abril:4,april:4,may:5,mayo:5,jun:6,junio:6,june:6,jul:7,julio:7,july:7,aug:8,ago:8,agosto:8,august:8,sep:9,sept:9,septiembre:9,september:9,oct:10,octubre:10,october:10,nov:11,noviembre:11,november:11,dec:12,dic:12,diciembre:12,december:12};
const QX_WDF={sunday:0,domingo:0,monday:1,lunes:1,tuesday:2,martes:2,wednesday:3,miercoles:3,'miércoles':3,thursday:4,jueves:4,friday:5,viernes:5,saturday:6,sabado:6,'sábado':6};
const qxRec=raw=>{let r=String(raw),fr=null,md=null,wd=null;const cut=re=>{const m=r.match(re);if(m){r=(r.slice(0,m.index)+' '+r.slice(m.index+m[0].length)).replace(/\s+/g,' ').trim()}return m};
 let m=cut(/\b(?:on\s+(?:the\s+)?|los\s+d[ií]as\s+|el\s+d[ií]a\s+|d[ií]as?\s+|days?\s+)(\d{1,2}(?:st|nd|rd|th)?(?:\s*(?:,|\band\b|\by\b|&)\s*\d{1,2}(?:st|nd|rd|th)?)+)(?:\s+(?:of\s+(?:each|every)\s+month|de\s+cada\s+mes))?/i);
 if(m){const L=[...new Set(m[1].split(/[^0-9]+/).map(Number).filter(n=>n>=1&&n<=31))].sort((a,b)=>a-b);if(L.length)md=L}
 m=cut(/\b(?:every|each|cada|todos\s+los)\s+(sunday|monday|tuesday|wednesday|thursday|friday|saturday|domingo|lunes|martes|mi[eé]rcoles|jueves|viernes|s[aá]bado)s?\b/i);if(m){wd=QX_WDF[m[1].toLowerCase()];fr='w'}
 if(cut(/\b(?:weekly|every\s+week|each\s+week|semanal(?:mente)?|cada\s+semana|todas\s+las\s+semanas)\b/i))fr='w';
 if(cut(/\b(?:monthly|every\s+month|each\s+month|mensual(?:mente)?|cada\s+mes|todos\s+los\s+meses)\b/i))fr=fr||'m';
 if(fr==='w'&&wd==null&&!md){const w=cut(/\b(?:on|los|el)\s+(sunday|monday|tuesday|wednesday|thursday|friday|saturday|domingo|lunes|martes|mi[eé]rcoles|jueves|viernes|s[aá]bado)s?\b/i);if(w)wd=QX_WDF[w[1].toLowerCase()]}
 let dm=null;if(fr==='m'&&!md){const d=cut(/\b(?:on\s+(?:the\s+)?|el\s+d[ií]a\s+|el\s+|d[ií]a\s+)(\d{1,2})(?:st|nd|rd|th)?\b(?!\s*[.,]\d)(?!\s*(?:€|eur))/i);if(d){const n=+d[1];if(n>=1&&n<=31)dm=n}}
 if(md&&!fr)fr='w';
 return{r,fr,md:fr==='w'?md:null,dm:dm||(fr==='m'&&md?md[0]:null),wd}};
const qxParse=raw0=>{raw0=curIn(raw0);const RQ=qxRec(raw0),raw=RQ.r.normalize('NFC');let s=' '+XN(raw)+' ',k=todayK(),dateHit=false;const now=new Date(),bl=m=>'\u0001'.repeat(m.length);
 const setD=d=>{k=ymd(d);dateHit=true};
 const PD='(?:\\b(?:on|from|of|el|del|de|last|this|este|pasado)\\s+)*';
 s=s.replace(new RegExp(PD+'\\b(today|hoy)\\b'),m=>{dateHit=true;return bl(m)});
 s=s.replace(new RegExp(PD+'\\b(day before yesterday|anteayer|antes de ayer)\\b'),m=>{const d=new Date(now);d.setDate(d.getDate()-2);setD(d);return bl(m)});
 s=s.replace(new RegExp(PD+'\\b(yesterday|ayer)\\b'),m=>{const d=new Date(now);d.setDate(d.getDate()-1);setD(d);return bl(m)});
 s=s.replace(new RegExp('('+PD+')\\b(sunday|monday|tuesday|wednesday|thursday|friday|saturday|domingo|lunes|martes|miercoles|jueves|viernes|sabado|sun|mon|tue|wed|thu|fri|sat)\\b(\\s+pasado)?(?!\\s+(?:cream|screen))'),(m,a,w)=>{const d=new Date(now);let diff=(d.getDay()-QX_WD[w]+7)%7;if(diff===0&&/last|pasado/.test(m))diff=7;d.setDate(d.getDate()-diff);setD(d);return bl(m)});
 {const MO='(jan|ene|enero|january|feb|febrero|february|mar|marzo|march|apr|abr|abril|april|may|mayo|jun|junio|june|jul|julio|july|aug|ago|agosto|august|sept?|septiembre|september|oct|octubre|october|nov|noviembre|november|dec|dic|diciembre|december)',on=(m,d,mo,y)=>{const Y=y?+y:now.getFullYear(),dt=new Date(Y,QX_MO[mo]-1,+d);if(!(d>=1&&d<=31))return m;if(!y&&dt>now&&!RQ.fr)dt.setFullYear(Y-1);setD(dt);return bl(m)};
 if(!dateHit)s=s.replace(new RegExp(PD+'\\b(\\d{1,2})(?:st|nd|rd|th)?\\s*(?:de\\s+|of\\s+)?'+MO+'\\b(?:\\s+(?:de\\s+)?(20\\d\\d))?'),on);
 if(!dateHit)s=s.replace(new RegExp(PD+'\\b'+MO+'\\s+(\\d{1,2})(?:st|nd|rd|th)?\\b(?![.,]\\d)(?:,?\\s+(20\\d\\d))?'),(m,mo,d,y)=>/\d/.test(s.replace(m,''))?on(m,d,mo,y):m)}
 if(!dateHit)s=s.replace(new RegExp(PD+'\\b(\\d{1,2})\\/(\\d{1,2})(?:\\/(\\d{2,4}))?\\b'),(m,d,mo,y)=>{if(!(mo>=1&&mo<=12&&d>=1&&d<=31))return m;let Y=y?(+y<100?2000+ +y:+y):now.getFullYear();const dt=new Date(Y,+mo-1,+d);if(!y&&dt>now&&!RQ.fr)dt.setFullYear(Y-1);setD(dt);return bl(m)});
 let a=null;const am=[...s.matchAll(new RegExp('(?:€\\s*)?(-?(?:'+QNUM+'))(\\s*(?:€|eur(?:os?)?\\b))?','g'))].filter(m=>{const b=s.slice(0,m.index),e=s.slice(m.index+m[0].length);return/€|eur/.test(m[0])||!/[a-z\d]$/.test(b)&&!/^[a-z%]/.test(e)&&!(m[1]==='500'&&/s\s?&?\s?p\s*$/.test(b))});
 const pick=am.find(m=>/€|eur/.test(m[0]))||am[am.length-1];
 if(pick){a=toAmt(pick[1].replace('-',''))*(pick[1][0]==='-'?-1:1);const i0=pick.index,pl=s.slice(0,i0).match(/\+\s*$/),f=i0-(pl?pl[0].length:0);s=s.slice(0,f)+bl(s.slice(f,i0+pick[0].length))+s.slice(i0+pick[0].length)}
 const sell=QX_SELL.test(s),tab=QX_INV.test(s)?'i':(S.expTab==='i'&&!/\b(eat|food|comida|compra|train|tren)\b/.test(s)?'i':'d');
 // label scoring
 const M=qxModel()[tab],L=(S.exp&&S.exp.learn&&S.exp.learn[tab])||{},sc={};const words=s.split(/[^a-z0-9&]+/).filter(w=>w&&!QX_STOP.has(w));
 words.forEach(w=>{if(L[w]){sc[L[w]]=(sc[L[w]]||0)+50}const m=M[w];if(m){const tt=Object.values(m).reduce((x,y)=>x+y,0);for(const c in m)sc[c]=(sc[c]||0)+m[c]/tt*Math.min(6,1+Math.log2(tt))}for(const c in QX_KW[tab])if(QX_KW[tab][c].includes(w)||w.length>4&&/s$/.test(w)&&(QX_KW[tab][c].includes(w.slice(0,-1))||QX_KW[tab][c].includes(w.slice(0,-2))))sc[c]=(sc[c]||0)+4});
 if(tab==='d'){const x=words.join(' ');if(RX_GROC.test(x))sc.groc=(sc.groc||0)+2;if(RX_TRANS.test(x))sc.trans=(sc.trans||0)+2;if(RX_BILLS.test(x))sc.bills=(sc.bills||0)+2;if(RX_LEIS.test(x))sc.leis=(sc.leis||0)+2}
 if(tab==='i'&&/\b\d+x\b/.test(s))sc.lev=(sc.lev||0)+20;
 let c=null,best=0;for(const k2 in sc)if(sc[k2]>best){best=sc[k2];c=k2}
 const sure=!!c;if(!c)c=tab==='d'?'other':'btc';
 // the title: what's left of the line, without the words that only held the day or the amount
 const V=raw.length+2===s.length?[...Array(raw.length)].map((_,i)=>s[i+1]==='\u0001'?'\u0001':raw[i]).join(''):s;let t=V.replace(/\u0001+/g,' \u0001 ').replace(/\s+/g,' ').trim();
 if(RQ.fr)t=t.replace(/\b(from|since|starting|start|desde|a partir de|empezando)\s*(?=\u0001|$)/gi,' ');
 t=t.replace(/^(?:i\s+|he\s+|yo\s+)?(?:just\s+)?(?:paid|pay|spent|spend|pagu[eé]|pagar|pagado|gast[eé]|gastar|gastado|bought|buy|compr[eé]|comprar|comprado)(?=\s)/i,' ').replace(/\s+/g,' ').trim();
 t=t.replace(/(?:\s|^)(?:for|on|at|in|en|por|para|de|costs?|cost\u00f3|=|:|-)\s*(?=\u0001|$)/gi,' ').replace(/\u0001/g,' ').replace(/\s+/g,' ').trim().replace(/^(?:for|on|at|in|en|por|para|de|del|:|-)\s+(?=\S)/i,'').replace(/[\s,;:\-]+$/,'').trim();if(/^(?:a|an|the|un|una)\s/i.test(t)&&/^\s*(?:i\s+)?(?:paid|spent|bought|pagu|gast|compr)/i.test(raw))t=t.replace(/^\S+\s+/,'');
 if(tab==='i'){t=t.replace(/\b(sold|sell|sale|vend\w*|vend[ií]|venta|bought|buy|invested|invest|invert[ií]\w*|compr[eéa]?(?:do)?)(?=\s|$)/gi,' ').replace(/^\s*(?:in|en|of|de)\s+/i,'').replace(/\s+/g,' ').trim();const al=XN(t);if(!t||/^(btc|bitcoin)$/.test(al))t=c==='btc'?'Bitcoin':t;if(/^(s&p|s&p500|sp500|s&p 500|etf|etfs)$/.test(al))t='S&P 500';if(/^(sol|solana)$/.test(al))t='Solana';if(!t)t=exCat('i',c)[1]}t=t.replace(/^\s*\+\s*/,'').replace(/\s+/g,' ').trim();t=t.charAt(0).toUpperCase()+t.slice(1);
 if(a!=null&&sell&&a>0)a=-a;
 let fr=RQ.fr,md=RQ.md;const inc=tab==='d'&&(QX_INCW.test(' '+raw)||QX_INCW.test(' '+XN(raw)))&&!/\b(refund\w*|reembols\w*|devoluci\w*|returned|devuelto)\b/i.test(raw);if(inc&&a!=null)a=Math.abs(a);if(inc){const t2=t.replace(/(^|\s)(income|ingresos?|received|recib[ií]\S*|got paid|paid me|cobr[eéoa]\S*|me pag\S+)(?=\s|$)/gi,' ').replace(/^\s*(from|de|del)\s+/i,'').replace(/^\s*(the|la|el|los|las|my|mi|mis)\s+/i,'').replace(/\s+/g,' ').trim();t=t2?t2.charAt(0).toUpperCase()+t2.slice(1):(LANG==='es'?'Ingreso':'Income')}
 if(fr&&!dateHit){const d=new Date(now);if(RQ.wd!=null){while(d.getDay()!==RQ.wd)d.setDate(d.getDate()+1)}else if(RQ.dm){const dim=new Date(d.getFullYear(),d.getMonth()+1,0).getDate();if(d.getDate()>Math.min(RQ.dm,dim))d.setMonth(d.getMonth()+1,1);const dim2=new Date(d.getFullYear(),d.getMonth()+1,0).getDate();d.setDate(Math.min(RQ.dm,dim2))}k=ymd(d)}
 else if(fr==='w'&&RQ.wd!=null&&dateHit){const d=fromYmd(k);while(d.getDay()!==RQ.wd)d.setDate(d.getDate()+1);k=ymd(d)}
 if(sell)fr=null;
 return{tab,k,t,a,c,sure,dateHit,fr,md,inc}};
const incL=()=>Array.isArray(S.meta.inc)?S.meta.inc:[];
const wkIn=(x,ym)=>(x.skip||[]).includes(ym)?[]:recDates({fr:'w',s:x.s,e:x.e,md:x.md},ymEnd(ym)).filter(k=>k.slice(0,7)===ym);
const incOn=(x,ym)=>x.kind==='m'?(x.from||'0000-00')<=ym&&(!x.to||x.to>=ym)&&!(x.skip||[]).includes(ym):x.kind==='w'?wkIn(x,ym).length>0:x.ym===ym;
const incAmt=(x,ym)=>x.kind==='w'?(+x.a||0)*wkIn(x,ym).length:incOn(x,ym)?(+x.a||0):0;
const incFor=ym=>incL().filter(x=>!x.neg).reduce((a,x)=>a+incAmt(x,ym),0)+expRows('d').filter(r=>r.inc&&(r.k||'').slice(0,7)===ym).reduce((a,r)=>a+Math.abs(+r.a||0),0);
const fixFor=ym=>incL().filter(x=>x.neg).reduce((a,x)=>a+incAmt(x,ym),0);
const flowRows=P=>{const out=[],tk=todayK(),cur=tk.slice(0,7);let ms=[];
 if(P.p==='m')ms=[S.expA||cur];else{let a=P.p==='y'?(S.expA||cur).slice(0,4)+'-01':incL().reduce((m,x)=>{const f=x.kind==='m'?x.from:x.kind==='w'?(x.s||'').slice(0,7):x.ym;return f&&f<m?f:m},cur),b=P.p==='y'?(S.expA||cur).slice(0,4)+'-12':cur;for(let m=a;m<=b&&ms.length<400;m=ymAdd(m,1))ms.push(m)}
 ms=ms.filter(m=>m<=cur);
 incL().forEach(x=>ms.forEach(ym=>{let ds=[];if(x.kind==='w')ds=wkIn(x,ym);else if(incOn(x,ym)){const dim=new Date(+ym.slice(0,4),+ym.slice(5),0).getDate();ds=[ym+'-'+String(Math.min(x.d||1,dim)).padStart(2,'0')]}
  ds.filter(k=>k<=tk||k.slice(0,7)===cur).forEach(k=>out.push({up:k>tk,id:'f:'+x.id+':'+k,k,t:x.t,a:x.neg?(+x.a||0):-(+x.a||0),c:x.neg?(x.c||'bills'):'_inc',n:'',flow:x.id,inc:!x.neg,fr:x.kind==='w'?'w':x.kind==='m'?'m':''}))}));
 return out};
const spentFor=ym=>expRows('d').filter(r=>!r.inc&&(r.k||'').slice(0,7)===ym).reduce((a,r)=>a+(+r.a||0),0);
const monFrac=ym=>{const now=new Date(),cur=ymd(now).slice(0,7);if(ym<cur)return 1;if(ym>cur)return 0;const a=new Date(now.getFullYear(),now.getMonth(),1),b=new Date(now.getFullYear(),now.getMonth()+1,1);return Math.max(0,Math.min(1,(now-a)/(b-a)))};
const runsL=()=>(S.runs&&Array.isArray(S.runs.list))?S.runs.list:[];
const featOn=k=>{if(k==='ai')return false;const f=S.meta&&S.meta.featOff||[];return!f.includes(k)&&!(k==='inv'&&f.includes('exp'))};
const nrm=x=>(x||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9 ]+/g,' ').replace(/\s+/g,' ').trim();
const rems=()=>{const M=S.meta;if(Array.isArray(M.reminds))return M.reminds;return[M.remind??30,M.remind2??120].filter(v=>v!==''&&v!=null).map(Number)};
const NAMES={"Steps":"Pasos","Water":"Agua","Sleep":"Sueño","Push-ups":"Flexiones","Pull-ups":"Dominadas","Dips":"Fondos","Calf raises":"Elevaciones de gemelo","Shin raises":"Elevaciones de tibial","Morning supplements":"Suplementos de mañana","Evening supplements":"Suplementos de noche","Read (min)":"Leer (min)","Stretch":"Estirar"};
export const load=(docs,now,lang)=>{NOW=now?now.getTime():null;LANG=lang==='es'?'es':'en';S.days={};S.runs=null;firstK=null;S.exp={};S.notes={notes:[]};EXPSEED=null;QX_LM=null;for(const k in HIST)delete HIST[k];for(const l of['en','es'])for(const k in UTD[l])delete UTD[l][k];
 S.meta=Object.assign(defMeta(),docs.meta||{});S.meta.targets=Object.assign(defMeta().targets,(docs.meta||{}).targets||{});if(!Array.isArray(S.meta.habits))S.meta.habits=[];
 for(const id in docs){const v=docs[id]||{};if(id==='runs')S.runs=v;else if(id==='exp')S.exp=v;else if(id==='notes')S.notes=v;else if(id==='xseed')EXPSEED=v;else if(id==='xutd'){for(const l of['en','es'])Object.assign(UTD[l],v[l]||{})}else if(id.startsWith('hist')){for(const k in v.days||{}){HIST[k]=v.days[k];if(!firstK||k<firstK)firstK=k}}else if(/^d\d{4}-/.test(id))S.days[id.slice(1)]=tagD(Object.assign(defDay(),v),id.slice(1))}catSync();};
export const nameOf=t=>(LANG==='es'&&NAMES[t])||utx(t)||String(t||'');
export{S,defDay,tagD,pad,ymd,fromYmd,addD,todayK,peek,hState,runStreak,frzOk,greenOk,stepsOk,dueHabits,hDone,wkIn,incOn,bdaysOnLocal,featOn,utx,CUR,nm,isTask,trkAll,hGet,tVal,hVal,frzOn,hPut,expRows0,flowRows,catSync,EXC,LCAT,guessCat,wItem,qxParse,classify,rems,frzL,hfL,frzMax,hfMax,grAt,nrm,isSteps,incFor,fixFor,spentFor,bdRemG,bdNext,uid,exState,EXPSEED,QX_LM,hCold,monFrac};
